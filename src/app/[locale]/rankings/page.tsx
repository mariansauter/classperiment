import type { CSSProperties, ReactNode } from "react"
import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { ArrowLeftRight, ArrowRight, ArrowUpRight, Check, ChevronDown, Download, Search } from "lucide-react"

import { INTERNATIONAL_COUNTRY_CODE } from "@/lib/autoPublishRules"
import { COUNTRIES, COUNTRY_CODES } from "@/lib/countries"
import { MIN_PUBLISH_PARTICIPANTS } from "@/lib/publishPolicy"
import { getCoilInfoByPublicationIds, type CoilListingInfo } from "@/lib/server/coil"
import { countPublishedSessionsByTaskAndCountry, DEFAULT_LISTING_LIMIT, listPublishedSessions } from "@/lib/server/publish"
import { isExperimentalConfig, taskDefinitions } from "@/lib/tasks/taskMetadata"
import { createDelayFormatter } from "@/lib/delayDisplay"
import { displayTag, intlTag, localiseDecimal, resolveAppLocale } from "@/lib/locale"
import { pageAlternates } from "@/lib/seo"
import { AutoEntryManager } from "@/components/rankings/AutoEntryManager"
import { CountryMark } from "@/components/rankings/CountryMark"
import { YourPublications } from "@/components/rankings/YourPublications"
import { RankingsFilterAutoSubmit } from "@/components/rankings/RankingsFilterAutoSubmit"
import { RankingsMenuDismiss } from "@/components/rankings/RankingsMenuDismiss"
import { publicationSettingsText } from "@/components/rankings/publicationSettingsText"
import { onlyStandardSettings, publicationSettingsStatus, rankingsListingLimit, readStandardOnlyParam, STANDARD_SETTINGS_PARAM } from "@/lib/publicationSettings"
import {
    anyBelowRange,
    defaultRankingsTask,
    rankingsPlot,
    rankingsRangeText,
    rankingsStatsFromRows,
    rankingsSwitcher,
    showRankingsCount,
    showRankingsPlot,
    tallyRankingsEntries,
    type RankingsPlot,
    type RankingsPlotTick
} from "@/lib/rankingsView"

// v0.29 (owner decision 4 of 2026-11-17): without ?task= the page shows the
// task with the most entries (rankingsView.ts); this task only opens when no
// class has published yet or the ranking service is down
const DEFAULT_TASK = "stroop_short"
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const FILTER_FORM_ID = "rankings-filters"
const HOW_SECTION_ID = "rankings-how"
const TASK_MENU_ID = "rankings-task-menu"

// Medal tints for the top three ranks (gold, silver, bronze; the canvas's
// colours, each above 6.5:1); rank 4+ and the plain list keep no fill
const MEDAL_CLASSES: Record<number, string> = {
    1: "bg-[#FDF1D3] text-[#7A4B00]",
    2: "bg-[#E4E8F0] text-[#2A3147]",
    3: "bg-[#F8E3D0] text-[#7A3D06]"
}

// v0.34.0: the tag of an entry the platform published by itself ("Anonymous
// class"); the hint is the tooltip and, for a screen reader, part of the text
function AutoTag({ label, hint }: { label: string; hint: string }) {
    return (
        <span title={hint} className="rounded-full bg-muted px-2 font-medium text-foreground/85" data-auto-entry="">
            {label}
            <span className="sr-only">: {hint}</span>
        </span>
    )
}

// plain: a preference or an observed difference lists positions without medals
function RankBadge({ rank, label, plain = false }: { rank: number; label: string; plain?: boolean }) {
    const medal = plain ? undefined : MEDAL_CLASSES[rank]
    return (
        <span className={`inline-flex h-[30px] min-w-[30px] shrink-0 items-center justify-center rounded-full px-1 font-mono text-sm font-semibold ${medal ?? "text-foreground"}`}>
            <span className="sr-only">{label} </span>
            {rank}
        </span>
    )
}

// v0.29 (decision 9): COIL in words. partnerId set = redeemed link (opens
// the side-by-side comparison), partnerId null = waiting for the partner.
// On phones the link is 44 px tall (section 11), the pill inside keeps its size.
function CoilTag({ coil, href, linkedLabel, pendingLabel }: { coil: CoilListingInfo; href: string; linkedLabel: string; pendingLabel: string }) {
    if (!coil) return null
    if (coil.partnerId) {
        return (
            <a href={href} className="group/coil inline-flex min-h-11 items-center no-underline md:min-h-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 font-semibold text-[#1D4ED8] transition-colors duration-150 ease-out group-hover/coil:bg-primary/15">
                    {linkedLabel}
                    <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                </span>
            </a>
        )
    }
    return <span className="rounded-full bg-muted px-2 font-medium text-foreground/85">{pendingLabel}</span>
}

// The list is read from the database on every request, and so are the
// counts per task and country (review of 2026-12, finding 16). Until v0.35.1
// both were kept for 60 seconds across requests: an entry its lecturer had
// taken back stayed on this page for up to a minute, while the privacy
// policy says a retracted entry is no longer displayed. The page is dynamic
// anyway (it reads searchParams), and both queries are short. COIL info is
// attached here so the server-rendered page matches the JSON API's rows.
const listRankings = async (taskName: string, country?: string, institution?: string, limit?: number) => {
    const rows = await listPublishedSessions({ taskName, country, institution, limit })
    if (rows === null) return null

    const coilInfo = await getCoilInfoByPublicationIds(rows.map((row) => row.id))
    return rows.map((row) => ({ ...row, coil: coilInfo?.get(row.id) ?? null }))
}

