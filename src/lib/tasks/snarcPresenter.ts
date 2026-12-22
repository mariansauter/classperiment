// The class view of "Even or Odd?" (snarc, v0.20.2): every value of the
// headline, the dot strip, the figure, the cards and the further figures
// comes from exactly the evaluable persons (a SNARC slope, i.e. all 16 cells
// digit x side with at least 5 valid answers, and no exclusion: not a
// repeat, not skipped, not ended early, not mostly answered with the mouse
// or a pen). The headline: the class mean of the personal SNARC slope (the
// least-squares slope of the eight right-minus-left differences over the
// digit, ms per number step) with its t-interval; the personal slopes as a
// horizontal dot strip around 0. The main figure: the mean right-minus-left
// difference per digit in two groups side by side (1-4 and 6-9; the gap
// stands for the missing 5) with a zero line. Cards: the large-minus-small
// contrast (t), the share with a negative slope (Wilson), accuracy and the
// median RT. Beside the figure the trials by outcome per assignment over
// every counted run (also when nobody is evaluable). Behind a dashboard
// disclosure the median RTs per digit and side and the difference by size
// and parity (two Lane P overlays). One evaluable person is a single
// observation, 2 to 19 get the small-group line (the planning simulation's
// limit), nobody the specification's empty text; a methods block (dashboard)
// with the start groups, the parity effect balanced over the starting
// assignments (Welch), the trials by outcome and cause, the inputs, the
// frame rates and the duration, and a warning when the starting assignments
// of the evaluable persons are uneven.
import type { PresenterAnnotation, PresenterPlotCategory, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue } from "./presenterKit"
import {
    isSnarcEvaluable,
    isSnarcPointerRun,
    snarcBalancedMean,
    snarcCellMedians,
    snarcMeanInterval,
    snarcOutcomeRow,
    snarcParsePipe,
    snarcRefreshHz,
    snarcSparsestCell,
    snarcStatusTotal,
    type SnarcStatus
} from "./snarcLogic"
import { SNARC_THRESHOLDS } from "./taskMetadata"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

// the full message keys of the task's sentences
export const SNARC_PRESENTER_KEYS = {
    empty: `${PRESENTER_PREFIX}.emptyStates.snarc`,
    allExcluded: `${PRESENTER_PREFIX}.emptyStates.snarc_allExcluded`,
    smallGroup: `${PRESENTER_PREFIX}.smallGroupNotes.snarc`,
    heroNote: `${PRESENTER_PREFIX}.heroNotes.snarc`,
    reading: `${PRESENTER_PREFIX}.annotations.snarc_reading`,
    negative: `${PRESENTER_PREFIX}.annotations.snarc_negative`,
    positive: `${PRESENTER_PREFIX}.annotations.snarc_positive`,
    zero: `${PRESENTER_PREFIX}.annotations.snarc_zero`,
    intervalZero: `${PRESENTER_PREFIX}.annotations.snarc_intervalZero`,
    levelCounts: `${PRESENTER_PREFIX}.levelCountsDescriptions.snarc`,
    methods: `${PRESENTER_PREFIX}.methodsDescriptions.snarc`,
    marcMissing: `${PRESENTER_PREFIX}.methodsMissing.snarc_marcBalanced`,
    orderImbalance: `${PRESENTER_PREFIX}.methodsWarnings.snarc_orderImbalance`,
    sidesFigure: `${PRESENTER_PREFIX}.supplementaryDescriptions.snarc_sides`,
    parityFigure: `${PRESENTER_PREFIX}.supplementaryDescriptions.snarc_parity`,
    unit: `${PRESENTER_PREFIX}.units.snarcMsPerStep`
} as const

// the slope: signed, one decimal, "ms/step"
const slopeValue = () => numberValue({ signed: true, decimals: 1, unitLabel: "ms/step", unitLabelKey: SNARC_PRESENTER_KEYS.unit })
// a difference in ms, signed, one decimal
const signedMs = (options?: { axisLabelKey?: string }) => msValue({ signed: true, decimals: 1, ...options })

