// The class view of evaluative conditioning (evaluative_conditioning,
// v0.17.8; students see "Names and Impressions"). The headline is the
// equal-weighted class mean of the personal contrasts (the mean change of
// the two pleasantly paired names minus that of the two unpleasantly paired
// names, scale points) with its t-interval, over the persons with all four
// of these names rated validly before and after; every personal contrast as
// a dot beside the figure, with the line at 0. The main figure: three
// before/after connections, pleasantly, unpleasantly and neutrally paired
// names, on one fixed -3 ... +3 axis, all from the persons with all six names
// ("n = k" under every series, a sentence naming both sets, so the sample
// never changes silently); a further figure with the two groups over the
// larger four-name set, with its own n (the dashboard). Cards with their own
// n: the mean change of each group, the word check (the mean rating of each
// intended word group) and the attribution answers that match the own
// pairing. One person is a single observation (no class mean, no interval),
// two to nine the specification's small-group line, a mean shown as 0 the
// specification's sentence; the empty texts follow the runs (no complete
// pairing phase yet, or ratings of the same names missing). The counts line
// with its reasons; on the dashboard a methods block (denominators,
// interruptions by cause, timeouts per part, the attribution answers by the
// actual group as a separate description, timing) and, after the reveal, the
// class mean of every word. No norms, no labels for persons.
//
// v0.23 (Batch 10): runs with the French, Spanish, Italian or Brazilian
// Portuguese material (their own material versions) are pooled with the
// German ones in the name ratings, which use the same initials, scale and
// scoring; the word check lists each language's words in their own rows (a
// French run never counts under a German word), and a session with a run
// of a further language adds the runs per material version and, when the
// versions are mixed, a note. A German session sees none of it. Batch 11:
// the English material (ec-word-en-v1) joins as a language of its own; a
// stored run of an English page with the German material (before Batch 11)
// stays a German-material run by its recorded version.
// December 2026: the Greek, Polish, Turkish, Chinese and Japanese material joins in the same way, January 2027: Arabic, Persian, Hebrew and Hungarian.
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition, PresenterValueSpec } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, scalePointsValue } from "./presenterKit"
import { ecAttributionCounts, ecWordValues, hasEcContrast, hasEcSixNames, type EcAttributionOutcome } from "./evaluativeConditioningLogic"
import { EC_MATERIAL_SPEC, ecMaterialLanguageOfVersion, ecRunMaterialLanguage, ecWordItemId } from "./evaluativeConditioningMaterials"
import { materialLanguageMethodRows } from "./material/presenterRows"
import { materialLangTag } from "./material/resolve"
import { EC_THRESHOLDS, type EcValence } from "./taskMetadata"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

