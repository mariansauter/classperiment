// The class view of the emotional Stroop task (emotional_stroop, v0.18.2).
// The headline is the class mean of the personal contrasts negative minus
// neutral words (ms) with its t-interval and n, over the persons with all
// four blocks evaluable. The main figure "Colour responses by word group":
// the class means of the persons' negative and neutral values (each the
// mean of two block medians) for exactly those persons, with a faint pair
// line per person (dashboard, projector, device columns; never published);
// the paired panel reports negative minus neutral, the same as the
// headline. One person is a single observation; from two persons the
// specification's sentence stands under the headline when the 95 % interval
// contains 0 (a description, never a success threshold; per device group
// too). The specification's teaching note is always shown as a line under
// the figure. Further figures: the error rates of both word groups over all
// complete first runs (own n; the projector's companion), the block medians
// in the order shown with a line per person (practice and fatigue across
// the four positions), and, behind a disclosure, the contrast by assigned
// block order with n per order and a 0 line. Cards with the set medians
// and the counts per person; the counts line with its reasons; a methods
// block on the dashboard with the runs per material language and the
// mixed-language warning. No levelCounts: nothing stands beside the
// projector's main figure. Nobody is excluded for a low or negative value.
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue } from "./presenterKit"
import { esCompleteRun, esHasContrast, esPipeNumbers, esPositionMedian, esSumOf } from "./emotionalStroopLogic"
import { ES_BLOCK_ORDERS, ES_MATERIAL_VERSIONS, ES_STRUCTURE } from "./taskMetadata"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

export const ES_PRESENTER_KEYS = {
    empty: `${PRESENTER_PREFIX}.emptyStates.emotional_stroop`,
    quality: `${PRESENTER_PREFIX}.emptyStates.emotional_stroop_quality`,
    heroNote: `${PRESENTER_PREFIX}.heroNotes.emotional_stroop`,
    teaching: `${PRESENTER_PREFIX}.annotations.emotional_stroop_teaching`,
    errorsDescription: `${PRESENTER_PREFIX}.supplementaryDescriptions.emotional_stroop_errors`,
    errorsLegend: `${PRESENTER_PREFIX}.supplementaryLegends.emotional_stroop_errors`,
    positionsDescription: `${PRESENTER_PREFIX}.supplementaryDescriptions.emotional_stroop_positions`,
    ordersDescription: `${PRESENTER_PREFIX}.supplementaryDescriptions.emotional_stroop_orders`,
    methodsDescription: `${PRESENTER_PREFIX}.methodsDescriptions.emotional_stroop`,
    mixedLanguages: `${PRESENTER_PREFIX}.methodsWarnings.emotional_stroop_mixedLanguages`
} as const

