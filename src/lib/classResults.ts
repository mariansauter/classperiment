import type { ClassResultsGroupOutcome, ClassResultsSnapshot } from "./apiContract"
import { buildIntegerHistogramBins, buildRoundedHistogramBins, computeMedian } from "./histogram"
import { MIN_CLASS_RESULTS_PARTICIPANTS } from "./publishPolicy"
import type { GroupComparisonData, PresenterSubgroupSet, PresenterSubgroups } from "./tasks/instructorPresenter"
import { ltrNumber, numberTag } from "./locale"

// The student view of a between-subjects session (v0.14.0): one value per
// version, shown only for a group at or above the participant floor (the
// share of a group of two would tell the class how those two decided).
// Median and bins of the pooled values stay null: a histogram would mix
// the versions.
export function buildGroupedClassResultsSnapshot(groups: GroupComparisonData, participantCount: number): ClassResultsSnapshot {
    return {
        scoredCount: groups.groups.reduce((sum, group) => sum + group.counts.evaluable, 0),
        participantCount,
        median: null,
        bins: null,
        groups: {
            levels: groups.groups.map((group) => ({ id: group.id, label: group.label, labelKey: group.labelKey })),
            outcomes: groups.outcomes.map((outcome) => ({
                id: outcome.id,
                label: outcome.label,
                labelKey: outcome.labelKey,
                format: outcome.value.format === "percent" ? "percent" : "number",
                statistic: outcome.statistic,
                ...(outcome.value.unitLabel ? { unit: outcome.value.unitLabel } : {}),
                ...(outcome.value.unitLabelKey ? { unitKey: outcome.value.unitLabelKey } : {}),
                values: Object.fromEntries(outcome.groups.map((group) => [group.id, {
                    value: group.evaluable >= MIN_CLASS_RESULTS_PARTICIPANTS && group.metric ? group.metric.mean : null,
                    count: group.evaluable
                }])),
                // v0.17.0 (Lane G1): the decimals of a number value that asks
                // for them (euro cents), and the outcome's scope line
                ...(classCardDecimals(outcome.value) !== null ? { decimals: classCardDecimals(outcome.value)! } : {}),
                ...(outcome.scopeKey ? { scopeKey: outcome.scopeKey } : {})
            }))
        }
    }
}

// the fixed decimals of a number outcome on the class card: only for a
// value with at least one decimal (the card otherwise shows at most one;
// percentages are whole)
function classCardDecimals(value: GroupComparisonData["outcomes"][number]["value"]): number | null {
    return value.format !== "percent" && typeof value.decimals === "number" && value.decimals >= 1 ? Math.min(6, Math.trunc(value.decimals)) : null
}

// v0.17.11: the decimals of a subgroup set's values on the class card, the
// same as on the dashboard: a value with at least one decimal keeps them,
// percentages included (entry 21: "68.5 %", "Δ +23.9 points"); a value
// without decimals stays as before (percentages whole, numbers at most one)
function subgroupSetClassDecimals(value: PresenterSubgroupSet["value"]): number | null {
    return typeof value.decimals === "number" && value.decimals >= 1 ? Math.min(6, Math.trunc(value.decimals)) : null
}

// The student view of descriptive subgroups (v0.16.9, transitive inference:
// the learning criterion reached or not): one mean per group, each only at
// or above the participant floor, with its count; no single values, no
// histogram (it would mix the groups)
export function buildSubgroupClassResultsSnapshot(subgroups: PresenterSubgroups, participantCount: number): ClassResultsSnapshot {
    return {
        scoredCount: subgroups.levels.reduce((sum, level) => sum + (level.metric?.count ?? 0), 0),
        participantCount,
        median: null,
        bins: null,
        groups: {
            levels: subgroups.levels.map((level) => ({ id: level.id, label: level.label, ...(level.labelKey ? { labelKey: level.labelKey } : {}) })),
            outcomes: [{
                id: "subgroups",
                label: subgroups.title,
                ...(subgroups.titleKey ? { labelKey: subgroups.titleKey } : {}),
                format: subgroups.value.format === "percent" ? "percent" : "number",
                statistic: "mean",
                ...(subgroups.value.unitLabel ? { unit: subgroups.value.unitLabel } : {}),
                ...(subgroups.value.unitLabelKey ? { unitKey: subgroups.value.unitLabelKey } : {}),
                values: Object.fromEntries(subgroups.levels.map((level) => {
                    const count = level.metric?.count ?? 0
                    return [level.id, { value: count >= MIN_CLASS_RESULTS_PARTICIPANTS && level.metric ? level.metric.mean : null, count }]
                }))
            }],
            descriptive: true
        }
    }
}

