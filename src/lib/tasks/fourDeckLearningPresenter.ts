// The instructor presenter of Four decks: learning from gains and losses
// (four_deck_learning, v0.18.11). The main figure "Choices from the deck
// types C and D": five block points on the fixed 0-100 % axis, each the mean
// of the personal shares of the same persons (a complete first run) with its
// t-interval, a 50 % line and one faint connected line per person
// (dashboard, projector and device columns; never published). The headline
// is the mean of the personal learning values block 5 minus block 1 in
// percentage points (an own unit key, never the game's "points") with its
// t-interval; the paired panel reports the same difference. Beside the curve
// always the frequencies of the four types: a companion figure with the
// share of the 100 choices per type (a 25 % line for an even choice; the
// projector shows it under the main figure) and the class totals per block
// and type (the side panel shows four type columns). The
// neutral count of persons with a higher, equal or lower block 5; cards for
// the net choice score, the final score, the extra losses and the switches;
// the counts line with its reasons; a methods block on the dashboard (runs
// ended early with their recorded decisions, repeats, resumes, feedback
// replays, pause lines, durations, choice times as description only). One
// person is a single observation, two to nine the small-group line, nobody
// the specification's empty text. Zero differences and falling curves stay
// visible.
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { fdlBlockTypeCounts, fdlCurveQualifies, fdlDirectionCounts } from "./fourDeckLearningLogic"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue } from "./presenterKit"
import { FDL_MATERIAL_VERSION, FDL_SMALL_GROUP_LIMIT, FDL_STRUCTURE } from "./taskMetadata"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"
// the learning value's own unit ("Prozentpunkte"): the generic "Pkt." would
// read like the game's points
const PERCENTAGE_POINTS_UNIT_KEY = `${PRESENTER_PREFIX}.units.fdlPercentagePoints`
// the game's points ("Spielpunkte")
const GAME_POINTS_UNIT_KEY = `${PRESENTER_PREFIX}.units.fdlGamePoints`

const labels = {
    block1: `${LABEL_PREFIX}.fdlBlock1`,
    block2: `${LABEL_PREFIX}.fdlBlock2`,
    block3: `${LABEL_PREFIX}.fdlBlock3`,
    block4: `${LABEL_PREFIX}.fdlBlock4`,
    block5: `${LABEL_PREFIX}.fdlBlock5`,
    blockAxis: `${LABEL_PREFIX}.fdlBlockAxis`,
    half: `${LABEL_PREFIX}.fdlHalf`,
    curveTitle: `${LABEL_PREFIX}.fdlCurveTitle`,
    typeA: `${LABEL_PREFIX}.fdlTypeA`,
    typeB: `${LABEL_PREFIX}.fdlTypeB`,
    typeC: `${LABEL_PREFIX}.fdlTypeC`,
    typeD: `${LABEL_PREFIX}.fdlTypeD`,
    typesTitle: `${LABEL_PREFIX}.fdlTypesTitle`,
    even: `${LABEL_PREFIX}.fdlEven`,
    netScore: `${LABEL_PREFIX}.fdlNetScore`,
    finalPoints: `${LABEL_PREFIX}.fdlFinalPoints`,
    totalLoss: `${LABEL_PREFIX}.fdlTotalLoss`,
    switches: `${LABEL_PREFIX}.fdlSwitches`,
    countsTitle: `${LABEL_PREFIX}.fdlCountsTitle`,
    reasonRepeat: `${LABEL_PREFIX}.fdlReasonRepeat`,
    reasonAborted: `${LABEL_PREFIX}.fdlReasonAborted`,
    reasonIncomplete: `${LABEL_PREFIX}.fdlReasonIncomplete`,
    methodsTitle: `${LABEL_PREFIX}.fdlMethodsTitle`,
    curvePersons: `${LABEL_PREFIX}.fdlCurvePersons`,
    endedRuns: `${LABEL_PREFIX}.fdlEndedRuns`,
    endedMedian: `${LABEL_PREFIX}.fdlEndedMedian`,
    endedFewest: `${LABEL_PREFIX}.fdlEndedFewest`,
    endedMost: `${LABEL_PREFIX}.fdlEndedMost`,
    repeatRuns: `${LABEL_PREFIX}.fdlRepeatRuns`,
    resumedRuns: `${LABEL_PREFIX}.fdlResumedRuns`,
    feedbackPauses: `${LABEL_PREFIX}.fdlFeedbackPauses`,
    choiceInterruptions: `${LABEL_PREFIX}.fdlChoiceInterruptions`,
    pausePrompts: `${LABEL_PREFIX}.fdlPausePrompts`,
    runsDe: `${LABEL_PREFIX}.fdlRunsDe`,
    runsEn: `${LABEL_PREFIX}.fdlRunsEn`,
    runsOther: `${LABEL_PREFIX}.fdlRunsOther`,
    durationMedian: `${LABEL_PREFIX}.fdlDurationMedian`,
    choiceMedian: `${LABEL_PREFIX}.fdlChoiceMedian`
}

