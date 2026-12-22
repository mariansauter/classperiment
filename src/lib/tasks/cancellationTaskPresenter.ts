// The class view of the cancellation task (cancellation_task, v0.18.1,
// "Cross Out the Circles"). The primary overview counts only persons with
// two regularly ended fields ("Done" or the 60 s limit, no technical
// interruption; zero hits stay valid), both fields with equal weight in the
// person's mean. The headline is the class mean of the personal hit shares
// (% of the 20 targets per field) with its t-interval, clamped to 0-100;
// the personal hit shares stand as dots in a column with the line "all
// targets found" (dashboard; the projector's side panel shows the first
// search sides). The main figure: the targets left out in the left and in
// the right half (means over both fields) with every person's pair and,
// on the dashboard, the paired difference left - right. Cards: the side
// measure (omitted left - right), the circles marked without a target and
// the revisits per field. The first search side per field (left, right,
// not determinable) as class totals. Further figures on the dashboard: the
// hit share in field 1 and field 2 of the same persons (the repetition
// comparison) and the hit share of the persons with only one regularly
// ended field (their own n). The specification's empty texts, one person
// as a single observation, the small-group line under 10, and the ceiling
// sentence when nobody left a target out. A methods block (dashboard
// only): how the fields ended, the median time to "Done" over the fields
// ended that way (never a speed ranking), presses beside the circles and
// beside the field, revisits, the same first side in both fields, the
// practice, the inputs and layouts, the runs per interface language, the
// presses beyond the logs, windows in front, repeats. After the reveal the
// task's panel "Cell map and search paths" on the projector and in the
// dashboard's disclosure (Lane Q2: panelData here, drawn by the panel in
// cancellation_task.tsx): the pooled cell map and the anonymous search
// paths, from 3 persons with a regularly ended field. The settings
// (v0.20.9): a session has one field format and one stimulus set; the
// methods block names them (runs per format and per set) and, for the
// closed set, counts the false marks on circles open on the left and on
// the right (the object-based pattern); the panel draws the session's
// format. Never ranked.
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { countValue, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue } from "./presenterKit"
import {
    cancellationPanelData,
    ctDoneTimeMedian,
    ctFieldMean,
    ctFieldValue,
    ctFirstSideCounts,
    ctHitShareOfField,
    ctNobodyOmitted,
    ctOneField,
    ctQualifies,
    inputCountsOf,
    isRegularEnd
} from "./cancellationTaskLogic"
import { CT_STRUCTURE, CT_THRESHOLDS } from "./taskMetadata"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const PRESENTER = "pages.instructorSession.results.presenter"
const TARGETS_UNIT_KEY = `${PRESENTER}.units.ctTargets`

