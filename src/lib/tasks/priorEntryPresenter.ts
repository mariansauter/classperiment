// The class view of "First or at the Same Time?" (prior_entry, v0.20.6).
// The headline, the order curve and the card at 0 ms rest on the evaluable
// persons (an order value: the order part complete with at least 3 valid
// answers at every onset difference, at least 40 of 54 in total, at least
// 75 % correct orders at 100 and 133 ms, no change of the frame rate; no
// exclusion: not a repeat, not skipped, not ended early). The simultaneity
// curve and card rest on the persons with a simultaneity value, the
// companion figure, the scatter and the difference card on the persons with
// both. The headline: the class mean of the shift towards the marked shape
// in the order judgment (ms) with its t-interval. The main figure (Lane P
// overlay): over the nine onset differences the share "marked shape first"
// (solid, filled circles) and the share "same time" (dashed, open squares),
// a reference at 50 % and two background bands (the marked shape later /
// first). Under it (dashboard and projector) both shifts per person with a
// faint line each and the difference order minus simultaneity. The side
// table: all main trials by outcome. One evaluable person is a single
// observation, 2 to 9 get the small-group line. Behind a dashboard
// disclosure the scatter of both values; a methods block with the counts,
// the part orders, the frame rates and two warnings.
import type { PresenterAnnotation, PresenterPlotBand, PresenterPlotCategory, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue } from "./presenterKit"
import {
    penHasJudgment,
    penLowestHz,
    penParsePipe,
    penParseSide,
    penRefreshHz,
    penShareAt,
    penSjWideShare,
    penStepDeviates,
    penStepsOf,
    penTechnicalOf,
    penTrialCountsOf,
    penUnmeasurable
} from "./priorEntryLogic"
import { PEN_STRUCTURE, PEN_THRESHOLDS, priorEntryQualifies, priorEntrySjQualifies } from "./taskMetadata"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

// the full message keys of the task's sentences
export const PRIOR_ENTRY_PRESENTER_KEYS = {
    empty: `${PRESENTER_PREFIX}.emptyStates.prior_entry`,
    allExcluded: `${PRESENTER_PREFIX}.emptyStates.prior_entry_allExcluded`,
    estimatesEmpty: `${PRESENTER_PREFIX}.emptyStates.prior_entry_estimates`,
    smallGroup: `${PRESENTER_PREFIX}.smallGroupNotes.prior_entry`,
    heroNote: `${PRESENTER_PREFIX}.heroNotes.prior_entry`,
    at0Note: `${PRESENTER_PREFIX}.annotations.prior_entry_at0`,
    methods: `${PRESENTER_PREFIX}.methodsDescriptions.prior_entry`,
    levelCounts: `${PRESENTER_PREFIX}.levelCountsDescriptions.prior_entry`,
    estimatesLegend: `${PRESENTER_PREFIX}.supplementaryLegends.prior_entry_estimates`,
    lowFrameRate: `${PRESENTER_PREFIX}.methodsWarnings.prior_entry_lowFrameRate`,
    stepDeviation: `${PRESENTER_PREFIX}.methodsWarnings.prior_entry_stepDeviation`
} as const

// the figure's y-axis: the share of the answers (%)
const SHARE_AXIS_KEY = "axes.priorEntryShare"
// the companion figure's axis: a shift, not a response time
const SHIFT_AXIS_KEY = "axes.priorEntryShift"

// a shift in ms, signed, whole ms (the hero, the companion figure, the cards)
const signedMs = () => msValue({ signed: true, decimals: 0, bounds: { min: -200, max: 200 } })
const shiftMs = () => msValue({ signed: true, decimals: 0, bounds: { min: -200, max: 200 }, axisLabelKey: SHIFT_AXIS_KEY })
const shareValue = (options?: { axisLabelKey?: string }) => percentValue({ decimals: 0, ...options })

// the nine nominal onset differences, relative to the shape in the marked
// box (a real minus sign; the same in both languages, equal steps)
export const PEN_CATEGORY_LABELS = ["−133", "−100", "−67", "−33", "0", "+33", "+67", "+100", "+133"] as const
const LEVELS = Array.from({ length: PEN_STRUCTURE.LEVELS }, (_, level) => level)
const CATEGORIES = (): PresenterPlotCategory[] => PEN_CATEGORY_LABELS.map((label) => ({ label }))
const BANDS = (): PresenterPlotBand[] => [
    { id: "later", fromIndex: 0, toIndex: PEN_STRUCTURE.ZERO_INDEX - 1, label: "marked shape later", labelKey: `${LABEL_PREFIX}.penBandLater` },
    { id: "first", fromIndex: PEN_STRUCTURE.ZERO_INDEX + 1, toIndex: PEN_STRUCTURE.LEVELS - 1, label: "marked shape first", labelKey: `${LABEL_PREFIX}.penBandFirst` }
]

