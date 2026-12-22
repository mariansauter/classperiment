// The instructor presenter of Discrimination and generalization: judging
// similar circles (discrimination_generalization, v0.18.12). The main
// figure "Generalization gradient: learning criterion reached": the seven
// canonical distances 0 to 6 on the fixed 0-100 % axis, each the
// equal-weighted mean of the personal distance means of the persons who
// reached the learning criterion and have a complete test curve, with its
// t-interval; the trained endpoints 0 and 6 drawn as open squares with their
// legend entry (Lane P), one faint line per person (dashboard, projector and
// device columns; never published). The headline is the mean of the
// personal transfer contrasts (near new sizes 1, 2 minus far new sizes 4, 5,
// in points) of the same persons. A sentence names both physical
// directions with their n. The persons who did not reach the criterion or
// whose status cannot be determined get their own descriptive curve
// ("Learning criterion not reached or not determinable", own n, kept with
// its empty text while such persons exist), on the projector as the
// companion under the main figure: unsuccessful learning is never hidden.
// The learning statistics stay visible in every empty state: the share of
// reached criteria among all completed learning phases (a sentence and a
// Wilson card), the late means after both trained circles and the table
// "Learning status" (reached / not reached / not determinable by completed
// learning phases, complete test curves, test ended). Behind a disclosure
// on the dashboard: the learners' curves by physical diameter per circle
// with the star, and the learning course after both circles per section of
// 8. The counts line with its reasons and a methods block on the
// dashboard. Not ranked: a gradient has no better direction.
import type { PresenterAnnotation, PresenterItemDefinition, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import { DG_MATERIAL_VERSIONS, DG_THRESHOLDS } from "./taskMetadata"
import {
    dgCompletedLearning,
    dgDirectionCounts,
    dgDistanceValue,
    dgLearnerCurve,
    dgNonLearner,
    dgNonLearnerCurve,
    dgPhysicalValue,
    dgSectionMeans
} from "./discriminationGeneralizationLogic"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

const labels = {
    distanceAxis: `${LABEL_PREFIX}.dgDistanceAxis`,
    mainTitle: `${LABEL_PREFIX}.dgMainTitle`,
    trainedLegend: `${LABEL_PREFIX}.dgTrainedLegend`,
    nonLearnersTitle: `${LABEL_PREFIX}.dgNonLearnersTitle`,
    moreTitle: `${LABEL_PREFIX}.dgMoreTitle`,
    byDiameterTitle: `${LABEL_PREFIX}.dgByDiameterTitle`,
    smallCsPlus: `${LABEL_PREFIX}.dgSmallCsPlus`,
    largeCsPlus: `${LABEL_PREFIX}.dgLargeCsPlus`,
    trainedSizesLegend: `${LABEL_PREFIX}.dgTrainedSizesLegend`,
    courseTitle: `${LABEL_PREFIX}.dgCourseTitle`,
    courseWithStar: `${LABEL_PREFIX}.dgCourseWithStar`,
    courseWithoutStar: `${LABEL_PREFIX}.dgCourseWithoutStar`,
    section1: `${LABEL_PREFIX}.dgSection1`,
    section2: `${LABEL_PREFIX}.dgSection2`,
    section3: `${LABEL_PREFIX}.dgSection3`,
    section4: `${LABEL_PREFIX}.dgSection4`,
    criterionShare: `${LABEL_PREFIX}.dgCriterionShare`,
    lateWithStar: `${LABEL_PREFIX}.dgLateWithStar`,
    lateWithoutStar: `${LABEL_PREFIX}.dgLateWithoutStar`,
    nearMean: `${LABEL_PREFIX}.dgNearMean`,
    farMean: `${LABEL_PREFIX}.dgFarMean`,
    statusTitle: `${LABEL_PREFIX}.dgStatusTitle`,
    statusReached: `${LABEL_PREFIX}.dgStatusReached`,
    statusNotReached: `${LABEL_PREFIX}.dgStatusNotReached`,
    statusUndeterminable: `${LABEL_PREFIX}.dgStatusUndeterminable`,
    rowCompleted: `${LABEL_PREFIX}.dgRowCompleted`,
    rowCurve: `${LABEL_PREFIX}.dgRowCurve`,
    rowNoCurve: `${LABEL_PREFIX}.dgRowNoCurve`,
    reasonRepeat: `${LABEL_PREFIX}.dgReasonRepeat`,
    reasonLearning: `${LABEL_PREFIX}.dgReasonLearning`,
    reasonTest: `${LABEL_PREFIX}.dgReasonTest`,
    reasonCurveIncomplete: `${LABEL_PREFIX}.dgReasonCurveIncomplete`,
    reasonNonLearner: `${LABEL_PREFIX}.dgReasonNonLearner`,
    methodsTitle: `${LABEL_PREFIX}.dgMethodsTitle`,
    mainPersons: `${LABEL_PREFIX}.dgMainPersons`,
    nonLearnerPersons: `${LABEL_PREFIX}.dgNonLearnerPersons`,
    completedRuns: `${LABEL_PREFIX}.dgCompletedRuns`,
    reachedRuns: `${LABEL_PREFIX}.dgReachedRuns`,
    notReachedRuns: `${LABEL_PREFIX}.dgNotReachedRuns`,
    undeterminableRuns: `${LABEL_PREFIX}.dgUndeterminableRuns`,
    smallRuns: `${LABEL_PREFIX}.dgSmallRuns`,
    largeRuns: `${LABEL_PREFIX}.dgLargeRuns`,
    germanRuns: `${LABEL_PREFIX}.dgGermanRuns`,
    englishRuns: `${LABEL_PREFIX}.dgEnglishRuns`,
    otherRuns: `${LABEL_PREFIX}.dgOtherRuns`,
    missingTraining: `${LABEL_PREFIX}.dgMissingTraining`,
    missingTest: `${LABEL_PREFIX}.dgMissingTest`,
    laterPresses: `${LABEL_PREFIX}.dgLaterPresses`,
    earlyPresses: `${LABEL_PREFIX}.dgEarlyPresses`,
    skippedRuns: `${LABEL_PREFIX}.dgSkippedRuns`,
    endedTraining: `${LABEL_PREFIX}.dgEndedTraining`,
    endedTest: `${LABEL_PREFIX}.dgEndedTest`,
    interruptedTraining: `${LABEL_PREFIX}.dgInterruptedTraining`,
    interruptedTest: `${LABEL_PREFIX}.dgInterruptedTest`,
    interruptedHidden: `${LABEL_PREFIX}.dgInterruptedHidden`,
    interruptedBlur: `${LABEL_PREFIX}.dgInterruptedBlur`,
    interruptedWindow: `${LABEL_PREFIX}.dgInterruptedWindow`,
    repeatRuns: `${LABEL_PREFIX}.dgRepeatRuns`,
    reloadRuns: `${LABEL_PREFIX}.dgReloadRuns`,
    rtMedian: `${LABEL_PREFIX}.dgRtMedian`,
    durationMedian: `${LABEL_PREFIX}.dgDurationMedian`,
    timingMax: `${LABEL_PREFIX}.dgTimingMax`
}

// a difference of two percentages, -100 to +100 points
const pointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })

