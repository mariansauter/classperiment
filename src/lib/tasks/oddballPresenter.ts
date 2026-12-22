// The class view of "Square or Diamond?" (oddball, v0.20.3): every value of
// the headline, the paired header, the main figure, the part cards and the
// breakdown comes from exactly the evaluable persons (a difference: both
// parts complete with at least 10 valid rare and 40 valid frequent answers
// each; no exclusion: not a repeat, not skipped, not ended early; and at
// most one answer in ten by mouse, touchpad or pen). The headline: the class
// mean of the personal difference "the same shape when rare minus when
// frequent" in ms with its t-interval. The paired header leads with it ("All
// trials") and follows with the same comparison only right after a change of
// shape (its own people: evaluable with that value). The main figure: the
// class means of the personal medians for the frequent and the rare shape
// as two overlaid lines (Lane P): all trials solid with filled circles, only
// right after a change of shape dashed with open squares, one faint line per
// person in its group's dash (dashboard and projector, never published), no
// x-axis title (the projector's height at 1280 x 720). Under it on the
// dashboard the wrong-key figure (every complete counted run, pointer runs
// and runs without a difference included) with its difference line; the
// projector shows the wrong-key means in the sentence A2 and (v0.21.0) the
// wrong-key figure beside the main figure where the screen is wide enough. Two one-line sentences: the switch value next to all trials
// (from 2 persons with it) and the wrong-key means with their difference
// (from 2 complete runs). Cards: the difference per part, too slow, too
// early and technical trials. Behind a dashboard disclosure each shape when
// rare and when frequent, and part 1 against part 2. One evaluable person is
// a single observation, 2 to 9 get the small-group line, nobody the
// specification's empty text; the counts line with the reasons (a run
// answered with a mouse, touchpad or pen under its own reason); a methods
// block (dashboard) with the counts, the inputs and the difference by main
// input, and the input warning whenever a counted run was not answered
// mainly with the keys.
import type { PresenterAnnotation, PresenterPlotCategory, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import {
    isOddballEvaluable,
    isOddPointerRun,
    oddErrorQualifies,
    oddHasMain,
    oddInputCounts,
    oddParsePipe,
    oddPartDifference,
    oddRefreshHz,
    oddScoredTotals,
    oddShapeCells,
    oddStatusOf,
    oddSwitchQualifies,
    oddTechnicalOf,
    oddRtByPart
} from "./oddballLogic"
import { ODD_STRUCTURE, ODD_THRESHOLDS } from "./taskMetadata"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

// the full message keys of the task's sentences
export const ODDBALL_PRESENTER_KEYS = {
    empty: `${PRESENTER_PREFIX}.emptyStates.oddball`,
    allExcluded: `${PRESENTER_PREFIX}.emptyStates.oddball_allExcluded`,
    smallGroup: `${PRESENTER_PREFIX}.smallGroupNotes.oddball`,
    heroNote: `${PRESENTER_PREFIX}.heroNotes.oddball`,
    switchNote: `${PRESENTER_PREFIX}.annotations.oddball_switch`,
    errorNote: `${PRESENTER_PREFIX}.annotations.oddball_errors`,
    methods: `${PRESENTER_PREFIX}.methodsDescriptions.oddball`,
    errorsFigure: `${PRESENTER_PREFIX}.supplementaryDescriptions.oddball_errors`,
    shapesFigure: `${PRESENTER_PREFIX}.supplementaryDescriptions.oddball_shapes`,
    partsFigure: `${PRESENTER_PREFIX}.supplementaryDescriptions.oddball_parts`,
    inputs: `${PRESENTER_PREFIX}.methodsWarnings.oddball_inputs`
} as const

// the main figure's and the breakdown's axis: the class means of personal medians in ms
const RT_AXIS_KEY = "axes.oddballRt"
const WRONG_AXIS_KEY = "axes.oddballWrongKey"

// a difference in ms, signed, one decimal (the hero, the paired header, the cards)
const signedMs = () => msValue({ signed: true, decimals: 1 })
// the class means of the medians in the figures, whole ms
const wholeMs = (options?: { axisLabelKey?: string }) => msValue({ decimals: 0, ...options })
// a difference of two shares, -100 ... +100 points
const pointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })

