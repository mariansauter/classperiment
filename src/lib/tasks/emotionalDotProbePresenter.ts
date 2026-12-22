// The class view of "Two Words and a Dot" (emotional_dot_probe, v0.18.9),
// a methods demonstration: the persons of the main comparison have the
// overall D (at least 16 valid correct answers per combination over both
// blocks); every value of the figure, the paired panel and the accuracy
// cards comes from exactly these persons. The headline: the class mean of
// the personal D in signed ms with its t-interval (no p-value, no
// diagnosis). The figure: congruent and incongruent RT (each person's mean
// of two side medians) with one faint line per person (dashboard and
// projector, never published); the paired panel shows the same incongruent
// minus congruent. One person: a single observation with the "one round"
// note; under 10 the small-group line; none: the specification's empty text.
// The class totals per status and congruence (5 x 2; on the projector the
// statuses run down beside the figure, 2 columns). The methods view: D
// block 1 against D block 2 (equal axes, both zero lines; a point cloud
// from 10 persons, below that the anonymous preliminary pair table, never a
// correlation) and the base RT of both blocks (equal axes, the diagonal),
// over the persons with both block values (at least 8 per combination and
// block); the D scatter is the projector's companion after the reveal.
// Cards with the accuracies, error and timeout shares, premature and
// technical trials and the block values; a methods block (dashboard) with
// the counts, the runs per material language and the warning for a session
// with both languages.
import type { PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { countValue, field, getNumericValue, LABEL_PREFIX, msValue, numberValue, percentValue } from "./presenterKit"
import { edpParsePipe, hasBlockValues, hasDotProbeD, refreshBefore, shareOfStatus, statusCountsOf } from "./emotionalDotProbeLogic"
import { EDP_MATERIAL_VERSIONS, EDP_STRUCTURE, EDP_THRESHOLDS } from "./taskMetadata"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

// signed differences with one decimal (the summaries' precision)
const signedMs = () => msValue({ signed: true, decimals: 1 })
const mainValue = (summary: Record<string, unknown>, key: string) => (typeof summary.mainTrials === "number" && summary.mainTrials > 0 ? getNumericValue(summary, key) : null)

function runsWith(runs: PresenterRuns, matches: (summary: Record<string, unknown>) => boolean): number {
    return [...runs.counted, ...runs.excluded].filter(matches).length
}
function sumOf(runs: PresenterRuns, read: (summary: Record<string, unknown>) => number | null): number {
    return runs.counted.reduce((sum, summary) => sum + (read(summary) ?? 0), 0)
}
function medianOf(runs: PresenterRuns, read: (summary: Record<string, unknown>) => number | null): { amount: number | null; count: number } {
    const values = runs.counted.map(read).filter((value): value is number => value !== null && Number.isFinite(value)).sort((a, b) => a - b)
    if (values.length === 0) return { amount: null, count: 0 }
    const middle = Math.floor(values.length / 2)
    return { amount: Number((values.length % 2 === 0 ? (values[middle - 1] + values[middle]) / 2 : values[middle]).toFixed(1)), count: values.length }
}
// the persons with both block values whose two D have the same sign, a different one, or a zero
function signCount(runs: PresenterRuns, which: "same" | "changed" | "zero"): number {
    return runs.counted.filter(hasBlockValues).filter((summary) => {
        const product = (summary.d1 as number) * (summary.d2 as number)
        if (which === "zero") return summary.d1 === 0 || summary.d2 === 0
        return which === "same" ? product > 0 : product < 0
    }).length
}
// one entry of technicalByReason (h|g|z|f|d|i)
const technicalReason = (index: number) => (summary: Record<string, unknown>) => edpParsePipe(summary.technicalByReason, 6)[index]
// answers by input method (key|mouse|touch|pen|assistive)
const inputCount = (indices: number[]) => (summary: Record<string, unknown>) => {
    const counts = edpParsePipe(summary.inputMethods, 5)
    return indices.reduce((sum, index) => sum + (counts[index] ?? 0), 0)
}
// a block's median measured word duration (wordMsMedians: block1|block2)
const wordMsOf = (block: 1 | 2) => (summary: Record<string, unknown>) => edpParsePipe(summary.wordMsMedians, 2)[block - 1]
// a block value of the persons with both block values (the scatter's persons)
const blockValue = (key: string) => (summary: Record<string, unknown>) => (hasBlockValues(summary) ? getNumericValue(summary, key) : null)
const hasMain = (summary: Record<string, unknown>) => typeof summary.mainTrials === "number" && summary.mainTrials > 0
// a run of one material language whose main trials enter the class view
// (a run skipped on the start screen, or ended in the practice, showed no
// main pair, so it counts in neither language row nor in the warning)
const mainRunIn = (language: "de" | "en") => (summary: Record<string, unknown>) => hasMain(summary) && summary.language === language

const METHODS_VIEW = { id: "methodsView", title: "Methods view: the two blocks", titleKey: `${LABEL_PREFIX}.edpMethodsView` }

export const emotionalDotProbePresenter: PresenterTaskDefinition = {
    heroValue: signedMs(),
    qualifies: hasDotProbeD,
    plot: {
        connection: "discrete",
        domain: "tight",
        value: msValue({ axisLabelKey: "axes.edpRt" }),
        series: [
            field("congruent", "congruentRt", "Dot at the emotional word (congruent)", msValue(), `${LABEL_PREFIX}.edpCongruent`),
            field("incongruent", "incongruentRt", "Dot at the neutral word (incongruent)", msValue(), `${LABEL_PREFIX}.edpIncongruent`)
        ],
        // the paired panel: incongruent minus congruent, the personal D
        individualPairs: true
    },
    cards: [
        // accuracy of the persons in the comparison, so speed and accuracy are of the same people
        field("accCongruent", "accCongruentPct", "Correct answers, dot at the emotional word (of correct, wrong and missing)", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.edpAccCongruent`),
        field("accIncongruent", "accIncongruentPct", "Correct answers, dot at the neutral word (of correct, wrong and missing)", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.edpAccIncongruent`),
        // the data quality of every run with main trials
        field("errorShare", "errorShare", "Errors per person (share of correct, wrong and missing)", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.edpErrorShare`, { everyone: true, getValue: (summary) => (hasMain(summary) ? shareOfStatus(summary, "error") : null) }),
        field("timeoutShare", "timeoutShare", "No answer within 1.5\u00a0s per person (share of correct, wrong and missing)", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.edpTimeoutShare`, { everyone: true, getValue: (summary) => (hasMain(summary) ? shareOfStatus(summary, "timeout") : null) }),
        field("premature", "prematureCount", "Answers under 150\u00a0ms per person (of at most 96 trials)", countValue({ decimals: 1, max: EDP_STRUCTURE.MAIN_TRIALS }), `${LABEL_PREFIX}.edpPremature`, { everyone: true, getValue: (summary) => mainValue(summary, "prematureCount") }),
        field("technical", "technicalCount", "Technically disturbed trials per person (of at most 96)", countValue({ decimals: 1, max: EDP_STRUCTURE.MAIN_TRIALS }), `${LABEL_PREFIX}.edpTechnical`, { everyone: true, getValue: (summary) => mainValue(summary, "technicalCount") }),
        // the block values of the persons in the block comparison
        field("d1", "d1", "Difference in block 1 (persons with both block values)", signedMs(), `${LABEL_PREFIX}.edpD1`, { everyone: true, getValue: blockValue("d1") }),
        field("d2", "d2", "Difference in block 2 (persons with both block values)", signedMs(), `${LABEL_PREFIX}.edpD2`, { everyone: true, getValue: blockValue("d2") }),
        field("base1", "baseRt1", "Base RT in block 1 (mean of the four medians)", msValue(), `${LABEL_PREFIX}.edpBase1`, { everyone: true, getValue: blockValue("baseRt1") }),
        field("base2", "baseRt2", "Base RT in block 2 (mean of the four medians)", msValue(), `${LABEL_PREFIX}.edpBase2`, { everyone: true, getValue: blockValue("baseRt2") })
    ],
    emptyKey: `${PRESENTER_PREFIX}.emptyStates.emotional_dot_probe`,
    allExcludedKey: `${PRESENTER_PREFIX}.emptyStates.emotional_dot_probe`,
    smallGroupNote: true,
    smallGroupLimit: EDP_THRESHOLDS.SMALL_GROUP_LIMIT,
    singleObservationNote: true,
    smallGroupKey: `${PRESENTER_PREFIX}.smallGroupNotes.emotional_dot_probe`,
    // one person: a single value of a single round
    heroNote: { key: `${PRESENTER_PREFIX}.heroNotes.emotional_dot_probe`, when: (metric) => metric.count === 1 },
    levelCounts: {
        title: "Trials by result (class totals)",
        titleKey: `${LABEL_PREFIX}.edpCountsTitle`,
        descriptionKey: `${PRESENTER_PREFIX}.levelCountsDescriptions.emotional_dot_probe`,
        // the statuses as the columns (on the projector they run down
        // beside the figure, the two congruences as its two columns)
        columns: [
            { id: "correct", label: "Correct", labelKey: `${LABEL_PREFIX}.edpCountCorrect` },
            { id: "error", label: "Wrong side", labelKey: `${LABEL_PREFIX}.edpCountError` },
            { id: "timeout", label: "No answer", labelKey: `${LABEL_PREFIX}.edpCountTimeout` },
            { id: "premature", label: "Too early", labelKey: `${LABEL_PREFIX}.edpCountPremature` },
            { id: "technical", label: "Technical", labelKey: `${LABEL_PREFIX}.edpCountTechnical` }
        ],
        rows: [
            { id: "congruent", label: "Congruent", labelKey: `${LABEL_PREFIX}.edpRowCongruent`, getValues: (summary) => statusCountsOf(summary, true) },
            { id: "incongruent", label: "Incongruent", labelKey: `${LABEL_PREFIX}.edpRowIncongruent`, getValues: (summary) => statusCountsOf(summary, false) }
        ]
    },
    scatters: [
        {
            id: "dBlocks",
            title: "D block 1 against D block 2",
            titleKey: `${LABEL_PREFIX}.edpScatterD`,
            descriptionKey: `${PRESENTER_PREFIX}.scatterDescriptions.emotional_dot_probe_d`,
            qualifies: hasBlockValues,
            x: { label: "D block 1", labelKey: `${LABEL_PREFIX}.edpAxisD1`, getValue: (summary) => (hasBlockValues(summary) ? summary.d1 as number : null) },
            y: { label: "D block 2", labelKey: `${LABEL_PREFIX}.edpAxisD2`, getValue: (summary) => (hasBlockValues(summary) ? summary.d2 as number : null) },
            value: signedMs(),
            equalAxes: true,
            zeroLines: true,
            minForPlot: EDP_THRESHOLDS.SCATTER_MIN,
            belowMinKey: `${PRESENTER_PREFIX}.scatterBelowMin.emotional_dot_probe`,
            emptyKey: `${PRESENTER_PREFIX}.emptyStates.emotional_dot_probe_blocks`,
            // the block text stays while runs with main trials exist
            keepEmpty: (summaries) => summaries.some(hasMain),
            disclosure: METHODS_VIEW
        },
        {
            id: "baseBlocks",
            title: "Base RT block 1 against block 2",
            titleKey: `${LABEL_PREFIX}.edpScatterBase`,
            descriptionKey: `${PRESENTER_PREFIX}.scatterDescriptions.emotional_dot_probe_base`,
            qualifies: hasBlockValues,
            x: { label: "Base RT block 1", labelKey: `${LABEL_PREFIX}.edpAxisBase1`, getValue: (summary) => (hasBlockValues(summary) ? summary.baseRt1 as number : null) },
            y: { label: "Base RT block 2", labelKey: `${LABEL_PREFIX}.edpAxisBase2`, getValue: (summary) => (hasBlockValues(summary) ? summary.baseRt2 as number : null) },
            // whole ms on the shared axis
            value: msValue({ decimals: 0 }),
            equalAxes: true,
            diagonal: true,
            minForPlot: EDP_THRESHOLDS.SCATTER_MIN,
            belowMinKey: `${PRESENTER_PREFIX}.scatterBelowMin.emotional_dot_probe`,
            disclosure: METHODS_VIEW
        }
    ],
    // after the reveal the projector shows the D scatter under the figure
    projectorCompanion: "dBlocks",
    mainResultCounts: true,
    notInMainReasons: [
        { id: "repeat", label: "task already started once on the same device", labelKey: `${LABEL_PREFIX}.edpReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "task skipped", labelKey: `${LABEL_PREFIX}.edpReasonSkipped`, matches: (summary) => summary.skipped === true },
        { id: "endedEarly", label: "task ended early", labelKey: `${LABEL_PREFIX}.edpReasonEnded`, matches: (summary) => summary.endedEarly === true },
        { id: "tooFew", label: "fewer than 16 valid correct answers in a combination", labelKey: `${LABEL_PREFIX}.edpReasonTooFew`, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.edpMethodsTitle`,
        descriptionKey: `${PRESENTER_PREFIX}.methodsDescriptions.emotional_dot_probe`,
        rows: [
            { id: "evaluable", label: "Persons with the overall D (at least 16 valid correct answers per combination)", labelKey: `${LABEL_PREFIX}.edpEvaluable`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(hasDotProbeD).length }) },
            { id: "blocks", label: "Persons with D in both blocks (at least 8 per combination and block)", labelKey: `${LABEL_PREFIX}.edpBlocksEvaluable`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(hasBlockValues).length }) },
            { id: "sameSign", label: "… of them: the same sign in both blocks", labelKey: `${LABEL_PREFIX}.edpSameSign`, value: countValue(), compute: (runs) => ({ amount: signCount(runs, "same") }) },
            { id: "changedSign", label: "… of them: the sign changed", labelKey: `${LABEL_PREFIX}.edpChangedSign`, value: countValue(), compute: (runs) => ({ amount: signCount(runs, "changed") }) },
            { id: "zeroSign", label: "… of them: a value of exactly 0", labelKey: `${LABEL_PREFIX}.edpZeroSign`, value: countValue(), compute: (runs) => ({ amount: signCount(runs, "zero") }) },
            ...materialLanguageMethodRows("emotional_dot_probe", {
                de: { id: "runsDe", label: `Runs with the German material (${EDP_MATERIAL_VERSIONS.de})`, labelKey: `${LABEL_PREFIX}.edpRunsDe`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, mainRunIn("de")) }) },
                en: { id: "runsEn", label: `Runs with the English material (${EDP_MATERIAL_VERSIONS.en})`, labelKey: `${LABEL_PREFIX}.edpRunsEn`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, mainRunIn("en")) }) }
            }),
            { id: "skipped", label: "Tasks skipped on the start screen", labelKey: `${LABEL_PREFIX}.edpSkippedRuns`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.skipped === true) }) },
            { id: "ended", label: "Tasks ended early (at the break or a pause; no difference value)", labelKey: `${LABEL_PREFIX}.edpEndedRuns`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.endedEarly === true) }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: `${LABEL_PREFIX}.edpRepeats`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.repeat === true) }) },
            { id: "mainTotal", label: "Main trials of all counted runs", labelKey: `${LABEL_PREFIX}.edpMainTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, (summary) => getNumericValue(summary, "mainTrials")) }) },
            { id: "correctTotal", label: "Correct answers (150 to 1500\u00a0ms, technically intact)", labelKey: `${LABEL_PREFIX}.edpCorrectTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, (summary) => getNumericValue(summary, "correctCount")) }) },
            { id: "errorTotal", label: "Wrong side", labelKey: `${LABEL_PREFIX}.edpErrorTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, (summary) => getNumericValue(summary, "errorCount")) }) },
            { id: "timeoutTotal", label: "No answer within 1.5\u00a0s", labelKey: `${LABEL_PREFIX}.edpTimeoutTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, (summary) => getNumericValue(summary, "timeoutCount")) }) },
            { id: "prematureTotal", label: "Too early (under 150\u00a0ms; counted apart)", labelKey: `${LABEL_PREFIX}.edpPrematureTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, (summary) => getNumericValue(summary, "prematureCount")) }) },
            { id: "technicalTotal", label: "Technically disturbed (never replaced)", labelKey: `${LABEL_PREFIX}.edpTechnicalTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, (summary) => getNumericValue(summary, "technicalCount")) }) },
            { id: "hidden", label: "… of them: page in the background", labelKey: `${LABEL_PREFIX}.edpHiddenTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, technicalReason(0)) }) },
            { id: "geometry", label: "… of them: window size, orientation, zoom or pinch zoom changed", labelKey: `${LABEL_PREFIX}.edpGeometryTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, (summary) => (technicalReason(1)(summary) ?? 0) + (technicalReason(2)(summary) ?? 0)) }) },
            { id: "frames", label: "… of them: a frame over 1.5 median frames from the cross to the dot, or the word pair a frame off its plan", labelKey: `${LABEL_PREFIX}.edpFrameTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, (summary) => (technicalReason(3)(summary) ?? 0) + (technicalReason(4)(summary) ?? 0)) }) },
            { id: "probeInterval", label: "… of them: the dot's first frame over 1.5 median frames", labelKey: `${LABEL_PREFIX}.edpProbeTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, technicalReason(5)) }) },
            { id: "earlyPresses", label: "Presses during the cross and the words (ignored)", labelKey: `${LABEL_PREFIX}.edpEarlyTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, (summary) => getNumericValue(summary, "earlyPresses")) }) },
            { id: "blurs", label: "Window left the front during a block (counted only)", labelKey: `${LABEL_PREFIX}.edpBlurTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, (summary) => getNumericValue(summary, "windowBlurs")) }) },
            { id: "refresh1", label: "Frames per second before block 1, median of the persons", labelKey: `${LABEL_PREFIX}.edpRefresh1`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs, (summary) => refreshBefore(summary, 1)) },
            { id: "refresh2", label: "Frames per second before block 2, median of the persons", labelKey: `${LABEL_PREFIX}.edpRefresh2`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs, (summary) => refreshBefore(summary, 2)) },
            { id: "wordMs1", label: "Measured word-pair duration in block 1, median of the persons' medians (plan: 500\u00a0ms in whole frames)", labelKey: `${LABEL_PREFIX}.edpWordMs1`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs, wordMsOf(1)) },
            { id: "wordMs2", label: "Measured word-pair duration in block 2, median of the persons' medians (plan: 500\u00a0ms in whole frames)", labelKey: `${LABEL_PREFIX}.edpWordMs2`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs, wordMsOf(2)) },
            { id: "inputKey", label: "Answers with the keys F and J", labelKey: `${LABEL_PREFIX}.edpInputKey`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, inputCount([0])) }) },
            { id: "inputTouch", label: "Answers by touch", labelKey: `${LABEL_PREFIX}.edpInputTouch`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, inputCount([2])) }) },
            { id: "inputPointer", label: "Answers with a mouse or a pen", labelKey: `${LABEL_PREFIX}.edpInputPointer`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, inputCount([1, 3, 4])) }) }
        ],
        warnings: [
            {
                id: "mixedLanguages",
                key: `${PRESENTER_PREFIX}.methodsWarnings.emotional_dot_probe_mixedLanguages`,
                when: (runs) => runsWith(runs, mainRunIn("de")) > 0 && runsWith(runs, mainRunIn("en")) > 0
            }
        ]
    }
}
