// Four decks: learning from gains and losses (four_deck_learning,
// v0.18.11): the assignment of the types to the positions, the loss
// schedules prepared from one seed, the replay of a run's choices, the
// progress kept in the tab (resume after a reload), the records, the
// per-person summary with its encoded strings, the helpers of the class view
// and the simulation reconciler. Shared by the runner
// (four_deck_learning.tsx), the presenter, the rehearsal and the unit tests;
// no React, relative imports only.
//
// The schedules: for every type its own random stream (the seed XOR a
// constant of the type), ten cycles of ten own draws, in each cycle the
// type's number of loss positions drawn without replacement (5 of 10 for A
// and C, 1 of 10 for B and D). The n-th draw from a type takes the n-th entry
// of that type's schedule, however many decisions have passed: a choice
// moves only its own counter, and no schedule depends on the order of the
// choices, on success or on the last choice. Everything about a run follows
// from (seed, deckOrder, the sequence of chosen positions): the types, the
// losses, the score and every count are recomputed from these three, so a
// resumed run can never add a gain twice.
//
// Per person: the share of choices from the favourable types C and D per
// block of 20 (cdB1-cdB5 counts, pctB1-pctB5 = count x 5 percent); the
// learning value learnDelta = pctB5 - pctB1 in percentage points (complete
// runs only); the net choice score (C+D) - (A+B) over the 100 decisions;
// the counts per type nA-nD (= percent of the 100 choices) always beside
// them. Secondary description: the final score, gains, losses, the draws
// with an extra loss and the switches between consecutive choices. Choice
// times are descriptive only. Runs ended with "End task" and repeated runs
// carry qualityExclude: out of every class figure, counted apart. Nobody is
// excluded for a low score or a falling curve.

import type { TaskRunContext } from "./runContext"
import { FDL_PRACTICE_DRAWS, FDL_SCHEDULES, isFdlFavourable, isFdlType } from "./fourDeckLearningMaterials"
import { FDL_DECK_ORDERS, FDL_MATERIAL_VERSION, FDL_SCHEDULE_VERSION, FDL_STRUCTURE, FDL_TYPES, FOUR_DECK_LEARNING_TASK_VERSION, type FdlType } from "./taskMetadata"
import { medianOrNull } from "./taskMath"
import { drawSeed, isSeed, seededRandom } from "./taskSequence"

// --- the assignment -------------------------------------------------------------------------

export type FdlDeckOrder = (typeof FDL_DECK_ORDERS)[number]

export function isFdlDeckOrder(value: unknown): value is FdlDeckOrder {
    return typeof value === "string" && (FDL_DECK_ORDERS as readonly string[]).includes(value)
}

function pick<T>(items: readonly T[], random: () => number): T {
    return items[Math.min(items.length - 1, Math.floor(random() * items.length))]
}

// the server's level where it is valid; a runner without an assignment (a
// page from before it) draws one of the 24 orders itself
export function fdlDeckOrderFrom(assignment: Record<string, unknown> | null | undefined, random: () => number = Math.random): FdlDeckOrder {
    return isFdlDeckOrder(assignment?.deckOrder) ? assignment.deckOrder : pick(FDL_DECK_ORDERS, random)
}

// the type at a screen position (1-4, left to right)
export function fdlTypeAt(order: FdlDeckOrder, position: number): FdlType {
    return order.charAt(position - 1) as FdlType
}

// the screen position (1-4) of a type
export function fdlPositionOf(order: FdlDeckOrder, type: FdlType): number {
    return order.indexOf(type) + 1
}

// --- the schedules -------------------------------------------------------------------------

// each type its own stream, so the schedules are independent of each other
// and of the order of the choices
const TYPE_SALTS: Readonly<Record<FdlType, number>> = {
    A: 0x9e3779b1,
    B: 0x85ebca77,
    C: 0xc2b2ae3d,
    D: 0x27d4eb2f
}

// a type's 100 own draws: true = an extra loss at that draw (the n-th entry
// belongs to the n-th draw from this type); per cycle of ten exactly the
// type's number of losses, at positions drawn without replacement
export function buildFdlSchedule(seed: number, type: FdlType): boolean[] {
    const random = seededRandom((seed ^ TYPE_SALTS[type]) >>> 0)
    const { lossesPerCycle } = FDL_SCHEDULES[type]
    const schedule: boolean[] = []
    for (let cycle = 0; cycle < FDL_STRUCTURE.CYCLES; cycle++) {
        const slots = Array.from({ length: FDL_STRUCTURE.CYCLE }, (_, index) => index)
        const losses = new Set<number>()
        // a partial Fisher-Yates shuffle: the first picks are the loss positions
        for (let index = 0; index < lossesPerCycle; index++) {
            const swap = index + Math.min(slots.length - 1 - index, Math.floor(random() * (slots.length - index)))
            ;[slots[index], slots[swap]] = [slots[swap], slots[index]]
            losses.add(slots[index])
        }
        for (let slot = 0; slot < FDL_STRUCTURE.CYCLE; slot++) schedule.push(losses.has(slot))
    }
    return schedule
}