// The student view of per-item descriptive subgroup sets (v0.17.0, Lane G2;
// entry 21: every item groups the persons by their own answer): one outcome
// per set with the mean of every group (each from the participant floor),
// the share of the set's reference group among the persons with a group
// (from the floor of persons with a group) and the difference of the two
// group means (only while both means are shown), with the decimals of the
// dashboard (v0.17.11). The groups of the card are
// the sets' groups by id, in the order they first appear, with the labels
// of the first set that has them, so a task gives its sets the same group
// ids and generic labels ("chose A" / "chose B"); no single values, no
// histogram
export function buildSubgroupSetsClassResultsSnapshot(sets: PresenterSubgroupSet[], participantCount: number): ClassResultsSnapshot {
    const levels: Array<{ id: string; label: string; labelKey?: string }> = []
    for (const set of sets) {
        for (const level of set.levels) {
            if (!levels.some((item) => item.id === level.id)) levels.push({ id: level.id, label: level.label, ...(level.labelKey ? { labelKey: level.labelKey } : {}) })
        }
    }
    const shown = (count: number, mean: number | null | undefined) => (count >= MIN_CLASS_RESULTS_PARTICIPANTS && typeof mean === "number" ? mean : null)
    return {
        scoredCount: sets.length > 0 ? sets[0].levels.reduce((sum, level) => sum + (level.metric?.count ?? 0), 0) : 0,
        participantCount,
        median: null,
        bins: null,
        groups: {
            levels,
            outcomes: sets.map((set) => {
                const values = Object.fromEntries(set.levels.map((level) => {
                    const count = level.metric?.count ?? 0
                    return [level.id, { value: shown(count, level.metric?.mean), count }]
                }))
                const difference = set.difference
                // the difference only beside both of its means
                const differenceShown = difference && typeof values[difference.minuend]?.value === "number" && typeof values[difference.subtrahend]?.value === "number"
                    ? difference.estimate
                    : null
                const decimals = subgroupSetClassDecimals(set.value)
                return {
                    id: set.id,
                    label: set.title,
                    ...(set.titleKey ? { labelKey: set.titleKey } : {}),
                    format: set.value.format === "percent" ? "percent" as const : "number" as const,
                    statistic: "mean" as const,
                    ...(set.value.unitLabel ? { unit: set.value.unitLabel } : {}),
                    ...(set.value.unitLabelKey ? { unitKey: set.value.unitLabelKey } : {}),
                    values,
                    ...(decimals !== null ? { decimals } : {}),
                    ...(set.shareReference
                        ? {
                            reference: {
                                value: shown(set.shareReference.of, set.shareReference.metric?.mean),
                                count: set.shareReference.of,
                                label: set.shareReference.label,
                                ...(set.shareReference.labelKey ? { labelKey: set.shareReference.labelKey } : {})
                            }
                        }
                        : {}),
                    ...(difference
                        ? {
                            difference: {
                                value: differenceShown ?? null,
                                label: difference.label,
                                ...(difference.labelKey ? { labelKey: difference.labelKey } : {}),
                                ...(difference.value.unitLabel ? { unit: difference.value.unitLabel } : {}),
                                ...(difference.value.unitLabelKey ? { unitKey: difference.value.unitLabelKey } : {})
                            }
                        }
                        : {}),
                    ...(set.classWaitingKey ? { waitingKey: set.classWaitingKey } : {})
                }
            }),
            descriptive: true
        }
    }
}