// a difference of two shares, -100 to +100 percentage points
const percentagePointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "percentage points", unitLabelKey: PERCENTAGE_POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })
const gamePointsValue = (options?: { signed?: boolean }) => numberValue({ decimals: 0, grouping: true, unitLabel: "game points", unitLabelKey: GAME_POINTS_UNIT_KEY, ...(options?.signed ? { signed: true } : {}) })
const BLOCK_LABELS = [labels.block1, labels.block2, labels.block3, labels.block4, labels.block5]
const TYPE_LABELS = [labels.typeA, labels.typeB, labels.typeC, labels.typeD]

// every run of the session: those in the class results and those the quality rule left out
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run but the repeats (counted on their own line)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const sumOf = (rows: ReadonlyArray<Record<string, unknown>>, key: string) => rows.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)
const median = (values: number[]): number | null => (values.length > 0 ? computeMedianOf(values) : null)
// the decisions recorded by the runs ended with "End task"
const endedDecisions = (runs: PresenterRuns) => firstRuns(runs).filter((summary) => summary.aborted === true).map((summary) => getNumericValue(summary, "decisions") ?? 0)

// the task's sentence: how many persons of the curve chose more often,
// equally often or less often from C and D in block 5 than in block 1 (from
// two persons; a description, never a test)
export function fourDeckLearningAnnotations(summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const direction = fdlDirectionCounts(summaries)
    if (direction.count < 2) return []
    return [{
        id: "direction",
        key: `${PRESENTER_PREFIX}.annotations.four_deck_learning_direction`,
        params: { higher: direction.higher, equal: direction.equal, lower: direction.lower, count: direction.count },
        tone: "note"
    }]
}

