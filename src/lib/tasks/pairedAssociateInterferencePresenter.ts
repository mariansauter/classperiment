// The class view of Proactive and retroactive interference: A–B, A–C word
// pairs (paired_associate_interference, v0.19.1). Every part below rests on
// the same persons, the comparable runs (isPaiComparable: complete, not
// repeated, ended, skipped or interrupted, at least one entry, at least four
// valid questions in every cell), except the final question's card, which
// counts every complete counted run, and the four rows of the final question
// in the methods block, which count the same runs as that card.
//
// The headline: the class mean of the personal retroactive interference
// (first list: cue word only there minus cue word in both lists), points
// with a t-interval bounded to -100 ... +100 (none at n = 1). The header:
// two paired measures over the same persons, retroactive first and
// proactive (second list, the same contrast) as the follow measure; the
// methods description and the teaching note say not to compare them by
// size. The figure: four bars on a fixed 0-100 % axis in two groups (first
// list asked, second list asked; control left, overlap right) with n under
// every bar and one faint line per person (dashboard and projector, never
// published). Cards: the overall share right, the share who reported
// repeated words after the test (Wilson) and the time to confirm. The side
// table "Kinds of answers" (dashboard and the projector's side panel)
// counts the valid answers per cell as right, the other list's word,
// another word and no answer; its rows and the two annotations (the share
// of overlap errors that were the other list's word, the direction counts)
// read only comparable runs, because the platform passes them every
// counted run. The platform's empty and single-observation states, the
// task's small-group line from 2 to 19 persons, the counts line with its
// reasons and a methods block (dashboard only) with the runs per material
// language and the mixed-language warning. No benchmark, no ranking of
// persons, no p-values.

import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import {
    isPaiComparable,
    paiDirectionCounts,
    paiKindCounts,
    paiOverallPercent,
    paiOverlapErrors,
    paiTimingMarks,
    paiTooFewValid,
    type PaiAbortPhase,
    type PaiCell
} from "./pairedAssociateInterferenceLogic"
import { PAI_MATERIAL_VERSIONS, PAI_STRUCTURE, PAI_TIMING } from "./taskMetadata"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PRESENTER = "pages.instructorSession.results.presenter"

// a difference of two shares lies between -100 and +100 points
const pointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })
const shareValue = () => percentValue({ decimals: 1 })

const qualifies = (summary: Record<string, unknown>) => isPaiComparable(summary)
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run but the repeats (counted on their own line)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const comparableRuns = (runs: PresenterRuns) => runs.counted.filter(qualifies)
// the final question's card and its methods rows: the complete runs in the
// class results (an interrupted list or no entry stays out, as in the card)
const finalQuestionRuns = (runs: PresenterRuns) => runs.counted.filter((summary) => summary.complete === true)
const sumOf = (rows: ReadonlyArray<Record<string, unknown>>, key: string) => rows.reduce((total, summary) => total + (getNumericValue(summary, key) ?? 0), 0)
const countOf = (rows: ReadonlyArray<Record<string, unknown>>, test: (summary: Record<string, unknown>) => boolean) => rows.filter(test).length
const numbersOf = (rows: ReadonlyArray<Record<string, unknown>>, key: string) => rows.map((summary) => getNumericValue(summary, key)).filter((value): value is number => value !== null)
function medianOf(values: number[], decimals = 0): { amount: number | null; count: number } {
    return values.length > 0 ? { amount: Number(computeMedianOf(values).toFixed(decimals)), count: values.length } : { amount: null, count: 0 }
}
function meanOf(values: number[]): { amount: number | null; count: number } {
    return values.length > 0 ? { amount: Number((values.reduce((total, value) => total + value, 0) / values.length).toFixed(1)), count: values.length } : { amount: null, count: 0 }
}

// the side table's rows: the valid answers of a cell by kind, comparable runs only
const kindsOf = (cell: PaiCell) => (summary: Record<string, unknown>): Array<number | null> => (qualifies(summary) ? paiKindCounts(summary, cell) : [null, null, null, null])

