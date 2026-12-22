// The instructor presenter of Classical conditioning: differential
// expectancy learning (classical_expectancy, v0.18.5). The headline is the
// mean of the personal differences CS+ minus CS- over trials 17-32 in points
// with its t-interval, over the complete runs with at least 6 valid
// estimates per shape there. The main figure "Expected probability of a
// star": two overlaid lines (Lane P1) over the six sections of 8 trials on
// 0-100 %, CS+ solid with filled circles, CS- dashed with open squares, each
// point the equally weighted mean of the same persons (a complete run with a
// value for both shapes in every section) with its t-interval, a faint line
// per person, the background bands "Acquisition" (sections 1-4) and
// "Outcome withheld" (5-6) and a legend with n. The curve has its own
// persons: its empty, single-observation and small-group lines are task
// annotations under the figure. The projector shows "Late acquisition,
// trials 17-32" (the headline's persons, their own n) under the main figure;
// the dashboard adds the initial estimates before any outcome (their own n),
// cards over everyone (the decreases to trials 41-48, missing estimates,
// rating time), the valid and missing estimates per section (class totals,
// also the projector's side panel), the neutral direction count, the counts
// line with its reasons and a methods block. Nobody is excluded for flat,
// low or reversed estimates; the labels name only what was measured, the
// reported expectation of a visible star.
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { ceBaselineQualifies, ceCurveQualifies, ceDirectionCounts, ceLateQualifies, ceSectionCounts } from "./classicalExpectancyLogic"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import { CE_MATERIAL_VERSIONS, CE_STRUCTURE, CE_THRESHOLDS } from "./taskMetadata"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

const labels = {
    curveTitle: `${LABEL_PREFIX}.ceCurveTitle`,
    sectionAxis: `${LABEL_PREFIX}.ceSectionAxis`,
    section1: `${LABEL_PREFIX}.ceSection1`,
    section2: `${LABEL_PREFIX}.ceSection2`,
    section3: `${LABEL_PREFIX}.ceSection3`,
    section4: `${LABEL_PREFIX}.ceSection4`,
    section5: `${LABEL_PREFIX}.ceSection5`,
    section6: `${LABEL_PREFIX}.ceSection6`,
    plusGroup: `${LABEL_PREFIX}.cePlusGroup`,
    minusGroup: `${LABEL_PREFIX}.ceMinusGroup`,
    bandAcquisition: `${LABEL_PREFIX}.ceBandAcquisition`,
    bandWithheld: `${LABEL_PREFIX}.ceBandWithheld`,
    plus: `${LABEL_PREFIX}.cePlus`,
    minus: `${LABEL_PREFIX}.ceMinus`,
    lateTitle: `${LABEL_PREFIX}.ceLateTitle`,
    lateDifference: `${LABEL_PREFIX}.ceLateDifference`,
    baselineTitle: `${LABEL_PREFIX}.ceBaselineTitle`,
    decreasePlus: `${LABEL_PREFIX}.ceDecreasePlus`,
    decreaseMinus: `${LABEL_PREFIX}.ceDecreaseMinus`,
    missing: `${LABEL_PREFIX}.ceMissing`,
    ratingTime: `${LABEL_PREFIX}.ceRatingTime`,
    countsTitle: `${LABEL_PREFIX}.ceCountsTitle`,
    countsInitial: `${LABEL_PREFIX}.ceCountsInitial`,
    countsValidPlus: `${LABEL_PREFIX}.ceCountsValidPlus`,
    countsValidMinus: `${LABEL_PREFIX}.ceCountsValidMinus`,
    countsMissingPlus: `${LABEL_PREFIX}.ceCountsMissingPlus`,
    countsMissingMinus: `${LABEL_PREFIX}.ceCountsMissingMinus`,
    reasonRepeat: `${LABEL_PREFIX}.ceReasonRepeat`,
    reasonAborted: `${LABEL_PREFIX}.ceReasonAborted`,
    reasonInterrupted: `${LABEL_PREFIX}.ceReasonInterrupted`,
    reasonTooFew: `${LABEL_PREFIX}.ceReasonTooFew`,
    methodsTitle: `${LABEL_PREFIX}.ceMethodsTitle`,
    latePersons: `${LABEL_PREFIX}.ceLatePersons`,
    curvePersons: `${LABEL_PREFIX}.ceCurvePersons`,
    baselinePersons: `${LABEL_PREFIX}.ceBaselinePersons`,
    completeRuns: `${LABEL_PREFIX}.ceCompleteRuns`,
    endedRuns: `${LABEL_PREFIX}.ceEndedRuns`,
    interruptedRuns: `${LABEL_PREFIX}.ceInterruptedRuns`,
    interruptedHidden: `${LABEL_PREFIX}.ceInterruptedHidden`,
    interruptedBlur: `${LABEL_PREFIX}.ceInterruptedBlur`,
    interruptedWindow: `${LABEL_PREFIX}.ceInterruptedWindow`,
    repeatRuns: `${LABEL_PREFIX}.ceRepeatRuns`,
    missingMain: `${LABEL_PREFIX}.ceMissingMain`,
    missingInitial: `${LABEL_PREFIX}.ceMissingInitial`,
    timingFaults: `${LABEL_PREFIX}.ceTimingFaults`,
    earlyTotal: `${LABEL_PREFIX}.ceEarlyTotal`,
    laterTotal: `${LABEL_PREFIX}.ceLaterTotal`,
    dialogRuns: `${LABEL_PREFIX}.ceDialogRuns`,
    circlePlus: `${LABEL_PREFIX}.ceCirclePlus`,
    trianglePlus: `${LABEL_PREFIX}.ceTrianglePlus`,
    runsDe: `${LABEL_PREFIX}.ceRunsDe`,
    runsEn: `${LABEL_PREFIX}.ceRunsEn`,
    runsOther: `${LABEL_PREFIX}.ceRunsOther`,
    durationMedian: `${LABEL_PREFIX}.ceDurationMedian`,
    rtMedian: `${LABEL_PREFIX}.ceRtMedian`
}