export const fourDeckLearningPresenter: PresenterTaskDefinition = {
    heroValue: percentagePointsValue(),
    qualifies: fdlCurveQualifies,
    plot: {
        connection: "ordered",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.fdlFavourable" }),
        series: [1, 2, 3, 4, 5].map((block) => field(`b${block}`, `pctB${block}`, `Block ${block}`, percentValue({ decimals: 1 }), BLOCK_LABELS[block - 1])),
        // the paired panel: block 5 minus block 1 (the headline)
        pairedSeries: [0, 4],
        paired: { value: percentagePointsValue() },
        references: [{ id: "half", value: 50, label: "Half from C and D", labelKey: labels.half }],
        xAxisLabel: { label: "Block of 20 decisions", labelKey: labels.blockAxis },
        // every person's five block shares as a faint connected line
        individualLines: true,
        // the figure's own title instead of the generic one
        title: { label: "Choices from the deck types C and D", labelKey: labels.curveTitle }
    },
    cards: [
        field("netScore", "netScore", "Net choice score: C+D minus A+B (of 100 decisions)", numberValue({ signed: true, decimals: 1, bounds: { min: -100, max: 100 } }), labels.netScore),
        field("finalPoints", "finalPoints", "Final score", gamePointsValue(), labels.finalPoints),
        field("totalLoss", "totalLoss", "Extra losses received", gamePointsValue(), labels.totalLoss),
        field("switches", "switches", "Switches between decks (of 99)", countValue({ decimals: 1, max: FDL_STRUCTURE.DECISIONS - 1 }), labels.switches)
    ],
    emptyKey: `${PRESENTER_PREFIX}.emptyStates.four_deck_learning`,
    allExcludedKey: `${PRESENTER_PREFIX}.emptyStates.four_deck_learning`,
    smallGroupNote: true,
    smallGroupLimit: FDL_SMALL_GROUP_LIMIT,
    singleObservationNote: true,
    smallGroupKey: `${PRESENTER_PREFIX}.smallGroupNotes.four_deck_learning`,
    annotate: ({ summaries }) => fourDeckLearningAnnotations(summaries),
    supplementary: [{
        id: "types",
        title: "Choices per deck type",
        titleKey: labels.typesTitle,
        descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.four_deck_learning_types`,
        // the same persons as the curve
        qualifies: fdlCurveQualifies,
        plot: {
            connection: "discrete",
            domain: "percent",
            value: percentValue({ decimals: 0, axisLabelKey: "axes.fdlTypeShare" }),
            // a count of the 100 decisions is its percent
            series: (["A", "B", "C", "D"] as const).map((type, index) => field(`t${type}`, `n${type}`, type, percentValue({ decimals: 1 }), TYPE_LABELS[index])),
            bars: true,
            references: [{ id: "even", value: 25, label: "Even choice", labelKey: labels.even }]
        },
        // the line under the figure: the four types in words
        legendKey: `${PRESENTER_PREFIX}.supplementaryLegends.four_deck_learning_types`
    }],
    // the frequencies always stand beside the curve: under it on the projector
    projectorCompanion: "types",
    levelCounts: {
        title: "Choices per block and deck type (class totals)",
        titleKey: labels.countsTitle,
        descriptionKey: `${PRESENTER_PREFIX}.levelCountsDescriptions.four_deck_learning`,
        // the blocks as the categories, the four types as the rows: the
        // projector's side panel turns the table round, so it shows the
        // blocks down and only four type columns across
        columns: [1, 2, 3, 4, 5].map((block) => ({ id: `b${block}`, label: `Block ${block}`, labelKey: BLOCK_LABELS[block - 1] })),
        rows: (["A", "B", "C", "D"] as const).map((type, index) => ({
            id: type,
            label: type,
            labelKey: TYPE_LABELS[index],
            getValues: (summary: Record<string, unknown>) => fdlBlockTypeCounts(summary).map((counts) => (counts ? counts[index] : null))
        }))
    },
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the first participation counts
        { id: "repeat", label: "repeated on the same device", labelKey: labels.reasonRepeat, matches: (summary) => summary.repeat === true },
        { id: "aborted", label: "ended early (decisions recorded)", labelKey: labels.reasonAborted, matches: (summary) => summary.aborted === true },
        { id: "incomplete", label: "fewer than 100 decisions", labelKey: labels.reasonIncomplete, matches: (summary) => summary.aborted !== true && summary.repeat !== true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: labels.methodsTitle,
        descriptionKey: `${PRESENTER_PREFIX}.methodsDescriptions.four_deck_learning`,
        rows: [
            { id: "curvePersons", label: "Persons in the class curve (complete, 100 decisions)", labelKey: labels.curvePersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(fdlCurveQualifies).length }) },
            // the interface language of every first run, complete or ended (the same decks and numbers in both; pooled)
            ...materialLanguageMethodRows("four_deck_learning", {
                de: { id: "runsDe", label: `Runs with the German interface (${FDL_MATERIAL_VERSION})`, labelKey: labels.runsDe, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => runInterfaceLanguage(summary) === "de").length }) },
                en: { id: "runsEn", label: `Runs with the English interface (${FDL_MATERIAL_VERSION})`, labelKey: labels.runsEn, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => runInterfaceLanguage(summary) === "en").length }) },
                other: otherInterfaceLanguageRow({ id: "runsOther", label: `Runs with another interface language (${FDL_MATERIAL_VERSION})`, labelKey: labels.runsOther }, firstRuns)
            }),
            { id: "ended", label: "Runs ended with End task (in no figure)", labelKey: labels.endedRuns, value: countValue(), compute: (runs) => ({ amount: endedDecisions(runs).length }) },
            { id: "endedMedian", label: "… decisions recorded, median", labelKey: labels.endedMedian, value: numberValue({ decimals: 1 }), compute: (runs) => {
                const values = endedDecisions(runs)
                return { amount: median(values), count: values.length }
            } },
            { id: "endedFewest", label: "… fewest decisions recorded", labelKey: labels.endedFewest, value: countValue(), compute: (runs) => {
                const values = endedDecisions(runs)
                return { amount: values.length > 0 ? Math.min(...values) : null, count: values.length }
            } },
            { id: "endedMost", label: "… most decisions recorded", labelKey: labels.endedMost, value: countValue(), compute: (runs) => {
                const values = endedDecisions(runs)
                return { amount: values.length > 0 ? Math.max(...values) : null, count: values.length }
            } },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: labels.repeatRuns, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true).length }) },
            { id: "resumed", label: "Runs continued after a reload (the same run, not a repeat)", labelKey: labels.resumedRuns, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => (getNumericValue(summary, "resumeCount") ?? 0) > 0).length }) },
            { id: "feedbackPauses", label: "Feedback paused and shown again in full (hidden page or another window)", labelKey: labels.feedbackPauses, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "feedbackPauses") }) },
            { id: "choiceInterruptions", label: "Hidden page or another window during a choice (only counted)", labelKey: labels.choiceInterruptions, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "choiceInterruptions") }) },
            { id: "pausePrompts", label: "Pause lines after 30 s without a choice", labelKey: labels.pausePrompts, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "pausePrompts") }) },
            { id: "duration", label: "Duration of the complete runs from “Start 100 decisions”, median (minutes)", labelKey: labels.durationMedian, value: numberValue({ decimals: 1 }), compute: (runs) => {
                const minutes = firstRuns(runs).filter((summary) => summary.complete === true && isFiniteNumber(summary.durationSec)).map((summary) => (summary.durationSec as number) / 60)
                return { amount: median(minutes), count: minutes.length }
            } },
            { id: "choiceTime", label: "Choice time, median of the persons' medians (ms; a description, not a measure of learning)", labelKey: labels.choiceMedian, value: msValue(), compute: (runs) => {
                const values = runs.counted.filter((summary) => summary.complete === true && isFiniteNumber(summary.medianChoiceMs)).map((summary) => summary.medianChoiceMs as number)
                return { amount: median(values), count: values.length }
            } }
        ]
    }
}
