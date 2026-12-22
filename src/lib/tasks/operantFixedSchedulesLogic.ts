// Operant learning: fixed-ratio and fixed-interval schedules
// (operant_fixed_schedules, v0.18.6), shown to students as "Points for
// Actions": the assignment, the contingency engine, the records, the
// press-time codec, the per-person summary, the helpers of the class view
// and of the result page, and the simulation reconciler. Shared by the
// runner (operant_fixed_schedules.tsx), the presenter, the rehearsal and the
// unit tests; no React.
//
// The engine decides on the event's own time stamp (ms since the round's
// active start, the same monotonic clock as performance.now()), never on
// frames or timers. A round's window is 0 <= t < 75,000 ms; a press outside
// it is rejected and counted. Fixed ratio (FR 8): the count is 0 at the
// start of every round, every accepted press adds 1, the 8th gives exactly
// one point and the count returns to 0 (that press does not start a new
// count); a partial count lapses at the end of the round. Fixed interval
// (FI 6 s): the first earliest point time is 6,000 ms into the round; the
// first accepted press at or after it gives exactly one point, and the next
// earliest point time is 6,000 ms after that actual point. Earlier presses
// give nothing and do not reset the clock; an available point stays
// available until the next press (no accumulation, no expiry, no point
// without a press); nothing open is paid at the end. The practice gives a
// point for every press (FR 1).
//
// Per person: the press rate per rule = accepted presses of the rule's two
// complete rounds / 150 s, in presses per minute; the contrast FR − FI only
// with all four rounds complete. Points per minute and points per accepted
// press per rule (undefined at 0 presses); the time from a point to the
// next press (right-censored when the round ends first, never filled with
// the remaining time; a median only from 3 complete intervals per rule).
// The cumulative curves, the 15-s segments, the rates and the points all
// come from the same logged presses: the summary replays them through the
// engine. A complete round with 0 presses is a valid result. Nobody is
// excluded for a low rate, few points or an unexpected difference; only
// incomplete runs (a round technically interrupted, an end chosen by the
// student) and repeats carry qualityExclude.

import type { TaskRunContext } from "./runContext"
import { OP_CIRCLE_SCHEDULES, OP_CODEC, OP_MATERIAL_VERSION, OP_RULES, OP_SCHEDULE_ORDERS, OP_STRUCTURE, OP_THRESHOLDS, OP_TIMING } from "./taskMetadata"
import { medianOrNull } from "./taskMath"

export type OpSchedule = "FR" | "FI"
// the practice machine: FR 1
export type OpRule = OpSchedule | "P"
export type OpScheduleOrder = (typeof OP_SCHEDULE_ORDERS)[number]
export type OpMachine = "circle" | "square"
export type OpInputMode = "keyboard" | "pointer"
// a round: c complete, h the page was hidden (or left), b another window was
// in front, s the device or the browser paused (no timer tick for 1.5 s, a
// frozen page), v the view changed (window width, zoom, pinch zoom,
// orientation), a ended early by the student in this round, n not run
export type OpRoundStatus = "c" | "h" | "b" | "s" | "v" | "a" | "n"
export type OpInterruptStatus = "h" | "b" | "s" | "v"
// where a run was ended with "End early"
export type OpRunPhase = "choose" | "practice" | "mainIntro" | "countdown" | "round" | "pause"

const ROUND_STATUSES: readonly OpRoundStatus[] = ["c", "h", "b", "s", "v", "a", "n"]
export const OP_INTERRUPT_STATUSES: readonly OpInterruptStatus[] = ["h", "b", "s", "v"]

export function isOpInterruptStatus(value: unknown): value is OpInterruptStatus {
    return value === "h" || value === "b" || value === "s" || value === "v"
}

// --- the assignment -----------------------------------------------------------------

export interface OpAssignment {
    scheduleOrder: OpScheduleOrder
    circleSchedule: OpSchedule
}

export function isOpScheduleOrder(value: unknown): value is OpScheduleOrder {
    return typeof value === "string" && (OP_SCHEDULE_ORDERS as readonly string[]).includes(value)
}

export function isOpSchedule(value: unknown): value is OpSchedule {
    return typeof value === "string" && (OP_CIRCLE_SCHEDULES as readonly string[]).includes(value)
}

function pick<T>(items: readonly T[], random: () => number): T {
    return items[Math.min(items.length - 1, Math.floor(random() * items.length))]
}

// the server's levels where they are valid; a runner without an assignment
// (a page from before it) draws them itself
export function opAssignmentFrom(assignment: Record<string, unknown> | null | undefined, random: () => number = Math.random): OpAssignment {
    return {
        scheduleOrder: isOpScheduleOrder(assignment?.scheduleOrder) ? assignment.scheduleOrder : pick(OP_SCHEDULE_ORDERS, random),
        circleSchedule: isOpSchedule(assignment?.circleSchedule) ? assignment.circleSchedule : pick(OP_CIRCLE_SCHEDULES, random)
    }
}

export interface OpRoundPlan {
    // 1 to 4
    round: number
    rule: OpSchedule
    // the circle keeps its rule; the square has the other one
    machine: OpMachine
}

export function opRoundPlan(assignment: OpAssignment): OpRoundPlan[] {
    return assignment.scheduleOrder.split("-").map((rule, index) => ({
        round: index + 1,
        rule: rule as OpSchedule,
        machine: rule === assignment.circleSchedule ? "circle" : "square"
    }))
}

// --- the contingency engine -----------------------------------------------------------

export interface OpScheduleState {
    rule: OpRule
    // the end of the window (exclusive)
    limitMs: number
    // FR: accepted presses since the last point
    count: number
    // FI: the earliest time of the next point
    nextEligibleMs: number
    presses: number
    points: number
}

