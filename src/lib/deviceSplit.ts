// Results combined or by device (v0.15.0): the rule that decides whether the
// dashboard may show the class split into laptop/desktop and smartphone, and
// what it says when it may not. The server computes the same results for
// each device class as for the whole class (serverStore.getAggregates);
// this module only counts and compares. Shared by the dashboard and the
// tests; no React, no server state.

import type { DeviceClass } from "./deviceClass"
import type { GroupComparisonData, GroupOutcomeData, InstructorPresenterPlot, PresenterGroupLevel } from "./tasks/instructorPresenter"

// the first version's product decision for small courses: at least five
// evaluable participations in every group the comparison needs; a shown
// group of five to nine gets the small-groups line. Neither is a promise of
// statistical reliability.
export const DEVICE_MIN_PER_GROUP = 5
export const DEVICE_SMALL_GROUP_LIMIT = 10

export type ComparedDevice = "laptop" | "phone"

// what the evaluation needs of a device group's results: the count of
// values behind the main figure (the hero of the presenter, or the first
// outcome of a between-subjects comparison per version; v0.17.0, Lane G2:
// the levels of the presenter's subgroup sets)
export interface DeviceGroupLike {
    count: number
    presenter: { hero: { metric: { count: number } | null }; plot?: InstructorPresenterPlot | null; subgroupSets?: Array<{ levels: Array<{ metric: { count: number } | null }> }> } | null
    groups: GroupComparisonData | null
}

// v0.17.0 (Lane G2): the subgroup sets of a presenter that has them (entry
// 21: one set per item, the persons grouped by their own answer), else null
function subgroupSetsOf(group: DeviceGroupLike): Array<{ levels: Array<{ metric: { count: number } | null }> }> | null {
    const sets = group.presenter?.subgroupSets
    return Array.isArray(sets) && sets.length > 0 ? sets : null
}

export interface DeviceSplitLike {
    counts: Record<DeviceClass, number>
    laptop: DeviceGroupLike
    phone: DeviceGroupLike
}

export interface DeviceSplitCell {
    device: ComparedDevice
    level: PresenterGroupLevel
    count: number
}

export interface DeviceSplitEvaluation {
    available: boolean
    // why the split is not available: no results at all, results without a
    // device class (older participations), or groups under the minimum
    reason: "ok" | "no_data" | "no_device_info" | "too_few"
    // a shown group with fewer than ten evaluable participations
    smallGroups: boolean
    // the smallest group the main comparison needs per compared device: the
    // values behind the headline number, or for a between-subjects task the
    // smallest version of the first outcome (the rule counts this)
    evaluable: Record<ComparedDevice, number>
    // the evaluable participations of the device group as shown: the values
    // behind the headline number, or for a between-subjects task all
    // versions of the first outcome together
    evaluableTotal: Record<ComparedDevice, number>
    // a between-subjects task: the evaluable count of the first outcome per
    // device and version, every one of which must reach the minimum
    cells: DeviceSplitCell[] | null
    // participations with a tablet or an unknown device: in the combined
    // view only
    restCount: number
}

// the evaluable participations of a device group for the main comparison
export function countEvaluable(group: DeviceGroupLike): number {
    if (group.groups) {
        // the smallest version of the first outcome: every version must reach the minimum
        const outcome = group.groups.outcomes[0]
        if (!outcome || group.groups.groups.length === 0) return 0
        return Math.min(...group.groups.groups.map((level) => outcome.groups.find((item) => item.id === level.id)?.evaluable ?? 0))
    }
    // v0.17.0 (Lane G2): subgroup sets need every level of every set (both
    // answer groups of every item) at the minimum: the smallest of them
    const sets = subgroupSetsOf(group)
    if (sets) {
        const counts = sets.flatMap((set) => set.levels.map((level) => level.metric?.count ?? 0))
        return counts.length > 0 ? Math.min(...counts) : 0
    }
    return group.presenter?.hero.metric?.count ?? 0
}

function cellsOf(device: ComparedDevice, group: DeviceGroupLike): DeviceSplitCell[] {
    if (!group.groups) return []
    const outcome = group.groups.outcomes[0]
    return group.groups.groups.map((level) => ({
        device,
        level: { id: level.id, label: level.label, labelKey: level.labelKey },
        count: outcome ? outcome.groups.find((item) => item.id === level.id)?.evaluable ?? 0 : 0
    }))
}