// the eight digits as the figures' categories (the same in both languages, no keys)
const DIGIT_KEYS = ["1", "2", "3", "4", "6", "7", "8", "9"] as const
const DRT_KEYS = ["drt1", "drt2", "drt3", "drt4", "drt6", "drt7", "drt8", "drt9"] as const
const DIGIT_CATEGORIES: PresenterPlotCategory[] = DIGIT_KEYS.map((digit) => ({ label: digit }))

// the evaluable persons and the counted runs
const evaluable = (runs: PresenterRuns) => runs.counted.filter(isSnarcEvaluable)
const startedWith = (runs: PresenterRuns, mapping: "evenLeft" | "evenRight") => evaluable(runs).filter((summary) => summary.firstMapping === mapping)
const sumOf = (rows: Array<Record<string, unknown>>, read: (summary: Record<string, unknown>) => number | null) => rows.reduce((sum, summary) => sum + (read(summary) ?? 0), 0)
const statusSum = (status: SnarcStatus) => (runs: PresenterRuns) => ({ amount: sumOf(runs.counted, (summary) => snarcStatusTotal(summary, status)) })
// one position of a "a|b|c" string
const pipePart = (key: string, index: number, length: number) => (summary: Record<string, unknown>) => snarcParsePipe(summary[key], length)[index]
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
// the parity effect balanced over the starting assignments (null below 2 per group)
function balancedMarc(runs: PresenterRuns) {
    const read = (mapping: "evenLeft" | "evenRight") => startedWith(runs, mapping).map((summary) => getNumericValue(summary, "marcContrast")).filter(isFiniteNumber)
    const left = read("evenLeft")
    const right = read("evenRight")
    return { result: snarcBalancedMean(left, right), count: left.length + right.length }
}

// the personal slopes of the evaluable persons (the headline's values)
function slopesOf(summaries: ReadonlyArray<Record<string, unknown>>): number[] {
    return summaries.filter(isSnarcEvaluable).map((summary) => summary.snarcSlope as number)
}

// The task's sentences for one snapshot (the class or a device group): the
// reading line from one evaluable person; from two the direction of the
// class mean as shown (one decimal: negative, positive or 0.0); from 20 the
// note when the 95 % t-interval (the headline's own rule, at the shown
// decimal) includes zero. Under 20 the small-group line says it.
export function snarcAnnotations(heroCount: number, summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    if (heroCount <= 0) return []
    const notes: PresenterAnnotation[] = [{ id: "reading", key: SNARC_PRESENTER_KEYS.reading, tone: "note" }]
    const metric = snarcMeanInterval(slopesOf(summaries))
    if (!metric || heroCount < SNARC_THRESHOLDS.DIRECTION_NOTE_FROM || metric.count < SNARC_THRESHOLDS.DIRECTION_NOTE_FROM) return notes
    const shown = Number(metric.mean.toFixed(1))
    const slope = Math.abs(shown).toFixed(1)
    if (shown < 0) notes.push({ id: "direction", key: SNARC_PRESENTER_KEYS.negative, params: { slope }, tone: "note" })
    else if (shown > 0) notes.push({ id: "direction", key: SNARC_PRESENTER_KEYS.positive, params: { slope }, tone: "note" })
    else notes.push({ id: "direction", key: SNARC_PRESENTER_KEYS.zero, tone: "note" })
    if (metric.count >= SNARC_THRESHOLDS.INTERVAL_NOTE_FROM && Number(metric.low.toFixed(1)) <= 0 && Number(metric.high.toFixed(1)) >= 0) {
        notes.push({ id: "intervalZero", key: SNARC_PRESENTER_KEYS.intervalZero, tone: "caution" })
    }
    return notes
}

// the order-imbalance warning: the starting assignments of the evaluable persons differ by more than 2
export function snarcOrderImbalance(runs: PresenterRuns): boolean {
    return Math.abs(startedWith(runs, "evenLeft").length - startedWith(runs, "evenRight").length) > SNARC_THRESHOLDS.ORDER_IMBALANCE_MAX
}

// a person's mean right-minus-left difference of two digits (size x parity)
const pairMean = (first: string, second: string) => (summary: Record<string, unknown>) => {
    const a = getNumericValue(summary, first)
    const b = getNumericValue(summary, second)
    return a !== null && b !== null ? (a + b) / 2 : null
}