// The task's lines under the figure, for every snapshot (the combined class
// and each device group), over the comparable runs among the counted ones:
// the share of the errors on overlap cues (valid L1Ü + L2Ü questions not
// answered right) that were the other list's word, and from two persons the
// direction counts (a description, never a test)
export function pairedAssociateInterferenceAnnotations(summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const annotations: PresenterAnnotation[] = []
    const { errors, others } = paiOverlapErrors(summaries)
    if (errors > 0) {
        annotations.push({
            id: "otherList",
            key: `${PRESENTER}.annotations.paired_associate_interference_errors`,
            params: { share: Math.round((others / errors) * 100), others, errors },
            tone: "note"
        })
    }
    const retro = paiDirectionCounts(summaries, "riDiff")
    const pro = paiDirectionCounts(summaries, "piDiff")
    if (retro.count >= 2) {
        annotations.push({
            id: "direction",
            key: `${PRESENTER}.annotations.paired_associate_interference_direction`,
            params: { a: retro.fewer, b: retro.equal, c: retro.more, d: pro.fewer, e: pro.equal, f: pro.more },
            tone: "note"
        })
    }
    return annotations
}

const ABORT_PHASES: ReadonlyArray<{ phase: PaiAbortPhase; label: string; labelKey: string }> = [
    { phase: "practice", label: "… in the practice", labelKey: `${LABEL_PREFIX}.paiAbortedPractice` },
    { phase: "list1", label: "… during the first list", labelKey: `${LABEL_PREFIX}.paiAbortedList1` },
    { phase: "break", label: "… in the break between the lists", labelKey: `${LABEL_PREFIX}.paiAbortedBreak` },
    { phase: "list2", label: "… during the second list", labelKey: `${LABEL_PREFIX}.paiAbortedList2` },
    { phase: "test1", label: "… during the questions about the first list", labelKey: `${LABEL_PREFIX}.paiAbortedTest1` },
    { phase: "test2", label: "… during the questions about the second list", labelKey: `${LABEL_PREFIX}.paiAbortedTest2` }
]

const VERSION_ROWS = [
    { level: "0", label: "Persons in the comparison with version 1 of the word pairs", labelKey: `${LABEL_PREFIX}.paiVersion1` },
    { level: "1", label: "… with version 2", labelKey: `${LABEL_PREFIX}.paiVersion2` },
    { level: "2", label: "… with version 3", labelKey: `${LABEL_PREFIX}.paiVersion3` },
    { level: "3", label: "… with version 4", labelKey: `${LABEL_PREFIX}.paiVersion4` }
] as const