// the evaluable participations of a device group as shown next to its name
export function countEvaluableTotal(group: DeviceGroupLike): number {
    if (group.groups) {
        const outcome = group.groups.outcomes[0]
        if (!outcome) return 0
        return group.groups.groups.reduce((sum, level) => sum + (outcome.groups.find((item) => item.id === level.id)?.evaluable ?? 0), 0)
    }
    // v0.17.0 (Lane G2): the persons with a value in the first set (entry
    // 21: the complete pairs of the first item)
    const sets = subgroupSetsOf(group)
    if (sets) return sets[0].levels.reduce((sum, level) => sum + (level.metric?.count ?? 0), 0)
    return group.presenter?.hero.metric?.count ?? 0
}

export function evaluateDeviceSplit(split: DeviceSplitLike | null | undefined): DeviceSplitEvaluation {
    const none: DeviceSplitEvaluation = { available: false, reason: "no_data", smallGroups: false, evaluable: { laptop: 0, phone: 0 }, evaluableTotal: { laptop: 0, phone: 0 }, cells: null, restCount: 0 }
    if (!split) return none

    const restCount = (split.counts.tablet ?? 0) + (split.counts.unknown ?? 0)
    const between = Boolean(split.laptop.groups || split.phone.groups)
    const cells = between ? [...cellsOf("laptop", split.laptop), ...cellsOf("phone", split.phone)] : null
    const evaluable = { laptop: countEvaluable(split.laptop), phone: countEvaluable(split.phone) }
    const evaluableTotal = { laptop: countEvaluableTotal(split.laptop), phone: countEvaluableTotal(split.phone) }
    // every group the comparison needs: both devices, and for a
    // between-subjects task every version within each device
    const needed = cells && cells.length > 0 ? cells.map((cell) => cell.count) : [evaluable.laptop, evaluable.phone]
    const available = needed.length > 0 && needed.every((count) => count >= DEVICE_MIN_PER_GROUP)

    if (!available) {
        const noDeviceInfo = (split.counts.laptop ?? 0) + (split.counts.phone ?? 0) === 0 && (split.counts.unknown ?? 0) > 0
        return { available: false, reason: noDeviceInfo ? "no_device_info" : "too_few", smallGroups: false, evaluable, evaluableTotal, cells, restCount }
    }
    return { available: true, reason: "ok", smallGroups: needed.some((count) => count < DEVICE_SMALL_GROUP_LIMIT), evaluable, evaluableTotal, cells, restCount }
}

// --- one axis for both device groups -------------------------------------
//
// The two figures stand side by side and must use the same axis scaling:
// the extent of both groups' intervals (and raw values) is pooled and
// handed to every figure of the split, which widens its own axis to it.

export interface PlotExtent {
    min: number
    max: number
}

export function mergeExtents(...extents: Array<PlotExtent | null | undefined>): PlotExtent | null {
    let merged: PlotExtent | null = null
    for (const extent of extents) {
        if (!extent) continue
        merged = merged ? { min: Math.min(merged.min, extent.min), max: Math.max(merged.max, extent.max) } : { ...extent }
    }
    return merged
}

function extentOfValues(values: number[]): PlotExtent | null {
    const finite = values.filter((value) => Number.isFinite(value))
    return finite.length > 0 ? { min: Math.min(...finite), max: Math.max(...finite) } : null
}

// the interval bounds of a conditions plot's series; v0.17.0, with
// individuals (the dashboard's switch is on): every person's value too, for
// an axis that follows its data (the domains of individualsWidenAxis in
// instructorPresenter.ts: "tight" and "zero"), as the figure itself does
export function presenterPlotExtent(plot: InstructorPresenterPlot | null | undefined, options: { individuals?: boolean } = {}): PlotExtent | null {
    if (!plot) return null
    const individuals = options.individuals && plot.individuals && (plot.domain === "tight" || plot.domain === "zero")
        ? plot.individuals.flatMap((row) => row.filter((value): value is number => typeof value === "number"))
        : []
    return extentOfValues([...plot.series.flatMap((item) => item.metric ? [item.metric.ciLow, item.metric.ciHigh, item.metric.mean] : []), ...individuals])
}

// the bounds of an outcome of the group comparison: its plot's intervals,
// its raw values (dot plots) and its reference lines
export function outcomeExtent(outcome: GroupOutcomeData | null | undefined): PlotExtent | null {
    if (!outcome) return null
    const references = [
        ...(typeof outcome.reference?.value === "number" ? [outcome.reference.value] : []),
        ...(outcome.reference?.byGroup ? Object.values(outcome.reference.byGroup) : [])
    ]
    return mergeExtents(
        presenterPlotExtent(outcome.plot),
        extentOfValues(outcome.groups.flatMap((group) => group.values ?? [])),
        extentOfValues(references)
    )
}

