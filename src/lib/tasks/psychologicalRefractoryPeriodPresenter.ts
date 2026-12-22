// The class view of "Shape and Arrow" (psychological_refractory_period,
// v0.19.4): every value of the headline, the figure, the cards and the
// paired header comes from exactly the evaluable persons (a PRP effect, i.e.
// at least 8 valid trials at every SOA, and no exclusion: not a repeat, not
// skipped, not ended early, not mostly answered with the mouse or a pen).
// The headline: the class mean of the personal PRP effect (median RT2 at
// 50 ms minus at 950 ms) in signed whole ms with its t-interval; the paired
// header leads with the same difference for the arrow and follows with the
// shape's. The main figure: the mean response times of both tasks over the
// four SOAs as two overlaid lines (Lane P): the shape (task 1) solid with
// filled circles, the arrow (task 2) dashed with open squares, each counted
// from its own sign's onset, with one faint line per person (dashboard and
// projector, never published); equal SOA steps keep the categories to scale.
// Cards: the drop of the arrow's RT from 50 to 350 ms (with the note on the
// 300-ms ceiling of a strict bottleneck from two persons), the two
// accuracies and the share of answers given almost together (over every
// counted run). Beside the figure the trial outcomes per SOA over every
// counted run (also when nobody is evaluable). Behind a dashboard disclosure
// the accuracy per SOA and the grouped share per SOA. One evaluable person is
// a single observation, 2 to 9 get the small-group line, nobody the
// specification's empty text; a methods block (dashboard) with the counts,
// the frame data and the warning below 50 Hz.
import type { PresenterAnnotation, PresenterPlotCategory, PresenterPlotGroup, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue } from "./presenterKit"
import {
    isPrpEvaluable,
    isPrpPointerRun,
    prpAccuracyAt,
    prpBelowFrameRate,
    prpOutcomeColumns,
    prpParsePipe,
    prpRefreshHz,
    prpStatusCounts,
    PRP_SOA_INDICES
} from "./psychologicalRefractoryPeriodLogic"
import { PRP_STRUCTURE, PRP_THRESHOLDS } from "./taskMetadata"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

// the full message keys of the task's sentences
export const PRP_PRESENTER_KEYS = {
    empty: `${PRESENTER_PREFIX}.emptyStates.psychological_refractory_period`,
    allExcluded: `${PRESENTER_PREFIX}.emptyStates.psychological_refractory_period_allExcluded`,
    smallGroup: `${PRESENTER_PREFIX}.smallGroupNotes.psychological_refractory_period`,
    heroNote: `${PRESENTER_PREFIX}.heroNotes.psychological_refractory_period`,
    dropPositive: `${PRESENTER_PREFIX}.annotations.psychological_refractory_period_dropPositive`,
    dropNotPositive: `${PRESENTER_PREFIX}.annotations.psychological_refractory_period_dropNotPositive`,
    levelCounts: `${PRESENTER_PREFIX}.levelCountsDescriptions.psychological_refractory_period`,
    methods: `${PRESENTER_PREFIX}.methodsDescriptions.psychological_refractory_period`,
    accuracyFigure: `${PRESENTER_PREFIX}.supplementaryDescriptions.psychological_refractory_period_accuracy`,
    groupedFigure: `${PRESENTER_PREFIX}.supplementaryDescriptions.psychological_refractory_period_grouped`,
    lowFrameRate: `${PRESENTER_PREFIX}.methodsWarnings.psychological_refractory_period_lowFrameRate`
} as const

// signed differences and times in whole ms (the summaries' precision)
const signedMs = () => msValue({ signed: true, decimals: 0 })
const wholeMs = (options?: { axisLabelKey?: string }) => msValue({ decimals: 0, ...options })

// the four SOAs as the shared categories of every overlay (the same words in both languages)
const SOA_CATEGORIES: PresenterPlotCategory[] = [
    { label: "50\u00a0ms", labelKey: `${LABEL_PREFIX}.prpSoa50` },
    { label: "350\u00a0ms", labelKey: `${LABEL_PREFIX}.prpSoa350` },
    { label: "650\u00a0ms", labelKey: `${LABEL_PREFIX}.prpSoa650` },
    { label: "950\u00a0ms", labelKey: `${LABEL_PREFIX}.prpSoa950` }
]
const SOA_KEYS = ["50", "350", "650", "950"] as const