const FURTHER = { id: "further", title: "Further views", titleKey: `${LABEL_PREFIX}.sncFurther` }

// the methods rows in the specification's order, one number each
type MethodRow = NonNullable<PresenterTaskDefinition["methods"]>["rows"][number]
const methodRows = (): MethodRow[] => [
    { id: "evaluable", label: "Evaluable people (with a slope)", labelKey: `${LABEL_PREFIX}.sncEvaluable`, value: countValue(), compute: (runs) => ({ amount: evaluable(runs).length }) },
    { id: "completed", label: "Complete counted runs (both parts)", labelKey: `${LABEL_PREFIX}.sncCompleted`, value: countValue(), compute: (runs) => ({ amount: runs.counted.length }) },
    { id: "startEvenLeft", label: "Evaluable, started with even left", labelKey: `${LABEL_PREFIX}.sncStartEvenLeft`, value: countValue(), compute: (runs) => ({ amount: startedWith(runs, "evenLeft").length }) },
    { id: "startEvenRight", label: "Evaluable, started with even right", labelKey: `${LABEL_PREFIX}.sncStartEvenRight`, value: countValue(), compute: (runs) => ({ amount: startedWith(runs, "evenRight").length }) },
    { id: "slopeEvenLeft", label: "Mean slope, start even left (ms per step; descriptive)", labelKey: `${LABEL_PREFIX}.sncSlopeEvenLeft`, value: numberValue({ signed: true, decimals: 1 }), compute: (runs) => meanOf(startedWith(runs, "evenLeft").map((summary) => getNumericValue(summary, "snarcSlope")), 1) },
    { id: "slopeEvenRight", label: "Mean slope, start even right (ms per step; descriptive)", labelKey: `${LABEL_PREFIX}.sncSlopeEvenRight`, value: numberValue({ signed: true, decimals: 1 }), compute: (runs) => meanOf(startedWith(runs, "evenRight").map((summary) => getNumericValue(summary, "snarcSlope")), 1) },
    { id: "marcEvenLeft", label: "Parity effect even minus odd, start even left (includes practice)", labelKey: `${LABEL_PREFIX}.sncMarcEvenLeft`, value: signedMs(), compute: (runs) => meanOf(startedWith(runs, "evenLeft").map((summary) => getNumericValue(summary, "marcContrast")), 1) },
    { id: "marcEvenRight", label: "Parity effect even minus odd, start even right (includes practice)", labelKey: `${LABEL_PREFIX}.sncMarcEvenRight`, value: signedMs(), compute: (runs) => meanOf(startedWith(runs, "evenRight").map((summary) => getNumericValue(summary, "marcContrast")), 1) },
    {
        id: "marcBalanced",
        label: "MARC balanced: mean of both start groups (negative = even relatively faster on the right, odd on the left; usually not resolvable in one class)",
        labelKey: `${LABEL_PREFIX}.sncMarcBalanced`,
        value: signedMs(),
        compute: (runs) => {
            const { result, count } = balancedMarc(runs)
            return { amount: result ? Number(result.estimate.toFixed(1)) : null, count }
        },
        missingKey: SNARC_PRESENTER_KEYS.marcMissing
    },
    {
        id: "marcBalancedLower",
        label: "… 95\u00a0% interval (Welch), lower limit",
        labelKey: `${LABEL_PREFIX}.sncMarcBalancedLower`,
        value: signedMs(),
        compute: (runs) => {
            const { result, count } = balancedMarc(runs)
            return { amount: result ? Number(result.lower.toFixed(1)) : null, count }
        },
        missingKey: SNARC_PRESENTER_KEYS.marcMissing
    },
    {
        id: "marcBalancedUpper",
        label: "… 95\u00a0% interval (Welch), upper limit",
        labelKey: `${LABEL_PREFIX}.sncMarcBalancedUpper`,
        value: signedMs(),
        compute: (runs) => {
            const { result, count } = balancedMarc(runs)
            return { amount: result ? Number(result.upper.toFixed(1)) : null, count }
        },
        missingKey: SNARC_PRESENTER_KEYS.marcMissing
    },
    { id: "validCellMin", label: "Valid answers in the sparsest cell (median across runs, of 10)", labelKey: `${LABEL_PREFIX}.sncValidCellMin`, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.map(snarcSparsestCell), 1) },
    { id: "accPart1", label: "Correct answers part 1 (mean across people)", labelKey: `${LABEL_PREFIX}.sncAccPart1`, value: percentValue({ decimals: 1 }), compute: (runs) => meanOf(evaluable(runs).map(pipePart("accByBlock", 0, 2)), 1) },
    { id: "accPart2", label: "Correct answers part 2 (mean across people)", labelKey: `${LABEL_PREFIX}.sncAccPart2`, value: percentValue({ decimals: 1 }), compute: (runs) => meanOf(evaluable(runs).map(pipePart("accByBlock", 1, 2)), 1) },
    { id: "rtPart1", label: "Response time part 1 (median across people)", labelKey: `${LABEL_PREFIX}.sncRtPart1`, value: msValue({ decimals: 0 }), compute: (runs) => medianOf(evaluable(runs).map(pipePart("rtByBlock", 0, 2)), 0) },
    { id: "rtPart2", label: "Response time part 2 (median across people)", labelKey: `${LABEL_PREFIX}.sncRtPart2`, value: msValue({ decimals: 0 }), compute: (runs) => medianOf(evaluable(runs).map(pipePart("rtByBlock", 1, 2)), 0) },
    { id: "tooEarly", label: "Too early (under 200\u00a0ms), total", labelKey: `${LABEL_PREFIX}.sncTooEarly`, value: countValue(), compute: statusSum("a") },
    { id: "tooSlow", label: "Too slow (no answer within 1.5\u00a0s), total", labelKey: `${LABEL_PREFIX}.sncTooSlow`, value: countValue(), compute: statusSum("s") },
    { id: "wrongSide", label: "Wrong side, total", labelKey: `${LABEL_PREFIX}.sncWrongSide`, value: countValue(), compute: statusSum("e") },
    {
        id: "technical",
        label: "Technically invalid trials (never replaced), total",
        labelKey: `${LABEL_PREFIX}.sncTechnical`,
        value: countValue(),
        compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => (["h", "w", "z", "u"] as const).reduce((sum, status) => sum + snarcStatusTotal(summary, status), 0)) })
    },
    { id: "technicalHidden", label: "… of them: page in the background", labelKey: `${LABEL_PREFIX}.sncTechnicalHidden`, value: countValue(), compute: statusSum("h") },
    { id: "technicalBlur", label: "… of them: switched to another window", labelKey: `${LABEL_PREFIX}.sncTechnicalBlur`, value: countValue(), compute: statusSum("w") },
    { id: "technicalGeometry", label: "… of them: window size, zoom or orientation changed", labelKey: `${LABEL_PREFIX}.sncTechnicalGeometry`, value: countValue(), compute: statusSum("z") },
    { id: "technicalFrame", label: "… of them: irregular frame right after the digit appeared", labelKey: `${LABEL_PREFIX}.sncTechnicalFrame`, value: countValue(), compute: statusSum("u") },
    { id: "inputKey", label: "Answers with the keys F and J", labelKey: `${LABEL_PREFIX}.sncInputKey`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, pipePart("inputMethods", 0, 5)) }) },
    { id: "inputTouch", label: "Answers by touch", labelKey: `${LABEL_PREFIX}.sncInputTouch`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, pipePart("inputMethods", 1, 5)) }) },
    { id: "inputPointer", label: "Answers with a mouse or a pen", labelKey: `${LABEL_PREFIX}.sncInputPointer`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => (pipePart("inputMethods", 2, 5)(summary) ?? 0) + (pipePart("inputMethods", 3, 5)(summary) ?? 0)) }) },
    { id: "earlyPresses", label: "Presses during the fixation (ignored), total", labelKey: `${LABEL_PREFIX}.sncEarlyPresses`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => getNumericValue(summary, "earlyPresses")) }) },
    { id: "blurs", label: "Window switches outside trials (counted only), total", labelKey: `${LABEL_PREFIX}.sncBlurs`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => getNumericValue(summary, "windowBlurs")) }) },
    {
        id: "practiceRepeats",
        label: "Repeated practice rounds, total",
        labelKey: `${LABEL_PREFIX}.sncPracticeRepeats`,
        value: countValue(),
        compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => snarcParsePipe(summary.practiceRounds, 2).reduce<number>((sum, value) => sum + Math.max(0, (value ?? 0) - 1), 0)) })
    },
    { id: "practiceInterruptions", label: "Interrupted and repeated practice attempts, total", labelKey: `${LABEL_PREFIX}.sncPracticeInterruptions`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => getNumericValue(summary, "practiceInterruptions")) }) },
    { id: "refresh1", label: "Frames per second before part 1 (median across runs)", labelKey: `${LABEL_PREFIX}.sncRefresh1`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs.counted.map((summary) => snarcRefreshHz(summary, 1)), 0) },
    { id: "refresh2", label: "Frames per second before part 2 (median across runs)", labelKey: `${LABEL_PREFIX}.sncRefresh2`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs.counted.map((summary) => snarcRefreshHz(summary, 2)), 0) },
    ...materialLanguageMethodRows("snarc", {
        de: { id: "runsDe", label: "Counted runs with the German interface", labelKey: `${LABEL_PREFIX}.sncRunsDe`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => runInterfaceLanguage(summary) === "de").length }) },
        en: { id: "runsEn", label: "Counted runs with the English interface", labelKey: `${LABEL_PREFIX}.sncRunsEn`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => runInterfaceLanguage(summary) === "en").length }) },
        other: otherInterfaceLanguageRow({ id: "runsOther", label: "Counted runs with another interface language", labelKey: `${LABEL_PREFIX}.sncRunsOther` }, (runs) => runs.counted)
    }),
    { id: "duration", label: "Duration of the complete runs, median (minutes)", labelKey: `${LABEL_PREFIX}.sncDuration`, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.map((summary) => (isFiniteNumber(summary.durationSec) ? summary.durationSec / 60 : null)), 1) }
]