export function buildFdlSchedules(seed: number): Record<FdlType, boolean[]> {
    return {
        A: buildFdlSchedule(seed, "A"),
        B: buildFdlSchedule(seed, "B"),
        C: buildFdlSchedule(seed, "C"),
        D: buildFdlSchedule(seed, "D")
    }
}

// --- the replay of a run ------------------------------------------------------------------

export interface FdlDraw {
    // the decision (1-100)
    index: number
    // the chosen screen position (1-4)
    position: number
    type: FdlType
    // the draws from this type before this one (0-based place in its schedule)
    ownDraw: number
    gain: number
    // the extra loss of this draw (0 for none)
    loss: number
    // the score before and after the draw
    before: number
    after: number
}

const CHOICES_PATTERN = /^[1-4]*$/

export function isFdlChoices(value: unknown): value is string {
    return typeof value === "string" && value.length <= FDL_STRUCTURE.DECISIONS && CHOICES_PATTERN.test(value)
}

// every draw of a run from its seed, its order and the positions chosen
// ("1324…"); the same three always give the same draws
export function fdlReplay(seed: number, order: FdlDeckOrder, choices: string, schedules: Record<FdlType, boolean[]> = buildFdlSchedules(seed)): FdlDraw[] {
    const counters: Record<FdlType, number> = { A: 0, B: 0, C: 0, D: 0 }
    const draws: FdlDraw[] = []
    let score: number = FDL_STRUCTURE.START_POINTS
    for (let index = 0; index < choices.length && index < FDL_STRUCTURE.DECISIONS; index++) {
        const position = Number(choices.charAt(index))
        if (!Number.isInteger(position) || position < 1 || position > FDL_STRUCTURE.DECKS) break
        const type = fdlTypeAt(order, position)
        const ownDraw = counters[type]
        const schedule = FDL_SCHEDULES[type]
        const loss = schedules[type][ownDraw] === true ? schedule.loss : 0
        const before = score
        score = before + schedule.gain - loss
        counters[type] = ownDraw + 1
        draws.push({ index: index + 1, position, type, ownDraw, gain: schedule.gain, loss, before, after: score })
    }
    return draws
}

// the score after the choices so far (the start score without any)
export function fdlScoreAfter(seed: number, order: FdlDeckOrder, choices: string): number {
    const draws = fdlReplay(seed, order, choices)
    return draws.length > 0 ? draws[draws.length - 1].after : FDL_STRUCTURE.START_POINTS
}

// the two practice draws: a separate practice score from 0
export interface FdlPracticeDraw {
    index: number
    gain: number
    loss: number
    before: number
    after: number
}

export function fdlPracticeDraw(index: number): FdlPracticeDraw {
    let score = 0
    for (let draw = 0; draw < index - 1 && draw < FDL_PRACTICE_DRAWS.length; draw++) score += FDL_PRACTICE_DRAWS[draw].gain - FDL_PRACTICE_DRAWS[draw].loss
    const outcome = FDL_PRACTICE_DRAWS[Math.min(FDL_PRACTICE_DRAWS.length - 1, Math.max(0, index - 1))]
    return { index, gain: outcome.gain, loss: outcome.loss, before: score, after: score + outcome.gain - outcome.loss }
}

// --- the strings of the summary (CSV) ---------------------------------------------------------

// One character per decision, each block of 20 closed by "|" (a complete
// run: five blocks, 105 characters): `choices` the chosen screen position
// 1-4, `types` the type A-D behind it, `lossSeq` 1 = an extra loss at that
// draw, 0 = none. A run ended early stops after its last decision, its
// last (partial) block closed by "|" too, so no string with a decision ever
// reads as a number in a spreadsheet (a lossSeq's leading zeros stay).
export function fdlBlockString(characters: readonly string[]): string {
    let text = ""
    for (let start = 0; start < characters.length; start += FDL_STRUCTURE.BLOCK_DECISIONS) {
        text += `${characters.slice(start, start + FDL_STRUCTURE.BLOCK_DECISIONS).join("")}|`
    }
    return text
}

