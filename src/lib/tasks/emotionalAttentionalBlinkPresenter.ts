// The class view of the emotional attentional blink (emotional_attentional_blink,
// v0.18.3; students see "Two Highlighted Words"): every value from exactly the
// evaluable persons (at least 8 technically valid trials with a correct
// first word in each of the four conditions). The headline is the
// preplanned short-lag contrast, negative minus neutral T2|T1 at Lag 3 in
// points (the mean of the personal contrasts with its t-interval, bounded to
// -100 ... +100); both contrasts lead the header as paired measures, Lag 3
// first. The main figure: T2 given a correct T1 as two overlaid lines over
// the shared categories "Lag 3 · 300 ms" / "Lag 8 · 800 ms" (the
// foundation's overlay, Lane P): the negative words solid with filled
// circles, the neutral words dashed with open squares, a legend naming
// both, on a fixed 0-100 % axis with the chance line at 25 % (one faint
// line per person in its group's dash on the dashboard and the projector,
// never published; every point rests on the same persons, so no "n = k"
// row and no n in the legend: their number stands in the header; no x-axis
// title, which would cost the projector's figure a third of its plot
// height at 1280 x 720). Two control figures of the same persons drawn the
// same way: T1 accuracy (the projector's companion under the main figure,
// also without the axis title) and T2 without the T1 condition (dashboard,
// with the title "Distance first → second word (nominal)"). The device columns of the dashboard and the
// projector's device view draw the same overlay (deviceSplit.ts). Beside the
// figure on the projector the class totals per condition over every
// counted run, the non-evaluable ones included (the T1-correct trials,
// "Don't know" and no answer for the second word; not the figure's
// denominators, which come from the evaluable persons only).
// Cards: the four class values as numbers, the Lag-8 contrast and the
// difference of the two contrasts, and over everyone the "Don't know" and
// no-answer shares of the second word and the technical failures. One
// evaluable person is a single observation, under 10 the small-group line
// (from one), none the specification's empty text, and from two persons
// the specification's note that a general emotional advantage alone is no
// change of the blink. A methods block (dashboard) with the counts by
// cause, the timing per person and the runs per material language.
import type { PresenterAnnotation, PresenterPlotCategory, PresenterPlotGroup, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import { EAB_CELLS, eabParsePipe, hasEabComparison, shareOverValidOf, t2OverallPctOf, type EabCell } from "./emotionalAttentionalBlinkLogic"
import { EAB_MATERIAL_VERSIONS, EAB_STRUCTURE, EAB_THRESHOLDS } from "./taskMetadata"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

// the full message keys of the task's sentences
export const EAB_PRESENTER_KEYS = {
    empty: `${PRESENTER_PREFIX}.emptyStates.emotional_attentional_blink`,
    smallGroup: `${PRESENTER_PREFIX}.smallGroupNotes.emotional_attentional_blink`,
    generalAdvantage: `${PRESENTER_PREFIX}.annotations.emotional_attentional_blink_generalAdvantage`,
    levelCounts: `${PRESENTER_PREFIX}.levelCountsDescriptions.emotional_attentional_blink`,
    methods: `${PRESENTER_PREFIX}.methodsDescriptions.emotional_attentional_blink`,
    t1Figure: `${PRESENTER_PREFIX}.supplementaryDescriptions.emotional_attentional_blink_t1`,
    t2Figure: `${PRESENTER_PREFIX}.supplementaryDescriptions.emotional_attentional_blink_t2Overall`,
    mixedLanguages: `${PRESENTER_PREFIX}.methodsWarnings.emotional_attentional_blink_mixedLanguages`
} as const

// a difference of two shares, -100 ... +100 points
const pointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })

// the four conditions in the order of EAB_CELLS: the series' ids and labels
// ("Lag 3 · 300 ms": the nominal distances; the persons' planned values stand
// in the methods block)
const CELL_SERIES: Record<EabCell, { id: string; label: string; labelKey: string }> = {
    E3: { id: "e3", label: "Lag 3 · 300 ms", labelKey: `${LABEL_PREFIX}.eabLag3` },
    E8: { id: "e8", label: "Lag 8 · 800 ms", labelKey: `${LABEL_PREFIX}.eabLag8` },
    N3: { id: "n3", label: "Lag 3 · 300 ms", labelKey: `${LABEL_PREFIX}.eabLag3` },
    N8: { id: "n8", label: "Lag 8 · 800 ms", labelKey: `${LABEL_PREFIX}.eabLag8` }
}

