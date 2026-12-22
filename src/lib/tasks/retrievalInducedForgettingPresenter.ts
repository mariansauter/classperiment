// The class view of retrieval-induced forgetting (retrieval_induced_forgetting,
// v0.19.2). The headline: the equal-weighted class mean of the personal
// differences Nrp- minus Rp- (the comparison words minus the unpractised words
// of the practised categories, recalled in the final quiz) in percentage
// points with a t-interval bounded to -100 ... +100 (none at n = 1), over the
// comparable persons (retrievalInducedForgettingLogic.ts isRifComparable).
// The header: two paired measures, the forgetting difference first and the
// practice benefit Rp+ minus Nrp+ after it, each with its own n. The figure:
// the four conditions on a fixed 0-100 % axis in the order Rp-, Nrp-, Rp+,
// Nrp+ (n under each), the comparison words as open squares (Lane P markers
// with their legend) and two shaded bands for the two parts of the final quiz;
// a sentence under it counts the persons with a positive, zero and negative
// difference; the personal differences as dots (the projector's side column).
// On the dashboard: the interim success as a card, the success per interim
// round behind "First questions", after the reveal every word with its share
// recalled per role, the counts line with its eight reasons and a methods
// block with the version balance, the runs per material list (rif-de-2,
// rif-en-2, the retired lists of 1.0) and five warnings (mixed languages,
// unbalanced versions, ceiling, floor, a session of 1.0 with the retired
// word lists; v0.21.0: the last one as a neutral note, and the replaced
// words of that session in silent rows of their own in the word table).
// The projector's panel "Show the word material" gets the
// material languages and the known material versions of the runs that
// reached the study (Lane Q2 panelData). No ranking of persons, no
// p-values, no benchmark.

import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import {
    decodeRifTrials,
    isRifComparable,
    isRifFacilitationComparable,
    rifClassMean,
    rifExclusionReason,
    rifItemValues,
    rifLanguagesOf,
    rifReachedStudy,
    rifRetiredTableItemId,
    rifSignCounts,
    rifTableItemId,
    rifVersionCounts,
    rifVersionsUnbalanced,
    type RifCode,
    type RifReason
} from "./retrievalInducedForgettingLogic"
import { isRifKnownMaterialVersion, isRifRetiredVersion, RIF_MATERIALS, RIF_RETIRED_TASK_VERSION, RIF_RETIRED_WORDS, rifItems } from "./retrievalInducedForgettingMaterials"
import { RIF_LIST_VERSIONS, RIF_MATERIAL_VERSIONS, RIF_THRESHOLDS } from "./taskMetadata"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PRESENTER = "pages.instructorSession.results.presenter"

// a difference of two shares lies between -100 and +100 points
const pointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })
// the headline: the same points as a plain number, so the dots of the
// personal differences keep their negative values (the dot column draws a
// percent value on a fixed 0-100 axis, which would cut off every person
// whose unpractised words were recalled more often than the comparison words)
const headlineValue = () => numberValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })
const shareValue = () => percentValue({ decimals: 1 })
const COMPARISON_MARKER = { shape: "square" as const, fill: "open" as const }

const qualifies = (summary: Record<string, unknown>) => isRifComparable(summary)
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run but the repeats (counted on their own line)
const runsWithoutRepeats = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const comparableRuns = (runs: PresenterRuns) => allRuns(runs).filter(qualifies)
const count = (rows: Array<Record<string, unknown>>, test: (summary: Record<string, unknown>) => boolean) => rows.filter(test).length
const sum = (rows: Array<Record<string, unknown>>, key: string) => rows.reduce((total, summary) => total + (getNumericValue(summary, key) ?? 0), 0)
const numbersOf = (rows: Array<Record<string, unknown>>, key: string) => rows.map((summary) => getNumericValue(summary, key)).filter((value): value is number => value !== null)
function medianOf(values: number[], decimals = 0): { amount: number | null; count: number } {
    return values.length > 0 ? { amount: Number(computeMedianOf(values).toFixed(decimals)), count: values.length } : { amount: null, count: 0 }
}
function meanOf(values: number[]): { amount: number | null; count: number } {
    return values.length > 0 ? { amount: Number((values.reduce((total, value) => total + value, 0) / values.length).toFixed(1)), count: values.length } : { amount: null, count: 0 }
}
// a person's questions with one of these codes in a trial string
const codesIn = (summary: Record<string, unknown>, key: string, codes: readonly RifCode[]) => decodeRifTrials(summary[key]).filter((trial) => codes.includes(trial.code)).length
const reasonIs = (...reasons: RifReason[]) => (summary: Record<string, unknown>) => {
    const reason = rifExclusionReason(summary)
    return reason !== null && reasons.includes(reason)
}