// the seven distances (their labels are the digits in both languages), the
// trained endpoints with their own marker
const DISTANCES = [0, 1, 2, 3, 4, 5, 6]
function distanceSeries(prefix: string): PresenterItemDefinition[] {
    return DISTANCES.map((distance) => {
        const item = field(`${prefix}${distance}`, `d${distance}`, String(distance), percentValue({ decimals: 1 }), undefined, { getValue: (summary) => dgDistanceValue(summary, distance) })
        return distance === 0 || distance === 6 ? { ...item, marker: "trained" as const } : item
    })
}

const TRAINED_LEGEND = { label: "Trained circles (0 = with the star, 6 = without)", labelKey: labels.trainedLegend }
const DISTANCE_AXIS = { label: "Distance from the trained circle with the star (0–6)", labelKey: labels.distanceAxis }

// the physical sizes for the figure by diameter (the same in both languages)
const PX_TEXT = ["40 px", "55 px", "70 px", "85 px", "100 px", "115 px", "130 px"]
function diameterSeries(prefix: "s" | "l", csPlusSize: "small" | "large"): PresenterItemDefinition[] {
    return PX_TEXT.map((text, physical) => {
        const item = field(`${prefix}${physical}`, `d${physical}`, text, percentValue({ decimals: 1 }), undefined, {
            getValue: (summary) => (summary.csPlusSize === csPlusSize ? dgPhysicalValue(summary, physical) : null)
        })
        return physical === 0 || physical === 6 ? { ...item, marker: "trained" as const } : item
    })
}