export type OpPressOutcome =
    | { accepted: true; point: boolean }
    | { accepted: false; reason: "early" | "late" }

export function opBlockLength(rule: OpRule): number {
    return rule === "P" ? OP_TIMING.PRACTICE_MS : OP_TIMING.BLOCK_MS
}

export function createOpScheduleState(rule: OpRule, limitMs: number = opBlockLength(rule)): OpScheduleState {
    return { rule, limitMs, count: 0, nextEligibleMs: OP_RULES.FI_MS, presses: 0, points: 0 }
}

// one press at tMs (ms since the active start of the round): accepted or
// rejected, and whether it earns a point; the state changes in place
export function applyOpPress(state: OpScheduleState, tMs: number): OpPressOutcome {
    if (!(tMs >= 0)) return { accepted: false, reason: "early" }
    if (tMs >= state.limitMs) return { accepted: false, reason: "late" }
    state.presses += 1
    if (state.rule === "FI") {
        if (tMs >= state.nextEligibleMs) {
            state.points += 1
            state.nextEligibleMs = tMs + OP_RULES.FI_MS
            return { accepted: true, point: true }
        }
        return { accepted: true, point: false }
    }
    const ratio = state.rule === "P" ? OP_RULES.PRACTICE_RATIO : OP_RULES.FR_RATIO
    state.count += 1
    if (state.count >= ratio) {
        state.count = 0
        state.points += 1
        return { accepted: true, point: true }
    }
    return { accepted: true, point: false }
}

// the presses of a round replayed in their order: the points and which
// presses earned them (indices into the accepted presses)
export function scoreOpPresses(rule: OpRule, times: readonly number[], limitMs: number = opBlockLength(rule)): { accepted: number[]; points: number; pointIndices: number[] } {
    const state = createOpScheduleState(rule, limitMs)
    const accepted: number[] = []
    const pointIndices: number[] = []
    for (const time of times) {
        const outcome = applyOpPress(state, time)
        if (!outcome.accepted) continue
        accepted.push(time)
        if (outcome.point) pointIndices.push(accepted.length - 1)
    }
    return { accepted, points: state.points, pointIndices }
}

// a tab or app switch blurs the window first, then hides the page: a hidden
// page soon after an interruption by "blur" makes its cause "hidden"
export function opCauseAfterHidden(status: OpInterruptStatus, msSinceInterruption: number): OpInterruptStatus {
    return status === "b" && msSinceInterruption >= 0 && msSinceInterruption <= OP_TIMING.BLUR_TO_HIDDEN_MS ? "h" : status
}

// --- the press-time codec --------------------------------------------------------------

// The accepted press times of a round in centiseconds since the round's
// active start, as differences to the previous press (the first to 0), in
// base 62 (0-9, A-Z, a-z): one character for a difference under 62 cs (620
// ms), "_" and two characters up to 3,843 cs, "~" and three characters
// beyond. The rounding is applied to the times, not to the differences, so
// no error builds up (at most 5 ms per press). The tokens fill three keys of
// at most 400 characters, split between tokens; presses that do not fit
// are not stored (the round's status then carries "*"), the counts and
// rates still use every press.
export const OP_CODE_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
const ESC_TWO = "_"
const ESC_THREE = "~"
const BASE = OP_CODE_ALPHABET.length

function base62(value: number, width: number): string {
    let rest = value
    let text = ""
    for (let index = 0; index < width; index++) {
        text = OP_CODE_ALPHABET[rest % BASE] + text
        rest = Math.floor(rest / BASE)
    }
    return text
}

function toCentiseconds(ms: number): number {
    return Math.max(0, Math.round(ms / 10))
}

export function encodeOpTimeTokens(timesMs: readonly number[]): string[] {
    const sorted = timesMs.filter((time) => Number.isFinite(time)).map(toCentiseconds).sort((a, b) => a - b)
    let previous = 0
    return sorted.map((centiseconds) => {
        const delta = Math.max(0, centiseconds - previous)
        previous = centiseconds
        if (delta < BASE) return OP_CODE_ALPHABET[delta]
        if (delta < BASE * BASE) return ESC_TWO + base62(delta, 2)
        return ESC_THREE + base62(Math.min(delta, BASE * BASE * BASE - 1), 3)
    })
}

export function encodeOpRoundTimes(timesMs: readonly number[], chunkCount: number = OP_CODEC.CHUNKS_PER_ROUND, chunkChars: number = OP_CODEC.CHUNK_CHARS): { chunks: string[]; stored: number; capped: boolean } {
    const tokens = encodeOpTimeTokens(timesMs)
    const chunks: string[] = []
    let index = 0
    for (let chunk = 0; chunk < chunkCount; chunk++) {
        let text = ""
        while (index < tokens.length && text.length + tokens[index].length <= chunkChars) {
            text += tokens[index]
            index += 1
        }
        chunks.push(text)
    }
    return { chunks, stored: index, capped: index < tokens.length }
}

function digitOf(character: string): number {
    return OP_CODE_ALPHABET.indexOf(character)
}

