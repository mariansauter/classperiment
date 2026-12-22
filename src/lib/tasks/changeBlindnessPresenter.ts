// The class view of "What Changes?" (change_blindness, v0.20.8). The
// headline, the main figure and the companion figure rest on the evaluable
// persons (not a repeat, not skipped, not ended early; at least 4 valid
// pictures with and without the blank and at least 4 changes found without
// it). The headline: the class mean of the personal difference of the
// median search times with minus without the blank, in seconds with its
// t-interval. The main figure: the median search time without and with the
// blank per person on a fixed axis from 0 to 30 s, a faint line per person
// and a line at the 30-s time limit. Under it (dashboard and projector)
// central objects and marginal details in both conditions (Lane P overlay,
// descriptive). The cards count every counted run; the side table gives the
// class totals of the pictures by outcome. One evaluable person is a single
// observation, 2 to 9 get the small-group line. A methods block with the
// counts, the scene sets, the timing and two warnings; the panel's class
// values per scene (panelData).
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, numberValue, percentValue } from "./presenterKit"
import {
    chbHasAllCells,
    chbMainHz,
    chbPanelData,
    chbParseCounts,
    chbParsePipe,
    chbReasonOf,
    chbSecondsOf,
    chbTechnicalCount,
    chbValidOf
} from "./changeBlindnessLogic"
import { CHB_THRESHOLDS, CHB_TIMING, changeBlindnessQualifies } from "./taskMetadata"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

// the full message keys of the task's sentences
export const CHANGE_BLINDNESS_PRESENTER_KEYS = {
    empty: `${PRESENTER_PREFIX}.emptyStates.change_blindness`,
    interestEmpty: `${PRESENTER_PREFIX}.emptyStates.change_blindness_interest`,
    allExcluded: `${PRESENTER_PREFIX}.emptyStates.change_blindness_allExcluded`,
    smallGroup: `${PRESENTER_PREFIX}.smallGroupNotes.change_blindness`,
    heroNote: `${PRESENTER_PREFIX}.heroNotes.change_blindness`,
    sign: `${PRESENTER_PREFIX}.annotations.change_blindness_sign`,
    censored: `${PRESENTER_PREFIX}.annotations.change_blindness_censored`,
    interest: `${PRESENTER_PREFIX}.supplementaryDescriptions.change_blindness_interest`,
    methods: `${PRESENTER_PREFIX}.methodsDescriptions.change_blindness`,
    levelCounts: `${PRESENTER_PREFIX}.levelCountsDescriptions.change_blindness`,
    lowRate: `${PRESENTER_PREFIX}.methodsWarnings.change_blindness_lowRate`,
    fastFlicker: `${PRESENTER_PREFIX}.methodsWarnings.change_blindness_fastFlicker`
} as const

// the task's own unit "s" and the figures' axis
const SECONDS_UNIT_KEY = `${PRESENTER_PREFIX}.units.chbSeconds`
const SEARCH_AXIS_KEY = "axes.chbSearchTime"

// a difference in seconds (the hero, the paired panel, the companion's difference)
const secondsDifference = () => numberValue({ signed: true, decimals: 1, unitLabel: "s", unitLabelKey: SECONDS_UNIT_KEY, bounds: { min: -30, max: 30 } })
// a search time in seconds on the figures' axis
const seconds = () => numberValue({ decimals: 1, unitLabel: "s", unitLabelKey: SECONDS_UNIT_KEY, axisLabelKey: SEARCH_AXIS_KEY })

const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run without the repeats (counted apart)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const hasMain = (summary: Record<string, unknown>) => typeof summary.mainTrials === "number" && summary.mainTrials > 0
const evaluable = (runs: PresenterRuns) => runs.counted.filter(changeBlindnessQualifies)
// the evaluable persons with all four cell medians (the companion figure)
export const changeBlindnessInterestQualifies = (summary: Record<string, unknown>) => changeBlindnessQualifies(summary) && chbHasAllCells(summary)
// a median at the time limit with the blank (more than half not found or a wrong box)
const censoredFlicker = (summary: Record<string, unknown>) => getNumericValue(summary, "medianFlickerMs") === CHB_TIMING.LIMIT_MS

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
const sumOf = (rows: Array<Record<string, unknown>>, read: (summary: Record<string, unknown>) => number | null) => rows.reduce((sum, summary) => sum + (read(summary) ?? 0), 0)