// the series of one task at the four SOAs: ids t1_50 ... t2_950, labels
// "Shape, 50 ms" ... "Arrow, 950 ms" (they name the sides of the paired header)
const SHAPE_LABELS = [
    { label: "Shape, 50\u00a0ms", labelKey: `${LABEL_PREFIX}.prpShape50` },
    { label: "Shape, 350\u00a0ms", labelKey: `${LABEL_PREFIX}.prpShape350` },
    { label: "Shape, 650\u00a0ms", labelKey: `${LABEL_PREFIX}.prpShape650` },
    { label: "Shape, 950\u00a0ms", labelKey: `${LABEL_PREFIX}.prpShape950` }
]
const ARROW_LABELS = [
    { label: "Arrow, 50\u00a0ms", labelKey: `${LABEL_PREFIX}.prpArrow50` },
    { label: "Arrow, 350\u00a0ms", labelKey: `${LABEL_PREFIX}.prpArrow350` },
    { label: "Arrow, 650\u00a0ms", labelKey: `${LABEL_PREFIX}.prpArrow650` },
    { label: "Arrow, 950\u00a0ms", labelKey: `${LABEL_PREFIX}.prpArrow950` }
]
const seriesId = (task: 1 | 2, soaIndex: number) => `t${task}_${SOA_KEYS[soaIndex]}`

// the two lines: the shape (task 1) solid with filled circles, the arrow
// (task 2) dashed with open squares; shape and dash carry the difference
const GROUPS = (): PresenterPlotGroup[] => [
    { id: "t1", label: "Shape (task 1)", labelKey: `${LABEL_PREFIX}.prpGroupShape`, seriesIds: PRP_SOA_INDICES.map((soaIndex) => seriesId(1, soaIndex)), lineStyle: "solid", marker: { shape: "circle", fill: "filled" } },
    { id: "t2", label: "Arrow (task 2)", labelKey: `${LABEL_PREFIX}.prpGroupArrow`, seriesIds: PRP_SOA_INDICES.map((soaIndex) => seriesId(2, soaIndex)), lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
]
const OVERLAY = () => ({ overlay: true as const, categories: SOA_CATEGORIES.map((category) => ({ ...category })) })

const RT1_KEYS = ["rt1Soa50", "rt1Soa350", "rt1Soa650", "rt1Soa950"] as const
const RT2_KEYS = ["rt2Soa50", "rt2Soa350", "rt2Soa650", "rt2Soa950"] as const

const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run without the repeats (counted apart)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
// the runs that showed main trials
const hasMain = (summary: Record<string, unknown>) => isFiniteNumber(summary.mainTrials) && summary.mainTrials > 0
const countedWithMain = (runs: PresenterRuns) => runs.counted.filter(hasMain)
const sumOf = (rows: Array<Record<string, unknown>>, read: (summary: Record<string, unknown>) => number | null) => rows.reduce((sum, summary) => sum + (read(summary) ?? 0), 0)
// one position of a "a|b|c" string
const pipePart = (key: string, index: number, length: number) => (summary: Record<string, unknown>) => prpParsePipe(summary[key], length)[index]
function medianOf(values: Array<number | null>, decimals = 0): { amount: number | null; count: number } {
    const finite = values.filter(isFiniteNumber)
    if (finite.length === 0) return { amount: null, count: 0 }
    return { amount: Number(computeMedianOf(finite).toFixed(decimals)), count: finite.length }
}
// the mean of the evaluable persons' RT2 drops, rounded as the card shows it
function meanDrop(summaries: Array<Record<string, unknown>>): { mean: number; count: number } | null {
    const values = summaries.filter(isPrpEvaluable).map((summary) => getNumericValue(summary, "rt2Drop")).filter(isFiniteNumber)
    if (values.length === 0) return null
    const mean = Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)
    return { mean: mean === 0 ? 0 : mean, count: values.length }
}