const labels = {
    before: `${LABEL_PREFIX}.ecBefore`,
    after: `${LABEL_PREFIX}.ecAfter`,
    groupPleasant: `${LABEL_PREFIX}.ecGroupPleasant`,
    groupUnpleasant: `${LABEL_PREFIX}.ecGroupUnpleasant`,
    groupNeutral: `${LABEL_PREFIX}.ecGroupNeutral`,
    posChange: `${LABEL_PREFIX}.ecPosChange`,
    negChange: `${LABEL_PREFIX}.ecNegChange`,
    neuChange: `${LABEL_PREFIX}.ecNeuChange`,
    wordPos: `${LABEL_PREFIX}.ecWordPos`,
    wordNeg: `${LABEL_PREFIX}.ecWordNeg`,
    wordNeu: `${LABEL_PREFIX}.ecWordNeu`,
    attribMatching: `${LABEL_PREFIX}.ecAttribMatching`,
    dots: `${LABEL_PREFIX}.ecDots`,
    dotsReference: `${LABEL_PREFIX}.ecDotsReference`,
    fourNamesTitle: `${LABEL_PREFIX}.ecFourNamesTitle`,
    reasonRepeat: `${LABEL_PREFIX}.ecReasonRepeat`,
    reasonInterrupted: `${LABEL_PREFIX}.ecReasonInterrupted`,
    reasonSkipped: `${LABEL_PREFIX}.ecReasonSkipped`,
    reasonMissing: `${LABEL_PREFIX}.ecReasonMissing`,
    methodsTitle: `${LABEL_PREFIX}.ecMethodsTitle`,
    received: `${LABEL_PREFIX}.ecReceived`,
    pairingComplete: `${LABEL_PREFIX}.ecPairingComplete`,
    fourNames: `${LABEL_PREFIX}.ecFourNames`,
    sixNames: `${LABEL_PREFIX}.ecSixNames`,
    interruptedHidden: `${LABEL_PREFIX}.ecInterruptedHidden`,
    interruptedBlur: `${LABEL_PREFIX}.ecInterruptedBlur`,
    interruptedView: `${LABEL_PREFIX}.ecInterruptedView`,
    repeats: `${LABEL_PREFIX}.ecRepeats`,
    skipped: `${LABEL_PREFIX}.ecSkipped`,
    timeoutsPre: `${LABEL_PREFIX}.ecTimeoutsPre`,
    timeoutsPost: `${LABEL_PREFIX}.ecTimeoutsPost`,
    timeoutsWord: `${LABEL_PREFIX}.ecTimeoutsWord`,
    timeoutsQuestion: `${LABEL_PREFIX}.ecTimeoutsQuestion`,
    interruptedRatings: `${LABEL_PREFIX}.ecInterruptedRatings`,
    attribPCorrect: `${LABEL_PREFIX}.ecAttribPCorrect`,
    attribPWrong: `${LABEL_PREFIX}.ecAttribPWrong`,
    attribPDontKnow: `${LABEL_PREFIX}.ecAttribPDontKnow`,
    attribPMissing: `${LABEL_PREFIX}.ecAttribPMissing`,
    attribUCorrect: `${LABEL_PREFIX}.ecAttribUCorrect`,
    attribUWrong: `${LABEL_PREFIX}.ecAttribUWrong`,
    attribUDontKnow: `${LABEL_PREFIX}.ecAttribUDontKnow`,
    attribUMissing: `${LABEL_PREFIX}.ecAttribUMissing`,
    attribNCorrect: `${LABEL_PREFIX}.ecAttribNCorrect`,
    attribNWrong: `${LABEL_PREFIX}.ecAttribNWrong`,
    attribNDontKnow: `${LABEL_PREFIX}.ecAttribNDontKnow`,
    attribNMissing: `${LABEL_PREFIX}.ecAttribNMissing`,
    englishRuns: `${LABEL_PREFIX}.ecEnglishRuns`,
    runsDe: `${LABEL_PREFIX}.ecRunsDe`,
    runsEn: `${LABEL_PREFIX}.ecRunsEn`,
    runsFr: `${LABEL_PREFIX}.ecRunsFr`,
    runsEs: `${LABEL_PREFIX}.ecRunsEs`,
    runsIt: `${LABEL_PREFIX}.ecRunsIt`,
    runsPt: `${LABEL_PREFIX}.ecRunsPt`,
    runsEl: `${LABEL_PREFIX}.ecRunsEl`,
    runsPl: `${LABEL_PREFIX}.ecRunsPl`,
    runsTr: `${LABEL_PREFIX}.ecRunsTr`,
    runsZh: `${LABEL_PREFIX}.ecRunsZh`,
    runsJa: `${LABEL_PREFIX}.ecRunsJa`,
    runsAr: `${LABEL_PREFIX}.ecRunsAr`,
    runsFa: `${LABEL_PREFIX}.ecRunsFa`,
    runsHe: `${LABEL_PREFIX}.ecRunsHe`,
    runsHu: `${LABEL_PREFIX}.ecRunsHu`,
    timingOff: `${LABEL_PREFIX}.ecTimingOff`,
    timingMax: `${LABEL_PREFIX}.ecTimingMax`,
    wordsTitle: `${LABEL_PREFIX}.ecWordsTitle`,
    wordsColumn: `${LABEL_PREFIX}.ecWordsColumn`,
    wordsItem: `${LABEL_PREFIX}.ecWordsItem`,
    tagPleasant: `${LABEL_PREFIX}.ecTagPleasant`,
    tagUnpleasant: `${LABEL_PREFIX}.ecTagUnpleasant`,
    tagNeutral: `${LABEL_PREFIX}.ecTagNeutral`
} as const

