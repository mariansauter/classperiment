// The class view of visual masking with a pattern mask (visual_masking,
// v0.17.5): the people of the comparison (at least 12 valid answers in
// every condition and 2 in every direction of each), every value from
// exactly these people. The figure on a fixed 0-100 % axis: the unmasked
// control as its own mark ("Control", unconnected), left of the connected
// ISI 0 / 50 / 150 ms group (equal categories with their ms labels, no
// invented numeric distance), the chance line at 25 %, no clamping and no
// drawn curve; one faint line per person (dashboard and projector only,
// never published). The headline: the mean of the personal differences
// unmasked minus ISI 0 in points with its t-interval (bounded to -100 ..
// +100); the paired panel shows the same contrast. One complete person is a
// single observation, under 10 the specification's small-group line (from
// one), none the specification's empty text, and from two persons "No clear
// loss of recognition in this round" when the lower bound of the
// contrast's t-interval is at most 0 (per device group alike). Under the
// figure (on the projector beside it) the class totals per condition: valid
// answers, omissions and the omissions' share of the intact trials (three
// columns, so the share stays visible on a projector up to 2560 px; the
// technical failures per condition stand in the methods block); cards with
// the four class accuracies as numbers (the people of the comparison, with
// their n), the omission shares per condition and the technical failures
// over everyone; the counts line with its reasons; a methods block
// (dashboard).
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import { tQuantile975 } from "./statUtils"
import { MSK_STRUCTURE, MSK_THRESHOLDS } from "./taskMetadata"
import { hasMaskingEffect, MSK_CONDITIONS, mskParsePipe, omissionPctOf, weakMaskingLine, type MskCondition } from "./visualMaskingLogic"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

const pointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })
const mainValue = (summary: Record<string, unknown>, key: string) => (isFiniteNumber(summary.mainTrials) && summary.mainTrials > 0 ? getNumericValue(summary, key) : null)

function sumOf(runs: PresenterRuns, key: string): number {
    return runs.counted.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)
}
function shareOf(numerator: number, denominator: number): { amount: number | null } {
    return { amount: denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : null }
}
function medianOf(runs: PresenterRuns, read: (summary: Record<string, unknown>) => number | null): { amount: number | null; count: number } {
    const values = runs.counted.map(read).filter((value): value is number => value !== null && Number.isFinite(value)).sort((a, b) => a - b)
    if (values.length === 0) return { amount: null, count: 0 }
    const middle = Math.floor(values.length / 2)
    return { amount: Number((values.length % 2 === 0 ? (values[middle - 1] + values[middle]) / 2 : values[middle]).toFixed(1)), count: values.length }
}

// the persons' frames per second before block 1 (frameMs: practice|block1|block2)
const refreshBeforeBlock1 = (summary: Record<string, unknown>) => {
    const frameMs = mskParsePipe(summary.frameMs, 3)[1]
    return typeof frameMs === "number" && frameMs > 0 ? 1000 / frameMs : null
}
// a person's median SOA of one masked condition (soaMsMedians: isi0|isi50|isi150)
const soaOf = (index: number) => (summary: Record<string, unknown>) => mskParsePipe(summary.soaMsMedians, 3)[index]

export function visualMaskingAnnotations(summaries: Array<Record<string, unknown>>): PresenterAnnotation[] {
    const values = summaries.filter(hasMaskingEffect).map((summary) => summary.maskingEffectPp as number)
    return weakMaskingLine(values, tQuantile975)
        ? [{ id: "noClearLoss", key: `${PRESENTER_PREFIX}.annotations.visual_masking_noClearLoss`, tone: "note" }]
        : []
}

const OMISSION_LABELS: Record<MskCondition, { label: string; key: string }> = {
    unmasked: { label: "No answer in time without a mask (share of the intact trials)", key: `${LABEL_PREFIX}.visualMaskingOmissionUnmasked` },
    isi0: { label: "No answer in time with ISI 0 ms (share of the intact trials)", key: `${LABEL_PREFIX}.visualMaskingOmissionIsi0` },
    isi50: { label: "No answer in time with ISI 50 ms (share of the intact trials)", key: `${LABEL_PREFIX}.visualMaskingOmissionIsi50` },
    isi150: { label: "No answer in time with ISI 150 ms (share of the intact trials)", key: `${LABEL_PREFIX}.visualMaskingOmissionIsi150` }
}