// the specification's sentence on the drop from 50 to 350 ms, from two evaluable persons
export function psychologicalRefractoryPeriodAnnotations(summaries: Array<Record<string, unknown>>): PresenterAnnotation[] {
    const drop = meanDrop(summaries)
    if (!drop || drop.count < PRP_THRESHOLDS.DROP_NOTE_FROM) return []
    return [drop.mean > 0
        ? { id: "drop", key: PRP_PRESENTER_KEYS.dropPositive, params: { drop: drop.mean }, tone: "note" }
        : { id: "drop", key: PRP_PRESENTER_KEYS.dropNotPositive, params: { drop: drop.mean }, tone: "note" }]
}

const ACCURACY_PLOT = () => ({
    connection: "ordered" as const,
    domain: "percent" as const,
    value: percentValue({ decimals: 0, axisLabelKey: "axes.prpCorrect" }),
    series: [
        ...PRP_SOA_INDICES.map((soaIndex) => field(seriesId(1, soaIndex), `accT1Soa${SOA_KEYS[soaIndex]}`, SHAPE_LABELS[soaIndex].label, percentValue({ decimals: 1 }), SHAPE_LABELS[soaIndex].labelKey, { getValue: (summary) => prpAccuracyAt(summary, soaIndex, 1) })),
        ...PRP_SOA_INDICES.map((soaIndex) => field(seriesId(2, soaIndex), `accT2Soa${SOA_KEYS[soaIndex]}`, ARROW_LABELS[soaIndex].label, percentValue({ decimals: 1 }), ARROW_LABELS[soaIndex].labelKey, { getValue: (summary) => prpAccuracyAt(summary, soaIndex, 2) }))
    ],
    groups: GROUPS(),
    ...OVERLAY()
})

const GROUPED_PLOT = () => ({
    connection: "ordered" as const,
    domain: "percent" as const,
    value: percentValue({ decimals: 0, axisLabelKey: "axes.prpTogether" }),
    series: PRP_SOA_INDICES.map((soaIndex) => field(`g_${SOA_KEYS[soaIndex]}`, `groupedSoa${SOA_KEYS[soaIndex]}`, SOA_CATEGORIES[soaIndex].label, percentValue({ decimals: 1 }), SOA_CATEGORIES[soaIndex].labelKey, { getValue: pipePart("groupedBySoa", soaIndex, 4) }))
})

// the methods rows per SOA (every label key written out, so the label-key test sees it)
const VALID_ROWS = [
    { label: "Valid trials at 50\u00a0ms (median per person, of 20)", labelKey: `${LABEL_PREFIX}.prpValid50` },
    { label: "Valid trials at 350\u00a0ms (median per person, of 20)", labelKey: `${LABEL_PREFIX}.prpValid350` },
    { label: "Valid trials at 650\u00a0ms (median per person, of 20)", labelKey: `${LABEL_PREFIX}.prpValid650` },
    { label: "Valid trials at 950\u00a0ms (median per person, of 20)", labelKey: `${LABEL_PREFIX}.prpValid950` }
]
const MEASURED_ROWS = [
    { label: "Measured SOA at the 50\u00a0ms level (median across people)", labelKey: `${LABEL_PREFIX}.prpMeasured50` },
    { label: "Measured SOA at the 350\u00a0ms level (median across people)", labelKey: `${LABEL_PREFIX}.prpMeasured350` },
    { label: "Measured SOA at the 650\u00a0ms level (median across people)", labelKey: `${LABEL_PREFIX}.prpMeasured650` },
    { label: "Measured SOA at the 950\u00a0ms level (median across people)", labelKey: `${LABEL_PREFIX}.prpMeasured950` }
]

const ACCURACY_DISCLOSURE = { id: "accuracy", title: "Accuracy and answers given together", titleKey: `${LABEL_PREFIX}.prpAccuracyDisclosure` }

