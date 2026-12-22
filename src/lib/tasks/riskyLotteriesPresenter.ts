// The class view of Decisions about money (risky_lotteries, v0.20.1). The
// headline is the mean of the personal differences "share of lottery choices
// for losses minus for gains" in points with a t-interval, over the persons
// whose run is evaluable (the question solved, at least 4 of 6 saved
// decisions with an offer in each domain, at most one control against the
// clearly better offer, no repeat, not ended early). The main figure shows
// the two shares (gains, losses) of the same persons with one faint line per
// person, the 50 % line and the paired panel, which equals the headline
// exactly: the headline, both series, the dots, the direction line and the
// class card all read the shares from the counts (taskMetadata.ts
// rlGainShareFromCounts / rlLossShareFromCounts / rlDiffFromCounts). Beside
// the figure (the projector's side panel) the 3 x 3 table of the personal
// tendencies; under the headline a line with the persons whose difference is
// positive, zero or negative. The dashboard adds the mirror-pattern share
// (Wilson), the dots, the six pairs one by one, an overlay by probability and
// the methods block (material, side of the sure card, the question, the four
// control rows, skips, fast decisions, ends, repeats, the final question and
// the times). No personal diagnosis, no p-value.
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import { RL_MATERIAL_VERSIONS, RL_SMALL_GROUP_LIMIT, RL_STRUCTURE, rlGainShareFromCounts, rlLossShareFromCounts, rlQualifies } from "./taskMetadata"
import { RL_TENDENCIES, rlControlRow, rlCrossRow, rlDirectionCounts, rlHeadlineValue, rlPairValues, type RlControlRow } from "./riskyLotteriesLogic"
import { NBSP, rlItem } from "./riskyLotteriesMaterials"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PRESENTER = "pages.instructorSession.results.presenter"

// the points of a difference of two shares: signed, whole, bounded to ±100
const pointsValue = () => percentValue({ signed: true, decimals: 0, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })

// the runs a methods row counts: every run but the repeats (counted apart)
const firstRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat !== true)
const countOf = (rows: ReadonlyArray<Record<string, unknown>>, matches: (summary: Record<string, unknown>) => boolean) => rows.filter(matches).length
const completeRuns = (runs: PresenterRuns) => firstRuns(runs).filter((summary) => summary.complete === true)
const controlRows = (runs: PresenterRuns, row: RlControlRow) => countOf(completeRuns(runs), (summary) => rlControlRow(summary) === row)
const sumOf = (rows: ReadonlyArray<Record<string, unknown>>, key: string) => rows.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)
// the persons of the headline
const headlinePersons = (runs: PresenterRuns) => runs.counted.filter((summary) => rlHeadlineValue(summary) !== null)

function medianOf(rows: ReadonlyArray<Record<string, unknown>>, key: string): { amount: number | null; count?: number } {
    const values = rows.map((summary) => summary[key]).filter(isFiniteNumber)
    return values.length > 0 ? { amount: computeMedianOf(values), count: values.length } : { amount: null }
}

// the six pairs in the language-neutral form of the specification ("50 % · 80 / 40")
export const RL_PAIR_ROWS = Array.from({ length: RL_STRUCTURE.PAIRS }, (_, index) => {
    const item = rlItem(`g${index + 1}` as "g1")
    return { id: `p${index + 1}`, label: `${item.cases}${NBSP}% · ${item.amount} / ${item.sure}` }
})

// the line under the headline: the persons of the headline with a positive,
// zero and negative difference (from one person on)
export function riskyLotteriesAnnotations(heroCount: number, summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    if (heroCount < 1) return []
    const counts = rlDirectionCounts(summaries)
    return [{ id: "rlDirection", key: `${PRESENTER}.annotations.risky_lotteries_direction`, params: counts, tone: "note" }]
}

const tendencyLabels = [
    { id: "sure", label: "sure more often", labelKey: `${LABEL_PREFIX}.rlSureMore` },
    { id: "even", label: "equally often", labelKey: `${LABEL_PREFIX}.rlEqually` },
    { id: "lottery", label: "lottery more often", labelKey: `${LABEL_PREFIX}.rlLotteryMore` }
]

// the share of a domain at one probability (0, 50, 100) of a person of the headline
const byProbability = (key: string) => (summary: Record<string, unknown>) => (rlQualifies(summary) ? getNumericValue(summary, key) : null)

