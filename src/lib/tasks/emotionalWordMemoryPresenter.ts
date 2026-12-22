// The class view of the emotional word memory task (emotional_word_memory,
// v0.18.8). The headline: the equal-weighted class mean of the personal
// differences negative minus tool words, in percentage points with a
// t-interval bounded to -100 ... +100 (none at n = 1), over the complete
// runs (the list and the digits without an interruption, a confirmed
// recall; an empty confirmed recall counts as 0 %). The figure: the three
// groups' recalled shares as bars on a fixed 0-100 % axis over exactly these
// persons (n under every bar), one faint line per person over the three
// groups (dashboard and projector, never published). The header: three
// paired measures over the same persons, the main contrast first and the
// two descriptive comparisons ("Descriptive comparison: …") stacked beside
// it on the projector (Lane Q3 followLayout "stack"); the order is fixed,
// nothing picks the largest contrast. The specification's second line
// (unknown entries, repetitions, recalls finished early) under the figure,
// its empty text, the platform's small-group line, the resolution sentence
// after the reveal; the counts line with its reasons and a methods block
// with the runs per material language and the mixed-language warning on the
// dashboard (the warning only when the figures really pool both pools:
// comparable runs in both languages); after the reveal the share of the
// class that recalled each word (one block of rows per material language;
// rows of a language without runs stay empty). The projector's panel "Show
// the word groups" gets the material languages of the counted runs that
// reached the list (Lane Q2 panelData; a skipped run saw no word). No
// ranking of persons, no p-values, no automatic choice of a contrast.

import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, LABEL_PREFIX, msValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import { ewmLanguagesOf, ewmTableItemId, ewmWordValues, isEwmComparable } from "./emotionalWordMemoryLogic"
import { EWM_CATEGORIES, EWM_MATERIALS, ewmTargets, type EwmCategory } from "./emotionalWordMemoryMaterials"
import { EWM_MATERIAL_VERSIONS, EWM_TIMING } from "./taskMetadata"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PRESENTER = "pages.instructorSession.results.presenter"

// a difference of two shares lies between -100 and +100 points
const pointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })
const shareValue = () => percentValue({ decimals: 1 })

const qualifies = (summary: Record<string, unknown>) => isEwmComparable(summary)
// every run but the repeats (counted on their own line)
const runsWithoutRepeats = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat !== true)
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
const sum = (rows: Array<Record<string, unknown>>, key: string) => rows.reduce((total, summary) => total + (getNumericValue(summary, key) ?? 0), 0)
const count = (rows: Array<Record<string, unknown>>, test: (summary: Record<string, unknown>) => boolean) => rows.filter(test).length
function medianOf(values: number[], decimals = 0): { amount: number | null; count: number } {
    return values.length > 0 ? { amount: Number(computeMedianOf(values).toFixed(decimals)), count: values.length } : { amount: null, count: 0 }
}
function meanOf(values: number[]): { amount: number | null; count: number } {
    return values.length > 0 ? { amount: Number((values.reduce((total, value) => total + value, 0) / values.length).toFixed(1)), count: values.length } : { amount: null, count: 0 }
}
const numbersOf = (rows: Array<Record<string, unknown>>, key: string) => rows.map((summary) => getNumericValue(summary, key)).filter((value): value is number => value !== null)

const listInterrupted = (summary: Record<string, unknown>) => summary.studyInterrupted === true && summary.interruptPhase !== "digits"
// the run saw words of its pool (skipped runs and ends before the list did not)
const reachedList = (summary: Record<string, unknown>) => (getNumericValue(summary, "wordsShown") ?? 0) > 0
const digitsInterrupted = (summary: Record<string, unknown>) => summary.studyInterrupted === true && summary.interruptPhase === "digits"

// The specification's second line: unknown entries (intrusions, the
// practice words included), repetitions and recalls finished early with
// their median actual duration, over the counted complete runs (one short
// row, so the projector's figure keeps its height)
export function emotionalWordMemoryAnnotations(summaries: Array<Record<string, unknown>>): PresenterAnnotation[] {
    const runs = summaries.filter(qualifies)
    if (runs.length === 0) return []
    const early = runs.filter((summary) => summary.recallEndedEarly === true)
    const earlyMs = numbersOf(early, "recallMs")
    return [{
        id: "entries",
        key: `${PRESENTER}.annotations.emotional_word_memory_entries`,
        tone: "note",
        params: {
            intrusions: sum(runs, "unknownEntries") + sum(runs, "practiceWordEntries"),
            repetitions: sum(runs, "repetitions"),
            early: early.length,
            earlySeconds: earlyMs.length > 0 ? Math.round(computeMedianOf(earlyMs) / 1000) : 0
        }
    }]
}

