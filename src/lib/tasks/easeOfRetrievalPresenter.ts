// The instructor presenter of ease of retrieval (ease_of_retrieval,
// v0.17.4). Between-subjects: the versions "3 examples" and "8 examples"
// (retrievalGroup, assigned by the server) compared on two outcomes, each
// with its own denominator: the momentary self-rating Y and, as the
// manipulation check, the ease of recall L, both as means on a fixed 1-7
// axis with bars, t-intervals per version and Welch's interval for the
// difference three minus eight in scale points (none with a version under
// two answers). A version without an answer shows only the other version's
// value with the specification's empty text of that outcome; equal means
// are a valid difference of 0. Under the comparison the recall per version
// (counted by the server's assignment): the platform's flow counts, the
// answers given, the keywords entered, the required number reached, the
// recall time, the three reasons for moving on, the interruptions and the
// fixed-label view "self-rating, only runs without an interruption", which
// never replaces the main comparison. The methods block (dashboard only)
// counts the runs per language and warns when a session mixes them. No
// score combines the numbers; nothing is ranked.
import type { PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { countValue, DESIGN_PREFIX, getNumericValue, isFiniteNumber, LABEL_PREFIX, numberValue, percentValue, scalePointsValue } from "./presenterKit"
import { materialLanguageGroupTableRows, materialLanguageMethodRows } from "./material/presenterRows"

const DESIGN = `${DESIGN_PREFIX}.ease_of_retrieval`
const METHODS = "pages.instructorSession.results.presenter"

// a rating 1-7 (null when skipped or not reached)
const ratingOf = (summary: Record<string, unknown>, key: string): number | null => {
    const value = getNumericValue(summary, key)
    return value !== null && value >= 1 && value <= 7 ? value : null
}

const ratingValue = (axisLabelKey: string) => numberValue({ decimals: 2, axisLabelKey })

const directionKeys = (outcome: "self" | "ease") => ({
    positive: `${DESIGN}.direction.${outcome}.positive`,
    zero: `${DESIGN}.direction.${outcome}.zero`,
    negative: `${DESIGN}.direction.${outcome}.negative`,
    always: `${DESIGN}.direction.${outcome}.always`
})

const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
const runsInLanguage = (runs: PresenterRuns, language: "de" | "en") => allRuns(runs).filter((summary) => summary.language === language).length

export const easeOfRetrievalPresenter: PresenterTaskDefinition = {
    heroValue: numberValue({ decimals: 2 }),
    plot: null,
    cards: [],
    groups: {
        factorKey: "retrievalGroup",
        levels: [
            { id: "three", label: "3 examples", labelKey: `${DESIGN}.levels.three.name` },
            { id: "eight", label: "8 examples", labelKey: `${DESIGN}.levels.eight.name` }
        ],
        outcomes: [
            {
                id: "self",
                label: "Momentary self-rating (1–7)",
                labelKey: `${LABEL_PREFIX}.easeOfRetrievalSelf`,
                value: ratingValue("axes.easeOfRetrievalSelf"),
                getValue: (summary) => ratingOf(summary, "selfRating"),
                statistic: "mean",
                difference: { label: "3 minus 8 examples", labelKey: `${LABEL_PREFIX}.easeOfRetrievalDifference`, value: scalePointsValue({ signed: true }) },
                plot: { domain: "scale", range: { min: 1, max: 7 }, bars: true },
                emptyKey: `${DESIGN}.empty.self`,
                scopeKey: `${DESIGN}.scope.self`,
                directionKeys: directionKeys("self")
            },
            {
                id: "ease",
                label: "Ease of recall (1–7)",
                labelKey: `${LABEL_PREFIX}.easeOfRetrievalEase`,
                value: ratingValue("axes.easeOfRetrievalEase"),
                getValue: (summary) => ratingOf(summary, "easeRating"),
                statistic: "mean",
                difference: { label: "3 minus 8 examples", labelKey: `${LABEL_PREFIX}.easeOfRetrievalDifference`, value: scalePointsValue({ signed: true }) },
                plot: { domain: "scale", range: { min: 1, max: 7 }, bars: true },
                emptyKey: `${DESIGN}.empty.ease`,
                scopeKey: `${DESIGN}.scope.ease`,
                directionKeys: directionKeys("ease")
            }
        ],
        // the difference is three minus eight (the second level minus the first)
        differenceBetween: ["eight", "three"],
        captionKey: `${DESIGN}.caption`,
        projectorFigures: true,
        table: {
            title: "Recall per version",
            titleKey: `${LABEL_PREFIX}.easeOfRetrievalTableTitle`,
            descriptionKey: `${DESIGN}.table.description`,
            builtIn: ["assigned", "started", "startedNotCompleted", "completed", "excluded"],
            projector: false,
            rows: [
                { id: "selfGiven", label: "Self-rating given", labelKey: `${LABEL_PREFIX}.easeOfRetrievalSelfGiven`, statistic: "count", getValue: (summary) => ratingOf(summary, "selfRating") !== null },
                { id: "easeGiven", label: "Ease rating given", labelKey: `${LABEL_PREFIX}.easeOfRetrievalEaseGiven`, statistic: "count", getValue: (summary) => ratingOf(summary, "easeRating") !== null },
                { id: "filled", label: "Keywords entered (mean)", labelKey: `${LABEL_PREFIX}.easeOfRetrievalFilled`, statistic: "mean", value: numberValue({ decimals: 1 }), getValue: (summary) => getNumericValue(summary, "filledCount") },
                { id: "quota", label: "Required number reached", labelKey: `${LABEL_PREFIX}.easeOfRetrievalQuota`, statistic: "share", value: percentValue({ decimals: 0 }), getValue: (summary) => (typeof summary.quotaReached === "boolean" ? summary.quotaReached : null) },
                { id: "recallTime", label: "Recall time (mean, s; at most 120)", labelKey: `${LABEL_PREFIX}.easeOfRetrievalRecallTime`, statistic: "mean", value: numberValue({ decimals: 1 }), getValue: (summary) => { const ms = getNumericValue(summary, "retrievalMs"); return ms === null ? null : ms / 1000 } },
                { id: "allFilled", label: "Moved on with every field filled", labelKey: `${LABEL_PREFIX}.easeOfRetrievalAllFilled`, statistic: "share", value: percentValue({ decimals: 0 }), getValue: (summary) => (typeof summary.continueReason === "string" ? summary.continueReason === "allFilled" : null) },
                { id: "nothingMore", label: "Moved on early (“I can't think of anything else right now”)", labelKey: `${LABEL_PREFIX}.easeOfRetrievalNothingMore`, statistic: "share", value: percentValue({ decimals: 0 }), getValue: (summary) => (typeof summary.continueReason === "string" ? summary.continueReason === "nothingMore" : null) },
                { id: "timeUp", label: "Time ran out", labelKey: `${LABEL_PREFIX}.easeOfRetrievalTimeUp`, statistic: "share", value: percentValue({ decimals: 0 }), getValue: (summary) => (typeof summary.continueReason === "string" ? summary.continueReason === "timeUp" : null) },
                { id: "interrupted", label: "Recall interrupted (hidden page or other window; marked, not excluded)", labelKey: `${LABEL_PREFIX}.easeOfRetrievalInterrupted`, statistic: "share", value: percentValue({ decimals: 0 }), getValue: (summary) => (typeof summary.retrievalInterrupted === "boolean" ? summary.retrievalInterrupted : null) },
                { id: "selfUninterrupted", label: "Self-rating, only runs without an interruption (mean; supplementary)", labelKey: `${LABEL_PREFIX}.easeOfRetrievalSelfUninterrupted`, statistic: "mean", value: numberValue({ decimals: 2 }), getValue: (summary) => (summary.retrievalInterrupted === false ? ratingOf(summary, "selfRating") : null) },
                ...materialLanguageGroupTableRows("ease_of_retrieval", {
                    de: { id: "runsDe", label: "Runs with the German material (eor-de-1)", labelKey: `${LABEL_PREFIX}.easeOfRetrievalRunsDe`, statistic: "count", getValue: (summary) => summary.language === "de" },
                    en: { id: "runsEn", label: "Runs with the English material (eor-en-1)", labelKey: `${LABEL_PREFIX}.easeOfRetrievalRunsEn`, statistic: "count", getValue: (summary) => summary.language === "en" }
                })
            ]
        }
    },
    // dashboard only: the runs per language (repeats included, unlike the
    // table's counted runs, hence their own labels) and repeats; a warning
    // when a session mixes the two material versions (they are pooled)
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.easeOfRetrievalMethodsTitle`,
        descriptionKey: `${METHODS}.methodsDescriptions.ease_of_retrieval`,
        rows: [
            ...materialLanguageMethodRows("ease_of_retrieval", {
                de: { id: "runsDe", label: "All runs with the German material (eor-de-1), repeats included", labelKey: `${LABEL_PREFIX}.easeOfRetrievalAllRunsDe`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "de") }) },
                en: { id: "runsEn", label: "All runs with the English material (eor-en-1), repeats included", labelKey: `${LABEL_PREFIX}.easeOfRetrievalAllRunsEn`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "en") }) }
            }),
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: `${LABEL_PREFIX}.easeOfRetrievalRepeats`, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true).length }) },
            { id: "interruptions", label: "Interruptions during the recall, summed over the counted runs (hidden page or other window)", labelKey: `${LABEL_PREFIX}.easeOfRetrievalInterruptions`, value: countValue(), compute: (runs) => ({ amount: runs.counted.reduce((sum, summary) => sum + (isFiniteNumber(summary.interruptionCount) ? summary.interruptionCount : 0), 0) }) }
        ],
        warnings: [
            { id: "mixedLanguages", key: `${METHODS}.methodsWarnings.ease_of_retrieval_mixedLanguages`, when: (runs) => runsInLanguage(runs, "de") > 0 && runsInLanguage(runs, "en") > 0 }
        ]
    }
}