// the share cards: null without a valid picture in the condition
const shareOf = (countsKey: "countsFlicker" | "countsDirect", pctKey: "foundPctFlicker" | "foundPctDirect") => (summary: Record<string, unknown>) => (
    chbValidOf(chbParseCounts(summary[countsKey])) > 0 ? getNumericValue(summary, pctKey) : null
)
const wrongShareOf = (summary: Record<string, unknown>) => (
    chbValidOf(chbParseCounts(summary.countsFlicker)) + chbValidOf(chbParseCounts(summary.countsDirect)) > 0 ? getNumericValue(summary, "wrongPct") : null
)

// The sentences under the figure (the class and every device group): the
// sign from one hero value on, the persons at the time limit with the blank
export function changeBlindnessAnnotations(summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const people = summaries.filter(changeBlindnessQualifies)
    if (people.length === 0) return []
    const notes: PresenterAnnotation[] = [{ id: "sign", key: CHANGE_BLINDNESS_PRESENTER_KEYS.sign, tone: "note" }]
    const censored = people.filter(censoredFlicker).length
    if (censored > 0) notes.push({ id: "censored", key: CHANGE_BLINDNESS_PRESENTER_KEYS.censored, params: { count: censored }, tone: "note" })
    return notes
}

// the two warnings: a counted run below 30 Hz, two blanks closer than 334 ms
export function changeBlindnessLowRate(runs: PresenterRuns): boolean {
    return runs.counted.some((summary) => {
        const hz = chbMainHz(summary)
        return hz !== null && hz < CHB_THRESHOLDS.LOW_RATE_HZ
    })
}
export function changeBlindnessFastFlicker(runs: PresenterRuns): boolean {
    return runs.counted.some((summary) => {
        const gap = getNumericValue(summary, "minBlankGapMs")
        return gap !== null && gap < CHB_TIMING.MIN_HALF_CYCLE_MS
    })
}

// the counted runs' pictures of one outcome column, both conditions
const causeSum = (cause: number) => (runs: PresenterRuns) => ({ amount: sumOf(runs.counted, (summary) => chbParsePipe(summary.technicalByCause, 5)[cause]) })
const inputsText = (runs: PresenterRuns) => {
    const totals = [0, 1, 2, 3, 4].map((index) => sumOf(runs.counted, (summary) => chbParsePipe(summary.inputMethods, 5)[index]))
    return totals
}
const measuredMedian = (index: number) => (runs: PresenterRuns) => medianOf(runs.counted.map((summary) => chbParsePipe(summary.measuredMs, 3)[index]), 1)

