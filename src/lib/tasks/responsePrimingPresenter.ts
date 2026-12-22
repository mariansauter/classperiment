// The class view of "Arrows and Patterns" (response_priming, v0.20.7). The
// headline, the main figure and the cards rest on the evaluable persons
// (both effects with a mask: at least 22 of 36 valid trials in each of the
// four masked cells, a complete main part; no exclusion: not a repeat, not
// skipped, not ended before the end of block 2); the value without a mask
// comes from those of them who also have it (its own n, shown under every
// series). The headline: the class mean of the priming effect with the mask
// together with the large arrow (incompatible minus compatible, whole ms)
// with its t-interval. The main figure: the three effects, the control
// ("no mask") as its own unconnected mark left of the connected "With
// mask" group (0 ms, 100 ms), the zero line and one faint line per person
// (dashboard and projector only, never published). The projector's
// companion: the identification of the small arrow per condition (0-100 %,
// the guessing line at 50 %). The side table: all main trials by outcome
// per condition (the projector transposes it: three value columns). From
// 10 evaluable persons the interval sentences (descriptive, never a test);
// from 2 the cautions about a weak mask and an uncertain display. One
// evaluable person is a single observation, 2 to 9 get the small-group
// line. A methods block with the counts, the measured times and the input
// methods (dashboard).
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import {
    rprConditionOutcomes,
    rprErrorDifference,
    rprHasMain,
    rprIdentificationQualifies,
    rprIdPercents,
    rprInputCounts,
    rprParsePipe,
    rprRefreshHz,
    rprStatusTotals,
    rprTechnicalOf,
    rprValidCells,
    rprVisibleQualifies,
    type RprCondition
} from "./responsePrimingLogic"
import { tQuantile975 } from "./statUtils"
import { responsePrimingQualifies, RPR_STRUCTURE, RPR_THRESHOLDS } from "./taskMetadata"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

// the full message keys of the task's sentences
export const RESPONSE_PRIMING_PRESENTER_KEYS = {
    empty: `${PRESENTER_PREFIX}.emptyStates.response_priming`,
    allExcluded: `${PRESENTER_PREFIX}.emptyStates.response_priming_allExcluded`,
    identificationEmpty: `${PRESENTER_PREFIX}.emptyStates.response_priming_identification`,
    smallGroup: `${PRESENTER_PREFIX}.smallGroupNotes.response_priming`,
    heroNote: `${PRESENTER_PREFIX}.heroNotes.response_priming`,
    shortReversed: `${PRESENTER_PREFIX}.annotations.response_priming_shortReversed`,
    shortOpen: `${PRESENTER_PREFIX}.annotations.response_priming_shortOpen`,
    longReversed: `${PRESENTER_PREFIX}.annotations.response_priming_longReversed`,
    longPositive: `${PRESENTER_PREFIX}.annotations.response_priming_longPositive`,
    longOpen: `${PRESENTER_PREFIX}.annotations.response_priming_longOpen`,
    maskWeak: `${PRESENTER_PREFIX}.annotations.response_priming_maskWeak`,
    visibleLow: `${PRESENTER_PREFIX}.annotations.response_priming_visibleLow`,
    levelCounts: `${PRESENTER_PREFIX}.levelCountsDescriptions.response_priming`,
    methods: `${PRESENTER_PREFIX}.methodsDescriptions.response_priming`,
    identification: `${PRESENTER_PREFIX}.supplementaryDescriptions.response_priming`
} as const

// the figures' value axes: an effect in ms, a share of correct reports
const EFFECT_AXIS_KEY = "axes.rprEffect"
const IDENTIFIED_AXIS_KEY = "axes.rprIdentified"

// an effect in ms, signed, whole ms
const effectMs = (options?: { axisLabelKey?: string }) => msValue({ signed: true, decimals: 0, ...options })
// an error difference in percentage points, signed (bounded to -100 .. +100)
const pointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })
const shareValue = (options?: { axisLabelKey?: string }) => percentValue({ decimals: 1, ...options })

const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run without the repeats (counted apart)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const evaluable = (runs: PresenterRuns) => runs.counted.filter(responsePrimingQualifies)
const sumOf = (rows: Array<Record<string, unknown>>, read: (summary: Record<string, unknown>) => number | null) => rows.reduce((sum, summary) => sum + (read(summary) ?? 0), 0)
const mainRuns = (runs: PresenterRuns) => runs.counted.filter(rprHasMain)