// the full message keys of the task's sentences
export const EC_PRESENTER_KEYS = {
    empty: `${PRESENTER_PREFIX}.emptyStates.evaluative_conditioning`,
    noPairing: `${PRESENTER_PREFIX}.emptyStates.evaluative_conditioning_noPairing`,
    smallGroup: `${PRESENTER_PREFIX}.smallGroupNotes.evaluative_conditioning`,
    heroNote: `${PRESENTER_PREFIX}.heroNotes.evaluative_conditioning`,
    methods: `${PRESENTER_PREFIX}.methodsDescriptions.evaluative_conditioning`,
    words: `${PRESENTER_PREFIX}.itemOverviewDescriptions.evaluative_conditioning`,
    fourNames: `${PRESENTER_PREFIX}.supplementaryDescriptions.evaluative_conditioning_fourNames`,
    denominators: `${PRESENTER_PREFIX}.annotations.evaluative_conditioning_denominators`,
    // the same persons in both (one line less on the projector)
    denominatorsSame: `${PRESENTER_PREFIX}.annotations.evaluative_conditioning_denominatorsSame`,
    // two or more in the headline, one person with all six names: the
    // figure is a single observation (the builder marks one only at a
    // headline of one)
    denominatorsSingle: `${PRESENTER_PREFIX}.annotations.evaluative_conditioning_denominatorsSingle`,
    // v0.23: runs with material in more than one language
    mixedLanguages: `${PRESENTER_PREFIX}.methodsWarnings.evaluative_conditioning_mixedLanguages`
} as const

// a rating on the scale -3 ... +3 (class means with two decimals)
const ratingValue = (options?: Partial<PresenterValueSpec>): PresenterValueSpec => numberValue({ signed: true, decimals: 2, bounds: { min: -3, max: 3 }, ...options })
// the change of a name (after minus before): -6 ... +6 scale points
const changeValue = () => scalePointsValue({ signed: true, bounds: { min: -6, max: 6 } })
// the personal contrast: -12 ... +12 scale points
const contrastValue = () => scalePointsValue({ signed: true, bounds: { min: -12, max: 12 } })
// the axis of both figures: the steps of the scale with their signs
const axisValue = () => numberValue({ signed: true, decimals: 0, axisLabelKey: "axes.ecRating" })
const SCALE_RANGE = { min: -3, max: 3 } as const

// one word under each pair of series: the projector draws a group label
// under two narrow bands; the sentence under the headline names the groups in full
const GROUPS = {
    P: { id: "pleasant", label: "Pleasant", labelKey: labels.groupPleasant, seriesIds: ["posPre", "posPost"] },
    U: { id: "unpleasant", label: "Unpleasant", labelKey: labels.groupUnpleasant, seriesIds: ["negPre", "negPost"] },
    N: { id: "neutral", label: "Neutral", labelKey: labels.groupNeutral, seriesIds: ["neuPre", "neuPost"] }
} as const

const series = (id: string, key: string, after: boolean, qualifies?: (summary: Record<string, unknown>) => boolean) =>
    field(id, key, after ? "After" : "Before", ratingValue(), after ? labels.after : labels.before, qualifies ? { qualifies } : undefined)

// The further figure over the four-name set: the same -3 ... +3 axis as the
// main figure (range: the plot builder copies it into the snapshot, where
// ConditionsPlot reads it; the type of a further figure does not list it)
const FOUR_NAME_PLOT = {
    connection: "ordered" as const,
    domain: "scale" as const,
    range: { ...SCALE_RANGE },
    value: axisValue(),
    series: [series("posPre", "posPre", false), series("posPost", "posPost", true), series("negPre", "negPre", false), series("negPost", "negPost", true)],
    groups: [{ ...GROUPS.P, seriesIds: [...GROUPS.P.seriesIds] }, { ...GROUPS.U, seriesIds: [...GROUPS.U.seriesIds] }],
    showCounts: true
}

