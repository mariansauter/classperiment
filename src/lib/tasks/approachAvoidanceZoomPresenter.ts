// The class view of the approach–avoidance word zoom adaptation
// (approach_avoidance_zoom, v0.18.7; task version 2.0 in v0.35.0: no side
// of "bring closer" any more, answers later than 2000 ms in place of no
// answer, the frame's side as a methods row). The people of the comparison: a valid
// personal contrast (all 128 main trials, both practices passed, at least
// 16 usable times in every cell; repeats are left out by the quality rule),
// every value from exactly these people. The headline: the mean of the
// personal differences I − C in ms (non-matching minus matching rule, each
// person equally weighted) with its t-interval (none at n = 1), every
// person's value as a dot with the zero line (dashboard; the projector's
// side panel shows the class totals per condition). The figure: the means
// of the personal cell medians, grouped by valence (positive words: closer,
// away; negative words: closer, away), with n under every series. Further
// figures: C and I with one faint line per person and the difference I − C;
// the correct first answers per condition over the same people (the
// projector's companion under the main figure, so speed bought with errors
// stays visible); behind a disclosure the control view: the difference per
// start order, each with its n. One to four
// valid persons get the specification's small-group line (one marked as a
// single observation), none the specification's empty text (no zero
// effect). The counts line names the runs completed with all 128 main
// trials; every run without a contrast counts under its first reason, the
// reason card counts every reason. The methods block (dashboard): the
// counts, the practice aborts per rule, the technical failures by cause,
// the valid persons per start order, the mean difference per
// start order with their equal-weighted mean as a control value, the input
// modes, the runs per material language, the measured timing; warnings for
// an imbalance of the start orders, mixed input modes and mixed languages.
import type { PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMean, computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue } from "./presenterKit"
import { aazParsePipe, aazQualifies } from "./approachAvoidanceZoomLogic"
import { AAZ_MATERIAL_VERSIONS, AAZ_STRUCTURE, AAZ_THRESHOLDS } from "./taskMetadata"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

const deltaOf = (summary: Record<string, unknown>) => (aazQualifies(summary) ? (summary.delta as number) : null)
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
const countOf = (rows: Array<Record<string, unknown>>, matches: (summary: Record<string, unknown>) => boolean) => rows.filter(matches).length
const sumOf = (runs: PresenterRuns, key: string) => runs.counted.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)
const withMain = (summary: Record<string, unknown>) => isFiniteNumber(summary.mainTrials) && summary.mainTrials > 0
const validOf = (runs: PresenterRuns, matches: (summary: Record<string, unknown>) => boolean) => runs.counted.filter((summary) => aazQualifies(summary) && matches(summary))

function meanDelta(runs: PresenterRuns, matches: (summary: Record<string, unknown>) => boolean): { amount: number | null; count: number } {
    const values = validOf(runs, matches).map((summary) => summary.delta as number)
    return { amount: values.length > 0 ? computeMean(values) : null, count: values.length }
}

// the equal-weighted mean of the two start orders' mean differences, with
// at least two valid persons in each (a control value; never the headline)
export function aazOrderBalanced(runs: PresenterRuns): { amount: number | null; count: number } {
    const ab = meanDelta(runs, (summary) => summary.ruleOrder === "AB")
    const ba = meanDelta(runs, (summary) => summary.ruleOrder === "BA")
    const enough = ab.count >= AAZ_THRESHOLDS.ORDER_CONTROL_MIN && ba.count >= AAZ_THRESHOLDS.ORDER_CONTROL_MIN && ab.amount !== null && ba.amount !== null
    return { amount: enough ? ((ab.amount as number) + (ba.amount as number)) / 2 : null, count: ab.count + ba.count }
}

// a strong imbalance of the start orders among the valid persons: the
// smaller order has under a third of them, with at least six valid
export function aazOrdersImbalanced(validAB: number, validBA: number): boolean {
    const total = validAB + validBA
    return total >= AAZ_THRESHOLDS.IMBALANCE_MIN_VALID && Math.min(validAB, validBA) < total * AAZ_THRESHOLDS.IMBALANCE_SHARE
}

