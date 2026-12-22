// The class view of line bisection (v0.17.6, "Mark the Middle"): the
// headline is the class mean of the personal signed deviations (% of the
// line length, left negative) with its t-interval, from the persons whose
// six combinations of length and midpoint all have at least 3 of 4 valid
// markings with both Ready sides among them; the main figure is every such
// person's value as a dot on a horizontal strip around a bold zero line,
// with the class mean and the axis "left <- deviation in % of the whole
// line length -> right" (the strip is never narrower than +-5 %, wider when
// values lie beyond it). The plot shows the signed deviation by line length
// (120, 180, 240 px: both midpoints and both Ready sides weighted equally)
// with the zero line; a second figure the absolute inaccuracy by length,
// over the same persons. Under the figure the class totals per length
// (valid markings, no marking, technical failures). The task's sentences:
// one person = a provisional observation, two to nine = the small-group
// line, the direction of the class mean from two persons, and a note when
// every personal value lies within +-5 % and the strip as drawn (widened
// by the class mean's interval at a small n) within +-10 % (a strongly
// magnified axis). The methods block (dashboard only) counts the
// markings and persons used, the omissions, the technical failures by
// cause, the presses outside the band, the half-pixel corrections and the
// inputs, and shows the Ready sides as context without a test. 1.1: it
// names the marking of the runs (the adjustable marker or the first press)
// and, for the adjustable marker, the share of adjusted markings, the mean
// distance from the first press to the confirmed marker and the markings
// the 20 s limit confirmed (never a tile). Never ranked
// (TaskDefinition.notRanked).
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue } from "./presenterKit"
import { directionOf, heroValuesOf, lbQualifies, lengthCounts, magnifiedStrip } from "./lineBisectionLogic"
import { LB_GEOMETRY, LB_THRESHOLDS } from "./taskMetadata"

const PRESENTER = "pages.instructorSession.results.presenter"
const UNIT_KEY = `${PRESENTER}.units.lineLengthPercent`
const ANNOTATION_PREFIX = `${PRESENTER}.annotations`

// a signed deviation in % of the line length: -50 (the left end) to +50 (the right end);
// a value that rounds to zero carries no sign ("0.00", not "-0.00")
const signedValue = (decimals = 1) => numberValue({
    signed: true,
    unsignedZero: true,
    decimals,
    unitLabel: "% of line length",
    unitLabelKey: UNIT_KEY,
    bounds: { min: -LB_THRESHOLDS.BOUND_PERCENT, max: LB_THRESHOLDS.BOUND_PERCENT }
})
// the headline's number: the same value with a bare "%", because its label
// right above it ("Signed deviation from the true middle (% of line
// length)") names the reference on the dashboard, the projector and in
// every device column; with the long unit the number broke onto two lines
// in the projector's device columns and left the length figure no height.
// A class mean that rounds to zero reads "0.0 %", never "-0.0 %" beside
// the sentence "Class mean at zero (to one decimal)"
const heroSignedValue = () => numberValue({
    signed: true,
    unsignedZero: true,
    decimals: 1,
    unitLabel: "%",
    bounds: { min: -LB_THRESHOLDS.BOUND_PERCENT, max: LB_THRESHOLDS.BOUND_PERCENT }
})
// its amount, without a direction: 0 to 50
const absoluteValue = (decimals = 1) => numberValue({ decimals, unitLabel: "% of line length", unitLabelKey: UNIT_KEY, max: LB_THRESHOLDS.BOUND_PERCENT })
// the value axis of the two length figures: whole-number ticks that are
// multiples of a nice step, so one tick always sits on the "Middle = 0 %"
// line (the "count" axis of buildPresenterPlotAxis; the points keep the
// series' own value spec and decimals)
const axisValue = (axisLabelKey: string, signed: boolean) => countValue({
    decimals: 0,
    unitLabel: "% of line length",
    unitLabelKey: UNIT_KEY,
    axisLabelKey,
    ...(signed ? { signed: true, bounds: { min: -LB_THRESHOLDS.BOUND_PERCENT, max: LB_THRESHOLDS.BOUND_PERCENT } } : { max: LB_THRESHOLDS.BOUND_PERCENT })
})

