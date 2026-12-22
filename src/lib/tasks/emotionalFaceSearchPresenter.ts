// The class view of the emotional face search (emotional_face_search,
// v0.18.10). The people of the response-time comparison: at least 5
// correct, technically valid answers with the target present in every
// target x set-size cell; every RT value of the header, the main figure and
// the headline comes from exactly these people.
//
// Header: the two search differences friendly minus angry, at 4 and at 8
// faces, with equal weight (paired measures, t-intervals, none at n = 1);
// positive values mean the angry-looking symbol was found faster in this
// round. The headline (histogram, students' class card, device gate): the
// mean of the two personal differences. Not ranked (owner): the direction
// depends on this drawing, and "no difference" is an equal outcome.
// Main figure (Lane P overlay): the class means of the personal medians,
// present trials only, x = 4 / 8 faces, one line per target symbol
// (friendly-looking solid with circles, angry-looking solid with squares;
// the line style marks presence in every figure of this task), one faint
// line per person (dashboard and projector, never published).
// Further figures, each with its own n: the accuracy of all eight cells
// (present solid / absent dashed with open markers; the people with at
// least 6 valid trials in every cell), the absent-trial medians (in a
// disclosure; never mixed with the present ones) and the distribution of
// the optional impression ratings (shares with Wilson intervals, the
// answers per symbol as n). Beside the figure (on the projector) the class
// totals of missed targets, false alarms and timeouts per present cell.
// One person: a single observation; class means from two; under 10 the
// small-group line; nobody complete: the specification's empty text.
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue } from "./presenterKit"
import { EFS_STRUCTURE, EFS_THRESHOLDS } from "./taskMetadata"
import {
    absentRtOf,
    accuracyOf,
    efsParsePipe,
    hasAbsentComparison,
    hasAccuracyComparison,
    hasSearchComparison,
    ratingOf,
    type EfsTarget
} from "./emotionalFaceSearchLogic"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"

const differenceValue = () => msValue({ signed: true, decimals: 0 })
const medianValue = () => msValue({ decimals: 0 })

function sumOf(runs: PresenterRuns, key: string): number {
    return runs.counted.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)
}
function sumOfPipe(runs: PresenterRuns, key: string, length: number): number {
    return runs.counted.reduce((sum, summary) => sum + efsParsePipe(summary[key], length).reduce<number>((total, value) => total + (value ?? 0), 0), 0)
}
function countOf(runs: PresenterRuns, matches: (summary: Record<string, unknown>) => boolean): number {
    return runs.counted.filter(matches).length
}
function medianOf(runs: PresenterRuns, read: (summary: Record<string, unknown>) => number | null): { amount: number | null; count: number } {
    const values = runs.counted.map(read).filter((value): value is number => value !== null && Number.isFinite(value)).sort((a, b) => a - b)
    if (values.length === 0) return { amount: null, count: 0 }
    const middle = Math.floor(values.length / 2)
    return { amount: Number((values.length % 2 === 0 ? (values[middle - 1] + values[middle]) / 2 : values[middle]).toFixed(1)), count: values.length }
}
const mainValue = (summary: Record<string, unknown>, read: (summary: Record<string, unknown>) => number | null) => (isFiniteNumber(summary.mainTrials) && summary.mainTrials > 0 ? read(summary) : null)

// the persons' frames per second before block 1 (frameMs: practice|block1|...)
const refreshBeforeBlock1 = (summary: Record<string, unknown>) => {
    const frameMs = efsParsePipe(summary.frameMs, 5)[1]
    return typeof frameMs === "number" && frameMs > 0 ? 1000 / frameMs : null
}
const timeoutsOf = (summary: Record<string, unknown>) => efsParsePipe(summary.timeoutsByCell, 8).reduce<number>((sum, value) => sum + (value ?? 0), 0)
// the timeouts per target x set size (present + absent trials), F4|F8|A4|A8
const timeoutsByTargetCell = (summary: Record<string, unknown>) => {
    const cells = efsParsePipe(summary.timeoutsByCell, 8)
    return [0, 1, 2, 3].map((index) => (cells[index] === null && cells[index + 4] === null ? null : (cells[index] ?? 0) + (cells[index + 4] ?? 0)))
}
const isGerman = (summary: Record<string, unknown>) => runInterfaceLanguage(summary) === "de"