// The number of a group value on the students' class card, in the
// language of the page and without its unit (ClassGroupsCard): an outcome
// with its own decimals shows exactly that many (euro cents; v0.17.11 also
// the percentages of a subgroup set, entry 21: "68.5"), a percentage
// without them is whole, every other number has at most one decimal. A
// value that rounds to zero carries no sign (v0.17.11).
export function formatClassGroupNumber(value: number, outcome: Pick<ClassResultsGroupOutcome, "format" | "decimals">, locale: string): string {
    const fixed = typeof outcome.decimals === "number"
    if (outcome.format === "percent" && !fixed) return String(Math.round(value) || 0)
    const digits = fixed ? outcome.decimals! : 1
    const shown = Number(value.toFixed(digits)) === 0 ? 0 : value
    return ltrNumber(new Intl.NumberFormat(numberTag(locale), fixed ? { minimumFractionDigits: digits, maximumFractionDigits: digits } : { maximumFractionDigits: 1 }).format(shown), locale)
}

// The difference of two group means on the class card with its sign
// ("+23.9", "-4", "0"): the outcome's own decimals, else whole percentage
// points or one decimal; no sign on a difference that rounds to zero
export function formatClassGroupDifference(value: number, outcome: Pick<ClassResultsGroupOutcome, "format" | "decimals">, locale: string): string {
    const fixed = typeof outcome.decimals === "number"
    const digits = fixed ? outcome.decimals! : outcome.format === "percent" ? 0 : 1
    const rounded = Number(value.toFixed(digits))
    const text = new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: fixed ? digits : 0, maximumFractionDigits: digits }).format(Math.abs(rounded))
    // the ASCII hyphen-minus as in v0.21 (the class card); the registry's
    // minus sign (U+2212) is not applied here on purpose (Batch 7, module A)
    const sign = rounded > 0 ? "+" : rounded < 0 ? "-" : ""
    return ltrNumber(`${sign}${text}`, locale)
}

// The class's centre of a task's headline values: the arithmetic mean where
// the task names the mean as its class value (distribution.classCentre, the
// IAT's D), else the median. Shared by the student class card and the
// published class value (publish.ts), so both agree with the dashboard.
export function classCentreValue(values: readonly number[], centre?: "mean"): number | null {
    const finite = values.filter((value) => Number.isFinite(value))
    if (finite.length === 0) return null
    if (centre === "mean") return finite.reduce((sum, value) => sum + value, 0) / finite.length
    return computeMedian(finite)
}

// Builds the student-facing class snapshot from the scored headline values the
// aggregate pipeline already produced (quality-filtered; every usable value
// since v0.24.0, no longer the first 200). Below the participant floor the
// counts still go out — the result page shows "3 shared so far" — but median
// and bins stay null. valueCount is the number of usable values; the larger
// of it and the values passed is the scored count.
export function buildClassResultsSnapshot(
    scoredValues: number[],
    participantCount: number,
    valueCount?: number,
    // bins of whole numbers (a scale of steps) instead of ten equal-width
    // bins; centre (v0.16.3): the class mean as the card's centre (the
    // task's distribution.classCentre), under the same floor
    options?: { integerBins?: { group?: number; min?: number; max?: number }; centre?: "mean" }
): ClassResultsSnapshot {
    const values = scoredValues.filter((value) => Number.isFinite(value))
    const scoredCount = Math.max(values.length, Number.isFinite(valueCount) ? Number(valueCount) : 0)
    const floorMet = scoredCount >= MIN_CLASS_RESULTS_PARTICIPANTS

    return {
        scoredCount,
        participantCount,
        median: floorMet ? computeMedian(values) : null,
        bins: floorMet ? (options?.integerBins ? buildIntegerHistogramBins(values, options.integerBins) : buildRoundedHistogramBins(values)) : null,
        ...(options?.centre === "mean"
            ? { centre: "mean" as const, mean: floorMet ? classCentreValue(values, "mean") : null }
            : {})
    }
}

// The two counts the student card reports. "shared" is every summary the
// class sent (participantCount), "scored" those with a usable headline value
// (scoredCount: not quality-excluded and not null; in the letter match an
// appearance judge has no Name Cost). The participant floor applies to
// scored, so the picture can wait although enough classmates shared: the
// card then says how many of the shared results have a value.
export function getClassResultsCounts(
    snapshot: Pick<ClassResultsSnapshot, "scoredCount" | "participantCount">
): { shared: number; scored: number; hasGap: boolean } {
    const scored = snapshot.scoredCount
    // never fewer shared than scored, even from a malformed response
    const shared = Math.max(snapshot.participantCount, scored)
    return { shared, scored, hasGap: scored < shared }
}
