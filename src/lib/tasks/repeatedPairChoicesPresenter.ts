// Repeated pair choices (repeated_pair_choices, v0.17.2): the class view.
//
// The headline is the share of the persons with at least one observed
// directed cycle among the persons with a complete run and at least one
// decidable triad, with its Wilson interval (heroProportion). Its sentences:
// the complete persons, the persons with a decidable triad and the persons
// with a cycle, and the checked triads with the observed cycles, always
// together (an undecidable triad gets no 0). The figure: per pair (by the
// distance of the lottery numbers) the class mean of the personal shares of
// the four answers that chose the higher amount (the lower number), bars on
// a 0-100 % axis with t-intervals, over the complete runs, "n = k" under
// every bar (its persons differ from the headline's); beside it the table
// of every answer of the complete runs per pair (higher amount, higher
// chance, equal, skipped; four columns and no description, so it fits
// beside the figure on a 1280 x 720 projector); the shares for the higher
// chance and for "both equally attractive" as two further figures of the
// same shape (dashboard, behind one disclosure). A cycle in the class
// majorities is no individual cycle: the teaching note and the note after
// the reveal say so; class-majority cycles are not computed.
// The specification's empty text without a complete run; with complete runs
// but no decidable triad an own text (the dashboard keeps the table); the
// small-group line (the specification's sentence) for one to four persons
// behind the headline, and in the empty state for one to four complete
// runs. The counts line with its reasons, cards over the complete runs
// (the checked triads and the observed cycles over the persons with a
// decidable triad, so nobody without a checked triad enters as 0 cycles)
// and a methods block (runs per language and the material versions, the
// comprehension question, the warning for a session with both languages).
// Never ranked.
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { countValue, field, getNumericValue, LABEL_PREFIX, percentValue } from "./presenterKit"
import { RPC_MATERIAL_VERSIONS } from "./taskMetadata"
import { rpcClassCounts, rpcHasDecidable, rpcIsComplete, rpcPairLotteries, rpcPairShare, rpcPairValues, RPC_PAIRS, type RpcPairId } from "./repeatedPairChoicesLogic"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PRESENTER = "pages.instructorSession.results.presenter"
const TASK = "repeated_pair_choices"
const labels = {
    higherAmountAxis: `${LABEL_PREFIX}.rpcPairAxis`,
    neighbours: `${LABEL_PREFIX}.rpcNeighbours`,
    twoSteps: `${LABEL_PREFIX}.rpcTwoSteps`,
    threeSteps: `${LABEL_PREFIX}.rpcThreeSteps`,
    fourSteps: `${LABEL_PREFIX}.rpcFourSteps`,
    directions: `${LABEL_PREFIX}.rpcDirections`,
    checkedTriads: `${LABEL_PREFIX}.rpcCheckedTriads`,
    cycles: `${LABEL_PREFIX}.rpcCycles`,
    equal: `${LABEL_PREFIX}.rpcEqual`,
    skipped: `${LABEL_PREFIX}.rpcSkipped`,
    reasonRepeat: `${LABEL_PREFIX}.rpcReasonRepeat`,
    reasonComprehension: `${LABEL_PREFIX}.rpcReasonComprehension`,
    reasonIncomplete: `${LABEL_PREFIX}.rpcReasonIncomplete`,
    reasonNoDecidable: `${LABEL_PREFIX}.rpcReasonNoDecidable`,
    tableTitle: `${LABEL_PREFIX}.rpcTableTitle`,
    rowHigherAmount: `${LABEL_PREFIX}.rpcRowHigherAmount`,
    rowHigherChance: `${LABEL_PREFIX}.rpcRowHigherChance`,
    rowEqual: `${LABEL_PREFIX}.rpcRowEqual`,
    rowSkipped: `${LABEL_PREFIX}.rpcRowSkipped`,
    otherShares: `${LABEL_PREFIX}.rpcOtherShares`,
    higherChanceTitle: `${LABEL_PREFIX}.rpcHigherChanceTitle`,
    equalTitle: `${LABEL_PREFIX}.rpcEqualTitle`,
    methodsTitle: `${LABEL_PREFIX}.rpcMethodsTitle`,
    completeRuns: `${LABEL_PREFIX}.rpcCompleteRuns`,
    decidablePersons: `${LABEL_PREFIX}.rpcDecidablePersons`,
    cyclePersons: `${LABEL_PREFIX}.rpcCyclePersons`,
    checkedTotal: `${LABEL_PREFIX}.rpcCheckedTotal`,
    cyclesTotal: `${LABEL_PREFIX}.rpcCyclesTotal`,
    passedFirst: `${LABEL_PREFIX}.rpcPassedFirst`,
    passedSecond: `${LABEL_PREFIX}.rpcPassedSecond`,
    comprehensionFailed: `${LABEL_PREFIX}.rpcComprehensionFailed`,
    comprehensionSkipped: `${LABEL_PREFIX}.rpcComprehensionSkipped`,
    repeats: `${LABEL_PREFIX}.rpcRepeats`,
    runsGerman: `${LABEL_PREFIX}.rpcRunsGerman`,
    runsEnglish: `${LABEL_PREFIX}.rpcRunsEnglish`,
    equalTotal: `${LABEL_PREFIX}.rpcEqualTotal`,
    skippedTotal: `${LABEL_PREFIX}.rpcSkippedTotal`,
    medianDuration: `${LABEL_PREFIX}.rpcMedianDuration`
}

