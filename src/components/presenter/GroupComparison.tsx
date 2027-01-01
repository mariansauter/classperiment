"use client"

// The dashboard's view of a between-subjects session (v0.14.0): per
// outcome the difference between the groups as the central result, the
// groups as a figure (a conditions plot for shares and means, a dot plot
// for medians) with their counts, and the caveats of the specification (no
// answers, one group empty, small groups); then the counts per group, the
// teaching note and the assignment cells as a check. The projector reuses
// the headline pieces.

import type { ReactNode } from "react"
import { useLocale, useTranslations } from "next-intl"

import { ConditionsPlot, formatMetricNumber, formatMetricValue, getMetricUnit, translateMaybe } from "@/components/presenter/ConditionsPlot"
import { GroupDotPlot } from "@/components/presenter/GroupDotPlot"
import { formatLabelValue } from "@/components/presenter/labelText"
import { TeachingNote } from "@/components/presenter/TeachingNote"
import { AppEyebrow, AppMetricCard, InfoDisclosure } from "@/components/ui/experience"
import type { PlotExtent } from "@/lib/deviceSplit"
import { groupDirectionKey, presenterUnitSuffix, type GroupComparisonData, type GroupOutcomeData, type PresenterGroupTable, type PresenterGroupTableRow } from "@/lib/tasks/instructorPresenter"
import { cn } from "@/lib/utils"

// the task's sentence for the sign of an outcome's difference, and the
// sentence that always follows it (v0.17.0: the outcome's own sentences
// before the definition's)
export function useGroupDirectionText(groups: GroupComparisonData, outcome: GroupOutcomeData): { direction: string | null; always: string | null } {
    const translate = useTranslations()
    const directionKeys = outcome.directionKeys ?? groups.directionKeys
    if (!directionKeys) return { direction: null, always: null }
    const always = translateMaybe(translate, directionKeys.always, "")
    if (outcome.difference.estimate === null) return { direction: null, always }
    // v0.17.11: from the difference as shown (groupDirectionKey)
    return { direction: translateMaybe(translate, groupDirectionKey(directionKeys, outcome.difference.estimate, outcome.difference.value), ""), always }
}

// "Gain wording 33 % (n = 3) · Loss wording 0 % (n = 3)"
export function describeOutcomeGroups(groups: GroupComparisonData, outcome: GroupOutcomeData, translate: ReturnType<typeof useTranslations>, noMetric: string, locale?: string): string {
    return groups.groups.map((group) => {
        const data = outcome.groups.find((item) => item.id === group.id)
        return `${translateMaybe(translate, group.labelKey, group.label)} ${data?.metric ? formatMetricValue(data.metric.mean, outcome.value, translate, locale) : noMetric} (n = ${data?.evaluable ?? 0})`
    }).join(" · ")
}

export function GroupDifferenceHeadline({ outcome }: { outcome: GroupOutcomeData }) {
    const translate = useTranslations()
    const locale = useLocale()
    const tDesign = useTranslations("pages.instructorSession.design")
    const tPresenter = useTranslations("pages.instructorSession.results.presenter")
    const { difference } = outcome
    const unit = getMetricUnit(difference.value, translate)
    if (difference.estimate === null) {
        // v0.17.0: an outcome with its own empty text says it once, under the difference
        if (outcome.emptyKey) return null
        return <span className="text-sm font-medium text-foreground/75">{outcome.groups.some((group) => group.evaluable > 0) ? tDesign("notComputable") : tPresenter("noMetric")}</span>
    }
    // v0.17.0: the outcome's scope line stands at the value: in place of the
    // medians' sentence, under an interval
    const scope = outcome.scopeKey ? translateMaybe(translate, outcome.scopeKey, "") : null
    const withScope = (line: string) => (scope
        ? (
            <span className="text-sm font-medium text-foreground/75">
                <span className="block">{line}</span>
                <span className="mt-1 block max-w-md font-normal text-foreground/70" data-group-scope={outcome.id}>{scope}</span>
            </span>
        )
        : <span className="text-sm font-medium text-foreground/75">{line}</span>)
    if (difference.ciLow === null || difference.ciHigh === null) {
        return scope
            ? <span className="max-w-md text-sm font-medium text-foreground/75" data-group-scope={outcome.id}>{scope}</span>
            : <span className="text-sm font-medium text-foreground/75">{tDesign("differenceOfMedians")}</span>
    }
    // a group with a single value: no interval (v0.16.0)
    if (outcome.groups.some((group) => group.evaluable < 2)) {
        return withScope(tPresenter("groupNoInterval"))
    }
    return withScope(tDesign("differenceConfidence", {
        low: formatMetricNumber(difference.ciLow, difference.value, locale),
        high: formatMetricNumber(difference.ciHigh, difference.value, locale),
        unitSuffix: presenterUnitSuffix(unit)
    }))
}

