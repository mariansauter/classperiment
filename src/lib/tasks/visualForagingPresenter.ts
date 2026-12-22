// The class view of "Collect the Targets" (visual_foraging, v0.31.0). The
// headline, the main figure and the cards rest on the persons in the class
// result (vfInMain: not a repeat, not skipped, at least two complete fields
// in each part). The headline: the class mean of the personal difference of
// the mean number of runs per field, feature part minus conjunction part,
// with its t-interval. The main figure: the mean number of runs per field
// in the two parts on a fixed axis from 0 to 30, every person's pair as a
// faint line, a line at the 16 runs of a random order, and the paired
// difference. Cards: the time and the way per field in both parts and the
// fields ended by a wrong press. The side table gives the class totals of
// the fields by how they ended. One person is a single observation, 2 to 9
// get the small-group line. A methods block with the counts: the fields
// with long runs per part, the part orders, the target sets, the inputs,
// the layouts, the interface languages, windows in front and repeats.
import type { PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { countValue, isFiniteNumber, LABEL_PREFIX, numberValue, percentValue } from "./presenterKit"
import { vfChanceRuns, vfEndCounts, vfInputCountsOf, vfLongRunShare, vfPartMean } from "./visualForagingLogic"
import { VF_STRUCTURE, VF_THRESHOLDS, vfInMain, type VfPart } from "./taskMetadata"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const PRESENTER = "pages.instructorSession.results.presenter"
const RUNS_UNIT_KEY = `${PRESENTER}.units.vfRuns`
const SECONDS_UNIT_KEY = `${PRESENTER}.units.vfSeconds`
const PIXELS_UNIT_KEY = `${PRESENTER}.units.vfPixels`

// the full message keys of the task's sentences
export const VISUAL_FORAGING_PRESENTER_KEYS = {
    empty: `${PRESENTER}.emptyStates.visual_foraging`,
    tooFew: `${PRESENTER}.emptyStates.visual_foraging_tooFew`,
    smallGroup: `${PRESENTER}.smallGroupNotes.visual_foraging`,
    heroNote: `${PRESENTER}.heroNotes.visual_foraging`,
    methods: `${PRESENTER}.methodsDescriptions.visual_foraging`,
    levelCounts: `${PRESENTER}.levelCountsDescriptions.visual_foraging`
} as const

const labels = {
    feature: `${LABEL_PREFIX}.vfFeature`,
    conjunction: `${LABEL_PREFIX}.vfConjunction`,
    partAxis: `${LABEL_PREFIX}.vfPartAxis`,
    plotTitle: `${LABEL_PREFIX}.vfPlotTitle`,
    chance: `${LABEL_PREFIX}.vfChance`,
    timeFeature: `${LABEL_PREFIX}.vfTimeFeature`,
    timeConjunction: `${LABEL_PREFIX}.vfTimeConjunction`,
    wayFeature: `${LABEL_PREFIX}.vfWayFeature`,
    wayConjunction: `${LABEL_PREFIX}.vfWayConjunction`,
    errorCard: `${LABEL_PREFIX}.vfErrorCard`,
    countsTitle: `${LABEL_PREFIX}.vfCountsTitle`,
    countComplete: `${LABEL_PREFIX}.vfCountComplete`,
    countError: `${LABEL_PREFIX}.vfCountError`,
    countTimeout: `${LABEL_PREFIX}.vfCountTimeout`,
    countTechnical: `${LABEL_PREFIX}.vfCountTechnical`,
    reasonRepeat: `${LABEL_PREFIX}.vfReasonRepeat`,
    reasonSkipped: `${LABEL_PREFIX}.vfReasonSkipped`,
    reasonEnded: `${LABEL_PREFIX}.vfReasonEnded`,
    reasonTooFew: `${LABEL_PREFIX}.vfReasonTooFew`,
    methodsTitle: `${LABEL_PREFIX}.vfMethodsTitle`,
    personsUsed: `${LABEL_PREFIX}.vfPersonsUsed`,
    longFeature: `${LABEL_PREFIX}.vfLongFeature`,
    longConjunction: `${LABEL_PREFIX}.vfLongConjunction`,
    firstFeature: `${LABEL_PREFIX}.vfFirstFeature`,
    firstConjunction: `${LABEL_PREFIX}.vfFirstConjunction`,
    setA: `${LABEL_PREFIX}.vfSetA`,
    setB: `${LABEL_PREFIX}.vfSetB`,
    outside: `${LABEL_PREFIX}.vfOutside`,
    inputMouse: `${LABEL_PREFIX}.vfInputMouse`,
    inputTouch: `${LABEL_PREFIX}.vfInputTouch`,
    inputPen: `${LABEL_PREFIX}.vfInputPen`,
    layoutPortrait: `${LABEL_PREFIX}.vfLayoutPortrait`,
    layoutLandscape: `${LABEL_PREFIX}.vfLayoutLandscape`,
    runsDe: `${LABEL_PREFIX}.vfRunsDe`,
    runsEn: `${LABEL_PREFIX}.vfRunsEn`,
    runsOther: `${LABEL_PREFIX}.vfRunsOther`,
    blur: `${LABEL_PREFIX}.vfBlur`,
    repeats: `${LABEL_PREFIX}.vfRepeats`
} as const

// every label key of this presenter (the unit test checks the catalogs)
export const VISUAL_FORAGING_LABEL_KEYS: readonly string[] = Object.values(labels)

// the runs of a random order of the two kinds of targets (16)
export const VF_CHANCE_RUNS = vfChanceRuns(VF_STRUCTURE.PER_KIND, VF_STRUCTURE.PER_KIND).mean

// a number of runs per field: 2 to 30
const runsValue = (decimals = 1) => numberValue({ decimals, unitLabel: "runs", unitLabelKey: RUNS_UNIT_KEY, axisLabelKey: "axes.vfRuns", max: VF_STRUCTURE.TARGETS })
// the difference feature minus conjunction: -28 to +28 runs
const runsDifference = () => numberValue({ signed: true, unsignedZero: true, decimals: 1, unitLabel: "runs", unitLabelKey: RUNS_UNIT_KEY, bounds: { min: 2 - VF_STRUCTURE.TARGETS, max: VF_STRUCTURE.TARGETS - 2 } })
const secondsValue = () => numberValue({ decimals: 1, unitLabel: "s", unitLabelKey: SECONDS_UNIT_KEY })
const pixelsValue = () => numberValue({ decimals: 0, unitLabel: "px", unitLabelKey: PIXELS_UNIT_KEY, grouping: true })

// the runs of the session the methods block counts: those in the class
// result and those left out, without the repeats (counted on their own line)
const runsWithoutRepeats = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat !== true)
const started = (summary: Record<string, unknown>) => summary.skipped !== true
const sumOf = (summaries: ReadonlyArray<Record<string, unknown>>, key: string) => summaries.reduce((sum, summary) => sum + (isFiniteNumber(summary[key]) ? (summary[key] as number) : 0), 0)