const labels = {
    dots: `${LABEL_PREFIX}.lbDots`,
    middle: `${LABEL_PREFIX}.lbMiddle`,
    axis: `${LABEL_PREFIX}.lbAxis`,
    left: `${LABEL_PREFIX}.lbLeft`,
    right: `${LABEL_PREFIX}.lbRight`,
    lengthAxis: `${LABEL_PREFIX}.lbLengthAxis`,
    length120: `${LABEL_PREFIX}.lbLength120`,
    length180: `${LABEL_PREFIX}.lbLength180`,
    length240: `${LABEL_PREFIX}.lbLength240`,
    absTitle: `${LABEL_PREFIX}.lbAbsTitle`,
    absCard: `${LABEL_PREFIX}.lbAbsCard`,
    validCard: `${LABEL_PREFIX}.lbValidCard`,
    countsTitle: `${LABEL_PREFIX}.lbCountsTitle`,
    countsValid: `${LABEL_PREFIX}.lbCountsValid`,
    countsOmission: `${LABEL_PREFIX}.lbCountsOmission`,
    countsTechnical: `${LABEL_PREFIX}.lbCountsTechnical`,
    reasonSkipped: `${LABEL_PREFIX}.lbReasonSkipped`,
    reasonEnded: `${LABEL_PREFIX}.lbReasonEnded`,
    reasonTooFew: `${LABEL_PREFIX}.lbReasonTooFew`,
    methodsTitle: `${LABEL_PREFIX}.lbMethodsTitle`,
    markingsUsed: `${LABEL_PREFIX}.lbMarkingsUsed`,
    personsUsed: `${LABEL_PREFIX}.lbPersonsUsed`,
    omissions: `${LABEL_PREFIX}.lbOmissions`,
    techHidden: `${LABEL_PREFIX}.lbTechHidden`,
    techGeometry: `${LABEL_PREFIX}.lbTechGeometry`,
    techZoom: `${LABEL_PREFIX}.lbTechZoom`,
    outside: `${LABEL_PREFIX}.lbOutside`,
    early: `${LABEL_PREFIX}.lbEarly`,
    corrected: `${LABEL_PREFIX}.lbCorrected`,
    readyKeyboard: `${LABEL_PREFIX}.lbReadyKeyboard`,
    inputMouse: `${LABEL_PREFIX}.lbInputMouse`,
    inputTouch: `${LABEL_PREFIX}.lbInputTouch`,
    inputPen: `${LABEL_PREFIX}.lbInputPen`,
    inputMixed: `${LABEL_PREFIX}.lbInputMixed`,
    sideLeft: `${LABEL_PREFIX}.lbSideLeft`,
    sideRight: `${LABEL_PREFIX}.lbSideRight`,
    rt: `${LABEL_PREFIX}.lbRt`,
    markingAdjust: `${LABEL_PREFIX}.lbMarkingAdjust`,
    markingFirst: `${LABEL_PREFIX}.lbMarkingFirst`,
    adjustedShare: `${LABEL_PREFIX}.lbAdjustedShare`,
    adjustMean: `${LABEL_PREFIX}.lbAdjustMean`,
    adjustLimit: `${LABEL_PREFIX}.lbAdjustLimit`
}

// every label key of this presenter (the unit test checks both catalogs)
export const LINE_BISECTION_LABEL_KEYS: readonly string[] = Object.values(labels)

const LENGTH_LABELS: Record<number, { label: string; key: string }> = {
    120: { label: "120 px", key: labels.length120 },
    180: { label: "180 px", key: labels.length180 },
    240: { label: "240 px", key: labels.length240 }
}

const ZERO_REFERENCE = { id: "middle", value: 0, label: "Middle = 0 %", labelKey: labels.middle }

// the runs of the session the methods block counts: those in the class
// result and those the platform's quality rule left out
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
const sumOf = (summaries: ReadonlyArray<Record<string, unknown>>, key: string) => summaries.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)
function meanOver(summaries: ReadonlyArray<Record<string, unknown>>, key: string): { amount: number | null; count: number } {
    const values = summaries.map((summary) => getNumericValue(summary, key)).filter((value): value is number => value !== null)
    return { amount: values.length > 0 ? Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2)) : null, count: values.length }
}