const readNumber = (key: string) => (summary: Record<string, unknown>) => getNumericValue(summary, key)
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run without the repeats (counted apart)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const hasMain = (summary: Record<string, unknown>) => typeof summary.mainTrials === "number" && summary.mainTrials > 0
const ranToj = (summary: Record<string, unknown>) => typeof summary.tojStatus === "string" && summary.tojStatus !== "notRun"
const ranSj = (summary: Record<string, unknown>) => typeof summary.sjStatus === "string" && summary.sjStatus !== "notRun"
// both values of the same person (the companion figure, the scatter, the difference card)
export const priorEntryBothQualify = (summary: Record<string, unknown>) => priorEntryQualifies(summary) && priorEntrySjQualifies(summary) && isFiniteNumber(summary.peDiff)
const evaluable = (runs: PresenterRuns) => runs.counted.filter(priorEntryQualifies)
const sumOf = (rows: Array<Record<string, unknown>>, read: (summary: Record<string, unknown>) => number | null) => rows.reduce((sum, summary) => sum + (read(summary) ?? 0), 0)

function meanOf(values: Array<number | null>, decimals: number): { amount: number | null; count: number } {
    const finite = values.filter(isFiniteNumber)
    if (finite.length === 0) return { amount: null, count: 0 }
    return { amount: Number((finite.reduce((sum, value) => sum + value, 0) / finite.length).toFixed(decimals)), count: finite.length }
}
function medianOf(values: Array<number | null>, decimals: number): { amount: number | null; count: number } {
    const finite = values.filter(isFiniteNumber)
    if (finite.length === 0) return { amount: null, count: 0 }
    return { amount: Number(computeMedianOf(finite).toFixed(decimals)), count: finite.length }
}

// The sentence under the figure (the class and every device group): from
// 2 evaluable persons the rounded mean of "marked shape first" at 0 ms
export function priorEntryAnnotations(summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const values = summaries.filter(priorEntryQualifies).map((summary) => summary.tojAt0Pct).filter(isFiniteNumber)
    if (values.length < PEN_THRESHOLDS.NOTE_FROM) return []
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length
    return [{ id: "at0", key: PRIOR_ENTRY_PRESENTER_KEYS.at0Note, params: { p: Math.round(mean).toFixed(0) }, tone: "note" }]
}

// the two warnings: a frame rate under 50 Hz, a step more than 10 % off 33.3 ms
export function priorEntryLowFrameRate(runs: PresenterRuns): boolean {
    return runs.counted.some((summary) => {
        const hz = penLowestHz(summary)
        return hz !== null && hz < PEN_THRESHOLDS.LOW_FRAME_RATE_HZ
    })
}
export function priorEntryStepDeviation(runs: PresenterRuns): boolean {
    return runs.counted.some(penStepDeviates)
}

// the counted runs' main trials of both judgments in one outcome column
const outcomeSum = (column: number) => (runs: PresenterRuns) => ({
    amount: sumOf(runs.counted, (summary) => (penTrialCountsOf(summary, "toj")[column] ?? 0) + (penTrialCountsOf(summary, "sj")[column] ?? 0))
})
const causeSum = (cause: number) => (runs: PresenterRuns) => ({
    amount: sumOf(runs.counted, (summary) => (penTechnicalOf(summary, "toj")[cause] ?? 0) + (penTechnicalOf(summary, "sj")[cause] ?? 0))
})
// the mean of a value of its persons by the order of the parts
const byOrder = (key: "peToj" | "peSj", blockOrder: "tojFirst" | "sjFirst") => (runs: PresenterRuns) => meanOf(
    runs.counted.filter(key === "peToj" ? priorEntryQualifies : priorEntrySjQualifies).filter((summary) => summary.blockOrder === blockOrder).map(readNumber(key)),
    1
)
// a person's answer time: the mean of the parts' medians it has
const answerTimeOf = (summary: Record<string, unknown>) => {
    const parts = penParsePipe(summary.medianAnswerMs, 2).filter(isFiniteNumber)
    return parts.length > 0 ? parts.reduce((sum, value) => sum + value, 0) / parts.length : null
}
// the share of the main answers by touch (%; inputMethods "key|touch|mouse|pen|assistive")
const touchShare = (runs: PresenterRuns) => {
    const counts = runs.counted.map((summary) => penParsePipe(summary.inputMethods, 5))
    const total = counts.reduce((sum, row) => sum + row.reduce<number>((part, value) => part + (value ?? 0), 0), 0)
    const touch = counts.reduce((sum, row) => sum + (row[1] ?? 0), 0)
    return { amount: total > 0 ? Number(((100 * touch) / total).toFixed(1)) : null }
}