// the two categories of every figure: the frequent and the rare shape
const CATEGORIES = (): PresenterPlotCategory[] => [
    { label: "Frequent shape", labelKey: `${LABEL_PREFIX}.oddCategoryFrequent` },
    { label: "Rare shape", labelKey: `${LABEL_PREFIX}.oddCategoryRare` }
]

const readNumber = (key: string) => (summary: Record<string, unknown>) => getNumericValue(summary, key)
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run without the repeats (counted apart)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const countedWithMain = (runs: PresenterRuns) => runs.counted.filter(oddHasMain)
const evaluable = (runs: PresenterRuns) => runs.counted.filter(isOddballEvaluable)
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

// a number as a sentence shows it: fixed decimals, a sign only off zero
// (the presenter's own style: "+42", "-12", "0"; a decimal point in both
// languages, like every presenter number)
export function oddSignedText(value: number, decimals: number): string {
    const text = Math.abs(value).toFixed(decimals)
    if (Number(text) === 0) return text
    return `${value < 0 ? "-" : "+"}${text}`
}

const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length

// The task's two sentences for one snapshot (the class or a device group):
// A1 from 2 persons with the value right after a change of shape: its mean
// next to the mean of all trials of the same persons (whole ms, signed); A2
// from 2 complete runs of the error figure: the wrong-key means of the rare
// and the frequent shape and the mean difference (one decimal) with n
export function oddballAnnotations(summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const notes: PresenterAnnotation[] = []
    const switchPeople = summaries.filter(oddSwitchQualifies)
    if (switchPeople.length >= ODD_THRESHOLDS.NOTE_FROM) {
        const switchMean = average(switchPeople.map((summary) => summary.switchEffect as number))
        const allMean = average(switchPeople.map((summary) => summary.oddballEffect as number))
        notes.push({ id: "switch", key: ODDBALL_PRESENTER_KEYS.switchNote, params: { switch: oddSignedText(switchMean, 0), all: oddSignedText(allMean, 0) }, tone: "note" })
    }
    const errorPeople = summaries.filter(oddErrorQualifies)
    if (errorPeople.length >= ODD_THRESHOLDS.NOTE_FROM) {
        const rare = average(errorPeople.map((summary) => summary.errRarePct as number))
        const frequent = average(errorPeople.map((summary) => summary.errFrequentPct as number))
        const difference = average(errorPeople.map((summary) => summary.errorEffect as number))
        notes.push({ id: "errors", key: ODDBALL_PRESENTER_KEYS.errorNote, params: { rare: rare.toFixed(1), frequent: frequent.toFixed(1), diff: oddSignedText(difference, 1), count: errorPeople.length }, tone: "note" })
    }
    return notes
}

// the input warning: a counted run answered mainly by touch, mixed or with a pointer
export function oddballInputWarning(runs: PresenterRuns): boolean {
    return runs.counted.some((summary) => typeof summary.inputMain === "string" && summary.inputMain !== "keys")
}

// a scored-trial count of the counted runs with main trials
const scoredSum = (read: (totals: NonNullable<ReturnType<typeof oddScoredTotals>>) => number) => (runs: PresenterRuns) => ({
    amount: sumOf(countedWithMain(runs), (summary) => {
        const totals = oddScoredTotals(summary)
        return totals ? read(totals) : null
    })
})
const wrongOf = (role: "frequent" | "rare") => (runs: PresenterRuns) => ({ amount: sumOf(countedWithMain(runs), (summary) => oddStatusOf(summary, role)?.e ?? null) })
const technicalPart = (index: number) => (runs: PresenterRuns) => ({ amount: sumOf(countedWithMain(runs), (summary) => oddTechnicalOf(summary)[index]) })
const inputPart = (...indices: number[]) => (runs: PresenterRuns) => ({ amount: sumOf(countedWithMain(runs), (summary) => indices.reduce((sum, index) => sum + (oddInputCounts(summary)[index] ?? 0), 0)) })
// the headline's mean by main input (evaluable persons) and the pointer runs' mean
const byInput = (main: string) => (runs: PresenterRuns) => meanOf(evaluable(runs).filter((summary) => summary.inputMain === main).map(readNumber("oddballEffect")), 1)

