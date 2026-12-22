// The class view of "Which Way Does the Arrow Point?" (habituation_sensitisation,
// v0.19.5): habituation and sensitisation as distraction by a repeated shape.
// The headline: the class mean of the personal decrease in slowing (the cost
// of shape A in section 1 minus section 4 of part 1, signed ms) with its
// t-interval, over the persons in the main result with that value (not a
// repeat, not skipped, not shown on the device before, not done before by
// their own answer, not under 75 % correct). Three paired measures lead the
// header, each with its own persons and side names (the stack beside the
// lead on the projector): the decrease, the stimulus change (new minus
// familiar shape, part 2) and the patch comparison (after the large minus
// after the small square, part 3, exploratory). The main figure "Slowing by
// the shape": eight series in three groups (part 1 sections 1-4, part 2
// familiar/new, part 3 after small/large) with the zero line, every group
// over the persons of its paired measure (the series carry their own rule;
// the definition's people are the union, so the faint individual lines of
// each group show exactly those persons, dashboard and projector only,
// never published). Under it on the projector the response times with and
// without the shape over the four sections of part 1 (an overlay with its
// legend; the headline's persons); behind a disclosure on the dashboard the
// response times of parts 2 and 3. The class totals by result per part
// (the projector's side table); cards; the task's sentences on part 3 and
// on a negative section 4; the counts line with its reasons; the empty and
// small-group texts of the specification; a methods block (dashboard).
// No ranking, no p-values, no diagnosis.
import type { InstructorPresenterPlot, PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue } from "./presenterKit"
import {
    hsChangeQualifies,
    hsEventQualifies,
    hsFault,
    hsHeroQualifies,
    hsInFigure,
    hsParsePipe,
    hsPart1Complete,
    hsRefreshRates,
    hsRemovedCounts,
    hsStatusCounts,
    type HsAbortPhase
} from "./habituationSensitisationLogic"
import { HS_STRUCTURE, HS_THRESHOLDS } from "./taskMetadata"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

// the full message keys of the task's sentences
export const HAB_PRESENTER_KEYS = {
    emptyNoPart1: `${PRESENTER_PREFIX}.emptyStates.habituation_sensitisation_noPart1`,
    emptyPreExposed: `${PRESENTER_PREFIX}.emptyStates.habituation_sensitisation_preExposed`,
    emptyTooFew: `${PRESENTER_PREFIX}.emptyStates.habituation_sensitisation_tooFew`,
    allExcluded: `${PRESENTER_PREFIX}.emptyStates.habituation_sensitisation_allExcluded`,
    smallGroup: `${PRESENTER_PREFIX}.smallGroupNotes.habituation_sensitisation`,
    heroNote: `${PRESENTER_PREFIX}.heroNotes.habituation_sensitisation`,
    part3: `${PRESENTER_PREFIX}.annotations.habituation_sensitisation_part3`,
    section4: `${PRESENTER_PREFIX}.annotations.habituation_sensitisation_section4`,
    part1Figure: `${PRESENTER_PREFIX}.supplementaryDescriptions.habituation_sensitisation_part1`,
    parts23Figure: `${PRESENTER_PREFIX}.supplementaryDescriptions.habituation_sensitisation_parts23`,
    levelCounts: `${PRESENTER_PREFIX}.levelCountsDescriptions.habituation_sensitisation`,
    methods: `${PRESENTER_PREFIX}.methodsDescriptions.habituation_sensitisation`
} as const

// signed differences with one decimal (the summaries' precision)
const signedMs = () => msValue({ signed: true, decimals: 1 })
const rtMs = () => msValue({ decimals: 1 })

const value = (key: string) => (summary: Record<string, unknown>) => getNumericValue(summary, key)
// a value of the headline's persons only (cards over everyone)
const heroValue = (key: string) => (summary: Record<string, unknown>) => (hsHeroQualifies(summary) ? getNumericValue(summary, key) : null)
const hasMain = (summary: Record<string, unknown>) => isFiniteNumber(summary.mainTrials) && summary.mainTrials > 0
const mainValue = (key: string) => (summary: Record<string, unknown>) => (hasMain(summary) ? getNumericValue(summary, key) : null)
// a person's share of the trials without an answer among the trials that were not technically disturbed
const timeoutShare = (summary: Record<string, unknown>) => {
    if (!hasMain(summary)) return null
    const scored = ["correctCount", "errorCount", "timeoutCount", "prematureCount"].reduce((sum, key) => sum + (getNumericValue(summary, key) ?? 0), 0)
    return scored > 0 ? Number((((getNumericValue(summary, "timeoutCount") ?? 0) / scored) * 100).toFixed(1)) : null
}