const RANKED_TASK_NAMES = Object.keys(taskDefinitions).filter((name) => taskDefinitions[name].notRanked !== true)

// the task a rankings URL names, when it is one the page lists (an unknown
// or unranked task, or none, opens the default list: null)
function rankedTask(raw: unknown): string | null {
    return typeof raw === "string" && raw in taskDefinitions && taskDefinitions[raw].notRanked !== true ? raw : null
}

export async function generateMetadata({
    params,
    searchParams
}: {
    params: Promise<{ locale: string }>
    searchParams?: Promise<Record<string, string | string[] | undefined>>
}): Promise<Metadata> {
    const segment = (await params).locale
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale, namespace: "meta.pages.rankings" })
    // each task's list is its own page; the country and institution filters
    // narrow that list and share its canonical URL. v0.29: /rankings without
    // a task shows the task with the most entries, which changes over time,
    // so it is its own canonical page and every ?task= list keeps its own
    const task = rankedTask(((await searchParams) ?? {}).task)
    return {
        title: t("title"),
        description: t("description"),
        alternates: pageAlternates("/rankings", segment, task === null ? "" : `?task=${encodeURIComponent(task)}`)
    }
}

// a plot's tick labels; the wide and the narrow set are both rendered, CSS shows one
function PlotTicks({ ticks, format, className }: { ticks: RankingsPlotTick[]; format: (value: number) => string; className: string }) {
    return (
        <>
            {ticks.map((tick) => (
                <span
                    key={tick.value}
                    aria-hidden="true"
                    className={`absolute bottom-0 -translate-x-1/2 flex-col items-center gap-[3px] font-mono text-[12.5px] leading-[1.3] text-muted-foreground ${className}`}
                    style={{ left: `${tick.left.toFixed(2)}%` }}
                >
                    <span className="h-1.5 w-px bg-input" />
                    {format(tick.value)}
                </span>
            ))}
        </>
    )
}

// v0.29 (decisions 5 and 6): one numbered dot per class of the list shown,
// the number is its place in the list; the task's lab range as a grey band.
// Server-rendered, no script, one image with a name (the list below is the
// accessible form of the data).
function DotPlot({ plot, label, format }: { plot: RankingsPlot; label: string; format: (value: number) => string }) {
    const size = plot.small ? "h-2.5 w-2.5 border" : "h-[26px] w-[26px] border-2"
    const style = { "--plot-h": `${plot.height}px`, "--plot-h-narrow": `${plot.heightNarrow}px` } as CSSProperties
    return (
        <div role="img" aria-label={label} className="keep-ltr relative mx-3.5 h-[var(--plot-h-narrow)] md:h-[var(--plot-h)]" style={style}>
            {plot.band && (
                <span
                    aria-hidden="true"
                    className="absolute bottom-[30px] top-1.5 rounded-lg bg-muted"
                    style={{ left: `${plot.band.left.toFixed(2)}%`, width: `${plot.band.width.toFixed(2)}%` }}
                />
            )}
            <span aria-hidden="true" className="absolute -left-3.5 -right-3.5 bottom-[30px] h-px bg-input" />
            <PlotTicks ticks={plot.ticksNarrow} format={format} className="flex md:hidden" />
            <PlotTicks ticks={plot.ticks} format={format} className="hidden md:flex" />
            {plot.dots.map((dot) => (
                <span
                    key={dot.rank}
                    aria-hidden="true"
                    className={`absolute bottom-[var(--dot-b-narrow)] inline-flex -translate-x-1/2 items-center justify-center rounded-full border-white font-mono text-[12.5px] font-semibold text-white md:bottom-[var(--dot-b)] ${size} ${dot.selected ? "bg-foreground" : "bg-primary"}`}
                    style={{
                        left: `${dot.left.toFixed(2)}%`,
                        "--dot-b": `${plot.dotBottom(dot.level)}px`,
                        "--dot-b-narrow": `${plot.dotBottom(dot.levelNarrow)}px`
                    } as CSSProperties}
                >
                    {plot.small ? null : dot.rank}
                </span>
            ))}
        </div>
    )
}

// the rows' meta line: the class label, the tags and the settings
function MetaLine({ children }: { children: ReactNode }) {
    return <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[13.5px] leading-normal text-muted-foreground">{children}</div>
}