type MethodRow = NonNullable<PresenterTaskDefinition["methods"]>["rows"][number]
const methodRows = (): MethodRow[] => [
    { id: "evaluable", label: "Evaluable people", labelKey: `${LABEL_PREFIX}.chbEvaluable`, value: countValue(), compute: (runs) => ({ amount: evaluable(runs).length }) },
    { id: "completed", label: "Completed runs", labelKey: `${LABEL_PREFIX}.chbCompleted`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.complete === true).length }) },
    { id: "setA", label: "Runs with scene set A", labelKey: `${LABEL_PREFIX}.chbSetA`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => hasMain(summary) && summary.sceneSet === "A").length }) },
    { id: "setB", label: "Runs with scene set B", labelKey: `${LABEL_PREFIX}.chbSetB`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => hasMain(summary) && summary.sceneSet === "B").length }) },
    ...materialLanguageMethodRows("change_blindness", {
        de: { id: "runsDe", label: "Runs with German interface", labelKey: `${LABEL_PREFIX}.chbRunsDe`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => hasMain(summary) && runInterfaceLanguage(summary) === "de").length }) },
        en: { id: "runsEn", label: "Runs with English interface", labelKey: `${LABEL_PREFIX}.chbRunsEn`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => hasMain(summary) && runInterfaceLanguage(summary) === "en").length }) },
        other: otherInterfaceLanguageRow({ id: "runsOther", label: "Runs with another interface language", labelKey: `${LABEL_PREFIX}.chbRunsOther` }, (runs) => firstRuns(runs).filter(hasMain))
    }),
    { id: "censored", label: "People with a median of 30 s with the blank (time limit)", labelKey: `${LABEL_PREFIX}.chbCensored`, value: countValue(), compute: (runs) => ({ amount: evaluable(runs).filter(censoredFlicker).length }) },
    {
        id: "wrongFlag",
        label: "People with at least 3 wrong boxes with the blank",
        labelKey: `${LABEL_PREFIX}.chbWrongFlag`,
        value: countValue(),
        compute: (runs) => ({ amount: runs.counted.filter((summary) => (chbParseCounts(summary.countsFlicker)?.w ?? 0) >= CHB_THRESHOLDS.WRONG_FLAG).length })
    },
    { id: "noWrong", label: "Blank effect with wrong boxes left out (mean, s; check only)", labelKey: `${LABEL_PREFIX}.chbNoWrong`, value: numberValue({ signed: true, decimals: 1 }), compute: (runs) => meanOf(evaluable(runs).map((summary) => chbSecondsOf(summary, "blankEffectNoWrongMs")), 1) },
    { id: "technical", label: "Technically invalid pictures", labelKey: `${LABEL_PREFIX}.chbTechnical`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, chbTechnicalCount) }) },
    { id: "technicalHidden", label: "… of them: page in the background", labelKey: `${LABEL_PREFIX}.chbTechnicalHidden`, value: countValue(), compute: causeSum(0) },
    { id: "technicalBlur", label: "… of them: switched to another window", labelKey: `${LABEL_PREFIX}.chbTechnicalBlur`, value: countValue(), compute: causeSum(1) },
    { id: "technicalGeometry", label: "… of them: window size, zoom or orientation changed", labelKey: `${LABEL_PREFIX}.chbTechnicalGeometry`, value: countValue(), compute: causeSum(2) },
    { id: "technicalView", label: "… of them: picture scrolled out of view", labelKey: `${LABEL_PREFIX}.chbTechnicalView`, value: countValue(), compute: causeSum(3) },
    { id: "technicalEnd", label: "… of them: “End task” during the search", labelKey: `${LABEL_PREFIX}.chbTechnicalEnd`, value: countValue(), compute: causeSum(4) },
    { id: "early", label: "Presses before the first change (ignored)", labelKey: `${LABEL_PREFIX}.chbEarly`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => getNumericValue(summary, "earlyPresses")) }) },
    { id: "taps", label: "Taps on the picture during the search (ignored)", labelKey: `${LABEL_PREFIX}.chbTaps`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => getNumericValue(summary, "sceneTaps")) }) },
    { id: "inputKey", label: "“Found it” by key", labelKey: `${LABEL_PREFIX}.chbInputKey`, value: countValue(), compute: (runs) => ({ amount: inputsText(runs)[0] }) },
    { id: "inputTouch", label: "“Found it” by touch", labelKey: `${LABEL_PREFIX}.chbInputTouch`, value: countValue(), compute: (runs) => ({ amount: inputsText(runs)[1] }) },
    { id: "inputMouse", label: "“Found it” by mouse", labelKey: `${LABEL_PREFIX}.chbInputMouse`, value: countValue(), compute: (runs) => ({ amount: inputsText(runs)[2] }) },
    { id: "inputPen", label: "“Found it” by pen", labelKey: `${LABEL_PREFIX}.chbInputPen`, value: countValue(), compute: (runs) => ({ amount: inputsText(runs)[3] }) },
    { id: "locate", label: "Choosing the box: median time (s)", labelKey: `${LABEL_PREFIX}.chbLocate`, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.map((summary) => chbSecondsOf(summary, "medianLocateMs")), 1) },
    { id: "width", label: "Picture width (median, CSS pixels)", labelKey: `${LABEL_PREFIX}.chbWidth`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs.counted.map((summary) => getNumericValue(summary, "sceneWidth")), 0) },
    { id: "frameRate", label: "Frame rate (frames per second, median)", labelKey: `${LABEL_PREFIX}.chbFrameRate`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs.counted.map(chbMainHz), 0) },
    { id: "measuredImage", label: "Measured duration: picture (median, ms)", labelKey: `${LABEL_PREFIX}.chbMeasuredImage`, value: numberValue({ decimals: 1 }), compute: measuredMedian(0) },
    { id: "measuredBlank", label: "Measured duration: blank (median, ms)", labelKey: `${LABEL_PREFIX}.chbMeasuredBlank`, value: numberValue({ decimals: 1 }), compute: measuredMedian(1) },
    { id: "measuredDirect", label: "Measured duration: picture without blank (median, ms)", labelKey: `${LABEL_PREFIX}.chbMeasuredDirect`, value: numberValue({ decimals: 1 }), compute: measuredMedian(2) },
    {
        id: "minGap",
        label: "Shortest spacing of two blanks (ms, smallest value of all runs)",
        labelKey: `${LABEL_PREFIX}.chbMinGap`,
        value: numberValue({ decimals: 1 }),
        compute: (runs) => {
            const gaps = runs.counted.map((summary) => getNumericValue(summary, "minBlankGapMs")).filter(isFiniteNumber)
            return { amount: gaps.length > 0 ? Math.min(...gaps) : null, count: gaps.length }
        }
    },
    { id: "stalls", label: "Delayed frames per person (median)", labelKey: `${LABEL_PREFIX}.chbStalls`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs.counted.map((summary) => getNumericValue(summary, "stallCount")), 0) },
    { id: "duration", label: "Median duration (s)", labelKey: `${LABEL_PREFIX}.chbDuration`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs.counted.map((summary) => getNumericValue(summary, "durationSec")), 0) }
]