function medianOf(values: Array<number | null>, decimals: number): { amount: number | null; count: number } {
    const finite = values.filter(isFiniteNumber).sort((a, b) => a - b)
    if (finite.length === 0) return { amount: null, count: 0 }
    const middle = Math.floor(finite.length / 2)
    const median = finite.length % 2 === 0 ? (finite[middle - 1] + finite[middle]) / 2 : finite[middle]
    return { amount: Number(median.toFixed(decimals)), count: finite.length }
}
function shareOf(numerator: number, denominator: number): { amount: number | null } {
    return { amount: denominator > 0 ? Number(((100 * numerator) / denominator).toFixed(1)) : null }
}

// the conditions' indices in every pipe string (v|k|l)
const CONDITION_INDEX: Record<RprCondition, number> = { v: 0, k: 1, l: 2 }
const idPercentOf = (condition: RprCondition) => (summary: Record<string, unknown>) => rprIdPercents(summary)[CONDITION_INDEX[condition]]

// a signed whole number as the cards print it ("+12", "-7", "0"; hyphen-minus)
export function formatRprSigned(value: number): string {
    const rounded = Math.round(value)
    if (rounded === 0) return "0"
    return rounded > 0 ? `+${rounded}` : `-${Math.abs(rounded)}`
}

// mean and 95 % t-interval of the values (null under two values)
export function rprInterval(values: readonly number[]): { mean: number; lo: number; hi: number } | null {
    const n = values.length
    if (n < 2) return null
    const mean = values.reduce((sum, value) => sum + value, 0) / n
    const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (n - 1)
    const half = tQuantile975(n - 1) * Math.sqrt(variance / n)
    return { mean, lo: mean - half, hi: mean + half }
}

const meanOfValues = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length

// The sentences under the figure (the class and every device group alike;
// descriptive, never a test): from 10 evaluable persons the interval
// sentences of both masked effects, from 2 values the cautions
export function responsePrimingAnnotations(summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const people = summaries.filter(responsePrimingQualifies)
    const notes: PresenterAnnotation[] = []
    if (people.length >= RPR_THRESHOLDS.ANNOTATION_MIN_PEOPLE) {
        const params = (interval: { mean: number; lo: number; hi: number }) => ({ x: formatRprSigned(interval.mean), lo: formatRprSigned(interval.lo), hi: formatRprSigned(interval.hi) })
        const short = rprInterval(people.map((summary) => summary.effectMaskedShort as number))
        if (short) {
            if (short.hi < 0) notes.push({ id: "shortReversed", key: RESPONSE_PRIMING_PRESENTER_KEYS.shortReversed, params: params(short), tone: "caution" })
            else if (short.lo <= 0) notes.push({ id: "shortOpen", key: RESPONSE_PRIMING_PRESENTER_KEYS.shortOpen, params: params(short), tone: "note" })
        }
        const long = rprInterval(people.map((summary) => summary.effectMaskedLong as number))
        if (long) {
            if (long.hi < 0) notes.push({ id: "longReversed", key: RESPONSE_PRIMING_PRESENTER_KEYS.longReversed, params: params(long), tone: "note" })
            else if (long.lo > 0) notes.push({ id: "longPositive", key: RESPONSE_PRIMING_PRESENTER_KEYS.longPositive, params: params(long), tone: "note" })
            else notes.push({ id: "longOpen", key: RESPONSE_PRIMING_PRESENTER_KEYS.longOpen, params: params(long), tone: "note" })
        }
    }
    // the mean identification of a condition from 2 values (else null)
    const idMean = (condition: RprCondition) => {
        const values = people.map(idPercentOf(condition)).filter(isFiniteNumber)
        return values.length >= RPR_THRESHOLDS.NOTE_FROM ? meanOfValues(values) : null
    }
    const percentText = (value: number | null) => (value === null ? "—" : Math.round(value).toFixed(0))
    const withTarget = idMean("k")
    const beforeTarget = idMean("l")
    if ((withTarget !== null && withTarget >= RPR_THRESHOLDS.MASK_WEAK_PERCENT) || (beforeTarget !== null && beforeTarget >= RPR_THRESHOLDS.MASK_WEAK_PERCENT)) {
        notes.push({ id: "maskWeak", key: RESPONSE_PRIMING_PRESENTER_KEYS.maskWeak, params: { p: percentText(withTarget), q: percentText(beforeTarget) }, tone: "caution" })
    }
    const visible = idMean("v")
    if (visible !== null && visible < RPR_THRESHOLDS.VISIBLE_ID_LOW_PERCENT) {
        notes.push({ id: "visibleLow", key: RESPONSE_PRIMING_PRESENTER_KEYS.visibleLow, params: { p: percentText(visible) }, tone: "caution" })
    }
    return notes
}