export default async function RankingsPage(props: {
    params: Promise<{ locale: string }>
    searchParams?: Promise<Record<string, string | string[] | undefined>>
}) {
    const locale = resolveAppLocale((await props.params).locale)
    setRequestLocale(locale)
    const searchParams = (await props.searchParams) ?? {}
    const t = await getTranslations("pages.rankings")
    const translate = await getTranslations()

    // v0.29: the listed classes per task decide the tabs and the default task
    const entryCounts = await countPublishedSessionsByTaskAndCountry()
    const countsKnown = entryCounts !== null
    const stats = tallyRankingsEntries(entryCounts ?? [], RANKED_TASK_NAMES)
    // v0.16.5: tasks the rankings never list (notRanked) are not offered
    const taskName = rankedTask(searchParams.task) ?? defaultRankingsTask(stats, RANKED_TASK_NAMES, DEFAULT_TASK)
    const rawCountry = typeof searchParams.country === "string" ? searchParams.country.toUpperCase() : ""
    // v0.34.0: "International" (an automatic entry of a class from several countries) is a filter value too
    const country = COUNTRY_CODES.has(rawCountry) || rawCountry === INTERNATIONAL_COUNTRY_CODE ? rawCountry : undefined
    const institution = typeof searchParams.institution === "string" && searchParams.institution.trim().length > 0
        ? searchParams.institution.trim().slice(0, 120)
        : undefined

    // v0.25.0 (owner decision 4): everything is ranked; the switch "Only
    // standard settings" (?standard=1, so a link keeps it) hides the entries
    // with different or unrecorded settings, and the ranks count what is shown
    const standardOnly = readStandardOnlyParam(searchParams[STANDARD_SETTINGS_PARAM])
    const filtersActive = country !== undefined || institution !== undefined || standardOnly
    const listingLimit = rankingsListingLimit(standardOnly) ?? DEFAULT_LISTING_LIMIT
    const listedRows = await listRankings(taskName, country, institution, listingLimit)
    const rows = listedRows !== null && standardOnly ? onlyStandardSettings(listedRows) : listedRows
    // the task's whole list (the plot's axis stays put while filters narrow
    // the list); the same rows when no filter is set
    const wholeRows = filtersActive ? await listRankings(taskName, undefined, undefined, undefined) : listedRows
    const taskStats = stats.get(taskName) ?? (entryCounts === null && wholeRows ? rankingsStatsFromRows(wholeRows) : { count: 0, countries: [] })

    const definition = taskDefinitions[taskName]
    // v0.29 (decision 2): the scientific names, the student name where a task has none
    const taskTitle = (name: string) => {
        const task = taskDefinitions[name]
        const key = task.instructorName ? task.instructorNameKey ?? `tasks.meta.${name}.instructorName` : `tasks.meta.${name}.displayName`
        return translate.has(key as never) ? translate(key as never) : task.instructorName ?? task.displayName
    }
    const dateFormat = new Intl.DateTimeFormat(displayTag(locale), { dateStyle: "medium" })
    // v0.34.0: an automatic entry shows its month only (stored as the first
    // of the month, UTC)
    const monthFormat = new Intl.DateTimeFormat(displayTag(locale), { month: "long", year: "numeric", timeZone: "UTC" })
    const rowDate = (row: { auto: boolean; publishedAt: Date | string }) => (row.auto ? monthFormat : dateFormat).format(new Date(row.publishedAt))
    // an automatic entry names no institution
    const entryName = (row: { auto: boolean; institution: string }) => row.auto ? t("auto.name") : row.institution
    // v0.29: country names in the page's language (the publish form keeps
    // the English names of countries.ts)
    const regionNames = new Intl.DisplayNames([intlTag(locale)], { type: "region" })
    const countryName = (code: string) => {
        if (code === INTERNATIONAL_COUNTRY_CODE) return t("auto.international")
        const name = regionNames.of(code)
        return name && name !== code ? name : COUNTRIES.find((entry) => entry.code === code)?.name ?? code
    }
    const metricLabel = translate(`tasks.meta.${taskName}.distribution.label`)
    // metric-direction hint so the ranking order is self-explanatory; a
    // preference (delay discounting) or an observed difference (v0.16.3:
    // the D score of the IAT) is sorted by value without better or worse,
    // each with its own wording. v0.29 (decision 1): this hint carries what
    // the long intro said about those measures, on exactly those tasks
    const measure = definition.distribution.measure
    const preference = measure === "preference" || measure === "observed"
    const directionHint = t(measure ? `directionHint.${measure}` : `directionHint.${definition.distribution.betterDirection}`)
    // experimental tasks are listed too: their results come with the note
    const experimentalTask = isExperimentalConfig(definition, definition.defaultConfig)
    const tExperimental = await getTranslations("common.experimental")
    // delay discounting: the headline is a step of the delay scale, shown as time
    const delayStage = definition.distribution.valueFormat === "delayStage"
    const delayFormatter = delayStage ? createDelayFormatter(translate) : null
    // v0.29: the page's decimal mark ("17,5" on the German page)
    const formatNumber = (value: number) => localiseDecimal(String(Math.round(value * 100) / 100), locale)
    const formatHeadline = (value: number | null) => value === null
        ? "–"
        : delayFormatter ? delayFormatter.plain(value) : formatNumber(value)

    // server-rendered A/B compare selection: ?a=<id> marks the first class
    const rawSelected = typeof searchParams.a === "string" ? searchParams.a : ""
    const selectedId = UUID_PATTERN.test(rawSelected) ? rawSelected : undefined
    const selectedRow = selectedId && rows ? rows.find((row) => row.id === selectedId) : undefined

    const filterParams: Record<string, string> = { task: taskName }
    if (country) filterParams.country = country
    if (institution) filterParams.institution = institution
    if (standardOnly) filterParams[STANDARD_SETTINGS_PARAM] = "1"
    const filterQuery = `?${new URLSearchParams(filterParams).toString()}`
    const withParams = (extra: Record<string, string>) => `?${new URLSearchParams({ ...filterParams, ...extra }).toString()}`
    // "Reset filters" keeps the compare choice
    const resetQuery = `?${new URLSearchParams(selectedId ? { task: taskName, a: selectedId } : { task: taskName }).toString()}`
    const taskHref = (name: string) => `/${locale}/rankings?task=${encodeURIComponent(name)}`
    const compareHref = (a: string, b: string) => `/${locale}/rankings/compare?a=${a}&b=${b}`

    const serviceDown = rows === null
    const switcher = rankingsSwitcher(stats, RANKED_TASK_NAMES, taskName, taskTitle, locale)
    // the list itself decides; the count (cached on its own) only tells a
    // filtered empty list from a task without entries
    const hasEntries = rows !== null && (rows.length > 0 || (filtersActive && taskStats.count > 0))

    // v0.29 (decision 7): only the countries that occur in this task's list,
    // named in the page's language; a country from a link stays selectable
    const countryOptions = taskStats.countries.map((entry) => ({ ...entry, name: countryName(entry.code) }))
    if (country && !countryOptions.some((entry) => entry.code === country)) countryOptions.push({ code: country, count: 0, name: countryName(country) })
    countryOptions.sort((a, b) => a.name.localeCompare(b.name, intlTag(locale)))

    // the plot: the classes of the list shown with a value, numbered with their places
    const benchmark = definition.distribution.benchmark ?? null
    const plotDots = (rows ?? [])
        .map((row, index) => ({ rank: index + 1, value: row.headlineMetric, selected: row.id === selectedId }))
        .filter((dot): dot is { rank: number; value: number; selected: boolean } => dot.value !== null && Number.isFinite(dot.value))
    const showPlot = showRankingsPlot({ dotCount: plotDots.length, hasBenchmark: benchmark !== null, delayStage })
    const plot = showPlot
        ? rankingsPlot({
            dots: plotDots,
            domainValues: (wholeRows ?? []).map((row) => row.headlineMetric).filter((value): value is number => value !== null && Number.isFinite(value)),
            benchmark
        })
        : null
    // the lab range in the notation of the plot's tick labels just above it
    // ("15–40", as on the canvas; no "40,0–120" mix of decimal places)
    const bandRange = benchmark ? rankingsRangeText(benchmark, formatNumber) : ""

    const rowName = (row: { auto: boolean; institution: string; sessionLabel: string | null }) => row.sessionLabel ? `${entryName(row)} · ${row.sessionLabel}` : entryName(row)
    // "International" is not a country in the count of countries
    const countryCount = taskStats.countries.filter((entry) => entry.code !== INTERNATIONAL_COUNTRY_CODE).length
    const compareText = selectedRow
        ? t("compare.chosen", { name: rowName(selectedRow) })
        : selectedId ? t("compare.hintActive") : t("compare.intro")

    const sidePadding = "px-4 sm:px-6"

    return (
        <div className="page-transition flex flex-1 flex-col gap-6 pb-4 sm:pt-2 lg:gap-9">
            <div className="flex flex-col gap-3">
                <h1 className="break-words font-display text-[clamp(2.125rem,4.2vw,2.875rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-foreground [text-wrap:balance]">{t("title")}</h1>
                <p className="max-w-[40em] text-[17px] leading-[1.55] text-foreground/75 sm:text-lg">{t("lead")}</p>
                <a href={`#${HOW_SECTION_ID}`} className="inline-flex min-h-11 items-center self-start md:min-h-8 text-[15.5px] font-semibold text-[#1D4ED8] underline underline-offset-[3px] hover:text-[#1E3A8A]">
                    {t("howLink")}
                </a>
            </div>

            {/* v0.34.1: the panel behind the link from the dashboard
                (#manage=…) comes first; a lecturer who follows that link
                came for it. Without such a link it renders nothing. */}
            <AutoEntryManager />

            {/* shown whenever the list loads; without the counts (their query
                failed) there are no tabs and the menu lists every task, without groups */}
            {!serviceDown && (
                <nav aria-label={t("taskLabel")} className="flex flex-col gap-2.5">
                    <p aria-hidden="true" className="text-sm font-semibold leading-[1.4] text-foreground/75">{t("taskLabel")}</p>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
                        {switcher.tabs.map((tab) => {
                            const active = tab.taskName === taskName
                            return (
                                <a
                                    key={tab.taskName}
                                    href={taskHref(tab.taskName)}
                                    aria-current={active ? "page" : undefined}
                                    className={`inline-flex min-h-[46px] min-w-0 max-w-full items-center gap-2.5 rounded-full border py-1.5 ps-4 pe-2 text-[15px] font-semibold leading-[1.25] no-underline transition-colors duration-150 ease-out ${active ? "border-foreground bg-foreground text-white" : "border-border bg-card text-foreground hover:border-input hover:bg-muted/50"}`}
                                >
                                    <span className="min-w-0 break-words">{taskTitle(tab.taskName)}</span>
                                    <span className={`min-w-[26px] shrink-0 rounded-full px-2 py-0.5 text-center font-mono text-[12.5px] font-medium ${active ? "bg-[#2A3147] text-white" : "bg-muted text-foreground/80"}`}>{tab.count}</span>
                                </a>
                            )
                        })}
                        <details id={TASK_MENU_ID} className="group relative min-w-[min(100%,220px)] flex-[0_1_280px]">
                            <summary
                                className={`flex min-h-[46px] cursor-pointer list-none items-center gap-2 rounded-full border py-1.5 ps-4 pe-3 text-[15px] font-medium transition-colors duration-150 ease-out [&::-webkit-details-marker]:hidden ${switcher.currentInMenu ? "border-foreground bg-foreground text-white" : "border-input bg-card text-foreground hover:bg-muted/50"}`}
                            >
                                <span className="min-w-0 flex-1 truncate">{switcher.currentInMenu ? taskTitle(taskName) : t("otherTask")}</span>
                                <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out group-open:rotate-180" aria-hidden="true" />
                            </summary>
                            <div className="absolute start-0 top-[50px] z-20 max-h-[340px] w-[min(380px,calc(100vw-2rem))] overflow-y-auto rounded-[14px] border border-border bg-card p-1.5 shadow-[0_18px_40px_-22px_rgba(8,13,33,0.45)]">
                                {switcher.moreWithEntries.length > 0 && (
                                    <>
                                        <p className="px-2.5 pb-1 pt-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">{t("withEntries")}</p>
                                        <ul className="mb-1">
                                            {switcher.moreWithEntries.map((task) => (
                                                <li key={task.taskName}>
                                                    <a
                                                        href={taskHref(task.taskName)}
                                                        aria-current={task.taskName === taskName ? "page" : undefined}
                                                        className={`flex min-h-11 items-center gap-2 rounded-lg md:min-h-[38px] px-2.5 py-1 text-[14.5px] leading-[1.3] text-foreground no-underline hover:bg-muted ${task.taskName === taskName ? "bg-primary/10 font-semibold" : ""}`}
                                                    >
                                                        <span className="min-w-0 flex-1">{taskTitle(task.taskName)}</span>
                                                        <span className="shrink-0 font-mono text-[12.5px] text-muted-foreground">{task.count}</span>
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    </>
                                )}
                                {countsKnown && (
                                    <p className="px-2.5 pb-1 pt-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">{t("withoutEntries")}</p>
                                )}
                                <ul>
                                    {switcher.withoutEntries.map((name) => (
                                        <li key={name}>
                                            <a
                                                href={taskHref(name)}
                                                aria-current={name === taskName ? "page" : undefined}
                                                className={`flex min-h-11 items-center rounded-lg md:min-h-[38px] px-2.5 py-1 text-[14.5px] leading-[1.3] text-foreground no-underline hover:bg-muted ${name === taskName ? "bg-primary/10 font-semibold" : ""}`}
                                            >
                                                {taskTitle(name)}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </details>
                        <RankingsMenuDismiss menuId={TASK_MENU_ID} />
                    </div>
                </nav>
            )}

            <section aria-labelledby="rankings-task-title" className="flex min-w-0 flex-col rounded-[20px] border border-border/60 bg-card">
                <div className={`flex flex-wrap items-start gap-x-6 gap-y-3 pb-4 pt-4 sm:pt-6 ${sidePadding}`}>
                    <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-1">
                        <h2 id="rankings-task-title" className="break-words font-display text-[22px] font-semibold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[28px]">{taskTitle(taskName)}</h2>
                        <p className="text-[15.5px] leading-normal text-foreground/75">
                            <strong className="font-semibold text-foreground">{metricLabel}</strong>
                            {" · "}
                            {directionHint}
                        </p>
                        {!serviceDown && hasEntries && (
                            <p className="text-[14.5px] leading-normal text-muted-foreground">{t("summary", { classes: taskStats.count, countries: countryCount })}</p>
                        )}
                    </div>
                    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-4 gap-y-2">
                        <a href={`/${locale}/try/${taskName}`} className="inline-flex min-h-11 items-center md:min-h-10 gap-1.5 text-[15px] font-semibold text-[#1D4ED8] no-underline hover:text-[#1E3A8A] hover:underline hover:underline-offset-[3px]">
                            {t("tryTask")}
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                        </a>
                        {rows !== null && rows.length > 0 && (
                            <a
                                href={`/api/rankings/csv${filterQuery}&locale=${locale}`}
                                className="inline-flex min-h-11 items-center gap-2 rounded-xl border md:min-h-10 border-input bg-card px-3.5 text-[14.5px] font-semibold text-foreground no-underline transition-colors duration-150 ease-out hover:bg-muted/50"
                            >
                                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                                {t("csvButton")}
                            </a>
                        )}
                    </div>
                </div>

                {rows === null ? (
                    <p className={`pb-6 text-[15.5px] text-muted-foreground ${sidePadding}`}>{t("unavailable")}</p>
                ) : !hasEntries ? (
                    <>
                        {experimentalTask && (
                            <p className="mx-4 mb-3.5 rounded-xl border border-[#F1C27D] bg-[#FFF7E8] px-3 py-2 text-[14.5px] leading-[1.45] text-[#7A3D06] sm:mx-6">{tExperimental("resultNote")}</p>
                        )}
                        {/* decision 11: a task without entries keeps today's single sentence */}
                        <p className={`pb-6 text-[15.5px] leading-normal text-muted-foreground ${sidePadding}`}>{t("empty")}</p>
                    </>
                ) : (
                    <>
                        {plot && (
                            <figure className={`flex flex-col gap-2 pb-3.5 pt-1 ${sidePadding}`}>
                                <DotPlot plot={plot} label={t("plot.label", { count: plotDots.length, metric: metricLabel })} format={formatNumber} />
                                <figcaption className="text-[13.5px] leading-normal text-muted-foreground">
                                    {t("plot.caption")}
                                    {plot.band && (
                                        <>
                                            {" "}
                                            {t("plot.band", { range: bandRange, source: benchmark?.source ?? "" })}
                                            {anyBelowRange(plotDots.map((dot) => dot.value), benchmark) && <> {t("plot.below")}</>}
                                        </>
                                    )}
                                </figcaption>
                            </figure>
                        )}

                        {experimentalTask && (
                            <p className="mx-4 mb-3.5 rounded-xl border border-[#F1C27D] bg-[#FFF7E8] px-3 py-2 text-[14.5px] leading-[1.45] text-[#7A3D06] sm:mx-6">{tExperimental("resultNote")}</p>
                        )}

                        {/* v0.29 (decision 7): no apply button with JavaScript; the form stays a GET form */}
                        <form id={FILTER_FORM_ID} method="get" className={`flex flex-wrap items-center gap-x-3.5 gap-y-2.5 border-t border-border/40 py-3 ${sidePadding}`}>
                            <input type="hidden" name="task" value={taskName} />
                            {selectedId && <input type="hidden" name="a" value={selectedId} />}
                            <label className="relative min-w-[min(100%,190px)] flex-[1_1_100%] sm:max-w-[230px] sm:flex-[0_1_230px]">
                                <span className="sr-only">{t("filters.country")}</span>
                                <select
                                    name="country"
                                    defaultValue={country ?? ""}
                                    className={`h-11 w-full min-w-0 appearance-none rounded-xl border bg-[length:15px] bg-[right_10px_center] rtl:bg-[left_10px_center] bg-no-repeat py-0 ps-3.5 pe-8 text-[15px] font-medium text-foreground ${country ? "border-primary bg-primary/10" : "border-input bg-card"}`}
                                    style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233A4257' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
                                >
                                    <option value="">{`${t("filters.allCountries")} (${taskStats.count})`}</option>
                                    {countryOptions.map((entry) => (
                                        <option key={entry.code} value={entry.code}>{`${entry.name} (${entry.count})`}</option>
                                    ))}
                                </select>
                            </label>
                            <label className="relative min-w-0 flex-[1_1_100%] sm:max-w-[320px] sm:flex-[1_1_220px]">
                                <span className="sr-only">{t("filters.institutionPlaceholder")}</span>
                                <Search className="pointer-events-none absolute start-[13px] top-[13px] h-[18px] w-[18px] text-muted-foreground" aria-hidden="true" />
                                <input
                                    type="search"
                                    name="institution"
                                    defaultValue={institution ?? ""}
                                    placeholder={t("filters.institutionPlaceholder")}
                                    autoComplete="off"
                                    className={`h-11 w-full rounded-xl border bg-card ps-10 pe-3 text-[15px] text-foreground placeholder:text-muted-foreground ${institution ? "border-primary" : "border-input"}`}
                                />
                            </label>
                            {/* the label wraps next to the switch (long translations at 320 px) */}
                            <label className="inline-flex min-h-11 min-w-0 max-w-full cursor-pointer items-center gap-2 text-[15px] font-medium text-foreground/90">
                                <input
                                    type="checkbox"
                                    role="switch"
                                    name={STANDARD_SETTINGS_PARAM}
                                    value="1"
                                    defaultChecked={standardOnly}
                                    aria-describedby={standardOnly ? "rankings-standard-note" : undefined}
                                    className="peer sr-only"
                                />
                                <span
                                    aria-hidden="true"
                                    className="relative h-[22px] w-[38px] shrink-0 rounded-full bg-input transition-colors duration-150 ease-out after:absolute after:start-[3px] after:top-[3px] after:h-4 after:w-4 after:rounded-full after:bg-white after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-4 rtl:peer-checked:after:-translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 motion-safe:after:transition-transform motion-safe:after:duration-150"
                                />
                                <span className="min-w-0 break-words">{t("settings.filterLabel")}</span>
                            </label>
                            <noscript>
                                <button type="submit" className="h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-[hsl(var(--primary-hover))]">
                                    {t("filters.apply")}
                                </button>
                            </noscript>
                            {/* the count while a filter is set, and when the listing stopped at its row limit (section 10) */}
                            <p role="status" className="ms-auto flex flex-wrap items-center gap-x-2.5 text-sm leading-[1.4] text-muted-foreground empty:hidden">
                                {showRankingsCount({ filtersActive, listed: listedRows?.length ?? 0, limit: listingLimit, shown: rows.length, total: taskStats.count }) && (
                                    <span className="tabular-nums">{t("filters.shown", { shown: rows.length, total: taskStats.count })}</span>
                                )}
                                {filtersActive && (
                                    <a href={resetQuery} className="inline-flex min-h-11 items-center font-semibold md:min-h-8 text-[#1D4ED8] underline underline-offset-[3px]">{t("filters.reset")}</a>
                                )}
                            </p>
                            {standardOnly && (
                                <p id="rankings-standard-note" className="basis-full text-[13.5px] leading-[1.45] text-muted-foreground">{t("settings.filterNote")}</p>
                            )}
                        </form>
                        <RankingsFilterAutoSubmit formId={FILTER_FORM_ID} />

                        <div className={`flex flex-wrap items-center gap-x-3.5 gap-y-1 border-t border-border/40 py-2.5 text-[14.5px] leading-[1.45] text-foreground/90 ${selectedId ? "bg-primary/10" : ""} ${sidePadding}`}>
                            <ArrowLeftRight className="h-[17px] w-[17px] shrink-0 text-[#1D4ED8]" aria-hidden="true" />
                            <span className="min-w-0 flex-[1_1_220px]">{compareText}</span>
                            {selectedId && (
                                <a href={filterQuery} className="inline-flex min-h-11 items-center font-semibold md:min-h-8 text-[#1D4ED8] underline underline-offset-[3px]">{t("compare.clear")}</a>
                            )}
                        </div>

                        {rows.length === 0 ? (
                            <div className="mx-4 my-4 flex flex-wrap items-center gap-x-[18px] gap-y-2.5 rounded-[14px] border border-dashed border-border p-[22px] sm:mx-6">
                                <p className="flex-[1_1_280px] text-[15.5px] leading-[1.45] text-foreground/80">{t("filters.none")}</p>
                                <a href={resetQuery} className="inline-flex min-h-11 items-center rounded-xl border border-input bg-card px-4 text-[15px] font-semibold text-foreground no-underline hover:bg-muted/50">{t("filters.reset")}</a>
                            </div>
                        ) : (
                            <>
                                {/* phones and tablets: stacked rows, every value with its label in text */}
                                <ol className="lg:hidden">
                                    {rows.map((row, index) => (
                                        <li key={row.id} className={`flex flex-wrap items-center gap-x-[18px] gap-y-2.5 border-t border-border/40 py-3.5 ${row.id === selectedId ? "bg-[#F3F5FA]" : ""} ${sidePadding}`}>
                                            <RankBadge rank={index + 1} label={t("table.rank")} plain={preference} />
                                            <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                                                <div className="flex flex-wrap items-center gap-x-[9px] gap-y-1">
                                                    <CountryMark code={row.country} name={countryName(row.country)} />
                                                    <span className="min-w-0 break-words text-[16.5px] font-semibold leading-[1.3] text-foreground [overflow-wrap:anywhere]">{entryName(row)}</span>
                                                </div>
                                                <MetaLine>
                                                    {row.auto && <AutoTag label={t("auto.tag")} hint={t("auto.tagHint")} />}
                                                    {row.sessionLabel && <span>{row.sessionLabel}</span>}
                                                    {row.hasDemographics && <span className="rounded-full bg-muted px-2 font-medium text-foreground/85">{t("demographicsBadge")}</span>}
                                                    <CoilTag coil={row.coil} href={row.coil?.partnerId ? compareHref(row.id, row.coil.partnerId) : ""} linkedLabel={t("coil.linkedLabel")} pendingLabel={t("coil.pendingLabel")} />
                                                    <span>{publicationSettingsText(publicationSettingsStatus(row.taskName, row.taskVersion, row.settings), translate, locale)}</span>
                                                </MetaLine>
                                            </div>
                                            <dl className="m-0 flex basis-full flex-wrap items-baseline gap-x-[18px] gap-y-0.5">
                                                <div className="flex items-baseline gap-[7px]">
                                                    <dd className="m-0 font-mono text-[22px] font-semibold leading-[1.2] text-foreground">{formatHeadline(row.headlineMetric)}</dd>
                                                    <dt className="text-[13.5px] text-muted-foreground">{metricLabel}</dt>
                                                </div>
                                                <div className="flex items-baseline gap-[5px] text-sm text-muted-foreground">
                                                    <dd className="m-0 tabular-nums text-foreground/90">{row.participantCount}</dd>
                                                    <dt>{t("table.participants")}</dt>
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    <dt className="sr-only">{t("table.published")}</dt>
                                                    <dd className="m-0 tabular-nums">{rowDate(row)}</dd>
                                                </div>
                                            </dl>
                                            <div className="flex basis-full flex-wrap items-center gap-x-2.5 gap-y-1">
                                                {row.id === selectedId ? (
                                                    <SelectedPill label={t("compare.selected")} />
                                                ) : selectedId ? (
                                                    <a href={compareHref(selectedId, row.id)} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[10px] bg-primary px-3.5 text-[14.5px] font-semibold text-white no-underline transition-colors duration-150 ease-out hover:bg-[hsl(var(--primary-hover))]">{t("compare.open")}</a>
                                                ) : (
                                                    <a href={withParams({ a: row.id })} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[10px] border border-input bg-card px-3.5 text-[14.5px] font-semibold text-foreground no-underline transition-colors duration-150 ease-out hover:bg-muted/50">{t("compare.pick")}</a>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ol>

                                {/* wide screens: a real table with column heads */}
                                <table className="hidden w-full table-fixed border-collapse text-left rtl:text-right lg:table">
                                    <thead>
                                        <tr className="border-t border-border/40 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                                            <th scope="col" className="w-[82px] py-[9px] ps-6 pe-[18px] font-semibold">{t("table.rank")}</th>
                                            <th scope="col" className="py-[9px] pe-[18px] font-semibold">{t("table.institution")}</th>
                                            <th scope="col" className="w-[168px] hyphens-auto break-words py-[9px] pe-[18px] font-semibold">{metricLabel}</th>
                                            <th scope="col" className="w-[134px] py-[9px] pe-[18px] font-semibold">{t("table.participants")}</th>
                                            <th scope="col" className="w-[136px] py-[9px] pe-[18px] font-semibold">{t("table.published")}</th>
                                            <th scope="col" className="w-[220px] py-[9px] pe-6 font-semibold">{t("table.compare")}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rows.map((row, index) => (
                                            <tr key={row.id} className={`border-t border-border/40 align-middle ${row.id === selectedId ? "bg-[#F3F5FA]" : ""}`}>
                                                <td className="py-3.5 ps-6 pe-[18px]">
                                                    <RankBadge rank={index + 1} label={t("table.rank")} plain={preference} />
                                                </td>
                                                <td className="py-3.5 pe-[18px]">
                                                    <div className="flex min-w-0 flex-col gap-[3px]">
                                                        <div className="flex flex-wrap items-center gap-x-[9px] gap-y-1">
                                                            <CountryMark code={row.country} name={countryName(row.country)} />
                                                            <span className="min-w-0 break-words text-[16.5px] font-semibold leading-[1.3] text-foreground [overflow-wrap:anywhere]">{entryName(row)}</span>
                                                        </div>
                                                        <MetaLine>
                                                            {row.auto && <AutoTag label={t("auto.tag")} hint={t("auto.tagHint")} />}
                                                            {row.sessionLabel && <span>{row.sessionLabel}</span>}
                                                            {row.hasDemographics && <span className="rounded-full bg-muted px-2 font-medium text-foreground/85">{t("demographicsBadge")}</span>}
                                                            <CoilTag coil={row.coil} href={row.coil?.partnerId ? compareHref(row.id, row.coil.partnerId) : ""} linkedLabel={t("coil.linkedLabel")} pendingLabel={t("coil.pendingLabel")} />
                                                            <span>{publicationSettingsText(publicationSettingsStatus(row.taskName, row.taskVersion, row.settings), translate, locale)}</span>
                                                        </MetaLine>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 pe-[18px] font-mono text-xl font-semibold leading-[1.2] text-foreground">{formatHeadline(row.headlineMetric)}</td>
                                                <td className="py-3.5 pe-[18px] text-[15px] tabular-nums text-foreground/90">{row.participantCount}</td>
                                                <td className="py-3.5 pe-[18px] text-[14.5px] tabular-nums text-muted-foreground">{rowDate(row)}</td>
                                                <td className="py-3.5 pe-6">
                                                    {row.id === selectedId ? (
                                                        <SelectedPill label={t("compare.selected")} />
                                                    ) : selectedId ? (
                                                        <a href={compareHref(selectedId, row.id)} className="inline-flex min-h-[38px] items-center justify-center rounded-[10px] bg-primary px-3.5 text-center text-[14.5px] font-semibold leading-tight text-white no-underline transition-colors duration-150 ease-out hover:bg-[hsl(var(--primary-hover))]">{t("compare.open")}</a>
                                                    ) : (
                                                        <a href={withParams({ a: row.id })} className="inline-flex min-h-[38px] items-center justify-center rounded-[10px] border border-input bg-card px-3.5 text-[14.5px] font-semibold text-foreground no-underline transition-colors duration-150 ease-out hover:bg-muted/50">{t("compare.pick")}</a>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </>
                        )}

                        <p className={`border-t border-border/40 pb-4 pt-3 text-[13.5px] leading-normal text-muted-foreground ${sidePadding}`}>
                            {t("notVerified")}
                            {" "}
                            {t("minNote", { min: MIN_PUBLISH_PARTICIPANTS })}
                        </p>
                    </>
                )}
            </section>

            {/* v0.29 (decision 12): how a class gets on the list */}
            <section id={HOW_SECTION_ID} aria-labelledby={`${HOW_SECTION_ID}-title`} className="flex scroll-mt-24 flex-col gap-3.5">
                <h2 id={`${HOW_SECTION_ID}-title`} className="font-display text-xl font-semibold leading-[1.2] tracking-[-0.02em] text-foreground sm:text-2xl">{t("how.title")}</h2>
                <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap-3">
                    {([1, 2, 3] as const).map((step) => (
                        <li key={step} className="flex gap-3 rounded-2xl border border-border/60 bg-card px-[18px] py-4">
                            <span aria-hidden="true" className="inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-muted font-mono text-[13.5px] font-semibold text-foreground">{step}</span>
                            <span className="flex min-w-0 flex-col gap-0.5">
                                <strong className="text-base font-semibold leading-[1.35] text-foreground">{t(`how.step${step}Title`)}</strong>
                                <span className="text-[14.5px] leading-normal text-foreground/75">{t(`how.step${step}Text`, { min: MIN_PUBLISH_PARTICIPANTS })}</span>
                            </span>
                        </li>
                    ))}
                </ol>
                <a href={`/${locale}/instructor`} className="inline-flex min-h-[46px] items-center self-start rounded-xl border border-input bg-card px-5 text-[15.5px] font-semibold text-foreground no-underline transition-colors duration-150 ease-out hover:bg-muted/50">
                    {t("createSession")}
                </a>
            </section>

            {/* v0.24.0: the entries this browser published, with Retract (client only) */}
            <YourPublications />
        </div>
    )
}

function SelectedPill({ label }: { label: string }) {
    return (
        <span className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full bg-foreground px-[11px] text-[13.5px] font-semibold text-white">
            <Check className="h-3 w-3 shrink-0" strokeWidth={3} aria-hidden="true" />
            {label}
        </span>
    )
}