// the keys of a round back into press times (ms); an unreadable rest is left out
export function decodeOpRoundTimes(parts: readonly unknown[]): number[] {
    const text = parts.map((part) => (typeof part === "string" ? part : "")).join("")
    const times: number[] = []
    let centiseconds = 0
    let index = 0
    while (index < text.length) {
        const character = text[index]
        let width = 0
        if (character === ESC_TWO) width = 2
        else if (character === ESC_THREE) width = 3
        let delta = 0
        if (width === 0) {
            delta = digitOf(character)
            if (delta < 0) break
            index += 1
        } else {
            const digits = text.slice(index + 1, index + 1 + width)
            if (digits.length !== width) break
            let value = 0
            let valid = true
            for (const digit of digits) {
                const number = digitOf(digit)
                if (number < 0) {
                    valid = false
                    break
                }
                value = value * BASE + number
            }
            if (!valid) break
            delta = value
            index += 1 + width
        }
        centiseconds += delta
        times.push(centiseconds * 10)
    }
    return times
}

// --- records ---------------------------------------------------------------------------

export interface OpDiscards {
    // a held space bar: auto-repeats and keydowns while the key is still down
    keyRepeat: number
    // a pointer pressed while another one was down (a second finger)
    extraPointer: number
    // presses during the countdown or at or after the end of the active time
    outside: number
    // the other input: the space bar in mouse/touch mode, a pointer in keyboard mode
    otherMode: number
}

export interface OpPracticeRecord {
    kind: "practice"
    isPractice: true
    presses: number
    points: number
    // the 20 s ran to the end (an interrupted practice is offered again)
    complete: boolean
    inputMode: OpInputMode
}

export interface OpRoundRecord {
    kind: "round"
    // 1 to 4
    round: number
    rule: OpSchedule
    machine: OpMachine
    status: OpRoundStatus
    // the active time's start and end in ms after "Start the main rounds"; null for a round not run
    startMs: number | null
    endMs: number | null
    // the accepted presses in ms since the round's active start (event
    // clock), in the order they came; a voided round keeps those before the
    // interruption
    presses: number[]
    // the presses that earned a point by the live decision (the summary
    // replays the presses and comes to the same)
    pointPresses: number[]
    discards: OpDiscards
}

export interface OpEndRecord {
    kind: "end"
    materialVersion: string
    uiLanguage: string | null
    scheduleOrder: OpScheduleOrder
    circleSchedule: OpSchedule
    inputMode: OpInputMode | null
    // changes of the input mode before the main rounds (back to the choice)
    inputChanges: number
    aborted: boolean
    abortPhase: OpRunPhase | null
    // a later start on this device in the session run (the repeat marker),
    // or a restart after a reload in this tab (reloadRestart)
    repeat: boolean
    reloadRestart: boolean
    // from "Start the main rounds" to the end of the run
    durationSec: number | null
}

export type OpRecord = OpPracticeRecord | OpRoundRecord | OpEndRecord

// the moment "End now" is confirmed: the round on screen (practice or main)
// if any, the screen, and the highest main round already recorded (0: none)
export interface OpEndMoment {
    live: { stage: "practice" | "main"; round: number; state: "countdown" | "active" | "closing" | "done" } | null
    screen: string
    roundsDone: number
}

export interface OpEndOutcome {
    // how the round on screen is recorded: "ended" (a main round "a", the
    // practice incomplete), "complete" (its active time was over), or not at all
    liveRecord: "ended" | "complete" | null
    aborted: boolean
    abortPhase: OpRunPhase | null
}

// what "End now" means (the runner's end control). Only an end inside a
// main round's active time is "round" (the methods row "during a round");
// anywhere in the practice stage it is "practice", before the main rounds.
// Once the last main round is over (in its closing grace or on the screen
// after it) the run is finished as with the final button, not ended early:
// a run with four complete rounds stays complete
export function opEndOutcome(moment: OpEndMoment): OpEndOutcome {
    const live = moment.live && moment.live.state !== "done" ? moment.live : null
    if (live?.state === "active") return { liveRecord: "ended", aborted: true, abortPhase: live.stage === "practice" ? "practice" : "round" }
    if (live?.state === "closing") {
        if (live.stage === "main" && live.round >= OP_STRUCTURE.ROUNDS) return { liveRecord: "complete", aborted: false, abortPhase: null }
        return { liveRecord: "complete", aborted: true, abortPhase: live.stage === "practice" ? "practice" : "pause" }
    }
    if (live?.state === "countdown") return { liveRecord: null, aborted: true, abortPhase: live.stage === "practice" ? "practice" : "countdown" }
    if (moment.roundsDone >= OP_STRUCTURE.ROUNDS) return { liveRecord: null, aborted: false, abortPhase: null }
    const abortPhase: OpRunPhase = moment.screen === "CHOOSE" ? "choose" : moment.screen === "PRACTICE_INTRO" ? "practice" : moment.screen === "MAIN_INTRO" ? "mainIntro" : "pause"
    return { liveRecord: null, aborted: true, abortPhase }
}

// --- "End early" (the runner's EndTaskControl, Lane C2) ---------------------------------
// The runner's screens by name (operant_fixed_schedules.tsx `Phase`). A round
// (the practice or a main round) is on while its countdown, its active time
// or its closing grace is on screen.
const OP_ROUND_SCREENS: ReadonlySet<string> = new Set(["COUNTDOWN", "ACTIVE", "CLOSING"])

export function opRoundOnScreen(screen: string | null): boolean {
    return screen !== null && OP_ROUND_SCREENS.has(screen)
}

// The control's variant: "inline" while a round is on (decision 3: the
// confirmation opens at once, the round keeps running, the page never
// scrolls), "dialog" on the untimed screens (it opens at once there too, is
// scrolled into view when it is not, and "Continue" gives the focus back to
// "End early"). Both render the same in-flow block.
export function opEndVariant(screen: string): "inline" | "dialog" {
    return opRoundOnScreen(screen) ? "inline" : "dialog"
}