// The task's sentences for one snapshot (the class or a device group): a
// single evaluable person is a provisional observation, two to nine get the
// specification's small-group line, from two the class mean's direction is
// named (left of zero is "a leftward deviation in this round"), and with
// every personal value within +-5 % and the strip as drawn within +-10 %
// (a fifth of the possible range; the class mean's interval widens it at
// a small n) the strongly magnified axis is said
export function lineBisectionAnnotations(heroCount: number, summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    if (heroCount <= 0) return []
    const values = heroValuesOf(summaries)
    const notes: PresenterAnnotation[] = []
    if (heroCount === 1) notes.push({ id: "provisional", key: `${ANNOTATION_PREFIX}.line_bisection_provisional`, tone: "caution" })
    else if (heroCount < LB_THRESHOLDS.SMALL_GROUP_LIMIT) notes.push({ id: "smallGroup", key: `${ANNOTATION_PREFIX}.line_bisection_smallGroup`, tone: "caution" })
    if (heroCount >= 2 && values.length >= 2) {
        const mean = values.reduce((sum, value) => sum + value, 0) / values.length
        notes.push({ id: "direction", key: `${ANNOTATION_PREFIX}.line_bisection_${directionOf(mean)}`, tone: "note" })
    }
    if (magnifiedStrip(values)) notes.push({ id: "magnified", key: `${ANNOTATION_PREFIX}.line_bisection_magnified`, params: { limit: LB_THRESHOLDS.MAGNIFIED_WITHIN_PERCENT }, tone: "note" })
    return notes
}