// a difference of two percentages, -100 to +100 points
const pointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })
const estimateValue = () => percentValue({ decimals: 1 })
const SECTION_LABELS = [labels.section1, labels.section2, labels.section3, labels.section4, labels.section5, labels.section6]
const SECTIONS = [1, 2, 3, 4, 5, 6]

// every run of the session: those in the class results and those the quality rule left out
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run but the repeats (counted on their own line)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const sumOf = (rows: ReadonlyArray<Record<string, unknown>>, key: string) => rows.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)
const median = (values: number[]): number | null => (values.length > 0 ? computeMedianOf(values) : null)
const sectionCount = (summary: Record<string, unknown>, pick: (counts: ReturnType<typeof ceSectionCounts>) => Array<number | null>) => pick(ceSectionCounts(summary))

// The task's lines under the figures, for every snapshot (the combined class
// and each device group): the curve's own persons (empty, a single
// observation, a small group) when they differ from the headline's, and how
// many persons of the late view rated CS+ above, equal to or below CS- (from
// two persons; a description, never a test)
export function classicalExpectancyAnnotations(heroCount: number, summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const annotations: PresenterAnnotation[] = []
    const curveCount = summaries.filter(ceCurveQualifies).length
    if (heroCount > 0 && curveCount === 0) {
        annotations.push({ id: "curveEmpty", key: `${PRESENTER_PREFIX}.annotations.classical_expectancy_curveEmpty`, tone: "caution" })
    } else if (curveCount === 1 && heroCount > 1) {
        // the headline's marker or small-group line speaks of its own persons
        annotations.push({ id: "curveSingle", key: `${PRESENTER_PREFIX}.annotations.classical_expectancy_curveSingle`, tone: "caution" })
    } else if (curveCount > 1 && curveCount < CE_THRESHOLDS.SMALL_GROUP_LIMIT && heroCount >= CE_THRESHOLDS.SMALL_GROUP_LIMIT) {
        // under ten in the curve while the headline has ten or more (the
        // generic small-group line then stays away): the curve's own line
        annotations.push({ id: "curveSmall", key: `${PRESENTER_PREFIX}.annotations.classical_expectancy_curveSmall`, params: { count: curveCount }, tone: "caution" })
    }
    const direction = ceDirectionCounts(summaries)
    if (direction.count >= 2) {
        annotations.push({
            id: "direction",
            key: `${PRESENTER_PREFIX}.annotations.classical_expectancy_direction`,
            params: { higher: direction.higher, equal: direction.equal, lower: direction.lower, count: direction.count },
            tone: "note"
        })
    }
    return annotations
}