export const snarcPresenter: PresenterTaskDefinition = {
    heroValue: slopeValue(),
    qualifies: isSnarcEvaluable,
    // the personal slopes around 0 (a full row above the main figure on the projector)
    heroDots: {
        reference: 0,
        referenceLabel: "0 = no change",
        referenceLabelKey: `${LABEL_PREFIX}.sncDotsReference`,
        label: "Personal slopes",
        labelKey: `${LABEL_PREFIX}.sncDots`,
        orientation: "horizontal",
        axisLabel: "slope in ms per number step",
        axisLabelKey: `${LABEL_PREFIX}.sncDotsAxis`,
        endLabels: { negative: "direction small–left, large–right", negativeKey: `${LABEL_PREFIX}.sncDotsNegative`, positive: "reversed", positiveKey: `${LABEL_PREFIX}.sncDotsPositive` },
        minSpan: SNARC_THRESHOLDS.HERO_DOTS_MIN_SPAN
    },
    // the mean right-minus-left difference per digit in two groups side by
    // side: the gap between 4 and 6 stands for the missing 5; no individual
    // lines (eight noisy points per person would tangle; the strip shows the spread)
    plot: {
        connection: "ordered",
        domain: "tight",
        value: signedMs({ axisLabelKey: "axes.snarcDifference" }),
        series: DIGIT_KEYS.map((digit, index) => field(`d${digit}`, DRT_KEYS[index], digit, signedMs())),
        groups: [
            { id: "small", label: "small digits", labelKey: `${LABEL_PREFIX}.sncSmallDigits`, seriesIds: ["d1", "d2", "d3", "d4"] },
            { id: "large", label: "large digits", labelKey: `${LABEL_PREFIX}.sncLargeDigits`, seriesIds: ["d6", "d7", "d8", "d9"] }
        ],
        references: [{ id: "zero", value: 0, label: "equally fast", labelKey: `${LABEL_PREFIX}.sncEquallyFast` }],
        xAxisLabel: { label: "Digit", labelKey: `${LABEL_PREFIX}.sncDigitAxis` },
        title: { label: "Right minus left by digit", labelKey: `${LABEL_PREFIX}.sncPlotTitle` },
        // v0.21.0: the least-squares class line over the eight digits (two pieces, one per digit group)
        fittedLine: { perLabel: "number step", perLabelKey: "pages.instructorSession.results.presenter.fittedUnits.numberStep", decimals: 1 }
    },
    cards: [
        field("contrast", "snarcContrast", "Large minus small digits (right-minus-left difference of digits 6–9 minus 1–4; negative like the slope)", signedMs(), `${LABEL_PREFIX}.sncCardContrast`),
        field("negativeShare", "snarcSlope", "People with a negative slope (with no effect at all: about half)", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.sncCardNegative`, {
            proportion: true,
            getValue: (summary) => (isSnarcEvaluable(summary) ? ((summary.snarcSlope as number) < 0 ? 100 : 0) : null)
        }),
        field("accuracy", "accuracyPct", "Correct answers (mean per person)", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.sncCardAccuracy`),
        field("medianRt", "medianRt", "Response time (median per person)", msValue({ decimals: 0 }), `${LABEL_PREFIX}.sncCardRt`)
    ],
    // dashboard only, behind one disclosure; no projector companion, so the
    // dot strip and the main figure keep their height
    supplementary: [
        {
            id: "sides",
            title: "Response times by digit and side",
            titleKey: `${LABEL_PREFIX}.sncSidesTitle`,
            descriptionKey: SNARC_PRESENTER_KEYS.sidesFigure,
            qualifies: isSnarcEvaluable,
            plot: {
                connection: "ordered",
                domain: "tight",
                value: msValue({ decimals: 1, axisLabelKey: "axes.snarcRt" }),
                series: [
                    ...DIGIT_KEYS.map((digit, index) => field(`l${digit}`, `left${digit}`, digit, msValue({ decimals: 1 }), undefined, { getValue: (summary) => snarcCellMedians(summary, "L")[index] })),
                    ...DIGIT_KEYS.map((digit, index) => field(`r${digit}`, `right${digit}`, digit, msValue({ decimals: 1 }), undefined, { getValue: (summary) => snarcCellMedians(summary, "R")[index] }))
                ],
                groups: [
                    { id: "left", label: "left side", labelKey: `${LABEL_PREFIX}.sncLeftSide`, seriesIds: DIGIT_KEYS.map((digit) => `l${digit}`), lineStyle: "solid", marker: { shape: "circle", fill: "filled" } },
                    { id: "right", label: "right side", labelKey: `${LABEL_PREFIX}.sncRightSide`, seriesIds: DIGIT_KEYS.map((digit) => `r${digit}`), lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
                ],
                overlay: true,
                categories: DIGIT_CATEGORIES.map((category) => ({ ...category })),
                bands: [
                    { id: "small", fromIndex: 0, toIndex: 3, label: "small digits", labelKey: `${LABEL_PREFIX}.sncSmallDigits` },
                    { id: "large", fromIndex: 4, toIndex: 7, label: "large digits", labelKey: `${LABEL_PREFIX}.sncLargeDigits` }
                ],
                xAxisLabel: { label: "Digit", labelKey: `${LABEL_PREFIX}.sncDigitAxis` }
            },
            disclosure: FURTHER
        },
        {
            id: "parity",
            title: "Right minus left by size and parity",
            titleKey: `${LABEL_PREFIX}.sncParityTitle`,
            descriptionKey: SNARC_PRESENTER_KEYS.parityFigure,
            qualifies: isSnarcEvaluable,
            plot: {
                connection: "ordered",
                domain: "tight",
                value: signedMs({ axisLabelKey: "axes.snarcDifference" }),
                series: [
                    field("evenSmall", "evenSmall", "small (1–4)", signedMs(), `${LABEL_PREFIX}.sncSmallRange`, { getValue: pairMean("drt2", "drt4") }),
                    field("evenLarge", "evenLarge", "large (6–9)", signedMs(), `${LABEL_PREFIX}.sncLargeRange`, { getValue: pairMean("drt6", "drt8") }),
                    field("oddSmall", "oddSmall", "small (1–4)", signedMs(), `${LABEL_PREFIX}.sncSmallRange`, { getValue: pairMean("drt1", "drt3") }),
                    field("oddLarge", "oddLarge", "large (6–9)", signedMs(), `${LABEL_PREFIX}.sncLargeRange`, { getValue: pairMean("drt7", "drt9") })
                ],
                groups: [
                    { id: "even", label: "even", labelKey: `${LABEL_PREFIX}.sncEven`, seriesIds: ["evenSmall", "evenLarge"], lineStyle: "solid", marker: { shape: "circle", fill: "filled" } },
                    { id: "odd", label: "odd", labelKey: `${LABEL_PREFIX}.sncOdd`, seriesIds: ["oddSmall", "oddLarge"], lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
                ],
                overlay: true,
                categories: [
                    { label: "small (1–4)", labelKey: `${LABEL_PREFIX}.sncSmallRange` },
                    { label: "large (6–9)", labelKey: `${LABEL_PREFIX}.sncLargeRange` }
                ],
                references: [{ id: "zero", value: 0, label: "equally fast", labelKey: `${LABEL_PREFIX}.sncEquallyFast` }]
            },
            disclosure: FURTHER
        }
    ],
    emptyKey: SNARC_PRESENTER_KEYS.empty,
    allExcludedKey: SNARC_PRESENTER_KEYS.allExcluded,
    // one evaluable person: a single value of a single round; 2 to 19: the small-group line
    singleObservationNote: true,
    heroNote: { key: SNARC_PRESENTER_KEYS.heroNote, when: (metric) => metric.count === 1 },
    smallGroupNote: true,
    smallGroupLimit: SNARC_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupKey: SNARC_PRESENTER_KEYS.smallGroup,
    annotate: ({ heroCount, summaries }) => snarcAnnotations(heroCount, summaries),
    // every main trial of the counted runs by outcome, per assignment (the
    // part that ran with it); two rows, so the projector's side panel (where
    // the rows become the columns) keeps two columns; also on the projector
    // while nobody is evaluable
    levelCounts: {
        title: "Trials by outcome (class totals)",
        titleKey: `${LABEL_PREFIX}.sncCountsTitle`,
        descriptionKey: SNARC_PRESENTER_KEYS.levelCounts,
        columns: [
            { id: "valid", label: "valid", labelKey: `${LABEL_PREFIX}.sncCountValid` },
            { id: "wrong", label: "wrong", labelKey: `${LABEL_PREFIX}.sncCountWrong` },
            { id: "tooSlow", label: "too slow", labelKey: `${LABEL_PREFIX}.sncCountSlow` },
            { id: "other", label: "other", labelKey: `${LABEL_PREFIX}.sncCountOther` }
        ],
        rows: [
            { id: "evenLeft", label: "even left", labelKey: `${LABEL_PREFIX}.sncRowEvenLeft`, getValues: (summary) => snarcOutcomeRow(summary, "evenLeft") },
            { id: "evenRight", label: "even right", labelKey: `${LABEL_PREFIX}.sncRowEvenRight`, getValues: (summary) => snarcOutcomeRow(summary, "evenRight") }
        ],
        projectorWhenEmpty: true
    },
    mainResultCounts: true,
    notInMainReasons: [
        { id: "repeat", label: "task already started once on the same device", labelKey: `${LABEL_PREFIX}.sncReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "task skipped", labelKey: `${LABEL_PREFIX}.sncReasonSkipped`, matches: (summary) => summary.skipped === true },
        { id: "endedEarly", label: "task ended early", labelKey: `${LABEL_PREFIX}.sncReasonEnded`, matches: (summary) => summary.endedEarly === true },
        { id: "pointer", label: "answered mostly with the mouse or a pen", labelKey: `${LABEL_PREFIX}.sncReasonPointer`, matches: isSnarcPointerRun },
        { id: "tooFew", label: "fewer than 5 valid answers in a cell (digit × side)", labelKey: `${LABEL_PREFIX}.sncReasonTooFew`, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.sncMethodsTitle`,
        descriptionKey: SNARC_PRESENTER_KEYS.methods,
        rows: methodRows(),
        warnings: [
            { id: "orderImbalance", key: SNARC_PRESENTER_KEYS.orderImbalance, when: snarcOrderImbalance }
        ]
    }
}