const BREAKDOWN = { id: "breakdown", title: "Broken down by shape and part", titleKey: `${LABEL_PREFIX}.oddBreakdown` }

// the methods rows in the specification's order, one number each
type MethodRow = NonNullable<PresenterTaskDefinition["methods"]>["rows"][number]
const methodRows = (): MethodRow[] => [
    { id: "evaluable", label: "Evaluable people", labelKey: `${LABEL_PREFIX}.oddEvaluable`, value: countValue(), compute: (runs) => ({ amount: evaluable(runs).length }) },
    { id: "evaluableSwitch", label: "… of them with the value right after a change of shape", labelKey: `${LABEL_PREFIX}.oddEvaluableSwitch`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(oddSwitchQualifies).length }) },
    { id: "complete", label: "Complete runs (both parts to the end)", labelKey: `${LABEL_PREFIX}.oddComplete`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.complete === true).length }) },
    { id: "rareFirstSquare", label: "Rare shape in part 1: square", labelKey: `${LABEL_PREFIX}.oddRareFirstSquare`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => oddHasMain(summary) && summary.rareFirst === "square").length }) },
    { id: "rareFirstDiamond", label: "Rare shape in part 1: diamond", labelKey: `${LABEL_PREFIX}.oddRareFirstDiamond`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => oddHasMain(summary) && summary.rareFirst === "diamond").length }) },
    ...materialLanguageMethodRows("oddball", {
        de: { id: "runsDe", label: "Runs in German", labelKey: `${LABEL_PREFIX}.oddRunsDe`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => runInterfaceLanguage(summary) === "de").length }) },
        en: { id: "runsEn", label: "Runs in English", labelKey: `${LABEL_PREFIX}.oddRunsEn`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => runInterfaceLanguage(summary) === "en").length }) },
        other: otherInterfaceLanguageRow({ id: "runsOther", label: "Runs in another language", labelKey: `${LABEL_PREFIX}.oddRunsOther` }, firstRuns)
    }),
    { id: "scored", label: "Scored trials of all counted runs", labelKey: `${LABEL_PREFIX}.oddScored`, value: countValue(), compute: scoredSum((totals) => totals.total) },
    { id: "scoredValid", label: "… valid", labelKey: `${LABEL_PREFIX}.oddScoredValid`, value: countValue(), compute: scoredSum((totals) => totals.v) },
    { id: "scoredWrongFrequent", label: "… wrong key, frequent shape", labelKey: `${LABEL_PREFIX}.oddScoredWrongFrequent`, value: countValue(), compute: wrongOf("frequent") },
    { id: "scoredWrongRare", label: "… wrong key, rare shape", labelKey: `${LABEL_PREFIX}.oddScoredWrongRare`, value: countValue(), compute: wrongOf("rare") },
    { id: "scoredSlow", label: "… too slow (over 1.5 s)", labelKey: `${LABEL_PREFIX}.oddScoredSlow`, value: countValue(), compute: scoredSum((totals) => totals.s) },
    { id: "scoredEarly", label: "… too early (under 150 ms)", labelKey: `${LABEL_PREFIX}.oddScoredEarly`, value: countValue(), compute: scoredSum((totals) => totals.a) },
    {
        id: "technical",
        label: "Technically disturbed main trials",
        labelKey: `${LABEL_PREFIX}.oddTechnical`,
        value: countValue(),
        compute: (runs) => ({ amount: sumOf(countedWithMain(runs), (summary) => oddTechnicalOf(summary).reduce<number>((sum, value) => sum + (value ?? 0), 0)) })
    },
    { id: "technicalHidden", label: "… of them: page in the background", labelKey: `${LABEL_PREFIX}.oddTechnicalHidden`, value: countValue(), compute: technicalPart(0) },
    { id: "technicalBlur", label: "… of them: switched to another window", labelKey: `${LABEL_PREFIX}.oddTechnicalBlur`, value: countValue(), compute: technicalPart(1) },
    { id: "technicalGeometry", label: "… of them: window size, zoom or orientation changed", labelKey: `${LABEL_PREFIX}.oddTechnicalGeometry`, value: countValue(), compute: technicalPart(2) },
    { id: "technicalFrame", label: "… of them: irregular frames as the shape appeared", labelKey: `${LABEL_PREFIX}.oddTechnicalFrame`, value: countValue(), compute: technicalPart(3) },
    {
        id: "validRare",
        label: "Valid answers to the rare shape, both parts together (median of the complete runs, of 32)",
        labelKey: `${LABEL_PREFIX}.oddValidRare`,
        value: numberValue({ decimals: 1 }),
        compute: (runs) => medianOf(runs.counted.filter((summary) => summary.complete === true).map((summary) => {
            const [, r1, , r2] = oddParsePipe(summary.validByPart, 4)
            return r1 !== null && r2 !== null ? r1 + r2 : null
        }), 1)
    },
    { id: "earlyPresses", label: "Presses during the cross (ignored)", labelKey: `${LABEL_PREFIX}.oddEarlyPresses`, value: countValue(), compute: (runs) => ({ amount: sumOf(countedWithMain(runs), readNumber("earlyPresses")) }) },
    { id: "blurs", label: "Window left the front without affecting a trial (counted only)", labelKey: `${LABEL_PREFIX}.oddBlurs`, value: countValue(), compute: (runs) => ({ amount: sumOf(countedWithMain(runs), readNumber("windowBlurs")) }) },
    { id: "frameRate", label: "Frame rate before part 1, median of the people", labelKey: `${LABEL_PREFIX}.oddFrameRate`, value: numberValue({ decimals: 0, unitLabel: "Hz" }), compute: (runs) => medianOf(countedWithMain(runs).map((summary) => oddRefreshHz(summary, "part1")), 0) },
    { id: "inputKey", label: "Answers with the keys F and J", labelKey: `${LABEL_PREFIX}.oddInputKey`, value: countValue(), compute: inputPart(0) },
    { id: "inputTouch", label: "Answers by touch", labelKey: `${LABEL_PREFIX}.oddInputTouch`, value: countValue(), compute: inputPart(2) },
    { id: "inputPointer", label: "Answers with a mouse, touchpad or pen", labelKey: `${LABEL_PREFIX}.oddInputPointer`, value: countValue(), compute: inputPart(1, 3, 4) },
    { id: "byInputKeys", label: "Difference by main input (mean of the evaluable people): keys", labelKey: `${LABEL_PREFIX}.oddByInputKeys`, value: signedMs(), compute: byInput("keys") },
    { id: "byInputTouch", label: "… touch", labelKey: `${LABEL_PREFIX}.oddByInputTouch`, value: signedMs(), compute: byInput("touch") },
    { id: "byInputMixed", label: "… mixed", labelKey: `${LABEL_PREFIX}.oddByInputMixed`, value: signedMs(), compute: byInput("mixed") },
    {
        id: "pointerRuns",
        label: "Runs with a mouse, touchpad or pen (not in the headline): mean difference",
        labelKey: `${LABEL_PREFIX}.oddPointerRuns`,
        value: signedMs(),
        compute: (runs) => meanOf(runs.counted.filter(isOddPointerRun).map(readNumber("oddballEffect")), 1)
    },
    {
        id: "duration",
        label: "Median duration (minutes)",
        labelKey: `${LABEL_PREFIX}.oddDuration`,
        value: numberValue({ decimals: 1 }),
        compute: (runs) => medianOf(runs.counted.filter((summary) => summary.complete === true).map((summary) => (isFiniteNumber(summary.durationSec) ? summary.durationSec / 60 : null)), 1)
    }
]