// A new screen closes an open confirmation (as "Continue"): its question
// belonged to the screen it was opened on. Only the countdown turning into
// its round keeps it open (the same round goes on).
export function opEndClosesOnScreenChange(previous: string, next: string): boolean {
    return !(previous === "COUNTDOWN" && next === "ACTIVE")
}

// "Continue" in keyboard mode while a round is on puts the focus on the
// stage, so the next Space presses the machine and never lands on "End
// early" (which would open the confirmation again); otherwise the control's
// own rule holds (the page in a round, "End early" on a screen).
export function opEndContinueFocusesStage(inputMode: OpInputMode | null, screen: string): boolean {
    return inputMode === "keyboard" && opRoundOnScreen(screen)
}

export function emptyOpDiscards(): OpDiscards {
    return { keyRepeat: 0, extraPointer: 0, outside: 0, otherMode: 0 }
}

function isRoundRecord(record: OpRecord): record is OpRoundRecord {
    return record.kind === "round"
}

// --- one round -------------------------------------------------------------------------

export interface OpRoundScore {
    round: number
    rule: OpSchedule
    machine: OpMachine
    status: OpRoundStatus
    presses: number
    points: number
    // the accepted presses (ms) and the indices of those that earned a point
    times: number[]
    pointIndices: number[]
    // presses per 15-s segment (0-15 s, …, 60-75 s)
    segments: number[]
    // the times from a point to the next press, and the points without one
    prpComplete: number[]
    prpCensored: number
    startMs: number | null
    endMs: number | null
    discards: OpDiscards
}

export function opSegmentsOf(times: readonly number[]): number[] {
    const segments = Array.from({ length: OP_STRUCTURE.SEGMENTS }, () => 0)
    for (const time of times) {
        const index = Math.min(OP_STRUCTURE.SEGMENTS - 1, Math.max(0, Math.floor(time / OP_TIMING.SEGMENT_MS)))
        segments[index] += 1
    }
    return segments
}

// the post-point pauses of a round: a point followed by a press gives a
// complete interval; a point at the end of the round is open (censored)
export function opPostPointPauses(times: readonly number[], pointIndices: readonly number[]): { complete: number[]; censored: number } {
    const complete: number[] = []
    let censored = 0
    for (const index of pointIndices) {
        if (index + 1 < times.length) complete.push(Math.max(0, times[index + 1] - times[index]))
        else censored += 1
    }
    return { complete, censored }
}

export function scoreOpRound(record: OpRoundRecord): OpRoundScore {
    const status: OpRoundStatus = ROUND_STATUSES.includes(record.status) ? record.status : "n"
    const presses = status === "n" || !Array.isArray(record.presses) ? [] : record.presses.filter((time) => Number.isFinite(time))
    const replay = scoreOpPresses(record.rule, presses)
    const pauses = opPostPointPauses(replay.accepted, replay.pointIndices)
    return {
        round: record.round,
        rule: record.rule,
        machine: record.machine,
        status,
        presses: replay.accepted.length,
        points: replay.points,
        times: replay.accepted,
        pointIndices: replay.pointIndices,
        segments: opSegmentsOf(replay.accepted),
        prpComplete: pauses.complete,
        prpCensored: pauses.censored,
        startMs: typeof record.startMs === "number" && Number.isFinite(record.startMs) ? Math.round(record.startMs) : null,
        endMs: typeof record.endMs === "number" && Number.isFinite(record.endMs) ? Math.round(record.endMs) : null,
        discards: { ...emptyOpDiscards(), ...(record.discards ?? {}) }
    }
}

// --- the summary -------------------------------------------------------------------------

export interface OpSummary {
    materialVersion: string
    uiLanguage: string | null
    // the assignment (the CSV's assigned_* columns carry the same)
    scheduleOrder: OpScheduleOrder | null
    circleSchedule: OpSchedule | null
    inputMode: OpInputMode | null
    inputChanges: number
    // the presses of the last complete practice (not scored)
    practicePresses: number | null
    // all four rounds complete, not ended early
    complete: boolean
    // per round 1-4: the status code (OpRoundStatus), "*" when not every
    // press fitted into the stored times ("c|c|b*|c")
    blockStatus: string
    // per round: accepted presses and points ("" for a round not run)
    pressesByBlock: string
    pointsByBlock: string
    // per round the presses per 15-s segment ("12,15,10,8,9|…")
    segments: string
    // per round the active start and end in ms after the main start ("3012-78012|…")
    blockTimes: string
    // presses per minute over the rule's two complete rounds (null unless both are)
    rateFR: number | null
    rateFI: number | null
    // FR − FI, only with four complete rounds
    rateDiff: number | null
    pointsPerMinFR: number | null
    pointsPerMinFI: number | null
    // points per accepted press (null at 0 presses)
    pointsPerPressFR: number | null
    pointsPerPressFI: number | null
    // the median time from a point to the next press (ms; at least 3 complete intervals)
    prpMedianFR: number | null
    prpMedianFI: number | null
    // complete|censored intervals: FR, then FI ("12|3|9|4")
    prpCounts: string
    // over the main rounds: keyRepeat|extraPointer|outside|otherMode
    discards: string
    // per round the 1-based numbers of the presses that earned an FI point ("" for FR rounds)
    fiPts: string
    aborted: boolean
    abortPhase: OpRunPhase | null
    // at least one round technically interrupted (the result page's held line)
    studyInterrupted: boolean
    repeat: boolean
    reloadRestart: boolean
    durationSec: number | null
    // read by the server (qualityExclusion.ts): incomplete runs and repeats
    // stay out of every class figure and are counted apart
    qualityExclude: boolean
    // the platform's timeout and suspect rules must never remove a run
    suspectCount: number
    timeoutRate: number
    // the accepted press times per round (encodeOpRoundTimes)
    tB1a: string | null
    tB1b: string | null
    tB1c: string | null
    tB2a: string | null
    tB2b: string | null
    tB2c: string | null
    tB3a: string | null
    tB3b: string | null
    tB3c: string | null
    tB4a: string | null
    tB4b: string | null
    tB4c: string | null
}