// the two set sizes, shared by every figure of the task
const FACE_CATEGORIES = [
    { label: "4 faces", labelKey: `${LABEL_PREFIX}.efsFaces4` },
    { label: "8 faces", labelKey: `${LABEL_PREFIX}.efsFaces8` }
]
const FACES_AXIS = { label: "Faces in the field", labelKey: `${LABEL_PREFIX}.efsFacesAxis` }

export function emotionalFaceSearchAnnotations(heroCount: number): PresenterAnnotation[] {
    if (heroCount < 1) return []
    return [
        { id: "sign", key: `${PRESENTER_PREFIX}.annotations.emotional_face_search_sign`, tone: "note" },
        { id: "setSizes", key: `${PRESENTER_PREFIX}.annotations.emotional_face_search_setSizes`, tone: "note" }
    ]
}

const RATING_TARGETS: ReadonlyArray<{ target: EfsTarget; id: string }> = [{ target: "friendly", id: "rf" }, { target: "angry", id: "ra" }]

// the share of one rating value among the answers to one symbol (0 or 100 per person)
const ratingSeries = (target: EfsTarget, id: string, value: number) => field(`${id}${value}`, `${id}${value}`, String(value), percentValue({ decimals: 0 }), undefined, {
    proportion: true,
    qualifies: (summary) => ratingOf(summary, target) !== null,
    getValue: (summary) => {
        const rating = ratingOf(summary, target)
        return rating === null ? null : rating === value ? 100 : 0
    }
})
const RATING_VALUES = Array.from({ length: EFS_STRUCTURE.RATING_MAX - EFS_STRUCTURE.RATING_MIN + 1 }, (_, index) => EFS_STRUCTURE.RATING_MIN + index)