export const lineBisectionPresenter: PresenterTaskDefinition = {
    heroValue: heroSignedValue(),
    qualifies: lbQualifies,
    heroDots: {
        reference: 0,
        referenceLabel: "Middle = 0 %",
        referenceLabelKey: labels.middle,
        label: "Personal deviations",
        labelKey: labels.dots,
        orientation: "horizontal",
        axisLabel: "left ← deviation in % of the whole line length → right",
        axisLabelKey: labels.axis,
        endLabels: { negative: "left", negativeKey: labels.left, positive: "right", positiveKey: labels.right },
        minSpan: LB_THRESHOLDS.MIN_SPAN_PERCENT
    },
    plot: {
        connection: "ordered",
        domain: "tight",
        value: axisValue("axes.lbSigned", true),
        series: LB_GEOMETRY.LENGTHS.map((length) => field(`length${length}`, `signed${length}`, LENGTH_LABELS[length].label, signedValue(2), LENGTH_LABELS[length].key)),
        // no x-axis title here: the categories say "120 px" ... "240 px", and
        // the title's row took the height the figure needs in the
        // projector's device columns (the supplementary figure keeps it)
        references: [ZERO_REFERENCE]
    },
    supplementary: [
        {
            id: "absolute",
            title: "Absolute inaccuracy by line length",
            titleKey: labels.absTitle,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.line_bisection_absolute`,
            qualifies: lbQualifies,
            plot: {
                connection: "ordered",
                domain: "zero",
                value: axisValue("axes.lbAbsolute", false),
                series: LB_GEOMETRY.LENGTHS.map((length) => field(`abs${length}`, `abs${length}`, LENGTH_LABELS[length].label, absoluteValue(2), LENGTH_LABELS[length].key)),
                xAxisLabel: { label: "Line length (CSS pixels)", labelKey: labels.lengthAxis }
            }
        }
    ],
    cards: [
        field("absDev", "absDev", "Absolute inaccuracy (mean of the six combinations)", absoluteValue(1), labels.absCard),
        field("valid", "validCount", "Valid markings per person (of 24)", countValue({ decimals: 1, max: 24 }), labels.validCard, {
            everyone: true,
            getValue: (summary) => (isFiniteNumber(summary.mainTrials) && summary.mainTrials > 0 ? getNumericValue(summary, "validCount") : null)
        })
    ],
    emptyKey: `${PRESENTER}.emptyStates.line_bisection`,
    allExcludedKey: `${PRESENTER}.emptyStates.line_bisection`,
    annotate: ({ heroCount, summaries }) => lineBisectionAnnotations(heroCount, summaries),
    levelCounts: {
        title: "Markings per line length (class totals)",
        titleKey: labels.countsTitle,
        descriptionKey: `${PRESENTER}.levelCountsDescriptions.line_bisection`,
        columns: LB_GEOMETRY.LENGTHS.map((length) => ({ id: `length${length}`, label: LENGTH_LABELS[length].label, labelKey: LENGTH_LABELS[length].key })),
        rows: [
            { id: "valid", label: "Valid markings", labelKey: labels.countsValid, getValues: (summary) => lengthCounts(summary).valid },
            { id: "omission", label: "No marking within 10 s", labelKey: labels.countsOmission, getValues: (summary) => lengthCounts(summary).omission },
            { id: "technical", label: "Technical failures", labelKey: labels.countsTechnical, getValues: (summary) => lengthCounts(summary).technical }
        ]
    },
    mainResultCounts: true,
    notInMainReasons: [
        { id: "skipped", label: "task skipped", labelKey: labels.reasonSkipped, matches: (summary) => summary.skipped === true },
        { id: "ended", label: "task ended early", labelKey: labels.reasonEnded, matches: (summary) => summary.endedEarly === true },
        { id: "tooFew", label: "too few valid markings in a combination of length and position", labelKey: labels.reasonTooFew, matches: (summary) => summary.skipped !== true && summary.endedEarly !== true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: labels.methodsTitle,
        descriptionKey: `${PRESENTER}.methodsDescriptions.line_bisection`,
        rows: [
            { id: "markingsUsed", label: "Valid markings in the class result", labelKey: labels.markingsUsed, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted.filter(lbQualifies), "validCount") }) },
            { id: "personsUsed", label: "Persons in the class result", labelKey: labels.personsUsed, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(lbQualifies).length }) },
            { id: "omissions", label: "No marking within 10 s (all runs)", labelKey: labels.omissions, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), "omissionCount") }) },
            { id: "techHidden", label: "Technical failures: page hidden", labelKey: labels.techHidden, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), "techHidden") }) },
            { id: "techGeometry", label: "Technical failures: window size, field or orientation changed", labelKey: labels.techGeometry, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), "techGeometry") }) },
            { id: "techZoom", label: "Technical failures: zoom changed", labelKey: labels.techZoom, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), "techZoom") }) },
            { id: "outside", label: "Presses outside the answer band (not markings)", labelKey: labels.outside, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), "outsidePresses") }) },
            { id: "early", label: "Presses before a line appeared (ignored)", labelKey: labels.early, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), "earlyPresses") }) },
            { id: "corrected", label: "Valid markings moved to the centre of their device pixel (mouse or pen)", labelKey: labels.corrected, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), "correctedCount") }) },
            { id: "readyKeyboard", label: "Lines started with Enter or Space", labelKey: labels.readyKeyboard, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), "readyKeyboard") }) },
            { id: "inputMouse", label: "Valid markings with a mouse or touchpad", labelKey: labels.inputMouse, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), "inputMouse") }) },
            { id: "inputTouch", label: "Valid markings by touch", labelKey: labels.inputTouch, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), "inputTouch") }) },
            { id: "inputPen", label: "Valid markings with a pen", labelKey: labels.inputPen, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), "inputPen") }) },
            { id: "inputMixed", label: "Persons with more than one input method", labelKey: labels.inputMixed, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.inputMixed === true).length }) },
            { id: "sideLeft", label: "Mean deviation after Ready on the left (context, no test)", labelKey: labels.sideLeft, value: signedValue(2), compute: (runs) => meanOver(runs.counted.filter(lbQualifies), "sideLeftStart") },
            { id: "sideRight", label: "Mean deviation after Ready on the right (context, no test)", labelKey: labels.sideRight, value: signedValue(2), compute: (runs) => meanOver(runs.counted.filter(lbQualifies), "sideRightStart") },
            { id: "rt", label: "Median time to the first tap or click (class median of the persons' medians)", labelKey: labels.rt, value: msValue(), compute: (runs) => {
                const values = runs.counted.filter(lbQualifies).map((summary) => getNumericValue(summary, "rtMedian")).filter((value): value is number => value !== null).sort((a, b) => a - b)
                if (values.length === 0) return { amount: null, count: 0 }
                const middle = Math.floor(values.length / 2)
                return { amount: Math.round(values.length % 2 === 0 ? (values[middle - 1] + values[middle]) / 2 : values[middle]), count: values.length }
            } },
            // 1.1: the marking of the runs (a session has one; both rows name it)
            { id: "markingAdjust", label: "Runs with the adjustable marker (then “Confirm”)", labelKey: labels.markingAdjust, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.marking === "adjust").length }) },
            { id: "markingFirst", label: "Runs where the first tap or click counted (the version 1.0 protocol)", labelKey: labels.markingFirst, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.marking !== "adjust").length }) },
            { id: "adjustedShare", label: "Valid markings moved before “Confirm” (%, mean of the persons in the class result)", labelKey: labels.adjustedShare, value: percentValue({ decimals: 1 }), compute: (runs) => meanOver(runs.counted.filter(lbQualifies), "adjustedShare") },
            { id: "adjustMean", label: "Distance from the first tap or click to the confirmed marker (mean of the persons in the class result)", labelKey: labels.adjustMean, value: absoluteValue(2), compute: (runs) => meanOver(runs.counted.filter(lbQualifies), "adjustMean") },
            { id: "adjustLimit", label: "Markers that counted at the 20 s limit without “Confirm” (all runs)", labelKey: labels.adjustLimit, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), "adjustLimit") }) }
        ]
    }
}