function round(value: number | null, digits: number): number | null {
    return value === null || !Number.isFinite(value) ? null : Number(value.toFixed(digits))
}

// presses (or points) of two 75-s rounds per minute: n / 150 s × 60
const PER_MINUTE_TWO_ROUNDS = 60000 / (OP_STRUCTURE.ROUNDS_PER_RULE * OP_TIMING.BLOCK_MS)
// of one 75-s round
const PER_MINUTE_ONE_ROUND = 60000 / OP_TIMING.BLOCK_MS

function notRunRecord(plan: OpRoundPlan): OpRoundRecord {
    return { kind: "round", round: plan.round, rule: plan.rule, machine: plan.machine, status: "n", startMs: null, endMs: null, presses: [], pointPresses: [], discards: emptyOpDiscards() }
}

export function computeOperantFixedSchedulesSummary(records: readonly OpRecord[]): OpSummary {
    const end = records.find((record): record is OpEndRecord => record.kind === "end") ?? null
    const roundRecords = records.filter(isRoundRecord)
    const assignment: OpAssignment | null = end && isOpScheduleOrder(end.scheduleOrder) && isOpSchedule(end.circleSchedule)
        ? { scheduleOrder: end.scheduleOrder, circleSchedule: end.circleSchedule }
        : null
    const plan = assignment ? opRoundPlan(assignment) : null
    const byRound = Array.from({ length: OP_STRUCTURE.ROUNDS }, (_, index): OpRoundRecord | null => {
        const own = roundRecords.filter((record) => record.round === index + 1)
        if (own.length > 0) return own[own.length - 1]
        return plan ? notRunRecord(plan[index]) : null
    })
    const scores = byRound.map((record) => (record ? scoreOpRound(record) : null))
    const aborted = end?.aborted === true
    const repeat = end?.repeat === true
    const complete = !aborted && scores.every((score) => score !== null && score.status === "c")
    const ofRule = (rule: OpSchedule) => scores.filter((score): score is OpRoundScore => score !== null && score.rule === rule)
    const ruleComplete = (rule: OpSchedule) => {
        const own = ofRule(rule)
        return own.length === OP_STRUCTURE.ROUNDS_PER_RULE && own.every((score) => score.status === "c")
    }
    const sum = (rule: OpSchedule, read: (score: OpRoundScore) => number) => ofRule(rule).reduce((total, score) => total + read(score), 0)
    const rate = (rule: OpSchedule) => (ruleComplete(rule) ? round(sum(rule, (score) => score.presses) * PER_MINUTE_TWO_ROUNDS, 1) : null)
    const pointsPerMinute = (rule: OpSchedule) => (ruleComplete(rule) ? round(sum(rule, (score) => score.points) * PER_MINUTE_TWO_ROUNDS, 1) : null)
    const pointsPerPress = (rule: OpSchedule) => {
        if (!ruleComplete(rule)) return null
        const presses = sum(rule, (score) => score.presses)
        return presses > 0 ? round(sum(rule, (score) => score.points) / presses, 3) : null
    }
    const pauses = (rule: OpSchedule) => {
        if (!ruleComplete(rule)) return { complete: [] as number[], censored: 0 }
        return { complete: ofRule(rule).flatMap((score) => score.prpComplete), censored: sum(rule, (score) => score.prpCensored) }
    }
    const prpMedian = (rule: OpSchedule) => {
        const values = pauses(rule).complete
        return values.length >= OP_THRESHOLDS.PRP_MIN_COMPLETE ? round(medianOrNull(values), 0) : null
    }
    const frPauses = pauses("FR")
    const fiPauses = pauses("FI")
    const encoded = scores.map((score) => (score && score.status !== "n" ? encodeOpRoundTimes(score.times) : null))
    const run = (score: OpRoundScore | null) => score !== null && score.status !== "n"
    const discards = scores.reduce((total, score) => {
        if (!score) return total
        return {
            keyRepeat: total.keyRepeat + (score.discards.keyRepeat || 0),
            extraPointer: total.extraPointer + (score.discards.extraPointer || 0),
            outside: total.outside + (score.discards.outside || 0),
            otherMode: total.otherMode + (score.discards.otherMode || 0)
        }
    }, emptyOpDiscards())
    const practice = records.filter((record): record is OpPracticeRecord => record.kind === "practice" && record.complete === true)
    const lastPractice = practice.length > 0 ? practice[practice.length - 1] : null
    const rateFR = rate("FR")
    const rateFI = rate("FI")
    const chunk = (index: number, part: number): string | null => encoded[index]?.chunks[part] ?? null

    return {
        materialVersion: end?.materialVersion ?? OP_MATERIAL_VERSION,
        uiLanguage: end?.uiLanguage ?? null,
        scheduleOrder: assignment?.scheduleOrder ?? null,
        circleSchedule: assignment?.circleSchedule ?? null,
        inputMode: end?.inputMode === "keyboard" || end?.inputMode === "pointer" ? end.inputMode : null,
        inputChanges: typeof end?.inputChanges === "number" && Number.isFinite(end.inputChanges) ? end.inputChanges : 0,
        practicePresses: lastPractice ? lastPractice.presses : null,
        complete,
        blockStatus: scores.map((score, index) => (score ? `${score.status}${encoded[index]?.capped ? "*" : ""}` : "n")).join("|"),
        pressesByBlock: scores.map((score) => (run(score) ? String(score!.presses) : "")).join("|"),
        pointsByBlock: scores.map((score) => (run(score) ? String(score!.points) : "")).join("|"),
        segments: scores.map((score) => (run(score) ? score!.segments.join(",") : "")).join("|"),
        blockTimes: scores.map((score) => (run(score) && score!.startMs !== null && score!.endMs !== null ? `${score!.startMs}-${score!.endMs}` : "")).join("|"),
        rateFR,
        rateFI,
        rateDiff: complete && rateFR !== null && rateFI !== null ? round((sum("FR", (score) => score.presses) - sum("FI", (score) => score.presses)) * PER_MINUTE_TWO_ROUNDS, 1) : null,
        pointsPerMinFR: pointsPerMinute("FR"),
        pointsPerMinFI: pointsPerMinute("FI"),
        pointsPerPressFR: pointsPerPress("FR"),
        pointsPerPressFI: pointsPerPress("FI"),
        prpMedianFR: prpMedian("FR"),
        prpMedianFI: prpMedian("FI"),
        prpCounts: `${frPauses.complete.length}|${frPauses.censored}|${fiPauses.complete.length}|${fiPauses.censored}`,
        discards: `${discards.keyRepeat}|${discards.extraPointer}|${discards.outside}|${discards.otherMode}`,
        fiPts: scores.map((score) => (score && score.rule === "FI" && run(score) ? score.pointIndices.map((index) => index + 1).join(",") : "")).join("|"),
        aborted,
        abortPhase: aborted ? end?.abortPhase ?? null : null,
        studyInterrupted: scores.some((score) => score !== null && isOpInterruptStatus(score.status)),
        repeat,
        reloadRestart: end?.reloadRestart === true,
        durationSec: typeof end?.durationSec === "number" && Number.isFinite(end.durationSec) ? Math.round(end.durationSec) : null,
        qualityExclude: !complete || repeat,
        suspectCount: 0,
        timeoutRate: 0,
        tB1a: chunk(0, 0),
        tB1b: chunk(0, 1),
        tB1c: chunk(0, 2),
        tB2a: chunk(1, 0),
        tB2b: chunk(1, 1),
        tB2c: chunk(1, 2),
        tB3a: chunk(2, 0),
        tB3b: chunk(2, 1),
        tB3c: chunk(2, 2),
        tB4a: chunk(3, 0),
        tB4b: chunk(3, 1),
        tB4c: chunk(3, 2)
    }
}

