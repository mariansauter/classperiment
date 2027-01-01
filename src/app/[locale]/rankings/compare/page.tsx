import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { ConditionsPlot, formatMetricValue, translateMaybe } from "@/components/presenter/ConditionsPlot"
import { DemographicsCard } from "@/components/presenter/DemographicsCard"
import type { DemographicsSummary } from "@/lib/demographics"
import { getPublishedSessionsByIds } from "@/lib/server/publish"
import { getPresenterDefinition, localisePresenterNumberText, stripPresenterIndividuals, type InstructorPresenterData } from "@/lib/tasks/instructorPresenter"
import { taskDefinitions } from "@/lib/tasks/taskMetadata"
import { createDelayFormatter } from "@/lib/delayDisplay"
import { matchPublicationTasks } from "@/lib/taskVersionCompat"
import { resolveAppLocale } from "@/lib/locale"
import { pageAlternates } from "@/lib/seo"
import { CountryMark } from "@/components/rankings/CountryMark"
import { publicationSettingsText } from "@/components/rankings/publicationSettingsText"
import { differingSettings, publicationSettingsStatus } from "@/lib/publicationSettings"
import { displayTag, listJoin } from "@/lib/locale/format"

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function generateMetadata({
    params,
    searchParams
}: {
    params: Promise<{ locale: string }>
    searchParams?: Promise<Record<string, string | string[] | undefined>>
}): Promise<Metadata> {
    const segment = (await params).locale
    const locale = resolveAppLocale(segment)
    const t = await getTranslations({ locale, namespace: "meta.pages.rankingsCompare" })
    // a comparison is the pair it shows: its canonical URL keeps ?a=&b= (the
    // page without a valid pair only asks for two and is not in the sitemap)
    const query = (await searchParams) ?? {}
    const pair = [query.a, query.b].filter((value): value is string => typeof value === "string" && UUID_PATTERN.test(value))
    return {
        title: t("title"),
        description: t("description"),
        alternates: pageAlternates("/rankings/compare", segment, pair.length === 2 ? `?a=${pair[0]}&b=${pair[1]}` : "")
    }
}