const meanRuns = (part: VfPart) => (summary: Record<string, unknown>) => (vfInMain(summary) ? vfPartMean(summary, part, "MeanRuns") : null)
const meanSeconds = (part: VfPart) => (summary: Record<string, unknown>) => {
    const value = vfInMain(summary) ? vfPartMean(summary, part, "MeanTimeMs") : null
    return value === null ? null : Number((value / 1000).toFixed(2))
}
const meanWay = (part: VfPart) => (summary: Record<string, unknown>) => (vfInMain(summary) ? vfPartMean(summary, part, "MeanPathPx") : null)

// the fields of one part by how they ended: complete, wrong press, time up, technical
const outcomeRow = (part: VfPart) => (summary: Record<string, unknown>) => [
    vfEndCounts([summary], ["c"], part),
    vfEndCounts([summary], ["e"], part),
    vfEndCounts([summary], ["t"], part),
    vfEndCounts([summary], ["h", "g", "z"], part)
]

export const visualForagingPresenter: PresenterTaskDefinition = {
    heroValue: runsDifference(),
    qualifies: vfInMain,
    plot: {
        connection: "discrete",
        domain: "fixed",
        range: { min: 0, max: VF_STRUCTURE.TARGETS },
        value: runsValue(0),
        series: [
            { id: "feature", label: "Targets by colour (feature)", labelKey: labels.feature, value: runsValue(), getValue: meanRuns("feature") },
            { id: "conjunction", label: "Targets by colour and shape (conjunction)", labelKey: labels.conjunction, value: runsValue(), getValue: meanRuns("conjunction") }
        ],
        // the paired panel: feature minus conjunction of the same persons
        pairedSeries: [0, 1],
        pairedDifference: "firstMinusSecond",
        paired: { value: runsDifference() },
        individualPairs: true,
        references: [{ id: "chance", value: VF_CHANCE_RUNS, label: "Random order: 16 runs", labelKey: labels.chance }],
        xAxisLabel: { label: "Part", labelKey: labels.partAxis },
        title: { label: "Runs per field (mean of the complete fields)", labelKey: labels.plotTitle }
    },
    cards: [
        { id: "timeFeature", label: "Time per field: targets by colour", labelKey: labels.timeFeature, value: secondsValue(), getValue: meanSeconds("feature") },
        { id: "timeConjunction", label: "Time per field: targets by colour and shape", labelKey: labels.timeConjunction, value: secondsValue(), getValue: meanSeconds("conjunction") },
        { id: "wayFeature", label: "Way per field: targets by colour", labelKey: labels.wayFeature, value: pixelsValue(), getValue: meanWay("feature") },
        { id: "wayConjunction", label: "Way per field: targets by colour and shape", labelKey: labels.wayConjunction, value: pixelsValue(), getValue: meanWay("conjunction") },
        {
            id: "errors",
            label: "Fields ended by a wrong press, per person",
            labelKey: labels.errorCard,
            value: countValue({ decimals: 1 }),
            getValue: (summary) => (vfInMain(summary) ? vfEndCounts([summary], ["e"]) : null)
        }
    ],
    levelCounts: {
        title: "Fields by how they ended (class totals)",
        titleKey: labels.countsTitle,
        descriptionKey: VISUAL_FORAGING_PRESENTER_KEYS.levelCounts,
        columns: [
            { id: "complete", label: "complete", labelKey: labels.countComplete },
            { id: "error", label: "wrong press", labelKey: labels.countError },
            { id: "timeout", label: "time up", labelKey: labels.countTimeout },
            { id: "technical", label: "interrupted", labelKey: labels.countTechnical }
        ],
        rows: [
            { id: "feature", label: "Targets by colour (feature)", labelKey: labels.feature, getValues: outcomeRow("feature") },
            { id: "conjunction", label: "Targets by colour and shape (conjunction)", labelKey: labels.conjunction, getValues: outcomeRow("conjunction") }
        ]
    },
    emptyKey: VISUAL_FORAGING_PRESENTER_KEYS.empty,
    allExcludedKey: VISUAL_FORAGING_PRESENTER_KEYS.empty,
    // runs with scored fields, nobody with two complete fields in each part
    emptyKeyFor: (summaries) => summaries.some((summary) => typeof summary.featEnds === "string" || typeof summary.conjEnds === "string")
        ? VISUAL_FORAGING_PRESENTER_KEYS.tooFew
        : VISUAL_FORAGING_PRESENTER_KEYS.empty,
    // one person: a single observation without an interval; the small-group line from two to nine
    singleObservationNote: true,
    heroNote: { key: VISUAL_FORAGING_PRESENTER_KEYS.heroNote, when: (metric) => metric.count === 1 },
    smallGroupNote: true,
    smallGroupLimit: VF_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupKey: VISUAL_FORAGING_PRESENTER_KEYS.smallGroup,
    mainResultCounts: true,
    notInMainReasons: [
        { id: "repeat", label: "repeated task run on the same device", labelKey: labels.reasonRepeat, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "task skipped", labelKey: labels.reasonSkipped, matches: (summary) => summary.skipped === true },
        { id: "ended", label: "task ended early", labelKey: labels.reasonEnded, matches: (summary) => summary.endedEarly === true },
        { id: "tooFew", label: "fewer than two complete fields in a part", labelKey: labels.reasonTooFew, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: labels.methodsTitle,
        descriptionKey: VISUAL_FORAGING_PRESENTER_KEYS.methods,
        rows: [
            { id: "personsUsed", label: "Persons with at least two complete fields in each part", labelKey: labels.personsUsed, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(vfInMain).length }) },
            { id: "longFeature", label: "Targets by colour: complete fields with 10 runs or fewer", labelKey: labels.longFeature, value: percentValue({ decimals: 0 }), compute: (runs) => vfLongRunShare(runsWithoutRepeats(runs), "feature") },
            { id: "longConjunction", label: "Targets by colour and shape: complete fields with 10 runs or fewer", labelKey: labels.longConjunction, value: percentValue({ decimals: 0 }), compute: (runs) => vfLongRunShare(runsWithoutRepeats(runs), "conjunction") },
            { id: "firstFeature", label: "Task runs that began with the targets by colour", labelKey: labels.firstFeature, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => started(summary) && summary.firstPart === "feature").length }) },
            { id: "firstConjunction", label: "Task runs that began with the targets by colour and shape", labelKey: labels.firstConjunction, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => started(summary) && summary.firstPart === "conjunction").length }) },
            { id: "setA", label: "Task runs with target set A", labelKey: labels.setA, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => started(summary) && summary.targetSet === "A").length }) },
            { id: "setB", label: "Task runs with target set B", labelKey: labels.setB, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => started(summary) && summary.targetSet === "B").length }) },
            { id: "outside", label: "Presses beside the shapes (scored fields)", labelKey: labels.outside, value: countValue(), compute: (runs) => ({ amount: sumOf(runsWithoutRepeats(runs), "outside") }) },
            { id: "inputMouse", label: "Presses with a mouse or touchpad", labelKey: labels.inputMouse, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).reduce((sum, summary) => sum + vfInputCountsOf(summary).mouse, 0) }) },
            { id: "inputTouch", label: "Presses by touch", labelKey: labels.inputTouch, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).reduce((sum, summary) => sum + vfInputCountsOf(summary).touch, 0) }) },
            { id: "inputPen", label: "Presses with a pen", labelKey: labels.inputPen, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).reduce((sum, summary) => sum + vfInputCountsOf(summary).pen, 0) }) },
            { id: "layoutPortrait", label: "Task runs with the status line below the field (upright)", labelKey: labels.layoutPortrait, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => typeof summary.stageLayout === "string" && summary.stageLayout.includes("p")).length }) },
            { id: "layoutLandscape", label: "Task runs with the status line beside the field (landscape)", labelKey: labels.layoutLandscape, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => typeof summary.stageLayout === "string" && summary.stageLayout.includes("l")).length }) },
            ...materialLanguageMethodRows("visual_foraging", {
                de: { id: "runsDe", label: "Task runs with the German interface", labelKey: labels.runsDe, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => started(summary) && runInterfaceLanguage(summary) === "de").length }) },
                en: { id: "runsEn", label: "Task runs with the English interface", labelKey: labels.runsEn, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => started(summary) && runInterfaceLanguage(summary) === "en").length }) },
                other: otherInterfaceLanguageRow({ id: "runsOther", label: "Task runs with another interface language", labelKey: labels.runsOther }, (runs) => runsWithoutRepeats(runs).filter(started))
            }),
            { id: "blur", label: "Another window in front during a field (logged only)", labelKey: labels.blur, value: countValue(), compute: (runs) => ({ amount: sumOf(runsWithoutRepeats(runs), "blurCount") }) },
            { id: "repeats", label: "Repeated task runs (counted apart)", labelKey: labels.repeats, value: countValue(), compute: (runs) => ({ amount: [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat === true).length }) }
        ]
    }
}
