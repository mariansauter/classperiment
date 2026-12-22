// The class view of valence contingency learning (valence_contingency,
// v0.18.4; students see "Assigning words quickly"). The headline is the
// equal-weighted class mean of the personal extra times in rare
// combinations (per letter string the median of the valid correct times
// rare minus frequent, blocks 2 and 3, then the mean of the four
// differences) with its t-interval, over the persons with enough valid
// times at all four letter strings; every personal value as a dot with the
// 0 line beside the figure (the projector's side panel). The main figure:
// "Frequent combination" and "Rare combination" (the mean of each person's
// four medians) of exactly the same persons, a faint line per person and
// the automatic paired panel. The errors stand on their own axis in a
// further figure with its own persons and n (the projector's companion
// under the main figure). Behind disclosures on the dashboard: both
// measures over the persons valid for both (the specification's combined
// view), timeouts and answers under 200 ms, and the descriptive course over
// the three blocks with block 1 marked as the lead-in. One person is a
// single observation, two to nine get the specification's small-group
// line, nobody the specification's empty text. The counts line names every
// reason a finished run is not in the result; a methods block (dashboard)
// counts the runs per material language (a warning when a session mixes
// both), the denominators, the technical disturbances by cause, timeouts,
// early answers, the measured letter-string phase and the questions coded
// by the trained category. No norms, no labels for persons.
import type { PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import { VCL_MATERIAL_VERSIONS, VCL_THRESHOLDS } from "./taskMetadata"
import { vclAwarenessTotals, vclBlocksQualify, vclBothQualify, vclErrQualifies, vclOmissionsQualify, vclParseBlockRts, vclParsePair, vclRtQualifies, vclShareOf } from "./valenceContingencyLogic"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

const labels = {
    frequent: `${LABEL_PREFIX}.vclFrequent`,
    rare: `${LABEL_PREFIX}.vclRare`,
    mainTitle: `${LABEL_PREFIX}.vclMainTitle`,
    dots: `${LABEL_PREFIX}.vclDots`,
    dotsReference: `${LABEL_PREFIX}.vclDotsReference`,
    errTitle: `${LABEL_PREFIX}.vclErrTitle`,
    errDifference: `${LABEL_PREFIX}.vclErrDifference`,
    rtDifference: `${LABEL_PREFIX}.vclRtDifference`,
    sameDisclosure: `${LABEL_PREFIX}.vclSameDisclosure`,
    sameRtTitle: `${LABEL_PREFIX}.vclSameRtTitle`,
    sameErrTitle: `${LABEL_PREFIX}.vclSameErrTitle`,
    omissionsDisclosure: `${LABEL_PREFIX}.vclOmissionsDisclosure`,
    omissionsTitle: `${LABEL_PREFIX}.vclOmissionsTitle`,
    groupTimeouts: `${LABEL_PREFIX}.vclGroupTimeouts`,
    groupEarly: `${LABEL_PREFIX}.vclGroupEarly`,
    frequentShort: `${LABEL_PREFIX}.vclFrequentShort`,
    rareShort: `${LABEL_PREFIX}.vclRareShort`,
    blocksDisclosure: `${LABEL_PREFIX}.vclBlocksDisclosure`,
    blocksTitle: `${LABEL_PREFIX}.vclBlocksTitle`,
    block1: `${LABEL_PREFIX}.vclBlock1`,
    block2: `${LABEL_PREFIX}.vclBlock2`,
    block3: `${LABEL_PREFIX}.vclBlock3`,
    timeouts: `${LABEL_PREFIX}.vclTimeouts`,
    early: `${LABEL_PREFIX}.vclEarly`,
    effectB1: `${LABEL_PREFIX}.vclEffectB1`,
    effectB2: `${LABEL_PREFIX}.vclEffectB2`,
    effectB3: `${LABEL_PREFIX}.vclEffectB3`,
    awareness: `${LABEL_PREFIX}.vclAwareness`,
    dontKnow: `${LABEL_PREFIX}.vclDontKnow`,
    contrastNamed: `${LABEL_PREFIX}.vclContrastNamed`,
    contrastNotNamed: `${LABEL_PREFIX}.vclContrastNotNamed`,
    reasonRepeat: `${LABEL_PREFIX}.vclReasonRepeat`,
    reasonSkipped: `${LABEL_PREFIX}.vclReasonSkipped`,
    reasonTechnical: `${LABEL_PREFIX}.vclReasonTechnical`,
    reasonIncomplete: `${LABEL_PREFIX}.vclReasonIncomplete`,
    reasonTooFew: `${LABEL_PREFIX}.vclReasonTooFew`,
    methodsTitle: `${LABEL_PREFIX}.vclMethodsTitle`,
    runsDe: `${LABEL_PREFIX}.vclRunsDe`,
    runsEn: `${LABEL_PREFIX}.vclRunsEn`,
    received: `${LABEL_PREFIX}.vclReceived`,
    rtPersons: `${LABEL_PREFIX}.vclRtPersons`,
    errPersons: `${LABEL_PREFIX}.vclErrPersons`,
    bothPersons: `${LABEL_PREFIX}.vclBothPersons`,
    completeRuns: `${LABEL_PREFIX}.vclCompleteRuns`,
    skippedRuns: `${LABEL_PREFIX}.vclSkippedRuns`,
    technicalRuns: `${LABEL_PREFIX}.vclTechnicalRuns`,
    repeatRuns: `${LABEL_PREFIX}.vclRepeatRuns`,
    techHidden: `${LABEL_PREFIX}.vclTechHidden`,
    techBlur: `${LABEL_PREFIX}.vclTechBlur`,
    techWindow: `${LABEL_PREFIX}.vclTechWindow`,
    techTiming: `${LABEL_PREFIX}.vclTechTiming`,
    timeoutsTotal: `${LABEL_PREFIX}.vclTimeoutsTotal`,
    earlyTotal: `${LABEL_PREFIX}.vclEarlyTotal`,
    preTargetTotal: `${LABEL_PREFIX}.vclPreTargetTotal`,
    nonwordMedian: `${LABEL_PREFIX}.vclNonwordMedian`,
    awareFits: `${LABEL_PREFIX}.vclAwareFits`,
    awareOther: `${LABEL_PREFIX}.vclAwareOther`,
    awareDontKnow: `${LABEL_PREFIX}.vclAwareDontKnow`,
    awareNone: `${LABEL_PREFIX}.vclAwareNone`,
    durationMedian: `${LABEL_PREFIX}.vclDurationMedian`
} as const

// the full message keys of the task's sentences
export const VCL_PRESENTER_KEYS = {
    empty: `${PRESENTER_PREFIX}.emptyStates.valence_contingency`,
    emptyErrors: `${PRESENTER_PREFIX}.emptyStates.valence_contingency_errors`,
    emptySame: `${PRESENTER_PREFIX}.emptyStates.valence_contingency_same`,
    emptyBlocks: `${PRESENTER_PREFIX}.emptyStates.valence_contingency_blocks`,
    smallGroup: `${PRESENTER_PREFIX}.smallGroupNotes.valence_contingency`,
    errors: `${PRESENTER_PREFIX}.supplementaryDescriptions.valence_contingency_errors`,
    sameRt: `${PRESENTER_PREFIX}.supplementaryDescriptions.valence_contingency_sameRt`,
    sameErrors: `${PRESENTER_PREFIX}.supplementaryDescriptions.valence_contingency_sameErrors`,
    omissions: `${PRESENTER_PREFIX}.supplementaryDescriptions.valence_contingency_omissions`,
    blocks: `${PRESENTER_PREFIX}.supplementaryDescriptions.valence_contingency_blocks`,
    blocksLegend: `${PRESENTER_PREFIX}.supplementaryLegends.valence_contingency_blocks`,
    methods: `${PRESENTER_PREFIX}.methodsDescriptions.valence_contingency`,
    mixedLanguages: `${PRESENTER_PREFIX}.methodsWarnings.valence_contingency_mixedLanguages`
} as const

// ms values in whole milliseconds (the class card and the hero alike)
const timeValue = () => msValue({ decimals: 0 })
// one decimal (v0.18.13): the student's summary says "-0.5 ms", and the class card follows the hero's decimals
const contrastValue = () => msValue({ signed: true, decimals: 1 })
// a difference of two error rates, -100 to +100 points
const pointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })
const rateValue = () => percentValue({ decimals: 1 })