// the pair's name in the table ("L1–L2") and its short name under its bar
// ("1–2": ten bars must stay legible on a 1280 x 720 projector)
function pairLabel(pair: RpcPairId): string {
    const [lower, higher] = rpcPairLotteries(pair)
    return `L${lower}–L${higher}`
}
function pairShortLabel(pair: RpcPairId): string {
    const [lower, higher] = rpcPairLotteries(pair)
    return `${lower}–${higher}`
}

// the pairs grouped by how far apart their lotteries lie (series ids `${prefix}${pair}`)
function distanceGroups(prefix: string) {
    return [
        { id: "d1", label: "Neighbours", labelKey: labels.neighbours, seriesIds: ["12", "23", "34", "45"].map((pair) => `${prefix}${pair}`) },
        { id: "d2", label: "2 steps", labelKey: labels.twoSteps, seriesIds: ["13", "24", "35"].map((pair) => `${prefix}${pair}`) },
        { id: "d3", label: "3 steps", labelKey: labels.threeSteps, seriesIds: ["14", "25"].map((pair) => `${prefix}${pair}`) },
        { id: "d4", label: "4 steps", labelKey: labels.fourSteps, seriesIds: ["15"].map((pair) => `${prefix}${pair}`) }
    ]
}
const PAIR_AXIS = { label: "Pair of lotteries (lower number: higher amount, lower chance)", labelKey: labels.higherAmountAxis }

// one bar per pair: the class mean of the persons' shares of the four
// answers of one kind (complete runs; every person has four answers per
// pair, so it equals the share of all answers)
function pairSeries(prefix: string, kind: "lower" | "higher" | "equal") {
    return RPC_PAIRS.map((pair) => field(`${prefix}${pair}`, "pairCounts", pairShortLabel(pair), percentValue({ decimals: 1 }), undefined, { getValue: (summary) => rpcPairShare(summary, pair, kind) }))
}
const OTHER_SHARES = { id: "otherShares", title: "Further shares per pair: higher chance and equally attractive", titleKey: labels.otherShares }

// every run received before the reveal, the repeats included
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
const withoutRepeats = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const sumOf = (summaries: ReadonlyArray<Record<string, unknown>>, key: string) =>
    summaries.reduce((sum, summary) => sum + (typeof summary[key] === "number" && Number.isFinite(summary[key]) ? (summary[key] as number) : 0), 0)
const isComprehension = (summary: Record<string, unknown>, outcome: string, attempts?: number) =>
    summary.comprehension === outcome && (attempts === undefined || summary.comprehensionAttempts === attempts)

function medianMinutes(runs: PresenterRuns): { amount: number | null; count: number } {
    const values = runs.counted.filter(rpcIsComplete).map((summary) => summary.durationSec).filter((value): value is number => typeof value === "number" && Number.isFinite(value)).sort((a, b) => a - b)
    if (values.length === 0) return { amount: null, count: 0 }
    const middle = Math.floor(values.length / 2)
    const median = values.length % 2 === 0 ? (values[middle - 1] + values[middle]) / 2 : values[middle]
    return { amount: Number((median / 60).toFixed(1)), count: values.length }
}

// the specification's small-group limit: one to four values
const SMALL = 5