const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run but the repeats (counted on their own line)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const sumOf = (rows: ReadonlyArray<Record<string, unknown>>, read: (summary: Record<string, unknown>) => number | null) => rows.reduce((sum, summary) => sum + (read(summary) ?? 0), 0)
function medianOf(rows: ReadonlyArray<Record<string, unknown>>, read: (summary: Record<string, unknown>) => number | null, decimals = 1): { amount: number | null; count: number } {
    const values = rows.map(read).filter(isFiniteNumber)
    return { amount: values.length > 0 ? Number(computeMedianOf(values).toFixed(decimals)) : null, count: values.length }
}
// answers by input method (key|mouse|touch|pen|assistive)
const inputCount = (indices: number[]) => (summary: Record<string, unknown>) => {
    const counts = hsParsePipe(summary.inputMethods, 5)
    return indices.reduce((sum, index) => sum + (counts[index] ?? 0), 0)
}
const endedIn = (phase: HsAbortPhase) => (summary: Record<string, unknown>) => summary.aborted === true && summary.abortPhase === phase
// the runs that reached the final question (all 180 trials shown)
const reachedQuestion = (summary: Record<string, unknown>) => isFiniteNumber(summary.mainTrials) && summary.mainTrials >= HS_STRUCTURE.MAIN_TRIALS

// the persons' cell means of part 1 (rtPart1: A1|O1|A2|O2|A3|O3|A4|O4)
const part1Cell = (index: number) => (summary: Record<string, unknown>) => hsParsePipe(summary.rtPart1, 8)[index]
const part2Cell = (index: number) => (summary: Record<string, unknown>) => hsParsePipe(summary.rtPart2, 3)[index]
const part3Cell = (index: number) => (summary: Record<string, unknown>) => hsParsePipe(summary.rtPart3, 4)[index]

const SECTIONS = [1, 2, 3, 4]

// The task's sentences for every snapshot (the combined class and each
// device group): part 3 is exploratory (whenever somebody has its value),
// and a negative class mean of section 4 can be a timing benefit (from two
// persons, at the shown precision)
export function habituationAnnotations(plot: InstructorPresenterPlot | null, summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const annotations: PresenterAnnotation[] = []
    if (summaries.some(hsEventQualifies)) annotations.push({ id: "part3", key: HAB_PRESENTER_KEYS.part3, tone: "note" })
    const section4 = plot?.series.find((item) => item.id === "s4")?.metric ?? null
    if (section4 && section4.count >= 2 && Number(section4.mean.toFixed(1)) < 0) annotations.push({ id: "section4", key: HAB_PRESENTER_KEYS.section4, tone: "note" })
    return annotations
}

// the empty text: nobody finished part 1; every run with part 1 knew the
// task before (device marker or own answer); else too few valid answers
export function habituationEmptyKey(summaries: ReadonlyArray<Record<string, unknown>>): string {
    const withPart1 = summaries.filter(hsPart1Complete)
    if (withPart1.length === 0) return HAB_PRESENTER_KEYS.emptyNoPart1
    if (withPart1.every((summary) => summary.seenOnDevice === true || summary.seenBefore === "yes")) return HAB_PRESENTER_KEYS.emptyPreExposed
    return HAB_PRESENTER_KEYS.emptyTooFew
}

const METHODS_VIEW = { id: "methodsView", title: "Methods view", titleKey: `${LABEL_PREFIX}.habMethodsView` }

