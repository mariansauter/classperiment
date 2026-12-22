// The instructor presenter of Probabilistic category learning: weather
// prediction (weather_prediction, v0.17.7). The main figure "Choice of the
// more frequent category": four block points on the fixed 0-100 % axis,
// each the equally weighted mean of the personal block rates of the same
// persons (a complete run with at least 18 answered non-tie trials in every
// block) with its t-interval, a 50 % line and one faint connected line per
// person (dashboard, projector and device columns; never published). The
// headline is the mean of the personal differences block 4 minus block 1 in
// points with its t-interval, the paired panel reports the same difference.
// One person is a single observation, from two to nine the specification's
// small-group line, with nobody evaluable the specification's empty text. A
// separate figure "Hits on the actual weather" over its own persons (a
// complete run with at least 84 valid answers, its n in the title) with a
// 50 % line and the labelled 67.9 % of the majority rule; the projector
// shows it as the companion under the main figure. Under the figure the
// class totals per block; the neutral count of persons with a higher, equal
// or lower block 4; cards over everyone; the counts line with its reasons;
// a methods block on the dashboard. No exclusion for low accuracy or a
// falling curve; a flat curve is drawn as it is.
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import { WP_STRUCTURE, WP_THRESHOLDS } from "./taskMetadata"
import { wpBlockCounts, wpCurveQualifies, wpDirectionCounts, wpWeatherQualifies } from "./weatherPredictionLogic"
import { WP_MAJORITY_RULE_PCT } from "./weatherPredictionMaterials"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

const labels = {
    block1: `${LABEL_PREFIX}.wpBlock1`,
    block2: `${LABEL_PREFIX}.wpBlock2`,
    block3: `${LABEL_PREFIX}.wpBlock3`,
    block4: `${LABEL_PREFIX}.wpBlock4`,
    blockAxis: `${LABEL_PREFIX}.wpBlockAxis`,
    chance: `${LABEL_PREFIX}.wpChance`,
    majorityRule: `${LABEL_PREFIX}.wpMajorityRule`,
    weatherTitle: `${LABEL_PREFIX}.wpWeatherTitle`,
    majorityTitle: `${LABEL_PREFIX}.wpMajorityTitle`,
    omissions: `${LABEL_PREFIX}.wpOmissions`,
    tieSun: `${LABEL_PREFIX}.wpTieSun`,
    medianRt: `${LABEL_PREFIX}.wpMedianRt`,
    countsTitle: `${LABEL_PREFIX}.wpCountsTitle`,
    countsAnswered: `${LABEL_PREFIX}.wpCountsAnswered`,
    countsOmissions: `${LABEL_PREFIX}.wpCountsOmissions`,
    countsTieSun: `${LABEL_PREFIX}.wpCountsTieSun`,
    countsTieRain: `${LABEL_PREFIX}.wpCountsTieRain`,
    countsTieNone: `${LABEL_PREFIX}.wpCountsTieNone`,
    reasonRepeat: `${LABEL_PREFIX}.wpReasonRepeat`,
    reasonAborted: `${LABEL_PREFIX}.wpReasonAborted`,
    reasonInterrupted: `${LABEL_PREFIX}.wpReasonInterrupted`,
    reasonTooFew: `${LABEL_PREFIX}.wpReasonTooFew`,
    methodsTitle: `${LABEL_PREFIX}.wpMethodsTitle`,
    curvePersons: `${LABEL_PREFIX}.wpCurvePersons`,
    weatherPersons: `${LABEL_PREFIX}.wpWeatherPersons`,
    completeRuns: `${LABEL_PREFIX}.wpCompleteRuns`,
    tooFewRuns: `${LABEL_PREFIX}.wpTooFewRuns`,
    endedRuns: `${LABEL_PREFIX}.wpEndedRuns`,
    interruptedRuns: `${LABEL_PREFIX}.wpInterruptedRuns`,
    interruptedHidden: `${LABEL_PREFIX}.wpInterruptedHidden`,
    interruptedBlur: `${LABEL_PREFIX}.wpInterruptedBlur`,
    interruptedWindow: `${LABEL_PREFIX}.wpInterruptedWindow`,
    repeatRuns: `${LABEL_PREFIX}.wpRepeatRuns`,
    reloadRuns: `${LABEL_PREFIX}.wpReloadRuns`,
    omissionsTotal: `${LABEL_PREFIX}.wpOmissionsTotal`,
    technicalTotal: `${LABEL_PREFIX}.wpTechnicalTotal`,
    earlyTotal: `${LABEL_PREFIX}.wpEarlyTotal`,
    durationMedian: `${LABEL_PREFIX}.wpDurationMedian`,
    rtMedian: `${LABEL_PREFIX}.wpRtMedian`
}

// a difference of two percentages, -100 to +100 points
const pointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })
const BLOCK_LABELS = [labels.block1, labels.block2, labels.block3, labels.block4]
const CHANCE = { id: "chance", value: 50, label: "Chance (50 %)", labelKey: labels.chance }