// the two lines: negative (Lag 3, Lag 8) solid with filled circles and
// neutral (Lag 3, Lag 8) dashed with open squares (DECISIONS-B4 §33; shape
// and dash carry the difference, never colour alone)
const GROUPS = (): PresenterPlotGroup[] => [
    { id: "negative", label: "Negative words", labelKey: `${LABEL_PREFIX}.eabGroupNegative`, seriesIds: ["e3", "e8"], lineStyle: "solid", marker: { shape: "circle", fill: "filled" } },
    { id: "neutral", label: "Neutral words", labelKey: `${LABEL_PREFIX}.eabGroupNeutral`, seriesIds: ["n3", "n8"], lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
]
// the shared category slots of the overlay: the i-th series of each group
// (e3/n3 at Lag 3, e8/n8 at Lag 8)
const LAG_CATEGORIES = (): PresenterPlotCategory[] => [CELL_SERIES.E3, CELL_SERIES.E8].map(({ label, labelKey }) => ({ label, labelKey }))
const OVERLAY = () => ({ overlay: true as const, categories: LAG_CATEGORIES() })

const CHANCE = () => [{ id: "chance", value: EAB_THRESHOLDS.CHANCE_PERCENT, label: "Chance level (four options)", labelKey: `${LABEL_PREFIX}.eabChance` }]
const LAG_AXIS = () => ({ label: "Distance first → second word (nominal)", labelKey: `${LABEL_PREFIX}.eabLagAxis` })

const T2G_KEYS: Record<EabCell, string> = { E3: "t2gE3Pct", E8: "t2gE8Pct", N3: "t2gN3Pct", N8: "t2gN8Pct" }
const T1_KEYS: Record<EabCell, string> = { E3: "t1E3Pct", E8: "t1E8Pct", N3: "t1N3Pct", N8: "t1N8Pct" }

const CARD_LABELS: Record<EabCell, { label: string; labelKey: string }> = {
    E3: { label: "Second word given a correct first word: negative, Lag 3", labelKey: `${LABEL_PREFIX}.eabCardE3` },
    E8: { label: "Second word given a correct first word: negative, Lag 8", labelKey: `${LABEL_PREFIX}.eabCardE8` },
    N3: { label: "Second word given a correct first word: neutral, Lag 3", labelKey: `${LABEL_PREFIX}.eabCardN3` },
    N8: { label: "Second word given a correct first word: neutral, Lag 8", labelKey: `${LABEL_PREFIX}.eabCardN8` }
}

const TECHNICAL_CELL_LABELS: Record<EabCell, { label: string; labelKey: string }> = {
    E3: { label: "Technical failures, negative Lag 3", labelKey: `${LABEL_PREFIX}.eabTechnicalE3` },
    E8: { label: "Technical failures, negative Lag 8", labelKey: `${LABEL_PREFIX}.eabTechnicalE8` },
    N3: { label: "Technical failures, neutral Lag 3", labelKey: `${LABEL_PREFIX}.eabTechnicalN3` },
    N8: { label: "Technical failures, neutral Lag 8", labelKey: `${LABEL_PREFIX}.eabTechnicalN8` }
}

const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run without the repeats (counted apart)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const sumOf = (rows: Array<Record<string, unknown>>, key: string) => rows.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)
// the total of one per-cell count string over the runs (all four cells)
const pipeTotal = (rows: Array<Record<string, unknown>>, key: string) => rows.reduce((sum, summary) => sum + eabParsePipe(summary[key], 4).reduce<number>((cellSum, value) => cellSum + (value ?? 0), 0), 0)
// one position of a "a|b|c" string, summed
const pipePartTotal = (rows: Array<Record<string, unknown>>, key: string, index: number, length: number) => rows.reduce((sum, summary) => sum + (eabParsePipe(summary[key], length)[index] ?? 0), 0)
const shareOf = (numerator: number, denominator: number): { amount: number | null } => ({ amount: denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : null })
function medianOf(rows: Array<Record<string, unknown>>, read: (summary: Record<string, unknown>) => number | null): { amount: number | null; count: number } {
    const values = rows.map(read).filter(isFiniteNumber)
    return { amount: values.length > 0 ? Number(computeMedianOf(values).toFixed(1)) : null, count: values.length }
}
function extremeOf(rows: Array<Record<string, unknown>>, read: (summary: Record<string, unknown>) => number | null, pick: "min" | "max"): { amount: number | null; count: number } {
    const values = rows.map(read).filter(isFiniteNumber)
    if (values.length === 0) return { amount: null, count: 0 }
    return { amount: Number((pick === "min" ? Math.min(...values) : Math.max(...values)).toFixed(1)), count: values.length }
}
// the runs that showed main trials (a skipped run saw none)
const withMain = (runs: PresenterRuns) => firstRuns(runs).filter((summary) => isFiniteNumber(summary.mainTrials) && summary.mainTrials > 0)
// the persons' frames per second before block 1 (frameMs: practice|block1|block2)
const refreshBeforeBlock1 = (summary: Record<string, unknown>) => {
    const frameMs = eabParsePipe(summary.frameMs, 3)[1]
    return typeof frameMs === "number" && frameMs > 0 ? 1000 / frameMs : null
}
// the planned Lag 3 / Lag 8 distance of block 1 ("lag3,lag8" per segment)
const plannedLagOf = (lagIndex: 0 | 1) => (summary: Record<string, unknown>) => {
    const segment = typeof summary.lagPlanMs === "string" ? summary.lagPlanMs.split("|")[1] : undefined
    const value = Number(segment?.split(",")[lagIndex])
    return segment !== undefined && segment !== "x" && Number.isFinite(value) ? value : null
}
// the planned SOA and word times of block 1 (framePlan "soa,word,blank" per segment, frameMs per segment)
const plannedFramesOf = (part: 0 | 1) => (summary: Record<string, unknown>) => {
    const frameMs = eabParsePipe(summary.frameMs, 3)[1]
    const plan = typeof summary.framePlan === "string" ? summary.framePlan.split("|")[1] : undefined
    const frames = Number(plan?.split(",")[part])
    return frameMs !== null && plan !== undefined && plan !== "x" && Number.isFinite(frames) ? frames * frameMs : null
}
const measuredLagOf = (index: 0 | 1) => (summary: Record<string, unknown>) => eabParsePipe(summary.lagMsMedians, 2)[index]
const runsWith = (runs: PresenterRuns, language: "de" | "en") => firstRuns(runs).filter((summary) => summary.language === language).length