export const habituationSensitisationPresenter: PresenterTaskDefinition = {
    heroValue: signedMs(),
    // the people of the main figure: every person of one of its three groups
    // (each series names its own: the headline's persons for part 1, those of
    // the stimulus change for part 2, those of the patch comparison for part 3)
    qualifies: hsInFigure,
    plot: {
        connection: "ordered",
        domain: "tight",
        // whole ms on the axis (the points and intervals keep one decimal)
        value: msValue({ signed: true, decimals: 0, axisLabelKey: "axes.habSlowing" }),
        series: [
            ...SECTIONS.map((section) => field(`s${section}`, `costS${section}`, String(section), signedMs(), undefined, { qualifies: hsHeroQualifies })),
            field("t2Same", "costT2Same", "familiar", signedMs(), `${LABEL_PREFIX}.habFamiliar`, { qualifies: hsChangeQualifies }),
            field("t2New", "costT2New", "new", signedMs(), `${LABEL_PREFIX}.habNew`, { qualifies: hsChangeQualifies }),
            field("t3Small", "costT3Small", "small", signedMs(), `${LABEL_PREFIX}.habSmall`, { qualifies: hsEventQualifies }),
            field("t3Large", "costT3Large", "large", signedMs(), `${LABEL_PREFIX}.habLarge`, { qualifies: hsEventQualifies })
        ],
        groups: [
            { id: "part1", label: "Part 1: same shape", labelKey: `${LABEL_PREFIX}.habGroupPart1`, seriesIds: SECTIONS.map((section) => `s${section}`) },
            { id: "part2", label: "Part 2", labelKey: `${LABEL_PREFIX}.habGroupPart2`, seriesIds: ["t2Same", "t2New"] },
            { id: "part3", label: "Part 3: patch before", labelKey: `${LABEL_PREFIX}.habGroupPart3`, seriesIds: ["t3Small", "t3Large"] }
        ],
        references: [{ id: "zero", value: 0, label: "no slowing", labelKey: `${LABEL_PREFIX}.habNoSlowing` }],
        // every person's slowings as faint lines within each group (never published)
        individualLines: true,
        title: { label: "Slowing by the shape", labelKey: `${LABEL_PREFIX}.habPlotTitle` }
    },
    // the three differences with equal weight, the decrease leading;
    // seriesIds = [subtrahend, minuend]
    pairedMeasures: {
        title: "Differences in slowing (ms)",
        titleKey: `${LABEL_PREFIX}.habPairTitle`,
        emphasis: "first",
        followLayout: "stack",
        measures: [
            { id: "decrement", label: "Decrease in slowing: section 1 − 4", labelKey: `${LABEL_PREFIX}.habPairDecrement`, seriesIds: ["s4", "s1"], labelA: "Section 4", labelAKey: `${LABEL_PREFIX}.habSideSection4`, labelB: "Section 1", labelBKey: `${LABEL_PREFIX}.habSideSection1`, value: signedMs(), getValue: value("habituationDecrement"), qualifies: hsHeroQualifies },
            { id: "change", label: "Stimulus change: new − familiar shape", labelKey: `${LABEL_PREFIX}.habPairChange`, seriesIds: ["t2Same", "t2New"], labelA: "familiar shape", labelAKey: `${LABEL_PREFIX}.habSideFamiliar`, labelB: "new shape", labelBKey: `${LABEL_PREFIX}.habSideNew`, value: signedMs(), getValue: value("changeEffect"), qualifies: hsChangeQualifies },
            { id: "patch", label: "Patch: after large − after small (exploratory)", labelKey: `${LABEL_PREFIX}.habPairPatch`, seriesIds: ["t3Small", "t3Large"], labelA: "after the small patch", labelAKey: `${LABEL_PREFIX}.habSideSmall`, labelB: "after the large patch", labelBKey: `${LABEL_PREFIX}.habSideLarge`, value: signedMs(), getValue: value("eventEffect"), qualifies: hsEventQualifies }
        ]
    },
    cards: [
        // the headline's persons
        field("costS1", "costS1", "Slowing in section 1", signedMs(), `${LABEL_PREFIX}.habCardS1`, { everyone: true, getValue: heroValue("costS1") }),
        field("costS4", "costS4", "Slowing in section 4", signedMs(), `${LABEL_PREFIX}.habCardS4`, { everyone: true, getValue: heroValue("costS4") }),
        field("medianNone", "medianRtNone", "Typical response time without a shape (median per person)", rtMs(), `${LABEL_PREFIX}.habCardMedian`, { everyone: true, getValue: heroValue("medianRtNone") }),
        // every counted run with main trials
        field("accuracy", "accuracyPct", "Correct answers per person", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.habCardAccuracy`, { everyone: true, getValue: mainValue("accuracyPct") }),
        field("timeouts", "timeoutShare", "No answer in 1.5 s per person (share)", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.habCardTimeouts`, { everyone: true, getValue: timeoutShare }),
        field("premature", "prematureCount", "Too early answers per person", countValue({ decimals: 1, max: HS_STRUCTURE.MAIN_TRIALS }), `${LABEL_PREFIX}.habCardPremature`, { everyone: true, getValue: mainValue("prematureCount") }),
        field("technical", "technicalCount", "Technically disturbed trials per person (of at most 180)", countValue({ decimals: 1, max: HS_STRUCTURE.MAIN_TRIALS }), `${LABEL_PREFIX}.habCardTechnical`, { everyone: true, getValue: mainValue("technicalCount") })
    ],
    supplementary: [
        {
            // the projector's companion: both response times over the four sections
            id: "part1Rt",
            title: "Response times in part 1",
            titleKey: `${LABEL_PREFIX}.habPart1RtTitle`,
            descriptionKey: HAB_PRESENTER_KEYS.part1Figure,
            qualifies: hsHeroQualifies,
            plot: {
                connection: "ordered",
                domain: "tight",
                value: msValue({ decimals: 0, axisLabelKey: "axes.habRt" }),
                series: [
                    ...SECTIONS.map((section) => field(`a${section}`, `rtPart1A${section}`, String(section), rtMs(), undefined, { getValue: part1Cell((section - 1) * 2) })),
                    ...SECTIONS.map((section) => field(`o${section}`, `rtPart1O${section}`, String(section), rtMs(), undefined, { getValue: part1Cell((section - 1) * 2 + 1) }))
                ],
                groups: [
                    { id: "with", label: "with shape", labelKey: `${LABEL_PREFIX}.habWithShape`, seriesIds: SECTIONS.map((section) => `a${section}`), lineStyle: "solid", marker: { shape: "circle", fill: "filled" } },
                    { id: "without", label: "without shape", labelKey: `${LABEL_PREFIX}.habWithoutShape`, seriesIds: SECTIONS.map((section) => `o${section}`), lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
                ],
                // Lane P: the two lines over the same four sections, with the legend
                overlay: true,
                categories: SECTIONS.map((section) => ({ label: String(section) })),
                xAxisLabel: { label: "Section of part 1 (24 trials each)", labelKey: `${LABEL_PREFIX}.habSectionAxis` }
            }
        },
        {
            // the methods view: the response times of parts 2 and 3, each part over the persons of its measure
            id: "parts23Rt",
            title: "Response times in parts 2 and 3",
            titleKey: `${LABEL_PREFIX}.habParts23Title`,
            descriptionKey: HAB_PRESENTER_KEYS.parts23Figure,
            qualifies: (summary) => hsChangeQualifies(summary) || hsEventQualifies(summary),
            plot: {
                connection: "discrete",
                domain: "tight",
                value: msValue({ decimals: 0, axisLabelKey: "axes.habRt" }),
                series: [
                    field("p2Same", "rtPart2A", "familiar", rtMs(), `${LABEL_PREFIX}.habFamiliar`, { getValue: part2Cell(0), qualifies: hsChangeQualifies }),
                    field("p2New", "rtPart2B", "new", rtMs(), `${LABEL_PREFIX}.habNew`, { getValue: part2Cell(1), qualifies: hsChangeQualifies }),
                    field("p2None", "rtPart2O", "without", rtMs(), `${LABEL_PREFIX}.habWithout`, { getValue: part2Cell(2), qualifies: hsChangeQualifies }),
                    field("p3SmallWith", "rtPart3kA", "with", rtMs(), `${LABEL_PREFIX}.habWith`, { getValue: part3Cell(0), qualifies: hsEventQualifies }),
                    field("p3SmallWithout", "rtPart3kO", "without", rtMs(), `${LABEL_PREFIX}.habWithout`, { getValue: part3Cell(1), qualifies: hsEventQualifies }),
                    field("p3LargeWith", "rtPart3gA", "with", rtMs(), `${LABEL_PREFIX}.habWith`, { getValue: part3Cell(2), qualifies: hsEventQualifies }),
                    field("p3LargeWithout", "rtPart3gO", "without", rtMs(), `${LABEL_PREFIX}.habWithout`, { getValue: part3Cell(3), qualifies: hsEventQualifies })
                ],
                groups: [
                    { id: "part2", label: "Part 2", labelKey: `${LABEL_PREFIX}.habGroupPart2`, seriesIds: ["p2Same", "p2New", "p2None"] },
                    { id: "part3Small", label: "Part 3: small patch", labelKey: `${LABEL_PREFIX}.habGroupSmall`, seriesIds: ["p3SmallWith", "p3SmallWithout"] },
                    { id: "part3Large", label: "Part 3: large patch", labelKey: `${LABEL_PREFIX}.habGroupLarge`, seriesIds: ["p3LargeWith", "p3LargeWithout"] }
                ]
            },
            disclosure: METHODS_VIEW
        }
    ],
    // after the reveal the projector shows part 1's response times under the
    // main figure; v0.21.0 (Lane H, asked for in Batch 5 and Batch 6 wave 2):
    // beside it on a projector from 1600 px wide (the main figure, which has
    // the class totals beside it, keeps the larger column), under it on a
    // narrower one, as before (no sentence carries part 1's numbers)
    projectorCompanion: "part1Rt",
    projectorCompanionLayout: "beside",
    // v0.21.0: the projector's reasons line names only the reasons with runs
    projectorHideZeroReasons: true,
    emptyKeyFor: (summaries) => habituationEmptyKey(summaries),
    allExcludedKey: HAB_PRESENTER_KEYS.allExcluded,
    // one person: a single value; the class mean from two; under 10 the small-group line
    singleObservationNote: true,
    heroNote: { key: HAB_PRESENTER_KEYS.heroNote, when: (metric) => metric.count === 1 },
    smallGroupNote: true,
    smallGroupLimit: HS_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupKey: HAB_PRESENTER_KEYS.smallGroup,
    annotate: ({ plot, summaries }) => habituationAnnotations(plot, summaries),
    // the class totals by result per part; three rows, so the projector's
    // turned side table has four columns
    levelCounts: {
        title: "Trials by result (class totals)",
        titleKey: `${LABEL_PREFIX}.habCountsTitle`,
        descriptionKey: HAB_PRESENTER_KEYS.levelCounts,
        columns: [
            { id: "correct", label: "Correct", labelKey: `${LABEL_PREFIX}.habCountCorrect` },
            { id: "error", label: "Wrong side", labelKey: `${LABEL_PREFIX}.habCountError` },
            { id: "timeout", label: "No answer", labelKey: `${LABEL_PREFIX}.habCountTimeout` },
            { id: "earlyTechnical", label: "Too early or technical", labelKey: `${LABEL_PREFIX}.habCountEarlyTechnical` }
        ],
        rows: [
            { id: "p1", label: "Part 1", labelKey: `${LABEL_PREFIX}.habRowPart1`, getValues: (summary) => hsStatusCounts(summary, "p1") },
            { id: "p2", label: "Part 2", labelKey: `${LABEL_PREFIX}.habRowPart2`, getValues: (summary) => hsStatusCounts(summary, "p2") },
            { id: "p3", label: "Part 3", labelKey: `${LABEL_PREFIX}.habRowPart3`, getValues: (summary) => hsStatusCounts(summary, "p3") }
        ]
    },
    mainResultCounts: true,
    // the first matching reason, in the specification's order
    notInMainReasons: [
        { id: "repeat", label: "already started on this device (repeat in this session)", labelKey: `${LABEL_PREFIX}.habReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "skipped", labelKey: `${LABEL_PREFIX}.habReasonSkipped`, matches: (summary) => summary.skipped === true },
        { id: "seenOnDevice", label: "already shown on this device (earlier session or /try)", labelKey: `${LABEL_PREFIX}.habReasonSeenOnDevice`, matches: (summary) => summary.seenOnDevice === true },
        { id: "seenBefore", label: "done before (own answer)", labelKey: `${LABEL_PREFIX}.habReasonSeenBefore`, matches: (summary) => summary.seenBefore === "yes" },
        { id: "accuracy", label: "under 75 % correct", labelKey: `${LABEL_PREFIX}.habReasonAccuracy`, matches: (summary) => summary.qualityReason === "accuracy" },
        { id: "ended", label: "ended before the end of part 1", labelKey: `${LABEL_PREFIX}.habReasonEnded`, matches: (summary) => !hsPart1Complete(summary) },
        { id: "tooFew", label: "too few valid answers in section 1 or 4", labelKey: `${LABEL_PREFIX}.habReasonTooFew`, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.habMethodsTitle`,
        descriptionKey: HAB_PRESENTER_KEYS.methods,
        rows: [
            { id: "heroPersons", label: "Persons with the decrease in slowing (the headline)", labelKey: `${LABEL_PREFIX}.habHeroPersons`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(hsHeroQualifies).length }) },
            { id: "changePersons", label: "Persons with the stimulus change (part 2)", labelKey: `${LABEL_PREFIX}.habChangePersons`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(hsChangeQualifies).length }) },
            { id: "eventPersons", label: "Persons with the patch comparison (part 3)", labelKey: `${LABEL_PREFIX}.habEventPersons`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(hsEventQualifies).length }) },
            { id: "disc", label: "… of the headline's persons: the disc repeated (corners)", labelKey: `${LABEL_PREFIX}.habDiscPersons`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => hsHeroQualifies(summary) && summary.standardShape === "disc").length }) },
            { id: "cross", label: "… of the headline's persons: the cross repeated (sides)", labelKey: `${LABEL_PREFIX}.habCrossPersons`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => hsHeroQualifies(summary) && summary.standardShape === "cross").length }) },
            { id: "smallFirst", label: "… of the headline's persons: small patch first", labelKey: `${LABEL_PREFIX}.habSmallFirstPersons`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => hsHeroQualifies(summary) && summary.eventOrder === "smallFirst").length }) },
            { id: "largeFirst", label: "… of the headline's persons: large patch first", labelKey: `${LABEL_PREFIX}.habLargeFirstPersons`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => hsHeroQualifies(summary) && summary.eventOrder === "largeFirst").length }) },
            { id: "seenOnDevice", label: "Shown on this device before (device marker; not in the main result)", labelKey: `${LABEL_PREFIX}.habSeenOnDevice`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.seenOnDevice === true).length }) },
            { id: "seenYes", label: "Final question: done before – yes (not in the main result)", labelKey: `${LABEL_PREFIX}.habSeenYes`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.seenBefore === "yes").length }) },
            { id: "seenNo", label: "Final question: no", labelKey: `${LABEL_PREFIX}.habSeenNo`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.seenBefore === "no").length }) },
            { id: "seenUnsure", label: "Final question: not sure", labelKey: `${LABEL_PREFIX}.habSeenUnsure`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.seenBefore === "unsure").length }) },
            { id: "seenNone", label: "Final question: no answer (skipped or task ended there)", labelKey: `${LABEL_PREFIX}.habSeenNone`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => reachedQuestion(summary) && (summary.seenBefore === null || summary.seenBefore === undefined)).length }) },
            { id: "skipped", label: "Tasks skipped on the start screen", labelKey: `${LABEL_PREFIX}.habSkippedRuns`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => summary.skipped === true).length }) },
            { id: "endedPractice", label: "Ended in the practice", labelKey: `${LABEL_PREFIX}.habEndedPractice`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter(endedIn("practice")).length }) },
            { id: "endedPart1", label: "Ended in part 1", labelKey: `${LABEL_PREFIX}.habEndedPart1`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter(endedIn("part1")).length }) },
            { id: "endedPause1", label: "Ended at the first break", labelKey: `${LABEL_PREFIX}.habEndedPause1`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter(endedIn("pause1")).length }) },
            { id: "endedPart2", label: "Ended in part 2", labelKey: `${LABEL_PREFIX}.habEndedPart2`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter(endedIn("part2")).length }) },
            { id: "endedPause2", label: "Ended at the second break", labelKey: `${LABEL_PREFIX}.habEndedPause2`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter(endedIn("pause2")).length }) },
            { id: "endedPart3", label: "Ended in part 3", labelKey: `${LABEL_PREFIX}.habEndedPart3`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter(endedIn("part3")).length }) },
            { id: "endedQuestion", label: "Ended at the final question", labelKey: `${LABEL_PREFIX}.habEndedQuestion`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter(endedIn("question")).length }) },
            { id: "repeats", label: "Repeated runs in this session (kept apart, in no figure)", labelKey: `${LABEL_PREFIX}.habRepeats`, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true).length }) },
            { id: "accuracyExcluded", label: "Excluded: under 75 % correct (with at least 48 trials not technically disturbed)", labelKey: `${LABEL_PREFIX}.habAccuracyExcluded`, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.qualityReason === "accuracy").length }) },
            { id: "mainTotal", label: "Main trials of all counted runs", labelKey: `${LABEL_PREFIX}.habMainTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, value("mainTrials")) }) },
            { id: "correctTotal", label: "… correct (150 to 1500 ms on the arrow's side)", labelKey: `${LABEL_PREFIX}.habCorrectTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, value("correctCount")) }) },
            { id: "errorTotal", label: "… wrong side", labelKey: `${LABEL_PREFIX}.habErrorTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, value("errorCount")) }) },
            { id: "timeoutTotal", label: "… no answer within 1.5 s", labelKey: `${LABEL_PREFIX}.habTimeoutTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, value("timeoutCount")) }) },
            { id: "prematureTotal", label: "… too early (under 150 ms)", labelKey: `${LABEL_PREFIX}.habPrematureTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, value("prematureCount")) }) },
            { id: "technicalTotal", label: "… technically disturbed (never replaced)", labelKey: `${LABEL_PREFIX}.habTechnicalTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, value("technicalCount")) }) },
            { id: "hidden", label: "… of them: page in the background", labelKey: `${LABEL_PREFIX}.habHiddenTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => hsFault(summary, "h")) }) },
            { id: "geometry", label: "… of them: window size, zoom, pinch zoom, orientation or stage changed", labelKey: `${LABEL_PREFIX}.habGeometryTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => hsFault(summary, "g")) }) },
            { id: "frames", label: "… of them: frame timing (a long frame, or the shape period or the arrow a frame off its plan)", labelKey: `${LABEL_PREFIX}.habFrameTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => hsFault(summary, "f")) }) },
            { id: "voided", label: "Trials in part 3 in an interrupted window (only taken out of the patch comparison)", labelKey: `${LABEL_PREFIX}.habVoidedTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => hsFault(summary, "w")) }) },
            { id: "removed", label: "Removed by the 2.5-SD rule (response times)", labelKey: `${LABEL_PREFIX}.habRemovedTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => hsRemovedCounts(summary)?.removed ?? null) }) },
            {
                id: "removedShare",
                label: "… share of the valid response times",
                labelKey: `${LABEL_PREFIX}.habRemovedShare`,
                value: percentValue({ decimals: 1 }),
                compute: (runs) => {
                    const removed = sumOf(runs.counted, (summary) => hsRemovedCounts(summary)?.removed ?? null)
                    const valid = sumOf(runs.counted, (summary) => hsRemovedCounts(summary)?.valid ?? null)
                    return { amount: valid > 0 ? Number(((removed / valid) * 100).toFixed(1)) : null }
                }
            },
            { id: "earlyPresses", label: "Presses during the patch, the cross or the shape (ignored)", labelKey: `${LABEL_PREFIX}.habEarlyTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, value("earlyPresses")) }) },
            { id: "blurs", label: "Window left the front during a part (counted only)", labelKey: `${LABEL_PREFIX}.habBlurTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, value("windowBlurs")) }) },
            { id: "inputKey", label: "Answers with the keys F and J", labelKey: `${LABEL_PREFIX}.habInputKey`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, inputCount([0])) }) },
            { id: "inputTouch", label: "Answers by touch", labelKey: `${LABEL_PREFIX}.habInputTouch`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, inputCount([2])) }) },
            { id: "inputPointer", label: "Answers with a mouse or a pen", labelKey: `${LABEL_PREFIX}.habInputPointer`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, inputCount([1, 3, 4])) }) },
            { id: "refresh", label: "Frames per second before part 1, median of the persons", labelKey: `${LABEL_PREFIX}.habRefresh`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs.counted, (summary) => hsRefreshRates(summary)[1], 0) },
            { id: "medianRt", label: "Typical response time without a shape: median of the persons' medians (ms)", labelKey: `${LABEL_PREFIX}.habMedianRt`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted, value("medianRtNone")) },
            { id: "duration", label: "Duration from the practice to the end, median (min)", labelKey: `${LABEL_PREFIX}.habDuration`, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.filter(reachedQuestion), (summary) => (isFiniteNumber(summary.durationSec) ? summary.durationSec / 60 : null)) }
        ]
    }
}