// the persons' valid trials of a condition (the sum of its two cells)
const validOf = (condition: RprCondition) => (summary: Record<string, unknown>) => {
    const cells = rprValidCells(summary)
    const index = CONDITION_INDEX[condition]
    const [compatible, incompatible] = [cells[2 * index], cells[2 * index + 1]]
    return compatible === null || incompatible === null ? null : compatible + incompatible
}
// the median measured SOA of a condition (soaMeasuredMedians v|k|l)
const soaOf = (condition: RprCondition) => (summary: Record<string, unknown>) => rprParsePipe(summary.soaMeasuredMedians, 3)[CONDITION_INDEX[condition]]
// the technical main trials by cause (h|w|z|u)
const causeSum = (cause: number) => (runs: PresenterRuns) => ({ amount: sumOf(runs.counted, (summary) => rprTechnicalOf(summary)[cause]) })
const technicalOf = (summary: Record<string, unknown>) => rprTechnicalOf(summary).reduce<number>((sum, value) => sum + (value ?? 0), 0)
// the share of the main answers by input (inputMethods k|t|m|p|x)
const inputShare = (indices: readonly number[]) => (runs: PresenterRuns) => {
    const rows = runs.counted.map(rprInputCounts)
    const total = rows.reduce((sum, row) => sum + row.reduce<number>((part, value) => part + (value ?? 0), 0), 0)
    const part = rows.reduce((sum, row) => sum + indices.reduce<number>((inner, index) => inner + (row[index] ?? 0), 0), 0)
    return shareOf(part, total)
}
// a run whose main part ran to its end
const mainComplete = (summary: Record<string, unknown>) => summary.mainTrials === RPR_STRUCTURE.MAIN_TRIALS && summary.skipped !== true && summary.effectReason !== "endedEarly"