export const psychologicalRefractoryPeriodPresenter: PresenterTaskDefinition = {
    heroValue: signedMs(),
    qualifies: isPrpEvaluable,
    plot: {
        connection: "ordered",
        domain: "tight",
        value: wholeMs({ axisLabelKey: "axes.prpRt" }),
        series: [
            ...PRP_SOA_INDICES.map((soaIndex) => field(seriesId(1, soaIndex), RT1_KEYS[soaIndex], SHAPE_LABELS[soaIndex].label, wholeMs(), SHAPE_LABELS[soaIndex].labelKey)),
            ...PRP_SOA_INDICES.map((soaIndex) => field(seriesId(2, soaIndex), RT2_KEYS[soaIndex], ARROW_LABELS[soaIndex].label, wholeMs(), ARROW_LABELS[soaIndex].labelKey))
        ],
        groups: GROUPS(),
        ...OVERLAY(),
        // one faint line per person in its group's dash (dashboard and projector, never published)
        individualLines: true,
        title: { label: "Response times by interval", labelKey: `${LABEL_PREFIX}.prpPlotTitle` },
        xAxisLabel: { label: "Interval shape → arrow (SOA)", labelKey: `${LABEL_PREFIX}.prpSoaAxis` }
    },
    // the arrow's difference leads, the shape's follows; seriesIds = [subtrahend, minuend]
    pairedMeasures: {
        title: "Response time at 50\u00a0ms minus at 950\u00a0ms (ms)",
        titleKey: `${LABEL_PREFIX}.prpPairTitle`,
        emphasis: "first",
        dotStep: 100,
        measures: [
            // the sides named here: both lines carry the same category labels
            { id: "arrow", label: "Arrow (task 2): 50 − 950\u00a0ms", labelKey: `${LABEL_PREFIX}.prpPairArrow`, seriesIds: [seriesId(2, 3), seriesId(2, 0)], labelA: ARROW_LABELS[3].label, labelAKey: ARROW_LABELS[3].labelKey, labelB: ARROW_LABELS[0].label, labelBKey: ARROW_LABELS[0].labelKey, value: signedMs(), getValue: (summary) => getNumericValue(summary, "prpEffect") },
            { id: "shape", label: "Shape (task 1): 50 − 950\u00a0ms", labelKey: `${LABEL_PREFIX}.prpPairShape`, seriesIds: [seriesId(1, 3), seriesId(1, 0)], labelA: SHAPE_LABELS[3].label, labelAKey: SHAPE_LABELS[3].labelKey, labelB: SHAPE_LABELS[0].label, labelBKey: SHAPE_LABELS[0].labelKey, value: signedMs(), getValue: (summary) => getNumericValue(summary, "rt1Effect") }
        ]
    },
    cards: [
        field("rt2Drop", "rt2Drop", "Drop in arrow response time from 50 to 350\u00a0ms", signedMs(), `${LABEL_PREFIX}.prpCardDrop`),
        field("accT1", "accT1Pct", "Correct: shape", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.prpCardAccShape`),
        field("accT2", "accT2Pct", "Correct: arrow", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.prpCardAccArrow`),
        // over every counted run
        field("grouped", "groupedPct", "Answers almost at the same time", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.prpCardGrouped`, { everyone: true })
    ],
    // dashboard only, behind one disclosure; no projector companion, so the
    // main figure keeps its height at 1280 x 720
    supplementary: [
        {
            id: "accuracy",
            title: "Correct answers by interval",
            titleKey: `${LABEL_PREFIX}.prpAccuracyTitle`,
            descriptionKey: PRP_PRESENTER_KEYS.accuracyFigure,
            qualifies: isPrpEvaluable,
            plot: ACCURACY_PLOT(),
            disclosure: ACCURACY_DISCLOSURE
        },
        {
            id: "grouped",
            title: "Answers almost at the same time by interval",
            titleKey: `${LABEL_PREFIX}.prpGroupedTitle`,
            descriptionKey: PRP_PRESENTER_KEYS.groupedFigure,
            qualifies: isPrpEvaluable,
            plot: GROUPED_PLOT(),
            disclosure: ACCURACY_DISCLOSURE
        }
    ],
    emptyKey: PRP_PRESENTER_KEYS.empty,
    allExcludedKey: PRP_PRESENTER_KEYS.allExcluded,
    // one evaluable person: a single value of a single round; 2 to 9: the small-group line
    singleObservationNote: true,
    heroNote: { key: PRP_PRESENTER_KEYS.heroNote, when: (metric) => metric.count === 1 },
    smallGroupNote: true,
    smallGroupLimit: PRP_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupKey: PRP_PRESENTER_KEYS.smallGroup,
    annotate: ({ summaries }) => psychologicalRefractoryPeriodAnnotations(summaries),
    // every main trial of the counted runs by outcome and SOA; four rows, so
    // the projector's side panel (where the rows become the columns) keeps
    // four columns; also on the projector while nobody is evaluable
    levelCounts: {
        title: "Trials by outcome",
        titleKey: `${LABEL_PREFIX}.prpCountsTitle`,
        descriptionKey: PRP_PRESENTER_KEYS.levelCounts,
        columns: [
            { id: "valid", label: "valid", labelKey: `${LABEL_PREFIX}.prpCountValid` },
            { id: "errors", label: "errors", labelKey: `${LABEL_PREFIX}.prpCountErrors` },
            { id: "together", label: "together", labelKey: `${LABEL_PREFIX}.prpCountTogether` },
            { id: "other", label: "other", labelKey: `${LABEL_PREFIX}.prpCountOther` }
        ],
        rows: PRP_SOA_INDICES.map((soaIndex) => ({ id: `soa${SOA_KEYS[soaIndex]}`, label: SOA_CATEGORIES[soaIndex].label, labelKey: SOA_CATEGORIES[soaIndex].labelKey, getValues: (summary: Record<string, unknown>) => prpOutcomeColumns(summary, soaIndex) })),
        projectorWhenEmpty: true
    },
    mainResultCounts: true,
    notInMainReasons: [
        { id: "repeat", label: "Repeat", labelKey: `${LABEL_PREFIX}.prpReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "Skipped", labelKey: `${LABEL_PREFIX}.prpReasonSkipped`, matches: (summary) => summary.skipped === true },
        { id: "endedEarly", label: "Ended early", labelKey: `${LABEL_PREFIX}.prpReasonEnded`, matches: (summary) => summary.endedEarly === true },
        { id: "pointer", label: "Mainly mouse or pen", labelKey: `${LABEL_PREFIX}.prpReasonPointer`, matches: isPrpPointerRun },
        { id: "tooFew", label: "Too few valid trials", labelKey: `${LABEL_PREFIX}.prpReasonTooFew`, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.prpMethodsTitle`,
        descriptionKey: PRP_PRESENTER_KEYS.methods,
        rows: [
            { id: "evaluable", label: "Evaluable people", labelKey: `${LABEL_PREFIX}.prpEvaluable`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(isPrpEvaluable).length }) },
            { id: "completed", label: "Completed runs", labelKey: `${LABEL_PREFIX}.prpCompleted`, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.mainTrials === PRP_STRUCTURE.MAIN_TRIALS && summary.endedEarly !== true).length }) },
            ...materialLanguageMethodRows("psychological_refractory_period", {
                de: { id: "runsDe", label: "Runs in German", labelKey: `${LABEL_PREFIX}.prpRunsDe`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => runInterfaceLanguage(summary) === "de").length }) },
                en: { id: "runsEn", label: "Runs in English", labelKey: `${LABEL_PREFIX}.prpRunsEn`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => runInterfaceLanguage(summary) === "en").length }) },
                other: otherInterfaceLanguageRow({ id: "runsOther", label: "Runs in another language", labelKey: `${LABEL_PREFIX}.prpRunsOther` }, firstRuns)
            }),
            ...VALID_ROWS.map((row, soaIndex) => ({
                id: `valid${SOA_KEYS[soaIndex]}`,
                label: row.label,
                labelKey: row.labelKey,
                value: numberValue({ decimals: 1 }),
                compute: (runs: PresenterRuns) => medianOf(countedWithMain(runs).map(pipePart("validBySoa", soaIndex, 4)), 1)
            })),
            ...MEASURED_ROWS.map((row, soaIndex) => ({
                id: `measured${SOA_KEYS[soaIndex]}`,
                label: row.label,
                labelKey: row.labelKey,
                value: msValue({ decimals: 1 }),
                compute: (runs: PresenterRuns) => medianOf(countedWithMain(runs).map(pipePart("soaMeasuredMedians", soaIndex, 4)), 1)
            })),
            { id: "frameRate", label: "Frame rate before block 1 (median)", labelKey: `${LABEL_PREFIX}.prpFrameRate`, value: numberValue({ decimals: 0, unitLabel: "Hz" }), compute: (runs) => medianOf(countedWithMain(runs).map((summary) => prpRefreshHz(summary, 1))) },
            { id: "technical", label: "Technically invalid trials", labelKey: `${LABEL_PREFIX}.prpTechnical`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => prpParsePipe(summary.technicalByCause, 4).reduce<number>((sum, value) => sum + (value ?? 0), 0)) }) },
            { id: "hidden", label: "… of them: page in the background", labelKey: `${LABEL_PREFIX}.prpHidden`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, pipePart("technicalByCause", 0, 4)) }) },
            { id: "blur", label: "… of them: switched to another window", labelKey: `${LABEL_PREFIX}.prpBlur`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, pipePart("technicalByCause", 1, 4)) }) },
            { id: "geometry", label: "… of them: window size, zoom or orientation changed", labelKey: `${LABEL_PREFIX}.prpGeometry`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, pipePart("technicalByCause", 2, 4)) }) },
            { id: "frames", label: "… of them: irregular frames", labelKey: `${LABEL_PREFIX}.prpFrames`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, pipePart("technicalByCause", 3, 4)) }) },
            { id: "pointerBoth", label: "Trials with the mouse or a pen for both answers", labelKey: `${LABEL_PREFIX}.prpPointerBoth`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => PRP_SOA_INDICES.reduce<number>((sum, soaIndex) => sum + (prpStatusCounts(summary, soaIndex)[8] ?? 0), 0)) }) },
            { id: "inputKey", label: "Answers by input: key", labelKey: `${LABEL_PREFIX}.prpInputKey`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, pipePart("inputMethods", 0, 5)) }) },
            { id: "inputTouch", label: "Answers by input: touch", labelKey: `${LABEL_PREFIX}.prpInputTouch`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, pipePart("inputMethods", 1, 5)) }) },
            { id: "inputMouse", label: "Answers by input: mouse", labelKey: `${LABEL_PREFIX}.prpInputMouse`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, pipePart("inputMethods", 2, 5)) }) },
            { id: "inputPen", label: "Answers by input: pen", labelKey: `${LABEL_PREFIX}.prpInputPen`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, pipePart("inputMethods", 3, 5)) }) },
            { id: "earlyPresses", label: "Presses during fixation", labelKey: `${LABEL_PREFIX}.prpEarly`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => getNumericValue(summary, "earlyPresses")) }) },
            { id: "iri50", label: "Time between the answers at 50\u00a0ms (median across people)", labelKey: `${LABEL_PREFIX}.prpIri50`, value: msValue({ decimals: 0 }), compute: (runs) => medianOf(runs.counted.map((summary) => getNumericValue(summary, "iriSoa50"))) },
            { id: "duration", label: "Median duration of the complete runs (minutes)", labelKey: `${LABEL_PREFIX}.prpDuration`, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(firstRuns(runs).filter((summary) => summary.mainTrials === PRP_STRUCTURE.MAIN_TRIALS && summary.endedEarly !== true).map((summary) => (isFiniteNumber(summary.durationSec) ? summary.durationSec / 60 : null)), 1) }
        ],
        warnings: [
            { id: "lowFrameRate", key: PRP_PRESENTER_KEYS.lowFrameRate, when: (runs) => runs.counted.some(prpBelowFrameRate) }
        ]
    }
}