export interface DeviceSplitExtents {
    // the presenter's figure
    hero: PlotExtent | null
    // the outcomes of a between-subjects comparison, by outcome id
    outcomes: Record<string, PlotExtent>
    // v0.18.13: the presenter's further figures, by figure id: each pooled
    // over both devices on its own, because a further figure may use another
    // unit than the main figure (operant schedules: presses per 15 s under a
    // main figure in presses per minute), so the hero's extent must never
    // reach it
    supplementary: Record<string, PlotExtent>
}

// options.individuals (v0.17.0): the individual lines are drawn, so both
// columns' axes hold every person's value (presenterPlotExtent)
type DeviceExtentSource = {
    presenter: { plot?: InstructorPresenterPlot | null; supplementary?: Array<{ id: string; plot: InstructorPresenterPlot }> | null } | null
    groups: GroupComparisonData | null
}

export function sharedDeviceExtents(laptop: DeviceExtentSource, phone: DeviceExtentSource, options: { individuals?: boolean } = {}): DeviceSplitExtents {
    const outcomes: Record<string, PlotExtent> = {}
    for (const outcome of [...(laptop.groups?.outcomes ?? []), ...(phone.groups?.outcomes ?? [])]) {
        const merged = mergeExtents(outcomes[outcome.id], outcomeExtent(outcome))
        if (merged) outcomes[outcome.id] = merged
    }
    const supplementary: Record<string, PlotExtent> = {}
    for (const item of [...(laptop.presenter?.supplementary ?? []), ...(phone.presenter?.supplementary ?? [])]) {
        const merged = mergeExtents(supplementary[item.id], presenterPlotExtent(item.plot, options))
        if (merged) supplementary[item.id] = merged
    }
    return { hero: mergeExtents(presenterPlotExtent(laptop.presenter?.plot, options), presenterPlotExtent(phone.presenter?.plot, options)), outcomes, supplementary }
}

// A further figure in a device column (v0.16.9). A figure without groups of
// series shows the explained empty state below the minimum. A figure with
// groups (transitive inference: the pair kinds per criterion group) applies
// the minimum to every group: a group with fewer values leaves the figure
// and is named with its count, never drawn from one to four persons; a
// figure without any group at the minimum shows the empty state as a whole.
// A group without anybody stays in the figure as in the combined view.
export interface DeviceColumnFigure {
    tooFew: boolean
    plot: InstructorPresenterPlot
    hiddenGroups: Array<{ id: string; label: string; labelKey?: string; count: number }>
}

export function deviceColumnFigure(
    item: { count: number; plot: InstructorPresenterPlot; groupCounts?: Array<{ id: string; count: number }> },
    min: number = DEVICE_MIN_PER_GROUP
): DeviceColumnFigure {
    const groups = item.plot.groups ?? []
    if (!item.groupCounts || groups.length === 0) return { tooFew: item.count > 0 && item.count < min, plot: item.plot, hiddenGroups: [] }
    const countOf = (id: string) => item.groupCounts!.find((entry) => entry.id === id)?.count ?? 0
    const hidden = groups.filter((group) => countOf(group.id) > 0 && countOf(group.id) < min)
    const hiddenGroups = hidden.map((group) => ({ id: group.id, label: group.label, ...(group.labelKey ? { labelKey: group.labelKey } : {}), count: countOf(group.id) }))
    if (hidden.length === 0) return { tooFew: false, plot: item.plot, hiddenGroups }
    if (!groups.some((group) => countOf(group.id) >= min)) return { tooFew: true, plot: item.plot, hiddenGroups }
    const hiddenSeries = new Set(hidden.flatMap((group) => group.seriesIds))
    const kept = item.plot.series.flatMap((series, index) => (hiddenSeries.has(series.id) ? [] : [index]))
    // v0.17.0: the individual lines keep the entries of the kept series; a
    // person left with no value is left out
    const individuals = item.plot.individuals
        ?.map((row) => kept.map((index) => row[index] ?? null))
        .filter((row) => row.some((value) => typeof value === "number"))
    return {
        tooFew: false,
        plot: {
            ...item.plot,
            series: item.plot.series.filter((series) => !hiddenSeries.has(series.id)),
            groups: groups.filter((group) => !hidden.includes(group)),
            ...(individuals ? { individuals } : {})
        },
        hiddenGroups
    }
}