export const pairedAssociateInterferencePresenter: PresenterTaskDefinition = {
    heroValue: pointsValue(),
    qualifies,
    plot: {
        connection: "discrete",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.paiCorrect" }),
        series: [
            field("l1Control", "l1ControlPct", "only in list 1", shareValue(), `${LABEL_PREFIX}.paiOnlyList1`),
            field("l1Overlap", "l1OverlapPct", "also in list 2", shareValue(), `${LABEL_PREFIX}.paiAlsoList2`),
            field("l2Control", "l2ControlPct", "only in list 2", shareValue(), `${LABEL_PREFIX}.paiOnlyList2`),
            field("l2Overlap", "l2OverlapPct", "also in list 1", shareValue(), `${LABEL_PREFIX}.paiAlsoList1`)
        ],
        // two groups side by side (no overlay), the control left
        groups: [
            { id: "list1", label: "First list asked", labelKey: `${LABEL_PREFIX}.paiGroupList1`, seriesIds: ["l1Control", "l1Overlap"] },
            { id: "list2", label: "Second list asked", labelKey: `${LABEL_PREFIX}.paiGroupList2`, seriesIds: ["l2Control", "l2Overlap"] }
        ],
        bars: true,
        showCounts: true,
        individualLines: true,
        title: { label: "Second words remembered correctly", labelKey: `${LABEL_PREFIX}.paiPlotTitle` }
    },
    pairedMeasures: {
        title: "Differences in percentage points (one list only − both lists)",
        titleKey: `${LABEL_PREFIX}.paiPairTitle`,
        emphasis: "first",
        measures: [
            { id: "retroactive", label: "Retroactive interference (first list)", labelKey: `${LABEL_PREFIX}.paiRetroactive`, seriesIds: ["l1Overlap", "l1Control"], value: pointsValue(), getValue: (summary) => getNumericValue(summary, "riDiff"), qualifies },
            { id: "proactive", label: "Proactive interference (second list)", labelKey: `${LABEL_PREFIX}.paiProactive`, seriesIds: ["l2Overlap", "l2Control"], value: pointsValue(), getValue: (summary) => getNumericValue(summary, "piDiff"), qualifies }
        ]
    },
    cards: [
        field("overall", "correctCounts", "Correct overall (all 20 questions)", shareValue(), `${LABEL_PREFIX}.paiOverallCorrect`, {
            getValue: (summary) => (qualifies(summary) ? paiOverallPercent(summary) : null)
        }),
        // the share of "yes" among the answered final questions of every
        // complete counted run (Wilson); asked after the test, so the test
        // itself can prompt it: never a measure of noticing during study
        field("noticed", "noticedRepeat", "Repeated words reported (asked after the test)", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.paiNoticedCard`, {
            proportion: true,
            everyone: true,
            getValue: (summary) => {
                if (summary.complete !== true) return null
                if (summary.noticedRepeat === "yes") return 100
                return summary.noticedRepeat === "no" || summary.noticedRepeat === "unsure" ? 0 : null
            }
        }),
        field("answerTime", "medianAnswerMs", "Time to confirm (median per person)", msValue(), `${LABEL_PREFIX}.paiAnswerTime`, {
            getValue: (summary) => (qualifies(summary) ? getNumericValue(summary, "medianAnswerMs") : null)
        })
    ],
    // the specification's empty text (no comparable run, or every run left out)
    emptyKey: `${PRESENTER}.emptyStates.paired_associate_interference`,
    allExcludedKey: `${PRESENTER}.emptyStates.paired_associate_interference`,
    // the specification's line from 2 to 19 persons in the comparison; one
    // person is a single observation
    smallGroupNote: true,
    smallGroupLimit: PAI_STRUCTURE.SMALL_GROUP_LIMIT,
    singleObservationNote: true,
    smallGroupKey: `${PRESENTER}.smallGroupNotes.paired_associate_interference`,
    annotate: ({ summaries }) => pairedAssociateInterferenceAnnotations(summaries),
    levelCounts: {
        title: "Kinds of answers",
        titleKey: `${LABEL_PREFIX}.paiKindsTitle`,
        descriptionKey: `${PRESENTER}.levelCountsDescriptions.paired_associate_interference`,
        columns: [
            { id: "correct", label: "correct", labelKey: `${LABEL_PREFIX}.paiKindCorrect` },
            { id: "otherList", label: "word from the other list", labelKey: `${LABEL_PREFIX}.paiKindOtherList` },
            { id: "otherWord", label: "other word", labelKey: `${LABEL_PREFIX}.paiKindOtherWord` },
            { id: "none", label: "no answer", labelKey: `${LABEL_PREFIX}.paiKindNone` }
        ],
        // the four cells with the figure's bar labels: short enough for the
        // projector, where the platform turns these rows into columns
        rows: [
            { id: "A", label: "only in list 1", labelKey: `${LABEL_PREFIX}.paiOnlyList1`, getValues: kindsOf("A") },
            { id: "B", label: "also in list 2", labelKey: `${LABEL_PREFIX}.paiAlsoList2`, getValues: kindsOf("B") },
            { id: "C", label: "only in list 2", labelKey: `${LABEL_PREFIX}.paiOnlyList2`, getValues: kindsOf("C") },
            { id: "D", label: "also in list 1", labelKey: `${LABEL_PREFIX}.paiAlsoList1`, getValues: kindsOf("D") }
        ]
    },
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the first participation counts
        { id: "repeat", label: "already started on this device", labelKey: `${LABEL_PREFIX}.paiReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "skipped", labelKey: `${LABEL_PREFIX}.paiReasonSkipped`, matches: (summary) => summary.skipped === true },
        { id: "aborted", label: "ended early", labelKey: `${LABEL_PREFIX}.paiReasonAborted`, matches: (summary) => summary.aborted === true },
        { id: "interrupted", label: "study list interrupted", labelKey: `${LABEL_PREFIX}.paiReasonInterrupted`, matches: (summary) => summary.studyInterrupted === true },
        { id: "noEntries", label: "no entry", labelKey: `${LABEL_PREFIX}.paiReasonNoEntry`, matches: (summary) => summary.noEntries === true },
        { id: "tooFewValid", label: "too few valid questions", labelKey: `${LABEL_PREFIX}.paiReasonTooFew`, matches: paiTooFewValid }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.paiMethodsTitle`,
        descriptionKey: `${PRESENTER}.methodsDescriptions.paired_associate_interference`,
        rows: [
            { id: "validPersons", label: "Persons in the comparison (both lists without interruption, at least four valid questions in each of the four conditions; the headline, the figure and the table)", labelKey: `${LABEL_PREFIX}.paiValidPersons`, value: countValue(), compute: (runs) => ({ amount: comparableRuns(runs).length }) },
            ...materialLanguageMethodRows("paired_associate_interference", {
                de: { id: "runsDe", label: `Runs with the German material (${PAI_MATERIAL_VERSIONS.de})`, labelKey: `${LABEL_PREFIX}.paiRunsDe`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.language === "de") }) },
                en: { id: "runsEn", label: `Runs with the English material (${PAI_MATERIAL_VERSIONS.en})`, labelKey: `${LABEL_PREFIX}.paiRunsEn`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.language === "en") }) }
            }),
            ...VERSION_ROWS.map((row) => ({ id: `version${Number(row.level) + 1}`, label: row.label, labelKey: row.labelKey, value: countValue(), compute: (runs: PresenterRuns) => ({ amount: countOf(comparableRuns(runs), (summary) => summary.pairRotation === row.level) }) })),
            { id: "riExact", label: "Retroactive interference with exact answers only (no typo pass), mean in points", labelKey: `${LABEL_PREFIX}.paiRiExact`, value: pointsValue(), compute: (runs) => meanOf(numbersOf(comparableRuns(runs), "riDiffExact")) },
            { id: "piExact", label: "Proactive interference with exact answers only (no typo pass), mean in points", labelKey: `${LABEL_PREFIX}.paiPiExact`, value: pointsValue(), compute: (runs) => meanOf(numbersOf(comparableRuns(runs), "piDiffExact")) },
            { id: "fuzzy", label: "Right answers only through the typo pass (one letter off), total", labelKey: `${LABEL_PREFIX}.paiFuzzy`, value: countValue(), compute: (runs) => ({ amount: sumOf(comparableRuns(runs), "fuzzyHits") }) },
            { id: "otherL1", label: "Answers from the other list in the questions about the first list, total", labelKey: `${LABEL_PREFIX}.paiOtherL1`, value: countValue(), compute: (runs) => ({ amount: sumOf(comparableRuns(runs), "otherListL1") }) },
            { id: "otherL2", label: "… in the questions about the second list, total", labelKey: `${LABEL_PREFIX}.paiOtherL2`, value: countValue(), compute: (runs) => ({ amount: sumOf(comparableRuns(runs), "otherListL2") }) },
            { id: "shownWords", label: "Other words shown in the run, total", labelKey: `${LABEL_PREFIX}.paiShownWords`, value: countValue(), compute: (runs) => ({ amount: sumOf(comparableRuns(runs), "shownWordEntries") }) },
            { id: "unknown", label: "Words not shown in the run or ambiguous typos, total", labelKey: `${LABEL_PREFIX}.paiUnknown`, value: countValue(), compute: (runs) => ({ amount: sumOf(comparableRuns(runs), "unknownEntries") }) },
            { id: "noAnswer", label: "No answer (“Don’t know”, or nothing to score at the time-out), total", labelKey: `${LABEL_PREFIX}.paiNoAnswer`, value: countValue(), compute: (runs) => ({ amount: sumOf(comparableRuns(runs), "omissions") }) },
            { id: "timeouts", label: "Questions that reached the 12-second limit, total", labelKey: `${LABEL_PREFIX}.paiTimeouts`, value: countValue(), compute: (runs) => ({ amount: sumOf(comparableRuns(runs), "timeouts") }) },
            { id: "remainders", label: "… with several words in the field (not scored), total", labelKey: `${LABEL_PREFIX}.paiRemainders`, value: countValue(), compute: (runs) => ({ amount: sumOf(comparableRuns(runs), "remainders") }) },
            { id: "finalYes", label: "Final question (complete runs in the class results): yes", labelKey: `${LABEL_PREFIX}.paiFinalYes`, value: countValue(), compute: (runs) => ({ amount: countOf(finalQuestionRuns(runs), (summary) => summary.noticedRepeat === "yes") }) },
            { id: "finalNo", label: "… no", labelKey: `${LABEL_PREFIX}.paiFinalNo`, value: countValue(), compute: (runs) => ({ amount: countOf(finalQuestionRuns(runs), (summary) => summary.noticedRepeat === "no") }) },
            { id: "finalUnsure", label: "… not sure", labelKey: `${LABEL_PREFIX}.paiFinalUnsure`, value: countValue(), compute: (runs) => ({ amount: countOf(finalQuestionRuns(runs), (summary) => summary.noticedRepeat === "unsure") }) },
            { id: "finalNone", label: "… without an answer", labelKey: `${LABEL_PREFIX}.paiFinalNone`, value: countValue(), compute: (runs) => ({ amount: countOf(finalQuestionRuns(runs), (summary) => summary.noticedRepeat !== "yes" && summary.noticedRepeat !== "no" && summary.noticedRepeat !== "unsure") }) },
            { id: "technical", label: "Technical questions (the page was hidden during a question; in no denominator), total", labelKey: `${LABEL_PREFIX}.paiTechnical`, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "technicalQuestions") }) },
            { id: "interruptedL1", label: "Runs with the first study list interrupted (own result only, in no figure)", labelKey: `${LABEL_PREFIX}.paiInterruptedL1`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.studyInterrupted === true && summary.interruptPhase === "list1") }) },
            { id: "interruptedL2", label: "… the second study list", labelKey: `${LABEL_PREFIX}.paiInterruptedL2`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.studyInterrupted === true && summary.interruptPhase === "list2") }) },
            { id: "latePairs", label: "Pairs with a timing deviation over 0.5 s (counted, never excluded), total", labelKey: `${LABEL_PREFIX}.paiLatePairs`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).reduce((total, summary) => total + paiTimingMarks(summary), 0) }) },
            { id: "skipped", label: "Skipped at the start", labelKey: `${LABEL_PREFIX}.paiSkipped`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.skipped === true) }) },
            { id: "aborted", label: "Ended with “End task” (no values)", labelKey: `${LABEL_PREFIX}.paiAborted`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.aborted === true) }) },
            ...ABORT_PHASES.map((row) => ({ id: `aborted_${row.phase}`, label: row.label, labelKey: row.labelKey, value: countValue(), compute: (runs: PresenterRuns) => ({ amount: countOf(firstRuns(runs), (summary) => summary.aborted === true && summary.abortPhase === row.phase) }) })),
            { id: "noEntries", label: "Complete runs without any entry (out of the comparison)", labelKey: `${LABEL_PREFIX}.paiNoEntries`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.noEntries === true) }) },
            { id: "tooFew", label: "Complete runs with fewer than four valid questions in a condition (kept, out of the comparison)", labelKey: `${LABEL_PREFIX}.paiTooFew`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), paiTooFewValid) }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: `${LABEL_PREFIX}.paiRepeats`, value: countValue(), compute: (runs) => ({ amount: countOf(allRuns(runs), (summary) => summary.repeat === true) }) },
            { id: "blur", label: "Runs with another window in front during the lists or the questions (recorded only)", labelKey: `${LABEL_PREFIX}.paiBlur`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => (getNumericValue(summary, "blurCount") ?? 0) > 0) }) },
            { id: "endPauses", label: "Runs with “End task” opened and then continued (held after a pair or a question; valid)", labelKey: `${LABEL_PREFIX}.paiEndPauses`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => (getNumericValue(summary, "endPauses") ?? 0) > 0) }) },
            { id: "practice", label: "Practice questions answered right, mean per person (of 2)", labelKey: `${LABEL_PREFIX}.paiPractice`, value: numberValue({ decimals: 1 }), compute: (runs) => meanOf(numbersOf(comparableRuns(runs), "practiceCorrect")) },
            { id: "break", label: "Break between the lists, median of the persons (s)", labelKey: `${LABEL_PREFIX}.paiBreak`, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(numbersOf(comparableRuns(runs), "breakMs").map((ms) => ms / 1000), 1) },
            { id: "pairMs", label: `Measured pair duration, median of the persons (plan ${PAI_TIMING.PAIR_MS.toLocaleString("en-GB")} ms)`, labelKey: `${LABEL_PREFIX}.paiPairMs`, value: msValue({ decimals: 1, grouping: true }), compute: (runs) => medianOf(numbersOf(comparableRuns(runs), "pairMsMedian"), 1) },
            { id: "drift", label: "Largest deviation of a pair onset from its due time, median of the persons", labelKey: `${LABEL_PREFIX}.paiDrift`, value: msValue({ decimals: 1, grouping: true }), compute: (runs) => medianOf(numbersOf(comparableRuns(runs), "onsetDriftMs"), 1) },
            { id: "answerTime", label: "Time to a confirmed word, median of the persons' medians (ms)", labelKey: `${LABEL_PREFIX}.paiAnswerMedian`, value: msValue({ grouping: true }), compute: (runs) => medianOf(numbersOf(comparableRuns(runs), "medianAnswerMs")) },
            { id: "duration", label: "Duration of the comparable runs, median (minutes)", labelKey: `${LABEL_PREFIX}.paiDuration`, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(comparableRuns(runs).filter((summary) => isFiniteNumber(summary.durationSec)).map((summary) => (summary.durationSec as number) / 60), 1) }
        ],
        warnings: [
            {
                id: "mixedLanguages",
                key: `${PRESENTER}.methodsWarnings.paired_associate_interference_mixedLanguages`,
                // the figures pool both pools only when both have comparable runs
                when: (runs) => {
                    const rows = comparableRuns(runs)
                    return rows.some((summary) => summary.language === "de") && rows.some((summary) => summary.language === "en")
                }
            }
        ]
    }
}