const INDIVIDUAL = { id: "individual", title: "Individual values", titleKey: `${LABEL_PREFIX}.penIndividual` }
const signedOneDecimal = () => msValue({ signed: true, decimals: 1 })

type MethodRow = NonNullable<PresenterTaskDefinition["methods"]>["rows"][number]
const methodRows = (): MethodRow[] => [
    { id: "peopleOrder", label: "People with an order value", labelKey: `${LABEL_PREFIX}.penPeopleOrder`, value: countValue(), compute: (runs) => ({ amount: evaluable(runs).length }) },
    { id: "peopleSj", label: "People with a simultaneity value", labelKey: `${LABEL_PREFIX}.penPeopleSj`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(priorEntrySjQualifies).length }) },
    { id: "peopleBoth", label: "People with both values", labelKey: `${LABEL_PREFIX}.penPeopleBoth`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(priorEntryBothQualify).length }) },
    { id: "completed", label: "Completed runs", labelKey: `${LABEL_PREFIX}.penCompleted`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => ranToj(summary) && ranSj(summary)).length }) },
    { id: "tojFirstRuns", label: "Runs with the order part first", labelKey: `${LABEL_PREFIX}.penTojFirstRuns`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => hasMain(summary) && summary.blockOrder === "tojFirst").length }) },
    { id: "sjFirstRuns", label: "Runs with the simultaneity part first", labelKey: `${LABEL_PREFIX}.penSjFirstRuns`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => hasMain(summary) && summary.blockOrder === "sjFirst").length }) },
    { id: "tojByTojFirst", label: "Order value with the order part first (mean, ms)", labelKey: `${LABEL_PREFIX}.penTojByTojFirst`, value: signedOneDecimal(), compute: byOrder("peToj", "tojFirst") },
    { id: "tojBySjFirst", label: "Order value with the simultaneity part first (mean, ms)", labelKey: `${LABEL_PREFIX}.penTojBySjFirst`, value: signedOneDecimal(), compute: byOrder("peToj", "sjFirst") },
    { id: "sjByTojFirst", label: "Simultaneity value with the order part first (mean, ms)", labelKey: `${LABEL_PREFIX}.penSjByTojFirst`, value: signedOneDecimal(), compute: byOrder("peSj", "tojFirst") },
    { id: "sjBySjFirst", label: "Simultaneity value with the simultaneity part first (mean, ms)", labelKey: `${LABEL_PREFIX}.penSjBySjFirst`, value: signedOneDecimal(), compute: byOrder("peSj", "sjFirst") },
    ...materialLanguageMethodRows("prior_entry", {
        de: { id: "runsDe", label: "Runs in German", labelKey: `${LABEL_PREFIX}.penRunsDe`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => hasMain(summary) && runInterfaceLanguage(summary) === "de").length }) },
        en: { id: "runsEn", label: "Runs in English", labelKey: `${LABEL_PREFIX}.penRunsEn`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => hasMain(summary) && runInterfaceLanguage(summary) === "en").length }) },
        other: otherInterfaceLanguageRow({ id: "runsOther", label: "Runs in another language", labelKey: `${LABEL_PREFIX}.penRunsOther` }, (runs) => firstRuns(runs).filter(hasMain))
    }),
    { id: "sjTooFew", label: "Simultaneity: too few valid judgments", labelKey: `${LABEL_PREFIX}.penSjTooFew`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.sjStatus === "tooFew").length }) },
    { id: "sjFlat", label: "Simultaneity: ‘same time’ hardly depended on the onset difference", labelKey: `${LABEL_PREFIX}.penSjFlat`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.sjStatus === "flat").length }) },
    { id: "sjMixedStep", label: "Simultaneity: frame rate changed during the part", labelKey: `${LABEL_PREFIX}.penSjMixedStep`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.sjStatus === "mixedStep").length }) },
    { id: "validToj", label: "Valid order judgments per person (median, of 54)", labelKey: `${LABEL_PREFIX}.penValidToj`, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.filter(ranToj).map((summary) => penTrialCountsOf(summary, "toj")[0]), 1) },
    { id: "validSj", label: "Valid simultaneity judgments per person (median, of 54)", labelKey: `${LABEL_PREFIX}.penValidSj`, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.filter(ranSj).map((summary) => penTrialCountsOf(summary, "sj")[0]), 1) },
    { id: "sjWide", label: "‘Same time’ at 100 and 133 ms (median across people, %)", labelKey: `${LABEL_PREFIX}.penSjWide`, value: percentValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.filter(ranSj).map(penSjWideShare), 1) },
    { id: "step", label: "Step between onset differences (median, ms)", labelKey: `${LABEL_PREFIX}.penStep`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.flatMap(penStepsOf), 1) },
    {
        id: "largestSoa",
        label: "Measured largest onset difference (median, ms)",
        labelKey: `${LABEL_PREFIX}.penLargestSoa`,
        value: msValue({ decimals: 0 }),
        compute: (runs) => medianOf(runs.counted.flatMap((summary) => [penParseSide(summary.soaMeasuredMedians, 0, 4)[3], penParseSide(summary.soaMeasuredMedians, 1, 4)[3]]), 0)
    },
    { id: "cti", label: "Measured time marking → first shape (median, ms)", labelKey: `${LABEL_PREFIX}.penCti`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.map(readNumber("ctiMeasuredMedian")), 1) },
    { id: "frameRate", label: "Frame rate (median, Hz)", labelKey: `${LABEL_PREFIX}.penFrameRate`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs.counted.map(penRefreshHz), 0) },
    { id: "unmeasurable", label: "Runs with an unmeasurable frame rate (60 Hz plan)", labelKey: `${LABEL_PREFIX}.penUnmeasurable`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(penUnmeasurable).length }) },
    { id: "technical", label: "Technically invalid trials", labelKey: `${LABEL_PREFIX}.penTechnical`, value: countValue(), compute: outcomeSum(3) },
    { id: "technicalHidden", label: "… of them: page in the background", labelKey: `${LABEL_PREFIX}.penTechnicalHidden`, value: countValue(), compute: causeSum(0) },
    { id: "technicalGeometry", label: "… of them: window size, zoom or orientation changed", labelKey: `${LABEL_PREFIX}.penTechnicalGeometry`, value: countValue(), compute: causeSum(1) },
    { id: "technicalFrames", label: "… of them: irregular frames", labelKey: `${LABEL_PREFIX}.penTechnicalFrames`, value: countValue(), compute: causeSum(2) },
    { id: "tooEarly", label: "Answers too early (before the second shape)", labelKey: `${LABEL_PREFIX}.penTooEarly`, value: countValue(), compute: outcomeSum(1) },
    { id: "noAnswer", label: "No answer within 2.5 s", labelKey: `${LABEL_PREFIX}.penNoAnswer`, value: countValue(), compute: outcomeSum(2) },
    { id: "touch", label: "Answers by touch (share, %)", labelKey: `${LABEL_PREFIX}.penTouch`, value: percentValue({ decimals: 1 }), compute: touchShare },
    { id: "circleFirst", label: "‘Circle first’ in the order judgment (median across people, %)", labelKey: `${LABEL_PREFIX}.penCircleFirst`, value: percentValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.filter(ranToj).map(readNumber("circleFirstPct")), 1) },
    { id: "answerTime", label: "Answer time (median across people, ms)", labelKey: `${LABEL_PREFIX}.penAnswerTime`, value: msValue({ decimals: 0 }), compute: (runs) => medianOf(runs.counted.map(answerTimeOf), 0) },
    { id: "duration", label: "Median duration (s)", labelKey: `${LABEL_PREFIX}.penDuration`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs.counted.map(readNumber("durationSec")), 0) }
]