const SERIES: Record<EwmCategory, { id: string; key: string; label: string; labelKey: string }> = {
    neg: { id: "neg", key: "negPct", label: "Negative / threat", labelKey: `${LABEL_PREFIX}.ewmNegative` },
    tool: { id: "tool", key: "toolPct", label: "Neutral / tools", labelKey: `${LABEL_PREFIX}.ewmTool` },
    mixed: { id: "mixed", key: "mixedPct", label: "Neutral / mixed", labelKey: `${LABEL_PREFIX}.ewmMixed` }
}

const TAGS: Record<EwmCategory, { tag: string; tagKey: string }> = {
    neg: { tag: "negative / threat", tagKey: `${LABEL_PREFIX}.ewmTagNegative` },
    tool: { tag: "neutral / tools", tagKey: `${LABEL_PREFIX}.ewmTagTool` },
    mixed: { tag: "neutral / mixed", tagKey: `${LABEL_PREFIX}.ewmTagMixed` }
}

// the 72 rows of the dashboard's table: the German pool, then the English one
const TABLE_ITEMS = (["de", "en"] as const).flatMap((language) => ewmTargets(EWM_MATERIALS[language]).map((word, index) => {
    const category = EWM_CATEGORIES[Math.floor(index / 12)] ?? "neg"
    return { id: ewmTableItemId(language, index + 1), label: word, lang: language, ...TAGS[category] }
}))