// --- reading a summary (class view, result page) --------------------------------------------

const isFiniteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// "a|b|c|d" into whole counts (null where empty or unreadable)
export function opParsePipe(value: unknown, length: number = OP_STRUCTURE.ROUNDS): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const part = parts[index]
        const number = Number(part)
        return part !== undefined && part !== "" && Number.isInteger(number) && number >= 0 ? number : null
    })
}

export interface OpParsedStatus {
    status: OpRoundStatus | null
    capped: boolean
}

export function opParseStatuses(value: unknown): OpParsedStatus[] {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length: OP_STRUCTURE.ROUNDS }, (_, index) => {
        const part = parts[index] ?? ""
        const status = part.charAt(0) as OpRoundStatus
        return { status: ROUND_STATUSES.includes(status) ? status : null, capped: part.endsWith("*") }
    })
}

// the rounds' rules and machines of a summary (null without a valid assignment)
export function opPlanOf(summary: Record<string, unknown>): OpRoundPlan[] | null {
    if (!isOpScheduleOrder(summary.scheduleOrder) || !isOpSchedule(summary.circleSchedule)) return null
    return opRoundPlan({ scheduleOrder: summary.scheduleOrder, circleSchedule: summary.circleSchedule })
}

// a person of the class comparison: four complete rounds, not left out
export function opQualifies(summary: Record<string, unknown>): boolean {
    return summary.complete === true && summary.qualityExclude !== true && isFiniteNumber(summary.rateDiff) && isFiniteNumber(summary.rateFR) && isFiniteNumber(summary.rateFI)
}

// the press rate of every complete round (presses per minute), as the first
// and the second round of each rule
export function opExperienceRates(summary: Record<string, unknown>): Record<OpSchedule, [number | null, number | null]> {
    const result: Record<OpSchedule, [number | null, number | null]> = { FR: [null, null], FI: [null, null] }
    const plan = opPlanOf(summary)
    if (!plan) return result
    const presses = opParsePipe(summary.pressesByBlock)
    const statuses = opParseStatuses(summary.blockStatus)
    const seen: Record<OpSchedule, number> = { FR: 0, FI: 0 }
    plan.forEach((item, index) => {
        const slot = seen[item.rule]
        seen[item.rule] += 1
        const count = presses[index]
        if (slot < 2 && statuses[index].status === "c" && count !== null) result[item.rule][slot] = round(count * PER_MINUTE_ONE_ROUND, 1)
    })
    return result
}

// the five 15-s counts of every round (null for a round not run)
export function opSegmentsByRound(summary: Record<string, unknown>): Array<number[] | null> {
    const parts = typeof summary.segments === "string" ? summary.segments.split("|") : []
    return Array.from({ length: OP_STRUCTURE.ROUNDS }, (_, index) => {
        const part = parts[index]
        if (!part) return null
        const values = part.split(",").map(Number)
        return values.length === OP_STRUCTURE.SEGMENTS && values.every((value) => Number.isInteger(value) && value >= 0) ? values : null
    })
}