const outcomeRow = (countsKey: "countsDirect" | "countsFlicker") => (summary: Record<string, unknown>) => {
    const counts = chbParseCounts(summary[countsKey])
    return counts ? [counts.g, counts.w, counts.n, counts.t] : [null, null, null, null]
}

export const changeBlindnessPresenter: PresenterTaskDefinition = {
    heroValue: secondsDifference(),
    qualifies: changeBlindnessQualifies,
    // the median search time per person without and with the blank (s), a
    // faint line per person (dashboard and projector, never published), the
    // 30-s time limit; the paired panel: with minus without
    plot: {
        connection: "ordered",
        domain: "fixed",
        range: { min: 0, max: CHB_TIMING.LIMIT_MS / 1000 },
        value: seconds(),
        series: [
            field("d", "medianDirectMs", "Without the blank", seconds(), `${LABEL_PREFIX}.chbWithout`, { getValue: (summary) => chbSecondsOf(summary, "medianDirectMs") }),
            field("f", "medianFlickerMs", "With the blank", seconds(), `${LABEL_PREFIX}.chbWith`, { getValue: (summary) => chbSecondsOf(summary, "medianFlickerMs") })
        ],
        individualPairs: true,
        paired: { value: secondsDifference() },
        references: [{ id: "limit", value: CHB_TIMING.LIMIT_MS / 1000, label: "Time limit", labelKey: `${LABEL_PREFIX}.chbLimit` }],
        title: { label: "Search time until “Found it”: median per person", labelKey: `${LABEL_PREFIX}.chbPlotTitle` }
    },
    cards: [
        field("foundFlicker", "foundPctFlicker", "Found correctly within 30 s with the blank", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.chbCardFoundFlicker`, {
            everyone: true,
            getValue: shareOf("countsFlicker", "foundPctFlicker")
        }),
        field("foundDirect", "foundPctDirect", "Found correctly without the blank", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.chbCardFoundDirect`, {
            everyone: true,
            getValue: shareOf("countsDirect", "foundPctDirect")
        }),
        field("wrong", "wrongPct", "Wrong box chosen (share of valid pictures)", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.chbCardWrong`, {
            everyone: true,
            getValue: wrongShareOf
        }),
        field("technical", "technicalByCause", "Technically invalid pictures per person (of 12)", countValue({ decimals: 1 }), `${LABEL_PREFIX}.chbCardTechnical`, {
            everyone: true,
            getValue: chbTechnicalCount
        })
    ],
    supplementary: [
        // central objects and marginal details in both conditions (Lane P
        // overlay, the class means of the cell medians); descriptive
        {
            id: "interest",
            title: "Central objects and marginal details",
            titleKey: `${LABEL_PREFIX}.chbInterestTitle`,
            descriptionKey: CHANGE_BLINDNESS_PRESENTER_KEYS.interest,
            qualifies: changeBlindnessInterestQualifies,
            plot: {
                connection: "ordered",
                domain: "fixed",
                range: { min: 0, max: CHB_TIMING.LIMIT_MS / 1000 },
                value: seconds(),
                series: [
                    field("dc", "medDirectCentralMs", "Central object, without the blank", seconds(), `${LABEL_PREFIX}.chbCentral`, { getValue: (summary) => chbSecondsOf(summary, "medDirectCentralMs") }),
                    field("fc", "medFlickerCentralMs", "Central object, with the blank", seconds(), `${LABEL_PREFIX}.chbCentral`, { getValue: (summary) => chbSecondsOf(summary, "medFlickerCentralMs") }),
                    field("dm", "medDirectMarginalMs", "Marginal detail, without the blank", seconds(), `${LABEL_PREFIX}.chbMarginal`, { getValue: (summary) => chbSecondsOf(summary, "medDirectMarginalMs") }),
                    field("fm", "medFlickerMarginalMs", "Marginal detail, with the blank", seconds(), `${LABEL_PREFIX}.chbMarginal`, { getValue: (summary) => chbSecondsOf(summary, "medFlickerMarginalMs") })
                ],
                groups: [
                    { id: "central", label: "central object", labelKey: `${LABEL_PREFIX}.chbCentral`, seriesIds: ["dc", "fc"], lineStyle: "solid", marker: { shape: "circle", fill: "filled" } },
                    { id: "marginal", label: "marginal detail", labelKey: `${LABEL_PREFIX}.chbMarginal`, seriesIds: ["dm", "fm"], lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
                ],
                overlay: true,
                categories: [
                    { label: "without the blank", labelKey: `${LABEL_PREFIX}.chbCategoryWithout` },
                    { label: "with the blank", labelKey: `${LABEL_PREFIX}.chbCategoryWith` }
                ],
                showCounts: true
            },
            difference: {
                label: "With the blank: marginal detail minus central object",
                labelKey: `${LABEL_PREFIX}.chbInterestDifference`,
                value: secondsDifference(),
                getValue: (summary) => chbSecondsOf(summary, "interestEffectMs")
            },
            emptyKey: CHANGE_BLINDNESS_PRESENTER_KEYS.interestEmpty,
            // kept with its text as soon as counted runs are there
            keepEmpty: (summaries) => summaries.length > 0
        }
    ],
    projectorCompanion: "interest",
    levelCounts: {
        title: "Pictures by outcome (class totals)",
        titleKey: `${LABEL_PREFIX}.chbCountsTitle`,
        descriptionKey: CHANGE_BLINDNESS_PRESENTER_KEYS.levelCounts,
        columns: [
            { id: "found", label: "found", labelKey: `${LABEL_PREFIX}.chbCountFound` },
            { id: "wrong", label: "wrong box", labelKey: `${LABEL_PREFIX}.chbCountWrong` },
            { id: "notFound", label: "not found", labelKey: `${LABEL_PREFIX}.chbCountNotFound` },
            { id: "technical", label: "technical", labelKey: `${LABEL_PREFIX}.chbCountTechnical` }
        ],
        rows: [
            { id: "direct", label: "without the blank", labelKey: `${LABEL_PREFIX}.chbCategoryWithout`, getValues: outcomeRow("countsDirect") },
            { id: "flicker", label: "with the blank", labelKey: `${LABEL_PREFIX}.chbCategoryWith`, getValues: outcomeRow("countsFlicker") }
        ],
        projectorWhenEmpty: true
    },
    emptyKey: CHANGE_BLINDNESS_PRESENTER_KEYS.empty,
    allExcludedKey: CHANGE_BLINDNESS_PRESENTER_KEYS.allExcluded,
    // one evaluable person: a single value of a single round; 2 to 9: the small-group line
    singleObservationNote: true,
    heroNote: { key: CHANGE_BLINDNESS_PRESENTER_KEYS.heroNote, when: (metric) => metric.count === 1 },
    smallGroupNote: true,
    smallGroupLimit: CHB_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupKey: CHANGE_BLINDNESS_PRESENTER_KEYS.smallGroup,
    annotate: ({ summaries }) => changeBlindnessAnnotations(summaries),
    mainResultCounts: true,
    // each run without a headline value (or left out) under its first reason
    notInMainReasons: [
        { id: "repeat", label: "Repeat (pictures already known on this device)", labelKey: `${LABEL_PREFIX}.chbReasonRepeat`, matches: (summary) => chbReasonOf(summary) === "repeat" },
        { id: "skipped", label: "Skipped", labelKey: `${LABEL_PREFIX}.chbReasonSkipped`, matches: (summary) => chbReasonOf(summary) === "skipped" },
        { id: "endedEarly", label: "Ended early", labelKey: `${LABEL_PREFIX}.chbReasonEnded`, matches: (summary) => chbReasonOf(summary) === "endedEarly" },
        { id: "tooFewValid", label: "Too few valid pictures", labelKey: `${LABEL_PREFIX}.chbReasonTooFew`, matches: (summary) => chbReasonOf(summary) !== "fewFoundDirect" },
        { id: "fewFoundDirect", label: "Fewer than 4 found without the blank", labelKey: `${LABEL_PREFIX}.chbReasonFewFound`, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.chbMethodsTitle`,
        descriptionKey: CHANGE_BLINDNESS_PRESENTER_KEYS.methods,
        rows: methodRows(),
        warnings: [
            { id: "lowRate", key: CHANGE_BLINDNESS_PRESENTER_KEYS.lowRate, when: changeBlindnessLowRate },
            { id: "fastFlicker", key: CHANGE_BLINDNESS_PRESENTER_KEYS.fastFlicker, when: changeBlindnessFastFlicker }
        ]
    },
    // the panel's class values per scene and condition over the counted runs
    panelData: (runs) => chbPanelData(runs.counted) as unknown as Record<string, unknown>
}