// a string of the summary back into its characters (the separators out);
// "" for anything unreadable
export function fdlDecodeString(value: unknown, alphabet: RegExp): string {
    if (typeof value !== "string") return ""
    const plain = value.split("|").join("")
    return plain.length <= FDL_STRUCTURE.DECISIONS && alphabet.test(plain) ? plain : ""
}

export const FDL_CHOICE_ALPHABET = /^[1-4]*$/
export const FDL_TYPE_ALPHABET = /^[ABCD]*$/
export const FDL_LOSS_ALPHABET = /^[01]*$/

// --- records -----------------------------------------------------------------------------

export type FdlInputMethod = "key" | "mouse" | "touch" | "pen" | "assistive"
// where a run was ended with "End task"
export type FdlRunPhase = "start" | "practice" | "transition" | "main"
export const FDL_RUN_PHASES: readonly FdlRunPhase[] = ["start", "practice", "transition", "main"]

export function isFdlRunPhase(value: unknown): value is FdlRunPhase {
    return typeof value === "string" && (FDL_RUN_PHASES as readonly string[]).includes(value)
}

// one draw (the device's own full record; the summary rebuilds the draws
// from the end record)
export interface FdlDecisionRecord {
    kind: "decision"
    isPractice: boolean
    // the decision (1-100), or the practice draw (1-2)
    index: number
    // the chosen position (1-4); 0 for the practice deck
    position: number
    type: FdlType | null
    gain: number
    loss: number
    // the (practice) score after the draw
    scoreAfter: number
    // from the opening of the choice to the choice (descriptive only)
    choiceMs: number | null
    method: FdlInputMethod | null
}

export interface FdlEndRecord {
    kind: "end"
    taskVersion: string
    materialVersion: string
    scheduleVersion: string
    uiLanguage: string | null
    seed: number
    deckOrder: FdlDeckOrder
    // the chosen positions of the main decisions, in order
    choices: string
    choiceMs: Array<number | null>
    // the two practice draws were made
    practiceDone: boolean
    aborted: boolean
    abortPhase: FdlRunPhase | null
    // a later start on this device in the same session run
    repeat: boolean
    // the run went on after a reload or a return to the page
    resumeCount: number
    // the 30-s pause line was shown (at most once per decision)
    pausePrompts: number
    // a hidden page or another window during the feedback (paused and shown again in full)
    feedbackPauses: number
    // a hidden page or another window during a choice (only counted)
    choiceInterruptions: number
    // from "Start 100 decisions" to the end of the run
    durationSec: number | null
}

export type FdlRecord = FdlDecisionRecord | FdlEndRecord

export function isFdlEnd(record: FdlRecord): record is FdlEndRecord {
    return record.kind === "end"
}

export function isFdlDecision(record: FdlRecord): record is FdlDecisionRecord {
    return record.kind === "decision"
}

// --- the summary --------------------------------------------------------------------------

export interface FdlSummary {
    materialVersion: string
    scheduleVersion: string
    uiLanguage: string | null
    // the types at positions 1-4 (the assignment; the CSV's assigned_deckOrder)
    deckOrder: string | null
    // rebuilds the schedules (generator scheduleVersion)
    seed: number | null
    practiceDone: boolean
    // registered main decisions (0-100)
    decisions: number
    // exactly 100 decisions, not ended
    complete: boolean
    aborted: boolean
    abortPhase: FdlRunPhase | null
    repeat: boolean
    resumeCount: number
    // the strings (fdlBlockString): positions, types, extra losses
    choices: string
    types: string
    lossSeq: string
    // choices per type (of the decisions made; of 100 = percent)
    nA: number
    nB: number
    nC: number
    nD: number
    // C+D choices per block of 20 (null for a block without any decision)
    cdB1: number | null
    cdB2: number | null
    cdB3: number | null
    cdB4: number | null
    cdB5: number | null
    // their share in percent (only for a block with all 20 decisions)
    pctB1: number | null
    pctB2: number | null
    pctB3: number | null
    pctB4: number | null
    pctB5: number | null
    // block 5 minus block 1 (percentage points), complete runs only
    learnDelta: number | null
    // (C+D) - (A+B) over the 100 decisions, complete runs only
    netScore: number | null
    // the score after the last decision (2,000 + gains - losses)
    finalPoints: number
    totalGain: number
    totalLoss: number
    // draws with an extra loss
    lossCount: number
    // changes of the position between consecutive decisions
    switches: number
    // descriptive only (ms from the opening of the choice)
    medianChoiceMs: number | null
    durationSec: number | null
    pausePrompts: number
    feedbackPauses: number
    choiceInterruptions: number
    // read by the server (qualityExclusion.ts): ended, repeated and
    // incomplete runs stay out of every class figure and are counted apart
    qualityExclude: boolean
    // the platform's timeout and suspect rules must never remove a run
    suspectCount: number
    timeoutRate: number
}