// per rule the mean presses per 15-s segment over its two complete rounds
// (null unless both are complete)
export function opSegmentMeans(summary: Record<string, unknown>): Record<OpSchedule, Array<number | null>> {
    const empty = () => Array.from({ length: OP_STRUCTURE.SEGMENTS }, () => null as number | null)
    const result: Record<OpSchedule, Array<number | null>> = { FR: empty(), FI: empty() }
    const plan = opPlanOf(summary)
    if (!plan) return result
    const segments = opSegmentsByRound(summary)
    const statuses = opParseStatuses(summary.blockStatus)
    for (const rule of ["FR", "FI"] as const) {
        const own = plan.map((item, index) => ({ item, index })).filter(({ item }) => item.rule === rule)
        if (own.length !== OP_STRUCTURE.ROUNDS_PER_RULE || own.some(({ index }) => statuses[index].status !== "c" || segments[index] === null)) continue
        result[rule] = Array.from({ length: OP_STRUCTURE.SEGMENTS }, (_, segment) => round(own.reduce((total, { index }) => total + (segments[index] as number[])[segment], 0) / own.length, 1))
    }
    return result
}

export interface OpPrpCounts {
    frComplete: number
    frCensored: number
    fiComplete: number
    fiCensored: number
}

export function opParsePrpCounts(value: unknown): OpPrpCounts {
    const [frComplete, frCensored, fiComplete, fiCensored] = opParsePipe(value, 4).map((number) => number ?? 0)
    return { frComplete, frCensored, fiComplete, fiCensored }
}

export function opParseDiscards(value: unknown): OpDiscards {
    const [keyRepeat, extraPointer, outside, otherMode] = opParsePipe(value, 4).map((number) => number ?? 0)
    return { keyRepeat, extraPointer, outside, otherMode }
}

// the stored press times of a round (1-4) in ms
export function opRoundTimes(summary: Record<string, unknown>, roundNumber: number): number[] {
    return decodeOpRoundTimes(["a", "b", "c"].map((part) => summary[`tB${roundNumber}${part}`]))
}

// the presses (0-based, of the stored times) that earned a point: FR every
// 8th, FI by the stored numbers
export function opPointIndicesOf(summary: Record<string, unknown>, roundNumber: number, rule: OpSchedule, storedCount: number): number[] {
    if (rule === "FR") {
        const indices: number[] = []
        for (let index = OP_RULES.FR_RATIO - 1; index < storedCount; index += OP_RULES.FR_RATIO) indices.push(index)
        return indices
    }
    const parts = typeof summary.fiPts === "string" ? summary.fiPts.split("|") : []
    const own = parts[roundNumber - 1] ?? ""
    return own.split(",").map(Number).filter((number) => Number.isInteger(number) && number >= 1 && number <= storedCount).map((number) => number - 1)
}

// the persons of the comparison who pressed more per minute under the fixed
// ratio, equally often or more under the fixed interval
export function opDirectionCounts(summaries: ReadonlyArray<Record<string, unknown>>): { fr: number; equal: number; fi: number; count: number } {
    let fr = 0
    let equal = 0
    let fi = 0
    for (const summary of summaries) {
        if (!opQualifies(summary)) continue
        const diff = summary.rateDiff as number
        if (diff > 0) fr++
        else if (diff < 0) fi++
        else equal++
    }
    return { fr, equal, fi, count: fr + equal + fi }
}

// the rounds of a summary with a status per cause (counts over the given runs)
export function opRoundsWithStatus(summaries: ReadonlyArray<Record<string, unknown>>, status: OpRoundStatus): number {
    return summaries.reduce((total, summary) => total + opParseStatuses(summary.blockStatus).filter((item) => item.status === status).length, 0)
}

// --- the run in the tab (a restart after a reload) ---------------------------------------------

// In a session, a flag in the tab's sessionStorage set at the first active
// millisecond of round 1, for the session, its run and the rehearsal lane
// (the scope of the repeat marker): a runner that mounts again in this tab
// after it (a reload) knows that its start is a restart. /try has no flag.
export const OP_RUN_STORAGE_PREFIX = "classperiment.op-run:"

export function opRunStorageKey(context: TaskRunContext | null | undefined): string | null {
    if (context?.kind !== "session" || !context.sessionCode) return null
    return `${OP_RUN_STORAGE_PREFIX}session:${context.sessionCode}:${context.runId ?? "-"}${context.testLane ? ":test" : ""}`
}

export type OpTabStore = Pick<Storage, "getItem" | "setItem">

export function opReadStarted(store: OpTabStore | null, key: string | null): boolean {
    if (!store || !key) return false
    try {
        return store.getItem(key) === "started"
    } catch {
        return false
    }
}

export function opWriteStarted(store: OpTabStore | null, key: string | null): void {
    if (!store || !key) return
    try {
        store.setItem(key, "started")
    } catch {
        // blocked: the repeat marker still flags a later start
    }
}

// a repeat: the session run's marker on the device, or a restart after a
// reload in a session; /try has no class and no flag
export function opIsRepeat(context: TaskRunContext | null | undefined, markerSet: boolean, reloadRestart: boolean): boolean {
    if (context?.kind !== "session") return false
    return markerSet || reloadRestart
}

// --- rehearsal -------------------------------------------------------------------------------

export interface OpSimulationProfile {
    inputMode: OpInputMode
    // the person's typical presses per second under each rule
    rateFR: number
    rateFI: number
    // the typical extra pause after a point (ms)
    pause: number
    // FI: 0 = an even rate, 1 = slow after a point and faster towards 6 s
    scallop: number
    // the second round of a rule: the rate times this
    secondFactor: number
}