const SECTION_LABELS = [labels.section1, labels.section2, labels.section3, labels.section4]
const SECTION_TEXT = ["Trials 1–8", "9–16", "17–24", "25–32"]
function courseSeries(kind: "plus" | "minus"): PresenterItemDefinition[] {
    return SECTION_LABELS.map((labelKey, section) => field(`${kind === "plus" ? "p" : "m"}${section + 1}`, kind, SECTION_TEXT[section], percentValue({ decimals: 1 }), labelKey, {
        getValue: (summary) => dgSectionMeans(summary)[kind][section] ?? null
    }))
}

const MORE = { id: "more", title: "By circle size and over the learning phase", titleKey: labels.moreTitle }

// every run of the session: those in the class results and those the quality rule left out
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run but the repeats (counted on their own line)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const sumOf = (rows: ReadonlyArray<Record<string, unknown>>, key: string) => rows.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)
const median = (values: number[]): number | null => (values.length > 0 ? computeMedianOf(values) : null)
const statusOf = (summary: Record<string, unknown>) => (dgCompletedLearning(summary) ? summary.criterionStatus : null)
const one = (condition: boolean) => (condition ? 1 : 0)
const isWindowChange = (summary: Record<string, unknown>) => summary.interruptReason === "width" || summary.interruptReason === "zoom" || summary.interruptReason === "pinch" || summary.interruptReason === "orientation" || summary.interruptReason === "stage"

// the task's sentences: the two physical directions of 0 → 6 with their n
// (the main curve's persons), and the share of reached criteria among the
// completed learning phases with the number whose status cannot be
// determined (one line, so the projector's header stays short)
export function discriminationGeneralizationAnnotations(summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const annotations: PresenterAnnotation[] = []
    const direction = dgDirectionCounts(summaries)
    if (direction.small + direction.large > 0) {
        annotations.push({ id: "direction", key: `${PRESENTER_PREFIX}.annotations.discrimination_generalization_direction`, params: { small: direction.small, large: direction.large }, tone: "note" })
    }
    const completed = summaries.filter(dgCompletedLearning)
    if (completed.length > 0) {
        const reached = completed.filter((summary) => summary.criterionStatus === "reached").length
        const undeterminable = completed.filter((summary) => summary.criterionStatus === "undeterminable").length
        annotations.push({ id: "criterion", key: `${PRESENTER_PREFIX}.annotations.discrimination_generalization_criterion`, params: { reached, completed: completed.length, undeterminable }, tone: "note" })
    }
    return annotations
}