export const riskyLotteriesPresenter: PresenterTaskDefinition = {
    heroValue: pointsValue(),
    qualifies: rlQualifies,
    plot: {
        connection: "discrete",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.rlLotteryShare" }),
        series: [
            // the same expressions as the headline (from the counts, unrounded)
            field("gains", "gainRisky", "Gains", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.rlGains`, { getValue: (summary) => (rlQualifies(summary) ? rlGainShareFromCounts(summary) : null) }),
            field("losses", "lossRisky", "Losses", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.rlLosses`, { getValue: (summary) => (rlQualifies(summary) ? rlLossShareFromCounts(summary) : null) })
        ],
        showCounts: true,
        // one faint line per person (dashboard and projector, never published)
        individualPairs: true,
        // the paired panel: losses minus gains (the second series minus the
        // first), in points; it equals the headline exactly
        paired: { value: pointsValue() },
        references: [{ id: "half", value: 50, label: "Half of the choices", labelKey: `${LABEL_PREFIX}.rlHalf` }],
        title: { label: "Lottery chosen for gains and for losses", labelKey: `${LABEL_PREFIX}.rlPlotTitle` }
    },
    cards: [
        // the mirror pattern: sure more often for gains and the lottery more
        // often for losses (100) or not (0), over the persons of the headline
        field("mirror", "fullReflection", "Mirror pattern: sure more often for gains, lottery more often for losses", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.rlMirrorCard`, {
            proportion: true,
            getValue: (summary) => (rlQualifies(summary) && (summary.fullReflection === 100 || summary.fullReflection === 0) ? summary.fullReflection : null)
        })
    ],
    heroDots: {
        reference: 0,
        referenceLabel: "no difference",
        referenceLabelKey: `${LABEL_PREFIX}.rlNoDifference`,
        label: "Personal differences (losses − gains)",
        labelKey: `${LABEL_PREFIX}.rlDotsTitle`
    },
    emptyKey: `${PRESENTER}.emptyStates.risky_lotteries`,
    allExcludedKey: `${PRESENTER}.emptyStates.risky_lotteries_allExcluded`,
    smallGroupNote: true,
    smallGroupLimit: RL_SMALL_GROUP_LIMIT,
    singleObservationNote: true,
    smallGroupKey: `${PRESENTER}.smallGroupNotes.risky_lotteries`,
    annotate: ({ heroCount, summaries }) => riskyLotteriesAnnotations(heroCount, summaries),
    levelCounts: {
        title: "Patterns of the persons",
        titleKey: `${LABEL_PREFIX}.rlPatternsTitle`,
        descriptionKey: `${PRESENTER}.levelCountsDescriptions.risky_lotteries`,
        columns: tendencyLabels.map((level) => ({ ...level })),
        // the persons of the headline only (everyone else adds zeros)
        rows: RL_TENDENCIES.map((_, rowIndex) => ({ ...tendencyLabels[rowIndex], getValues: (summary: Record<string, unknown>) => rlCrossRow(rowIndex, summary) })),
        crossTable: {
            rowTitle: "For gains",
            rowTitleKey: `${LABEL_PREFIX}.rlForGains`,
            columnTitle: "For losses",
            columnTitleKey: `${LABEL_PREFIX}.rlForLosses`,
            cellShareOfTotal: true
        }
    },
    itemBreakdown: {
        title: "The six pairs of offers one by one",
        titleKey: `${LABEL_PREFIX}.rlPairsTitle`,
        descriptionKey: `${PRESENTER}.itemBreakdownDescriptions.risky_lotteries`,
        rowHeader: { label: "Pair of offers", labelKey: `${LABEL_PREFIX}.rlPairHeader` },
        columns: [
            { id: "losses", label: "Losses", labelKey: `${LABEL_PREFIX}.rlLosses` },
            { id: "gains", label: "Gains", labelKey: `${LABEL_PREFIX}.rlGains` }
        ],
        difference: { label: "Losses − gains", labelKey: `${LABEL_PREFIX}.rlPairDifference` },
        value: percentValue({ decimals: 0 }),
        rows: RL_PAIR_ROWS,
        qualifies: rlQualifies,
        readValues: rlPairValues,
        balanced: { label: "Pair-weighted difference (mean of the six pair differences)", labelKey: `${LABEL_PREFIX}.rlBalanced`, value: pointsValue(), missingKey: `${PRESENTER}.itemBreakdownMissing.risky_lotteries` },
        imbalanceKey: `${PRESENTER}.itemBreakdownImbalance.risky_lotteries`
    },
    supplementary: [
        {
            id: "byProbability",
            title: "Lottery chosen by the lottery’s probability",
            titleKey: `${LABEL_PREFIX}.rlByProbabilityTitle`,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.risky_lotteries_byProbability`,
            qualifies: rlQualifies,
            disclosure: { id: "byProbability", title: "By probability", titleKey: `${LABEL_PREFIX}.rlByProbability` },
            plot: {
                connection: "ordered",
                domain: "percent",
                value: percentValue({ decimals: 0, axisLabelKey: "axes.rlLotteryShare" }),
                series: [
                    field("gain50", "gain50Pct", "Gains, 50%", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.rlP50`, { getValue: byProbability("gain50Pct") }),
                    field("gain75", "gain75Pct", "Gains, 75%", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.rlP75`, { getValue: byProbability("gain75Pct") }),
                    field("gain90", "gain90Pct", "Gains, 90%", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.rlP90`, { getValue: byProbability("gain90Pct") }),
                    field("loss50", "loss50Pct", "Losses, 50%", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.rlP50`, { getValue: byProbability("loss50Pct") }),
                    field("loss75", "loss75Pct", "Losses, 75%", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.rlP75`, { getValue: byProbability("loss75Pct") }),
                    field("loss90", "loss90Pct", "Losses, 90%", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.rlP90`, { getValue: byProbability("loss90Pct") })
                ],
                groups: [
                    { id: "gains", label: "Gains", labelKey: `${LABEL_PREFIX}.rlGains`, seriesIds: ["gain50", "gain75", "gain90"], lineStyle: "solid", marker: { shape: "circle" } },
                    { id: "losses", label: "Losses", labelKey: `${LABEL_PREFIX}.rlLosses`, seriesIds: ["loss50", "loss75", "loss90"], lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
                ],
                overlay: true,
                categories: [
                    { label: "50%", labelKey: `${LABEL_PREFIX}.rlP50` },
                    { label: "75%", labelKey: `${LABEL_PREFIX}.rlP75` },
                    { label: "90%", labelKey: `${LABEL_PREFIX}.rlP90` }
                ],
                showCounts: true
            }
        }
    ],
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the first participation counts
        { id: "repeat", label: "task already started once on the same device", labelKey: `${LABEL_PREFIX}.rlReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "comprehension", label: "question on probabilities not solved", labelKey: `${LABEL_PREFIX}.rlReasonComprehension`, matches: (summary) => summary.comprehension !== "passed" },
        { id: "aborted", label: "task ended early", labelKey: `${LABEL_PREFIX}.rlReasonAborted`, matches: (summary) => summary.aborted === true },
        { id: "checks", label: "both control decisions against the better offer", labelKey: `${LABEL_PREFIX}.rlReasonChecks`, matches: (summary) => summary.checksFailed === 2 },
        { id: "tooFew", label: "fewer than 4 decisions for gains or losses", labelKey: `${LABEL_PREFIX}.rlReasonTooFew`, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.rlMethodsTitle`,
        descriptionKey: `${PRESENTER}.methodsDescriptions.risky_lotteries`,
        rows: [
            ...materialLanguageMethodRows("risky_lotteries", {
                de: { id: "runsDe", label: `Runs with the German material (${RL_MATERIAL_VERSIONS.de})`, labelKey: `${LABEL_PREFIX}.rlRunsDe`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.language === "de") }) },
                en: { id: "runsEn", label: `Runs with the English material (${RL_MATERIAL_VERSIONS.en})`, labelKey: `${LABEL_PREFIX}.rlRunsEn`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.language === "en") }) }
            }),
            { id: "sureLeft", label: "Sure amount on the first (left) card", labelKey: `${LABEL_PREFIX}.rlSureLeft`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.sureSide === "left") }) },
            { id: "sureRight", label: "Sure amount on the second (right) card", labelKey: `${LABEL_PREFIX}.rlSureRight`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.sureSide === "right") }) },
            { id: "passedFirst", label: "Question on probabilities solved at the first attempt", labelKey: `${LABEL_PREFIX}.rlPassedFirst`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.comprehension === "passed" && summary.comprehensionAttempts === 1) }) },
            { id: "passedSecond", label: "Question on probabilities solved at the second attempt", labelKey: `${LABEL_PREFIX}.rlPassedSecond`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.comprehension === "passed" && summary.comprehensionAttempts === 2) }) },
            { id: "failed", label: "Question answered wrongly twice (run ended, no decisions)", labelKey: `${LABEL_PREFIX}.rlFailed`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.comprehension === "failed") }) },
            { id: "skippedQuestion", label: "Question skipped (run ended, no decisions)", labelKey: `${LABEL_PREFIX}.rlSkippedQuestion`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.comprehension === "skipped") }) },
            // the four control rows divide the complete runs without repeats
            { id: "checksBoth", label: "Both controls with the better offer", labelKey: `${LABEL_PREFIX}.rlChecksBoth`, value: countValue(), compute: (runs) => ({ amount: controlRows(runs, "both") }) },
            { id: "checksSkipped", label: "At least one control skipped, none with the other offer (counted; a skip escapes the check)", labelKey: `${LABEL_PREFIX}.rlChecksSkipped`, value: countValue(), compute: (runs) => ({ amount: controlRows(runs, "skipped") }) },
            { id: "checksOne", label: "One control with the other offer (counted)", labelKey: `${LABEL_PREFIX}.rlChecksOne`, value: countValue(), compute: (runs) => ({ amount: controlRows(runs, "one") }) },
            { id: "checksTwo", label: "Both controls with the other offer (in no figure)", labelKey: `${LABEL_PREFIX}.rlChecksTwo`, value: countValue(), compute: (runs) => ({ amount: controlRows(runs, "two") }) },
            { id: "skippedDecisions", label: "Skipped decisions in total", labelKey: `${LABEL_PREFIX}.rlSkippedDecisions`, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "skippedDecisions") }) },
            { id: "fastDecisions", label: `Decisions under 1.5${NBSP}s (descriptive only)`, labelKey: `${LABEL_PREFIX}.rlFastDecisions`, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "fastDecisions") }) },
            { id: "aborted", label: "Runs ended early", labelKey: `${LABEL_PREFIX}.rlAborted`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.aborted === true) }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: `${LABEL_PREFIX}.rlRepeats`, value: countValue(), compute: (runs) => ({ amount: countOf([...runs.counted, ...runs.excluded], (summary) => summary.repeat === true) }) },
            // the final question, over the persons of the headline (never an exclusion)
            { id: "priorYes", label: "Final question: knew the typical pattern already – yes", labelKey: `${LABEL_PREFIX}.rlPriorYes`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => summary.priorKnowledge === "yes") }) },
            { id: "priorNo", label: "Final question: knew the typical pattern already – no", labelKey: `${LABEL_PREFIX}.rlPriorNo`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => summary.priorKnowledge === "no") }) },
            { id: "priorUnsure", label: "Final question: knew the typical pattern already – unsure", labelKey: `${LABEL_PREFIX}.rlPriorUnsure`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => summary.priorKnowledge === "unsure") }) },
            { id: "priorSkipped", label: "Final question skipped", labelKey: `${LABEL_PREFIX}.rlPriorSkipped`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => summary.priorKnowledge === "skipped") }) },
            { id: "decisionMs", label: "Time per decision, median of the persons (descriptive only)", labelKey: `${LABEL_PREFIX}.rlDecisionMs`, value: msValue({ decimals: 0, grouping: true }), compute: (runs) => medianOf(completeRuns(runs), "medianDecisionMs") },
            { id: "duration", label: "Duration of the 14 decisions in seconds, median of the persons", labelKey: `${LABEL_PREFIX}.rlDuration`, value: countValue({ decimals: 0 }), compute: (runs) => medianOf(completeRuns(runs), "durationSec") }
        ],
        warnings: [
            {
                id: "mixedLanguages",
                key: `${PRESENTER}.methodsWarnings.risky_lotteries_mixedLanguages`,
                when: (runs) => countOf(firstRuns(runs), (summary) => summary.language === "de") > 0 && countOf(firstRuns(runs), (summary) => summary.language === "en") > 0
            }
        ]
    }
}