const labels = {
    dots: `${LABEL_PREFIX}.ctDots`,
    allFound: `${LABEL_PREFIX}.ctAllFound`,
    omittedLeft: `${LABEL_PREFIX}.ctOmittedLeft`,
    omittedRight: `${LABEL_PREFIX}.ctOmittedRight`,
    halfAxis: `${LABEL_PREFIX}.ctHalfAxis`,
    plotTitle: `${LABEL_PREFIX}.ctPlotTitle`,
    sideCard: `${LABEL_PREFIX}.ctSideCard`,
    falseCard: `${LABEL_PREFIX}.ctFalseCard`,
    revisitCard: `${LABEL_PREFIX}.ctRevisitCard`,
    fieldsTitle: `${LABEL_PREFIX}.ctFieldsTitle`,
    field1: `${LABEL_PREFIX}.ctField1`,
    field2: `${LABEL_PREFIX}.ctField2`,
    oneTitle: `${LABEL_PREFIX}.ctOneTitle`,
    oneSeries: `${LABEL_PREFIX}.ctOneSeries`,
    firstTitle: `${LABEL_PREFIX}.ctFirstTitle`,
    sideLeft: `${LABEL_PREFIX}.ctSideLeft`,
    sideRight: `${LABEL_PREFIX}.ctSideRight`,
    sideNone: `${LABEL_PREFIX}.ctSideNone`,
    reasonRepeat: `${LABEL_PREFIX}.ctReasonRepeat`,
    reasonSkipped: `${LABEL_PREFIX}.ctReasonSkipped`,
    reasonEnded: `${LABEL_PREFIX}.ctReasonEnded`,
    reasonOne: `${LABEL_PREFIX}.ctReasonOne`,
    reasonNone: `${LABEL_PREFIX}.ctReasonNone`,
    methodsTitle: `${LABEL_PREFIX}.ctMethodsTitle`,
    personsUsed: `${LABEL_PREFIX}.ctPersonsUsed`,
    endedDone: `${LABEL_PREFIX}.ctEndedDone`,
    endedTime: `${LABEL_PREFIX}.ctEndedTime`,
    techHidden: `${LABEL_PREFIX}.ctTechHidden`,
    techGeometry: `${LABEL_PREFIX}.ctTechGeometry`,
    techZoom: `${LABEL_PREFIX}.ctTechZoom`,
    doneTime: `${LABEL_PREFIX}.ctDoneTime`,
    outside: `${LABEL_PREFIX}.ctOutside`,
    outsideRunner: `${LABEL_PREFIX}.ctOutsideRunner`,
    revisitsImmediate: `${LABEL_PREFIX}.ctRevisitsImmediate`,
    revisitsDelayed: `${LABEL_PREFIX}.ctRevisitsDelayed`,
    sameSide: `${LABEL_PREFIX}.ctSameSide`,
    practiceHits: `${LABEL_PREFIX}.ctPracticeHits`,
    inputMouse: `${LABEL_PREFIX}.ctInputMouse`,
    inputTouch: `${LABEL_PREFIX}.ctInputTouch`,
    inputPen: `${LABEL_PREFIX}.ctInputPen`,
    inputMixed: `${LABEL_PREFIX}.ctInputMixed`,
    layoutPortrait: `${LABEL_PREFIX}.ctLayoutPortrait`,
    layoutLandscape: `${LABEL_PREFIX}.ctLayoutLandscape`,
    runsDe: `${LABEL_PREFIX}.ctRunsDe`,
    runsEn: `${LABEL_PREFIX}.ctRunsEn`,
    runsOther: `${LABEL_PREFIX}.ctRunsOther`,
    truncated: `${LABEL_PREFIX}.ctTruncated`,
    blur: `${LABEL_PREFIX}.ctBlur`,
    repeats: `${LABEL_PREFIX}.ctRepeats`,
    formatUpright: `${LABEL_PREFIX}.ctFormatUpright`,
    formatWide: `${LABEL_PREFIX}.ctFormatWide`,
    setGapTop: `${LABEL_PREFIX}.ctSetGapTop`,
    setClosed: `${LABEL_PREFIX}.ctSetClosed`,
    falseLeftGap: `${LABEL_PREFIX}.ctFalseLeftGap`,
    falseRightGap: `${LABEL_PREFIX}.ctFalseRightGap`
} as const

// every label key of this presenter (the unit test checks both catalogs)
export const CANCELLATION_LABEL_KEYS: readonly string[] = Object.values(labels)

// targets left out per half of a field: 0 to 10
const omittedValue = (decimals = 1) => numberValue({ decimals, unitLabel: "targets", unitLabelKey: TARGETS_UNIT_KEY, max: CT_STRUCTURE.TARGETS_PER_SIDE })
// the side measure: left minus right, -10 to +10 targets
const sideValue = () => numberValue({
    signed: true,
    unsignedZero: true,
    decimals: 1,
    unitLabel: "targets",
    unitLabelKey: TARGETS_UNIT_KEY,
    bounds: { min: -CT_STRUCTURE.TARGETS_PER_SIDE, max: CT_STRUCTURE.TARGETS_PER_SIDE }
})

// the runs of the session the methods block counts: those in the class
// result and those the platform's quality rule left out, without the repeats
// (counted on their own line)
const runsWithoutRepeats = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat !== true)
const sumOf = (summaries: ReadonlyArray<Record<string, unknown>>, key: string) => summaries.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)
// the main fields of the runs with a given end code
const fieldsEndedWith = (summaries: ReadonlyArray<Record<string, unknown>>, codes: readonly string[]) =>
    summaries.reduce((sum, summary) => sum + [1, 2].filter((index) => codes.includes(summary[`f${index}End`] as string)).length, 0)