export const oddballPresenter: PresenterTaskDefinition = {
    heroValue: signedMs(),
    qualifies: isOddballEvaluable,
    // the class means of the personal medians for the frequent and the rare
    // shape: all trials solid with filled circles, only right after a change
    // of shape dashed with open squares (its own people), one faint line per
    // person in its group's dash; no x-axis title: the categories name the
    // axis, and on the projector a title row would cost the figure about a
    // third of its height at 1280 x 720
    plot: {
        connection: "ordered",
        domain: "tight",
        value: wholeMs({ axisLabelKey: RT_AXIS_KEY }),
        series: [
            field("allFrequent", "rtFrequent", "Frequent shape (all trials)", wholeMs(), `${LABEL_PREFIX}.oddSeriesAllFrequent`),
            field("allRare", "rtRare", "Rare shape (all trials)", wholeMs(), `${LABEL_PREFIX}.oddSeriesAllRare`),
            field("switchFrequent", "rtFrequentSwitch", "Frequent shape after a rare one", wholeMs(), `${LABEL_PREFIX}.oddSeriesSwitchFrequent`, { qualifies: oddSwitchQualifies }),
            field("switchRare", "rtRareSwitch", "Rare shape after a frequent one", wholeMs(), `${LABEL_PREFIX}.oddSeriesSwitchRare`, { qualifies: oddSwitchQualifies })
        ],
        groups: [
            { id: "all", label: "All trials", labelKey: `${LABEL_PREFIX}.oddGroupAll`, seriesIds: ["allFrequent", "allRare"], lineStyle: "solid", marker: { shape: "circle", fill: "filled" } },
            { id: "switch", label: "After a change of shape", labelKey: `${LABEL_PREFIX}.oddGroupSwitch`, seriesIds: ["switchFrequent", "switchRare"], lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
        ],
        overlay: true,
        categories: CATEGORIES(),
        // one faint line per person in its group's dash (dashboard and projector, never published)
        individualLines: true,
        title: { label: "Response times by how often the shape appeared", labelKey: `${LABEL_PREFIX}.oddPlotTitle` }
    },
    // the same comparison for all trials (leading) and only right after a
    // change of shape (its own people); seriesIds = [subtrahend, minuend];
    // the sides named here: both lines share the category labels
    pairedMeasures: {
        title: "Rare minus frequent shape (ms)",
        titleKey: `${LABEL_PREFIX}.oddPairTitle`,
        emphasis: "first",
        measures: [
            {
                id: "all",
                label: "All trials",
                labelKey: `${LABEL_PREFIX}.oddPairAll`,
                seriesIds: ["allFrequent", "allRare"],
                labelA: "frequent shape",
                labelAKey: `${LABEL_PREFIX}.oddSideFrequent`,
                labelB: "rare shape",
                labelBKey: `${LABEL_PREFIX}.oddSideRare`,
                value: signedMs(),
                getValue: readNumber("oddballEffect")
            },
            {
                id: "switch",
                label: "Only right after a change of shape",
                labelKey: `${LABEL_PREFIX}.oddPairSwitch`,
                seriesIds: ["switchFrequent", "switchRare"],
                labelA: "frequent shape after a rare one",
                labelAKey: `${LABEL_PREFIX}.oddSideFrequentAfterRare`,
                labelB: "rare shape after a frequent one",
                labelBKey: `${LABEL_PREFIX}.oddSideRareAfterFrequent`,
                value: signedMs(),
                getValue: readNumber("switchEffect"),
                qualifies: oddSwitchQualifies
            }
        ]
    },
    cards: [
        field("part1", "part1", "Difference in part 1 (rare minus frequent)", signedMs(), `${LABEL_PREFIX}.oddCardPart1`, { getValue: (summary) => oddPartDifference(summary, 1) }),
        field("part2", "part2", "Difference in part 2 (rare minus frequent)", signedMs(), `${LABEL_PREFIX}.oddCardPart2`, { getValue: (summary) => oddPartDifference(summary, 2) }),
        // over every counted run with main trials
        field("tooSlow", "tooSlow", "Too slow (over 1.5 s), share of scored trials per person", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.oddCardTooSlow`, {
            everyone: true,
            getValue: (summary) => {
                const totals = oddHasMain(summary) ? oddScoredTotals(summary) : null
                return totals && totals.total > 0 ? (totals.s / totals.total) * 100 : null
            }
        }),
        field("tooEarly", "tooEarly", "Too early (under 150 ms), trials per person", countValue({ decimals: 1 }), `${LABEL_PREFIX}.oddCardTooEarly`, {
            everyone: true,
            getValue: (summary) => (oddHasMain(summary) ? oddScoredTotals(summary)?.a ?? null : null)
        }),
        field("technical", "technical", "Technically disturbed, trials per person (of at most 168)", countValue({ decimals: 1, max: ODD_STRUCTURE.MAIN_TRIALS }), `${LABEL_PREFIX}.oddCardTechnical`, {
            everyone: true,
            getValue: (summary) => {
                if (!oddHasMain(summary)) return null
                const causes = oddTechnicalOf(summary)
                return causes.some((value) => value === null) ? null : causes.reduce<number>((sum, value) => sum + (value ?? 0), 0)
            }
        })
    ],
    supplementary: [
        // every complete counted run (pointer runs and runs without a
        // difference included); v0.21.0: the projector's companion where
        // there is room for it (see below), else its means and their
        // difference stand in the sentence A2
        {
            id: "errors",
            title: "Wrong key by how often the shape appeared",
            titleKey: `${LABEL_PREFIX}.oddErrorsTitle`,
            descriptionKey: ODDBALL_PRESENTER_KEYS.errorsFigure,
            qualifies: oddErrorQualifies,
            plot: {
                connection: "ordered",
                domain: "zero",
                value: percentValue({ decimals: 1, axisLabelKey: WRONG_AXIS_KEY }),
                series: [
                    field("errFrequent", "errFrequentPct", "Frequent shape", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.oddCategoryFrequent`),
                    field("errRare", "errRarePct", "Rare shape", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.oddCategoryRare`)
                ],
                individualLines: true
            },
            difference: { label: "Rare minus frequent shape", labelKey: `${LABEL_PREFIX}.oddErrorsDifference`, value: pointsValue(), getValue: readNumber("errorEffect") }
        },
        // dashboard only, behind one disclosure: each shape when rare and
        // when frequent, and part 1 against part 2 (the evaluable persons)
        {
            id: "shapes",
            title: "Each shape when rare and when frequent",
            titleKey: `${LABEL_PREFIX}.oddShapesTitle`,
            descriptionKey: ODDBALL_PRESENTER_KEYS.shapesFigure,
            qualifies: isOddballEvaluable,
            plot: {
                connection: "ordered",
                domain: "tight",
                value: wholeMs({ axisLabelKey: RT_AXIS_KEY }),
                series: [
                    field("squareFrequent", "squareFrequent", "Square, frequent", wholeMs(), `${LABEL_PREFIX}.oddSquareFrequent`, { getValue: (summary) => oddShapeCells(summary).squareFrequent }),
                    field("squareRare", "squareRare", "Square, rare", wholeMs(), `${LABEL_PREFIX}.oddSquareRare`, { getValue: (summary) => oddShapeCells(summary).squareRare }),
                    field("diamondFrequent", "diamondFrequent", "Diamond, frequent", wholeMs(), `${LABEL_PREFIX}.oddDiamondFrequent`, { getValue: (summary) => oddShapeCells(summary).diamondFrequent }),
                    field("diamondRare", "diamondRare", "Diamond, rare", wholeMs(), `${LABEL_PREFIX}.oddDiamondRare`, { getValue: (summary) => oddShapeCells(summary).diamondRare })
                ],
                groups: [
                    { id: "square", label: "Square", labelKey: `${LABEL_PREFIX}.oddGroupSquare`, seriesIds: ["squareFrequent", "squareRare"], lineStyle: "solid", marker: { shape: "circle", fill: "filled" } },
                    { id: "diamond", label: "Diamond", labelKey: `${LABEL_PREFIX}.oddGroupDiamond`, seriesIds: ["diamondFrequent", "diamondRare"], lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
                ],
                overlay: true,
                categories: CATEGORIES(),
                individualLines: true
            },
            disclosure: BREAKDOWN
        },
        {
            id: "parts",
            title: "Part 1 and part 2",
            titleKey: `${LABEL_PREFIX}.oddPartsTitle`,
            descriptionKey: ODDBALL_PRESENTER_KEYS.partsFigure,
            qualifies: isOddballEvaluable,
            plot: {
                connection: "ordered",
                domain: "tight",
                value: wholeMs({ axisLabelKey: RT_AXIS_KEY }),
                series: [
                    field("part1Frequent", "part1Frequent", "Part 1, frequent shape", wholeMs(), `${LABEL_PREFIX}.oddPart1Frequent`, { getValue: (summary) => oddRtByPart(summary)[0] }),
                    field("part1Rare", "part1Rare", "Part 1, rare shape", wholeMs(), `${LABEL_PREFIX}.oddPart1Rare`, { getValue: (summary) => oddRtByPart(summary)[1] }),
                    field("part2Frequent", "part2Frequent", "Part 2, frequent shape", wholeMs(), `${LABEL_PREFIX}.oddPart2Frequent`, { getValue: (summary) => oddRtByPart(summary)[2] }),
                    field("part2Rare", "part2Rare", "Part 2, rare shape", wholeMs(), `${LABEL_PREFIX}.oddPart2Rare`, { getValue: (summary) => oddRtByPart(summary)[3] })
                ],
                groups: [
                    { id: "part1", label: "Part 1", labelKey: `${LABEL_PREFIX}.oddGroupPart1`, seriesIds: ["part1Frequent", "part1Rare"], lineStyle: "solid", marker: { shape: "circle", fill: "filled" } },
                    { id: "part2", label: "Part 2", labelKey: `${LABEL_PREFIX}.oddGroupPart2`, seriesIds: ["part2Frequent", "part2Rare"], lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
                ],
                overlay: true,
                categories: CATEGORIES(),
                individualLines: true
            },
            disclosure: BREAKDOWN
        }
    ],
    // v0.20.3 had no projectorCompanion (its review: as a second row of the
    // projector's figure box, under this task's header, it drew both
    // figures scaled down at 1280 x 720, ticks 8 and 6 px in German, the
    // floor is 13 px). v0.21.0 (Lane H, asked for in Batch 6 wave 2): the
    // wrong-key figure beside the main figure on a projector from 1600 px
    // wide; on a narrower one under it only while its row keeps the figure
    // floor, else the main figure has the box alone and the sentence A2
    // gives the wrong-key means and their difference, as before
    projectorCompanion: "errors",
    projectorCompanionLayout: "beside",
    // the sentence A2 carries the wrong-key means, so a low screen may show the main figure alone
    projectorCompanionNarrow: "alone",
    // the projector's reasons line names only the reasons with runs
    projectorHideZeroReasons: true,
    emptyKey: ODDBALL_PRESENTER_KEYS.empty,
    allExcludedKey: ODDBALL_PRESENTER_KEYS.allExcluded,
    // one evaluable person: a single value of a single round; 2 to 9: the small-group line
    singleObservationNote: true,
    heroNote: { key: ODDBALL_PRESENTER_KEYS.heroNote, when: (metric) => metric.count === 1 },
    smallGroupNote: true,
    smallGroupLimit: ODD_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupKey: ODDBALL_PRESENTER_KEYS.smallGroup,
    annotate: ({ summaries }) => oddballAnnotations(summaries),
    mainResultCounts: true,
    // each run without a difference (or left out) under its first reason
    notInMainReasons: [
        { id: "repeat", label: "Repeat", labelKey: `${LABEL_PREFIX}.oddReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "Skipped", labelKey: `${LABEL_PREFIX}.oddReasonSkipped`, matches: (summary) => summary.skipped === true },
        { id: "endedEarly", label: "Ended early", labelKey: `${LABEL_PREFIX}.oddReasonEnded`, matches: (summary) => summary.endedEarly === true },
        { id: "pointer", label: "Answered with a mouse, touchpad or pen", labelKey: `${LABEL_PREFIX}.oddReasonPointer`, matches: isOddPointerRun },
        { id: "tooFew", label: "Too few valid answers", labelKey: `${LABEL_PREFIX}.oddReasonTooFew`, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.oddMethodsTitle`,
        descriptionKey: ODDBALL_PRESENTER_KEYS.methods,
        rows: methodRows(),
        warnings: [
            { id: "inputs", key: ODDBALL_PRESENTER_KEYS.inputs, when: oddballInputWarning }
        ]
    }
}