function gaussian(random: () => number): number {
    return random() + random() + random() + random() - 2
}

// a plausible person: keyboard presses faster than taps, under the fixed
// ratio usually more presses than under the fixed interval, a pause after a
// point for some, a rising rate before the next FI point for a few, and now
// and then a person who mostly watches
export function drawOpSimulationProfile(random: () => number): OpSimulationProfile {
    const keyboard = random() < 0.5
    const watcher = random() < 0.05
    const base = watcher ? 0.12 + 0.25 * random() : keyboard ? 2.2 + 3.4 * random() : 1.6 + 2.6 * random()
    return {
        inputMode: keyboard ? "keyboard" : "pointer",
        rateFR: base * (0.9 + 0.4 * random()),
        rateFI: base * (0.5 + 0.55 * random()),
        pause: 250 + 900 * random(),
        scallop: random() < 0.35 ? 0.45 + 0.5 * random() : 0.2 * random(),
        secondFactor: 0.9 + 0.25 * random()
    }
}

// the presses of one round as a person with this profile makes them; the
// engine runs along, so the pauses follow the points
export function simulateOpPresses(random: () => number, rule: OpRule, profile: OpSimulationProfile, factor = 1, limitMs: number = opBlockLength(rule)): number[] {
    const state = createOpScheduleState(rule, limitMs)
    const presses: number[] = []
    const base = (rule === "FI" ? profile.rateFI : profile.rateFR) * factor
    let time = 350 + 900 * random()
    let lastPoint = 0
    let guard = 0
    while (guard++ < 5000) {
        const at = Math.round(time * 10) / 10
        const outcome = applyOpPress(state, at)
        if (!outcome.accepted) break
        presses.push(at)
        if (outcome.point) lastPoint = at
        let rate = base
        if (rule === "FI") {
            const since = (at - lastPoint) / OP_RULES.FI_MS
            rate *= (1 - profile.scallop) + profile.scallop * Math.min(1, since) ** 2
        }
        let interval = (1000 / Math.max(0.08, rate)) * Math.exp(0.35 * gaussian(random))
        if (outcome.point && rule !== "P") interval += profile.pause * Math.exp(0.4 * gaussian(random))
        time = at + Math.max(70, interval)
    }
    return presses
}

// a whole simulated run as the runner records it (practice, four rounds,
// the end); interruptRound: one round voided by another window in front
export function simulateOpRecords(random: () => number, profile: OpSimulationProfile, options: { assignment: OpAssignment; uiLanguage?: string; interruptRound?: number | null }): OpRecord[] {
    const records: OpRecord[] = []
    const practice = simulateOpPresses(random, "P", profile)
    records.push({ kind: "practice", isPractice: true, presses: practice.length, points: practice.length, complete: true, inputMode: profile.inputMode })
    const seen: Record<OpSchedule, number> = { FR: 0, FI: 0 }
    let clock = OP_TIMING.COUNTDOWN_MS
    for (const item of opRoundPlan(options.assignment)) {
        const factor = seen[item.rule] === 0 ? 1 : profile.secondFactor
        seen[item.rule] += 1
        const interrupted = options.interruptRound === item.round
        const activeMs = interrupted ? 8000 + Math.round(50000 * random()) : OP_TIMING.BLOCK_MS
        const all = simulateOpPresses(random, item.rule, profile, factor)
        const presses = all.filter((time) => time < activeMs)
        const replay = scoreOpPresses(item.rule, presses)
        records.push({
            kind: "round",
            round: item.round,
            rule: item.rule,
            machine: item.machine,
            status: interrupted ? "b" : "c",
            startMs: clock,
            endMs: clock + activeMs,
            presses,
            pointPresses: replay.pointIndices,
            discards: { keyRepeat: profile.inputMode === "keyboard" && random() < 0.3 ? Math.round(10 * random()) : 0, extraPointer: profile.inputMode === "pointer" && random() < 0.2 ? 1 : 0, outside: random() < 0.4 ? 1 + Math.round(2 * random()) : 0, otherMode: 0 }
        })
        // the next countdown after a pause of a few seconds
        clock += activeMs + 3000 + Math.round(4000 * random()) + OP_TIMING.COUNTDOWN_MS
    }
    const uiLanguage = options.uiLanguage ?? "en"
    records.push({
        kind: "end",
        materialVersion: OP_MATERIAL_VERSION,
        uiLanguage,
        scheduleOrder: options.assignment.scheduleOrder,
        circleSchedule: options.assignment.circleSchedule,
        inputMode: profile.inputMode,
        inputChanges: random() < 0.05 ? 1 : 0,
        aborted: false,
        abortPhase: null,
        repeat: false,
        reloadRestart: false,
        durationSec: Math.round(clock / 1000)
    })
    return records
}

// "Simulate class": every synthetic student is a fresh complete run of the
// order and the circle rule the session assigned (applyAssignmentToSummary
// has set them in the summary), scored by the task's own summary, so the
// rates, the points, the segments and the stored press times agree; about
// one in 25 has a round voided by another window in front. The seed's
// interface language is kept.
export function reconcileSimulatedOperantSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const uiLanguage = typeof seed.uiLanguage === "string" ? seed.uiLanguage : "en"
    const assignment = opAssignmentFrom({ scheduleOrder: variant.scheduleOrder, circleSchedule: variant.circleSchedule }, random)
    const interruptRound = random() < 0.04 ? 1 + Math.floor(random() * OP_STRUCTURE.ROUNDS) : null
    const records = simulateOpRecords(random, drawOpSimulationProfile(random), { assignment, uiLanguage, interruptRound })
    return { ...computeOperantFixedSchedulesSummary(records) }
}