// a sum over the regularly ended main fields
const sumOverFields = (summaries: ReadonlyArray<Record<string, unknown>>, name: string) =>
    summaries.reduce((sum, summary) => sum + [1, 2].reduce((part, index) => part + (isRegularEnd(summary[`f${index}End`]) ? (getNumericValue(summary, `f${index}${name}`) ?? 0) : 0), 0), 0)

// the false marks on one kind of gap over the regularly ended fields of
// the runs with the closed set (no amount without such a run)
function falseByGap(runs: PresenterRuns, key: "falseLeftGap" | "falseRightGap"): { amount: number | null; count: number } {
    const closed = runsWithoutRepeats(runs).filter((summary) => summary.stimulusSet === "closed" && isFiniteNumber(summary[key]))
    return { amount: closed.length > 0 ? sumOf(closed, key) : null, count: closed.length }
}

// The task's sentence: nobody left a target out, neither the persons with
// two valid fields nor those with one (the specification's ceiling, said
// only for the complete absence)
export function cancellationAnnotations(heroCount: number, summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    if (heroCount <= 0) return []
    return ctNobodyOmitted(summaries) ? [{ id: "ceiling", key: `${PRESENTER}.annotations.cancellation_task_ceiling`, tone: "note" }] : []
}

export const cancellationTaskPresenter: PresenterTaskDefinition = {
    heroValue: percentValue({ decimals: 1 }),
    qualifies: ctQualifies,
    heroDots: {
        reference: 100,
        referenceLabel: "All targets found",
        referenceLabelKey: labels.allFound,
        label: "Personal hit shares",
        labelKey: labels.dots
    },
    plot: {
        connection: "discrete",
        domain: "fixed",
        range: { min: 0, max: CT_STRUCTURE.TARGETS_PER_SIDE },
        // one decimal: the fixed range 0-10 gets five even ticks (0, 2.5, 5, 7.5, 10)
        value: numberValue({ decimals: 1, unitLabel: "targets", unitLabelKey: TARGETS_UNIT_KEY, axisLabelKey: "axes.ctOmitted", max: CT_STRUCTURE.TARGETS_PER_SIDE }),
        series: [
            { id: "omittedLeft", label: "Left half", labelKey: labels.omittedLeft, value: omittedValue(), getValue: (summary) => ctFieldMean(summary, (index) => ctFieldValue(summary, index, "OmitL")) },
            { id: "omittedRight", label: "Right half", labelKey: labels.omittedRight, value: omittedValue(), getValue: (summary) => ctFieldMean(summary, (index) => ctFieldValue(summary, index, "OmitR")) }
        ],
        // the paired panel: left minus right of the same persons
        pairedSeries: [0, 1],
        pairedDifference: "firstMinusSecond",
        paired: { value: sideValue() },
        individualPairs: true,
        xAxisLabel: { label: "Half of the field", labelKey: labels.halfAxis },
        title: { label: "Targets left out per field (mean of both fields)", labelKey: labels.plotTitle }
    },
    cards: [
        { id: "side", label: "Side measure: left out on the left − on the right", labelKey: labels.sideCard, value: sideValue(), getValue: (summary) => (ctQualifies(summary) && isFiniteNumber(summary.sideIndex) ? summary.sideIndex : null) },
        { id: "false", label: "Circles marked without a target per field (of 40)", labelKey: labels.falseCard, value: countValue({ decimals: 1, max: CT_STRUCTURE.DOWN_OPEN + CT_STRUCTURE.CLOSED }), getValue: (summary) => ctFieldMean(summary, (index) => ctFieldValue(summary, index, "False")) },
        {
            id: "revisits",
            label: "Revisits per field (immediate and later)",
            labelKey: labels.revisitCard,
            value: countValue({ decimals: 1 }),
            getValue: (summary) => ctFieldMean(summary, (index) => {
                const immediate = ctFieldValue(summary, index, "RevImm")
                const delayed = ctFieldValue(summary, index, "RevDel")
                return immediate === null || delayed === null ? null : immediate + delayed
            })
        }
    ],
    supplementary: [
        {
            id: "fields",
            title: "Hit share in field 1 and field 2 (the same persons)",
            titleKey: labels.fieldsTitle,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.cancellation_task_fields`,
            qualifies: ctQualifies,
            plot: {
                connection: "ordered",
                domain: "fixed",
                range: { min: 0, max: 100 },
                value: percentValue({ decimals: 0, axisLabelKey: "axes.ctHitShare" }),
                series: [
                    { id: "field1", label: "Field 1", labelKey: labels.field1, value: percentValue({ decimals: 1 }), getValue: (summary) => ctHitShareOfField(summary, 1) },
                    { id: "field2", label: "Field 2", labelKey: labels.field2, value: percentValue({ decimals: 1 }), getValue: (summary) => ctHitShareOfField(summary, 2) }
                ],
                individualLines: true,
                showCounts: true
            }
        },
        {
            // the separate single-field result with its own denominator
            id: "oneField",
            title: "Persons with only one regularly ended field",
            titleKey: labels.oneTitle,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.cancellation_task_oneField`,
            qualifies: ctOneField,
            plot: {
                connection: "discrete",
                domain: "fixed",
                range: { min: 0, max: 100 },
                value: percentValue({ decimals: 0, axisLabelKey: "axes.ctHitShare" }),
                series: [
                    { id: "one", label: "Hit share of that field", labelKey: labels.oneSeries, value: percentValue({ decimals: 1 }), getValue: (summary) => (ctOneField(summary) ? (summary.hitShareOne as number) : null) }
                ],
                showCounts: true
            }
        }
    ],
    emptyKey: `${PRESENTER}.emptyStates.cancellation_task`,
    allExcludedKey: `${PRESENTER}.emptyStates.cancellation_task`,
    // some runs with a regularly ended field, nobody with two: the
    // specification's line for the two-field summary
    emptyKeyFor: (summaries) => summaries.some((summary) => typeof summary.validFields === "number" && (summary.validFields as number) >= 1)
        ? `${PRESENTER}.emptyStates.cancellation_task_twoFields`
        : `${PRESENTER}.emptyStates.cancellation_task`,
    // one person: a single observation without an interval; the small-group
    // line from two to nine (the specification: under 10)
    singleObservationNote: true,
    smallGroupNote: true,
    smallGroupLimit: CT_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupKey: `${PRESENTER}.annotations.cancellation_task_smallGroup`,
    annotate: ({ heroCount, summaries }) => cancellationAnnotations(heroCount, summaries),
    levelCounts: {
        title: "First search side",
        titleKey: labels.firstTitle,
        descriptionKey: `${PRESENTER}.levelCountsDescriptions.cancellation_task`,
        columns: [
            { id: "left", label: "left", labelKey: labels.sideLeft },
            { id: "right", label: "right", labelKey: labels.sideRight },
            { id: "none", label: "not determinable", labelKey: labels.sideNone }
        ],
        rows: [
            { id: "field1", label: "Field 1", labelKey: labels.field1, getValues: (summary) => ctFirstSideCounts(summary, 1) },
            { id: "field2", label: "Field 2", labelKey: labels.field2, getValues: (summary) => ctFirstSideCounts(summary, 2) }
        ]
    },
    mainResultCounts: true,
    notInMainReasons: [
        { id: "repeat", label: "repeated run on the same device", labelKey: labels.reasonRepeat, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "task skipped", labelKey: labels.reasonSkipped, matches: (summary) => summary.skipped === true },
        { id: "ended", label: "task ended early", labelKey: labels.reasonEnded, matches: (summary) => summary.endedEarly === true },
        { id: "one", label: "only one regularly ended field", labelKey: labels.reasonOne, matches: (summary) => summary.validFields === 1 },
        { id: "none", label: "no regularly ended field (technically interrupted)", labelKey: labels.reasonNone, matches: (summary) => summary.validFields === 0 }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: labels.methodsTitle,
        descriptionKey: `${PRESENTER}.methodsDescriptions.cancellation_task`,
        rows: [
            { id: "personsUsed", label: "Persons with two regularly ended fields", labelKey: labels.personsUsed, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(ctQualifies).length }) },
            { id: "endedDone", label: "Fields ended with “Done”", labelKey: labels.endedDone, value: countValue(), compute: (runs) => ({ amount: fieldsEndedWith(runsWithoutRepeats(runs), ["d"]) }) },
            { id: "endedTime", label: "Fields ended after 60 s", labelKey: labels.endedTime, value: countValue(), compute: (runs) => ({ amount: fieldsEndedWith(runsWithoutRepeats(runs), ["t"]) }) },
            { id: "techHidden", label: "Fields interrupted: page in the background", labelKey: labels.techHidden, value: countValue(), compute: (runs) => ({ amount: fieldsEndedWith(runsWithoutRepeats(runs), ["h"]) }) },
            { id: "techGeometry", label: "Fields interrupted: window size, field or orientation changed", labelKey: labels.techGeometry, value: countValue(), compute: (runs) => ({ amount: fieldsEndedWith(runsWithoutRepeats(runs), ["g"]) }) },
            { id: "techZoom", label: "Fields interrupted: zoom changed", labelKey: labels.techZoom, value: countValue(), compute: (runs) => ({ amount: fieldsEndedWith(runsWithoutRepeats(runs), ["z"]) }) },
            // self-ended fields only: a field that ran into the 60 s has no time to completion
            { id: "doneTime", label: "Median time to “Done” (only fields ended with “Done”)", labelKey: labels.doneTime, value: msValue({ grouping: true }), compute: (runs) => ctDoneTimeMedian(runsWithoutRepeats(runs)) },
            { id: "outside", label: "Presses beside the circles (in the field)", labelKey: labels.outside, value: countValue(), compute: (runs) => ({ amount: sumOverFields(runsWithoutRepeats(runs), "Outside") }) },
            { id: "outsideRunner", label: "Presses beside the field (on the page)", labelKey: labels.outsideRunner, value: countValue(), compute: (runs) => ({ amount: sumOf(runsWithoutRepeats(runs), "outsideRunner") }) },
            { id: "revisitsImmediate", label: "Immediate revisits", labelKey: labels.revisitsImmediate, value: countValue(), compute: (runs) => ({ amount: sumOverFields(runsWithoutRepeats(runs), "RevImm") }) },
            { id: "revisitsDelayed", label: "Later revisits", labelKey: labels.revisitsDelayed, value: countValue(), compute: (runs) => ({ amount: sumOverFields(runsWithoutRepeats(runs), "RevDel") }) },
            {
                id: "sameSide",
                label: "Persons with the same first search side in both fields",
                labelKey: labels.sameSide,
                value: countValue(),
                compute: (runs) => {
                    const people = runs.counted.filter(ctQualifies)
                    return { amount: people.filter((summary) => (summary.f1First === "L" || summary.f1First === "R") && summary.f1First === summary.f2First).length, count: people.length }
                }
            },
            {
                // only the regularly ended practice fields ("Done" or the 30 s): a
                // technically interrupted practice is not a practice result
                id: "practiceHits",
                label: "Practice: targets found (of 4), mean over the regularly ended practice fields",
                labelKey: labels.practiceHits,
                value: countValue({ decimals: 1, max: 4 }),
                compute: (runs) => {
                    const values = runsWithoutRepeats(runs)
                        .map((summary) => (typeof summary.practice === "string" ? summary.practice.split(":") : null))
                        .filter((parts): parts is string[] => parts !== null && isRegularEnd(parts[3]))
                        .map((parts) => Number(parts[0]))
                        .filter((value) => Number.isFinite(value))
                    return { amount: values.length > 0 ? Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2)) : null, count: values.length }
                }
            },
            { id: "inputMouse", label: "Presses with a mouse or touchpad", labelKey: labels.inputMouse, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).reduce((sum, summary) => sum + inputCountsOf(summary).mouse, 0) }) },
            { id: "inputTouch", label: "Presses by touch", labelKey: labels.inputTouch, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).reduce((sum, summary) => sum + inputCountsOf(summary).touch, 0) }) },
            { id: "inputPen", label: "Presses with a pen", labelKey: labels.inputPen, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).reduce((sum, summary) => sum + inputCountsOf(summary).pen, 0) }) },
            {
                id: "inputMixed",
                label: "Persons with more than one input method",
                labelKey: labels.inputMixed,
                value: countValue(),
                compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => Object.values(inputCountsOf(summary)).filter((count) => count > 0).length > 1).length })
            },
            { id: "layoutPortrait", label: "Runs with the field above “Done” (upright)", labelKey: labels.layoutPortrait, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => typeof summary.stageLayout === "string" && summary.stageLayout.includes("p")).length }) },
            { id: "layoutLandscape", label: "Runs with “Done” beside the field (landscape)", labelKey: labels.layoutLandscape, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => typeof summary.stageLayout === "string" && summary.stageLayout.includes("l")).length }) },
            ...materialLanguageMethodRows("cancellation_task", {
                de: { id: "runsDe", label: "Runs with the German interface", labelKey: labels.runsDe, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => runInterfaceLanguage(summary) === "de").length }) },
                en: { id: "runsEn", label: "Runs with the English interface", labelKey: labels.runsEn, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => runInterfaceLanguage(summary) === "en").length }) },
                other: otherInterfaceLanguageRow({ id: "runsOther", label: "Runs with another interface language", labelKey: labels.runsOther }, runsWithoutRepeats)
            }),
            { id: "truncated", label: "Presses beyond the press logs (scored, not in the CSV logs)", labelKey: labels.truncated, value: countValue(), compute: (runs) => ({ amount: sumOf(runsWithoutRepeats(runs), "logTruncated") }) },
            { id: "blur", label: "Another window in front during a field (logged only)", labelKey: labels.blur, value: countValue(), compute: (runs) => ({ amount: sumOf(runsWithoutRepeats(runs), "blurCount") }) },
            { id: "repeats", label: "Repeated runs (counted apart)", labelKey: labels.repeats, value: countValue(), compute: (runs) => ({ amount: [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat === true).length }) },
            // v0.20.9: the session's settings (a session has one of each; the rows name them)
            { id: "formatUpright", label: "Runs with the tall field (6 × 10)", labelKey: labels.formatUpright, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => summary.fieldFormat !== "wide").length }) },
            { id: "formatWide", label: "Runs with the wide field (10 × 6)", labelKey: labels.formatWide, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => summary.fieldFormat === "wide").length }) },
            { id: "setGapTop", label: "Runs with the circles open at the top as targets", labelKey: labels.setGapTop, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => summary.stimulusSet !== "closed").length }) },
            { id: "setClosed", label: "Runs with the closed circles as targets (gaps on the left or right)", labelKey: labels.setClosed, value: countValue(), compute: (runs) => ({ amount: runsWithoutRepeats(runs).filter((summary) => summary.stimulusSet === "closed").length }) },
            // the object-based pattern: more false marks on circles open on the left
            { id: "falseLeftGap", label: "Circles open on the left marked without a target (closed circles as targets)", labelKey: labels.falseLeftGap, value: countValue(), compute: (runs) => falseByGap(runs, "falseLeftGap") },
            { id: "falseRightGap", label: "Circles open on the right marked without a target (closed circles as targets)", labelKey: labels.falseRightGap, value: countValue(), compute: (runs) => falseByGap(runs, "falseRightGap") }
        ]
    },
    // Lane Q2: the class data of the panel "Cell map and search paths"
    // (ProjectorPanel with dashboard: true in cancellation_task.tsx): the
    // pooled cell map over both fields of the persons with two regularly
    // ended fields (per grid position the targets found over the targets
    // that stood there) and the anonymous search paths of the counted runs
    // (from 3 persons with a regularly ended field, A, B, ... in a stable
    // random order, at most 60, no pseudonym, device or time; the logs
    // without their times), capped at CT_THRESHOLDS.PANEL_MAX_CHARS. Combined
    // view only: device groups and publications never carry it
    panelData: (runs) => cancellationPanelData(runs) as unknown as Record<string, unknown>
}
