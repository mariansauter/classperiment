// The instructor presenter of Operant learning: fixed-ratio and
// fixed-interval schedules (operant_fixed_schedules, v0.18.6). One set of
// persons everywhere: the runs with four complete rounds (the first run of
// the device). The headline is the equally weighted mean of the personal
// differences FR − FI in presses per minute with its t-interval; the main
// figure "Press rate per rule" shows the two class means of the personal
// rates (presses of the rule's two rounds / 150 s) with a faint line per
// person and the paired panel of the same difference; the dashboard adds
// the personal differences as dots with a 0 line. A complete round with 0
// presses stays in every mean. Two further figures over the same persons:
// "First and second experience with each rule" (the rate of each 75-s
// round, the class form of the student's toggle) and "Presses per 15-s
// segment" (per rule the mean count of the five fixed segments over its
// two rounds: the class view of the time course, no smoothing, no expected
// curve; the projector shows it under the main figure). A cross table of
// the rule order by the rule of the circle (the four allocation forms), a
// neutral direction sentence from two persons, cards with the game points
// per minute, the game points per press and the median time from a point
// to the next press, the counts line with its reasons and a methods block on
// the dashboard (counts by cause, input mode and interface language, a
// warning when keyboard and pointer runs are mixed). One person is a single
// observation; under ten the drafted small-group line; nobody with four
// complete rounds: the specification's empty text. Not ranked.
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue } from "./presenterKit"
import { otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"
import { opDirectionCounts, opExperienceRates, opParseDiscards, opParsePrpCounts, opParseStatuses, opQualifies, opRoundsWithStatus, opSegmentMeans, type OpSchedule } from "./operantFixedSchedulesLogic"
import { OP_STRUCTURE, OP_THRESHOLDS } from "./taskMetadata"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"
const RATE_UNIT_KEY = `${PRESENTER_PREFIX}.units.opPressesPerMinute`

// presses per minute (one decimal); a difference carries its sign
const rateValue = (options?: { signed?: boolean; axisLabelKey?: string }) => numberValue({
    decimals: 1,
    unitLabel: "presses/min",
    unitLabelKey: RATE_UNIT_KEY,
    ...(options?.signed ? { signed: true } : {}),
    ...(options?.axisLabelKey ? { axisLabelKey: options.axisLabelKey } : {})
})

// every run of the session: those in the class results and those the quality rule left out
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run but the repeats (counted on their own line)
const firstRuns = (runs: PresenterRuns) => allRuns(runs).filter((summary) => summary.repeat !== true)
const countWhere = (rows: ReadonlyArray<Record<string, unknown>>, test: (summary: Record<string, unknown>) => boolean) => rows.filter(test).length
const median = (values: number[]): number | null => (values.length > 0 ? computeMedianOf(values) : null)

// the class totals of discarded presses over the first runs
const discardSum = (runs: PresenterRuns, key: "keyRepeat" | "extraPointer" | "outside" | "otherMode") => firstRuns(runs).reduce((total, summary) => total + opParseDiscards(summary.discards)[key], 0)
// the complete and censored post-point intervals of the persons in the comparison
const prpSum = (runs: PresenterRuns, key: "frComplete" | "frCensored" | "fiComplete" | "fiCensored") => runs.counted.filter(opQualifies).reduce((total, summary) => total + opParsePrpCounts(summary.prpCounts)[key], 0)
// a run ended early inside a main round's active time (an end anywhere in
// the practice stage, a countdown or a pause counts as between or before the rounds)
const endedIn = (summary: Record<string, unknown>) => summary.aborted === true && summary.abortPhase === "round"

// the direction sentence (from two persons; a description, never a test)
export function operantFixedSchedulesAnnotations(summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const direction = opDirectionCounts(summaries)
    if (direction.count < 2) return []
    return [{
        id: "direction",
        key: `${PRESENTER_PREFIX}.annotations.operant_fixed_schedules_direction`,
        params: { fr: direction.fr, equal: direction.equal, fi: direction.fi, count: direction.count },
        tone: "note"
    }]
}

// the rate of the first or second round of a rule (presses per minute)
const experienceField = (id: string, rule: OpSchedule, slot: 0 | 1, label: string, labelKey: string) =>
    field(id, id, label, rateValue(), labelKey, { getValue: (summary) => (opQualifies(summary) ? opExperienceRates(summary)[rule][slot] : null) })

// a 15-s segment of a rule: the mean count over its two rounds
const segmentField = (rule: OpSchedule, segment: number) =>
    field(`${rule.toLowerCase()}s${segment + 1}`, `${rule}s${segment + 1}`, String(segment + 1), numberValue({ decimals: 1 }), undefined, {
        getValue: (summary) => (opQualifies(summary) ? opSegmentMeans(summary)[rule][segment] : null)
    })

const SEGMENT_INDICES = Array.from({ length: OP_STRUCTURE.SEGMENTS }, (_, index) => index)

// a cross-table row: 1 in the column of the person's circle rule
const orderRow = (order: string) => (summary: Record<string, unknown>) => {
    if (!opQualifies(summary) || summary.scheduleOrder !== order) return [0, 0]
    return [summary.circleSchedule === "FR" ? 1 : 0, summary.circleSchedule === "FI" ? 1 : 0]
}

export const operantFixedSchedulesPresenter: PresenterTaskDefinition = {
    heroValue: rateValue({ signed: true }),
    qualifies: opQualifies,
    plot: {
        connection: "discrete",
        domain: "zero",
        value: rateValue({ axisLabelKey: "axes.opRate" }),
        series: [
            field("fr", "rateFR", "Fixed ratio (FR\u00a08)", rateValue(), `${LABEL_PREFIX}.opFR`),
            field("fi", "rateFI", "Fixed interval (FI 6\u00a0s)", rateValue(), `${LABEL_PREFIX}.opFI`)
        ],
        // every person's two rates as a faint line; the paired panel: FR − FI (the headline)
        individualPairs: true,
        paired: { value: rateValue({ signed: true }) },
        pairedDifference: "firstMinusSecond",
        title: { label: "Press rate per rule", labelKey: `${LABEL_PREFIX}.opMainTitle` }
    },
    cards: [
        field("pointsPerMinFR", "pointsPerMinFR", "Game points per minute: fixed ratio", numberValue({ decimals: 1 }), `${LABEL_PREFIX}.opPointsPerMinFR`),
        field("pointsPerMinFI", "pointsPerMinFI", "Game points per minute: fixed interval", numberValue({ decimals: 1 }), `${LABEL_PREFIX}.opPointsPerMinFI`),
        field("pointsPerPressFR", "pointsPerPressFR", "Game points per accepted press: fixed ratio (persons with presses)", numberValue({ decimals: 3 }), `${LABEL_PREFIX}.opPointsPerPressFR`),
        field("pointsPerPressFI", "pointsPerPressFI", "Game points per accepted press: fixed interval (persons with presses)", numberValue({ decimals: 3 }), `${LABEL_PREFIX}.opPointsPerPressFI`),
        field("prpMedianFR", "prpMedianFR", "Time from a point to the next press: fixed ratio (median per person, at least 3 complete intervals)", msValue({ decimals: 0 }), `${LABEL_PREFIX}.opPrpFR`),
        field("prpMedianFI", "prpMedianFI", "Time from a point to the next press: fixed interval (median per person, at least 3 complete intervals)", msValue({ decimals: 0 }), `${LABEL_PREFIX}.opPrpFI`)
    ],
    heroDots: { reference: 0, referenceLabel: "No difference", referenceLabelKey: `${LABEL_PREFIX}.opDotsReference`, label: "Personal differences FR − FI", labelKey: `${LABEL_PREFIX}.opDots` },
    emptyKey: `${PRESENTER_PREFIX}.emptyStates.operant_fixed_schedules`,
    allExcludedKey: `${PRESENTER_PREFIX}.emptyStates.operant_fixed_schedules`,
    // the class mean from two persons; two to nine the drafted small-group line
    singleObservationNote: true,
    smallGroupNote: true,
    smallGroupLimit: OP_THRESHOLDS.SMALL_GROUP_LIMIT,
    smallGroupKey: `${PRESENTER_PREFIX}.smallGroupNotes.operant_fixed_schedules`,
    annotate: ({ summaries }) => operantFixedSchedulesAnnotations(summaries),
    supplementary: [
        {
            id: "experience",
            title: "First and second experience with each rule",
            titleKey: `${LABEL_PREFIX}.opExperienceTitle`,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.operant_fixed_schedules_experience`,
            qualifies: opQualifies,
            plot: {
                connection: "discrete",
                domain: "zero",
                value: rateValue({ axisLabelKey: "axes.opRate" }),
                series: [
                    experienceField("fr1", "FR", 0, "FR\u00a08", `${LABEL_PREFIX}.opShortFR`),
                    experienceField("fi1", "FI", 0, "FI 6\u00a0s", `${LABEL_PREFIX}.opShortFI`),
                    experienceField("fr2", "FR", 1, "FR\u00a08", `${LABEL_PREFIX}.opShortFR`),
                    experienceField("fi2", "FI", 1, "FI 6\u00a0s", `${LABEL_PREFIX}.opShortFI`)
                ],
                groups: [
                    { id: "first", label: "First experience", labelKey: `${LABEL_PREFIX}.opFirstExperience`, seriesIds: ["fr1", "fi1"] },
                    { id: "second", label: "Second experience", labelKey: `${LABEL_PREFIX}.opSecondExperience`, seriesIds: ["fr2", "fi2"] }
                ],
                showCounts: true,
                individualLines: true
            }
        },
        {
            id: "segments",
            title: "Presses per 15-s segment of a round",
            titleKey: `${LABEL_PREFIX}.opSegmentsTitle`,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.operant_fixed_schedules_segments`,
            qualifies: opQualifies,
            plot: {
                connection: "ordered",
                domain: "zero",
                value: numberValue({ decimals: 1, axisLabelKey: "axes.opSegment" }),
                series: [...SEGMENT_INDICES.map((segment) => segmentField("FR", segment)), ...SEGMENT_INDICES.map((segment) => segmentField("FI", segment))],
                groups: [
                    { id: "FR", label: "Fixed ratio (FR\u00a08)", labelKey: `${LABEL_PREFIX}.opFR`, seriesIds: SEGMENT_INDICES.map((segment) => `frs${segment + 1}`) },
                    { id: "FI", label: "Fixed interval (FI 6\u00a0s)", labelKey: `${LABEL_PREFIX}.opFI`, seriesIds: SEGMENT_INDICES.map((segment) => `fis${segment + 1}`) }
                ]
                // no title under the categories: the companion keeps its
                // height on a 1280 x 720 projector; the legend names the segments
            },
            legendKey: `${PRESENTER_PREFIX}.supplementaryLegends.operant_fixed_schedules_segments`
        }
    ],
    // the time course under the main figure on the projector
    projectorCompanion: "segments",
    levelCounts: {
        title: "Persons per rule order and circle rule",
        titleKey: `${LABEL_PREFIX}.opCrossTitle`,
        descriptionKey: `${PRESENTER_PREFIX}.levelCountsDescriptions.operant_fixed_schedules`,
        columns: [
            { id: "FR", label: "circle = FR\u00a08", labelKey: `${LABEL_PREFIX}.opCircleFR` },
            { id: "FI", label: "circle = FI 6\u00a0s", labelKey: `${LABEL_PREFIX}.opCircleFI` }
        ],
        rows: [
            { id: "FR-FI-FI-FR", label: "FR–FI–FI–FR", labelKey: `${LABEL_PREFIX}.opOrderFrFirst`, getValues: orderRow("FR-FI-FI-FR") },
            { id: "FI-FR-FR-FI", label: "FI–FR–FR–FI", labelKey: `${LABEL_PREFIX}.opOrderFiFirst`, getValues: orderRow("FI-FR-FR-FI") }
        ],
        crossTable: {
            rowTitle: "Rule order",
            rowTitleKey: `${LABEL_PREFIX}.opRowTitle`,
            columnTitle: "Rule of the circle",
            columnTitleKey: `${LABEL_PREFIX}.opColumnTitle`,
            cellShareOfTotal: true
        }
    },
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the first participation counts
        { id: "repeat", label: "repeated on the same device", labelKey: `${LABEL_PREFIX}.opReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "aborted", label: "ended early", labelKey: `${LABEL_PREFIX}.opReasonAborted`, matches: (summary) => summary.aborted === true },
        { id: "interrupted", label: "a round technically interrupted", labelKey: `${LABEL_PREFIX}.opReasonInterrupted`, matches: (summary) => summary.studyInterrupted === true },
        { id: "incomplete", label: "fewer than four complete rounds", labelKey: `${LABEL_PREFIX}.opReasonIncomplete`, matches: (summary) => summary.complete !== true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.opMethodsTitle`,
        descriptionKey: `${PRESENTER_PREFIX}.methodsDescriptions.operant_fixed_schedules`,
        rows: [
            { id: "persons", label: "Persons in the comparison (four complete rounds)", labelKey: `${LABEL_PREFIX}.opPersons`, value: countValue(), compute: (runs) => ({ amount: countWhere(runs.counted, opQualifies) }) },
            { id: "keyboard", label: "… with the space bar", labelKey: `${LABEL_PREFIX}.opKeyboard`, value: countValue(), compute: (runs) => ({ amount: countWhere(runs.counted, (summary) => opQualifies(summary) && summary.inputMode === "keyboard") }) },
            { id: "pointer", label: "… with mouse or touch", labelKey: `${LABEL_PREFIX}.opPointer`, value: countValue(), compute: (runs) => ({ amount: countWhere(runs.counted, (summary) => opQualifies(summary) && summary.inputMode === "pointer") }) },
            { id: "uiDe", label: "Runs with the German interface", labelKey: `${LABEL_PREFIX}.opUiDe`, value: countValue(), compute: (runs) => ({ amount: countWhere(firstRuns(runs), (summary) => runInterfaceLanguage(summary) === "de") }) },
            { id: "uiEn", label: "Runs with the English interface", labelKey: `${LABEL_PREFIX}.opUiEn`, value: countValue(), compute: (runs) => ({ amount: countWhere(firstRuns(runs), (summary) => runInterfaceLanguage(summary) === "en") }) },
            otherInterfaceLanguageRow({ id: "uiOther", label: "Runs with another interface language", labelKey: `${LABEL_PREFIX}.opUiOther` }, firstRuns),
            { id: "interrupted", label: "Runs with a technically interrupted round (in no figure)", labelKey: `${LABEL_PREFIX}.opInterruptedRuns`, value: countValue(), compute: (runs) => ({ amount: countWhere(firstRuns(runs), (summary) => summary.studyInterrupted === true) }) },
            { id: "hidden", label: "… rounds: page in the background or left", labelKey: `${LABEL_PREFIX}.opRoundsHidden`, value: countValue(), compute: (runs) => ({ amount: opRoundsWithStatus(firstRuns(runs), "h") }) },
            { id: "blur", label: "… rounds: another window in front", labelKey: `${LABEL_PREFIX}.opRoundsBlur`, value: countValue(), compute: (runs) => ({ amount: opRoundsWithStatus(firstRuns(runs), "b") }) },
            { id: "stall", label: "… rounds: the device paused (no timer for 1.5\u00a0s)", labelKey: `${LABEL_PREFIX}.opRoundsStall`, value: countValue(), compute: (runs) => ({ amount: opRoundsWithStatus(firstRuns(runs), "s") }) },
            { id: "view", label: "… rounds: window size, zoom or orientation changed", labelKey: `${LABEL_PREFIX}.opRoundsView`, value: countValue(), compute: (runs) => ({ amount: opRoundsWithStatus(firstRuns(runs), "v") }) },
            { id: "endedInRound", label: "Runs ended early during a round", labelKey: `${LABEL_PREFIX}.opEndedInRound`, value: countValue(), compute: (runs) => ({ amount: countWhere(firstRuns(runs), endedIn) }) },
            { id: "endedOutside", label: "Runs ended early between the rounds or before them", labelKey: `${LABEL_PREFIX}.opEndedOutside`, value: countValue(), compute: (runs) => ({ amount: countWhere(firstRuns(runs), (summary) => summary.aborted === true && !endedIn(summary)) }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: `${LABEL_PREFIX}.opRepeats`, value: countValue(), compute: (runs) => ({ amount: countWhere(allRuns(runs), (summary) => summary.repeat === true) }) },
            { id: "reloads", label: "… of them restarts after a reload", labelKey: `${LABEL_PREFIX}.opReloads`, value: countValue(), compute: (runs) => ({ amount: countWhere(allRuns(runs), (summary) => summary.repeat === true && summary.reloadRestart === true) }) },
            { id: "zeroRounds", label: "Complete rounds without a press (valid, in the means)", labelKey: `${LABEL_PREFIX}.opZeroRounds`, value: countValue(), compute: (runs) => ({
                amount: runs.counted.filter(opQualifies).reduce((total, summary) => {
                    const statuses = opParseStatuses(summary.blockStatus)
                    const presses = typeof summary.pressesByBlock === "string" ? summary.pressesByBlock.split("|") : []
                    return total + statuses.filter((item, index) => item.status === "c" && presses[index] === "0").length
                }, 0)
            }) },
            { id: "keyRepeats", label: "Held space bar: repeats discarded", labelKey: `${LABEL_PREFIX}.opKeyRepeats`, value: countValue(), compute: (runs) => ({ amount: discardSum(runs, "keyRepeat") }) },
            { id: "extraPointers", label: "Extra fingers or pointers ignored", labelKey: `${LABEL_PREFIX}.opExtraPointers`, value: countValue(), compute: (runs) => ({ amount: discardSum(runs, "extraPointer") }) },
            { id: "outside", label: "Presses in the countdown or at or after 75\u00a0s (rejected)", labelKey: `${LABEL_PREFIX}.opOutside`, value: countValue(), compute: (runs) => ({ amount: discardSum(runs, "outside") }) },
            { id: "otherMode", label: "Presses of the other input (space bar in mouse/touch mode or a pointer in keyboard mode)", labelKey: `${LABEL_PREFIX}.opOtherMode`, value: countValue(), compute: (runs) => ({ amount: discardSum(runs, "otherMode") }) },
            { id: "capped", label: "Rounds with more presses than the stored times hold", labelKey: `${LABEL_PREFIX}.opCapped`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).reduce((total, summary) => total + opParseStatuses(summary.blockStatus).filter((item) => item.capped).length, 0) }) },
            { id: "inputChanges", label: "Changes of the input before the main rounds", labelKey: `${LABEL_PREFIX}.opInputChanges`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).reduce((total, summary) => total + (getNumericValue(summary, "inputChanges") ?? 0), 0) }) },
            { id: "prpFrComplete", label: "Time from a point to the next press, fixed ratio: complete intervals", labelKey: `${LABEL_PREFIX}.opPrpFrComplete`, value: countValue(), compute: (runs) => ({ amount: prpSum(runs, "frComplete") }) },
            { id: "prpFrCensored", label: "… open (the round ended first)", labelKey: `${LABEL_PREFIX}.opPrpFrCensored`, value: countValue(), compute: (runs) => ({ amount: prpSum(runs, "frCensored") }) },
            { id: "prpFiComplete", label: "Time from a point to the next press, fixed interval: complete intervals", labelKey: `${LABEL_PREFIX}.opPrpFiComplete`, value: countValue(), compute: (runs) => ({ amount: prpSum(runs, "fiComplete") }) },
            { id: "prpFiCensored", label: "… open (the round ended first)", labelKey: `${LABEL_PREFIX}.opPrpFiCensored`, value: countValue(), compute: (runs) => ({ amount: prpSum(runs, "fiCensored") }) },
            { id: "duration", label: "Duration of the complete runs from the main start, median (minutes)", labelKey: `${LABEL_PREFIX}.opDuration`, value: numberValue({ decimals: 1 }), compute: (runs) => {
                const minutes = firstRuns(runs).filter((summary) => summary.complete === true && isFiniteNumber(summary.durationSec)).map((summary) => (summary.durationSec as number) / 60)
                return { amount: median(minutes), count: minutes.length }
            } }
        ],
        warnings: [
            {
                id: "mixedInputModes",
                key: `${PRESENTER_PREFIX}.methodsWarnings.operant_fixed_schedules_mixedInputModes`,
                when: (runs) => runs.counted.some((summary) => opQualifies(summary) && summary.inputMode === "keyboard") && runs.counted.some((summary) => opQualifies(summary) && summary.inputMode === "pointer")
            }
        ]
    }
}