export const classicalExpectancyPresenter: PresenterTaskDefinition = {
    heroValue: pointsValue(),
    // both lines of the curve: the same persons
    qualifies: ceCurveQualifies,
    plot: {
        connection: "ordered",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.ceExpectancy" }),
        series: [
            ...SECTIONS.map((section) => field(`p${section}`, `plusS${section}`, `CS+ section ${section}`, estimateValue(), SECTION_LABELS[section - 1])),
            ...SECTIONS.map((section) => field(`m${section}`, `minusS${section}`, `CS− section ${section}`, estimateValue(), SECTION_LABELS[section - 1]))
        ],
        groups: [
            { id: "plus", label: "CS+ (frequent star)", labelKey: labels.plusGroup, seriesIds: SECTIONS.map((section) => `p${section}`), lineStyle: "solid", marker: { shape: "circle" } },
            { id: "minus", label: "CS− (rare star)", labelKey: labels.minusGroup, seriesIds: SECTIONS.map((section) => `m${section}`), lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
        ],
        // Lane P1: both lines over the six sections, the specification's background bands
        overlay: true,
        categories: SECTIONS.map((section) => ({ label: String(section), labelKey: SECTION_LABELS[section - 1] })),
        bands: [
            { id: "acquisition", fromIndex: 0, toIndex: CE_STRUCTURE.ACQUISITION_SECTIONS - 1, label: "Acquisition", labelKey: labels.bandAcquisition },
            { id: "withheld", fromIndex: CE_STRUCTURE.ACQUISITION_SECTIONS, toIndex: CE_STRUCTURE.SECTIONS - 1, label: "Outcome withheld", labelKey: labels.bandWithheld }
        ],
        xAxisLabel: { label: "Section of 8 trials", labelKey: labels.sectionAxis },
        // every person's two lines, faint, in their group's dash
        individualLines: true,
        showCounts: true,
        title: { label: "Expected probability of a star", labelKey: labels.curveTitle }
    },
    cards: [
        field("decreasePlus", "decreasePlus", "CS+ decrease from trials 17–32 to 41–48 (points)", pointsValue(), labels.decreasePlus, {
            everyone: true,
            getValue: (summary) => (summary.complete === true ? getNumericValue(summary, "decreasePlus") : null)
        }),
        field("decreaseMinus", "decreaseMinus", "CS− decrease from trials 17–32 to 41–48 (points)", pointsValue(), labels.decreaseMinus, {
            everyone: true,
            getValue: (summary) => (summary.complete === true ? getNumericValue(summary, "decreaseMinus") : null)
        }),
        field("missing", "missingPlus", "Missing estimates per person (of 48)", countValue({ decimals: 1, max: CE_STRUCTURE.MAIN_TRIALS }), labels.missing, {
            everyone: true,
            getValue: (summary) => (summary.complete === true ? (getNumericValue(summary, "missingPlus") ?? 0) + (getNumericValue(summary, "missingMinus") ?? 0) : null)
        }),
        field("ratingTime", "medianRatingMs", "Time to the first choice (median per person)", msValue(), labels.ratingTime, {
            everyone: true,
            getValue: (summary) => (summary.complete === true ? getNumericValue(summary, "medianRatingMs") : null)
        })
    ],
    // the specification's empty texts and small-group line
    emptyKey: `${PRESENTER_PREFIX}.emptyStates.classical_expectancy`,
    allExcludedKey: `${PRESENTER_PREFIX}.emptyStates.classical_expectancy`,
    smallGroupNote: true,
    smallGroupLimit: CE_THRESHOLDS.SMALL_GROUP_LIMIT,
    singleObservationNote: true,
    smallGroupKey: `${PRESENTER_PREFIX}.smallGroupNotes.classical_expectancy`,
    annotate: ({ heroCount, summaries }) => classicalExpectancyAnnotations(heroCount, summaries),
    supplementary: [
        {
            // the specification's separate view with its own n: the headline's persons
            id: "late",
            title: "Late acquisition, trials 17–32",
            titleKey: labels.lateTitle,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.classical_expectancy_late`,
            qualifies: ceLateQualifies,
            plot: {
                connection: "discrete",
                domain: "percent",
                value: percentValue({ decimals: 0, axisLabelKey: "axes.ceExpectancy" }),
                series: [
                    field("latePlus", "latePlus", "CS+", estimateValue(), labels.plus),
                    field("lateMinus", "lateMinus", "CS−", estimateValue(), labels.minus)
                ],
                individualLines: true
            },
            difference: { label: "CS+ − CS−", labelKey: labels.lateDifference, value: pointsValue(), getValue: (summary) => getNumericValue(summary, "lateDiff") }
        },
        {
            // the initial estimates before any outcome: their own persons, dashboard only
            id: "initial",
            title: "Initial expectation before the first experience",
            titleKey: labels.baselineTitle,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.classical_expectancy_initial`,
            qualifies: ceBaselineQualifies,
            plot: {
                connection: "discrete",
                domain: "percent",
                value: percentValue({ decimals: 0, axisLabelKey: "axes.ceExpectancy" }),
                series: [
                    field("basePlus", "basePlus", "CS+", estimateValue(), labels.plus),
                    field("baseMinus", "baseMinus", "CS−", estimateValue(), labels.minus)
                ]
            },
            disclosure: { id: "initial", title: "Initial expectation before the first experience", titleKey: labels.baselineTitle }
        }
    ],
    // the late view under the main figure on the projector
    projectorCompanion: "late",
    levelCounts: {
        title: "Estimates per section (class totals)",
        titleKey: labels.countsTitle,
        descriptionKey: `${PRESENTER_PREFIX}.levelCountsDescriptions.classical_expectancy`,
        columns: [
            { id: "initial", label: "Initial", labelKey: labels.countsInitial },
            ...SECTIONS.map((section) => ({ id: `s${section}`, label: String(section), labelKey: SECTION_LABELS[section - 1] }))
        ],
        rows: [
            { id: "validPlus", label: "Valid CS+", labelKey: labels.countsValidPlus, getValues: (summary) => sectionCount(summary, (counts) => counts.validPlus) },
            { id: "validMinus", label: "Valid CS−", labelKey: labels.countsValidMinus, getValues: (summary) => sectionCount(summary, (counts) => counts.validMinus) },
            { id: "missingPlus", label: "Missing CS+", labelKey: labels.countsMissingPlus, getValues: (summary) => sectionCount(summary, (counts) => counts.missingPlus) },
            { id: "missingMinus", label: "Missing CS−", labelKey: labels.countsMissingMinus, getValues: (summary) => sectionCount(summary, (counts) => counts.missingMinus) }
        ]
    },
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the first participation counts
        { id: "repeat", label: "repeated on the same device", labelKey: labels.reasonRepeat, matches: (summary) => summary.repeat === true },
        { id: "aborted", label: "ended early", labelKey: labels.reasonAborted, matches: (summary) => summary.aborted === true },
        { id: "interrupted", label: "interrupted", labelKey: labels.reasonInterrupted, matches: (summary) => summary.interrupted === true },
        // the rest: complete runs without the late comparison
        { id: "tooFew", label: "trials 17–32 with too few estimates", labelKey: labels.reasonTooFew, matches: (summary) => summary.aborted !== true && summary.interrupted !== true && summary.repeat !== true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: labels.methodsTitle,
        descriptionKey: `${PRESENTER_PREFIX}.methodsDescriptions.classical_expectancy`,
        rows: [
            { id: "latePersons", label: "Persons in the late view and the headline (complete, at least 6 valid estimates per shape in trials 17–32)", labelKey: labels.latePersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(ceLateQualifies).length }) },
            { id: "curvePersons", label: "Persons in the curve (complete, at least 3 valid estimates per shape in every section)", labelKey: labels.curvePersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(ceCurveQualifies).length }) },
            { id: "initialPersons", label: "Persons in the initial view (complete, both initial estimates)", labelKey: labels.baselinePersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(ceBaselineQualifies).length }) },
            { id: "complete", label: "Complete runs (all 48 trials shown)", labelKey: labels.completeRuns, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.complete === true).length }) },
            { id: "ended", label: "Runs ended with End task", labelKey: labels.endedRuns, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.aborted === true).length }) },
            { id: "interrupted", label: "Interrupted runs (in no figure)", labelKey: labels.interruptedRuns, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.interrupted === true).length }) },
            { id: "hidden", label: "… page in the background", labelKey: labels.interruptedHidden, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.interrupted === true && summary.interruptReason === "hidden").length }) },
            { id: "blur", label: "… another window in front", labelKey: labels.interruptedBlur, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.interrupted === true && summary.interruptReason === "blur").length }) },
            { id: "window", label: "… window size, zoom or pinch zoom changed", labelKey: labels.interruptedWindow, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.interrupted === true && (summary.interruptReason === "width" || summary.interruptReason === "zoom" || summary.interruptReason === "pinch")).length }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: labels.repeatRuns, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true).length }) },
            { id: "missingMain", label: "Missing estimates in the 48 trials (no choice within 3 s; runs in the class results)", labelKey: labels.missingMain, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, "missingPlus") + sumOf(runs.counted, "missingMinus") }) },
            { id: "missingInitial", label: "Missing initial estimates (runs in the class results)", labelKey: labels.missingInitial, value: countValue(), compute: (runs) => ({ amount: runs.counted.reduce((sum, summary) => sum + (isFiniteNumber(summary.basePlus) ? 0 : 1) + (isFiniteNumber(summary.baseMinus) ? 0 : 1), 0) }) },
            { id: "timing", label: "Trials with a timing fault (cue to outcome or the whole trial off by more than 50 ms; never an exclusion)", labelKey: labels.timingFaults, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "timingFaults") }) },
            { id: "early", label: "Presses before the scale was ready (ignored)", labelKey: labels.earlyTotal, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "earlyPresses") }) },
            { id: "later", label: "Choices after the first one in a trial (ignored)", labelKey: labels.laterTotal, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "laterPresses") }) },
            { id: "dialog", label: "Runs with a pause by the End task dialog during the 48 trials", labelKey: labels.dialogRuns, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => typeof summary.dialogGaps === "string" && summary.dialogGaps !== "").length }) },
            { id: "circlePlus", label: "Persons with the circle as CS+ (in the late view)", labelKey: labels.circlePlus, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => ceLateQualifies(summary) && summary.csPlusShape === "circle").length }) },
            { id: "trianglePlus", label: "Persons with the triangle as CS+ (in the late view)", labelKey: labels.trianglePlus, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => ceLateQualifies(summary) && summary.csPlusShape === "triangle").length }) },
            ...materialLanguageMethodRows("classical_expectancy", {
                de: { id: "runsDe", label: `Runs with the German interface (${CE_MATERIAL_VERSIONS.de})`, labelKey: labels.runsDe, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => runInterfaceLanguage(summary) === "de").length }) },
                en: { id: "runsEn", label: `Runs with the English interface (${CE_MATERIAL_VERSIONS.en})`, labelKey: labels.runsEn, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => runInterfaceLanguage(summary) === "en").length }) },
                other: otherInterfaceLanguageRow({ id: "runsOther", label: "Runs with another interface language", labelKey: labels.runsOther }, firstRuns)
            }),
            { id: "duration", label: "Duration of the complete runs from the first trial, median (minutes)", labelKey: labels.durationMedian, value: numberValue({ decimals: 1 }), compute: (runs) => {
                const minutes = firstRuns(runs).filter((summary) => summary.complete === true && isFiniteNumber(summary.durationSec)).map((summary) => (summary.durationSec as number) / 60)
                return { amount: median(minutes), count: minutes.length }
            } },
            { id: "rt", label: "Time to the first choice, median of the persons' medians (ms)", labelKey: labels.rtMedian, value: msValue(), compute: (runs) => {
                const values = runs.counted.filter((summary) => summary.complete === true && isFiniteNumber(summary.medianRatingMs)).map((summary) => summary.medianRatingMs as number)
                return { amount: median(values), count: values.length }
            } }
        ]
    }
}