const labels = {
    neg: `${LABEL_PREFIX}.esNegative`,
    neu: `${LABEL_PREFIX}.esNeutral`,
    figureTitle: `${LABEL_PREFIX}.esFigureTitle`,
    errorsTitle: `${LABEL_PREFIX}.esErrorsTitle`,
    positionsTitle: `${LABEL_PREFIX}.esPositionsTitle`,
    positionAxis: `${LABEL_PREFIX}.esPositionAxis`,
    ordersTitle: `${LABEL_PREFIX}.esOrdersTitle`,
    ordersDisclosure: `${LABEL_PREFIX}.esOrdersDisclosure`,
    zero: `${LABEL_PREFIX}.esZero`,
    medE1: `${LABEL_PREFIX}.esMedE1`,
    medE2: `${LABEL_PREFIX}.esMedE2`,
    medN1: `${LABEL_PREFIX}.esMedN1`,
    medN2: `${LABEL_PREFIX}.esMedN2`,
    fastCard: `${LABEL_PREFIX}.esFastCard`,
    timeoutCard: `${LABEL_PREFIX}.esTimeoutCard`,
    technicalCard: `${LABEL_PREFIX}.esTechnicalCard`,
    reasonRepeat: `${LABEL_PREFIX}.esReasonRepeat`,
    reasonSkipped: `${LABEL_PREFIX}.esReasonSkipped`,
    reasonAborted: `${LABEL_PREFIX}.esReasonAborted`,
    reasonAdmission: `${LABEL_PREFIX}.esReasonAdmission`,
    methodsTitle: `${LABEL_PREFIX}.esMethodsTitle`,
    persons: `${LABEL_PREFIX}.esPersons`,
    completeRuns: `${LABEL_PREFIX}.esCompleteRuns`,
    skippedRuns: `${LABEL_PREFIX}.esSkippedRuns`,
    endedPractice: `${LABEL_PREFIX}.esEndedPractice`,
    endedMain: `${LABEL_PREFIX}.esEndedMain`,
    passedFirst: `${LABEL_PREFIX}.esPassedFirst`,
    passedSecond: `${LABEL_PREFIX}.esPassedSecond`,
    notPassed: `${LABEL_PREFIX}.esNotPassed`,
    accuracyRuns: `${LABEL_PREFIX}.esAccuracyRuns`,
    rtRuns: `${LABEL_PREFIX}.esRtRuns`,
    timeoutsTotal: `${LABEL_PREFIX}.esTimeoutsTotal`,
    fastTotal: `${LABEL_PREFIX}.esFastTotal`,
    wrongTotal: `${LABEL_PREFIX}.esWrongTotal`,
    hiddenTotal: `${LABEL_PREFIX}.esHiddenTotal`,
    blurTotal: `${LABEL_PREFIX}.esBlurTotal`,
    earlyTotal: `${LABEL_PREFIX}.esEarlyTotal`,
    order1: `${LABEL_PREFIX}.esOrder1`,
    order2: `${LABEL_PREFIX}.esOrder2`,
    order3: `${LABEL_PREFIX}.esOrder3`,
    order4: `${LABEL_PREFIX}.esOrder4`,
    orderPersons1: `${LABEL_PREFIX}.esOrderPersons1`,
    orderPersons2: `${LABEL_PREFIX}.esOrderPersons2`,
    orderPersons3: `${LABEL_PREFIX}.esOrderPersons3`,
    orderPersons4: `${LABEL_PREFIX}.esOrderPersons4`,
    runsDe: `${LABEL_PREFIX}.esRunsDe`,
    runsEn: `${LABEL_PREFIX}.esRunsEn`,
    repeats: `${LABEL_PREFIX}.esRepeats`,
    duration: `${LABEL_PREFIX}.esDuration`,
    rtMedian: `${LABEL_PREFIX}.esRtMedian`,
    pos1: `${LABEL_PREFIX}.esPos1`,
    pos2: `${LABEL_PREFIX}.esPos2`,
    pos3: `${LABEL_PREFIX}.esPos3`,
    pos4: `${LABEL_PREFIX}.esPos4`
}

const ORDER_LABELS = [labels.order1, labels.order2, labels.order3, labels.order4]
const ORDER_PERSON_LABELS = [labels.orderPersons1, labels.orderPersons2, labels.orderPersons3, labels.orderPersons4]
const POSITION_LABELS = [labels.pos1, labels.pos2, labels.pos3, labels.pos4]
// "E1-N1-N2-E2" as "E1–N1–N2–E2"
const orderText = (order: string) => order.split("-").join("–")

// every run of the session: those in the class results and those the quality rule left out
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run but the repeats (counted on their own line)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const sumOf = (rows: ReadonlyArray<Record<string, unknown>>, read: (summary: Record<string, unknown>) => number) => rows.reduce((sum, summary) => sum + read(summary), 0)
const median = (values: number[]) => (values.length > 0 ? computeMedianOf(values) : null)
const runsWith = (runs: PresenterRuns, matches: (summary: Record<string, unknown>) => boolean) => firstRuns(runs).filter(matches).length

// a count of a complete run (the cards over everyone counted)
const completeCount = (key: string) => (summary: Record<string, unknown>) => (summary.complete === true ? esSumOf(summary[key]) : null)
// a complete run with a block below the limit in this per-block count;
// each admission rule is counted on its own (a run can stand in both rows)
const completeWithBlockBelow = (key: string, limit: number) => (summary: Record<string, unknown>) => summary.complete === true && esPipeNumbers(summary[key]).some((count) => count < limit)
// both practice rounds finished and scored below the pass (a run ended
// during its second round has one score and is no double failure)
const failedBothRounds = (summary: Record<string, unknown>) => summary.practicePassed !== true && esPipeNumbers(summary.practiceCorrect).length === 2