const numberOf = (summary: Record<string, unknown>, key: string) => getNumericValue(summary, key)

// the frequent and rare pair of a figure
const pair = (prefix: string, keys: readonly [string, string], value: () => ReturnType<typeof timeValue>) => [
    field(`${prefix}Frequent`, keys[0], "Frequent combination", value(), labels.frequent),
    field(`${prefix}Rare`, keys[1], "Rare combination", value(), labels.rare)
]

const RT_PLOT = (series = pair("rt", ["frequentRt", "rareRt"], timeValue)) => ({
    connection: "discrete" as const,
    domain: "tight" as const,
    value: msValue({ decimals: 0, axisLabelKey: "axes.vclRt" }),
    series,
    showCounts: true
})

const ERROR_PLOT = () => ({
    connection: "discrete" as const,
    domain: "zero" as const,
    value: percentValue({ decimals: 0, axisLabelKey: "axes.vclErrors" }),
    series: pair("err", ["errFrequent", "errRare"], rateValue),
    showCounts: true,
    bars: true as const
})

// the persons' sum of a "frequent|rare" count
const pairSum = (summary: Record<string, unknown>, key: string): number | null => {
    const [frequent, rare] = vclParsePair(summary[key])
    return frequent !== null && rare !== null ? frequent + rare : null
}