export const priorEntryPresenter: PresenterTaskDefinition = {
    heroValue: signedMs(),
    qualifies: priorEntryQualifies,
    // over the nine onset differences: "marked shape first" of the evaluable
    // persons (solid, filled circles) and "same time" of the persons with a
    // simultaneity value (dashed, open squares); the 50 % line and the two
    // bands of the physical onset difference; no individual lines (six
    // trials per point give only noise)
    plot: {
        connection: "ordered",
        domain: "percent",
        value: shareValue({ axisLabelKey: SHARE_AXIS_KEY }),
        series: [
            ...LEVELS.map((level) => field(`t${level}`, `t${level}`, `Order: marked first, ${PEN_CATEGORY_LABELS[level]} ms`, shareValue(), `${LABEL_PREFIX}.penGroupToj`, {
                getValue: (summary) => penShareAt(summary, "tojCuedFirst", level)
            })),
            ...LEVELS.map((level) => field(`s${level}`, `s${level}`, `Simultaneity: ‘same time’, ${PEN_CATEGORY_LABELS[level]} ms`, shareValue(), `${LABEL_PREFIX}.penGroupSj`, {
                getValue: (summary) => penShareAt(summary, "sjSimultaneous", level),
                qualifies: priorEntrySjQualifies
            }))
        ],
        groups: [
            { id: "toj", label: "Order: marked first", labelKey: `${LABEL_PREFIX}.penGroupToj`, seriesIds: LEVELS.map((level) => `t${level}`), lineStyle: "solid", marker: { shape: "circle", fill: "filled" } },
            { id: "sj", label: "Simultaneity: ‘same time’", labelKey: `${LABEL_PREFIX}.penGroupSj`, seriesIds: LEVELS.map((level) => `s${level}`), lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
        ],
        overlay: true,
        categories: CATEGORIES(),
        bands: BANDS(),
        references: [{ id: "half", value: 50, label: "50 %: both equally often first", labelKey: `${LABEL_PREFIX}.penHalf` }],
        xAxisLabel: { label: "Onset difference: marked shape first (+) or later (−) (ms)", labelKey: `${LABEL_PREFIX}.penAxis` },
        title: { label: "Answers by onset difference of the two shapes", labelKey: `${LABEL_PREFIX}.penPlotTitle` }
    },
    cards: [
        // the persons with a simultaneity value (the n of the simultaneity curve)
        field("sj", "peSj", "Simultaneity: shift towards the marked shape", signedMs(), `${LABEL_PREFIX}.penCardSj`, {
            everyone: true,
            getValue: (summary) => (priorEntrySjQualifies(summary) ? summary.peSj as number : null)
        }),
        // the persons with both values (the n of the companion figure)
        field("diff", "peDiff", "Order minus simultaneity", signedMs(), `${LABEL_PREFIX}.penCardDiff`, {
            everyone: true,
            getValue: (summary) => (priorEntryBothQualify(summary) ? summary.peDiff as number : null)
        }),
        // the evaluable persons
        field("at0", "tojAt0Pct", "At 0 ms: marked shape first", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.penCardAt0`),
        // every counted run with an order part
        field("orderCorrect", "tojOrderCorrectPct", "Order correct at 100 and 133 ms", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.penCardOrderCorrect`, {
            everyone: true,
            getValue: (summary) => (ranToj(summary) ? getNumericValue(summary, "tojOrderCorrectPct") : null)
        })
    ],
    supplementary: [
        // both shifts per person, joined by a faint line (dashboard and
        // projector, never published); the projector's second row
        {
            id: "estimates",
            title: "Shift towards the marked shape by judgment",
            titleKey: `${LABEL_PREFIX}.penEstimatesTitle`,
            qualifies: priorEntryBothQualify,
            plot: {
                connection: "ordered",
                domain: "tight",
                value: shiftMs(),
                series: [
                    field("estToj", "peToj", "Order", shiftMs(), `${LABEL_PREFIX}.penEstimatesToj`),
                    field("estSj", "peSj", "Simultaneity", shiftMs(), `${LABEL_PREFIX}.penEstimatesSj`)
                ],
                references: [{ id: "zero", value: 0, label: "no shift", labelKey: `${LABEL_PREFIX}.penNoShift` }],
                individualLines: true
            },
            difference: { label: "Order minus simultaneity", labelKey: `${LABEL_PREFIX}.penCardDiff`, value: signedMs(), getValue: readNumber("peDiff") },
            legendKey: PRIOR_ENTRY_PRESENTER_KEYS.estimatesLegend,
            emptyKey: PRIOR_ENTRY_PRESENTER_KEYS.estimatesEmpty,
            // kept with its text while someone has one of the two values
            keepEmpty: (summaries) => summaries.some((summary) => priorEntryQualifies(summary) || priorEntrySjQualifies(summary))
        }
    ],
    projectorCompanion: "estimates",
    scatters: [
        {
            id: "values",
            title: "Order and simultaneity value per person",
            titleKey: `${LABEL_PREFIX}.penScatterTitle`,
            qualifies: priorEntryBothQualify,
            x: { label: "Order value", labelKey: `${LABEL_PREFIX}.penScatterX`, getValue: (summary) => (priorEntryBothQualify(summary) ? summary.peToj as number : null) },
            y: { label: "Simultaneity value", labelKey: `${LABEL_PREFIX}.penScatterY`, getValue: (summary) => (priorEntryBothQualify(summary) ? summary.peSj as number : null) },
            value: msValue({ signed: true, decimals: 0 }),
            equalAxes: true,
            zeroLines: true,
            diagonal: true,
            minForPlot: PEN_THRESHOLDS.SCATTER_MIN,
            disclosure: INDIVIDUAL
        }
    ],
    levelCounts: {
        title: "Trials by outcome",
        titleKey: `${LABEL_PREFIX}.penCountsTitle`,
        descriptionKey: PRIOR_ENTRY_PRESENTER_KEYS.levelCounts,
        columns: [
            { id: "valid", label: "valid", labelKey: `${LABEL_PREFIX}.penCountValid` },
            { id: "early", label: "too early", labelKey: `${LABEL_PREFIX}.penCountEarly` },
            { id: "none", label: "no answer", labelKey: `${LABEL_PREFIX}.penCountNone` },
            { id: "technical", label: "technical", labelKey: `${LABEL_PREFIX}.penCountTechnical` }
        ],
        rows: [
            { id: "toj", label: "Order", labelKey: `${LABEL_PREFIX}.penEstimatesToj`, getValues: (summary) => (penHasJudgment(summary, "toj") ? penTrialCountsOf(summary, "toj") : [null, null, null, null]) },
            { id: "sj", label: "Simultaneity", labelKey: `${LABEL_PREFIX}.penEstimatesSj`, getValues: (summary) => (penHasJudgment(summary, "sj") ? penTrialCountsOf(summary, "sj") : [null, null, null, null]) }
        ],
        projectorWhenEmpty: true
    },
    emptyKey: PRIOR_ENTRY_PRESENTER_KEYS.empty,
    allExcludedKey: PRIOR_ENTRY_PRESENTER_KEYS.allExcluded,
    // one evaluable person: a single value of a single round; 2 to 9: the small-group line
    singleObservationNote: true,
    heroNote: { key: PRIOR_ENTRY_PRESENTER_KEYS.heroNote, when: (metric) => metric.count === 1 },
    smallGroupNote: true,
    smallGroupLimit: PEN_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupKey: PRIOR_ENTRY_PRESENTER_KEYS.smallGroup,
    annotate: ({ summaries }) => priorEntryAnnotations(summaries),
    mainResultCounts: true,
    // each run without an order value (or left out) under its first reason
    notInMainReasons: [
        { id: "repeat", label: "Repeat", labelKey: `${LABEL_PREFIX}.penReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "Skipped", labelKey: `${LABEL_PREFIX}.penReasonSkipped`, matches: (summary) => summary.skipped === true },
        { id: "endedEarly", label: "Ended early", labelKey: `${LABEL_PREFIX}.penReasonEnded`, matches: (summary) => summary.endedEarly === true },
        { id: "mixedStep", label: "Frame rate changed during the order part", labelKey: `${LABEL_PREFIX}.penReasonMixedStep`, matches: (summary) => summary.tojStatus === "mixedStep" },
        { id: "tooFew", label: "Too few valid order judgments", labelKey: `${LABEL_PREFIX}.penReasonTooFew`, matches: (summary) => summary.tojStatus !== "noOrder" },
        { id: "noOrder", label: "Order below 75 % correct at large differences", labelKey: `${LABEL_PREFIX}.penReasonNoOrder`, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.penMethodsTitle`,
        descriptionKey: PRIOR_ENTRY_PRESENTER_KEYS.methods,
        rows: methodRows(),
        warnings: [
            { id: "lowFrameRate", key: PRIOR_ENTRY_PRESENTER_KEYS.lowFrameRate, when: priorEntryLowFrameRate },
            { id: "stepDeviation", key: PRIOR_ENTRY_PRESENTER_KEYS.stepDeviation, when: priorEntryStepDeviation }
        ]
    }
}