const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run without the repeats (counted apart)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const sumOf = (rows: Array<Record<string, unknown>>, key: string) => rows.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)
const interruptedBy = (runs: PresenterRuns, reasons: readonly string[]) => firstRuns(runs).filter((summary) => summary.studyInterrupted === true && reasons.includes(String(summary.interruptReason))).length
// the material language of a run (from its material version; German for a run without a known one)
const materialLanguageOf = (summary: Record<string, unknown>) => ecMaterialLanguageOfVersion(summary.materialVersion)
// the rows per material version and the mixed note: German for a run without a version, none for
// an unknown version (as the word values, ecWordValues)
const runLanguageOf = (summary: Record<string, unknown>) => ecRunMaterialLanguage(summary)
const runsInLanguage = (runs: PresenterRuns, language: string) => firstRuns(runs).filter((summary) => runLanguageOf(summary) === language).length
// the runs with the German set on a page in another language (since Batch 11 only stored runs from before)
const germanMaterialRunsOfOtherPages = (runs: PresenterRuns) => firstRuns(runs).filter((summary) => typeof summary.uiLanguage === "string" && summary.uiLanguage !== "de" && materialLanguageOf(summary) === "de").length
// a further language's material in the session: only then the rows per material version
const hasFurtherLanguage = (runs: PresenterRuns) => firstRuns(runs).some((summary) => { const language = runLanguageOf(summary); return language !== null && language !== EC_MATERIAL_SPEC.fallback })
const languageRow = (language: string) => (runs: PresenterRuns) => hasFurtherLanguage(runs) && runsInLanguage(runs, language) > 0
const attributionTotal = (runs: PresenterRuns, valence: EcValence, outcome: EcAttributionOutcome) => runs.counted.reduce((sum, summary) => sum + (ecAttributionCounts(summary)?.[valence][outcome] ?? 0), 0)
function medianMaxDeviation(runs: PresenterRuns): { amount: number | null; count: number } {
    const values = firstRuns(runs).filter((summary) => summary.pairingComplete === true).map((summary) => getNumericValue(summary, "pairingMaxDevMs")).filter(isFiniteNumber)
    return { amount: values.length > 0 ? computeMedianOf(values) : null, count: values.length }
}

const ATTRIBUTION_ROWS: Array<{ valence: EcValence; outcome: EcAttributionOutcome; label: string; labelKey: string }> = [
    { valence: "P", outcome: "correct", label: "Names paired with pleasant words: answered pleasant", labelKey: labels.attribPCorrect },
    { valence: "P", outcome: "wrong", label: "Names paired with pleasant words: answered unpleasant or neutral", labelKey: labels.attribPWrong },
    { valence: "P", outcome: "dontKnow", label: "Names paired with pleasant words: don't know", labelKey: labels.attribPDontKnow },
    { valence: "P", outcome: "missing", label: "Names paired with pleasant words: no answer", labelKey: labels.attribPMissing },
    { valence: "U", outcome: "correct", label: "Names paired with unpleasant words: answered unpleasant", labelKey: labels.attribUCorrect },
    { valence: "U", outcome: "wrong", label: "Names paired with unpleasant words: answered pleasant or neutral", labelKey: labels.attribUWrong },
    { valence: "U", outcome: "dontKnow", label: "Names paired with unpleasant words: don't know", labelKey: labels.attribUDontKnow },
    { valence: "U", outcome: "missing", label: "Names paired with unpleasant words: no answer", labelKey: labels.attribUMissing },
    { valence: "N", outcome: "correct", label: "Names paired with neutral words: answered neutral", labelKey: labels.attribNCorrect },
    { valence: "N", outcome: "wrong", label: "Names paired with neutral words: answered pleasant or unpleasant", labelKey: labels.attribNWrong },
    { valence: "N", outcome: "dontKnow", label: "Names paired with neutral words: don't know", labelKey: labels.attribNDontKnow },
    { valence: "N", outcome: "missing", label: "Names paired with neutral words: no answer", labelKey: labels.attribNMissing }
]

const TAGS: Record<EcValence, { tag: string; tagKey: string }> = {
    P: { tag: "pleasant", tagKey: labels.tagPleasant },
    U: { tag: "unpleasant", tagKey: labels.tagUnpleasant },
    N: { tag: "neutral", tagKey: labels.tagNeutral }
}