export const discriminationGeneralizationPresenter: PresenterTaskDefinition = {
    heroValue: pointsValue(),
    qualifies: dgLearnerCurve,
    plot: {
        connection: "ordered",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.dgExpectation" }),
        series: distanceSeries("d"),
        // every person's seven means as a faint connected line
        individualLines: true,
        xAxisLabel: DISTANCE_AXIS,
        title: { label: "Generalization gradient: learning criterion reached", labelKey: labels.mainTitle },
        // the trained endpoints as their own symbol (Lane P)
        markerLegend: TRAINED_LEGEND
    },
    cards: [
        // the share among every completed learning phase (Wilson)
        field("criterionShare", "criterionStatus", "Learning criterion reached (share of the completed learning phases)", percentValue({ decimals: 1 }), labels.criterionShare, {
            proportion: true,
            everyone: true,
            getValue: (summary) => (dgCompletedLearning(summary) ? (summary.criterionStatus === "reached" ? 100 : 0) : null)
        }),
        field("lateWithStar", "lateCsPlusMean", "Last 8 learning trials: expectation after the circle with the star (completed learning phases)", percentValue({ decimals: 1 }), labels.lateWithStar, {
            everyone: true,
            getValue: (summary) => (dgCompletedLearning(summary) && isFiniteNumber(summary.lateCsPlusMean) ? summary.lateCsPlusMean : null)
        }),
        field("lateWithoutStar", "lateCsMinusMean", "Last 8 learning trials: expectation after the circle without the star (completed learning phases)", percentValue({ decimals: 1 }), labels.lateWithoutStar, {
            everyone: true,
            getValue: (summary) => (dgCompletedLearning(summary) && isFiniteNumber(summary.lateCsMinusMean) ? summary.lateCsMinusMean : null)
        }),
        field("near", "nearMean", "New sizes near the circle with the star (distances 1, 2)", percentValue({ decimals: 1 }), labels.nearMean),
        field("far", "farMean", "New sizes far from it (distances 4, 5)", percentValue({ decimals: 1 }), labels.farMean)
    ],
    // no complete curve at all, or curves but no learner among them
    emptyKeyFor: (summaries) => (summaries.some((summary) => summary.curveComplete === true && summary.qualityExclude !== true)
        ? `${PRESENTER_PREFIX}.emptyStates.discrimination_generalization_noLearner`
        : `${PRESENTER_PREFIX}.emptyStates.discrimination_generalization_noCurve`),
    allExcludedKey: `${PRESENTER_PREFIX}.emptyStates.discrimination_generalization_allExcluded`,
    smallGroupNote: true,
    smallGroupLimit: DG_THRESHOLDS.SMALL_GROUP_LIMIT,
    singleObservationNote: true,
    smallGroupKey: `${PRESENTER_PREFIX}.smallGroupNotes.discrimination_generalization`,
    annotate: ({ summaries }) => discriminationGeneralizationAnnotations(summaries),
    supplementary: [
        {
            id: "nonLearners",
            title: "Learning criterion not reached or not determinable",
            titleKey: labels.nonLearnersTitle,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.discrimination_generalization_nonLearners`,
            qualifies: dgNonLearnerCurve,
            plot: {
                connection: "ordered",
                domain: "percent",
                value: percentValue({ decimals: 0, axisLabelKey: "axes.dgExpectation" }),
                series: distanceSeries("n"),
                individualLines: true,
                xAxisLabel: DISTANCE_AXIS,
                markerLegend: TRAINED_LEGEND
            },
            // kept with its text while such persons exist without a complete curve
            emptyKey: `${PRESENTER_PREFIX}.emptyStates.discrimination_generalization_noCurve`,
            keepEmpty: (summaries) => summaries.some(dgNonLearner)
        },
        {
            id: "byDiameter",
            title: "Learning criterion reached: by circle size",
            titleKey: labels.byDiameterTitle,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.discrimination_generalization_byDiameter`,
            qualifies: dgLearnerCurve,
            plot: {
                connection: "ordered",
                domain: "percent",
                value: percentValue({ decimals: 0, axisLabelKey: "axes.dgExpectation" }),
                series: [...diameterSeries("s", "small"), ...diameterSeries("l", "large")],
                groups: [
                    { id: "small", label: "Small circle with the star (40 px)", labelKey: labels.smallCsPlus, seriesIds: ["s0", "s1", "s2", "s3", "s4", "s5", "s6"] },
                    // the second line draws triangles, so the trained sizes' open squares stay their own
                    { id: "large", label: "Large circle with the star (130 px)", labelKey: labels.largeCsPlus, seriesIds: ["l0", "l1", "l2", "l3", "l4", "l5", "l6"], marker: { shape: "triangle" } }
                ],
                overlay: true,
                categories: PX_TEXT.map((label) => ({ label })),
                markerLegend: { label: "Trained sizes (40 and 130 px)", labelKey: labels.trainedSizesLegend }
            },
            disclosure: MORE
        },
        {
            id: "course",
            title: "The learning phase per section of 8",
            titleKey: labels.courseTitle,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.discrimination_generalization_course`,
            qualifies: dgCompletedLearning,
            plot: {
                connection: "ordered",
                domain: "percent",
                value: percentValue({ decimals: 0, axisLabelKey: "axes.dgExpectation" }),
                series: [...courseSeries("plus"), ...courseSeries("minus")],
                groups: [
                    { id: "plus", label: "After the circle with the star", labelKey: labels.courseWithStar, seriesIds: ["p1", "p2", "p3", "p4"] },
                    { id: "minus", label: "After the circle without the star", labelKey: labels.courseWithoutStar, seriesIds: ["m1", "m2", "m3", "m4"] }
                ],
                overlay: true
            },
            disclosure: MORE
        }
    ],
    // the separate curve under the main figure on the projector
    projectorCompanion: "nonLearners",
    levelCounts: {
        title: "Learning status",
        titleKey: labels.statusTitle,
        descriptionKey: `${PRESENTER_PREFIX}.levelCountsDescriptions.discrimination_generalization`,
        columns: [
            { id: "reached", label: "Reached", labelKey: labels.statusReached },
            { id: "notReached", label: "Not reached", labelKey: labels.statusNotReached },
            { id: "undeterminable", label: "Not determinable", labelKey: labels.statusUndeterminable }
        ],
        // three rows: on the projector the table is turned, so its rows
        // become its columns (at most four with the status column)
        rows: [
            { id: "completed", label: "Completed learning phases", labelKey: labels.rowCompleted, getValues: (summary) => { const status = statusOf(summary); return [one(status === "reached"), one(status === "notReached"), one(status === "undeterminable")] } },
            { id: "curve", label: "with a complete test curve", labelKey: labels.rowCurve, getValues: (summary) => { const status = summary.curveComplete === true ? statusOf(summary) : null; return [one(status === "reached"), one(status === "notReached"), one(status === "undeterminable")] } },
            // the test ended, interrupted or skipped, or too few ratings at a size
            { id: "noCurve", label: "without a complete test curve", labelKey: labels.rowNoCurve, getValues: (summary) => { const status = summary.curveComplete !== true ? statusOf(summary) : null; return [one(status === "reached"), one(status === "notReached"), one(status === "undeterminable")] } }
        ],
        // the learning statistics stay on the projector in the empty states too
        projectorWhenEmpty: true
    },
    mainResultCounts: true,
    notInMainReasons: [
        // a later start of the same device (repeatMarker.ts) or after a reload: kept apart
        // five short reasons (the projector's header line); the methods block
        // counts skips, ends and interruptions by phase and cause
        { id: "repeat", label: "repeated on the same device", labelKey: labels.reasonRepeat, matches: (summary) => summary.repeat === true },
        { id: "learning", label: "learning phase skipped, ended or interrupted", labelKey: labels.reasonLearning, matches: (summary) => summary.trainingComplete !== true },
        { id: "test", label: "test ended or interrupted (learning status counted)", labelKey: labels.reasonTest, matches: (summary) => summary.testComplete !== true },
        { id: "curveIncomplete", label: "fewer than 3 ratings at a size", labelKey: labels.reasonCurveIncomplete, matches: (summary) => summary.curveComplete !== true },
        { id: "nonLearner", label: "criterion not reached or not determinable (separate curve)", labelKey: labels.reasonNonLearner, matches: (summary) => summary.criterionStatus === "notReached" || summary.criterionStatus === "undeterminable" }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: labels.methodsTitle,
        descriptionKey: `${PRESENTER_PREFIX}.methodsDescriptions.discrimination_generalization`,
        rows: [
            { id: "mainPersons", label: "Persons in the main curve (criterion reached, complete test curve)", labelKey: labels.mainPersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(dgLearnerCurve).length }) },
            { id: "nonLearnerPersons", label: "Persons in the separate curve (criterion not reached or not determinable, complete test curve)", labelKey: labels.nonLearnerPersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(dgNonLearnerCurve).length }) },
            { id: "completed", label: "Completed learning phases (all 32 learning trials, no repeat)", labelKey: labels.completedRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(dgCompletedLearning).length }) },
            { id: "reached", label: "… learning criterion reached", labelKey: labels.reachedRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => statusOf(summary) === "reached").length }) },
            { id: "notReached", label: "… learning criterion not reached", labelKey: labels.notReachedRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => statusOf(summary) === "notReached").length }) },
            { id: "undeterminable", label: "… learning status not determinable (fewer than 3 ratings after a trained circle)", labelKey: labels.undeterminableRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => statusOf(summary) === "undeterminable").length }) },
            { id: "small", label: "… with the small circle (40 px) as the circle with the star", labelKey: labels.smallRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => dgCompletedLearning(summary) && summary.csPlusSize === "small").length }) },
            { id: "large", label: "… with the large circle (130 px) as the circle with the star", labelKey: labels.largeRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => dgCompletedLearning(summary) && summary.csPlusSize === "large").length }) },
            ...materialLanguageMethodRows("discrimination_generalization", {
                de: { id: "german", label: `… with the German interface (${DG_MATERIAL_VERSIONS.de})`, labelKey: labels.germanRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => dgCompletedLearning(summary) && runInterfaceLanguage(summary) === "de").length }) },
                en: { id: "english", label: `… with the English interface (${DG_MATERIAL_VERSIONS.en})`, labelKey: labels.englishRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => dgCompletedLearning(summary) && runInterfaceLanguage(summary) === "en").length }) },
                other: otherInterfaceLanguageRow({ id: "other", label: "… with another interface language", labelKey: labels.otherRuns }, (runs) => runs.counted.filter(dgCompletedLearning))
            }),
            { id: "missingTraining", label: "Learning trials without a choice within the 3\u00a0s (completed learning phases)", labelKey: labels.missingTraining, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted.filter(dgCompletedLearning), "missingTraining") }) },
            { id: "missingTest", label: "Test questions without a choice within the 4\u00a0s (complete tests)", labelKey: labels.missingTest, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted.filter((summary) => summary.testComplete === true), "missingTest") }) },
            { id: "laterPresses", label: "Further presses after the first choice in the learning phase (ignored)", labelKey: labels.laterPresses, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, "laterPresses") }) },
            { id: "earlyPresses", label: "Presses before the scale or within 150\u00a0ms of it (ignored)", labelKey: labels.earlyPresses, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, "earlyPresses") }) },
            { id: "skipped", label: "Runs skipped before the learning phase", labelKey: labels.skippedRuns, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.skipped === true).length }) },
            { id: "endedTraining", label: "Runs ended during the learning phase (in no figure)", labelKey: labels.endedTraining, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.aborted === true && summary.trainingComplete !== true).length }) },
            { id: "endedTest", label: "Runs ended or skipped after the learning phase (in the learning statistics only)", labelKey: labels.endedTest, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.aborted === true && summary.trainingComplete === true).length }) },
            { id: "interruptedTraining", label: "Runs interrupted in the learning phase (in no figure)", labelKey: labels.interruptedTraining, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.interrupted === true && summary.interruptPhase === "training").length }) },
            { id: "interruptedTest", label: "Runs interrupted in the test (in the learning statistics only)", labelKey: labels.interruptedTest, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.interrupted === true && summary.interruptPhase === "test").length }) },
            { id: "hidden", label: "… page in the background", labelKey: labels.interruptedHidden, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.interrupted === true && summary.interruptReason === "hidden").length }) },
            { id: "blur", label: "… another window in front", labelKey: labels.interruptedBlur, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.interrupted === true && summary.interruptReason === "blur").length }) },
            { id: "window", label: "… window size, zoom, pinch zoom, orientation or stimulus box changed", labelKey: labels.interruptedWindow, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.interrupted === true && isWindowChange(summary)).length }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: labels.repeatRuns, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true).length }) },
            { id: "reloads", label: "… of them restarts after a reload", labelKey: labels.reloadRuns, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true && summary.reloadRestart === true).length }) },
            { id: "rt", label: "Answer time in the test, median of the persons' medians (ms)", labelKey: labels.rtMedian, value: msValue({ grouping: true }), compute: (runs) => {
                const values = runs.counted.filter((summary) => summary.testComplete === true && isFiniteNumber(summary.medianTestRtMs)).map((summary) => summary.medianTestRtMs as number)
                return { amount: median(values), count: values.length }
            } },
            { id: "duration", label: "Duration from the first learning trial to the end, median (min)", labelKey: labels.durationMedian, value: numberValue({ decimals: 1 }), compute: (runs) => {
                const minutes = firstRuns(runs).filter((summary) => summary.testComplete === true && isFiniteNumber(summary.durationSec)).map((summary) => (summary.durationSec as number) / 60)
                return { amount: median(minutes), count: minutes.length }
            } },
            { id: "timing", label: "Largest deviation of a timed phase from its plan (ms; recorded, never an exclusion)", labelKey: labels.timingMax, value: msValue({ decimals: 0, grouping: true }), compute: (runs) => {
                const values = runs.counted.filter((summary) => isFiniteNumber(summary.maxTimingDevMs)).map((summary) => summary.maxTimingDevMs as number)
                return { amount: values.length > 0 ? Math.max(...values) : null, count: values.length }
            } }
        ]
    }
}