function medianOfPersons(runs: PresenterRuns, read: (summary: Record<string, unknown>) => number | null): { amount: number | null; count: number } {
    const values = runs.counted.map(read).filter((value): value is number => value !== null && Number.isFinite(value))
    if (values.length === 0) return { amount: null, count: 0 }
    return { amount: Number(computeMedianOf(values).toFixed(1)), count: values.length }
}

const fpsOf = (summary: Record<string, unknown>) => {
    const frameMs = getNumericValue(summary, "frameMs")
    return frameMs !== null && frameMs > 0 ? 1000 / frameMs : null
}

// one condition's trials by kind (usable, other movement, over 2000 ms,
// under 200 ms, technical), from the per-cell pipes in the order PA|PV|NA|NV
// (a run sent by a page loaded before v0.33.1 still names the usable times rtByCell)
const COUNT_PIPES = ["usableByCell", "wrongByCell", "timeoutByCell", "fastByCell", "technicalByCell"] as const
const pipeOf = (summary: Record<string, unknown>, key: (typeof COUNT_PIPES)[number]) => (key === "usableByCell" ? summary.usableByCell ?? summary.rtByCell : summary[key])
const countsOfCell = (summary: Record<string, unknown>, cell: number) => COUNT_PIPES.map((key) => aazParsePipe(pipeOf(summary, key))[cell])

// the persons of the comparison with this input mode
const validWithMode = (runs: PresenterRuns, mode: string) => validOf(runs, (summary) => summary.inputMode === mode).length
const inputModes = (runs: PresenterRuns) => new Set(validOf(runs, () => true).map((summary) => summary.inputMode).filter((mode): mode is string => typeof mode === "string"))

const REASONS: Array<{ id: string; label: string; labelKey: string; matches: (summary: Record<string, unknown>) => boolean }> = [
    { id: "repeat", label: "repeated on the same device", labelKey: `${LABEL_PREFIX}.aazReasonRepeat`, matches: (summary) => summary.repeat === true },
    { id: "practiceA", label: "practice for rule A not passed", labelKey: `${LABEL_PREFIX}.aazReasonPracticeA`, matches: (summary) => summary.contrastReason === "practiceFailedA" },
    { id: "practiceB", label: "practice for rule B not passed", labelKey: `${LABEL_PREFIX}.aazReasonPracticeB`, matches: (summary) => summary.contrastReason === "practiceFailedB" },
    { id: "tooFew", label: "fewer than 16 usable answers in a condition", labelKey: `${LABEL_PREFIX}.aazReasonTooFew`, matches: (summary) => summary.contrastReason === "tooFewInCell" },
    { id: "incomplete", label: "not all 128 main trials", labelKey: `${LABEL_PREFIX}.aazReasonIncomplete`, matches: (summary) => summary.contrastReason === "incomplete" }
]

// the four cells, grouped by valence (series ids in category order); short
// category names ("Closer" / "Away"), so the four labels stay apart in the
// narrow device columns of the projector at 1280 x 720
const cellSeries = (format: "ms" | "percent") => {
    const value = format === "ms" ? msValue() : percentValue({ decimals: 1 })
    const suffix = format === "ms" ? "Rt" : "Acc"
    return [
        field("pa", `pa${suffix}`, "Closer", value, `${LABEL_PREFIX}.aazCloser`),
        field("pv", `pv${suffix}`, "Away", value, `${LABEL_PREFIX}.aazAway`),
        field("na", `na${suffix}`, "Closer", value, `${LABEL_PREFIX}.aazCloser`),
        field("nv", `nv${suffix}`, "Away", value, `${LABEL_PREFIX}.aazAway`)
    ]
}
const VALENCE_GROUPS = [
    { id: "positive", label: "Positive words", labelKey: `${LABEL_PREFIX}.aazPositiveWords`, seriesIds: ["pa", "pv"] },
    { id: "negative", label: "Negative words", labelKey: `${LABEL_PREFIX}.aazNegativeWords`, seriesIds: ["na", "nv"] }
]