// The sentence under the figure: how many comparable persons recalled the
// comparison words more often, equally often and less often than the
// unpractised words of the practised categories (ICU plural)
export function retrievalInducedForgettingAnnotations(summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const signs = rifSignCounts(summaries)
    if (signs.more + signs.same + signs.less === 0) return []
    return [{ id: "signs", key: `${PRESENTER}.annotations.retrieval_induced_forgetting_signs`, tone: "note", params: { more: signs.more, same: signs.same, less: signs.less } }]
}

// the 48 rows of the dashboard's word table: the German pool, then the
// English one, each word with its category as the tag (the current words).
// v0.21.0: after a replaced word its word of the retired list of 1.0 as a
// silent row (silentWhenEmpty, id rif-de-1-2b): only the runs of that list
// fill it, so a session of 1.0 shows its own words and a later session
// neither shows nor counts these ten rows
const RETIRED_ROWS = Object.entries(RIF_RETIRED_WORDS)
const TABLE_ITEMS = (["de", "en"] as const).flatMap((language) => rifItems(RIF_MATERIALS[language]).flatMap((item) => [
    {
        id: rifTableItemId(language, item.id),
        label: item.word,
        lang: language,
        tag: item.category.label
    },
    ...RETIRED_ROWS.flatMap(([materialVersion, retired]) => (retired.language === language && Object.prototype.hasOwnProperty.call(retired.words, item.id)
        ? [{ id: rifRetiredTableItemId(materialVersion, item.id), label: retired.words[item.id], lang: language, tag: item.category.label, silentWhenEmpty: true as const }]
        : []))
]))

const VERSION_LABELS: Readonly<Record<string, { label: string; labelKey: string }>> = {
    A1: { label: "Version A1 among the comparable persons", labelKey: `${LABEL_PREFIX}.rifVersionA1` },
    A2: { label: "Version A2 among the comparable persons", labelKey: `${LABEL_PREFIX}.rifVersionA2` },
    B1: { label: "Version B1 among the comparable persons", labelKey: `${LABEL_PREFIX}.rifVersionB1` },
    B2: { label: "Version B2 among the comparable persons", labelKey: `${LABEL_PREFIX}.rifVersionB2` }
}