type MethodRow = NonNullable<PresenterTaskDefinition["methods"]>["rows"][number]
const methodRows = (): MethodRow[] => [
    { id: "people", label: "Evaluable people (headline)", labelKey: `${LABEL_PREFIX}.rprPeople`, value: countValue(), compute: (runs) => ({ amount: evaluable(runs).length }) },
    { id: "noVisible", label: "… of them without a value without a mask (under 6 of 12 valid per direction)", labelKey: `${LABEL_PREFIX}.rprNoVisible`, value: countValue(), compute: (runs) => ({ amount: evaluable(runs).filter((summary) => !rprVisibleQualifies(summary)).length }) },
    { id: "completed", label: "Completed runs (main part complete)", labelKey: `${LABEL_PREFIX}.rprCompleted`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(mainComplete).length }) },
    ...materialLanguageMethodRows("response_priming", {
        de: { id: "runsDe", label: "Runs in German", labelKey: `${LABEL_PREFIX}.rprRunsDe`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => rprHasMain(summary) && runInterfaceLanguage(summary) === "de").length }) },
        en: { id: "runsEn", label: "Runs in English", labelKey: `${LABEL_PREFIX}.rprRunsEn`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).filter((summary) => rprHasMain(summary) && runInterfaceLanguage(summary) === "en").length }) },
        other: otherInterfaceLanguageRow({ id: "runsOther", label: "Runs in another language", labelKey: `${LABEL_PREFIX}.rprRunsOther` }, (runs) => firstRuns(runs).filter(rprHasMain))
    }),
    { id: "endedBeforeEnd", label: "Ended before the end of block 2", labelKey: `${LABEL_PREFIX}.rprEndedBeforeEnd`, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.effectReason === "endedEarly").length }) },
    { id: "idEnded", label: "Identification part ended (main values kept)", labelKey: `${LABEL_PREFIX}.rprIdEnded`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.abortPhase === "id").length }) },
    { id: "idCompleted", label: "Identification part completed (three identification values)", labelKey: `${LABEL_PREFIX}.rprIdCompleted`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => rprIdPercents(summary).every((value) => value !== null)).length }) },
    { id: "validV", label: "Valid trials without a mask (median across people, of 24)", labelKey: `${LABEL_PREFIX}.rprValidV`, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(mainRuns(runs).map(validOf("v")), 1) },
    { id: "validK", label: "Valid trials, mask with target (median across people, of 72)", labelKey: `${LABEL_PREFIX}.rprValidK`, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(mainRuns(runs).map(validOf("k")), 1) },
    { id: "validL", label: "Valid trials, mask before target (median across people, of 72)", labelKey: `${LABEL_PREFIX}.rprValidL`, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(mainRuns(runs).map(validOf("l")), 1) },
    { id: "frameRate", label: "Frame rate before block 1 (nominal, median across people)", labelKey: `${LABEL_PREFIX}.rprFrameRate`, value: numberValue({ decimals: 0, unitLabel: "Hz" }), compute: (runs) => medianOf(mainRuns(runs).map((summary) => rprRefreshHz(summary, "block1")), 0) },
    { id: "primeMs", label: "Measured duration of the small arrow (median across people; plan: whole frames for 33.3 ms)", labelKey: `${LABEL_PREFIX}.rprPrimeMs`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.map((summary) => getNumericValue(summary, "primeMsMedian")), 1) },
    { id: "maskMs", label: "Measured duration of the mask or the empty field (median across people; plan: whole frames for 100 ms)", labelKey: `${LABEL_PREFIX}.rprMaskMs`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.map((summary) => getNumericValue(summary, "maskMsMedian")), 1) },
    { id: "soaV", label: "Measured SOA without a mask (median across people; plan 133.3 ms at 60 Hz)", labelKey: `${LABEL_PREFIX}.rprSoaV`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.map(soaOf("v")), 1) },
    { id: "soaK", label: "Measured SOA, mask with target (median across people; plan 33.3 ms at 60 Hz)", labelKey: `${LABEL_PREFIX}.rprSoaK`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.map(soaOf("k")), 1) },
    { id: "soaL", label: "Measured SOA, mask before target (median across people; plan 133.3 ms at 60 Hz)", labelKey: `${LABEL_PREFIX}.rprSoaL`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(runs.counted.map(soaOf("l")), 1) },
    { id: "technical", label: "Technically invalid trials", labelKey: `${LABEL_PREFIX}.rprTechnical`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, technicalOf) }) },
    { id: "technicalHidden", label: "… of them: page in the background", labelKey: `${LABEL_PREFIX}.rprTechnicalHidden`, value: countValue(), compute: causeSum(0) },
    { id: "technicalWindow", label: "… of them: switched to another window", labelKey: `${LABEL_PREFIX}.rprTechnicalWindow`, value: countValue(), compute: causeSum(1) },
    { id: "technicalGeometry", label: "… of them: window size, zoom or orientation changed", labelKey: `${LABEL_PREFIX}.rprTechnicalGeometry`, value: countValue(), compute: causeSum(2) },
    { id: "technicalFrames", label: "… of them: irregular frames", labelKey: `${LABEL_PREFIX}.rprTechnicalFrames`, value: countValue(), compute: causeSum(3) },
    { id: "inputKey", label: "Answers by key (share of the main-part answers)", labelKey: `${LABEL_PREFIX}.rprInputKey`, value: percentValue({ decimals: 1 }), compute: inputShare([0]) },
    { id: "inputTouch", label: "Answers by touch (share of the main-part answers)", labelKey: `${LABEL_PREFIX}.rprInputTouch`, value: percentValue({ decimals: 1 }), compute: inputShare([1]) },
    { id: "inputOther", label: "Answers by mouse or pen (share of the main-part answers)", labelKey: `${LABEL_PREFIX}.rprInputOther`, value: percentValue({ decimals: 1 }), compute: inputShare([2, 3, 4]) },
    { id: "earlyPresses", label: "Presses during the fixation cross and before the question (ignored)", labelKey: `${LABEL_PREFIX}.rprEarlyPresses`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs.counted, (summary) => getNumericValue(summary, "earlyPresses")) }) },
    { id: "refusals", label: "Refusals by the display check", labelKey: `${LABEL_PREFIX}.rprRefusals`, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), (summary) => getNumericValue(summary, "slowDisplayCount")) }) },
    { id: "irregular", label: "Notices of an irregular display", labelKey: `${LABEL_PREFIX}.rprIrregular`, value: countValue(), compute: (runs) => ({ amount: sumOf(allRuns(runs), (summary) => getNumericValue(summary, "irregularNotices")) }) },
    { id: "duration", label: "Median duration (s)", labelKey: `${LABEL_PREFIX}.rprDuration`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs.counted.map((summary) => getNumericValue(summary, "durationSec")), 0) }
]