const ZERO = { id: "zero", value: 0, label: "No difference", labelKey: `${LABEL_PREFIX}.aazNoDifference` }

export const approachAvoidanceZoomPresenter: PresenterTaskDefinition = {
    heroValue: msValue({ signed: true }),
    qualifies: aazQualifies,
    plot: {
        connection: "ordered",
        domain: "tight",
        value: msValue({ axisLabelKey: "axes.aazMedian" }),
        series: cellSeries("ms"),
        groups: VALENCE_GROUPS,
        showCounts: true,
        // the figure's own title: the means of the personal cell medians
        title: { label: "Times per condition: means of the personal medians", labelKey: `${LABEL_PREFIX}.aazPlotTitle` }
    },
    cards: [
        field("c", "cRt", "Matching rule (C: positive closer, negative away)", msValue(), `${LABEL_PREFIX}.aazC`),
        field("i", "iRt", "Non-matching rule (I: positive away, negative closer)", msValue(), `${LABEL_PREFIX}.aazI`),
        // over everyone with main trials: the technical failures per person
        field("technical", "technicalCount", "Technical failures per person (of at most 128 main trials)", countValue({ decimals: 1, max: AAZ_STRUCTURE.MAIN_TRIALS }), `${LABEL_PREFIX}.aazTechnical`, {
            everyone: true,
            getValue: (summary) => (withMain(summary) ? getNumericValue(summary, "technicalCount") : null)
        })
    ],
    supplementary: [
        {
            id: "ci",
            title: "Matching and non-matching rule (C and I)",
            titleKey: `${LABEL_PREFIX}.aazCiTitle`,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.approach_avoidance_zoom_ci`,
            qualifies: aazQualifies,
            plot: {
                connection: "ordered",
                domain: "tight",
                value: msValue({ axisLabelKey: "axes.aazMedian" }),
                series: [
                    field("c", "cRt", "Matching (C)", msValue(), `${LABEL_PREFIX}.aazCShort`),
                    field("i", "iRt", "Non-matching (I)", msValue(), `${LABEL_PREFIX}.aazIShort`)
                ],
                individualLines: true
            },
            difference: { label: "Difference I − C", labelKey: `${LABEL_PREFIX}.aazDifference`, value: msValue({ signed: true }), getValue: deltaOf }
        },
        {
            id: "accuracy",
            title: "Correct first answers per condition",
            titleKey: `${LABEL_PREFIX}.aazAccuracyTitle`,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.approach_avoidance_zoom_accuracy`,
            // the same people as the headline and the main figure
            qualifies: aazQualifies,
            plot: {
                connection: "discrete",
                domain: "percent",
                value: percentValue({ decimals: 0, axisLabelKey: "axes.aazCorrect" }),
                series: cellSeries("percent"),
                groups: VALENCE_GROUPS,
                bars: true
            }
        },
        {
            id: "control",
            title: "Difference per start order",
            titleKey: `${LABEL_PREFIX}.aazControlTitle`,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.approach_avoidance_zoom_control`,
            qualifies: aazQualifies,
            plot: {
                connection: "discrete",
                domain: "tight",
                value: msValue({ signed: true, axisLabelKey: "axes.aazDifference" }),
                series: [
                    field("ab", "delta", "Rule A first", msValue({ signed: true }), `${LABEL_PREFIX}.aazRuleAFirst`, { qualifies: (summary) => aazQualifies(summary) && summary.ruleOrder === "AB" }),
                    field("ba", "delta", "Rule B first", msValue({ signed: true }), `${LABEL_PREFIX}.aazRuleBFirst`, { qualifies: (summary) => aazQualifies(summary) && summary.ruleOrder === "BA" })
                ],
                groups: [
                    { id: "order", label: "Start order", labelKey: `${LABEL_PREFIX}.aazStartOrder`, seriesIds: ["ab", "ba"] }
                ],
                showCounts: true,
                references: [ZERO]
            },
            disclosure: { id: "control", title: "Control view: start order", titleKey: `${LABEL_PREFIX}.aazControlDisclosure` }
        }
    ],
    projectorCompanion: "accuracy",
    emptyKey: `${PRESENTER_PREFIX}.emptyStates.approach_avoidance_zoom`,
    allExcludedKey: `${PRESENTER_PREFIX}.emptyStates.approach_avoidance_zoom`,
    smallGroupNote: true,
    smallGroupLimit: AAZ_THRESHOLDS.SMALL_GROUP_LIMIT,
    singleObservationNote: true,
    smallGroupFromOne: true,
    smallGroupKey: `${PRESENTER_PREFIX}.smallGroupNotes.approach_avoidance_zoom`,
    heroDots: { reference: 0, referenceLabel: "no difference, Δ =", referenceLabelKey: `${LABEL_PREFIX}.aazZero`, label: "Personal differences I − C", labelKey: `${LABEL_PREFIX}.aazDots` },
    levelCounts: {
        title: "Main trials per condition (class totals)",
        titleKey: `${LABEL_PREFIX}.aazCountsTitle`,
        descriptionKey: `${PRESENTER_PREFIX}.levelCountsDescriptions.approach_avoidance_zoom`,
        // the conditions are the rows and the five kinds of trial the columns:
        // the projector shows the table turned (the four conditions across,
        // the kinds of trial down), so its side panel has four value columns
        columns: [
            { id: "usable", label: "Usable", labelKey: `${LABEL_PREFIX}.aazCountsUsable` },
            { id: "wrong", label: "Other movement", labelKey: `${LABEL_PREFIX}.aazCountsWrong` },
            { id: "timeout", label: "Over 2000 ms", labelKey: `${LABEL_PREFIX}.aazCountsTimeout` },
            { id: "fast", label: "Under 200 ms", labelKey: `${LABEL_PREFIX}.aazCountsFast` },
            { id: "technical", label: "Technical", labelKey: `${LABEL_PREFIX}.aazCountsTechnical` }
        ],
        rows: [
            { id: "pa", label: "Pos. closer", labelKey: `${LABEL_PREFIX}.aazColumnPA`, getValues: (summary) => countsOfCell(summary, 0) },
            { id: "pv", label: "Pos. away", labelKey: `${LABEL_PREFIX}.aazColumnPV`, getValues: (summary) => countsOfCell(summary, 1) },
            { id: "na", label: "Neg. closer", labelKey: `${LABEL_PREFIX}.aazColumnNA`, getValues: (summary) => countsOfCell(summary, 2) },
            { id: "nv", label: "Neg. away", labelKey: `${LABEL_PREFIX}.aazColumnNV`, getValues: (summary) => countsOfCell(summary, 3) }
        ]
    },
    mainResultCounts: true,
    notInMainReasons: REASONS,
    reasonCounts: {
        complete: (summary) => summary.complete === true,
        completeLabel: "Completed with all 128 main trials",
        completeLabelKey: `${LABEL_PREFIX}.aazComplete`,
        reasons: REASONS
    },
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.aazMethodsTitle`,
        descriptionKey: `${PRESENTER_PREFIX}.methodsDescriptions.approach_avoidance_zoom`,
        rows: [
            { id: "valid", label: "Persons with a valid contrast", labelKey: `${LABEL_PREFIX}.aazValidPersons`, value: countValue(), compute: (runs) => ({ amount: validOf(runs, () => true).length }) },
            { id: "completed", label: "Runs with all 128 main trials", labelKey: `${LABEL_PREFIX}.aazCompletedRuns`, value: countValue(), compute: (runs) => ({ amount: countOf(runs.counted, (summary) => summary.complete === true) }) },
            { id: "practiceA", label: "Runs ended after the practice for rule A", labelKey: `${LABEL_PREFIX}.aazPracticeAbortsA`, value: countValue(), compute: (runs) => ({ amount: countOf(runs.counted, (summary) => summary.contrastReason === "practiceFailedA") }) },
            { id: "practiceB", label: "Runs ended after the practice for rule B", labelKey: `${LABEL_PREFIX}.aazPracticeAbortsB`, value: countValue(), compute: (runs) => ({ amount: countOf(runs.counted, (summary) => summary.contrastReason === "practiceFailedB") }) },
            { id: "tooFew", label: "Complete runs with fewer than 16 usable answers in a condition", labelKey: `${LABEL_PREFIX}.aazTooFewRuns`, value: countValue(), compute: (runs) => ({ amount: countOf(runs.counted, (summary) => summary.contrastReason === "tooFewInCell") }) },
            { id: "technicalRuns", label: "Runs with at least one technical failure", labelKey: `${LABEL_PREFIX}.aazTechnicalRuns`, value: countValue(), compute: (runs) => ({ amount: countOf(runs.counted, (summary) => (getNumericValue(summary, "technicalCount") ?? 0) > 0) }) },
            { id: "technicalTotal", label: "Technical failures (main trials of all counted runs)", labelKey: `${LABEL_PREFIX}.aazTechnicalTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "technicalCount") }) },
            { id: "hidden", label: "… of them: page in the background or not in focus", labelKey: `${LABEL_PREFIX}.aazHiddenTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "invalidHidden") }) },
            { id: "geometry", label: "… of them: window size, zoom or orientation changed", labelKey: `${LABEL_PREFIX}.aazGeometryTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "invalidGeometry") }) },
            { id: "timing", label: "… of them: fixation or zoom more than 50 ms off its plan", labelKey: `${LABEL_PREFIX}.aazTimingTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "invalidTiming") }) },
            { id: "inputSwitch", label: "… of them: another input than the previous answer", labelKey: `${LABEL_PREFIX}.aazInputSwitchTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "invalidInputSwitch") }) },
            { id: "validAb", label: "Valid persons, rule A first", labelKey: `${LABEL_PREFIX}.aazValidAb`, value: countValue(), compute: (runs) => ({ amount: validOf(runs, (summary) => summary.ruleOrder === "AB").length }) },
            { id: "validBa", label: "Valid persons, rule B first", labelKey: `${LABEL_PREFIX}.aazValidBa`, value: countValue(), compute: (runs) => ({ amount: validOf(runs, (summary) => summary.ruleOrder === "BA").length }) },
            { id: "deltaAB", label: "Mean difference, rule A first", labelKey: `${LABEL_PREFIX}.aazDeltaAFirst`, value: msValue({ signed: true }), compute: (runs) => meanDelta(runs, (summary) => summary.ruleOrder === "AB") },
            { id: "deltaBA", label: "Mean difference, rule B first", labelKey: `${LABEL_PREFIX}.aazDeltaBFirst`, value: msValue({ signed: true }), compute: (runs) => meanDelta(runs, (summary) => summary.ruleOrder === "BA") },
            { id: "orderBalanced", label: "Equal-weighted mean of the two start orders (control value)", labelKey: `${LABEL_PREFIX}.aazOrderBalanced`, value: msValue({ signed: true }), compute: aazOrderBalanced, missingKey: `${PRESENTER_PREFIX}.methodsMissing.approach_avoidance_zoom_orderBalanced` },
            { id: "modeKey", label: "Valid persons who answered with keys only", labelKey: `${LABEL_PREFIX}.aazModeKey`, value: countValue(), compute: (runs) => ({ amount: validWithMode(runs, "key") }) },
            { id: "modeTouch", label: "Valid persons who answered by touch only", labelKey: `${LABEL_PREFIX}.aazModeTouch`, value: countValue(), compute: (runs) => ({ amount: validWithMode(runs, "touch") }) },
            { id: "modePointer", label: "Valid persons who answered with a mouse or pen only", labelKey: `${LABEL_PREFIX}.aazModePointer`, value: countValue(), compute: (runs) => ({ amount: validWithMode(runs, "mouse") + validWithMode(runs, "pen") }) },
            { id: "modeMixed", label: "Valid persons with mixed inputs", labelKey: `${LABEL_PREFIX}.aazModeMixed`, value: countValue(), compute: (runs) => ({ amount: validWithMode(runs, "mixed") }) },
            { id: "deltaKey", label: "Mean difference, keys only", labelKey: `${LABEL_PREFIX}.aazDeltaKey`, value: msValue({ signed: true }), compute: (runs) => meanDelta(runs, (summary) => summary.inputMode === "key") },
            { id: "deltaTouch", label: "Mean difference, touch only", labelKey: `${LABEL_PREFIX}.aazDeltaTouch`, value: msValue({ signed: true }), compute: (runs) => meanDelta(runs, (summary) => summary.inputMode === "touch") },
            ...materialLanguageMethodRows("approach_avoidance_zoom", {
                de: { id: "runsDe", label: `Runs with the German material (${AAZ_MATERIAL_VERSIONS.de})`, labelKey: `${LABEL_PREFIX}.aazRunsDe`, value: countValue(), compute: (runs) => ({ amount: countOf(runs.counted, (summary) => summary.language === "de") }) },
                en: { id: "runsEn", label: `Runs with the English material (${AAZ_MATERIAL_VERSIONS.en})`, labelKey: `${LABEL_PREFIX}.aazRunsEn`, value: countValue(), compute: (runs) => ({ amount: countOf(runs.counted, (summary) => summary.language === "en") }) }
            }),
            { id: "repeats", label: "Repeated runs on the same device (kept apart)", labelKey: `${LABEL_PREFIX}.aazRepeats`, value: countValue(), compute: (runs) => ({ amount: countOf(allRuns(runs), (summary) => summary.repeat === true) }) },
            { id: "fixation", label: "Measured fixation, median of the persons' medians (plan: 400 ms)", labelKey: `${LABEL_PREFIX}.aazFixationMs`, value: msValue({ decimals: 1 }), compute: (runs) => medianOfPersons(runs, (summary) => getNumericValue(summary, "fixationMsMedian")) },
            { id: "zoom", label: "Measured zoom, median of the persons' medians (plan: 400 ms)", labelKey: `${LABEL_PREFIX}.aazZoomMs`, value: msValue({ decimals: 1 }), compute: (runs) => medianOfPersons(runs, (summary) => getNumericValue(summary, "zoomMsMedian")) },
            { id: "framePx", label: "Side of the frame in CSS pixels, median of the persons", labelKey: `${LABEL_PREFIX}.aazFramePx`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOfPersons(runs, (summary) => getNumericValue(summary, "framePx")) },
            { id: "fps", label: "Frames per second, median of the persons", labelKey: `${LABEL_PREFIX}.aazFps`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOfPersons(runs, fpsOf) },
            { id: "early", label: "Presses during the fixation cross (ignored)", labelKey: `${LABEL_PREFIX}.aazEarlyTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "earlyPresses") }) }
        ],
        warnings: [
            {
                id: "orderImbalance",
                key: `${PRESENTER_PREFIX}.methodsWarnings.approach_avoidance_zoom_orderImbalance`,
                when: (runs) => aazOrdersImbalanced(validOf(runs, (summary) => summary.ruleOrder === "AB").length, validOf(runs, (summary) => summary.ruleOrder === "BA").length)
            },
            {
                id: "mixedInputs",
                key: `${PRESENTER_PREFIX}.methodsWarnings.approach_avoidance_zoom_mixedInputs`,
                when: (runs) => inputModes(runs).size > 1
            },
            {
                id: "mixedLanguages",
                key: `${PRESENTER_PREFIX}.methodsWarnings.approach_avoidance_zoom_mixedLanguages`,
                when: (runs) => countOf(runs.counted, (summary) => summary.language === "de") > 0 && countOf(runs.counted, (summary) => summary.language === "en") > 0
            }
        ]
    }
}