function nonNegativeInt(value: unknown): number {
    return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.round(value) : 0
}

export interface FdlScoreInput {
    seed: number | null
    deckOrder: FdlDeckOrder | null
    // the draws, either replayed from (seed, deckOrder, choices) or recorded
    draws: FdlDraw[]
    choiceMs: Array<number | null>
    uiLanguage: string | null
    practiceDone: boolean
    aborted: boolean
    abortPhase: FdlRunPhase | null
    repeat: boolean
    resumeCount: number
    pausePrompts: number
    feedbackPauses: number
    choiceInterruptions: number
    durationSec: number | null
}

export function scoreFdlRun(input: FdlScoreInput): FdlSummary {
    const draws = input.draws.slice(0, FDL_STRUCTURE.DECISIONS)
    const decisions = draws.length
    const aborted = input.aborted
    const complete = !aborted && decisions === FDL_STRUCTURE.DECISIONS
    const counts: Record<FdlType, number> = { A: 0, B: 0, C: 0, D: 0 }
    for (const draw of draws) counts[draw.type] += 1
    const cd: Array<number | null> = []
    const pct: Array<number | null> = []
    for (let block = 0; block < FDL_STRUCTURE.BLOCKS; block++) {
        const own = draws.slice(block * FDL_STRUCTURE.BLOCK_DECISIONS, (block + 1) * FDL_STRUCTURE.BLOCK_DECISIONS)
        const favourable = own.filter((draw) => isFdlFavourable(draw.type)).length
        cd.push(own.length > 0 ? favourable : null)
        pct.push(own.length === FDL_STRUCTURE.BLOCK_DECISIONS ? (favourable * 100) / FDL_STRUCTURE.BLOCK_DECISIONS : null)
    }
    const learnDelta = complete && pct[0] !== null && pct[4] !== null ? pct[4] - pct[0] : null
    const netScore = complete ? counts.C + counts.D - counts.A - counts.B : null
    let switches = 0
    for (let index = 1; index < draws.length; index++) {
        if (draws[index].position !== draws[index - 1].position) switches += 1
    }
    const times = input.choiceMs.slice(0, decisions).filter((value): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0)
    const median = medianOrNull(times)
    const repeat = input.repeat
    return {
        materialVersion: FDL_MATERIAL_VERSION,
        scheduleVersion: FDL_SCHEDULE_VERSION,
        uiLanguage: input.uiLanguage,
        deckOrder: input.deckOrder,
        seed: input.seed,
        practiceDone: input.practiceDone,
        decisions,
        complete,
        aborted,
        abortPhase: aborted ? input.abortPhase : null,
        repeat,
        resumeCount: nonNegativeInt(input.resumeCount),
        choices: fdlBlockString(draws.map((draw) => String(draw.position))),
        types: fdlBlockString(draws.map((draw) => draw.type)),
        lossSeq: fdlBlockString(draws.map((draw) => (draw.loss > 0 ? "1" : "0"))),
        nA: counts.A,
        nB: counts.B,
        nC: counts.C,
        nD: counts.D,
        cdB1: cd[0],
        cdB2: cd[1],
        cdB3: cd[2],
        cdB4: cd[3],
        cdB5: cd[4],
        pctB1: pct[0],
        pctB2: pct[1],
        pctB3: pct[2],
        pctB4: pct[3],
        pctB5: pct[4],
        learnDelta,
        netScore,
        finalPoints: draws.length > 0 ? draws[draws.length - 1].after : FDL_STRUCTURE.START_POINTS,
        totalGain: draws.reduce((sum, draw) => sum + draw.gain, 0),
        totalLoss: draws.reduce((sum, draw) => sum + draw.loss, 0),
        lossCount: draws.filter((draw) => draw.loss > 0).length,
        switches,
        medianChoiceMs: median === null ? null : Math.round(median),
        durationSec: typeof input.durationSec === "number" && Number.isFinite(input.durationSec) ? Math.max(0, Math.round(input.durationSec)) : null,
        pausePrompts: nonNegativeInt(input.pausePrompts),
        feedbackPauses: nonNegativeInt(input.feedbackPauses),
        choiceInterruptions: nonNegativeInt(input.choiceInterruptions),
        qualityExclude: aborted || repeat || !complete,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// the draws of a run without an end record (should not happen): as the
// decision records report them, in their order
function drawsFromDecisions(records: readonly FdlDecisionRecord[]): FdlDraw[] {
    const main = records.filter((record) => !record.isPractice && isFdlType(record.type) && record.position >= 1 && record.position <= FDL_STRUCTURE.DECKS)
        .sort((a, b) => a.index - b.index)
    const counters: Record<FdlType, number> = { A: 0, B: 0, C: 0, D: 0 }
    let score: number = FDL_STRUCTURE.START_POINTS
    return main.map((record, index) => {
        const type = record.type as FdlType
        const before = score
        score = before + record.gain - record.loss
        const draw: FdlDraw = { index: index + 1, position: record.position, type, ownDraw: counters[type], gain: record.gain, loss: record.loss, before, after: score }
        counters[type] += 1
        return draw
    })
}

export function computeFourDeckLearningSummary(records: readonly FdlRecord[]): FdlSummary {
    const end = records.find(isFdlEnd) ?? null
    const decisionsRecorded = records.filter(isFdlDecision)
    if (end && isSeed(end.seed) && isFdlDeckOrder(end.deckOrder) && isFdlChoices(end.choices)) {
        return scoreFdlRun({
            seed: end.seed,
            deckOrder: end.deckOrder,
            draws: fdlReplay(end.seed, end.deckOrder, end.choices),
            choiceMs: Array.isArray(end.choiceMs) ? end.choiceMs : [],
            uiLanguage: typeof end.uiLanguage === "string" ? end.uiLanguage : null,
            practiceDone: end.practiceDone === true,
            aborted: end.aborted === true,
            abortPhase: isFdlRunPhase(end.abortPhase) ? end.abortPhase : null,
            repeat: end.repeat === true,
            resumeCount: end.resumeCount,
            pausePrompts: end.pausePrompts,
            feedbackPauses: end.feedbackPauses,
            choiceInterruptions: end.choiceInterruptions,
            durationSec: end.durationSec
        })
    }
    const draws = drawsFromDecisions(decisionsRecorded)
    return scoreFdlRun({
        seed: null,
        deckOrder: null,
        draws,
        choiceMs: decisionsRecorded.filter((record) => !record.isPractice).sort((a, b) => a.index - b.index).map((record) => record.choiceMs),
        uiLanguage: null,
        practiceDone: decisionsRecorded.filter((record) => record.isPractice).length >= FDL_STRUCTURE.PRACTICE_DRAWS,
        // without the end record the run never reached its end
        aborted: true,
        abortPhase: null,
        repeat: false,
        resumeCount: 0,
        pausePrompts: 0,
        feedbackPauses: 0,
        choiceInterruptions: 0,
        durationSec: null
    })
}

// --- the class view ---------------------------------------------------------------------

const isFiniteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// a person of the class curve: a complete first run, not left out, with the
// five block shares (always the same persons in every block)
export function fdlCurveQualifies(summary: Record<string, unknown>): boolean {
    if (summary.complete !== true || summary.qualityExclude === true) return false
    return [1, 2, 3, 4, 5].every((block) => isFiniteNumber(summary[`pctB${block}`]))
}

// a person's choices per block and type ([A, B, C, D] for blocks 1-5), from
// the types string; null for a block without decisions
export function fdlBlockTypeCounts(summary: Record<string, unknown>): Array<[number, number, number, number] | null> {
    const types = fdlDecodeString(summary.types, FDL_TYPE_ALPHABET)
    return Array.from({ length: FDL_STRUCTURE.BLOCKS }, (_, block) => {
        const own = types.slice(block * FDL_STRUCTURE.BLOCK_DECISIONS, (block + 1) * FDL_STRUCTURE.BLOCK_DECISIONS)
        if (own.length === 0) return null
        const counts: [number, number, number, number] = [0, 0, 0, 0]
        for (const type of own) counts[FDL_TYPES.indexOf(type as FdlType)] += 1
        return counts
    })
}

// the persons of the curve with a higher, the same or a lower share of C+D
// choices in block 5 than in block 1
export function fdlDirectionCounts(summaries: ReadonlyArray<Record<string, unknown>>): { higher: number; equal: number; lower: number; count: number } {
    let higher = 0
    let equal = 0
    let lower = 0
    for (const summary of summaries) {
        if (!fdlCurveQualifies(summary)) continue
        const first = summary.pctB1 as number
        const last = summary.pctB5 as number
        if (last > first) higher++
        else if (last < first) lower++
        else equal++
    }
    return { higher, equal, lower, count: higher + equal + lower }
}

// the decisions made in each block of a run with this many decisions
export function fdlBlockSizes(decisions: number): number[] {
    return Array.from({ length: FDL_STRUCTURE.BLOCKS }, (_, block) => Math.max(0, Math.min(FDL_STRUCTURE.BLOCK_DECISIONS, decisions - block * FDL_STRUCTURE.BLOCK_DECISIONS)))
}

// --- the progress kept in the tab (resume after a reload) -------------------------------

// The owner's exception to "no mid-task resume" (as entry 21): the run's
// state, written to the tab's sessionStorage BEFORE each feedback is shown
// and again when the feedback has run to its end; a reload or a return to
// the page in the same tab goes on with the same order, schedules, score and
// history (a decision whose feedback had not ended is shown once more, never
// added again). The key: the session, its run and the rehearsal lane (a
// reset of the session or another session starts clean), on /try the page.
// Cleared when the result is handed over. Closing the tab loses the
// progress; a new tab after the first decision is a repeat (the marker).
export const FDL_PROGRESS_PREFIX = "classperiment.fdl-progress:"

export function fdlProgressKey(context: TaskRunContext | null | undefined, path: string): string {
    if (context?.kind === "session" && context.sessionCode) {
        return `${FDL_PROGRESS_PREFIX}session:${context.sessionCode}:${context.runId ?? "-"}${context.testLane ? ":test" : ""}`
    }
    return `${FDL_PROGRESS_PREFIX}path:${path}`
}

export interface FdlProgress {
    v: 1
    taskVersion: string
    scheduleVersion: string
    seed: number
    deckOrder: FdlDeckOrder
    uiLanguage: string
    // the chosen positions so far ("1324…"), at least one
    choices: string
    choiceMs: Array<number | null>
    // the input of every decision: k key, m mouse, t touch, p pen, a assistive technology
    methods: string
    // the score after the last decision (must equal the replay)
    score: number
    // the last decision's feedback has not run to its end: shown once more
    pending: boolean
    repeat: boolean
    resumeCount: number
    practiceDone: boolean
    pausePrompts: number
    // the decision (1-100) whose 30-s pause line was counted last (0: none):
    // a choice open again after a reload never counts its line twice
    promptedFor: number
    feedbackPauses: number
    choiceInterruptions: number
    // Date.now() at "Start 100 decisions"
    mainStartedAt: number
    // the run was ended with "End task" in this phase (the result follows)
    endedPhase: FdlRunPhase | null
}

const METHOD_CODES: Readonly<Record<FdlInputMethod, string>> = { key: "k", mouse: "m", touch: "t", pen: "p", assistive: "a" }
const METHODS_PATTERN = /^[kmtpa]*$/

export function fdlMethodCode(method: FdlInputMethod): string {
    return METHOD_CODES[method]
}

export function fdlMethodOf(code: string): FdlInputMethod | null {
    const entry = Object.entries(METHOD_CODES).find(([, value]) => value === code)
    return entry ? entry[0] as FdlInputMethod : null
}

const isCount = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0

// a stored progress, or null when it is missing, of another version or
// inconsistent in any way (then the run starts afresh)
export function parseFdlProgress(raw: string | null | undefined): FdlProgress | null {
    if (!raw) return null
    let value: unknown
    try {
        value = JSON.parse(raw)
    } catch {
        return null
    }
    if (!value || typeof value !== "object" || Array.isArray(value)) return null
    const progress = value as Record<string, unknown>
    if (progress.v !== 1 || progress.taskVersion !== FOUR_DECK_LEARNING_TASK_VERSION || progress.scheduleVersion !== FDL_SCHEDULE_VERSION) return null
    if (!isSeed(progress.seed) || !isFdlDeckOrder(progress.deckOrder) || typeof progress.uiLanguage !== "string") return null
    if (!isFdlChoices(progress.choices) || progress.choices.length < 1) return null
    const decisions = progress.choices.length
    if (!Array.isArray(progress.choiceMs) || progress.choiceMs.length !== decisions) return null
    if (!progress.choiceMs.every((entry) => entry === null || (typeof entry === "number" && Number.isFinite(entry) && entry >= 0))) return null
    if (typeof progress.methods !== "string" || progress.methods.length !== decisions || !METHODS_PATTERN.test(progress.methods)) return null
    if (typeof progress.pending !== "boolean" || typeof progress.repeat !== "boolean" || typeof progress.practiceDone !== "boolean") return null
    // the counters are only counts: no counter can make the choices invalid
    if (!isCount(progress.resumeCount) || !isCount(progress.pausePrompts) || !isCount(progress.feedbackPauses) || !isCount(progress.choiceInterruptions)) return null
    // the next open choice is the latest decision a pause line can belong to
    if (!isCount(progress.promptedFor) || progress.promptedFor > decisions + 1) return null
    if (typeof progress.mainStartedAt !== "number" || !Number.isFinite(progress.mainStartedAt) || progress.mainStartedAt <= 0) return null
    if (progress.endedPhase !== null && !isFdlRunPhase(progress.endedPhase)) return null
    // the score must be the one the history gives
    if (typeof progress.score !== "number" || progress.score !== fdlScoreAfter(progress.seed, progress.deckOrder, progress.choices)) return null
    return {
        v: 1,
        taskVersion: FOUR_DECK_LEARNING_TASK_VERSION,
        scheduleVersion: FDL_SCHEDULE_VERSION,
        seed: progress.seed,
        deckOrder: progress.deckOrder,
        uiLanguage: progress.uiLanguage,
        choices: progress.choices,
        choiceMs: progress.choiceMs as Array<number | null>,
        methods: progress.methods,
        score: progress.score,
        pending: progress.pending,
        repeat: progress.repeat,
        resumeCount: progress.resumeCount,
        practiceDone: progress.practiceDone,
        pausePrompts: progress.pausePrompts,
        promptedFor: progress.promptedFor,
        feedbackPauses: progress.feedbackPauses,
        choiceInterruptions: progress.choiceInterruptions,
        mainStartedAt: progress.mainStartedAt,
        endedPhase: progress.endedPhase as FdlRunPhase | null
    }
}

// the open choice of a resumed run already counted its pause line before
// the reload (it shows the line again after 30 s, but never counts it twice)
export function fdlChoicePrompted(progress: Pick<FdlProgress, "choices" | "pending" | "promptedFor"> | null | undefined): boolean {
    return Boolean(progress && !progress.pending && progress.promptedFor === progress.choices.length + 1)
}

export function serializeFdlProgress(progress: FdlProgress): string {
    return JSON.stringify(progress)
}

// the tab's storage as far as the progress needs it (sessionStorage; the tests pass their own)
export type FdlProgressStore = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">

// this page's memory where storage is blocked (a remount without a reload still resumes)
const progressMemory = new Map<string, string>()

export function loadFdlProgress(store: FdlProgressStore | null, key: string): FdlProgress | null {
    let raw: string | null = null
    try {
        raw = store?.getItem(key) ?? null
    } catch {
        raw = null
    }
    return parseFdlProgress(raw ?? progressMemory.get(key) ?? null)
}

export function saveFdlProgress(store: FdlProgressStore | null, key: string, progress: FdlProgress): void {
    const raw = serializeFdlProgress(progress)
    progressMemory.set(key, raw)
    try {
        store?.setItem(key, raw)
    } catch {
        // blocked or full: the memory copy remains
    }
}

export function clearFdlProgress(store: FdlProgressStore | null, key: string): void {
    progressMemory.delete(key)
    try {
        store?.removeItem(key)
    } catch {
        // nothing stored
    }
}

// a fresh start: the progress of other runs in this tab goes
export function tidyFdlProgress(store: FdlProgressStore | null, keep: string): void {
    for (const name of [...progressMemory.keys()]) {
        if (name !== keep) progressMemory.delete(name)
    }
    try {
        for (let index = (store?.length ?? 0) - 1; index >= 0; index--) {
            const name = store?.key(index)
            if (name && name !== keep && name.startsWith(FDL_PROGRESS_PREFIX)) store?.removeItem(name)
        }
    } catch {
        // blocked: nothing to tidy
    }
}

// a repeat (prior experience with these decks): the session run's marker on
// the device at a fresh start; /try has no class and no flag. A resumed run
// keeps the flag it started with.
export function fdlIsRepeat(context: TaskRunContext | null | undefined, markerSet: boolean): boolean {
    return context?.kind === "session" && markerSet
}

// the records of a run, from its progress (the main decisions) and its practice draws
export function fdlRecordsOf(progress: Pick<FdlProgress, "seed" | "deckOrder" | "choices" | "choiceMs" | "methods">, practice: readonly FdlDecisionRecord[]): FdlDecisionRecord[] {
    const draws = fdlReplay(progress.seed, progress.deckOrder, progress.choices)
    return [
        ...practice,
        ...draws.map((draw): FdlDecisionRecord => ({
            kind: "decision",
            isPractice: false,
            index: draw.index,
            position: draw.position,
            type: draw.type,
            gain: draw.gain,
            loss: draw.loss,
            scoreAfter: draw.after,
            choiceMs: progress.choiceMs[draw.index - 1] ?? null,
            method: fdlMethodOf(progress.methods.charAt(draw.index - 1))
        }))
    ]
}

// --- rehearsal ---------------------------------------------------------------------------

export interface FdlSimulationProfile {
    // the chance of a favourable choice (C or D) in block 1 and its change per block
    start: number
    gain: number
    // B's share among the unfavourable choices, D's among the favourable ones
    bAmongBad: number
    dAmongGood: number
    // the chance of choosing the same deck again
    stay: number
    // the typical choice time (ms)
    choiceMs: number
}

function gaussian(random: () => number): number {
    return random() + random() + random() + random() - 2
}

// a plausible person: block 1 around 35-55 % favourable choices, most rising
// a little or a lot from block to block, some flat or falling (the curve of
// 20 choices per block is noisy in any case), a frequent preference for B
// among the unfavourable decks, a personal tendency to stay with a deck
export function drawFdlSimulationProfile(random: () => number): FdlSimulationProfile {
    return {
        start: 0.35 + 0.2 * random(),
        gain: 0.035 + 0.07 * gaussian(random),
        bAmongBad: 0.5 + 0.35 * random(),
        dAmongGood: 0.35 + 0.35 * random(),
        stay: 0.2 + 0.4 * random(),
        choiceMs: 700 + 900 * random()
    }
}

// a complete simulated run (the two practice draws and 100 decisions) of one person, as the runner records it
export function simulateFdlRecords(random: () => number, profile: FdlSimulationProfile, options: { deckOrder: FdlDeckOrder; uiLanguage?: string; seed?: number }): FdlRecord[] {
    const seed = options.seed !== undefined && isSeed(options.seed) ? options.seed : drawSeed(random)
    const order = options.deckOrder
    let choices = ""
    const choiceMs: number[] = []
    let last: FdlType | null = null
    for (let index = 0; index < FDL_STRUCTURE.DECISIONS; index++) {
        const block = Math.floor(index / FDL_STRUCTURE.BLOCK_DECISIONS)
        const favourable = Math.max(0.05, Math.min(0.95, profile.start + profile.gain * block))
        let type: FdlType
        if (last !== null && random() < profile.stay) {
            type = last
        } else if (random() < favourable) {
            type = random() < profile.dAmongGood ? "D" : "C"
        } else {
            type = random() < profile.bAmongBad ? "B" : "A"
        }
        last = type
        choices += String(fdlPositionOf(order, type))
        choiceMs.push(Math.max(250, Math.round(profile.choiceMs * Math.exp(0.35 * gaussian(random)))))
    }
    const draws = fdlReplay(seed, order, choices)
    const practice = FDL_PRACTICE_DRAWS.map((_, index): FdlDecisionRecord => {
        const draw = fdlPracticeDraw(index + 1)
        return { kind: "decision", isPractice: true, index: index + 1, position: 0, type: null, gain: draw.gain, loss: draw.loss, scoreAfter: draw.after, choiceMs: Math.round(profile.choiceMs * 1.5), method: "key" }
    })
    const uiLanguage = options.uiLanguage ?? "en"
    const totalChoiceSec = choiceMs.reduce((sum, value) => sum + value, 0) / 1000
    return [
        ...practice,
        ...draws.map((draw): FdlDecisionRecord => ({ kind: "decision", isPractice: false, index: draw.index, position: draw.position, type: draw.type, gain: draw.gain, loss: draw.loss, scoreAfter: draw.after, choiceMs: choiceMs[draw.index - 1], method: "key" })),
        {
            kind: "end",
            taskVersion: FOUR_DECK_LEARNING_TASK_VERSION,
            materialVersion: FDL_MATERIAL_VERSION,
            scheduleVersion: FDL_SCHEDULE_VERSION,
            uiLanguage,
            seed,
            deckOrder: order,
            choices,
            choiceMs,
            practiceDone: true,
            aborted: false,
            abortPhase: null,
            repeat: false,
            resumeCount: 0,
            pausePrompts: random() < 0.05 ? 1 : 0,
            feedbackPauses: 0,
            choiceInterruptions: 0,
            durationSec: Math.round(totalChoiceSec + 230 + 5 * random())
        }
    ]
}

// "Simulate class": every synthetic student is a fresh complete run of the
// deck order the session assigned (applyAssignmentToSummary has set the
// summary's deckOrder), replayed through the real schedules and scored by
// the task's own summary, so the strings, counts, points and the headline
// agree. The seed's interface language is kept.
export function reconcileSimulatedFourDeckLearningSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const uiLanguage = typeof seed.uiLanguage === "string" ? seed.uiLanguage : "en"
    const deckOrder = fdlDeckOrderFrom({ deckOrder: variant.deckOrder }, random)
    const records = simulateFdlRecords(random, drawFdlSimulationProfile(random), { deckOrder, uiLanguage, seed: drawSeed(random) })
    return { ...computeFourDeckLearningSummary(records) }
}