// the three series of both figures, in the same groups
const CONDITION_LABELS: Record<RprCondition, { label: string; key: string }> = {
    v: { label: "no mask", key: `${LABEL_PREFIX}.rprNoMask` },
    k: { label: "0 ms", key: `${LABEL_PREFIX}.rprShort` },
    l: { label: "100 ms", key: `${LABEL_PREFIX}.rprLong` }
}
const GROUPS = (prefix: string) => [
    { id: "control", label: "Control", labelKey: `${LABEL_PREFIX}.rprControl`, seriesIds: [`${prefix}v`] },
    { id: "masked", label: "With mask", labelKey: `${LABEL_PREFIX}.rprMasked`, seriesIds: [`${prefix}k`, `${prefix}l`] }
]

export const responsePrimingPresenter: PresenterTaskDefinition = {
    heroValue: effectMs(),
    qualifies: responsePrimingQualifies,
    // the three effects: the control left as its own mark, the two masked
    // conditions connected; the zero line, n under every series, one faint
    // line per person
    plot: {
        connection: "ordered",
        domain: "tight",
        value: effectMs({ axisLabelKey: EFFECT_AXIS_KEY }),
        series: [
            field("ev", "effectVisible", CONDITION_LABELS.v.label, effectMs(), CONDITION_LABELS.v.key, { qualifies: rprVisibleQualifies }),
            field("ek", "effectMaskedShort", CONDITION_LABELS.k.label, effectMs(), CONDITION_LABELS.k.key),
            field("el", "effectMaskedLong", CONDITION_LABELS.l.label, effectMs(), CONDITION_LABELS.l.key)
        ],
        groups: GROUPS("e"),
        showCounts: true,
        references: [{ id: "zero", value: 0, label: "No difference", labelKey: `${LABEL_PREFIX}.rprNoDifference` }],
        xAxisLabel: { label: "Interval from mask onset to the large arrow (mask–target SOA)", labelKey: `${LABEL_PREFIX}.rprAxis` },
        individualLines: true,
        title: { label: "Priming effect by condition", labelKey: `${LABEL_PREFIX}.rprPlotTitle` }
    },
    cards: [
        field("long", "effectMaskedLong", "Priming effect, mask before target (100 ms)", effectMs(), `${LABEL_PREFIX}.rprCardLong`),
        field("visible", "effectVisible", "Priming effect without a mask", effectMs(), `${LABEL_PREFIX}.rprCardVisible`, { qualifies: rprVisibleQualifies }),
        field("errorV", "errorV", "Error difference without a mask (incompatible minus compatible)", pointsValue(), `${LABEL_PREFIX}.rprCardErrorV`, { getValue: (summary) => rprErrorDifference(summary, "v") }),
        field("errorK", "errorK", "Error difference, mask with target (incompatible minus compatible)", pointsValue(), `${LABEL_PREFIX}.rprCardErrorK`, { getValue: (summary) => rprErrorDifference(summary, "k") }),
        field("errorL", "errorL", "Error difference, mask before target (incompatible minus compatible)", pointsValue(), `${LABEL_PREFIX}.rprCardErrorL`, { getValue: (summary) => rprErrorDifference(summary, "l") }),
        field("idK", "idK", "Small arrow identified, mask with target", shareValue(), `${LABEL_PREFIX}.rprCardIdK`, { getValue: idPercentOf("k") }),
        field("idL", "idL", "Small arrow identified, mask before target", shareValue(), `${LABEL_PREFIX}.rprCardIdL`, { getValue: idPercentOf("l") }),
        field("idV", "idV", "Small arrow identified, without a mask", shareValue(), `${LABEL_PREFIX}.rprCardIdV`, { getValue: idPercentOf("v") }),
        field("idMasked", "idMaskedPct", "Small arrow identified, with a mask (both conditions pooled)", shareValue(), `${LABEL_PREFIX}.rprCardIdMasked`),
        // every counted run with main trials
        field("technical", "technical", "Technically invalid trials per person (of at most 168)", countValue({ decimals: 1, max: RPR_STRUCTURE.MAIN_TRIALS }), `${LABEL_PREFIX}.rprCardTechnical`, {
            everyone: true,
            getValue: (summary) => (rprHasMain(summary) ? technicalOf(summary) : null)
        }),
        field("early", "early", "Too-early answers per person (main part)", countValue({ decimals: 1 }), `${LABEL_PREFIX}.rprCardEarly`, {
            everyone: true,
            getValue: (summary) => (rprHasMain(summary) ? rprStatusTotals(summary)?.a ?? null : null)
        })
    ],
    supplementary: [
        // the identification per condition (dashboard and projector's second row)
        {
            id: "identification",
            title: "Small arrow identified correctly",
            titleKey: `${LABEL_PREFIX}.rprIdTitle`,
            descriptionKey: RESPONSE_PRIMING_PRESENTER_KEYS.identification,
            qualifies: rprIdentificationQualifies,
            plot: {
                connection: "ordered",
                domain: "percent",
                value: shareValue({ axisLabelKey: IDENTIFIED_AXIS_KEY }),
                series: (["v", "k", "l"] as const).map((condition) => field(`i${condition}`, `id_${condition}`, CONDITION_LABELS[condition].label, shareValue(), CONDITION_LABELS[condition].key, { getValue: idPercentOf(condition) })),
                groups: GROUPS("i"),
                references: [{ id: "guess", value: RPR_THRESHOLDS.CHANCE_PERCENT, label: "Guessing", labelKey: `${LABEL_PREFIX}.rprGuessing` }],
                individualLines: true
            },
            emptyKey: RESPONSE_PRIMING_PRESENTER_KEYS.identificationEmpty,
            // kept with its text while someone is evaluable
            keepEmpty: (summaries) => summaries.some(responsePrimingQualifies)
        }
    ],
    projectorCompanion: "identification",
    levelCounts: {
        title: "Trials by outcome (class totals)",
        titleKey: `${LABEL_PREFIX}.rprCountsTitle`,
        descriptionKey: RESPONSE_PRIMING_PRESENTER_KEYS.levelCounts,
        columns: [
            { id: "valid", label: "valid", labelKey: `${LABEL_PREFIX}.rprCountValid` },
            { id: "wrong", label: "wrong", labelKey: `${LABEL_PREFIX}.rprCountWrong` },
            { id: "earlySlow", label: "early/slow", labelKey: `${LABEL_PREFIX}.rprCountEarlySlow` },
            { id: "technical", label: "technical", labelKey: `${LABEL_PREFIX}.rprCountTechnical` }
        ],
        // the conditions as rows: the projector transposes them into three value columns
        rows: (["v", "k", "l"] as const).map((condition) => ({
            id: condition,
            label: CONDITION_LABELS[condition].label,
            labelKey: CONDITION_LABELS[condition].key,
            getValues: (summary: Record<string, unknown>) => (rprHasMain(summary) ? rprConditionOutcomes(summary, condition) : [null, null, null, null])
        })),
        projectorWhenEmpty: true
    },
    emptyKey: RESPONSE_PRIMING_PRESENTER_KEYS.empty,
    allExcludedKey: RESPONSE_PRIMING_PRESENTER_KEYS.allExcluded,
    // one evaluable person: a single value of a single round; 2 to 9: the small-group line
    singleObservationNote: true,
    heroNote: { key: RESPONSE_PRIMING_PRESENTER_KEYS.heroNote, when: (metric) => metric.count === 1 },
    smallGroupNote: true,
    smallGroupLimit: RPR_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupKey: RESPONSE_PRIMING_PRESENTER_KEYS.smallGroup,
    annotate: ({ summaries }) => responsePrimingAnnotations(summaries),
    mainResultCounts: true,
    // each run without a headline value (or left out) under its first reason:
    // the repeat by its flag, the rest by effectReason (not by `skipped`,
    // which "Skip today" also sets)
    notInMainReasons: [
        { id: "repeat", label: "Repeat", labelKey: `${LABEL_PREFIX}.rprReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "Skipped", labelKey: `${LABEL_PREFIX}.rprReasonSkipped`, matches: (summary) => summary.effectReason === "skipped" },
        { id: "displayTooSlow", label: "Display below 50 Hz", labelKey: `${LABEL_PREFIX}.rprReasonSlow`, matches: (summary) => summary.effectReason === "displayTooSlow" },
        { id: "endedEarly", label: "Ended early", labelKey: `${LABEL_PREFIX}.rprReasonEnded`, matches: (summary) => summary.effectReason === "endedEarly" },
        { id: "tooFew", label: "Too few valid trials with a mask", labelKey: `${LABEL_PREFIX}.rprReasonTooFew`, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.rprMethodsTitle`,
        descriptionKey: RESPONSE_PRIMING_PRESENTER_KEYS.methods,
        rows: methodRows()
    }
}