// the sentence that names both denominators (every snapshot: the class
// and each device group)
export function evaluativeConditioningAnnotations(heroCount: number, summaries: Array<Record<string, unknown>>): PresenterAnnotation[] {
    if (heroCount === 0) return []
    const six = summaries.filter(hasEcSixNames).length
    // all six names imply the four: equal counts are the same persons
    if (six === heroCount) return [{ id: "denominators", key: EC_PRESENTER_KEYS.denominatorsSame, params: { count: heroCount }, tone: "note" }]
    // "Klassenmittel ab zwei Personen": a figure of one person says so
    if (six === 1) return [{ id: "denominators", key: EC_PRESENTER_KEYS.denominatorsSingle, params: { four: heroCount }, tone: "caution" }]
    return [{ id: "denominators", key: EC_PRESENTER_KEYS.denominators, params: { four: heroCount, six }, tone: "note" }]
}

export const evaluativeConditioningPresenter: PresenterTaskDefinition = {
    heroValue: contrastValue(),
    // the cards without their own people: the headline's persons
    qualifies: hasEcContrast,
    plot: {
        connection: "ordered",
        domain: "scale",
        range: { ...SCALE_RANGE },
        value: axisValue(),
        series: [
            series("posPre", "posPre", false, hasEcSixNames),
            series("posPost", "posPost", true, hasEcSixNames),
            series("negPre", "negPre", false, hasEcSixNames),
            series("negPost", "negPost", true, hasEcSixNames),
            series("neuPre", "neuPre", false, hasEcSixNames),
            series("neuPost", "neuPost", true, hasEcSixNames)
        ],
        groups: [GROUPS.P, GROUPS.U, GROUPS.N].map((group) => ({ ...group, seriesIds: [...group.seriesIds] })),
        showCounts: true
    },
    cards: [
        field("posChange", "posChange", "Mean change: names paired with pleasant words", changeValue(), labels.posChange, { everyone: true }),
        field("negChange", "negChange", "Mean change: names paired with unpleasant words", changeValue(), labels.negChange, { everyone: true }),
        field("neuChange", "neuChange", "Mean change: names paired with neutral words", changeValue(), labels.neuChange, { everyone: true }),
        field("wordPos", "wordPosMean", "Word check: pleasant words (mean rating)", ratingValue(), labels.wordPos, { everyone: true }),
        field("wordNeg", "wordNegMean", "Word check: unpleasant words (mean rating)", ratingValue(), labels.wordNeg, { everyone: true }),
        field("wordNeu", "wordNeuMean", "Word check: neutral words (mean rating)", ratingValue(), labels.wordNeu, { everyone: true }),
        field("attribMatching", "attribCorrect", "Attribution answers per person matching their own pairing (of 6)", countValue({ decimals: 1, max: 6 }), labels.attribMatching, {
            everyone: true,
            getValue: (summary) => (summary.complete === true ? getNumericValue(summary, "attribCorrect") : null)
        })
    ],
    supplementary: [{
        id: "fourNames",
        title: "Pleasantly and unpleasantly paired names: everyone who rated all four names",
        titleKey: labels.fourNamesTitle,
        descriptionKey: EC_PRESENTER_KEYS.fourNames,
        qualifies: hasEcContrast,
        plot: FOUR_NAME_PLOT
    }],
    heroDots: { reference: 0, referenceLabel: "No difference", referenceLabelKey: labels.dotsReference, label: "Personal differences", labelKey: labels.dots },
    // no complete pairing phase yet, or ratings of the same names missing
    emptyKeyFor: (summaries) => (summaries.some((summary) => summary.pairingComplete === true) ? EC_PRESENTER_KEYS.empty : EC_PRESENTER_KEYS.noPairing),
    allExcludedKey: EC_PRESENTER_KEYS.noPairing,
    // the class mean from two persons; two to nine the specification's line
    singleObservationNote: true,
    smallGroupNote: true,
    smallGroupLimit: EC_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupKey: EC_PRESENTER_KEYS.smallGroup,
    // a class mean shown as 0 (two decimals), from two persons
    heroNote: { key: EC_PRESENTER_KEYS.heroNote, when: (metric) => metric.count >= 2 && Math.abs(Number(metric.mean.toFixed(2))) === 0 },
    annotate: ({ heroCount, summaries }) => evaluativeConditioningAnnotations(heroCount, summaries),
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device in the session run (repeatMarker.ts): kept apart
        { id: "repeat", label: "task already started once on the same device", labelKey: labels.reasonRepeat, matches: (summary) => summary.repeat === true },
        // short on the projector: the causes stand in the methods block
        { id: "interrupted", label: "pairing phase interrupted", labelKey: labels.reasonInterrupted, matches: (summary) => summary.studyInterrupted === true },
        { id: "skipped", label: "task skipped", labelKey: labels.reasonSkipped, matches: (summary) => summary.skipped === true },
        { id: "missing", label: "a rating of a pleasantly or unpleasantly paired name missing before or after", labelKey: labels.reasonMissing, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: labels.methodsTitle,
        descriptionKey: EC_PRESENTER_KEYS.methods,
        rows: [
            { id: "received", label: "Runs received (counted and left out)", labelKey: labels.received, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).length }) },
            { id: "pairingComplete", label: "Runs with the complete pairing phase (2 × 24 pairings)", labelKey: labels.pairingComplete, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.pairingComplete === true).length }) },
            { id: "fourNames", label: "Persons with all four pleasantly and unpleasantly paired names rated before and after (headline)", labelKey: labels.fourNames, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(hasEcContrast).length }) },
            { id: "sixNames", label: "Persons with all six names rated before and after (three-group figure)", labelKey: labels.sixNames, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(hasEcSixNames).length }) },
            { id: "interruptedHidden", label: "Pairing phase ended: page hidden", labelKey: labels.interruptedHidden, value: countValue(), compute: (runs) => ({ amount: interruptedBy(runs, ["hidden"]) }) },
            { id: "interruptedBlur", label: "Pairing phase ended: another window in front", labelKey: labels.interruptedBlur, value: countValue(), compute: (runs) => ({ amount: interruptedBy(runs, ["blur"]) }) },
            { id: "interruptedView", label: "Pairing phase ended: window width, zoom, orientation or layout changed", labelKey: labels.interruptedView, value: countValue(), compute: (runs) => ({ amount: interruptedBy(runs, ["width", "zoom", "pinch", "orientation", "stage"]) }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: labels.repeats, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true).length }) },
            { id: "skipped", label: "Skipped runs", labelKey: labels.skipped, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.skipped === true).length }) },
            { id: "timeoutsPre", label: "Name ratings without an answer within 6 s, before the pairings", labelKey: labels.timeoutsPre, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "timeoutsPre") }) },
            { id: "timeoutsPost", label: "Name ratings without an answer within 6 s, after the pairings", labelKey: labels.timeoutsPost, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "timeoutsPost") }) },
            { id: "timeoutsWord", label: "Word ratings without an answer within 4 s", labelKey: labels.timeoutsWord, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "timeoutsWord") }) },
            { id: "timeoutsQuestion", label: "Attribution questions without an answer within 6 s", labelKey: labels.timeoutsQuestion, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "timeoutsQuestion") }) },
            { id: "interruptedRatings", label: "Ratings and questions interrupted by a hidden page or another window (shown again once)", labelKey: labels.interruptedRatings, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "interruptedRatings") }) },
            // the attribution answers by the name's actual group: a separate
            // description, over the persons in the class results
            ...ATTRIBUTION_ROWS.map((row) => ({ id: `attrib${row.valence}${row.outcome}`, label: row.label, labelKey: row.labelKey, value: countValue(), compute: (runs: PresenterRuns) => ({ amount: attributionTotal(runs, row.valence, row.outcome) }) })),
            // the runs with the German set on a page in another language (v0.23: a
            // French, Spanish, Italian or Brazilian Portuguese page runs its own set;
            // Batch 11: an English page too, so only stored runs from before count here,
            // and the row stands only while there is one: review F2)
            { id: "englishRuns", label: "Runs from English pages with the German material (before English material existed)", labelKey: labels.englishRuns, value: countValue(), compute: (runs) => ({ amount: germanMaterialRunsOfOtherPages(runs) }), when: (runs) => germanMaterialRunsOfOtherPages(runs) > 0 },
            // v0.23: the runs per material version, only in a session with a run of a further language
            ...materialLanguageMethodRows("evaluative_conditioning", {
                de: { id: "runsDe", label: "Runs with the German material (ec-word-de-v1)", labelKey: labels.runsDe, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "de") }), when: languageRow("de") },
                en: { id: "runsEn", label: "Runs with the English material (ec-word-en-v1)", labelKey: labels.runsEn, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "en") }), when: languageRow("en") },
                fr: { id: "runsFr", label: "Runs with the French material (ec-word-fr-v1)", labelKey: labels.runsFr, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "fr") }), when: languageRow("fr") },
                es: { id: "runsEs", label: "Runs with the Spanish material (ec-word-es-v1)", labelKey: labels.runsEs, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "es") }), when: languageRow("es") },
                it: { id: "runsIt", label: "Runs with the Italian material (ec-word-it-v1)", labelKey: labels.runsIt, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "it") }), when: languageRow("it") },
                pt: { id: "runsPt", label: "Runs with the Brazilian Portuguese material (ec-word-pt-BR-v1)", labelKey: labels.runsPt, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "pt") }), when: languageRow("pt") },
                el: { id: "runsEl", label: "Runs with the Greek material (ec-word-el-v1)", labelKey: labels.runsEl, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "el") }), when: languageRow("el") },
                pl: { id: "runsPl", label: "Runs with the Polish material (ec-word-pl-v1)", labelKey: labels.runsPl, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "pl") }), when: languageRow("pl") },
                tr: { id: "runsTr", label: "Runs with the Turkish material (ec-word-tr-v1)", labelKey: labels.runsTr, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "tr") }), when: languageRow("tr") },
                zh: { id: "runsZh", label: "Runs with the Chinese material (ec-word-zh-v1)", labelKey: labels.runsZh, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "zh") }), when: languageRow("zh") },
                ja: { id: "runsJa", label: "Runs with the Japanese material (ec-word-ja-v1)", labelKey: labels.runsJa, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "ja") }), when: languageRow("ja") },
                ar: { id: "runsAr", label: "Runs with the Arabic material (ec-word-ar-v1)", labelKey: labels.runsAr, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "ar") }), when: languageRow("ar") },
                fa: { id: "runsFa", label: "Runs with the Persian material (ec-word-fa-v1)", labelKey: labels.runsFa, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "fa") }), when: languageRow("fa") },
                he: { id: "runsHe", label: "Runs with the Hebrew material (ec-word-he-v1)", labelKey: labels.runsHe, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "he") }), when: languageRow("he") },
                hu: { id: "runsHu", label: "Runs with the Hungarian material (ec-word-hu-v1)", labelKey: labels.runsHu, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "hu") }), when: languageRow("hu") }
            }),
            { id: "timingOff", label: "Pairing phases more than 50 ms off their plan (sum over the runs)", labelKey: labels.timingOff, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), "pairingOffCount") }) },
            { id: "timingMax", label: "Largest deviation of a pairing phase from its plan, median of the persons", labelKey: labels.timingMax, value: msValue({ decimals: 0 }), compute: medianMaxDeviation }
        ],
        // v0.23: runs with material in more than one language (the name ratings pooled, the words apart)
        warnings: [
            { id: "mixedLanguages", key: EC_PRESENTER_KEYS.mixedLanguages, when: (runs) => new Set(firstRuns(runs).map(runLanguageOf).filter((language) => language !== null)).size > 1 }
        ]
    },
    // the word check one word at a time (dashboard, after the reveal)
    itemOverview: {
        title: "Word check: every word",
        titleKey: labels.wordsTitle,
        descriptionKey: EC_PRESENTER_KEYS.words,
        itemHeader: { label: "Word", labelKey: labels.wordsItem },
        columns: [{ id: "rating", label: "Mean rating (−3 to +3)", labelKey: labels.wordsColumn }],
        value: ratingValue(),
        // the German words, then the words of each further language; a language's
        // words are listed only once a run of that language rated one of them
        // (group), the German ones also while nobody rated anything (as before v0.23)
        items: EC_MATERIAL_SPEC.variants.flatMap((variant) => variant.material.words.map((entry) => ({
            id: ecWordItemId(variant.language, entry.id),
            label: entry.word,
            lang: materialLangTag(variant.language),
            group: variant.language,
            ...TAGS[entry.valence]
        }))),
        qualifies: (summary) => typeof summary.wordLog === "string" && summary.wordLog.length > 0,
        readValues: ecWordValues
    }
}