// the specification's note: a general emotional advantage alone is no change
// of the blink (from two evaluable persons, every snapshot alike)
export function emotionalAttentionalBlinkAnnotations(heroCount: number): PresenterAnnotation[] {
    return heroCount >= EAB_THRESHOLDS.GENERAL_ADVANTAGE_NOTE_FROM
        ? [{ id: "generalAdvantage", key: EAB_PRESENTER_KEYS.generalAdvantage, tone: "note" }]
        : []
}

const t1Plot = () => ({
    connection: "ordered" as const,
    domain: "percent" as const,
    value: percentValue({ decimals: 0, axisLabelKey: "axes.eabT1Correct" }),
    series: EAB_CELLS.map((cell) => field(CELL_SERIES[cell].id, T1_KEYS[cell], CELL_SERIES[cell].label, percentValue({ decimals: 1 }), CELL_SERIES[cell].labelKey)),
    groups: GROUPS(),
    ...OVERLAY(),
    references: CHANCE()
})

const t2OverallPlot = () => ({
    connection: "ordered" as const,
    domain: "percent" as const,
    value: percentValue({ decimals: 0, axisLabelKey: "axes.eabT2Overall" }),
    series: EAB_CELLS.map((cell) => field(CELL_SERIES[cell].id, `t2Overall${cell}`, CELL_SERIES[cell].label, percentValue({ decimals: 1 }), CELL_SERIES[cell].labelKey, {
        getValue: (summary) => t2OverallPctOf(summary, cell)
    })),
    groups: GROUPS(),
    ...OVERLAY(),
    references: CHANCE(),
    xAxisLabel: LAG_AXIS()
})