// the empty texts: nobody with a contrast yet; complete runs, but none
// with all four blocks evaluable
export function emotionalStroopEmptyKey(summaries: ReadonlyArray<Record<string, unknown>>): string {
    return summaries.some((summary) => summary.complete === true) ? ES_PRESENTER_KEYS.quality : ES_PRESENTER_KEYS.empty
}

// the specification's teaching note under the figure, once a contrast exists
export function emotionalStroopAnnotations(heroCount: number): PresenterAnnotation[] {
    return heroCount > 0 ? [{ id: "teaching", key: ES_PRESENTER_KEYS.teaching, tone: "note" }] : []
}

export const emotionalStroopPresenter: PresenterTaskDefinition = {
    // one decimal, as the personal values (the class card shows whole ms)
    heroValue: msValue({ signed: true, decimals: 1 }),
    qualifies: esHasContrast,
    plot: {
        connection: "discrete",
        domain: "tight",
        value: msValue({ axisLabelKey: "axes.esRt" }),
        series: [
            field("neg", "negMs", "Negative words", msValue(), labels.neg),
            field("neu", "neuMs", "Neutral words", msValue(), labels.neu)
        ],
        // the paired panel: negative minus neutral (the headline)
        pairedDifference: "firstMinusSecond",
        // every person's two values as a faint line (never published)
        individualPairs: true,
        title: { label: "Colour responses by word group", labelKey: labels.figureTitle }
    },
    cards: [
        field("medE1", "medE1", "Set E1 (negative): block median", msValue(), labels.medE1),
        field("medE2", "medE2", "Set E2 (negative): block median", msValue(), labels.medE2),
        field("medN1", "medN1", "Set N1 (neutral): block median", msValue(), labels.medN1),
        field("medN2", "medN2", "Set N2 (neutral): block median", msValue(), labels.medN2),
        field("fast", "fastByBlock", "Answers under 200 ms per complete run (of 96)", countValue({ decimals: 1, max: ES_STRUCTURE.MAIN_TRIALS }), labels.fastCard, { everyone: true, getValue: completeCount("fastByBlock") }),
        field("timeouts", "timeoutByBlock", "No answer in time per complete run (of 96)", countValue({ decimals: 1, max: ES_STRUCTURE.MAIN_TRIALS }), labels.timeoutCard, { everyone: true, getValue: completeCount("timeoutByBlock") }),
        field("technical", "technicalByBlock", "Technically invalid trials per complete run (of 96)", countValue({ decimals: 1, max: ES_STRUCTURE.MAIN_TRIALS }), labels.technicalCard, { everyone: true, getValue: completeCount("technicalByBlock") })
    ],
    emptyKey: ES_PRESENTER_KEYS.empty,
    emptyKeyFor: (summaries) => emotionalStroopEmptyKey(summaries),
    allExcludedKey: ES_PRESENTER_KEYS.empty,
    // the platform's small-group line (the specification gives none)
    smallGroupNote: true,
    singleObservationNote: true,
    heroNote: {
        key: ES_PRESENTER_KEYS.heroNote,
        when: (metric) => metric.count >= 2 && metric.ciLow <= 0 && metric.ciHigh >= 0
    },
    annotate: ({ heroCount }) => emotionalStroopAnnotations(heroCount),
    supplementary: [
        {
            id: "errors",
            title: "Error rates by word group",
            titleKey: labels.errorsTitle,
            descriptionKey: ES_PRESENTER_KEYS.errorsDescription,
            // every complete first run: low-accuracy runs stay in, so the
            // error rates are not biased downward
            qualifies: esCompleteRun,
            plot: {
                connection: "discrete",
                // from 0 to the data (error rates of a few percent would be
                // flat bars on a 0-100 axis, above all on the projector)
                domain: "zero",
                // one decimal: the axis steps of 2.5 % stay exact
                value: percentValue({ decimals: 1, axisLabelKey: "axes.esErrors" }),
                series: [
                    field("errNeg", "errNegPct", "Negative words", percentValue({ decimals: 1 }), labels.neg),
                    field("errNeu", "errNeuPct", "Neutral words", percentValue({ decimals: 1 }), labels.neu)
                ],
                bars: true
            },
            legendKey: ES_PRESENTER_KEYS.errorsLegend
        },
        {
            id: "positions",
            title: "Block medians in the order shown",
            titleKey: labels.positionsTitle,
            descriptionKey: ES_PRESENTER_KEYS.positionsDescription,
            // the persons of the headline
            qualifies: esHasContrast,
            plot: {
                connection: "ordered",
                domain: "tight",
                value: msValue({ axisLabelKey: "axes.esRt" }),
                series: [1, 2, 3, 4].map((position) => field(`pos${position}`, `pos${position}`, `Block ${position}`, msValue(), POSITION_LABELS[position - 1], { getValue: (summary) => esPositionMedian(summary, position) })),
                xAxisLabel: { label: "Block in the order shown", labelKey: labels.positionAxis },
                individualLines: true
            }
        },
        {
            id: "orders",
            title: "Difference by assigned block order",
            titleKey: labels.ordersTitle,
            descriptionKey: ES_PRESENTER_KEYS.ordersDescription,
            qualifies: esHasContrast,
            plot: {
                connection: "discrete",
                domain: "tight",
                value: msValue({ signed: true, axisLabelKey: "axes.esDifference" }),
                series: ES_BLOCK_ORDERS.map((order, index) => field(`order${index + 1}`, "contrastMs", orderText(order), msValue({ signed: true }), ORDER_LABELS[index], {
                    getValue: (summary) => (summary.blockOrder === order ? getNumericValue(summary, "contrastMs") : null)
                })),
                showCounts: true,
                // the axis names the unit; a short label stays on one line beside the plot
                references: [{ id: "zero", value: 0, label: "No difference", labelKey: labels.zero }]
            },
            disclosure: { id: "byOrder", title: "By assigned block order", titleKey: labels.ordersDisclosure }
        }
    ],
    // the error figure under the main figure on the projector
    projectorCompanion: "errors",
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the first participation counts
        { id: "repeat", label: "repeated on the same device", labelKey: labels.reasonRepeat, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "colour check skipped", labelKey: labels.reasonSkipped, matches: (summary) => summary.skipped === true },
        // ended with End task (or, in principle, before the 96th trial)
        { id: "aborted", label: "ended early", labelKey: labels.reasonAborted, matches: (summary) => summary.aborted === true || summary.complete !== true },
        // the rest: complete runs with a block below the admission (the
        // methods block splits it into correct answers and usable times)
        { id: "admission", label: "a block below 18 correct or 12 usable times", labelKey: labels.reasonAdmission, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: labels.methodsTitle,
        descriptionKey: ES_PRESENTER_KEYS.methodsDescription,
        rows: [
            { id: "persons", label: "Persons in the comparison (all four blocks evaluable)", labelKey: labels.persons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(esHasContrast).length }) },
            { id: "complete", label: "Complete runs (all 96 main trials shown)", labelKey: labels.completeRuns, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.complete === true) }) },
            { id: "accuracy", label: "… of them with a block below 18 of 24 correct", labelKey: labels.accuracyRuns, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, completeWithBlockBelow("correctByBlock", ES_STRUCTURE.MIN_CORRECT)) }) },
            { id: "rt", label: "… of them with a block below 12 usable response times", labelKey: labels.rtRuns, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, completeWithBlockBelow("validByBlock", ES_STRUCTURE.MIN_VALID_RT)) }) },
            { id: "skipped", label: "Colour check skipped", labelKey: labels.skippedRuns, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.skipped === true) }) },
            { id: "endedPractice", label: "Ended during or after the practice", labelKey: labels.endedPractice, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.aborted === true && (summary.abortPhase === "practice" || summary.abortPhase === "afterPractice")) }) },
            { id: "endedMain", label: "Ended during the blocks or a block pause", labelKey: labels.endedMain, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.aborted === true && (summary.abortPhase === "main" || summary.abortPhase === "blockPause")) }) },
            { id: "passedFirst", label: "Practice: at least 9 of 12 correct in round 1", labelKey: labels.passedFirst, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.practicePassed === true && summary.practiceRounds === 1) }) },
            { id: "passedSecond", label: "Practice: at least 9 of 12 correct in round 2", labelKey: labels.passedSecond, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.practicePassed === true && summary.practiceRounds === 2) }) },
            { id: "notPassed", label: "Practice: below 9 of 12 in both rounds", labelKey: labels.notPassed, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, failedBothRounds) }) },
            { id: "timeouts", label: "No answer within 1,800 ms (main trials of all runs)", labelKey: labels.timeoutsTotal, value: countValue({ grouping: true }), compute: (runs) => ({ amount: sumOf(firstRuns(runs), (summary) => esSumOf(summary.timeoutByBlock)) }) },
            { id: "fast", label: "Answers under 200 ms", labelKey: labels.fastTotal, value: countValue({ grouping: true }), compute: (runs) => ({ amount: sumOf(firstRuns(runs), (summary) => esSumOf(summary.fastByBlock)) }) },
            { id: "wrong", label: "Answers with another colour", labelKey: labels.wrongTotal, value: countValue({ grouping: true }), compute: (runs) => ({ amount: sumOf(firstRuns(runs), (summary) => esSumOf(summary.wrongByBlock)) }) },
            { id: "hidden", label: "Technically invalid: page in the background", labelKey: labels.hiddenTotal, value: countValue({ grouping: true }), compute: (runs) => ({ amount: sumOf(firstRuns(runs), (summary) => getNumericValue(summary, "techHidden") ?? 0) }) },
            { id: "blur", label: "Technically invalid: another window in front", labelKey: labels.blurTotal, value: countValue({ grouping: true }), compute: (runs) => ({ amount: sumOf(firstRuns(runs), (summary) => getNumericValue(summary, "techBlur") ?? 0) }) },
            { id: "early", label: "Presses before the word (ignored)", labelKey: labels.earlyTotal, value: countValue({ grouping: true }), compute: (runs) => ({ amount: sumOf(firstRuns(runs), (summary) => getNumericValue(summary, "earlyPresses") ?? 0) }) },
            ...ES_BLOCK_ORDERS.map((order, index) => ({
                id: `order${index + 1}`,
                label: `Persons in the comparison with the order ${orderText(order)}`,
                labelKey: ORDER_PERSON_LABELS[index],
                value: countValue(),
                compute: (runs: PresenterRuns) => ({ amount: runs.counted.filter((summary) => summary.blockOrder === order && esHasContrast(summary)).length })
            })),
            ...materialLanguageMethodRows("emotional_stroop", {
                de: { id: "runsDe", label: `Runs with the German material (${ES_MATERIAL_VERSIONS.de})`, labelKey: labels.runsDe, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.language === "de") }) },
                en: { id: "runsEn", label: `Runs with the English material (${ES_MATERIAL_VERSIONS.en})`, labelKey: labels.runsEn, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.language === "en") }) }
            }),
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: labels.repeats, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true).length }) },
            { id: "duration", label: "Duration of the complete runs from the first block, median (minutes)", labelKey: labels.duration, value: numberValue({ decimals: 1 }), compute: (runs) => {
                const minutes = firstRuns(runs).filter((summary) => summary.complete === true && isFiniteNumber(summary.durationSec)).map((summary) => (summary.durationSec as number) / 60)
                return { amount: median(minutes), count: minutes.length }
            } },
            { id: "rtMedian", label: "Colour response time, median of the persons' values (ms)", labelKey: labels.rtMedian, value: msValue(), compute: (runs) => {
                const values = runs.counted.filter(esHasContrast).map((summary) => ((summary.negMs as number) + (summary.neuMs as number)) / 2)
                return { amount: median(values), count: values.length }
            } }
        ],
        warnings: [
            {
                id: "mixedLanguages",
                key: ES_PRESENTER_KEYS.mixedLanguages,
                when: (runs) => runsWith(runs, (summary) => summary.language === "de") > 0 && runsWith(runs, (summary) => summary.language === "en") > 0
            }
        ]
    }
}