export default async function RankingsComparePage(props: {
    params: Promise<{ locale: string }>
    searchParams?: Promise<Record<string, string | string[] | undefined>>
}) {
    const locale = resolveAppLocale((await props.params).locale)
    setRequestLocale(locale)
    const searchParams = (await props.searchParams) ?? {}
    const t = await getTranslations("pages.rankingsCompare")
    const translate = await getTranslations()

    const ids = [searchParams.a, searchParams.b]
        .filter((value): value is string => typeof value === "string" && UUID_PATTERN.test(value))

    const rows = ids.length === 2 ? await getPublishedSessionsByIds(ids) : []
    const dateFormat = new Intl.DateTimeFormat(displayTag(locale), { dateStyle: "medium" })
    // v0.34.0: an automatic entry is "Anonymous class" with its month only
    const tRankings = await getTranslations("pages.rankings")
    const monthFormat = new Intl.DateTimeFormat(displayTag(locale), { month: "long", year: "numeric", timeZone: "UTC" })
    const entryName = (row: { auto: boolean; institution: string }) => row.auto ? tRankings("auto.name") : row.institution
    const rowDate = (row: { auto: boolean; publishedAt: Date | string }) => (row.auto ? monthFormat : dateFormat).format(new Date(row.publishedAt))

    const header = (
        <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/[0.06] px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary">
                <span>{t("eyebrow")}</span>
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">{t("title")}</h1>
            <p className="max-w-2xl text-base leading-relaxed text-foreground/70 sm:text-lg">{t("subtitle")}</p>
            <a href={`/${locale}/rankings`} className="inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">
                <span className="rtl:inline-block rtl:-scale-x-100">←</span> {t("back")}
            </a>
        </div>
    )

    if (ids.length < 2 || rows === null || rows.length < 2) {
        const message = ids.length < 2 ? t("needTwo") : rows === null ? t("unavailable") : t("notFound")
        return (
            <div className="page-transition flex flex-1 justify-center py-4 sm:py-8">
                <div className="w-full max-w-5xl space-y-6">
                    {header}
                    <div className="rounded-[24px] border border-border/80 bg-card p-8 text-center text-muted-foreground shadow-sm">
                        {message}
                    </div>
                </div>
            </div>
        )
    }

    // comparable only with the same task AND the same task version: a new
    // version of a task measures something else under the same metric
    const taskMatch = matchPublicationTasks(rows[0], rows[1])
    const comparable = taskMatch === "comparable"
    // v0.25.0: each side shows its settings; when both were recorded and
    // differ, a note names the settings (same task and version only: other
    // pairs already carry their own note)
    const getSettingsLine = (row: NonNullable<typeof rows>[number]) => publicationSettingsText(publicationSettingsStatus(row.taskName, row.taskVersion, row.settings), translate, locale)
    const differingKeys = comparable ? differingSettings(rows[0], rows[1]) ?? [] : []
    const differingLabels = differingKeys.map((key) => {
        const field = taskDefinitions[rows[0].taskName]?.configFields.find((item) => item.key === key)
        if (!field?.labelKey) return field?.label ?? key
        return translate.has(field.labelKey as never) ? translate(field.labelKey as never) : field.label
    })

    // the translated metric label describes the task's current version; a
    // publication from an earlier version shows the label stored with it
    // delay discounting: the headline is a step of the delay scale, shown as time
    const delayFormatter = createDelayFormatter(translate)
    const formatHeadline = (row: NonNullable<typeof rows>[number]) => row.headlineMetric === null
        ? "–"
        : row.taskName in taskDefinitions && taskDefinitions[row.taskName].distribution.valueFormat === "delayStage"
            ? delayFormatter.plain(row.headlineMetric)
            : localisePresenterNumberText(String(Math.round(row.headlineMetric * 100) / 100), locale)
    const getMetricLabel = (row: NonNullable<typeof rows>[number]) => row.taskName in taskDefinitions && taskDefinitions[row.taskName].taskVersion === row.taskVersion
        ? translate(`tasks.meta.${row.taskName}.distribution.label`)
        : row.headlineLabel ?? ""
    // two versions of the same task: each card names its version
    const getTaskLine = (row: NonNullable<typeof rows>[number]) => {
        const name = row.taskName in taskDefinitions ? translate(`tasks.meta.${row.taskName}.displayName`) : row.taskName
        return taskMatch === "differentVersions" ? `${name} · ${t("taskVersion", { version: row.taskVersion })}` : name
    }

    // comparable: pool the raw CI bounds of both presenter payloads and hand
    // the joint extent to both plots so they share one y-axis (fair visual
    // effect sizes); different tasks or task versions keep independent axes
    const pooledValues = comparable
        ? rows.flatMap((row) => {
            const presenter = row.presenter as InstructorPresenterData
            return presenter?.plot?.series.flatMap((item) => item.metric ? [item.metric.ciLow, item.metric.ciHigh] : []) ?? []
        })
        : []
    const sharedExtent = pooledValues.length > 0
        ? { min: Math.min(...pooledValues), max: Math.max(...pooledValues) }
        : null

    return (
        <div className="page-transition flex flex-1 justify-center py-4 sm:py-8">
            <div className="w-full max-w-6xl space-y-6">
                {header}

                {!comparable && (
                    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-foreground/80">
                        {taskMatch === "differentTasks" ? t("differentTasks") : t("differentVersions")}
                    </div>
                )}
                {differingLabels.length > 0 && (
                    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-foreground/80">
                        {t("differentSettings", { settings: listJoin(differingLabels, locale) })}
                    </div>
                )}

                <div className="grid grid-cols-2 gap-3 lg:hidden">
                    {rows.map((row) => {
                        const metricLabel = getMetricLabel(row)

                        return (
                            <div key={row.id} className="rounded-[24px] border border-border/80 bg-card p-4 shadow-sm">
                                <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground">
                                    <CountryMark code={row.country} name="" decorative className="" />
                                    <span className="min-w-0 break-words">{entryName(row)}</span>
                                </div>
                                {row.sessionLabel && (
                                    <div className="mt-0.5 text-xs text-muted-foreground">{row.sessionLabel}</div>
                                )}
                                <div className="mt-1 text-xs text-muted-foreground">
                                    {getTaskLine(row)}
                                    {" · "}
                                    {t("participants", { count: row.participantCount })}
                                    {" · "}
                                    {t("published", { date: rowDate(row) })}
                                </div>
                                <div className="mt-1 text-xs text-muted-foreground">{getSettingsLine(row)}</div>
                                <div className="mt-3">
                                    <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t("headline")}</div>
                                    <div className="mt-0.5 text-2xl font-black tracking-tight text-primary">
                                        {formatHeadline(row)}
                                    </div>
                                    <div className="text-xs text-muted-foreground">{metricLabel}</div>
                                </div>
                            </div>
                        )
                    })}
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    {rows.map((row) => {
                        // class-level values only, also for a snapshot stored
                        // before the individual pairs were stripped at publishing
                        const presenter = stripPresenterIndividuals(row.presenter as InstructorPresenterData)
                        const demographics = row.demographics as DemographicsSummary | null
                        const metricLabel = getMetricLabel(row)

                        return (
                            <div key={row.id} className="space-y-4">
                                <div>
                                    <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground lg:hidden">
                                        <CountryMark code={row.country} name="" decorative className="" />
                                        <span>{entryName(row)}</span>
                                    </div>
                                    <div className="hidden rounded-[24px] border border-border/80 bg-card p-6 shadow-sm lg:block">
                                        <div className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground">
                                            <CountryMark code={row.country} name="" decorative className="" />
                                            <span>{entryName(row)}</span>
                                        </div>
                                        {row.sessionLabel && (
                                            <div className="mt-0.5 text-sm text-muted-foreground">{row.sessionLabel}</div>
                                        )}
                                        <div className="mt-2 text-sm text-muted-foreground">
                                            {getTaskLine(row)}
                                            {" · "}
                                            {t("participants", { count: row.participantCount })}
                                            {" · "}
                                            {t("published", { date: rowDate(row) })}
                                        </div>
                                        <div className="mt-1 text-sm text-muted-foreground">{getSettingsLine(row)}</div>

                                        <div className="mt-5">
                                            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("headline")}</div>
                                            <div className="mt-1 text-4xl font-black tracking-tight text-primary">
                                                {formatHeadline(row)}
                                            </div>
                                            <div className="text-sm text-muted-foreground">{metricLabel}</div>
                                        </div>
                                    </div>
                                </div>

                                {presenter?.plot ? (
                                    <ConditionsPlot plot={presenter.plot} sharedExtent={sharedExtent} fittedLine={getPresenterDefinition(row.taskName)?.plot?.fittedLine ?? null} />
                                ) : presenter && presenter.cards.some((item) => item.metric) ? (
                                    // a presenter without a figure (one outcome per
                                    // student): its cards
                                    <div className="grid gap-4 rounded-3xl border border-border/80 bg-card p-6 sm:grid-cols-3">
                                        {presenter.cards.filter((item) => item.metric).map((item) => (
                                            <div key={item.id}>
                                                <div className="text-xs font-medium text-muted-foreground">{translateMaybe(translate, item.labelKey, item.label)}</div>
                                                <div className="mt-1 text-2xl font-black tracking-tight text-foreground">{formatMetricValue(item.metric!.mean, item.value, undefined, locale)}</div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-3xl border border-border/80 bg-card p-6 text-sm text-muted-foreground">
                                        {t("noPresenter")}
                                    </div>
                                )}

                                {demographics && (
                                    <div className="space-y-2">
                                        <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("demographicsTitle")}</div>
                                        <DemographicsCard
                                            demographics={demographics}
                                            respondedNote={t("responded", { count: demographics.respondedCount })}
                                        />
                                        <p className="text-xs text-muted-foreground">{t("demographicsNote")}</p>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