export const emotionalAttentionalBlinkPresenter: PresenterTaskDefinition = {
    heroValue: pointsValue(),
    qualifies: hasEabComparison,
    plot: {
        connection: "ordered",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.eabT2GivenT1" }),
        series: EAB_CELLS.map((cell) => field(CELL_SERIES[cell].id, T2G_KEYS[cell], CELL_SERIES[cell].label, percentValue({ decimals: 1 }), CELL_SERIES[cell].labelKey)),
        groups: GROUPS(),
        ...OVERLAY(),
        references: CHANCE(),
        // no x-axis title, like the companion: the categories name both lags
        // with their nominal ms, and on the projector the title's row would
        // shrink the whole figure (it shares the box with the companion)
        individualLines: true
    },
    // both contrasts with equal weight, Lag 3 (the preplanned one) leading;
    // seriesIds = [subtrahend, minuend]
    pairedMeasures: {
        title: "Negative minus neutral (second word given a correct first word), in points",
        titleKey: `${LABEL_PREFIX}.eabPairTitle`,
        emphasis: "first",
        dotStep: 10,
        measures: [
            // the sides named here: both series of a lag carry the same overlay
            // category label, which would read "Lag 3 − Lag 3" in the paired panel
            { id: "lag3", label: "Lag 3: negative − neutral", labelKey: `${LABEL_PREFIX}.eabPairLag3`, seriesIds: ["n3", "e3"], labelA: "neutral, Lag 3", labelAKey: `${LABEL_PREFIX}.eabSideNeutral3`, labelB: "negative, Lag 3", labelBKey: `${LABEL_PREFIX}.eabSideNegative3`, value: pointsValue(), getValue: (summary) => getNumericValue(summary, "contrastLag3Pp") },
            { id: "lag8", label: "Lag 8: negative − neutral", labelKey: `${LABEL_PREFIX}.eabPairLag8`, seriesIds: ["n8", "e8"], labelA: "neutral, Lag 8", labelAKey: `${LABEL_PREFIX}.eabSideNeutral8`, labelB: "negative, Lag 8", labelBKey: `${LABEL_PREFIX}.eabSideNegative8`, value: pointsValue(), getValue: (summary) => getNumericValue(summary, "contrastLag8Pp") }
        ]
    },
    cards: [
        // the figure's class means as numbers, from exactly its people
        ...EAB_CELLS.map((cell) => field(`t2g${cell}`, T2G_KEYS[cell], CARD_LABELS[cell].label, percentValue({ decimals: 1 }), CARD_LABELS[cell].labelKey)),
        field("contrastLag8", "contrastLag8Pp", "Negative minus neutral at Lag 8", pointsValue(), `${LABEL_PREFIX}.eabCardLag8`),
        field("interaction", "interactionPp", "Lag-3 contrast minus Lag-8 contrast", pointsValue(), `${LABEL_PREFIX}.eabCardInteraction`),
        // over everyone with main trials
        field("dontKnowT2", "dontKnowT2Share", "“Don’t know” for the second word (share of the valid trials, mean of the persons)", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.eabCardDontKnowT2`, {
            everyone: true,
            getValue: (summary) => shareOverValidOf(summary, "dontKnowT2ByCell")
        }),
        field("timeoutT2", "timeoutT2Share", "No answer within 3 s for the second word (share of the valid trials, mean of the persons)", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.eabCardTimeoutT2`, {
            everyone: true,
            getValue: (summary) => shareOverValidOf(summary, "timeoutT2ByCell")
        }),
        // a run ended early shows fewer than 48 main trials
        field("technical", "technicalCount", "Technical failures per person (of at most 48 trials)", countValue({ decimals: 1, max: EAB_STRUCTURE.MAIN_TRIALS }), `${LABEL_PREFIX}.eabCardTechnical`, {
            everyone: true,
            getValue: (summary) => (isFiniteNumber(summary.mainTrials) && summary.mainTrials > 0 ? getNumericValue(summary, "technicalCount") : null)
        })
    ],
    // two control figures of the same persons; T1 accuracy also under the
    // main figure on the projector
    supplementary: [
        {
            id: "t1Accuracy",
            title: "First word correct (the same persons)",
            titleKey: `${LABEL_PREFIX}.eabT1Title`,
            descriptionKey: EAB_PRESENTER_KEYS.t1Figure,
            qualifies: hasEabComparison,
            plot: t1Plot()
        },
        {
            id: "t2Overall",
            title: "Second word correct without the first-word condition (the same persons)",
            titleKey: `${LABEL_PREFIX}.eabT2OverallTitle`,
            descriptionKey: EAB_PRESENTER_KEYS.t2Figure,
            qualifies: hasEabComparison,
            plot: t2OverallPlot()
        }
    ],
    projectorCompanion: "t1Accuracy",
    emptyKey: EAB_PRESENTER_KEYS.empty,
    allExcludedKey: EAB_PRESENTER_KEYS.empty,
    // one evaluable person is a single observation; the class mean from two;
    // under 10 the small-group line (from one)
    singleObservationNote: true,
    smallGroupNote: true,
    smallGroupLimit: EAB_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupFromOne: true,
    smallGroupKey: EAB_PRESENTER_KEYS.smallGroup,
    annotate: ({ heroCount }) => emotionalAttentionalBlinkAnnotations(heroCount),
    // the class totals per condition; three rows, so the projector's side
    // panel (where the rows become the columns) keeps its numbers inside
    levelCounts: {
        title: "Answers per condition (class totals)",
        titleKey: `${LABEL_PREFIX}.eabCountsTitle`,
        descriptionKey: EAB_PRESENTER_KEYS.levelCounts,
        columns: [
            { id: "E3", label: "Neg. Lag 3", labelKey: `${LABEL_PREFIX}.eabColumnE3` },
            { id: "E8", label: "Neg. Lag 8", labelKey: `${LABEL_PREFIX}.eabColumnE8` },
            { id: "N3", label: "Neut. Lag 3", labelKey: `${LABEL_PREFIX}.eabColumnN3` },
            { id: "N8", label: "Neut. Lag 8", labelKey: `${LABEL_PREFIX}.eabColumnN8` }
        ],
        rows: [
            { id: "t1Correct", label: "First word correct", labelKey: `${LABEL_PREFIX}.eabCountsT1Correct`, getValues: (summary) => eabParsePipe(summary.t1CorrectByCell, 4) },
            { id: "dontKnowT2", label: "2nd: don’t know", labelKey: `${LABEL_PREFIX}.eabCountsDontKnowT2`, getValues: (summary) => eabParsePipe(summary.dontKnowT2ByCell, 4) },
            { id: "timeoutT2", label: "2nd: no answer", labelKey: `${LABEL_PREFIX}.eabCountsTimeoutT2`, getValues: (summary) => eabParsePipe(summary.timeoutT2ByCell, 4) }
        ]
    },
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device in the session run (repeatMarker.ts): kept apart
        { id: "repeat", label: "repeated on the same device", labelKey: `${LABEL_PREFIX}.eabReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "skipped", labelKey: `${LABEL_PREFIX}.eabReasonSkipped`, matches: (summary) => summary.effectReason === "skipped" },
        { id: "displayTooSlow", label: "display too slow", labelKey: `${LABEL_PREFIX}.eabReasonSlow`, matches: (summary) => summary.effectReason === "displayTooSlow" },
        { id: "endedEarly", label: "ended early", labelKey: `${LABEL_PREFIX}.eabReasonEnded`, matches: (summary) => summary.effectReason === "endedEarly" },
        { id: "tooFew", label: "fewer than 8 correct first words in a condition", labelKey: `${LABEL_PREFIX}.eabReasonTooFew`, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.eabMethodsTitle`,
        descriptionKey: EAB_PRESENTER_KEYS.methods,
        rows: [
            { id: "evaluable", label: "Evaluable persons (at least 8 valid trials with a correct first word in every condition)", labelKey: `${LABEL_PREFIX}.eabEvaluable`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(hasEabComparison).length }) },
            { id: "skipped", label: "Tasks skipped before the main part", labelKey: `${LABEL_PREFIX}.eabSkippedRuns`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.effectReason === "skipped").length }) },
            { id: "slow", label: "Runs ended at the display check (below 50 frames per second)", labelKey: `${LABEL_PREFIX}.eabSlowRuns`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.effectReason === "displayTooSlow").length }) },
            { id: "ended", label: "Tasks ended at the block pause", labelKey: `${LABEL_PREFIX}.eabEndedRuns`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.effectReason === "endedEarly").length }) },
            { id: "repeats", label: "Repeated runs (kept apart)", labelKey: `${LABEL_PREFIX}.eabRepeats`, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true).length }) },
            ...materialLanguageMethodRows("emotional_attentional_blink", {
                de: { id: "runsDe", label: `Runs with the German material (${EAB_MATERIAL_VERSIONS.de})`, labelKey: `${LABEL_PREFIX}.eabRunsDe`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, "de") }) },
                en: { id: "runsEn", label: `Runs with the English material (${EAB_MATERIAL_VERSIONS.en})`, labelKey: `${LABEL_PREFIX}.eabRunsEn`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, "en") }) }
            }),
            { id: "mainTotal", label: "Main trials of all counted runs", labelKey: `${LABEL_PREFIX}.eabMainTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(withMain(runs), "mainTrials") }) },
            { id: "validTotal", label: "Technically valid trials", labelKey: `${LABEL_PREFIX}.eabValidTotal`, value: countValue(), compute: (runs) => ({ amount: pipeTotal(withMain(runs), "validByCell") }) },
            { id: "t1CorrectTotal", label: "… of them with a correct first word (the denominators of T2|T1)", labelKey: `${LABEL_PREFIX}.eabT1CorrectTotal`, value: countValue(), compute: (runs) => ({ amount: pipeTotal(withMain(runs), "t1CorrectByCell") }) },
            { id: "technicalTotal", label: "Technical failures (of these main trials)", labelKey: `${LABEL_PREFIX}.eabTechnicalTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(withMain(runs), "technicalCount") }) },
            { id: "technicalShare", label: "Technical failures, share of the main trials", labelKey: `${LABEL_PREFIX}.eabTechnicalShare`, value: percentValue({ decimals: 1 }), compute: (runs) => shareOf(sumOf(withMain(runs), "technicalCount"), sumOf(withMain(runs), "mainTrials")) },
            { id: "hidden", label: "… of them: page in the background", labelKey: `${LABEL_PREFIX}.eabHiddenTotal`, value: countValue(), compute: (runs) => ({ amount: pipePartTotal(withMain(runs), "technicalByCause", 0, 3) }) },
            { id: "geometry", label: "… of them: window size, zoom or orientation changed during the stream", labelKey: `${LABEL_PREFIX}.eabGeometryTotal`, value: countValue(), compute: (runs) => ({ amount: pipePartTotal(withMain(runs), "technicalByCause", 1, 3) }) },
            { id: "timing", label: "… of them: irregular frames in the stream", labelKey: `${LABEL_PREFIX}.eabTimingTotal`, value: countValue(), compute: (runs) => ({ amount: pipePartTotal(withMain(runs), "technicalByCause", 2, 3) }) },
            ...EAB_CELLS.map((cell, index) => ({ id: `technical_${cell}`, label: TECHNICAL_CELL_LABELS[cell].label, labelKey: TECHNICAL_CELL_LABELS[cell].labelKey, value: countValue(), compute: (runs: PresenterRuns) => ({ amount: withMain(runs).reduce((sum, summary) => sum + (eabParsePipe(summary.technicalByCell, 4)[index] ?? 0), 0) }) })),
            { id: "dontKnowT1", label: "“Don’t know” for the first word, share of the valid trials (all persons’ trials pooled)", labelKey: `${LABEL_PREFIX}.eabDontKnowT1Share`, value: percentValue({ decimals: 1 }), compute: (runs) => shareOf(pipeTotal(withMain(runs), "dontKnowT1ByCell"), pipeTotal(withMain(runs), "validByCell")) },
            { id: "timeoutT1", label: "No answer within 3 s for the first word, share of the valid trials (all persons’ trials pooled)", labelKey: `${LABEL_PREFIX}.eabTimeoutT1Share`, value: percentValue({ decimals: 1 }), compute: (runs) => shareOf(pipeTotal(withMain(runs), "timeoutT1ByCell"), pipeTotal(withMain(runs), "validByCell")) },
            { id: "dontKnowT2", label: "“Don’t know” for the second word, share of the valid trials (all persons’ trials pooled)", labelKey: `${LABEL_PREFIX}.eabDontKnowT2Share`, value: percentValue({ decimals: 1 }), compute: (runs) => shareOf(pipeTotal(withMain(runs), "dontKnowT2ByCell"), pipeTotal(withMain(runs), "validByCell")) },
            { id: "timeoutT2", label: "No answer within 3 s for the second word, share of the valid trials (all persons’ trials pooled)", labelKey: `${LABEL_PREFIX}.eabTimeoutT2Share`, value: percentValue({ decimals: 1 }), compute: (runs) => shareOf(pipeTotal(withMain(runs), "timeoutT2ByCell"), pipeTotal(withMain(runs), "validByCell")) },
            { id: "earlyPresses", label: "Presses before a question accepted them (ignored)", labelKey: `${LABEL_PREFIX}.eabEarlyTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(withMain(runs), "earlyPresses") }) },
            { id: "blur", label: "Window changes during a trial (recorded only)", labelKey: `${LABEL_PREFIX}.eabBlurTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(withMain(runs), "blurCount") }) },
            { id: "refresh", label: "Frames per second before block 1, median of the persons", labelKey: `${LABEL_PREFIX}.eabRefresh`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(withMain(runs), refreshBeforeBlock1) },
            { id: "soaMs", label: "Planned SOA in whole frames, median of the persons (nominal 100 ms)", labelKey: `${LABEL_PREFIX}.eabSoaMs`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(withMain(runs), plannedFramesOf(0)) },
            { id: "wordMs", label: "Planned time of a word on screen, median of the persons (nominal 80 ms)", labelKey: `${LABEL_PREFIX}.eabWordMs`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(withMain(runs), plannedFramesOf(1)) },
            { id: "lag3Plan", label: "Planned Lag 3, median of the persons (nominal 300 ms)", labelKey: `${LABEL_PREFIX}.eabLag3Plan`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(withMain(runs), plannedLagOf(0)) },
            { id: "lag3PlanMin", label: "Planned Lag 3, smallest value", labelKey: `${LABEL_PREFIX}.eabLag3PlanMin`, value: msValue({ decimals: 1 }), compute: (runs) => extremeOf(withMain(runs), plannedLagOf(0), "min") },
            { id: "lag3PlanMax", label: "Planned Lag 3, largest value", labelKey: `${LABEL_PREFIX}.eabLag3PlanMax`, value: msValue({ decimals: 1 }), compute: (runs) => extremeOf(withMain(runs), plannedLagOf(0), "max") },
            { id: "lag8Plan", label: "Planned Lag 8, median of the persons (nominal 800 ms)", labelKey: `${LABEL_PREFIX}.eabLag8Plan`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(withMain(runs), plannedLagOf(1)) },
            { id: "lag8PlanMin", label: "Planned Lag 8, smallest value", labelKey: `${LABEL_PREFIX}.eabLag8PlanMin`, value: msValue({ decimals: 1 }), compute: (runs) => extremeOf(withMain(runs), plannedLagOf(1), "min") },
            { id: "lag8PlanMax", label: "Planned Lag 8, largest value", labelKey: `${LABEL_PREFIX}.eabLag8PlanMax`, value: msValue({ decimals: 1 }), compute: (runs) => extremeOf(withMain(runs), plannedLagOf(1), "max") },
            { id: "lag3Measured", label: "Measured Lag 3, median of the persons' medians", labelKey: `${LABEL_PREFIX}.eabLag3Measured`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(withMain(runs), measuredLagOf(0)) },
            { id: "lag8Measured", label: "Measured Lag 8, median of the persons' medians", labelKey: `${LABEL_PREFIX}.eabLag8Measured`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(withMain(runs), measuredLagOf(1)) },
            { id: "refusals", label: "Refusals by the display check (below 50 frames per second)", labelKey: `${LABEL_PREFIX}.eabRefusals`, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "slowDisplayCount") }) },
            { id: "irregular", label: "Notices of an irregular display before block 2", labelKey: `${LABEL_PREFIX}.eabIrregular`, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "irregularNotices") }) }
        ],
        warnings: [
            { id: "mixedLanguages", key: EAB_PRESENTER_KEYS.mixedLanguages, when: (runs) => runsWith(runs, "de") > 0 && runsWith(runs, "en") > 0 }
        ]
    }
}