export const retrievalInducedForgettingPresenter: PresenterTaskDefinition = {
    heroValue: headlineValue(),
    qualifies,
    plot: {
        connection: "discrete",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.rifRecalled" }),
        series: [
            field("rpMinus", "rpMinusPct", "Rp− · unpractised", shareValue(), `${LABEL_PREFIX}.rifSeriesRpMinus`),
            { ...field("nrpMinus", "nrpMinusPct", "Nrp− · comparison", shareValue(), `${LABEL_PREFIX}.rifSeriesNrpMinus`), marker: COMPARISON_MARKER },
            field("rpPlus", "rpPlusPct", "Rp+ · practised", shareValue(), `${LABEL_PREFIX}.rifSeriesRpPlus`),
            { ...field("nrpPlus", "nrpPlusPct", "Nrp+ · comparison", shareValue(), `${LABEL_PREFIX}.rifSeriesNrpPlus`), marker: COMPARISON_MARKER }
        ],
        showCounts: true,
        title: { label: "Recalled in the final questions", labelKey: `${LABEL_PREFIX}.rifPlotTitle` },
        xAxisLabel: { label: "Condition", labelKey: `${LABEL_PREFIX}.rifCondition` },
        // the comparison words as their own symbol (Lane P)
        markerLegend: { label: "Open square: comparison words from unpractised categories", labelKey: `${LABEL_PREFIX}.rifMarkerLegend` },
        // the two parts of the final quiz: questions 1-12 and 13-24
        bands: [
            { id: "part1", fromIndex: 0, toIndex: 1, label: "Test part 1", labelKey: `${LABEL_PREFIX}.rifBandPart1` },
            { id: "part2", fromIndex: 2, toIndex: 3, label: "Test part 2", labelKey: `${LABEL_PREFIX}.rifBandPart2` }
        ]
    },
    pairedMeasures: {
        title: "Differences in percentage points",
        titleKey: `${LABEL_PREFIX}.rifPairTitle`,
        emphasis: "first",
        measures: [
            { id: "rif", label: "Unpractised: comparison − same category (Nrp− − Rp−)", labelKey: `${LABEL_PREFIX}.rifMeasureRif`, seriesIds: ["rpMinus", "nrpMinus"], value: pointsValue(), getValue: (summary) => getNumericValue(summary, "rifPoints"), qualifies },
            { id: "facilitation", label: "Practice benefit (Rp+ − Nrp+)", labelKey: `${LABEL_PREFIX}.rifMeasureFacilitation`, seriesIds: ["nrpPlus", "rpPlus"], value: pointsValue(), getValue: (summary) => getNumericValue(summary, "facilitationPoints"), qualifies: isRifFacilitationComparable }
        ]
    },
    heroDots: { reference: 0, referenceLabel: "no difference", referenceLabelKey: `${LABEL_PREFIX}.rifNoDifference`, label: "Personal difference Nrp− − Rp− (points)", labelKey: `${LABEL_PREFIX}.rifDots` },
    cards: [
        field("interimCorrect", "interimCorrectPct", "Correct in the first questions (%)", shareValue(), `${LABEL_PREFIX}.rifInterimCard`)
    ],
    supplementary: [
        {
            id: "interimRounds",
            title: "First questions: correct by round",
            titleKey: `${LABEL_PREFIX}.rifRoundsTitle`,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.retrieval_induced_forgetting`,
            qualifies,
            plot: {
                connection: "ordered",
                domain: "percent",
                value: percentValue({ decimals: 0, axisLabelKey: "axes.rifCorrect" }),
                series: [
                    field("round1", "interimRound1Pct", "Round 1", shareValue(), `${LABEL_PREFIX}.rifRound1`),
                    field("round2", "interimRound2Pct", "Round 2", shareValue(), `${LABEL_PREFIX}.rifRound2`),
                    field("round3", "interimRound3Pct", "Round 3", shareValue(), `${LABEL_PREFIX}.rifRound3`)
                ],
                showCounts: true
            },
            disclosure: { id: "interim", title: "First questions", titleKey: `${LABEL_PREFIX}.rifInterimDisclosure` }
        }
    ],
    emptyKey: `${PRESENTER}.emptyStates.retrieval_induced_forgetting`,
    allExcludedKey: `${PRESENTER}.emptyStates.retrieval_induced_forgetting_allExcluded`,
    // the small-group line under 10 values (the single observation at 1)
    smallGroupNote: true,
    smallGroupLimit: RIF_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupKey: `${PRESENTER}.smallGroupNotes.retrieval_induced_forgetting`,
    singleObservationNote: true,
    annotate: ({ summaries }) => retrievalInducedForgettingAnnotations(summaries),
    afterRevealNoteKey: `${PRESENTER}.afterRevealNotes.retrieval_induced_forgetting`,
    mainResultCounts: true,
    // the specification's order of the exclusion list; each run counts under its first reason
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the first participation counts
        { id: "repeat", label: "started before on this device", labelKey: `${LABEL_PREFIX}.rifReasonRepeat`, matches: reasonIs("repeat") },
        { id: "skipped", label: "skipped", labelKey: `${LABEL_PREFIX}.rifReasonSkipped`, matches: reasonIs("skipped") },
        { id: "aborted", label: "ended early", labelKey: `${LABEL_PREFIX}.rifReasonAborted`, matches: reasonIs("aborted") },
        { id: "interrupted", label: "study or first quiz interrupted", labelKey: `${LABEL_PREFIX}.rifReasonInterrupted`, matches: reasonIs("interrupted") },
        { id: "interimEmpty", label: "no answer in the first quiz", labelKey: `${LABEL_PREFIX}.rifReasonInterimEmpty`, matches: reasonIs("interimEmpty") },
        { id: "testEmpty", label: "no answer in the final quiz", labelKey: `${LABEL_PREFIX}.rifReasonTestEmpty`, matches: reasonIs("testEmpty") },
        { id: "tooFewValid", label: "too few valid questions", labelKey: `${LABEL_PREFIX}.rifReasonTooFewValid`, matches: reasonIs("tooFewValid") },
        // v0.20.9: a page opened before the update ran the earlier word lists
        { id: "oldMaterial", label: "earlier word list (page opened before the update)", labelKey: `${LABEL_PREFIX}.rifReasonOldMaterial`, matches: reasonIs("oldMaterial") }
    ],
    itemOverview: {
        title: "Words one by one",
        titleKey: `${LABEL_PREFIX}.rifWordsTitle`,
        descriptionKey: `${PRESENTER}.itemOverviewDescriptions.retrieval_induced_forgetting`,
        itemHeader: { label: "Word", labelKey: `${LABEL_PREFIX}.rifWord` },
        columns: [
            { id: "rpPlus", label: "Practised (Rp+)", labelKey: `${LABEL_PREFIX}.rifColumnRpPlus` },
            { id: "rpMinus", label: "Unpractised (Rp−)", labelKey: `${LABEL_PREFIX}.rifColumnRpMinus` },
            { id: "nrp", label: "Comparison (Nrp±)", labelKey: `${LABEL_PREFIX}.rifColumnNrp` }
        ],
        value: percentValue({ decimals: 0 }),
        items: TABLE_ITEMS,
        qualifies,
        readValues: rifItemValues,
        // a one-language class sees only its words
        hideEmptyRows: true
    },
    // the material languages and versions of the runs that reached the
    // study (repeats left out), for the panel's word material; only the
    // known versions (the current two and the retired ones), so a free
    // string of a summary never inflates the size-capped payload
    panelData: (runs) => {
        const reached = runsWithoutRepeats(runs).filter(rifReachedStudy)
        const versions = Array.from(new Set(reached.map((summary) => summary.materialVersion).filter(isRifKnownMaterialVersion))).sort()
        return { languages: rifLanguagesOf(reached), materialVersions: versions }
    },
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.rifMethodsTitle`,
        descriptionKey: `${PRESENTER}.methodsDescriptions.retrieval_induced_forgetting`,
        rows: [
            { id: "comparable", label: "Persons in the comparison (study and first quiz uninterrupted, at least 5 valid questions each in Rp− and Nrp−)", labelKey: `${LABEL_PREFIX}.rifComparable`, value: countValue(), compute: (runs) => ({ amount: comparableRuns(runs).length }) },
            { id: "facilitation", label: "… of them with a practice benefit (at least 5 valid each in Rp+ and Nrp+)", labelKey: `${LABEL_PREFIX}.rifWithFacilitation`, value: countValue(), compute: (runs) => ({ amount: count(allRuns(runs), isRifFacilitationComparable) }) },
            ...RIF_LIST_VERSIONS.map((version) => ({
                id: `version${version}`,
                label: VERSION_LABELS[version].label,
                labelKey: VERSION_LABELS[version].labelKey,
                value: countValue(),
                compute: (runs: PresenterRuns) => ({ amount: rifVersionCounts(comparableRuns(runs))[version] })
            })),
            // the runs per word list: the current lists, then the retired ones of 1.0
            ...materialLanguageMethodRows("retrieval_induced_forgetting", {
                de: { id: "runsDe", label: `Runs with the German material (${RIF_MATERIAL_VERSIONS.de})`, labelKey: `${LABEL_PREFIX}.rifRunsDe`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), (summary) => summary.language === "de" && !isRifRetiredVersion(summary.materialVersion)) }) },
                en: { id: "runsEn", label: `Runs with the English material (${RIF_MATERIAL_VERSIONS.en})`, labelKey: `${LABEL_PREFIX}.rifRunsEn`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), (summary) => summary.language === "en" && !isRifRetiredVersion(summary.materialVersion)) }) }
            }),
            { id: "runsRetired", label: "Runs with the earlier word lists (rif-de-1 or rif-en-1)", labelKey: `${LABEL_PREFIX}.rifRunsRetired`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), (summary) => isRifRetiredVersion(summary.materialVersion)) }) },
            { id: "interimCorrect", label: "Correct in the first quiz, mean (%)", labelKey: `${LABEL_PREFIX}.rifInterimCorrect`, value: percentValue({ decimals: 1 }), compute: (runs) => meanOf(numbersOf(comparableRuns(runs), "interimCorrectPct")) },
            { id: "interimMissing", label: "First quiz without an answer (empty or out of time), mean per person (of 18)", labelKey: `${LABEL_PREFIX}.rifInterimMissing`, value: countValue({ decimals: 1 }), compute: (runs) => meanOf(comparableRuns(runs).map((summary) => codesIn(summary, "trialsInterim", ["n", "t"]))) },
            { id: "testMissing", label: "Final quiz without an answer (empty or out of time), mean per person (of 24)", labelKey: `${LABEL_PREFIX}.rifTestMissing`, value: countValue({ decimals: 1 }), compute: (runs) => meanOf(comparableRuns(runs).map((summary) => codesIn(summary, "trialsTest", ["n", "t"]))) },
            // over every run but the repeats: the hidden-page questions behind a
            // "too few valid questions" exclusion are counted too
            { id: "technical", label: "Technically invalid final-quiz questions (page in the background), total", labelKey: `${LABEL_PREFIX}.rifTechnical`, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).reduce((total, summary) => total + codesIn(summary, "trialsTest", ["h"]), 0) }) },
            { id: "fuzzy", label: "Scored only by the typo rule, total", labelKey: `${LABEL_PREFIX}.rifFuzzy`, value: countValue(), compute: (runs) => ({ amount: sum(comparableRuns(runs), "fuzzyHits") }) },
            { id: "otherWords", label: "Another shown word typed, total", labelKey: `${LABEL_PREFIX}.rifOtherWords`, value: countValue(), compute: (runs) => ({ amount: sum(comparableRuns(runs), "otherStudiedWords") }) },
            { id: "remainders", label: "Several words or over 40 characters at time-out (not scored), total", labelKey: `${LABEL_PREFIX}.rifRemainders`, value: countValue(), compute: (runs) => ({ amount: sum(comparableRuns(runs), "remainders") }) },
            { id: "discarded", label: "Input in the gaps between questions (discarded), total", labelKey: `${LABEL_PREFIX}.rifDiscarded`, value: countValue(), compute: (runs) => ({ amount: sum(comparableRuns(runs), "discardedKeys") }) },
            { id: "testRt", label: "Answer time in the final quiz, median of the persons (ms)", labelKey: `${LABEL_PREFIX}.rifTestRt`, value: msValue({ decimals: 0, grouping: true }), compute: (runs) => medianOf(numbersOf(comparableRuns(runs), "medianTestRtMs")) },
            { id: "digits", label: "Digits answered, mean per person (of 10; no score)", labelKey: `${LABEL_PREFIX}.rifDigits`, value: countValue({ decimals: 1 }), compute: (runs) => meanOf(numbersOf(comparableRuns(runs), "distractorAnswered")) },
            { id: "interrupted", label: "Study or first quiz interrupted (own result only, in no figure)", labelKey: `${LABEL_PREFIX}.rifInterrupted`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), reasonIs("interrupted")) }) },
            { id: "noAnswer", label: "No answer at all in the first or the final quiz", labelKey: `${LABEL_PREFIX}.rifNoAnswer`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), reasonIs("interimEmpty", "testEmpty")) }) },
            { id: "tooFewValid", label: "Too few valid questions", labelKey: `${LABEL_PREFIX}.rifTooFewValid`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), reasonIs("tooFewValid")) }) },
            { id: "skipped", label: "Skipped", labelKey: `${LABEL_PREFIX}.rifSkipped`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), reasonIs("skipped")) }) },
            { id: "aborted", label: "Ended with “End task” (no values)", labelKey: `${LABEL_PREFIX}.rifAborted`, value: countValue(), compute: (runs) => ({ amount: count(runsWithoutRepeats(runs), reasonIs("aborted")) }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: `${LABEL_PREFIX}.rifRepeats`, value: countValue(), compute: (runs) => ({ amount: count(allRuns(runs), (summary) => summary.repeat === true) }) },
            { id: "blur", label: "Runs with another window in front (recorded only)", labelKey: `${LABEL_PREFIX}.rifBlur`, value: countValue(), compute: (runs) => ({ amount: count(comparableRuns(runs), (summary) => (getNumericValue(summary, "blurCount") ?? 0) > 0) }) },
            { id: "endPauses", label: "“End task” opened and continued (valid)", labelKey: `${LABEL_PREFIX}.rifEndPauses`, value: countValue(), compute: (runs) => ({ amount: count(comparableRuns(runs), (summary) => (getNumericValue(summary, "endPauses") ?? 0) > 0) }) },
            { id: "pairMs", label: "Measured pair duration, median of the persons (plan 3,000 ms)", labelKey: `${LABEL_PREFIX}.rifPairMs`, value: msValue({ decimals: 1, grouping: true }), compute: (runs) => medianOf(numbersOf(comparableRuns(runs), "studyPairMsMedian"), 1) },
            { id: "drift", label: "Largest deviation of a pair onset from the schedule, median of the persons", labelKey: `${LABEL_PREFIX}.rifDrift`, value: msValue({ decimals: 1, grouping: true }), compute: (runs) => medianOf(numbersOf(comparableRuns(runs), "studyOnsetDriftMs"), 1) }
        ],
        warnings: [
            {
                id: "mixedLanguages",
                key: `${PRESENTER}.methodsWarnings.retrieval_induced_forgetting_mixedLanguages`,
                // the figures pool both pools only when both have comparable runs
                when: (runs) => {
                    const rows = comparableRuns(runs)
                    return rows.some((summary) => summary.language === "de") && rows.some((summary) => summary.language === "en")
                }
            },
            {
                // a session of 1.0: its runs saw the retired word lists (a
                // later session's runs of these lists are the reason
                // "oldMaterial" in the counts line instead)
                id: "retiredMaterial",
                key: `${PRESENTER}.methodsWarnings.retrieval_induced_forgetting_retiredMaterial`,
                // v0.21.0: a remark on the material, no warning about the data
                tone: "note",
                when: (runs) => allRuns(runs).some((summary) => isRifRetiredVersion(summary.materialVersion) && summary.taskVersion === RIF_RETIRED_TASK_VERSION)
            },
            {
                id: "unbalancedVersions",
                key: `${PRESENTER}.methodsWarnings.retrieval_induced_forgetting_unbalancedVersions`,
                when: (runs) => rifVersionsUnbalanced(rifVersionCounts(comparableRuns(runs)))
            },
            {
                id: "ceiling",
                key: `${PRESENTER}.methodsWarnings.retrieval_induced_forgetting_ceiling`,
                when: (runs) => {
                    const mean = rifClassMean(allRuns(runs), "nrpMinusPct")
                    return mean !== null && mean >= RIF_THRESHOLDS.CEILING_PCT
                }
            },
            {
                id: "floor",
                key: `${PRESENTER}.methodsWarnings.retrieval_induced_forgetting_floor`,
                when: (runs) => {
                    const mean = rifClassMean(allRuns(runs), "nrpMinusPct")
                    return mean !== null && mean <= RIF_THRESHOLDS.FLOOR_PCT
                }
            }
        ]
    }
}