const TECHNICAL_LABELS: Record<MskCondition, { label: string; key: string }> = {
    unmasked: { label: "Technical failures without a mask", key: `${LABEL_PREFIX}.visualMaskingTechnicalUnmasked` },
    isi0: { label: "Technical failures with ISI 0 ms", key: `${LABEL_PREFIX}.visualMaskingTechnicalIsi0` },
    isi50: { label: "Technical failures with ISI 50 ms", key: `${LABEL_PREFIX}.visualMaskingTechnicalIsi50` },
    isi150: { label: "Technical failures with ISI 150 ms", key: `${LABEL_PREFIX}.visualMaskingTechnicalIsi150` }
}

export const visualMaskingPresenter: PresenterTaskDefinition = {
    heroValue: pointsValue(),
    qualifies: hasMaskingEffect,
    plot: {
        connection: "ordered",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.visualMaskingCorrect" }),
        series: [
            field("unmasked", "accUnmaskedPct", "No mask", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.visualMaskingUnmasked`),
            field("isi0", "accIsi0Pct", "0 ms", percentValue({ decimals: 1 })),
            field("isi50", "accIsi50Pct", "50 ms", percentValue({ decimals: 1 })),
            field("isi150", "accIsi150Pct", "150 ms", percentValue({ decimals: 1 }))
        ],
        // the control as its own unconnected mark left of the ISI group
        groups: [
            { id: "control", label: "Control", labelKey: `${LABEL_PREFIX}.visualMaskingControl`, seriesIds: ["unmasked"] },
            { id: "masked", label: "With mask", labelKey: `${LABEL_PREFIX}.visualMaskingMasked`, seriesIds: ["isi0", "isi50", "isi150"] }
        ],
        // the paired panel: unmasked minus ISI 0, in points
        pairedSeries: [0, 1],
        pairedDifference: "firstMinusSecond",
        paired: { value: pointsValue() },
        references: [{ id: "chance", value: MSK_THRESHOLDS.CHANCE_PERCENT, label: "Chance level (four options)", labelKey: `${LABEL_PREFIX}.visualMaskingChance` }],
        xAxisLabel: { label: "Interval target end → mask (ISI)", labelKey: `${LABEL_PREFIX}.visualMaskingIsiAxis` },
        individualLines: true
    },
    cards: [
        // the figure's class means as numbers, from exactly its people
        field("acc_unmasked", "accUnmaskedPct", "Correct identifications without a mask", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.visualMaskingAccUnmasked`),
        field("acc_isi0", "accIsi0Pct", "Correct identifications with ISI 0 ms", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.visualMaskingAccIsi0`),
        field("acc_isi50", "accIsi50Pct", "Correct identifications with ISI 50 ms", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.visualMaskingAccIsi50`),
        field("acc_isi150", "accIsi150Pct", "Correct identifications with ISI 150 ms", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.visualMaskingAccIsi150`),
        ...MSK_CONDITIONS.map((condition) => field(`omission_${condition}`, `omission_${condition}`, OMISSION_LABELS[condition].label, percentValue({ decimals: 1 }), OMISSION_LABELS[condition].key, {
            everyone: true,
            getValue: (summary) => omissionPctOf(summary, condition)
        })),
        // a run ended early shows fewer than 64 main trials
        field("technical", "technicalCount", "Technical failures per person (of at most 64 trials)", countValue({ decimals: 1, max: MSK_STRUCTURE.MAIN_TRIALS }), `${LABEL_PREFIX}.visualMaskingTechnical`, {
            everyone: true,
            getValue: (summary) => mainValue(summary, "technicalCount")
        })
    ],
    emptyKey: `${PRESENTER_PREFIX}.emptyStates.visual_masking`,
    allExcludedKey: `${PRESENTER_PREFIX}.emptyStates.visual_masking`,
    smallGroupNote: true,
    smallGroupLimit: MSK_THRESHOLDS.SMALL_GROUP_LIMIT,
    singleObservationNote: true,
    smallGroupFromOne: true,
    smallGroupKey: `${PRESENTER_PREFIX}.smallGroupNotes.visual_masking`,
    annotate: ({ summaries }) => visualMaskingAnnotations(summaries),
    levelCounts: {
        title: "Trials per condition (class totals)",
        titleKey: `${LABEL_PREFIX}.visualMaskingCountsTitle`,
        descriptionKey: `${PRESENTER_PREFIX}.levelCountsDescriptions.visual_masking`,
        // short names: the projector shows the conditions as the table's rows
        // beside the figure, the rows below as its columns. Three value
        // columns at most: the side panel stays about 320 px wide while the
        // projector's text grows to 17.6 px (1920 x 1080 and larger), and a
        // fourth column would push the omissions' share past its edge
        columns: [
            { id: "unmasked", label: "No mask", labelKey: `${LABEL_PREFIX}.visualMaskingUnmasked` },
            { id: "isi0", label: "ISI 0 ms" },
            { id: "isi50", label: "ISI 50 ms" },
            { id: "isi150", label: "ISI 150 ms" }
        ],
        rows: [
            { id: "valid", label: "Valid", labelKey: `${LABEL_PREFIX}.visualMaskingCountsValid`, getValues: (summary) => mskParsePipe(summary.validByCondition, 4) },
            { id: "omissions", label: "No answer", labelKey: `${LABEL_PREFIX}.visualMaskingCountsOmissions`, getValues: (summary) => mskParsePipe(summary.omissionsByCondition, 4) }
        ],
        // the omissions over the intact trials of the condition (as omissionPctByCondition per person)
        shares: [
            { id: "omissionShare", label: "Share without an answer", labelKey: `${LABEL_PREFIX}.visualMaskingCountsOmissionShare`, value: percentValue({ decimals: 1 }), numerator: "omissions", denominator: ["valid", "omissions"] }
        ]
    },
    mainResultCounts: true,
    notInMainReasons: [
        { id: "skipped", label: "task skipped", labelKey: `${LABEL_PREFIX}.visualMaskingReasonSkipped`, matches: (summary) => summary.effectReason === "skipped" },
        { id: "displayTooSlow", label: "display below 50 frames per second", labelKey: `${LABEL_PREFIX}.visualMaskingReasonSlow`, matches: (summary) => summary.effectReason === "displayTooSlow" },
        { id: "endedEarly", label: "task ended early", labelKey: `${LABEL_PREFIX}.visualMaskingReasonEnded`, matches: (summary) => summary.effectReason === "endedEarly" },
        { id: "tooFew", label: "fewer than 12 valid answers per condition or 2 per direction", labelKey: `${LABEL_PREFIX}.visualMaskingReasonTooFew`, matches: (summary) => summary.effectReason !== "skipped" && summary.effectReason !== "displayTooSlow" && summary.effectReason !== "endedEarly" }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.visualMaskingMethodsTitle`,
        descriptionKey: `${PRESENTER_PREFIX}.methodsDescriptions.visual_masking`,
        rows: [
            { id: "evaluable", label: "Persons in the comparison (at least 12 valid answers per condition, 2 per direction)", labelKey: `${LABEL_PREFIX}.visualMaskingEvaluable`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(hasMaskingEffect).length }) },
            { id: "skipped", label: "Tasks skipped before the main part", labelKey: `${LABEL_PREFIX}.visualMaskingSkippedRuns`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.effectReason === "skipped").length }) },
            { id: "slow", label: "Runs ended at the display check (below 50 frames per second)", labelKey: `${LABEL_PREFIX}.visualMaskingSlowRuns`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.effectReason === "displayTooSlow").length }) },
            { id: "ended", label: "Tasks ended during the main part", labelKey: `${LABEL_PREFIX}.visualMaskingEndedRuns`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.endedEarly === true).length }) },
            { id: "mainTotal", label: "Main trials of all counted runs", labelKey: `${LABEL_PREFIX}.visualMaskingMainTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "mainTrials") }) },
            { id: "validTotal", label: "Valid answers (a choice within 2 s on an intact trial)", labelKey: `${LABEL_PREFIX}.visualMaskingValidTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "validCount") }) },
            { id: "omissionTotal", label: "No answer in time (intact trials without a choice within 2 s)", labelKey: `${LABEL_PREFIX}.visualMaskingOmissionTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "omissionCount") }) },
            { id: "omissionShare", label: "No answer in time, share of the intact trials", labelKey: `${LABEL_PREFIX}.visualMaskingOmissionShareTotal`, value: percentValue({ decimals: 1 }), compute: (runs) => shareOf(sumOf(runs, "omissionCount"), sumOf(runs, "validCount") + sumOf(runs, "omissionCount")) },
            { id: "technicalTotal", label: "Technical failures (of these main trials)", labelKey: `${LABEL_PREFIX}.visualMaskingTechnicalTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "technicalCount") }) },
            { id: "technicalShare", label: "Technical failures, share of the main trials", labelKey: `${LABEL_PREFIX}.visualMaskingTechnicalShareTotal`, value: percentValue({ decimals: 1 }), compute: (runs) => shareOf(sumOf(runs, "technicalCount"), sumOf(runs, "mainTrials")) },
            { id: "hidden", label: "… of them: page in the background", labelKey: `${LABEL_PREFIX}.visualMaskingHiddenTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "invalidHidden") }) },
            { id: "geometry", label: "… of them: window size, zoom or orientation changed", labelKey: `${LABEL_PREFIX}.visualMaskingGeometryTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "invalidGeometry") }) },
            { id: "timing", label: "… of them: irregular frames from the T's onset to the answer fields", labelKey: `${LABEL_PREFIX}.visualMaskingTimingTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "invalidTiming") }) },
            // the technical failures per condition (the same check window in all four)
            ...MSK_CONDITIONS.map((condition, index) => ({ id: `technical_${condition}`, label: TECHNICAL_LABELS[condition].label, labelKey: TECHNICAL_LABELS[condition].key, value: countValue(), compute: (runs: PresenterRuns) => ({ amount: runs.counted.reduce((sum, summary) => sum + (mskParsePipe(summary.technicalByCondition, 4)[index] ?? 0), 0) }) })),
            { id: "earlyPresses", label: "Digit presses before the answer fields appeared (ignored)", labelKey: `${LABEL_PREFIX}.visualMaskingEarlyTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "earlyPresses") }) },
            { id: "refresh", label: "Frames per second before block 1, median of the persons", labelKey: `${LABEL_PREFIX}.visualMaskingRefresh`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs, refreshBeforeBlock1) },
            { id: "targetMs", label: "Measured T duration, median of the persons' medians (plan: 33.3 ms in whole frames)", labelKey: `${LABEL_PREFIX}.visualMaskingTargetMs`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs, (summary) => getNumericValue(summary, "targetMsMedian")) },
            { id: "soa0", label: "Measured SOA with ISI 0 ms, median of the persons' medians (plan: the T's duration)", labelKey: `${LABEL_PREFIX}.visualMaskingSoa0`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs, soaOf(0)) },
            { id: "soa50", label: "Measured SOA with ISI 50 ms, median of the persons' medians (plan: the T's duration + 50 ms)", labelKey: `${LABEL_PREFIX}.visualMaskingSoa50`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs, soaOf(1)) },
            { id: "soa150", label: "Measured SOA with ISI 150 ms, median of the persons' medians (plan: the T's duration + 150 ms)", labelKey: `${LABEL_PREFIX}.visualMaskingSoa150`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs, soaOf(2)) },
            { id: "maskMs", label: "Measured mask duration, median of the persons' medians (plan: 100 ms)", labelKey: `${LABEL_PREFIX}.visualMaskingMaskMs`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs, (summary) => getNumericValue(summary, "maskMsMedian")) },
            { id: "answerOnset", label: "Measured onset of the answer fields after the T's end, median of the persons' medians (plan: 300 ms)", labelKey: `${LABEL_PREFIX}.visualMaskingAnswerOnset`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs, (summary) => getNumericValue(summary, "answerOnsetMsMedian")) },
            { id: "refusals", label: "Refusals by the display check (below 50 frames per second)", labelKey: `${LABEL_PREFIX}.visualMaskingRefusals`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "slowDisplayCount") }) },
            { id: "irregular", label: "Notices of an irregular display before a part", labelKey: `${LABEL_PREFIX}.visualMaskingIrregular`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "irregularNotices") }) }
        ]
    }
}