// the rare-minus-frequent difference of a block's pooled medians (descriptive)
const blockEffect = (block: 1 | 2 | 3) => (summary: Record<string, unknown>): number | null => {
    const values = vclParseBlockRts(summary.blockRts)
    const frequent = values[(block - 1) * 2]
    const rare = values[(block - 1) * 2 + 1]
    return frequent !== null && rare !== null ? rare - frequent : null
}

const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run without the repeats (counted apart)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const sumOf = (rows: ReadonlyArray<Record<string, unknown>>, read: (summary: Record<string, unknown>) => number | null) => rows.reduce((sum, summary) => sum + (read(summary) ?? 0), 0)
const causeOf = (index: number) => (summary: Record<string, unknown>): number | null => {
    const parts = typeof summary.technicalCauses === "string" ? summary.technicalCauses.split("|").map(Number) : []
    return Number.isFinite(parts[index]) ? parts[index] : null
}
const runsWith = (runs: PresenterRuns, matches: (summary: Record<string, unknown>) => boolean) => firstRuns(runs).filter(matches).length

function medianOf(values: number[]): { amount: number | null; count: number } {
    return { amount: values.length > 0 ? computeMedianOf(values) : null, count: values.length }
}

export const valenceContingencyPresenter: PresenterTaskDefinition = {
    heroValue: contrastValue(),
    // the main figure, the paired panel and the dots: the persons of the headline
    qualifies: vclRtQualifies,
    plot: {
        ...RT_PLOT(),
        // every person's two values as a faint line (dashboard and projector; never published)
        individualPairs: true,
        title: { label: "Reaction time in frequent and rare combinations", labelKey: labels.mainTitle }
    },
    cards: [
        field("timeouts", "timeoutsFR", "No answer within 1.8 s per person (blocks 2 and 3, of 96 trials)", countValue({ decimals: 1, max: 96 }), labels.timeouts, { everyone: true, getValue: (summary) => pairSum(summary, "timeoutsFR") }),
        field("early", "earlyFR", "Answers under 200 ms per person (blocks 2 and 3)", countValue({ decimals: 1, max: 96 }), labels.early, { everyone: true, getValue: (summary) => pairSum(summary, "earlyFR") }),
        field("effectB1", "blockRts", "Rare minus frequent in block 1 (lead-in, not in the main value)", contrastValue(), labels.effectB1, { everyone: true, getValue: blockEffect(1) }),
        field("effectB2", "blockRts", "Rare minus frequent in block 2 (all four letter strings together)", contrastValue(), labels.effectB2, { everyone: true, getValue: blockEffect(2) }),
        field("effectB3", "blockRts", "Rare minus frequent in block 3 (all four letter strings together)", contrastValue(), labels.effectB3, { everyone: true, getValue: blockEffect(3) }),
        field("awareness", "awarenessCorrect", "Letter strings assigned correctly per person (of 4)", countValue({ decimals: 1, max: 4 }), labels.awareness, { everyone: true }),
        field("dontKnow", "awarenessDontKnow", "“Don't know” answers per person (of 4)", countValue({ decimals: 1, max: 4 }), labels.dontKnow, { everyone: true }),
        // v0.18.17: the contrast by the questions, over the persons of the headline
        field("contrastNamed", "rtContrastNamed", "Rare minus frequent, letter strings whose category was named", contrastValue(), labels.contrastNamed),
        field("contrastNotNamed", "rtContrastNotNamed", "Rare minus frequent, letter strings whose category was not named (other category or don't know)", contrastValue(), labels.contrastNotNamed)
    ],
    heroDots: { reference: 0, referenceLabel: "No difference", referenceLabelKey: labels.dotsReference, label: "Personal differences (rare − frequent)", labelKey: labels.dots },
    supplementary: [
        {
            id: "errors",
            title: "Errors in frequent and rare combinations",
            titleKey: labels.errTitle,
            descriptionKey: VCL_PRESENTER_KEYS.errors,
            qualifies: vclErrQualifies,
            plot: ERROR_PLOT(),
            difference: { label: "Rare minus frequent", labelKey: labels.errDifference, value: pointsValue(), getValue: (summary) => numberOf(summary, "errDelta") },
            // kept with the specification's sentence while nobody has enough answers
            emptyKey: VCL_PRESENTER_KEYS.emptyErrors,
            keepEmpty: (summaries) => summaries.length > 0
        },
        // the specification's combined view: both measures over the persons valid for both
        {
            id: "sameRt",
            title: "Reaction time: persons valid in both measures",
            titleKey: labels.sameRtTitle,
            descriptionKey: VCL_PRESENTER_KEYS.sameRt,
            qualifies: vclBothQualify,
            plot: RT_PLOT(pair("sameRt", ["frequentRt", "rareRt"], timeValue)),
            difference: { label: "Rare minus frequent", labelKey: labels.rtDifference, value: contrastValue(), getValue: (summary) => numberOf(summary, "rtContrast") },
            disclosure: { id: "same", title: "Same persons in both measures", titleKey: labels.sameDisclosure },
            emptyKey: VCL_PRESENTER_KEYS.emptySame,
            keepEmpty: (summaries) => summaries.length > 0
        },
        {
            id: "sameErrors",
            title: "Errors: persons valid in both measures",
            titleKey: labels.sameErrTitle,
            descriptionKey: VCL_PRESENTER_KEYS.sameErrors,
            qualifies: vclBothQualify,
            plot: { ...ERROR_PLOT(), series: pair("sameErr", ["errFrequent", "errRare"], rateValue) },
            difference: { label: "Rare minus frequent", labelKey: labels.errDifference, value: pointsValue(), getValue: (summary) => numberOf(summary, "errDelta") },
            disclosure: { id: "same", title: "Same persons in both measures", titleKey: labels.sameDisclosure }
        },
        {
            id: "omissions",
            title: "No answer and answers under 200 ms (blocks 2 and 3)",
            titleKey: labels.omissionsTitle,
            descriptionKey: VCL_PRESENTER_KEYS.omissions,
            qualifies: vclOmissionsQualify,
            plot: {
                connection: "discrete",
                domain: "zero",
                value: percentValue({ decimals: 0, axisLabelKey: "axes.vclOmissions" }),
                series: [
                    field("timeoutsF", "timeoutsFR", "Frequent", rateValue(), labels.frequentShort, { getValue: (summary) => vclShareOf(summary, "timeoutsFR", 0) }),
                    field("timeoutsR", "timeoutsFR", "Rare", rateValue(), labels.rareShort, { getValue: (summary) => vclShareOf(summary, "timeoutsFR", 1) }),
                    field("earlyF", "earlyFR", "Frequent", rateValue(), labels.frequentShort, { getValue: (summary) => vclShareOf(summary, "earlyFR", 0) }),
                    field("earlyR", "earlyFR", "Rare", rateValue(), labels.rareShort, { getValue: (summary) => vclShareOf(summary, "earlyFR", 1) })
                ],
                groups: [
                    { id: "timeouts", label: "No answer within 1.8 s", labelKey: labels.groupTimeouts, seriesIds: ["timeoutsF", "timeoutsR"] },
                    { id: "early", label: "Under 200 ms", labelKey: labels.groupEarly, seriesIds: ["earlyF", "earlyR"] }
                ],
                showCounts: true,
                bars: true
            },
            disclosure: { id: "omissions", title: "No answer and answers under 200 ms", titleKey: labels.omissionsDisclosure }
        },
        {
            id: "blocks",
            title: "Reaction time per block (descriptive)",
            titleKey: labels.blocksTitle,
            descriptionKey: VCL_PRESENTER_KEYS.blocks,
            qualifies: vclBlocksQualify,
            plot: {
                connection: "discrete",
                domain: "tight",
                value: msValue({ decimals: 0, axisLabelKey: "axes.vclRt" }),
                series: ([1, 2, 3] as const).flatMap((block) => [
                    field(`b${block}f`, "blockRts", "Frequent", timeValue(), labels.frequentShort, { getValue: (summary) => vclParseBlockRts(summary.blockRts)[(block - 1) * 2] }),
                    field(`b${block}r`, "blockRts", "Rare", timeValue(), labels.rareShort, { getValue: (summary) => vclParseBlockRts(summary.blockRts)[(block - 1) * 2 + 1] })
                ]),
                groups: [
                    { id: "block1", label: "Block 1: lead-in, not in the main value", labelKey: labels.block1, seriesIds: ["b1f", "b1r"] },
                    { id: "block2", label: "Block 2", labelKey: labels.block2, seriesIds: ["b2f", "b2r"] },
                    { id: "block3", label: "Block 3", labelKey: labels.block3, seriesIds: ["b3f", "b3r"] }
                ],
                showCounts: true
            },
            legendKey: VCL_PRESENTER_KEYS.blocksLegend,
            disclosure: { id: "blocks", title: "Course over the three blocks", titleKey: labels.blocksDisclosure },
            emptyKey: VCL_PRESENTER_KEYS.emptyBlocks,
            keepEmpty: (summaries) => summaries.length > 0
        }
    ],
    // the error figure under the main figure on the projector, with its own n
    projectorCompanion: "errors",
    // the specification's empty text: too few correct answers at a letter string
    emptyKey: VCL_PRESENTER_KEYS.empty,
    allExcludedKey: VCL_PRESENTER_KEYS.empty,
    // one person: "single observation"; the class mean from two; two to nine the specification's line
    singleObservationNote: true,
    smallGroupNote: true,
    smallGroupLimit: VCL_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupKey: VCL_PRESENTER_KEYS.smallGroup,
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device in the session run (repeatMarker.ts): kept apart
        { id: "repeat", label: "repeated on the same device", labelKey: labels.reasonRepeat, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "skipped", labelKey: labels.reasonSkipped, matches: (summary) => summary.skipped === true },
        { id: "technical", label: "more than 7 disturbed trials", labelKey: labels.reasonTechnical, matches: (summary) => (getNumericValue(summary, "technicalCount") ?? 0) > VCL_THRESHOLDS.MAX_TECHNICAL },
        { id: "incomplete", label: "not all trials shown", labelKey: labels.reasonIncomplete, matches: (summary) => summary.complete !== true },
        // the rest: too few valid correct times at a letter string
        { id: "tooFew", label: "too few valid times at a letter string", labelKey: labels.reasonTooFew, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: labels.methodsTitle,
        descriptionKey: VCL_PRESENTER_KEYS.methods,
        rows: [
            ...materialLanguageMethodRows("valence_contingency", {
                de: { id: "runsDe", label: `Runs with the German material (${VCL_MATERIAL_VERSIONS.de})`, labelKey: labels.runsDe, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.language === "de") }) },
                en: { id: "runsEn", label: `Runs with the English material (${VCL_MATERIAL_VERSIONS.en})`, labelKey: labels.runsEn, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.language === "en") }) }
            }),
            { id: "received", label: "Runs received (counted and left out)", labelKey: labels.received, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).length }) },
            { id: "rtPersons", label: "Persons in the RT comparison (at least 12 frequent and 4 rare valid times at every letter string)", labelKey: labels.rtPersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(vclRtQualifies).length }) },
            { id: "errPersons", label: "Persons in the error comparison (at least 15 frequent and 5 rare timely answers at every letter string)", labelKey: labels.errPersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(vclErrQualifies).length }) },
            { id: "bothPersons", label: "Persons in both comparisons", labelKey: labels.bothPersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(vclBothQualify).length }) },
            { id: "complete", label: "Complete runs (all 144 trials shown)", labelKey: labels.completeRuns, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.complete === true) }) },
            { id: "skipped", label: "Skipped runs", labelKey: labels.skippedRuns, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.skipped === true) }) },
            { id: "technical", label: "Runs with more than 7 technically disturbed trials (in no figure)", labelKey: labels.technicalRuns, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => (getNumericValue(summary, "technicalCount") ?? 0) > VCL_THRESHOLDS.MAX_TECHNICAL) }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: labels.repeatRuns, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true).length }) },
            { id: "techHidden", label: "Technically disturbed trials: page in the background", labelKey: labels.techHidden, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), causeOf(0)) }) },
            { id: "techBlur", label: "Technically disturbed trials: another window in front", labelKey: labels.techBlur, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), causeOf(1)) }) },
            { id: "techWindow", label: "Technically disturbed trials: window size or zoom changed", labelKey: labels.techWindow, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), causeOf(2)) }) },
            { id: "techTiming", label: "Technically disturbed trials: letter string alone more than 50 ms off its 250 ms", labelKey: labels.techTiming, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), causeOf(3)) }) },
            { id: "timeouts", label: "No answer within 1.8 s, blocks 2 and 3 (runs in the class results)", labelKey: labels.timeoutsTotal, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => pairSum(summary, "timeoutsFR")) }) },
            { id: "early", label: "Answers under 200 ms, blocks 2 and 3 (logged, in neither measure)", labelKey: labels.earlyTotal, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => pairSum(summary, "earlyFR")) }) },
            { id: "preTarget", label: "Presses before the word appeared (discarded)", labelKey: labels.preTargetTotal, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => numberOf(summary, "preTargetPresses")) }) },
            { id: "nonwordMs", label: "Letter string alone, measured duration: median of the persons' medians (planned 250 ms)", labelKey: labels.nonwordMedian, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.map((summary) => summary.nonwordMsMedian).filter(isFiniteNumber)) },
            { id: "awareFits", label: "Questions: the trained category named", labelKey: labels.awareFits, value: countValue(), compute: (runs) => ({ amount: vclAwarenessTotals(runs.counted).fits }) },
            { id: "awareOther", label: "Questions: the other category named", labelKey: labels.awareOther, value: countValue(), compute: (runs) => ({ amount: vclAwarenessTotals(runs.counted).other }) },
            { id: "awareDontKnow", label: "Questions: “don't know”", labelKey: labels.awareDontKnow, value: countValue(), compute: (runs) => ({ amount: vclAwarenessTotals(runs.counted).dontKnow }) },
            { id: "awareNone", label: "Questions: no answer within 6 s", labelKey: labels.awareNone, value: countValue(), compute: (runs) => ({ amount: vclAwarenessTotals(runs.counted).none }) },
            { id: "duration", label: "Duration of the complete runs from the main part on, median (minutes)", labelKey: labels.durationMedian, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(firstRuns(runs).filter((summary) => summary.complete === true && isFiniteNumber(summary.durationSec)).map((summary) => (summary.durationSec as number) / 60)) }
        ],
        warnings: [
            {
                id: "mixedLanguages",
                key: VCL_PRESENTER_KEYS.mixedLanguages,
                when: (runs) => runsWith(runs, (summary) => summary.language === "de") > 0 && runsWith(runs, (summary) => summary.language === "en") > 0
            }
        ]
    }
}