export const emotionalWordMemoryPresenter: PresenterTaskDefinition = {
    heroValue: pointsValue(),
    qualifies,
    plot: {
        connection: "discrete",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.ewmRecalled" }),
        series: EWM_CATEGORIES.map((category) => field(SERIES[category].id, SERIES[category].key, SERIES[category].label, shareValue(), SERIES[category].labelKey)),
        showCounts: true,
        bars: true,
        individualLines: true
    },
    pairedMeasures: {
        title: "Differences in percentage points",
        titleKey: `${LABEL_PREFIX}.ewmPairTitle`,
        emphasis: "first",
        followLayout: "stack",
        measures: [
            { id: "negTool", label: "Negative − tools", labelKey: `${LABEL_PREFIX}.ewmNegMinusTool`, seriesIds: ["tool", "neg"], value: pointsValue(), getValue: (summary) => getNumericValue(summary, "diffNegTool"), qualifies },
            { id: "negMixed", label: "Descriptive comparison: negative − mixed", labelKey: `${LABEL_PREFIX}.ewmNegMinusMixed`, seriesIds: ["mixed", "neg"], value: pointsValue(), getValue: (summary) => getNumericValue(summary, "diffNegMixed"), qualifies },
            { id: "toolMixed", label: "Descriptive comparison: tools − mixed", labelKey: `${LABEL_PREFIX}.ewmToolMinusMixed`, seriesIds: ["mixed", "tool"], value: pointsValue(), getValue: (summary) => getNumericValue(summary, "diffToolMixed"), qualifies }
        ]
    },
    cards: [],
    emptyKey: `${PRESENTER}.emptyStates.emotional_word_memory`,
    allExcludedKey: `${PRESENTER}.emptyStates.emotional_word_memory`,
    // the platform's line "Very small groups – ..." at two to four values
    smallGroupNote: true,
    singleObservationNote: true,
    annotate: ({ summaries }) => emotionalWordMemoryAnnotations(summaries),
    afterRevealNoteKey: `${PRESENTER}.afterRevealNotes.emotional_word_memory`,
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the first participation counts
        { id: "repeat", label: "started before on the same device", labelKey: `${LABEL_PREFIX}.ewmReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "skipped", labelKey: `${LABEL_PREFIX}.ewmReasonSkipped`, matches: (summary) => summary.skipped === true },
        { id: "aborted", label: "ended early", labelKey: `${LABEL_PREFIX}.ewmReasonAborted`, matches: (summary) => summary.aborted === true },
        // the list or the digits (the methods block counts them apart); short
        // labels keep the projector's reasons line to one row
        { id: "interrupted", label: "list or digits interrupted", labelKey: `${LABEL_PREFIX}.ewmReasonInterrupted`, matches: (summary) => summary.studyInterrupted === true }
    ],
    itemOverview: {
        title: "Words one by one",
        titleKey: `${LABEL_PREFIX}.ewmWordsTitle`,
        descriptionKey: `${PRESENTER}.itemOverviewDescriptions.emotional_word_memory`,
        itemHeader: { label: "Word", labelKey: `${LABEL_PREFIX}.ewmWord` },
        columns: [{ id: "recalled", label: "Recalled (%)", labelKey: `${LABEL_PREFIX}.ewmRecalledColumn` }],
        value: percentValue({ decimals: 0 }),
        items: TABLE_ITEMS,
        qualifies,
        readValues: ewmWordValues,
        // a one-language class sees only its words (v0.18.13)
        hideEmptyRows: true
    },
    // the material languages of the counted runs that reached the list, for the panel's word groups
    panelData: (runs) => ({ languages: ewmLanguagesOf(runs.counted.filter(reachedList)) }),
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.ewmMethodsTitle`,
        descriptionKey: `${PRESENTER}.methodsDescriptions.emotional_word_memory`,
        rows: [
            { id: "validPersons", label: "Persons in the comparison (list, digits and recall complete; the headline and all three bars)", labelKey: `${LABEL_PREFIX}.ewmValidPersons`, value: countValue(), compute: (runs) => ({ amount: count(runs.counted, qualifies) }) },
            ...materialLanguageMethodRows("emotional_word_memory", {
                de: { id: "runsDe", label: `Runs with the German material (${EWM_MATERIAL_VERSIONS.de})`, labelKey: `${LABEL_PREFIX}.ewmRunsDe`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), (summary) => summary.language === "de") }) },
                en: { id: "runsEn", label: `Runs with the English material (${EWM_MATERIAL_VERSIONS.en})`, labelKey: `${LABEL_PREFIX}.ewmRunsEn`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), (summary) => summary.language === "en") }) }
            }),
            { id: "emptyRecalls", label: "Confirmed recalls without any word (valid, 0 %)", labelKey: `${LABEL_PREFIX}.ewmEmptyRecalls`, value: countValue(), compute: (runs) => ({ amount: count(runs.counted, (summary) => qualifies(summary) && summary.entryCount === 0) }) },
            { id: "endedEarly", label: "Recalls finished early with “Finish recall” (valid, flagged)", labelKey: `${LABEL_PREFIX}.ewmEndedEarly`, value: countValue(), compute: (runs) => ({ amount: count(runs.counted, (summary) => qualifies(summary) && summary.recallEndedEarly === true) }) },
            { id: "earlyMs", label: `… their actual recall time in ms, median (plan ${(EWM_TIMING.RECALL_MS / 1000).toFixed(0)} s = ${EWM_TIMING.RECALL_MS.toLocaleString("en-GB")} ms)`, labelKey: `${LABEL_PREFIX}.ewmEarlyMs`, value: msValue({ decimals: 0, grouping: true }), compute: (runs) => medianOf(numbersOf(runs.counted.filter((summary) => qualifies(summary) && summary.recallEndedEarly === true), "recallMs")) },
            { id: "entries", label: "Accepted entries per person, mean", labelKey: `${LABEL_PREFIX}.ewmEntries`, value: countValue({ decimals: 1 }), compute: (runs) => meanOf(numbersOf(runs.counted.filter(qualifies), "entryCount")) },
            { id: "unknown", label: "Unknown entries (intrusions) other than practice words, total", labelKey: `${LABEL_PREFIX}.ewmUnknown`, value: countValue(), compute: (runs) => ({ amount: sum(runs.counted.filter(qualifies), "unknownEntries") }) },
            { id: "practiceWords", label: "Practice words entered in the main recall, total", labelKey: `${LABEL_PREFIX}.ewmPracticeWords`, value: countValue(), compute: (runs) => ({ amount: sum(runs.counted.filter(qualifies), "practiceWordEntries") }) },
            { id: "repetitions", label: "Repetitions (a word entered again, refused), total", labelKey: `${LABEL_PREFIX}.ewmRepetitions`, value: countValue(), compute: (runs) => ({ amount: sum(runs.counted.filter(qualifies), "repetitions") }) },
            { id: "remainders", label: "Several words left in the field at the end (not counted), total", labelKey: `${LABEL_PREFIX}.ewmRemainders`, value: countValue(), compute: (runs) => ({ amount: sum(runs.counted.filter(qualifies), "invalidRemainder") }) },
            { id: "parityAnswered", label: "Digits answered in the even/odd task, mean per person (of 10; no score)", labelKey: `${LABEL_PREFIX}.ewmParityAnswered`, value: countValue({ decimals: 1 }), compute: (runs) => meanOf(numbersOf(runs.counted.filter(qualifies), "parityAnswered")) },
            { id: "parityCorrect", label: "… of them correct, mean per person", labelKey: `${LABEL_PREFIX}.ewmParityCorrect`, value: countValue({ decimals: 1 }), compute: (runs) => meanOf(numbersOf(runs.counted.filter(qualifies), "parityCorrect")) },
            { id: "recallHidden", label: "Runs with the page hidden during the recall (recorded only)", labelKey: `${LABEL_PREFIX}.ewmRecallHidden`, value: countValue(), compute: (runs) => ({ amount: count(runs.counted.filter(qualifies), (summary) => (getNumericValue(summary, "recallHiddenCount") ?? 0) > 0) }) },
            { id: "blur", label: "Runs with another window in front during the list or the digits (recorded only)", labelKey: `${LABEL_PREFIX}.ewmBlur`, value: countValue(), compute: (runs) => ({ amount: count(runs.counted.filter(qualifies), (summary) => (getNumericValue(summary, "blurCount") ?? 0) > 0) }) },
            { id: "endPauses", label: "Runs with “End task” opened during the list or the digits and then continued (held at a word or digit boundary; valid)", labelKey: `${LABEL_PREFIX}.ewmEndPauses`, value: countValue(), compute: (runs) => ({ amount: count(runs.counted.filter(qualifies), (summary) => (getNumericValue(summary, "endPauses") ?? 0) > 0) }) },
            { id: "listInterrupted", label: "Runs with the word list interrupted (a hidden page or a word not shown in time; own result only, in no figure)", labelKey: `${LABEL_PREFIX}.ewmListInterrupted`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), listInterrupted) }) },
            { id: "digitsInterrupted", label: "Runs with the digit task interrupted (a hidden page or a digit not shown in time; own result only, in no figure)", labelKey: `${LABEL_PREFIX}.ewmDigitsInterrupted`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), digitsInterrupted) }) },
            { id: "skipped", label: "Skipped at the start", labelKey: `${LABEL_PREFIX}.ewmSkipped`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), (summary) => summary.skipped === true) }) },
            { id: "aborted", label: "Ended with “End task” (no values)", labelKey: `${LABEL_PREFIX}.ewmAborted`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), (summary) => summary.aborted === true) }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: `${LABEL_PREFIX}.ewmRepeats`, value: countValue(), compute: (runs) => ({ amount: count(allRuns(runs), (summary) => summary.repeat === true) }) },
            { id: "wordMs", label: `Measured word duration, median of the persons (plan ${EWM_TIMING.WORD_MS.toLocaleString("en-GB")} ms)`, labelKey: `${LABEL_PREFIX}.ewmWordMs`, value: msValue({ decimals: 1, grouping: true }), compute: (runs) => medianOf(numbersOf(runs.counted.filter(qualifies), "studyWordMsMedian"), 1) },
            { id: "drift", label: "Largest deviation of a word onset from the schedule, median of the persons", labelKey: `${LABEL_PREFIX}.ewmDrift`, value: msValue({ decimals: 1, grouping: true }), compute: (runs) => medianOf(numbersOf(runs.counted.filter(qualifies), "studyOnsetDriftMs"), 1) }
        ],
        warnings: [
            {
                id: "mixedLanguages",
                key: `${PRESENTER}.methodsWarnings.emotional_word_memory_mixedLanguages`,
                // the figures pool both pools only when both have comparable runs
                when: (runs) => {
                    const rows = runs.counted.filter(qualifies)
                    return rows.some((summary) => summary.language === "de") && rows.some((summary) => summary.language === "en")
                }
            }
        ]
    }
}
