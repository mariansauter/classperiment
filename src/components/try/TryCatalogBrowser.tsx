"use client"

import { useCallback, useId, useMemo, useState, useSyncExternalStore, type ReactNode } from "react"
import { useTranslations } from "next-intl"
import { ChevronDown, Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import { InTestingIcon } from "@/components/ui/in-testing"
import { RowDuration } from "@/components/try/RowDuration"
import { cn } from "@/lib/utils"
import {
    countTryCatalog,
    filterTrySections,
    isTryCatalogFiltered,
    isTrySectionExpanded,
    trySectionMode,
    type TryCatalogRow,
    type TryCatalogSection,
    type TrySectionMode
} from "@/lib/tasks/tryCatalogView"

// The client part of /try (v0.29, the catalogue redesign): the search, the
// switch "tested experiments only", the count and the sections' open state.
// The server renders all of it (every section open, every row a link), so
// lecturers, syllabi and search engines reach each task by its address; the
// starter tiles come from the server page as a slot.
//
// Without JavaScript the <noscript> style hides the search row and the
// chevrons and shows every section at every width. With it a phone shows only
// the first section open, decided by CSS (hidden below sm unless marked open),
// so the page never collapses under the reader's thumb after loading.

// below sm the sections other than the first start closed
const COMPACT_QUERY = "(max-width: 639.98px)"

function subscribeCompact(onChange: () => void) {
    const query = window.matchMedia(COMPACT_QUERY)
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
}

function readCompact() {
    return window.matchMedia(COMPACT_QUERY).matches
}

// the server knows no width: aria-expanded follows the desktop until the
// client has read it (what is shown is CSS and never waits for this)
function readCompactOnServer() {
    return false
}

const NO_SCRIPT_STYLE = "[data-try-js-only],[data-try-chevron]{display:none!important}[data-try-panel]{display:block!important}"

function TaskRow({ task, locale, coreLabel, inTestingLabel }: { task: TryCatalogRow; locale: string; coreLabel: string; inTestingLabel: string }) {
    return (
        <li className="break-inside-avoid border-b border-border/[0.32]" data-try-row={task.taskName}>
            <a
                href={`/${locale}/try/${task.taskName}`}
                className="flex min-h-11 items-start gap-3 px-1 py-2 text-foreground/85 transition-colors duration-150 ease-out hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:items-center"
            >
                <span className="flex min-w-0 flex-1 flex-col gap-px">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="min-w-0 break-words text-[15.5px] max-sm:hyphens-auto font-semibold leading-[1.35] text-foreground">{task.scientificName ?? task.name}</span>
                        {task.isCoreTask && (
                            <span className="shrink-0 rounded-full bg-blue-50 px-2 py-px text-xs font-semibold leading-normal text-blue-700">{coreLabel}</span>
                        )}
                        {task.experimental && (
                            <span title={inTestingLabel} className="flex shrink-0 text-amber-700">
                                <InTestingIcon label={inTestingLabel} className="h-[15px] w-[15px]" />
                            </span>
                        )}
                        {task.materialBadge && (
                            <span className="shrink-0 rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-semibold leading-tight text-muted-foreground" data-material-language="">
                                {task.materialBadge}
                            </span>
                        )}
                    </span>
                    {/* v0.32.0: the name students see, under a scientific heading */}
                    {task.scientificName && task.studentNameLine && (
                        <span className="break-words text-[13px] font-medium leading-[1.4] text-foreground/75" data-try-student-name="">{task.studentNameLine}</span>
                    )}
                    {task.description && <span className="text-sm leading-[1.4] text-muted-foreground">{task.description}</span>}
                </span>
                <RowDuration text={task.duration} spoken={task.durationSpoken} className="pt-px text-[13.5px] leading-[1.4] text-foreground/70 sm:pt-0" />
            </a>
        </li>
    )
}

// "open" and "closed" are what the reader chose (or the search opened);
// "auto" leaves it to the width: open from sm, closed below
function panelClass(mode: TrySectionMode) {
    if (mode === "open") return "block"
    if (mode === "closed") return "hidden"
    return "hidden sm:block"
}

function chevronClass(mode: TrySectionMode) {
    if (mode === "open") return "rotate-180"
    if (mode === "closed") return undefined
    return "sm:rotate-180"
}

export function TryCatalogBrowser({ locale, sections, starters }: { locale: string; sections: TryCatalogSection[]; starters: ReactNode }) {
    const t = useTranslations("pages.try.catalog")
    const tExperimental = useTranslations("common.experimental")
    const baseId = useId()
    const searchId = `${baseId}-search`
    const allHeadingId = `${baseId}-all`

    const [query, setQuery] = useState("")
    const [onlyTested, setOnlyTested] = useState(false)
    // the reader's choices while nothing narrows the list; kept while the page is open
    const [toggles, setToggles] = useState<Record<string, boolean>>({})
    // choices made while the list is narrowed; any change of the search or the switch drops them
    const [filterToggles, setFilterToggles] = useState<Record<string, boolean>>({})
    const compact = useSyncExternalStore(subscribeCompact, readCompact, readCompactOnServer)

    const changeQuery = useCallback((value: string) => {
        setQuery(value)
        setFilterToggles({})
    }, [])

    // a word typed before the page had hydrated is taken over once it has
    const searchRef = useCallback((node: HTMLInputElement | null) => {
        if (node && node.value) changeQuery(node.value)
    }, [changeQuery])

    const filtered = isTryCatalogFiltered(query, onlyTested)
    const shown = useMemo(() => filterTrySections(sections, query, onlyTested), [sections, query, onlyTested])
    const counts = countTryCatalog(sections, shown)

    const reset = () => {
        const field = document.getElementById(searchId) as HTMLInputElement | null
        if (field) field.value = ""
        setQuery("")
        setOnlyTested(false)
        setFilterToggles({})
        field?.focus()
    }

    const coreLabel = t("coreBadge")
    const inTestingLabel = tExperimental("badge")

    return (
        <>
            <noscript>
                <style>{NO_SCRIPT_STYLE}</style>
            </noscript>

            <div role="search" data-try-js-only="" className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
                <label htmlFor={searchId} className="sr-only">{t("searchLabel")}</label>
                <div className="relative min-w-0 max-w-[480px] flex-[1_1_300px]">
                    <Search className="pointer-events-none absolute start-[15px] top-4 h-5 w-5 text-muted-foreground" aria-hidden="true" />
                    <Input
                        id={searchId}
                        ref={searchRef}
                        type="search"
                        defaultValue=""
                        autoComplete="off"
                        spellCheck={false}
                        placeholder={t("searchPlaceholder")}
                        onChange={(event) => changeQuery(event.target.value)}
                        className="h-[52px] rounded-[14px] bg-card ps-[46px] pe-3.5 text-base text-foreground shadow-none"
                    />
                </div>
                <button
                    type="button"
                    aria-pressed={onlyTested}
                    onClick={() => {
                        setOnlyTested((previous) => !previous)
                        setFilterToggles({})
                    }}
                    data-only-tested=""
                    className={cn(
                        "min-h-11 shrink-0 rounded-full border px-[15px] text-[14.5px] font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                        onlyTested ? "border-foreground bg-foreground text-white" : "border-border/60 bg-card text-foreground/85 hover:bg-muted"
                    )}
                >
                    {t("onlyTested")}
                </button>
                <p aria-live="polite" className="ms-auto text-[14.5px] font-medium tabular-nums text-foreground/70" data-try-count="">
                    {counts.shown === counts.total
                        ? t("count", { total: counts.total })
                        : t("countFiltered", { shown: counts.shown, total: counts.total })}
                </p>
            </div>

            {starters}

            <section aria-labelledby={allHeadingId} className="flex flex-col gap-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5">
                    <h2 id={allHeadingId} className="font-display text-xl font-semibold leading-[1.2] tracking-[-0.02em] text-foreground lg:text-2xl">
                        {t("allTitle")}
                    </h2>
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px] leading-normal text-muted-foreground" data-try-legend="">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="rounded-full bg-blue-50 px-2 py-px text-xs font-semibold leading-normal text-blue-700">{coreLabel}</span>
                            {t("legendCore")}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <InTestingIcon className="h-[15px] w-[15px] text-amber-700" />
                            {t("legendInTesting")}
                        </span>
                    </p>
                </div>

                {shown.length === 0 ? (
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-border/[0.45] bg-card p-6" data-try-empty="">
                        <p className="text-[16.5px] font-semibold text-foreground">{t("emptyTitle")}</p>
                        <button
                            type="button"
                            onClick={reset}
                            className="min-h-11 rounded-xl border border-input bg-card px-4 text-[15px] font-semibold text-foreground transition-colors duration-150 ease-out hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                            {t("emptyReset")}
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col gap-5">
                        {shown.map((section) => {
                            const mode = trySectionMode(toggles[section.categoryId], filtered, filterToggles[section.categoryId], section.index)
                            const expanded = isTrySectionExpanded(mode, compact)
                            const panelId = `${baseId}-panel-${section.categoryId}`
                            const toggle = () => {
                                if (filtered) setFilterToggles((previous) => ({ ...previous, [section.categoryId]: !expanded }))
                                else setToggles((previous) => ({ ...previous, [section.categoryId]: !expanded }))
                            }
                            return (
                                <section key={section.categoryId} id={`category-${section.categoryId}`} className="flex flex-col gap-1.5" data-try-section={section.categoryId}>
                                    <h3>
                                        <button
                                            type="button"
                                            onClick={toggle}
                                            aria-expanded={expanded}
                                            aria-controls={panelId}
                                            className="flex min-h-11 w-full items-center gap-3 rounded-md py-1.5 text-left rtl:text-right font-display text-[17px] font-semibold leading-[1.25] tracking-[-0.015em] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:text-[19px]"
                                        >
                                            <span className="min-w-0">{section.label}</span>
                                            <span className="shrink-0 rounded-full bg-muted px-[9px] py-0.5 font-mono text-[12.5px] font-medium tracking-normal text-foreground/70">
                                                {section.visibleTasks.length}
                                            </span>
                                            <ChevronDown
                                                data-try-chevron=""
                                                aria-hidden="true"
                                                className={cn("ms-auto h-5 w-5 shrink-0 text-foreground/70 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out", chevronClass(mode))}
                                            />
                                        </button>
                                    </h3>
                                    <div id={panelId} data-try-panel="" className={panelClass(mode)}>
                                        <ul className="gap-x-10 border-t border-border/[0.45] [columns:420px_2]">
                                            {section.visibleTasks.map((task) => (
                                                <TaskRow key={task.taskName} task={task} locale={locale} coreLabel={coreLabel} inTestingLabel={inTestingLabel} />
                                            ))}
                                        </ul>
                                    </div>
                                </section>
                            )
                        })}
                    </div>
                )}
            </section>
        </>
    )
}