// every run of the session: those in the class results and those the quality rule left out
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run but the repeats (counted on their own line)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const sumOf = (rows: ReadonlyArray<Record<string, unknown>>, key: string) => rows.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)

const median = (values: number[]): number | null => (values.length > 0 ? computeMedianOf(values) : null)

// a complete run that misses the curve: fewer than 18 answered non-tie trials in a block
const tooFew = (summary: Record<string, unknown>) => summary.complete === true && summary.curveEvaluable !== true

// the task's sentence: how many persons of the curve chose the more frequent
// category more often, equally often or less often in block 4 than in
// block 1 (from two persons; a description, never a test)
export function weatherPredictionAnnotations(summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const direction = wpDirectionCounts(summaries)
    if (direction.count < 2) return []
    return [{
        id: "direction",
        key: `${PRESENTER_PREFIX}.annotations.weather_prediction_direction`,
        params: { higher: direction.higher, equal: direction.equal, lower: direction.lower, count: direction.count },
        tone: "note"
    }]
}

export const weatherPredictionPresenter: PresenterTaskDefinition = {
    heroValue: pointsValue(),
    qualifies: wpCurveQualifies,
    plot: {
        connection: "ordered",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.wpMajority" }),
        series: [1, 2, 3, 4].map((block) => field(`b${block}`, `majB${block}`, `Block ${block}`, percentValue({ decimals: 1 }), BLOCK_LABELS[block - 1])),
        // the paired panel: block 4 minus block 1 (the headline)
        pairedSeries: [0, 3],
        paired: { value: pointsValue() },
        references: [CHANCE],
        xAxisLabel: { label: "Block of 28 predictions", labelKey: labels.blockAxis },
        // every person's four block values as a faint connected line
        individualLines: true,
        // the specification's figure title instead of the generic "Condition means with 95% CI"
        title: { label: "Choice of the more frequent category", labelKey: labels.majorityTitle }
    },
    cards: [
        field("omissions", "omissions", "No prediction in time per person (of 112)", countValue({ decimals: 1, max: WP_STRUCTURE.MAIN_TRIALS }), labels.omissions, {
            everyone: true,
            getValue: (summary) => (summary.complete === true ? getNumericValue(summary, "omissions") : null)
        }),
        field("tieSun", "tie0110", "Sun predicted on the two 50/50 combinations (share of the answers)", percentValue({ decimals: 1 }), labels.tieSun, {
            everyone: true,
            getValue: (summary) => {
                if (summary.complete !== true) return null
                const parts = [summary.tie0110, summary.tie1001].map((value) => (typeof value === "string" ? value.split("|").map(Number) : []))
                const sun = parts.reduce((sum, part) => sum + (Number.isFinite(part[0]) ? part[0] : 0), 0)
                const rain = parts.reduce((sum, part) => sum + (Number.isFinite(part[1]) ? part[1] : 0), 0)
                return sun + rain > 0 ? (sun / (sun + rain)) * 100 : null
            }
        }),
        field("medianRt", "medianRtMs", "Answer time (median per person)", msValue(), labels.medianRt)
    ],
    emptyKey: `${PRESENTER_PREFIX}.emptyStates.weather_prediction`,
    allExcludedKey: `${PRESENTER_PREFIX}.emptyStates.weather_prediction`,
    smallGroupNote: true,
    smallGroupLimit: WP_THRESHOLDS.SMALL_GROUP_LIMIT,
    singleObservationNote: true,
    smallGroupKey: `${PRESENTER_PREFIX}.smallGroupNotes.weather_prediction`,
    annotate: ({ summaries }) => weatherPredictionAnnotations(summaries),
    supplementary: [{
        id: "weather",
        title: "Hits on the actual weather",
        titleKey: labels.weatherTitle,
        descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.weather_prediction_weather`,
        qualifies: wpWeatherQualifies,
        plot: {
            connection: "ordered",
            domain: "percent",
            value: percentValue({ decimals: 0, axisLabelKey: "axes.wpWeather" }),
            series: [1, 2, 3, 4].map((block) => field(`w${block}`, `weatherB${block}`, `Block ${block}`, percentValue({ decimals: 1 }), BLOCK_LABELS[block - 1])),
            // the figure's n stands in its title; no "n" row and no axis
            // title under the blocks (the main figure above names them), so
            // the figure keeps some height on a 1280 x 720 projector
            references: [
                CHANCE,
                { id: "majorityRule", value: WP_MAJORITY_RULE_PCT, label: "Majority rule: 67.9 % over all 112", labelKey: labels.majorityRule }
            ]
        },
        // the line under the figure: what the majority rule is
        legendKey: `${PRESENTER_PREFIX}.supplementaryLegends.weather_prediction_weather`,
        // kept with its own text while nobody has 84 valid answers
        emptyKey: `${PRESENTER_PREFIX}.emptyStates.weather_prediction_weather`,
        keepEmpty: (summaries) => summaries.length > 0
    }],
    // the weather figure under the main figure on the projector
    projectorCompanion: "weather",
    levelCounts: {
        title: "Predictions per block (class totals)",
        titleKey: labels.countsTitle,
        descriptionKey: `${PRESENTER_PREFIX}.levelCountsDescriptions.weather_prediction`,
        columns: [1, 2, 3, 4].map((block) => ({ id: `b${block}`, label: `Block ${block}`, labelKey: BLOCK_LABELS[block - 1] })),
        rows: [
            { id: "answered", label: "Answered (with a more frequent category)", labelKey: labels.countsAnswered, getValues: (summary) => wpBlockCounts(summary).answeredNonTie },
            { id: "omissions", label: "No prediction in time", labelKey: labels.countsOmissions, getValues: (summary) => wpBlockCounts(summary).omissions },
            { id: "tieSun", label: "50/50: Sun", labelKey: labels.countsTieSun, getValues: (summary) => wpBlockCounts(summary).tieSun },
            { id: "tieRain", label: "50/50: Rain", labelKey: labels.countsTieRain, getValues: (summary) => wpBlockCounts(summary).tieRain },
            { id: "tieNone", label: "50/50: none", labelKey: labels.countsTieNone, getValues: (summary) => wpBlockCounts(summary).tieNone }
        ]
    },
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the first participation counts
        { id: "repeat", label: "repeated on the same device", labelKey: labels.reasonRepeat, matches: (summary) => summary.repeat === true },
        { id: "aborted", label: "ended early", labelKey: labels.reasonAborted, matches: (summary) => summary.aborted === true },
        { id: "interrupted", label: "interrupted", labelKey: labels.reasonInterrupted, matches: (summary) => summary.interrupted === true },
        // the rest: complete runs without a learning curve
        { id: "tooFew", label: "fewer than 18 non-tie answers in a block", labelKey: labels.reasonTooFew, matches: (summary) => summary.aborted !== true && summary.interrupted !== true && summary.repeat !== true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: labels.methodsTitle,
        descriptionKey: `${PRESENTER_PREFIX}.methodsDescriptions.weather_prediction`,
        rows: [
            { id: "curvePersons", label: "Persons in the learning curve (complete, at least 18 answered non-tie trials in every block)", labelKey: labels.curvePersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(wpCurveQualifies).length }) },
            { id: "weatherPersons", label: "Persons in the weather figure (complete, at least 84 answered predictions)", labelKey: labels.weatherPersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(wpWeatherQualifies).length }) },
            { id: "complete", label: "Complete runs (all 112 predictions shown)", labelKey: labels.completeRuns, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.complete === true).length }) },
            { id: "tooFew", label: "… of them with fewer than 18 answered non-tie trials in a block", labelKey: labels.tooFewRuns, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter(tooFew).length }) },
            { id: "ended", label: "Runs ended with End task (no learning curve)", labelKey: labels.endedRuns, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.aborted === true).length }) },
            { id: "interrupted", label: "Interrupted runs (in no figure)", labelKey: labels.interruptedRuns, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.interrupted === true).length }) },
            { id: "hidden", label: "… page in the background", labelKey: labels.interruptedHidden, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.interrupted === true && summary.interruptReason === "hidden").length }) },
            { id: "blur", label: "… another window in front", labelKey: labels.interruptedBlur, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.interrupted === true && summary.interruptReason === "blur").length }) },
            { id: "window", label: "… window size, zoom or pinch zoom changed", labelKey: labels.interruptedWindow, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.interrupted === true && (summary.interruptReason === "width" || summary.interruptReason === "zoom" || summary.interruptReason === "pinch")).length }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: labels.repeatRuns, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true).length }) },
            { id: "reloads", label: "… of them restarts after a reload", labelKey: labels.reloadRuns, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true && summary.reloadRestart === true).length }) },
            { id: "omissions", label: "Predictions without an answer within 2.5 s (runs in the class results)", labelKey: labels.omissionsTotal, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, "omissions") }) },
            { id: "technical", label: "Technically invalid trials (the trial on screen at an interruption)", labelKey: labels.technicalTotal, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "technicalCount") }) },
            { id: "early", label: "Presses within 150 ms of the cards or while the other key was held (ignored)", labelKey: labels.earlyTotal, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "earlyPresses") }) },
            { id: "duration", label: "Duration of the complete runs from the first prediction, median (minutes)", labelKey: labels.durationMedian, value: numberValue({ decimals: 1 }), compute: (runs) => {
                const minutes = firstRuns(runs).filter((summary) => summary.complete === true && isFiniteNumber(summary.durationSec)).map((summary) => (summary.durationSec as number) / 60)
                return { amount: median(minutes), count: minutes.length }
            } },
            { id: "rt", label: "Answer time, median of the persons' medians (ms)", labelKey: labels.rtMedian, value: msValue(), compute: (runs) => {
                const values = runs.counted.filter((summary) => summary.complete === true && isFiniteNumber(summary.medianRtMs)).map((summary) => summary.medianRtMs as number)
                return { amount: median(values), count: values.length }
            } }
        ]
    }
}