export const repeatedPairChoicesPresenter: PresenterTaskDefinition = {
    heroValue: percentValue({ decimals: 0 }),
    // the share of persons with a cycle: a Wilson interval, never a t-interval of 0/100 values
    heroProportion: true,
    // the figure and the cards: the complete runs
    qualifies: rpcIsComplete,
    plot: {
        connection: "discrete",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.rpcHigherAmount" }),
        series: pairSeries("p", "lower"),
        groups: distanceGroups("p"),
        bars: true,
        xAxisLabel: PAIR_AXIS,
        // the complete runs, not the headline's persons with a decidable triad
        showCounts: true
    },
    cards: [
        field("directions", "directionsDetermined", "Pair directions determined per person (of 10)", countValue({ decimals: 1, max: 10 }), labels.directions),
        // the checked triads and the observed cycles together, over the
        // persons with a decidable triad (the headline's): a person without
        // a checked triad enters neither as 0 cycles nor as 0 triads
        field("checkedTriads", "checkedTriads", "Checked triads per person with a decidable triad (of 10)", countValue({ decimals: 1, max: 10 }), labels.checkedTriads, { getValue: (summary) => (summary.hasDecidable === true ? getNumericValue(summary, "checkedTriads") : null) }),
        field("cycles", "cycleCount", "Observed cycles per person with a decidable triad (in the checked triads)", countValue({ decimals: 1, max: 10 }), labels.cycles, { getValue: (summary) => (summary.hasDecidable === true ? getNumericValue(summary, "cycleCount") : null) }),
        field("equal", "equalCount", "Both equally attractive per person (of 40)", countValue({ decimals: 1, max: 40 }), labels.equal),
        field("skipped", "skipCount", "Skipped decisions per person (of 40)", countValue({ decimals: 1, max: 40 }), labels.skipped)
    ],
    // without a complete run the specification's text; with complete runs but
    // no decidable triad the task's own text (the dashboard keeps the table;
    // the text names no table, the projector shows none), with one to four
    // complete runs together with the small-group sentence
    emptyKeyFor: (summaries) => {
        const complete = summaries.filter(rpcIsComplete).length
        if (complete === 0) return `${PRESENTER}.emptyStates.${TASK}`
        return complete < SMALL ? `${PRESENTER}.emptyStates.${TASK}_noDecidableSmall` : `${PRESENTER}.emptyStates.${TASK}_noDecidable`
    },
    allExcludedKey: `${PRESENTER}.emptyStates.${TASK}`,
    // the platform's line is the specification's sentence ("Sehr kleine Gruppen – …")
    smallGroupNote: true,
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the first participation counts
        { id: "repeat", label: "repeated start", labelKey: labels.reasonRepeat, matches: (summary) => summary.repeat === true },
        { id: "comprehension", label: "comprehension question not solved", labelKey: labels.reasonComprehension, matches: (summary) => summary.comprehension !== "passed" },
        { id: "incomplete", label: "incomplete", labelKey: labels.reasonIncomplete, matches: (summary) => summary.complete !== true },
        { id: "noDecidable", label: "no decidable triad", labelKey: labels.reasonNoDecidable, matches: (summary) => !rpcHasDecidable(summary) }
    ],
    annotate: ({ summaries }): PresenterAnnotation[] => {
        const counts = rpcClassCounts(summaries)
        if (counts.complete === 0) return []
        return [
            // one line (the projector's height): the persons, then the triads and cycles together
            { id: "counts", key: `${PRESENTER}.annotations.${TASK}_counts`, params: { complete: counts.complete, decidable: counts.decidable, cycle: counts.cycle, checked: counts.checked, cycles: counts.cycles }, tone: "note" }
        ]
    },
    // no description: with ten pair rows the title and a description do not
    // both fit beside the figure on a 1280 x 720 projector (the methods
    // description says which runs the table counts)
    levelCounts: {
        title: "Answers per pair",
        titleKey: labels.tableTitle,
        columns: RPC_PAIRS.map((pair) => ({ id: `p${pair}`, label: pairLabel(pair) })),
        rows: [
            { id: "lower", label: "Higher amount", labelKey: labels.rowHigherAmount, getValues: (summary) => rpcPairValues(summary, "lower") },
            { id: "higher", label: "Higher chance", labelKey: labels.rowHigherChance, getValues: (summary) => rpcPairValues(summary, "higher") },
            { id: "equal", label: "Equally attractive", labelKey: labels.rowEqual, getValues: (summary) => rpcPairValues(summary, "equal") },
            { id: "skip", label: "Skipped", labelKey: labels.rowSkipped, getValues: (summary) => rpcPairValues(summary, "skip") }
        ]
        // no share rows: beside the figure on the projector the table keeps
        // four columns (the shares are the figures)
    },
    // the shares of the other alternatives per pair, as figures like the
    // main one (dashboard, behind one disclosure): the higher chance and
    // "both equally attractive" (the skipped answers: their counts in the table)
    supplementary: [
        {
            id: "higherChance",
            title: "Answers for the higher chance (%)",
            titleKey: labels.higherChanceTitle,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.${TASK}_higherChance`,
            qualifies: rpcIsComplete,
            plot: { connection: "discrete", domain: "percent", value: percentValue({ decimals: 0, axisLabelKey: "axes.rpcHigherChance" }), series: pairSeries("c", "higher"), groups: distanceGroups("c"), bars: true, xAxisLabel: PAIR_AXIS, showCounts: true },
            disclosure: OTHER_SHARES
        },
        {
            id: "equal",
            title: "Answers “both equally attractive” (%)",
            titleKey: labels.equalTitle,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.${TASK}_equal`,
            qualifies: rpcIsComplete,
            plot: { connection: "discrete", domain: "percent", value: percentValue({ decimals: 0, axisLabelKey: "axes.rpcEqual" }), series: pairSeries("e", "equal"), groups: distanceGroups("e"), bars: true, xAxisLabel: PAIR_AXIS, showCounts: true },
            disclosure: OTHER_SHARES
        }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: labels.methodsTitle,
        descriptionKey: `${PRESENTER}.methodsDescriptions.${TASK}`,
        rows: [
            { id: "complete", label: "Complete runs (all 40 decisions)", labelKey: labels.completeRuns, value: countValue(), compute: (runs) => ({ amount: rpcClassCounts(runs.counted).complete }) },
            { id: "decidable", label: "Persons with at least one decidable triad", labelKey: labels.decidablePersons, value: countValue(), compute: (runs) => ({ amount: rpcClassCounts(runs.counted).decidable }) },
            { id: "cycle", label: "Persons with at least one observed cycle", labelKey: labels.cyclePersons, value: countValue(), compute: (runs) => ({ amount: rpcClassCounts(runs.counted).cycle }) },
            { id: "checked", label: "Checked triads (all persons)", labelKey: labels.checkedTotal, value: countValue(), compute: (runs) => ({ amount: rpcClassCounts(runs.counted).checked }) },
            { id: "cycles", label: "Observed cycles (all persons)", labelKey: labels.cyclesTotal, value: countValue(), compute: (runs) => ({ amount: rpcClassCounts(runs.counted).cycles }) },
            { id: "passedFirst", label: "Comprehension question solved at the first attempt", labelKey: labels.passedFirst, value: countValue(), compute: (runs) => ({ amount: withoutRepeats(runs).filter((summary) => isComprehension(summary, "passed", 1)).length }) },
            { id: "passedSecond", label: "Comprehension question solved at the second attempt", labelKey: labels.passedSecond, value: countValue(), compute: (runs) => ({ amount: withoutRepeats(runs).filter((summary) => isComprehension(summary, "passed", 2)).length }) },
            { id: "failed", label: "Comprehension question answered wrongly twice (run ended)", labelKey: labels.comprehensionFailed, value: countValue(), compute: (runs) => ({ amount: withoutRepeats(runs).filter((summary) => isComprehension(summary, "failed")).length }) },
            { id: "skipped", label: "Comprehension question skipped (run ended)", labelKey: labels.comprehensionSkipped, value: countValue(), compute: (runs) => ({ amount: withoutRepeats(runs).filter((summary) => isComprehension(summary, "skipped")).length }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: labels.repeats, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true).length }) },
            ...materialLanguageMethodRows("repeated_pair_choices", {
                de: { id: "german", label: `Runs in German (material ${RPC_MATERIAL_VERSIONS.de})`, labelKey: labels.runsGerman, value: countValue(), compute: (runs) => ({ amount: withoutRepeats(runs).filter((summary) => summary.language === "de").length }) },
                en: { id: "english", label: `Runs in English (material ${RPC_MATERIAL_VERSIONS.en})`, labelKey: labels.runsEnglish, value: countValue(), compute: (runs) => ({ amount: withoutRepeats(runs).filter((summary) => summary.language === "en").length }) }
            }),
            { id: "equalTotal", label: "Both equally attractive (answers of the complete runs)", labelKey: labels.equalTotal, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted.filter(rpcIsComplete), "equalCount") }) },
            { id: "skippedTotal", label: "Skipped decisions (answers of the complete runs)", labelKey: labels.skippedTotal, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted.filter(rpcIsComplete), "skipCount") }) },
            { id: "duration", label: "Time for the 40 decisions, median in minutes (pauses between the sections included)", labelKey: labels.medianDuration, value: countValue({ decimals: 1 }), compute: medianMinutes }
        ],
        warnings: [
            // both language versions in one session: the same amounts and chances, pooled
            { id: "languages", key: `${PRESENTER}.methodsWarnings.${TASK}_languages`, when: (runs) => {
                const languages = new Set(withoutRepeats(runs).map((summary) => summary.language).filter((language) => language === "de" || language === "en"))
                return languages.size > 1
            } }
        ]
    },
    afterRevealNoteKey: `${PRESENTER}.afterRevealNotes.${TASK}`
}