export const emotionalFaceSearchPresenter: PresenterTaskDefinition = {
    heroValue: differenceValue(),
    qualifies: hasSearchComparison,
    plot: {
        connection: "ordered",
        domain: "tight",
        value: msValue({ decimals: 0, axisLabelKey: "axes.efsMedianRt" }),
        series: [
            field("f4", "rtF4", "Friendly-looking, 4 faces", medianValue(), `${LABEL_PREFIX}.efsFriendly4`),
            field("f8", "rtF8", "Friendly-looking, 8 faces", medianValue(), `${LABEL_PREFIX}.efsFriendly8`),
            field("a4", "rtA4", "Angry-looking, 4 faces", medianValue(), `${LABEL_PREFIX}.efsAngry4`),
            field("a8", "rtA8", "Angry-looking, 8 faces", medianValue(), `${LABEL_PREFIX}.efsAngry8`)
        ],
        // the owner's figure (Lane P): both symbols over the shared 4 / 8
        groups: [
            { id: "friendly", label: "friendly-looking", labelKey: `${LABEL_PREFIX}.efsFriendlyLooking`, seriesIds: ["f4", "f8"], lineStyle: "solid", marker: { shape: "circle" } },
            { id: "angry", label: "angry-looking", labelKey: `${LABEL_PREFIX}.efsAngryLooking`, seriesIds: ["a4", "a8"], lineStyle: "solid", marker: { shape: "square" } }
        ],
        overlay: true,
        categories: FACE_CATEGORIES,
        individualLines: true,
        showCounts: true,
        xAxisLabel: FACES_AXIS,
        title: { label: "Target present: median response time", labelKey: `${LABEL_PREFIX}.efsMainTitle` }
    },
    // both differences with equal weight (no emphasis)
    pairedMeasures: {
        title: "Search difference friendly − angry (ms)",
        titleKey: `${LABEL_PREFIX}.efsPairTitle`,
        measures: [
            { id: "faces4", label: "4 faces: friendly − angry", labelKey: `${LABEL_PREFIX}.efsDiff4`, seriesIds: ["a4", "f4"], value: differenceValue(), getValue: (summary) => getNumericValue(summary, "diff4") },
            { id: "faces8", label: "8 faces: friendly − angry", labelKey: `${LABEL_PREFIX}.efsDiff8`, seriesIds: ["a8", "f8"], value: differenceValue(), getValue: (summary) => getNumericValue(summary, "diff8") }
        ]
    },
    supplementary: [
        {
            id: "accuracy",
            title: "Correct answers per cell",
            titleKey: `${LABEL_PREFIX}.efsAccuracyTitle`,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.emotional_face_search_accuracy`,
            qualifies: hasAccuracyComparison,
            plot: {
                connection: "ordered",
                domain: "fixed",
                range: { min: 0, max: 100 },
                value: percentValue({ decimals: 0, axisLabelKey: "axes.efsCorrect" }),
                series: [
                    field("pf4", "accPF4", "Present, friendly-looking, 4 faces", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.efsPresentFriendly4`, { getValue: (summary) => accuracyOf(summary, "PF4") }),
                    field("pf8", "accPF8", "Present, friendly-looking, 8 faces", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.efsPresentFriendly8`, { getValue: (summary) => accuracyOf(summary, "PF8") }),
                    field("pa4", "accPA4", "Present, angry-looking, 4 faces", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.efsPresentAngry4`, { getValue: (summary) => accuracyOf(summary, "PA4") }),
                    field("pa8", "accPA8", "Present, angry-looking, 8 faces", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.efsPresentAngry8`, { getValue: (summary) => accuracyOf(summary, "PA8") }),
                    field("af4", "accAF4", "Absent, friendly-looking, 4 faces", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.efsAbsentFriendly4`, { getValue: (summary) => accuracyOf(summary, "AF4") }),
                    field("af8", "accAF8", "Absent, friendly-looking, 8 faces", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.efsAbsentFriendly8`, { getValue: (summary) => accuracyOf(summary, "AF8") }),
                    field("aa4", "accAA4", "Absent, angry-looking, 4 faces", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.efsAbsentAngry4`, { getValue: (summary) => accuracyOf(summary, "AA4") }),
                    field("aa8", "accAA8", "Absent, angry-looking, 8 faces", percentValue({ decimals: 1 }), `${LABEL_PREFIX}.efsAbsentAngry8`, { getValue: (summary) => accuracyOf(summary, "AA8") })
                ],
                // present solid, absent dashed (open markers); friendly circles, angry squares
                groups: [
                    { id: "presentFriendly", label: "Present · friendly-looking", labelKey: `${LABEL_PREFIX}.efsPresentFriendly`, seriesIds: ["pf4", "pf8"], lineStyle: "solid", marker: { shape: "circle" } },
                    { id: "presentAngry", label: "Present · angry-looking", labelKey: `${LABEL_PREFIX}.efsPresentAngry`, seriesIds: ["pa4", "pa8"], lineStyle: "solid", marker: { shape: "square" } },
                    { id: "absentFriendly", label: "Absent · friendly-looking", labelKey: `${LABEL_PREFIX}.efsAbsentFriendly`, seriesIds: ["af4", "af8"], lineStyle: "dashed", marker: { shape: "circle", fill: "open" } },
                    { id: "absentAngry", label: "Absent · angry-looking", labelKey: `${LABEL_PREFIX}.efsAbsentAngry`, seriesIds: ["aa4", "aa8"], lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
                ],
                overlay: true,
                categories: FACE_CATEGORIES,
                showCounts: true,
                xAxisLabel: FACES_AXIS
            },
            emptyKey: `${PRESENTER_PREFIX}.emptyStates.emotional_face_search_accuracy`,
            keepEmpty: (summaries) => summaries.length > 0
        },
        {
            id: "ratings",
            title: "Impression of the two searched symbols",
            titleKey: `${LABEL_PREFIX}.efsRatingsTitle`,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.emotional_face_search_ratings`,
            qualifies: (summary) => ratingOf(summary, "friendly") !== null || ratingOf(summary, "angry") !== null,
            plot: {
                connection: "discrete",
                domain: "percent",
                value: percentValue({ decimals: 0, axisLabelKey: "axes.efsRatingShare" }),
                series: RATING_TARGETS.flatMap(({ target, id }) => RATING_VALUES.map((value) => ratingSeries(target, id, value))),
                groups: [
                    { id: "friendly", label: "friendly-looking", labelKey: `${LABEL_PREFIX}.efsFriendlyLooking`, seriesIds: RATING_VALUES.map((value) => `rf${value}`) },
                    { id: "angry", label: "angry-looking", labelKey: `${LABEL_PREFIX}.efsAngryLooking`, seriesIds: RATING_VALUES.map((value) => `ra${value}`) }
                ],
                bars: true,
                showCounts: true,
                xAxisLabel: { label: "Rating: 1 very unfriendly … 5 very friendly", labelKey: `${LABEL_PREFIX}.efsRatingAxis` }
            },
            emptyKey: `${PRESENTER_PREFIX}.emptyStates.emotional_face_search_ratings`,
            keepEmpty: (summaries) => summaries.length > 0
        },
        {
            id: "absentRt",
            title: "Target absent: median response time",
            titleKey: `${LABEL_PREFIX}.efsAbsentTitle`,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.emotional_face_search_absent`,
            qualifies: hasAbsentComparison,
            plot: {
                connection: "ordered",
                domain: "tight",
                value: msValue({ decimals: 0, axisLabelKey: "axes.efsMedianRt" }),
                series: [
                    field("xf4", "rtAbsF4", "Friendly-looking, 4 faces", medianValue(), `${LABEL_PREFIX}.efsFriendly4`, { getValue: (summary) => absentRtOf(summary, "F4") }),
                    field("xf8", "rtAbsF8", "Friendly-looking, 8 faces", medianValue(), `${LABEL_PREFIX}.efsFriendly8`, { getValue: (summary) => absentRtOf(summary, "F8") }),
                    field("xa4", "rtAbsA4", "Angry-looking, 4 faces", medianValue(), `${LABEL_PREFIX}.efsAngry4`, { getValue: (summary) => absentRtOf(summary, "A4") }),
                    field("xa8", "rtAbsA8", "Angry-looking, 8 faces", medianValue(), `${LABEL_PREFIX}.efsAngry8`, { getValue: (summary) => absentRtOf(summary, "A8") })
                ],
                groups: [
                    { id: "friendly", label: "friendly-looking", labelKey: `${LABEL_PREFIX}.efsFriendlyLooking`, seriesIds: ["xf4", "xf8"], lineStyle: "dashed", marker: { shape: "circle", fill: "open" } },
                    { id: "angry", label: "angry-looking", labelKey: `${LABEL_PREFIX}.efsAngryLooking`, seriesIds: ["xa4", "xa8"], lineStyle: "dashed", marker: { shape: "square", fill: "open" } }
                ],
                overlay: true,
                categories: FACE_CATEGORIES,
                showCounts: true,
                xAxisLabel: FACES_AXIS
            },
            disclosure: { id: "absent", title: "Trials without the target", titleKey: `${LABEL_PREFIX}.efsAbsentDisclosure` },
            emptyKey: `${PRESENTER_PREFIX}.emptyStates.emotional_face_search_absent`,
            keepEmpty: (summaries) => summaries.length > 0
        }
    ],
    cards: [
        // a run ended early shows fewer than 64 main trials
        field("timeouts", "timeouts", "No answer within 3\u00a0s per person (of at most 64 trials)", countValue({ decimals: 1, max: EFS_STRUCTURE.MAIN_TRIALS }), `${LABEL_PREFIX}.efsTimeoutsCard`, {
            everyone: true,
            getValue: (summary) => mainValue(summary, timeoutsOf)
        }),
        field("technical", "technicalCount", "Technical failures per person (of at most 64 trials)", countValue({ decimals: 1, max: EFS_STRUCTURE.MAIN_TRIALS }), `${LABEL_PREFIX}.efsTechnicalCard`, {
            everyone: true,
            getValue: (summary) => mainValue(summary, (row) => getNumericValue(row, "technicalCount"))
        })
    ],
    emptyKey: `${PRESENTER_PREFIX}.emptyStates.emotional_face_search`,
    allExcludedKey: `${PRESENTER_PREFIX}.emptyStates.emotional_face_search`,
    smallGroupNote: true,
    smallGroupLimit: EFS_THRESHOLDS.SMALL_GROUP_LIMIT,
    singleObservationNote: true,
    smallGroupKey: `${PRESENTER_PREFIX}.smallGroupNotes.emotional_face_search`,
    annotate: ({ heroCount }) => emotionalFaceSearchAnnotations(heroCount),
    levelCounts: {
        title: "Missed targets, false alarms and timeouts (class totals)",
        titleKey: `${LABEL_PREFIX}.efsCountsTitle`,
        descriptionKey: `${PRESENTER_PREFIX}.levelCountsDescriptions.emotional_face_search`,
        // the projector shows these as the table's rows beside the figure and
        // the three counts as its columns
        columns: [
            { id: "f4", label: "friendly 4", labelKey: `${LABEL_PREFIX}.efsColumnF4` },
            { id: "f8", label: "friendly 8", labelKey: `${LABEL_PREFIX}.efsColumnF8` },
            { id: "a4", label: "angry 4", labelKey: `${LABEL_PREFIX}.efsColumnA4` },
            { id: "a8", label: "angry 8", labelKey: `${LABEL_PREFIX}.efsColumnA8` }
        ],
        rows: [
            { id: "misses", label: "Missed", labelKey: `${LABEL_PREFIX}.efsCountsMisses`, getValues: (summary) => efsParsePipe(summary.missesByCell, 4) },
            { id: "falseAlarms", label: "False alarm", labelKey: `${LABEL_PREFIX}.efsCountsFalseAlarms`, getValues: (summary) => efsParsePipe(summary.falseAlarmsByCell, 4) },
            { id: "timeouts", label: "Timeout", labelKey: `${LABEL_PREFIX}.efsCountsTimeouts`, getValues: timeoutsByTargetCell }
        ]
    },
    mainResultCounts: true,
    notInMainReasons: [
        { id: "repeat", label: "a later run on the same device", labelKey: `${LABEL_PREFIX}.efsReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "task skipped", labelKey: `${LABEL_PREFIX}.efsReasonSkipped`, matches: (summary) => summary.skipped === true },
        { id: "ended", label: "task ended early", labelKey: `${LABEL_PREFIX}.efsReasonEnded`, matches: (summary) => summary.endedEarly === true },
        { id: "tooFew", label: "fewer than 5 correct valid answers with the target present in a cell", labelKey: `${LABEL_PREFIX}.efsReasonTooFew`, matches: () => true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.efsMethodsTitle`,
        descriptionKey: `${PRESENTER_PREFIX}.methodsDescriptions.emotional_face_search`,
        rows: [
            { id: "rtPeople", label: "Persons in the response-time comparison (at least 5 correct valid answers in each of the four present cells)", labelKey: `${LABEL_PREFIX}.efsRtPeople`, value: countValue(), compute: (runs) => ({ amount: countOf(runs, hasSearchComparison) }) },
            { id: "accPeople", label: "Persons in the accuracy comparison (at least 6 valid trials in each of the eight cells)", labelKey: `${LABEL_PREFIX}.efsAccPeople`, value: countValue(), compute: (runs) => ({ amount: countOf(runs, hasAccuracyComparison) }) },
            { id: "absentPeople", label: "Persons with all four medians without the target (at least 5 correct valid answers each)", labelKey: `${LABEL_PREFIX}.efsAbsentPeople`, value: countValue(), compute: (runs) => ({ amount: countOf(runs, hasAbsentComparison) }) },
            { id: "ratedFriendly", label: "Ratings of the friendly-looking symbol", labelKey: `${LABEL_PREFIX}.efsRatedFriendly`, value: countValue(), compute: (runs) => ({ amount: countOf(runs, (summary) => ratingOf(summary, "friendly") !== null) }) },
            { id: "ratedAngry", label: "Ratings of the angry-looking symbol", labelKey: `${LABEL_PREFIX}.efsRatedAngry`, value: countValue(), compute: (runs) => ({ amount: countOf(runs, (summary) => ratingOf(summary, "angry") !== null) }) },
            { id: "orderFAAF", label: "Runs with the block order friendly–angry–angry–friendly", labelKey: `${LABEL_PREFIX}.efsOrderFaaf`, value: countValue(), compute: (runs) => ({ amount: countOf(runs, (summary) => summary.blockOrder === "FAAF") }) },
            { id: "orderAFFA", label: "Runs with the block order angry–friendly–friendly–angry", labelKey: `${LABEL_PREFIX}.efsOrderAffa`, value: countValue(), compute: (runs) => ({ amount: countOf(runs, (summary) => summary.blockOrder === "AFFA") }) },
            { id: "keyF", label: "Runs with “Present” on F (left)", labelKey: `${LABEL_PREFIX}.efsKeyF`, value: countValue(), compute: (runs) => ({ amount: countOf(runs, (summary) => summary.presentKey === "F") }) },
            { id: "keyJ", label: "Runs with “Present” on J (right)", labelKey: `${LABEL_PREFIX}.efsKeyJ`, value: countValue(), compute: (runs) => ({ amount: countOf(runs, (summary) => summary.presentKey === "J") }) },
            { id: "skipped", label: "Tasks skipped before the main part", labelKey: `${LABEL_PREFIX}.efsSkippedRuns`, value: countValue(), compute: (runs) => ({ amount: countOf(runs, (summary) => summary.skipped === true) }) },
            { id: "ended", label: "Tasks ended during the main part", labelKey: `${LABEL_PREFIX}.efsEndedRuns`, value: countValue(), compute: (runs) => ({ amount: countOf(runs, (summary) => summary.endedEarly === true) }) },
            { id: "mainTotal", label: "Main trials of all counted runs", labelKey: `${LABEL_PREFIX}.efsMainTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "mainTrials") }) },
            { id: "timeoutTotal", label: "No answer within 3\u00a0s (counted as not correct)", labelKey: `${LABEL_PREFIX}.efsTimeoutTotal`, value: countValue(), compute: (runs) => ({ amount: sumOfPipe(runs, "timeoutsByCell", 8) }) },
            { id: "prematureTotal", label: "Premature answers under 150\u00a0ms (not scored)", labelKey: `${LABEL_PREFIX}.efsPrematureTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "prematureCount") }) },
            { id: "technicalTotal", label: "Technical failures (of these main trials)", labelKey: `${LABEL_PREFIX}.efsTechnicalTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "technicalCount") }) },
            { id: "hidden", label: "… of them: page in the background", labelKey: `${LABEL_PREFIX}.efsHiddenTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "invalidHidden") }) },
            { id: "geometry", label: "… of them: window size, zoom or orientation changed", labelKey: `${LABEL_PREFIX}.efsGeometryTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "invalidGeometry") }) },
            { id: "draw", label: "… of them: field not completely drawn or its first frame stalled", labelKey: `${LABEL_PREFIX}.efsDrawTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "invalidDraw") }) },
            { id: "early", label: "Presses before the field appeared (ignored)", labelKey: `${LABEL_PREFIX}.efsEarlyTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "earlyPresses") }) },
            { id: "blur", label: "Trials during which the window lost the focus (recorded only)", labelKey: `${LABEL_PREFIX}.efsBlurTotal`, value: countValue(), compute: (runs) => ({ amount: sumOf(runs, "blurCount") }) },
            { id: "refresh", label: "Frames per second before block 1, median of the persons", labelKey: `${LABEL_PREFIX}.efsRefresh`, value: numberValue({ decimals: 0 }), compute: (runs) => medianOf(runs, refreshBeforeBlock1) },
            ...materialLanguageMethodRows("emotional_face_search", {
                de: { id: "runsDe", label: "Runs with the German interface", labelKey: `${LABEL_PREFIX}.efsRunsDe`, value: countValue(), compute: (runs) => ({ amount: countOf(runs, isGerman) }) },
                en: { id: "runsEn", label: "Runs with the English interface", labelKey: `${LABEL_PREFIX}.efsRunsEn`, value: countValue(), compute: (runs) => ({ amount: countOf(runs, (summary) => runInterfaceLanguage(summary) === "en") }) },
                other: otherInterfaceLanguageRow({ id: "runsOther", label: "Runs with another interface language", labelKey: `${LABEL_PREFIX}.efsRunsOther` }, (runs) => runs.counted)
            })
        ]
    }
}