// v0.17.0 (Lane G1): the text of an outcome while its difference cannot be
// computed: its own empty text where it has one, else the platform's
// (no answers at all / a version without answers)
export function useGroupEmptyText(outcome: GroupOutcomeData): string {
    const translate = useTranslations()
    const tDesign = useTranslations("pages.instructorSession.design")
    const hasAnswers = outcome.groups.some((group) => group.evaluable > 0)
    const fallback = hasAnswers ? tDesign("emptyGroup") : tDesign("noAnswers")
    return outcome.emptyKey ? translateMaybe(translate, outcome.emptyKey, fallback) : fallback
}

// v0.17.0 (Lane G1): the table per version (PresenterGroupTable): one row
// per count, share or mean, one column per version, "–" where a row does
// not apply. Dashboard ("dashboard") and device columns ("compact", where a
// share or a mean of fewer than minCount persons is not shown); the
// projector's variant ("projector") sits beside or under the figure
export function GroupTable({ groups, table, variant = "dashboard", minCount }: { groups: GroupComparisonData; table: PresenterGroupTable; variant?: "dashboard" | "compact" | "projector"; minCount?: number }) {
    const translate = useTranslations()
    const locale = useLocale()
    const tDesign = useTranslations("pages.instructorSession.design")
    const title = table.titleKey ? translateMaybe(translate, table.titleKey, table.title) : table.title || tDesign("table.title")
    const description = table.descriptionKey ? translateMaybe(translate, table.descriptionKey, "") : ""
    const projector = variant === "projector"
    const cellContent = (row: PresenterGroupTableRow, levelId: string) => {
        const cell = row.cells[levelId] ?? null
        if (cell === null) {
            return <><span aria-hidden="true">–</span><span className="sr-only">{tDesign("table.notApplicable")}</span></>
        }
        if (row.statistic === "count") return String(cell.amount ?? 0)
        if (cell.amount === null) return <span className={projector ? "text-slate-500" : "text-muted-foreground"}>–</span>
        if (minCount !== undefined && cell.n < minCount) {
            return <span className="text-muted-foreground">{tDesign("table.tooFew", { min: minCount })}</span>
        }
        // the projector keeps every row on one line: n beside the value
        return projector
            ? (
                <>
                    {formatMetricValue(cell.amount, row.value, translate, locale)}
                    <span className="ms-[0.5em] text-[0.8em] font-normal text-slate-500">n = {cell.n}</span>
                </>
            )
            : (
                <>
                    {formatMetricValue(cell.amount, row.value, translate, locale)}
                    <span className="block text-xs font-normal text-muted-foreground">n = {cell.n}</span>
                </>
            )
    }

    if (projector) {
        return (
            <div className="flex min-h-0 w-full flex-col justify-start text-slate-900" data-group-table="">
                <div className="text-[calc(clamp(0.8rem,1.7vmin,1.25rem)*var(--projector-fit,1))] font-semibold leading-tight text-slate-700">{title}</div>
                <table className="mt-[0.8vmin] w-full border-collapse text-[calc(clamp(0.7rem,1.55vmin,1.1rem)*var(--projector-fit,1))] tabular-nums">
                    <caption className="sr-only">{title}</caption>
                    <thead>
                        <tr className="border-b border-slate-200 align-bottom text-slate-500">
                            <td className="py-[0.4vmin] pe-2" />
                            {groups.groups.map((group) => (
                                <th key={group.id} scope="col" className="px-1 py-[0.4vmin] text-end text-[0.85em] font-medium leading-tight">{translateMaybe(translate, group.labelKey, group.label)}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {/* v0.17.10: rows marked projector: false stay on the dashboard */}
                        {table.rows.filter((row) => row.projector !== false).map((row) => (
                            <tr key={row.id} className="border-b border-slate-100" data-group-table-row={row.id}>
                                <th scope="row" className="py-[0.25vmin] pe-2 text-left rtl:text-right font-medium leading-tight text-slate-700">{translateMaybe(translate, row.labelKey, row.label)}</th>
                                {groups.groups.map((group) => (
                                    <td key={group.id} className="whitespace-nowrap px-1 py-[0.25vmin] text-end align-top leading-tight">{cellContent(row, group.id)}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
                {description && <p className="mt-[0.8vmin] text-[calc(clamp(0.65rem,1.3vmin,0.95rem)*var(--projector-fit,1)*var(--projector-fit-note,1))] leading-snug text-slate-500">{description}</p>}
            </div>
        )
    }

    return (
        <div className={cn("rounded-3xl border border-border/80 bg-card shadow-sm", variant === "compact" ? "p-4" : "p-6")} data-group-table="">
            <div className="space-y-1">
                <div className="text-base font-semibold tracking-tight text-foreground">{title}</div>
                {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
            </div>
            <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-sm tabular-nums">
                    <caption className="sr-only">{title}</caption>
                    <thead>
                        <tr className="border-b border-border/80 text-left rtl:text-right text-xs text-muted-foreground">
                            <td className="py-1 pe-3" />
                            {groups.groups.map((group) => (
                                <th key={group.id} scope="col" className="whitespace-nowrap px-2 py-1 text-end font-medium">{translateMaybe(translate, group.labelKey, group.label)}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {table.rows.map((row) => (
                            <tr key={row.id} className="border-b border-border/50" data-group-table-row={row.id}>
                                <th scope="row" className="py-1 pe-3 text-left rtl:text-right font-medium text-foreground/80">{translateMaybe(translate, row.labelKey, row.label)}</th>
                                {groups.groups.map((group) => (
                                    <td key={group.id} className="whitespace-nowrap px-2 py-1 text-end align-top">{cellContent(row, group.id)}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

function CellsTable({ groups, outcome }: { groups: GroupComparisonData; outcome: GroupOutcomeData }) {
    const translate = useTranslations()
    const locale = useLocale()
    const t = useTranslations("pages.instructorSession.results.presenter")
    const tDesign = useTranslations("pages.instructorSession.design")
    const cells = outcome.cells ?? []
    const columns = cells.filter((cell) => cell.groupId === groups.groups[0]?.id)
    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm" data-group-cells={outcome.id}>
                <thead>
                    <tr className="border-b border-border/80 text-left rtl:text-right">
                        <th scope="col" className="py-2 pe-4 font-semibold" />
                        {columns.map((cell) => (
                            <th key={cell.id} scope="col" className="py-2 pe-4 font-semibold">{translateMaybe(translate, cell.labelKey, cell.label)}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {groups.groups.map((group) => (
                        <tr key={group.id} className="border-b border-border/60">
                            <th scope="row" className="py-2 pe-4 text-left rtl:text-right font-semibold">{translateMaybe(translate, group.labelKey, group.label)}</th>
                            {cells.filter((cell) => cell.groupId === group.id).map((cell) => (
                                <td key={cell.id} className={cn("py-2 pe-4 tabular-nums", cell.evaluable === 0 && "text-muted-foreground")}>
                                    {cell.metric ? formatMetricValue(cell.metric.mean, outcome.value, translate, locale) : t("noMetric")}
                                    <span className="block text-xs text-muted-foreground">{cell.evaluable} {tDesign("cellsEvaluable")}</span>
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

function OutcomePanel({ groups, outcome, experimental, compact, sharedExtent, captionKey }: { groups: GroupComparisonData; outcome: GroupOutcomeData; experimental?: boolean; compact: boolean; sharedExtent?: PlotExtent | null; captionKey?: string }) {
    const translate = useTranslations()
    const locale = useLocale()
    const t = useTranslations("pages.instructorSession.results.presenter")
    const tDesign = useTranslations("pages.instructorSession.design")
    const tExperimental = useTranslations("common.experimental")
    const { direction, always } = useGroupDirectionText(groups, outcome)
    const emptyText = useGroupEmptyText(outcome)
    const hasAnswers = outcome.groups.some((group) => group.evaluable > 0)
    const unit = getMetricUnit(outcome.value, translate)
    // the received summaries without a value of the outcome, per version
    const missingList = groups.groups.map((group) => `${translateMaybe(translate, group.labelKey, group.label)} ${outcome.groups.find((item) => item.id === group.id)?.missing ?? 0}`).join(" · ")
    const outcomeLabel = translateMaybe(translate, outcome.labelKey, outcome.label)
    // dots whenever the raw values travel (medians, and means that ask for them)
    const dots = outcome.groups.some((group) => group.values !== undefined)
    const statisticLabel = outcome.statistic === "median" ? tDesign("medianLabel") : outcome.statistic === "mean" ? tDesign("meanLabel") : outcomeLabel
    // v0.17.0: an outcome with its own empty text: "–" and that text once
    const ownEmpty = Boolean(outcome.emptyKey) && outcome.difference.estimate === null

    return (
        <div className={cn("rounded-[28px] border border-primary/20 bg-primary/[0.06] shadow-sm", compact ? "p-5" : "p-6")} data-group-outcome={outcome.id}>
            <div className="space-y-2">
                {!compact && <AppEyebrow label={tDesign("resultsTitle")} />}
                {/* v0.17.0: the task's line under the results title */}
                {!compact && captionKey && <p className="max-w-3xl text-sm leading-relaxed text-foreground/80" data-group-caption="">{translateMaybe(translate, captionKey, "")}</p>}
                <div className={cn("font-semibold tracking-tight text-foreground", compact ? "text-base" : "text-lg")}>{outcomeLabel}</div>
                <p className="max-w-3xl text-sm leading-relaxed text-foreground/70">
                    {formatLabelValue(translate, statisticLabel, describeOutcomeGroups(groups, outcome, translate, t("noMetric"), locale))}
                </p>
                {outcome.secondary && (
                    <p className="text-xs text-muted-foreground">
                        {formatLabelValue(translate, translateMaybe(translate, outcome.secondary.labelKey, outcome.secondary.label), groups.groups.map((group) => {
                            const value = outcome.groups.find((item) => item.id === group.id)?.secondary
                            return `${translateMaybe(translate, group.labelKey, group.label)} ${typeof value === "number" ? formatMetricValue(value, outcome.secondary!.value, translate, locale) : t("noMetric")}`
                        }).join(" · "))}
                    </p>
                )}
                {outcome.shown && (
                    <p className="text-xs text-muted-foreground">
                        {formatLabelValue(translate, translateMaybe(translate, outcome.shown.labelKey, outcome.shown.label), groups.groups.map((group) => `${translateMaybe(translate, group.labelKey, group.label)} ${formatMetricNumber(outcome.shown!.byGroup[group.id] ?? NaN, outcome.value, locale)}${presenterUnitSuffix(unit)}`).join(" · "))}
                    </p>
                )}
                {experimental && !compact && (
                    <p className="max-w-3xl text-sm font-medium text-amber-900">{tExperimental("resultNote")}</p>
                )}
            </div>

            {/* several panels side by side: the number keeps its own line, the note goes under it */}
            <div className={cn("mt-5 flex flex-col gap-2", !compact && "lg:flex-row lg:items-end lg:justify-between")}>
                <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-foreground/60">{translateMaybe(translate, outcome.difference.labelKey, outcome.difference.label)}</div>
                    <div className={cn("whitespace-nowrap font-black tracking-tight text-primary", compact ? "text-4xl" : "text-5xl sm:text-6xl")} data-group-difference={outcome.difference.estimate ?? "none"}>
                        {outcome.difference.estimate === null ? (ownEmpty ? "–" : t("noMetric")) : formatMetricValue(outcome.difference.estimate, outcome.difference.value, translate, locale)}
                    </div>
                </div>
                <GroupDifferenceHeadline outcome={outcome} />
            </div>

            {outcome.differenceReference && (
                <p className="mt-2 text-xs text-muted-foreground">
                    {formatLabelValue(translate, translateMaybe(translate, outcome.differenceReference.labelKey, outcome.differenceReference.label), formatMetricValue(outcome.differenceReference.value, outcome.difference.value, translate, locale))}
                </p>
            )}
            {direction && (
                <p className="mt-4 max-w-3xl text-sm font-medium text-foreground">{direction} <span className="font-normal text-foreground/70">{always}</span></p>
            )}
            {!hasAnswers && (
                <p className="mt-4 text-sm text-muted-foreground" data-group-empty={ownEmpty ? outcome.id : undefined}>{ownEmpty ? emptyText : tDesign("noAnswers")}</p>
            )}
            {hasAnswers && outcome.emptyGroup && (
                <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900" data-group-empty={ownEmpty ? outcome.id : undefined}>{ownEmpty ? emptyText : tDesign("emptyGroup")}</p>
            )}
            {outcome.smallGroups && (
                <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">{tDesign("smallGroups")}</p>
            )}

            {hasAnswers && (
                <div className="mt-5 rounded-2xl border border-border/80 bg-card p-4">
                    {dots ? (
                        <GroupDotPlot outcome={outcome} levels={groups.groups} domain={sharedExtent} wholeTickLabels />
                    ) : (
                        <ConditionsPlot plot={outcome.plot} title={outcomeLabel} description={tDesign("plotDescription")} sharedExtent={sharedExtent} />
                    )}
                    {dots && (
                        <p className="mt-2 text-xs text-muted-foreground">
                            {/* v0.17.10: the outcome's own words for the missing values (missingKey) */}
                            {outcome.missingKey
                                ? translate(outcome.missingKey as never, { list: missingList } as never)
                                : tDesign("missingPerGroup", { list: missingList })}
                            {outcome.reference && typeof outcome.reference.value === "number" && outcome.reference.url && (
                                <>
                                    {" · "}
                                    <a href={outcome.reference.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                                        {translateMaybe(translate, outcome.reference.labelKey, outcome.reference.label)} {formatMetricNumber(outcome.reference.value, outcome.value, locale)}{presenterUnitSuffix(unit)}{outcome.reference.source ? ` (${outcome.reference.source})` : ""}
                                    </a>
                                </>
                            )}
                        </p>
                    )}
                </div>
            )}

            {outcome.cells && !compact && (
                <div className="mt-4">
                    <InfoDisclosure title={tDesign("cellsTitle")}>
                        <div className="space-y-3">
                            <p className="text-sm text-muted-foreground">{tDesign("cellsDescription")}</p>
                            <CellsTable groups={groups} outcome={outcome} />
                        </div>
                    </InfoDisclosure>
                </div>
            )}
        </div>
    )
}

// an outcome of the view by device whose versions do not all reach the
// minimum: an explained empty state in place of a partial comparison
function OutcomeTooFew({ groups, outcome, min }: { groups: GroupComparisonData; outcome: GroupOutcomeData; min: number }) {
    const translate = useTranslations()
    const tDevices = useTranslations("pages.instructorSession.devices")
    return (
        <div className="rounded-[28px] border border-dashed border-border/80 bg-muted/15 p-5" data-group-outcome={outcome.id} data-group-too-few="">
            <div className="text-base font-semibold tracking-tight text-foreground">{translateMaybe(translate, outcome.labelKey, outcome.label)}</div>
            <p className="mt-2 text-sm text-muted-foreground">{tDevices("tooFew", { min })}</p>
            <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                {groups.groups.map((group) => `${translateMaybe(translate, group.labelKey, group.label)} n = ${outcome.groups.find((item) => item.id === group.id)?.evaluable ?? 0}`).join(" · ")}
            </p>
        </div>
    )
}

export function GroupComparisonSection({ groups, experimental, teachingNote, discussionQuestions, cards, compact, minCount, sharedExtents, extras }: {
    groups: GroupComparisonData
    experimental?: boolean
    // instructors only: shown under the graph here, never on the projector
    teachingNote?: string
    discussionQuestions?: string[]
    // the presenter's cards over everyone (skipped decisions)
    cards?: Array<{ id: string; label: string; labelKey?: string; value: string; detail: string }>
    // one device group of the view by device (v0.15.0): every outcome in
    // its compact form, no teaching note and no assignment cells
    compact?: boolean
    // an outcome with a version below this count shows an empty state
    minCount?: number
    // the view by device: the bounds of the other device's figures, by
    // outcome id, so both columns use the same axis
    sharedExtents?: Record<string, PlotExtent>
    // v0.17.0 (Lane G1): the presenter's own additions where the task
    // defines them (its empty text, small-group line, sentences, class
    // totals, methods block), under the counts and the table per version
    extras?: ReactNode
}) {
    const translate = useTranslations()
    const t = useTranslations("pages.instructorSession.results.presenter")
    const tDesign = useTranslations("pages.instructorSession.design")
    const tExperimental = useTranslations("common.experimental")
    const several = groups.outcomes.length > 1
    const cardsBlock = cards && cards.length > 0 ? (
        <div className="grid gap-4 xl:grid-cols-3">
            {cards.map((item) => (
                <AppMetricCard key={item.id} label={translateMaybe(translate, item.labelKey, item.label)} value={item.value} detail={item.detail} />
            ))}
        </div>
    ) : null

    return (
        <div className="space-y-5" data-group-comparison="">
            {(several || groups.cardsFirst) && (
                <div className="space-y-2">
                    <AppEyebrow label={tDesign("resultsTitle")} />
                    {several && !groups.cardsFirst && <p className="max-w-3xl text-sm leading-relaxed text-foreground/70">{tDesign("severalOutcomes", { count: groups.outcomes.length })}</p>}
                    {/* v0.17.0: the task's line under the results title */}
                    {!compact && groups.captionKey && <p className="max-w-3xl text-sm leading-relaxed text-foreground/80" data-group-caption="">{translateMaybe(translate, groups.captionKey, "")}</p>}
                    {experimental && !compact && <p className="max-w-3xl text-sm font-medium text-amber-900">{tExperimental("resultNote")}</p>}
                </div>
            )}
            {groups.cardsFirst && (
                <>
                    <h3 className="text-base font-semibold text-foreground" data-group-part="cards">{translateMaybe(translate, groups.cardsFirst.cardsTitleKey, groups.cardsFirst.cardsTitle)}</h3>
                    {cardsBlock}
                    <h3 className="text-base font-semibold text-foreground" data-group-part="outcomes">{translateMaybe(translate, groups.cardsFirst.outcomesTitleKey, groups.cardsFirst.outcomesTitle)}</h3>
                </>
            )}
            <div className={cn("grid gap-5", several && !compact && "xl:grid-cols-2")}>
                {groups.outcomes.map((outcome) => (
                    minCount !== undefined && outcome.groups.some((group) => group.evaluable < minCount)
                        ? <OutcomeTooFew key={outcome.id} groups={groups} outcome={outcome} min={minCount} />
                        : <OutcomePanel key={outcome.id} groups={groups} outcome={outcome} experimental={experimental} compact={several || Boolean(compact)} sharedExtent={sharedExtents?.[outcome.id] ?? null} captionKey={several || groups.cardsFirst ? undefined : groups.captionKey} />
                ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                {groups.groups.map((group) => (
                    <AppMetricCard
                        key={group.id}
                        label={translateMaybe(translate, group.labelKey, group.label)}
                        value={tDesign("groupCountsValue", { evaluable: group.counts.evaluable })}
                        detail={several
                            ? `${tDesign("counts", { ...group.counts })} · ${tDesign("completeness", { complete: group.counts.complete, partial: group.counts.partial, none: group.counts.noneValid })}`
                            : tDesign("counts", { ...group.counts })}
                    />
                ))}
            </div>
            <p className="text-xs text-muted-foreground">{tDesign("countsHint")}</p>

            {/* v0.17.0 (Lane G1): the table per version, and the presenter's additions */}
            {groups.table && <GroupTable groups={groups} table={groups.table} variant={compact ? "compact" : "dashboard"} minCount={minCount} />}
            {extras}

            {!compact && <TeachingNote teachingNote={teachingNote} discussionQuestions={discussionQuestions} />}

            {!groups.cardsFirst && cardsBlock}

            {!compact && several && groups.outcomes[0]?.cells && (
                <InfoDisclosure title={tDesign("cellsTitle")}>
                    <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">{tDesign("cellsDescription")}</p>
                        {groups.outcomes.map((outcome) => (
                            <div key={outcome.id}>
                                <p className="mb-1 text-sm font-semibold text-foreground">{translateMaybe(translate, outcome.labelKey, outcome.label)}</p>
                                <CellsTable groups={groups} outcome={outcome} />
                            </div>
                        ))}
                    </div>
                </InfoDisclosure>
            )}
        </div>
    )
}
