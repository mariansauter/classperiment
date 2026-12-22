// SNARC effect: numbers and space in parity judgments (snarc, v0.20.2;
// students see "Even or Odd?"): the pure part shared by the runner
// (snarc.tsx), the presenter (snarcPresenter.ts), the rehearsal reconciler
// and the unit tests.
//
// A teaching adaptation of the parity task of Dehaene, Bossini and Giraux
// (1993) with the regression analysis of Fias et al. (1996): the digits 1-9
// without 5, judged even or odd with a left (F) and a right (J) answer. Two
// parts of 80 trials with swapped parity-side assignments (evenLeft: even
// left, odd right; evenRight: the reverse), each after 8 practice trials;
// which comes first is the server's counterbalance factor firstMapping. A
// part is 5 cycles of 16 trials with every digit twice per cycle, so every
// digit is answered 10 times with each side over the run. The order is
// seeded: no digit twice in a row, at most 4 equal correct sides (equal
// parities) and 4 equal size halves in a row, across the cycles of a part.
//
// Scoring (the specification): a trial is valid (v) with the correct side
// and a rounded RT of 200-1500 ms from the digit's frame, without a technical
// fault. The precedence: technical (h hidden page, w window change, z window
// size / zoom / orientation, u an irregular frame right after the digit) >
// s (no answer with a rounded RT of at most 1500 ms) > a (too early: under
// 200 ms) > e (wrong side) > v. A cell = digit x side; its value is the
// median of its valid RTs, only with at least 5 valid of 10. dRT(digit) =
// right minus left; the person's SNARC slope is the least-squares slope of
// the eight dRT over the digit value (ms per number step), the large-minus-
// small contrast dRT(6-9) minus dRT(1-4), the parity (MARC) contrast dRT of
// the even minus the odd digits; all eleven main values only when all 16
// cells have a value. A missing value is never 0. Numbers: taskMetadata.ts
// (SNARC_*).

import { FRAME_MS_RANGE } from "./frameTiming"
import { tQuantile975 } from "./statUtils"
import {
    SNARC_DIGITS,
    SNARC_FALLBACK_FRAME_MS,
    SNARC_GENERATOR_VERSION,
    SNARC_MAPPINGS,
    SNARC_MATERIAL_VERSION,
    SNARC_STRUCTURE,
    SNARC_THRESHOLDS,
    SNARC_TIMING,
    snarcInMain
} from "./taskMetadata"
import { arrangeSequence, drawSeed, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"

// --- design ------------------------------------------------------------------------

export type SnarcDigit = (typeof SNARC_DIGITS)[number]
export type SnarcMapping = (typeof SNARC_MAPPINGS)[number]
export type SnarcSide = "L" | "R"
export type SnarcPart = 1 | 2
export type SnarcSegment = "practice1" | "block1" | "practice2" | "block2"
export const SNARC_SEGMENTS: readonly SnarcSegment[] = ["practice1", "block1", "practice2", "block2"]
export const SNARC_SIDES: readonly SnarcSide[] = ["L", "R"]

export function isSnarcDigit(value: unknown): value is SnarcDigit {
    return typeof value === "number" && (SNARC_DIGITS as readonly number[]).includes(value)
}

export function isSnarcMapping(value: unknown): value is SnarcMapping {
    return value === "evenLeft" || value === "evenRight"
}

export function isEvenDigit(digit: number): boolean {
    return digit % 2 === 0
}

// the small half 1-4 (the large one 6-9)
export function isSmallDigit(digit: number): boolean {
    return digit < 5
}

export function otherMapping(mapping: SnarcMapping): SnarcMapping {
    return mapping === "evenLeft" ? "evenRight" : "evenLeft"
}

// part 1 runs the first assignment, part 2 the other one
export function mappingOfPart(firstMapping: SnarcMapping, part: SnarcPart): SnarcMapping {
    return part === 1 ? firstMapping : otherMapping(firstMapping)
}

export function partOfSegment(segment: SnarcSegment): SnarcPart {
    return segment === "practice1" || segment === "block1" ? 1 : 2
}

export function isPracticeSegment(segment: SnarcSegment): boolean {
    return segment === "practice1" || segment === "practice2"
}

// the correct side of a digit under an assignment: evenLeft puts the even
// digits on the left (F, left field), evenRight on the right
export function correctSideOf(digit: number, mapping: SnarcMapping): SnarcSide {
    const even = isEvenDigit(digit)
    return (mapping === "evenLeft") === even ? "L" : "R"
}

// the parity a side stands for under an assignment
export function parityOfSide(side: SnarcSide, mapping: SnarcMapping): "even" | "odd" {
    return correctSideOf(2, mapping) === side ? "even" : "odd"
}

// main part: no digit twice in a row, at most 4 equal correct sides (equal
// parities: the side follows the parity within a part) and 4 equal size
// halves in a row
export const SNARC_SEQUENCE_CONSTRAINTS: SequenceConstraints<SnarcDigit> = {
    noRepeat: [(digit) => digit],
    runs: [
        { value: (digit) => isEvenDigit(digit), maxRun: SNARC_STRUCTURE.MAX_SIDE_RUN },
        { value: (digit) => isSmallDigit(digit), maxRun: SNARC_STRUCTURE.MAX_SIZE_RUN }
    ]
}

// practice: every digit once, at most 3 equal sides in a row
export const SNARC_PRACTICE_CONSTRAINTS: SequenceConstraints<SnarcDigit> = {
    noRepeat: [(digit) => digit],
    runs: [{ value: (digit) => isEvenDigit(digit), maxRun: SNARC_STRUCTURE.PRACTICE_MAX_SIDE_RUN }]
}

// The whole plan of one run from one seed (generator snarc-gen-1), drawn in
// this order: the four practice sub-seeds (part 1 round 1, part 1 round 2,
// part 2 round 1, part 2 round 2), then the two part sub-seeds; every cycle
// of a part is drawn with the part's earlier cycles as the prefix of its
// constraints. A draw that breaks a constraint (practically never) is drawn
// again from the same source. The digit orders do not depend on the
// assignment: the correct side follows the parity within a part.
export interface SnarcPlan {
    seed: number
    generatorVersion: string
    // per part: the practice round and the repeat round (8 digits each)
    practice: [[SnarcDigit[], SnarcDigit[]], [SnarcDigit[], SnarcDigit[]]]
    // per part: 80 digits (5 cycles of 16)
    parts: [SnarcDigit[], SnarcDigit[]]
}

function drawPractice(random: () => number): SnarcDigit[] {
    let order = arrangeSequence([...SNARC_DIGITS], SNARC_PRACTICE_CONSTRAINTS, random)
    for (let attempt = 0; attempt < 20 && !satisfiesConstraints(order, SNARC_PRACTICE_CONSTRAINTS); attempt++) {
        order = arrangeSequence([...SNARC_DIGITS], SNARC_PRACTICE_CONSTRAINTS, random)
    }
    return order
}

function drawPart(random: () => number): SnarcDigit[] {
    const placed: SnarcDigit[] = []
    const cycleItems: SnarcDigit[] = SNARC_DIGITS.flatMap((digit) => [digit, digit])
    for (let cycle = 0; cycle < SNARC_STRUCTURE.CYCLES_PER_PART; cycle++) {
        let order = arrangeSequence(cycleItems, SNARC_SEQUENCE_CONSTRAINTS, random, { prefix: placed })
        for (let attempt = 0; attempt < 20 && !satisfiesConstraints(order, SNARC_SEQUENCE_CONSTRAINTS, placed); attempt++) {
            order = arrangeSequence(cycleItems, SNARC_SEQUENCE_CONSTRAINTS, random, { prefix: placed })
        }
        placed.push(...order)
    }
    return placed
}

export function buildSnarcPlan(seed: number): SnarcPlan {
    const random = seededRandom(seed)
    const practiceSeeds = [drawSeed(random), drawSeed(random), drawSeed(random), drawSeed(random)]
    const partSeeds = [drawSeed(random), drawSeed(random)]
    return {
        seed,
        generatorVersion: SNARC_GENERATOR_VERSION,
        practice: [
            [drawPractice(seededRandom(practiceSeeds[0])), drawPractice(seededRandom(practiceSeeds[1]))],
            [drawPractice(seededRandom(practiceSeeds[2])), drawPractice(seededRandom(practiceSeeds[3]))]
        ],
        parts: [drawPart(seededRandom(partSeeds[0])), drawPart(seededRandom(partSeeds[1]))]
    }
}

// the digit of a segment's trial (practice: round 1 or 2)
export function snarcPlanDigit(plan: SnarcPlan, segment: SnarcSegment, index: number, round = 1): SnarcDigit | null {
    const part = partOfSegment(segment)
    if (isPracticeSegment(segment)) return plan.practice[part - 1][round === 2 ? 1 : 0][index] ?? null
    return plan.parts[part - 1][index] ?? null
}

// a random first assignment where no server assigned one (/try)
export function drawSnarcMapping(random: () => number = Math.random): SnarcMapping {
    return random() < 0.5 ? "evenLeft" : "evenRight"
}

// --- frames ------------------------------------------------------------------------

// the steps of a trial's frame sequence (useFrameTiming): the fixation for
// 400 ms, the digit for one frame (so that its first frame interval is
// logged) and the open hold until the answer or the time limit
export type SnarcSequenceStep = "fixation" | "digit" | "hold"

export interface SnarcFrameLog {
    onsets: Partial<Record<SnarcSequenceStep, number>>
    intervals: Partial<Record<SnarcSequenceStep, number[]>>
}

// The irregular-frame rule u: the digit's first frame interval (from its
// frame t0 to the next frame, log.intervals.digit[0]) longer than 1.5 median
// frames of the last measurement. When the trial ended before that frame
// came (an answer or the time limit), the time from t0 to the end (the
// rounded RT or 1500 ms) is a lower bound of the interval and gives u when it
// exceeds 1.5 median frames (a late-painted digit answered blind). A long
// interval during the fixation only lengthens the fixation: never u.
export function snarcFrameFault(log: SnarcFrameLog, frameMs: number, endMs: number | null): { fault: boolean; digitIntervalMs: number | null } {
    const onset = log.onsets.digit
    if (typeof onset !== "number" || !Number.isFinite(onset)) return { fault: false, digitIntervalMs: null }
    const limit = SNARC_THRESHOLDS.FRAME_STALL_FACTOR * frameMs
    const first = (log.intervals.digit ?? []).find((value) => Number.isFinite(value))
    if (typeof first === "number") return { fault: first > limit, digitIntervalMs: first }
    return { fault: typeof endMs === "number" && Number.isFinite(endMs) && endMs > limit, digitIntervalMs: null }
}

// the frame time the u rule uses: a plausible measured median, else 1000/60
export function usableFrameMs(frameMs: number | null | undefined): number {
    return typeof frameMs === "number" && Number.isFinite(frameMs) && frameMs >= FRAME_MS_RANGE.min && frameMs <= FRAME_MS_RANGE.max ? frameMs : SNARC_FALLBACK_FRAME_MS
}

// --- trials ------------------------------------------------------------------------

export type SnarcStatus = "v" | "e" | "a" | "s" | "h" | "w" | "z" | "u"
export type SnarcInterruption = "h" | "w" | "z"
// the order of the status counts (statusByBlock)
export const SNARC_STATUSES: readonly SnarcStatus[] = ["v", "e", "a", "s", "h", "w", "z", "u"]
export const SNARC_TECHNICAL: readonly SnarcStatus[] = ["h", "w", "z", "u"]
export type SnarcInputMethod = "key" | "touch" | "mouse" | "pen" | "assistive"
// the order of the input counts (inputMethods)
export const SNARC_INPUT_METHODS: readonly SnarcInputMethod[] = ["key", "touch", "mouse", "pen", "assistive"]
const INPUT_CODES: Record<SnarcInputMethod, string> = { key: "k", touch: "t", mouse: "m", pen: "p", assistive: "x" }
const INPUT_BY_CODE: Record<string, SnarcInputMethod> = { k: "key", t: "touch", m: "mouse", p: "pen", x: "assistive" }

// mouse and pen are pointers; touch (two thumbs) and assistive technology are not
export function isSnarcPointer(method: SnarcInputMethod | null): boolean {
    return method === "mouse" || method === "pen"
}

// the first answer from the digit's frame: the side, how, and its time from
// t0 (unrounded; the rules use the rounded value)
export interface SnarcAnswer {
    side: SnarcSide
    method: SnarcInputMethod
    rtMs: number
}

// The status and the answer fields of one trial (pure, so the rules are
// tested): the specification's precedence technical (h, w, z by the cause
// detected first, then u) > s > a > e > v. RT is rounded to whole ms before
// every rule; an answer with a rounded RT over 1500 ms is no answer (s). A
// technical trial keeps an answer that came (u), never scored.
export function classifySnarcTrial(input: {
    digit: number
    mapping: SnarcMapping
    answer: SnarcAnswer | null
    interruption: SnarcInterruption | null
    frameFault: boolean
}): { status: SnarcStatus; response: SnarcSide | null; method: SnarcInputMethod | null; rtMs: number | null } {
    const { answer } = input
    const roundedRt = answer && Number.isFinite(answer.rtMs) ? Math.max(0, Math.round(answer.rtMs)) : null
    const answered = answer !== null && roundedRt !== null && roundedRt <= SNARC_THRESHOLDS.MAX_RT_MS
    const fields = answered && answer
        ? { response: answer.side, method: answer.method, rtMs: roundedRt }
        : { response: null, method: null, rtMs: null }
    if (input.interruption) return { status: input.interruption, ...fields }
    if (input.frameFault) return { status: "u", ...fields }
    if (!answered || roundedRt === null || !answer) return { status: "s", response: null, method: null, rtMs: null }
    if (roundedRt < SNARC_THRESHOLDS.MIN_RT_MS) return { status: "a", ...fields }
    if (answer.side !== correctSideOf(input.digit, input.mapping)) return { status: "e", ...fields }
    return { status: "v", ...fields }
}

export interface SnarcTrial {
    kind: "trial"
    segment: SnarcSegment
    // a practice trial: the platform's trial count (countCompletedTrials, the
    // result page's "Trials" and quality.completedTrials) leaves it out
    isPractice: boolean
    // 1 or 2 in the practice (the repeat round), 0 in the main part
    round: number
    // 0-based within its segment's plan
    index: number
    digit: SnarcDigit
    mapping: SnarcMapping
    correctSide: SnarcSide
    status: SnarcStatus
    // the side answered, how, and the rounded RT (null without an answer)
    response: SnarcSide | null
    method: SnarcInputMethod | null
    rtMs: number | null
    // presses during the fixation (ignored)
    earlyPresses: number
    // the median frame the u rule used, and the digit's first frame interval
    frameMs: number
    digitIntervalMs: number | null
}

export interface SnarcTrialRecordInput {
    segment: SnarcSegment
    round: number
    index: number
    digit: SnarcDigit
    mapping: SnarcMapping
    // the first answer, null for the time limit or an interruption
    answer: SnarcAnswer | null
    interruption: SnarcInterruption | null
    log: SnarcFrameLog
    // the median frame of the last measurement (null: the fallback)
    frameMs: number | null
    earlyPresses: number
}

function rounded(value: number | null | undefined, digits: number): number | null {
    if (typeof value !== "number" || !Number.isFinite(value)) return null
    const result = Number(value.toFixed(digits))
    return result === 0 ? 0 : result
}

// One trial as its record (pure): the frame check of the digit's first frame
// (u), the classification, the answer as it came. Never replaced in the main
// part; an interrupted practice trial is shown again (its record stays and
// counts as an interruption).
export function buildSnarcTrialRecord(input: SnarcTrialRecordInput): SnarcTrial {
    const frameMs = usableFrameMs(input.frameMs)
    // the trial's end from the digit's frame: the rounded RT or the time limit
    const endMs = input.answer && Number.isFinite(input.answer.rtMs)
        ? Math.max(0, Math.round(input.answer.rtMs))
        : input.interruption === null ? SNARC_TIMING.RESPONSE_LIMIT_MS : null
    const check = input.interruption === null ? snarcFrameFault(input.log, frameMs, endMs) : { fault: false, digitIntervalMs: (input.log.intervals.digit ?? [])[0] ?? null }
    const classified = classifySnarcTrial({ digit: input.digit, mapping: input.mapping, answer: input.answer, interruption: input.interruption, frameFault: check.fault })
    const practice = isPracticeSegment(input.segment)
    return {
        kind: "trial",
        segment: input.segment,
        isPractice: practice,
        round: practice ? (input.round === 2 ? 2 : 1) : 0,
        index: input.index,
        digit: input.digit,
        mapping: input.mapping,
        correctSide: correctSideOf(input.digit, input.mapping),
        status: classified.status,
        response: classified.response,
        method: classified.method,
        rtMs: classified.rtMs,
        earlyPresses: Math.max(0, Math.round(input.earlyPresses)),
        frameMs: rounded(frameMs, 3) ?? SNARC_FALLBACK_FRAME_MS,
        digitIntervalMs: rounded(check.digitIntervalMs, 1)
    }
}

// --- the token of a trial -----------------------------------------------------------
//
// <d><r><st><m><rt>: the digit 1-9 (without 5), the side answered L | R or -
// without an answer, the status v | e | a | s | h | w | z | u, the input k
// (key) | t (touch) | m (mouse) | p (pen) | x (assistive technology) | -
// (no answer), the rounded RT in whole ms from the digit's frame (0-1500) or
// x without an answer. At most 8 characters; tokens are separated by ";".

export function snarcToken(trial: Pick<SnarcTrial, "digit" | "response" | "status" | "method" | "rtMs">): string {
    const input = trial.method ? INPUT_CODES[trial.method] : "-"
    const rt = trial.rtMs === null || !Number.isFinite(trial.rtMs) ? "x" : String(Math.min(SNARC_THRESHOLDS.MAX_RT_MS, Math.max(0, Math.round(trial.rtMs))))
    return `${trial.digit}${trial.response ?? "-"}${trial.status}${input}${rt}`
}

export interface DecodedSnarcTrial {
    digit: SnarcDigit
    response: SnarcSide | null
    status: SnarcStatus
    method: SnarcInputMethod | null
    rtMs: number | null
}

const TOKEN_PATTERN = /^([1-46-9])([LR-])([veaswhzu])([ktmpx-])(\d{1,4}|x)$/

export function decodeSnarcToken(token: string): DecodedSnarcTrial | null {
    const match = TOKEN_PATTERN.exec(token)
    if (!match) return null
    return {
        digit: Number(match[1]) as SnarcDigit,
        response: match[2] === "-" ? null : (match[2] as SnarcSide),
        status: match[3] as SnarcStatus,
        method: INPUT_BY_CODE[match[4]] ?? null,
        rtMs: match[5] === "x" ? null : Number(match[5])
    }
}

// the main trials of one part from its two strings (part 1: trials1 + trials2)
export function decodeSnarcPart(summary: Record<string, unknown>, part: SnarcPart): DecodedSnarcTrial[] {
    const keys = part === 1 ? ["trials1", "trials2"] : ["trials3", "trials4"]
    const decoded: DecodedSnarcTrial[] = []
    for (const key of keys) {
        const text = typeof summary[key] === "string" ? (summary[key] as string) : ""
        if (!text) continue
        for (const token of text.split(";")) {
            const trial = decodeSnarcToken(token)
            if (trial) decoded.push(trial)
        }
    }
    return decoded
}

// --- records -----------------------------------------------------------------------

export interface SnarcMeasurement {
    segment: SnarcSegment
    // the median frame (ms); null when two measurements gave no plausible
    // median and the part ran with 1000/60 ms
    frameMs: number | null
}

export type SnarcAbortPhase = "practice1" | "block1" | "switch" | "practice2" | "block2"

export interface SnarcEndRecord {
    kind: "end"
    // "Skip task" on the start screen
    skipped: boolean
    // "End task" confirmed, with the part it ended in
    endedEarly: boolean
    abortPhase: SnarcAbortPhase | null
    // a second run on this device in the session run (repeatMarker.ts)
    repeat: boolean
    seed: number
    generatorVersion: string
    materialVersion: string
    firstMapping: SnarcMapping
    uiLanguage: string
    devicePixelRatio: number | null
    // window blurs outside a trial (counted only)
    windowBlurs: number
    // from the runner's start screen to the end, whole seconds
    durationSec: number | null
    // the practice rounds begun per assignment (part 1, part 2): 0-2 each
    practiceRounds: [number, number]
    // every frame measurement in order (the one that starts a part counts for frameMs)
    measurements: SnarcMeasurement[]
}

export type SnarcRecord = SnarcTrial | SnarcEndRecord

export function isSnarcEndRecord(record: SnarcRecord): record is SnarcEndRecord {
    return (record as SnarcEndRecord).kind === "end"
}

// --- arithmetic ---------------------------------------------------------------------

function whole(value: number): number {
    const result = Math.round(value)
    return result === 0 ? 0 : result
}

// the median of a list (null for none)
export function snarcMedian(values: readonly number[]): number | null {
    const finite = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b)
    if (finite.length === 0) return null
    const middle = Math.floor(finite.length / 2)
    return finite.length % 2 === 1 ? finite[middle] : (finite[middle - 1] + finite[middle]) / 2
}

function mean(values: readonly number[]): number {
    return values.reduce((sum, value) => sum + value, 0) / values.length
}

// The least-squares slope of the eight dRT over the digit value
// (x = 1, 2, 3, 4, 6, 7, 8, 9): sum (x - 5)(dRT - mean) / sum (x - 5)^2; the
// x values centre on 5 exactly, so the denominator is 60
export function snarcSlopeOf(drt: readonly number[]): number {
    const centred = SNARC_DIGITS.map((digit) => digit - 5)
    const denominator = centred.reduce((sum, value) => sum + value * value, 0)
    const average = mean(drt)
    return centred.reduce((sum, value, index) => sum + value * (drt[index] - average), 0) / denominator
}

// the fitted line's value at a digit (its intercept from the same eight values)
export function snarcFittedAt(drt: readonly number[], digit: number): number {
    return mean(drt) + snarcSlopeOf(drt) * (digit - 5)
}

// large minus small digits: mean dRT(6-9) - mean dRT(1-4) (negative = the SNARC direction, like the slope)
export function snarcContrastOf(drt: readonly number[]): number {
    const small = SNARC_DIGITS.map((digit, index) => (isSmallDigit(digit) ? drt[index] : null)).filter((value): value is number => value !== null)
    const large = SNARC_DIGITS.map((digit, index) => (isSmallDigit(digit) ? null : drt[index])).filter((value): value is number => value !== null)
    return mean(large) - mean(small)
}

// the parity (MARC) contrast: mean dRT(2, 4, 6, 8) - mean dRT(1, 3, 7, 9)
export function snarcMarcOf(drt: readonly number[]): number {
    const even = SNARC_DIGITS.map((digit, index) => (isEvenDigit(digit) ? drt[index] : null)).filter((value): value is number => value !== null)
    const odd = SNARC_DIGITS.map((digit, index) => (isEvenDigit(digit) ? null : drt[index])).filter((value): value is number => value !== null)
    return mean(even) - mean(odd)
}

function fixed(value: number | null, digits: number): number | null {
    if (value === null || !Number.isFinite(value)) return null
    const result = Number(value.toFixed(digits))
    return result === 0 ? 0 : result
}

function percentOf(numerator: number, denominator: number, digits: number): number | null {
    return denominator > 0 ? fixed((numerator / denominator) * 100, digits) : null
}

function pipe(values: ReadonlyArray<number | string | null>): string {
    return values.map((value) => (value === null || (typeof value === "number" && !Number.isFinite(value)) ? "x" : String(value))).join("|")
}

// a "a|b|c" string back into numbers (null for x or garbage)
export function snarcParsePipe(value: unknown, length: number): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "" || part === "x") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

// --- the summary -------------------------------------------------------------------

export interface SnarcSummary {
    // the main values (null unless all 16 cells have a value)
    snarcSlope: number | null
    snarcContrast: number | null
    marcContrast: number | null
    drt1: number | null
    drt2: number | null
    drt3: number | null
    drt4: number | null
    drt6: number | null
    drt7: number | null
    drt8: number | null
    drt9: number | null
    // the cell medians in the digit order 1 2 3 4 6 7 8 9 (one decimal, x unset)
    rtLeft: string
    rtRight: string
    // the valid answers per cell, left / right
    validByCell: string
    // v / (v + e + a + s) over the main part, one decimal; per part whole %
    accuracyPct: number | null
    accByBlock: string
    // the median of the valid RTs (whole ms), and per part
    medianRt: number | null
    rtByBlock: string
    // per part the counts v|e|a|s|h|w|z|u, the two parts joined by ";"
    statusByBlock: string
    // main-part answers key|touch|mouse|pen|assistive
    inputMethods: string
    // (mouse + pen) / all main-part answers, whole %
    pointerSharePct: number | null
    earlyPresses: number
    windowBlurs: number
    // per assignment: the valid trials of the last practice round (x without
    // a round), the rounds begun (0-2)
    practiceCorrect: string
    practiceRounds: string
    // practice attempts interrupted (h, w, z) and shown again
    practiceInterruptions: number
    // the median frame before part 1 | part 2 (two decimals; x = the fallback or not reached)
    frameMs: string
    trials1: string
    trials2: string
    trials3: string
    trials4: string
    trialsPractice: string
    firstMapping: SnarcMapping
    seed: number | null
    generatorVersion: string
    materialVersion: string
    uiLanguage: string
    devicePixelRatio: number | null
    durationSec: number | null
    mainTrials: number
    skipped: boolean
    endedEarly: boolean
    abortPhase: SnarcAbortPhase | null
    repeat: boolean
    qualityExclude: boolean
    // the platform's quality fields, both always 0: the task's own rule decides
    suspectCount: number
    timeoutRate: number
}

// the cells of the main trials: per side the valid RTs per digit (digit order)
export function snarcCells(trials: ReadonlyArray<Pick<SnarcTrial, "digit" | "status" | "response" | "rtMs">>): { left: number[][]; right: number[][] } {
    const left: number[][] = SNARC_DIGITS.map(() => [])
    const right: number[][] = SNARC_DIGITS.map(() => [])
    for (const trial of trials) {
        if (trial.status !== "v" || trial.rtMs === null || trial.response === null) continue
        const index = (SNARC_DIGITS as readonly number[]).indexOf(trial.digit)
        if (index < 0) continue
        ;(trial.response === "L" ? left : right)[index].push(trial.rtMs)
    }
    return { left, right }
}

// a cell's value: the median of its valid RTs with at least 5 of them
export function snarcCellValue(rts: readonly number[]): number | null {
    if (rts.length < SNARC_THRESHOLDS.MIN_VALID_PER_CELL) return null
    return snarcMedian(rts)
}

// the main values from the cell values (null unless all 16 are set)
export function snarcMainValues(leftCells: ReadonlyArray<number | null>, rightCells: ReadonlyArray<number | null>): { drt: number[]; slope: number; contrast: number; marc: number } | null {
    if (leftCells.length !== 8 || rightCells.length !== 8) return null
    if ([...leftCells, ...rightCells].some((value) => value === null || !Number.isFinite(value))) return null
    const drt = SNARC_DIGITS.map((_, index) => Number(((rightCells[index] as number) - (leftCells[index] as number)).toFixed(1)))
    return { drt, slope: snarcSlopeOf(drt), contrast: snarcContrastOf(drt), marc: snarcMarcOf(drt) }
}

const STATUS_ORDER = SNARC_STATUSES

// the practice trials of one part's round that count: every attempt that was
// not interrupted (h, w, z), by place (an interrupted trial is shown again)
export function snarcPracticeRound(trials: readonly SnarcTrial[], part: SnarcPart, round: number): SnarcTrial[] {
    const segment: SnarcSegment = part === 1 ? "practice1" : "practice2"
    const byIndex = new Map<number, SnarcTrial>()
    for (const trial of trials) {
        if (trial.segment !== segment || trial.round !== round) continue
        if (trial.status === "h" || trial.status === "w" || trial.status === "z") continue
        byIndex.set(trial.index, trial)
    }
    return [...byIndex.entries()].sort(([a], [b]) => a - b).map(([, trial]) => trial)
}

// the valid trials of a practice round
export function snarcPracticeCorrect(trials: readonly SnarcTrial[], part: SnarcPart, round: number): number {
    return snarcPracticeRound(trials, part, round).filter((trial) => trial.status === "v").length
}

export function computeSnarcSummary(records: readonly SnarcRecord[]): SnarcSummary {
    const end = records.find(isSnarcEndRecord) ?? null
    const trials = records.filter((record): record is SnarcTrial => !isSnarcEndRecord(record))
    const main = trials.filter((trial) => !trial.isPractice)
    const parts: [SnarcTrial[], SnarcTrial[]] = [main.filter((trial) => trial.segment === "block1"), main.filter((trial) => trial.segment === "block2")]
    const skipped = end?.skipped === true && main.length === 0
    const endedEarly = end?.endedEarly === true
    const repeat = end?.repeat === true
    const endMapping = end?.firstMapping
    const firstMapping: SnarcMapping = isSnarcMapping(endMapping) ? endMapping : parts[0][0]?.mapping ?? "evenLeft"
    // cells
    const cells = snarcCells(main)
    const leftValues = cells.left.map(snarcCellValue)
    const rightValues = cells.right.map(snarcCellValue)
    const values = snarcMainValues(leftValues, rightValues)
    const drtOf = (index: number) => (values ? fixed(values.drt[index], 1) : null)
    // accuracy and speed
    const counted = (list: readonly SnarcTrial[]) => list.filter((trial) => trial.status === "v" || trial.status === "e" || trial.status === "a" || trial.status === "s")
    const validOf = (list: readonly SnarcTrial[]) => list.filter((trial) => trial.status === "v")
    const accuracy = (list: readonly SnarcTrial[], digits: number) => percentOf(validOf(list).length, counted(list).length, digits)
    const medianRt = (list: readonly SnarcTrial[]) => {
        const median = snarcMedian(validOf(list).map((trial) => trial.rtMs).filter((value): value is number => value !== null))
        return median === null ? null : whole(median)
    }
    const statusRow = (list: readonly SnarcTrial[]) => STATUS_ORDER.map((status) => list.filter((trial) => trial.status === status).length).join("|")
    // inputs
    const methodCounts = SNARC_INPUT_METHODS.map((method) => main.filter((trial) => trial.method === method).length)
    const answers = methodCounts.reduce((sum, count) => sum + count, 0)
    const pointerSharePct = answers > 0 ? whole(((methodCounts[2] + methodCounts[3]) / answers) * 100) : null
    const mostlyPointer = pointerSharePct !== null && pointerSharePct > SNARC_THRESHOLDS.POINTER_SHARE_MAX_PCT
    // practice
    const rounds: [number, number] = end && Array.isArray(end.practiceRounds)
        ? [Math.max(0, Math.min(2, Math.round(end.practiceRounds[0] ?? 0))), Math.max(0, Math.min(2, Math.round(end.practiceRounds[1] ?? 0)))]
        : [Math.max(0, ...trials.filter((trial) => trial.segment === "practice1").map((trial) => trial.round)), Math.max(0, ...trials.filter((trial) => trial.segment === "practice2").map((trial) => trial.round))]
    const practiceTrials = trials.filter((trial) => trial.isPractice)
    const practiceInterruptions = practiceTrials.filter((trial) => trial.status === "h" || trial.status === "w" || trial.status === "z").length
    const practiceStrings: string[] = []
    for (const part of [1, 2] as const) {
        for (let round = 1; round <= rounds[part - 1]; round++) practiceStrings.push(snarcPracticeRound(trials, part, round).map(snarcToken).join(";"))
    }
    // the measurement that started each part
    const partFrame = (segment: SnarcSegment) => {
        const entries = (end?.measurements ?? []).filter((entry) => entry.segment === segment)
        const entry = entries.length > 0 ? entries[0] : null
        return entry && typeof entry.frameMs === "number" && Number.isFinite(entry.frameMs) ? fixed(entry.frameMs, 2) : null
    }
    const tokens = parts.map((list) => list.map(snarcToken))
    const tokenString = (part: number, half: number) => tokens[part].slice(half * SNARC_STRUCTURE.TOKENS_PER_STRING, (half + 1) * SNARC_STRUCTURE.TOKENS_PER_STRING).join(";")
    return {
        snarcSlope: values ? fixed(values.slope, 2) : null,
        snarcContrast: values ? fixed(values.contrast, 2) : null,
        marcContrast: values ? fixed(values.marc, 2) : null,
        drt1: drtOf(0),
        drt2: drtOf(1),
        drt3: drtOf(2),
        drt4: drtOf(3),
        drt6: drtOf(4),
        drt7: drtOf(5),
        drt8: drtOf(6),
        drt9: drtOf(7),
        rtLeft: leftValues.map((value) => (value === null ? "x" : value.toFixed(1))).join("|"),
        rtRight: rightValues.map((value) => (value === null ? "x" : value.toFixed(1))).join("|"),
        validByCell: `${cells.left.map((list) => list.length).join("|")}/${cells.right.map((list) => list.length).join("|")}`,
        accuracyPct: accuracy(main, 1),
        accByBlock: pipe(parts.map((list) => accuracy(list, 0))),
        medianRt: medianRt(main),
        rtByBlock: pipe(parts.map(medianRt)),
        statusByBlock: parts.map(statusRow).join(";"),
        inputMethods: methodCounts.join("|"),
        pointerSharePct,
        earlyPresses: main.reduce((sum, trial) => sum + trial.earlyPresses, 0),
        windowBlurs: Math.max(0, Math.round(end?.windowBlurs ?? 0)),
        practiceCorrect: ([1, 2] as const).map((part) => (rounds[part - 1] > 0 ? String(snarcPracticeCorrect(trials, part, rounds[part - 1])) : "x")).join("|"),
        practiceRounds: rounds.join("|"),
        practiceInterruptions,
        frameMs: pipe([partFrame("block1"), partFrame("block2")]),
        trials1: tokenString(0, 0),
        trials2: tokenString(0, 1),
        trials3: tokenString(1, 0),
        trials4: tokenString(1, 1),
        trialsPractice: practiceStrings.join("/"),
        firstMapping,
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? SNARC_GENERATOR_VERSION,
        materialVersion: end?.materialVersion ?? SNARC_MATERIAL_VERSION,
        uiLanguage: end?.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: end?.devicePixelRatio ?? null,
        durationSec: end && typeof end.durationSec === "number" && Number.isFinite(end.durationSec) ? Math.max(0, Math.round(end.durationSec)) : null,
        mainTrials: main.length,
        skipped,
        endedEarly,
        abortPhase: endedEarly ? end?.abortPhase ?? null : null,
        repeat,
        // the task's own rule: a repeat, a skipped or an ended run, and a run
        // answered mostly with the mouse or a pen stay in the CSV and out of
        // the class figures (they keep their values)
        qualityExclude: repeat || skipped || endedEarly || mostlyPointer,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- the class view ----------------------------------------------------------------

export const isSnarcEvaluable = snarcInMain

const finiteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// a run answered mostly with the mouse or a pen (more than 50 %)
export function isSnarcPointerRun(summary: Record<string, unknown>): boolean {
    return finiteNumber(summary.pointerSharePct) && summary.pointerSharePct > SNARC_THRESHOLDS.POINTER_SHARE_MAX_PCT
}

// a person's status counts of one part (v|e|a|s|h|w|z|u)
export function snarcStatusCounts(summary: Record<string, unknown>, part: SnarcPart): Array<number | null> {
    const groups = typeof summary.statusByBlock === "string" ? summary.statusByBlock.split(";") : []
    return snarcParsePipe(groups[part - 1] ?? "", SNARC_STATUSES.length)
}

// a person's status count summed over both parts
export function snarcStatusTotal(summary: Record<string, unknown>, status: SnarcStatus): number {
    const index = SNARC_STATUSES.indexOf(status)
    return ([1, 2] as const).reduce((sum, part) => sum + (snarcStatusCounts(summary, part)[index] ?? 0), 0)
}

// The side table's row of an assignment: the part that ran with it, in the
// columns valid (v), wrong (e), too slow (s) and other (a and every
// technical cause); nulls for a run without that part's counts
export function snarcOutcomeRow(summary: Record<string, unknown>, mapping: SnarcMapping): Array<number | null> {
    const first = isSnarcMapping(summary.firstMapping) ? summary.firstMapping : null
    if (!first) return [null, null, null, null]
    const part: SnarcPart = first === mapping ? 1 : 2
    const counts = snarcStatusCounts(summary, part)
    if (counts.some((value) => value === null)) return [null, null, null, null]
    const [v, e, a, s, h, w, z, u] = counts as number[]
    return [v, e, s, a + h + w + z + u]
}

// a person's valid answers per cell: left and right in the digit order
export function snarcValidByCell(summary: Record<string, unknown>): { left: Array<number | null>; right: Array<number | null> } {
    const [left, right] = typeof summary.validByCell === "string" ? summary.validByCell.split("/") : ["", ""]
    return { left: snarcParsePipe(left ?? "", 8), right: snarcParsePipe(right ?? "", 8) }
}

// the sparsest cell of a person (null without the 16 counts)
export function snarcSparsestCell(summary: Record<string, unknown>): number | null {
    const { left, right } = snarcValidByCell(summary)
    const all = [...left, ...right]
    if (all.some((value) => value === null)) return null
    return Math.min(...(all as number[]))
}

// a person's median per cell of one side, in the digit order (rtLeft / rtRight)
export function snarcCellMedians(summary: Record<string, unknown>, side: SnarcSide): Array<number | null> {
    return snarcParsePipe(side === "L" ? summary.rtLeft : summary.rtRight, 8)
}

// a person's frames per second before a part (frameMs "f1|f2"; x left out)
export function snarcRefreshHz(summary: Record<string, unknown>, part: SnarcPart): number | null {
    const frameMs = snarcParsePipe(summary.frameMs, 2)[part - 1]
    return typeof frameMs === "number" && frameMs > 0 ? 1000 / frameMs : null
}

// the class mean of a list with its 95 % t-interval (the hero's own rule:
// the sample SD with n - 1, t of n - 1 degrees of freedom); null for none
export function snarcMeanInterval(values: readonly number[]): { mean: number; low: number; high: number; count: number } | null {
    const finite = values.filter((value) => Number.isFinite(value))
    if (finite.length === 0) return null
    const average = mean(finite)
    if (finite.length === 1) return { mean: average, low: average, high: average, count: 1 }
    const variance = finite.reduce((sum, value) => sum + (value - average) ** 2, 0) / (finite.length - 1)
    const margin = tQuantile975(finite.length - 1) * Math.sqrt(variance / finite.length)
    return { mean: average, low: average - margin, high: average + margin, count: finite.length }
}

// The parity effect balanced over the starting assignments: the mean of the
// two start groups' means, (m_L + m_R) / 2, with a Welch interval: SE =
// 1/2 * sqrt(s_L^2 / n_L + s_R^2 / n_R), the degrees of freedom after
// Welch-Satterthwaite (a = s_L^2 / n_L, b = s_R^2 / n_R: (a + b)^2 / (a^2 /
// (n_L - 1) + b^2 / (n_R - 1))), t = tQuantile975(df) (fractional df). Null
// below 2 persons in a group; with both variances 0 the bounds are the
// estimate itself.
export function snarcBalancedMean(left: readonly number[], right: readonly number[]): { estimate: number; lower: number; upper: number; df: number | null; se: number } | null {
    const l = left.filter((value) => Number.isFinite(value))
    const r = right.filter((value) => Number.isFinite(value))
    if (l.length < SNARC_THRESHOLDS.BALANCED_MIN_PER_GROUP || r.length < SNARC_THRESHOLDS.BALANCED_MIN_PER_GROUP) return null
    const meanL = mean(l)
    const meanR = mean(r)
    const varianceOf = (list: readonly number[], average: number) => list.reduce((sum, value) => sum + (value - average) ** 2, 0) / (list.length - 1)
    const a = varianceOf(l, meanL) / l.length
    const b = varianceOf(r, meanR) / r.length
    const estimate = (meanL + meanR) / 2
    const se = 0.5 * Math.sqrt(a + b)
    if (a + b === 0) return { estimate, lower: estimate, upper: estimate, df: null, se: 0 }
    const df = (a + b) ** 2 / ((a * a) / (l.length - 1) + (b * b) / (r.length - 1))
    const t = tQuantile975(df)
    return { estimate, lower: estimate - t * se, upper: estimate + t * se, df, se }
}

// the cell medians and the main values rebuilt from the tokens alone (the
// guide's decoding; the tests and the browser check compare them with the
// summary); the side of a part follows firstMapping
export function recomputeSnarcFromTokens(summary: Record<string, unknown>): { left: Array<number | null>; right: Array<number | null>; slope: number | null; contrast: number | null; marc: number | null } {
    const rows: Array<Pick<SnarcTrial, "digit" | "status" | "response" | "rtMs">> = [...decodeSnarcPart(summary, 1), ...decodeSnarcPart(summary, 2)]
    const cells = snarcCells(rows)
    const left = cells.left.map(snarcCellValue)
    const right = cells.right.map(snarcCellValue)
    const values = snarcMainValues(left, right)
    return { left, right, slope: values ? fixed(values.slope, 2) : null, contrast: values ? fixed(values.contrast, 2) : null, marc: values ? fixed(values.marc, 2) : null }
}

// --- rehearsal ----------------------------------------------------------------------
//
// "Simulate class": every synthetic student is a fresh run of its own plan,
// answered by the planning model and scored by the task's own summary: a
// base RT N(560, 70) ms, per trial base + N(0, 60) + Exp(110) ms (an
// ex-Gaussian, mean about 670 ms), a personal slope N(-5, 5) ms per number
// step and a parity effect N(-6, 6) ms (even relatively faster on the
// right), part 2 30 ms faster, 4 % wrong side, 0.5 % too early, 0.3 %
// technical; every answer by key (the reconciler does not know the
// simulated device), about one person in 30 mostly with the mouse (left out
// by the rule). The numbers are the planning model's assumptions, not
// literature values.

export interface SimulatedSnarcProfile {
    baseRtMs: number
    slope: number
    marc: number
    noiseSd: number
    tailMean: number
    practiceGainMs: number
    errorRate: number
    earlyRate: number
    technicalRate: number
    input: SnarcInputMethod
}

function gaussian(random: () => number): number {
    const u = Math.max(1e-9, random())
    const v = random()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function drawSimulatedSnarcProfile(random: () => number): SimulatedSnarcProfile {
    return {
        baseRtMs: 560 + 70 * gaussian(random),
        slope: -5 + 5 * gaussian(random),
        marc: -6 + 6 * gaussian(random),
        noiseSd: 60,
        tailMean: 110,
        practiceGainMs: 30,
        errorRate: 0.04,
        earlyRate: 0.005,
        technicalRate: 0.003,
        input: random() < 1 / 30 ? "mouse" : "key"
    }
}

// a complete simulated run: the plan of a fresh seed, every trial answered by
// the profile and recorded as the runner would (frame logs at an even rate)
export function simulateSnarcRecords(
    random: () => number,
    profile: SimulatedSnarcProfile,
    options: { firstMapping?: SnarcMapping; frameMs?: number; uiLanguage?: string; devicePixelRatio?: number | null } = {}
): SnarcRecord[] {
    const seed = drawSeed(random)
    const plan = buildSnarcPlan(seed)
    const firstMapping = options.firstMapping ?? drawSnarcMapping(random)
    const frameMs = usableFrameMs(options.frameMs)
    const records: SnarcRecord[] = []
    const exponential = (meanMs: number) => -meanMs * Math.log(Math.max(1e-9, 1 - random()))
    const simulate = (segment: SnarcSegment, round: number, index: number, digit: SnarcDigit): SnarcTrial => {
        const part = partOfSegment(segment)
        const mapping = mappingOfPart(firstMapping, part)
        const t0 = 10000
        const log: SnarcFrameLog = { onsets: { fixation: t0 - SNARC_TIMING.FIXATION_MS, digit: t0, hold: t0 + frameMs }, intervals: { digit: [frameMs] } }
        const record = (answer: SnarcAnswer | null, interruption: SnarcInterruption | null = null) => buildSnarcTrialRecord({ segment, round, index, digit, mapping, answer, interruption, log, frameMs, earlyPresses: 0 })
        if (random() < profile.technicalRate) return record(null, random() < 0.5 ? "h" : "z")
        const correct = correctSideOf(digit, mapping)
        if (random() < profile.earlyRate) return record({ side: random() < 0.5 ? correct : correct === "L" ? "R" : "L", method: profile.input, rtMs: 120 + 75 * random() })
        const side: SnarcSide = random() < profile.errorRate ? (correct === "L" ? "R" : "L") : correct
        // the person's right-minus-left difference of this digit, split over the two sides
        const drt = profile.slope * (digit - 5) + (isEvenDigit(digit) ? profile.marc / 2 : -profile.marc / 2)
        const practice = isPracticeSegment(segment) ? 120 : 0
        const rt = profile.baseRtMs + (side === "R" ? drt / 2 : -drt / 2) - (part === 2 ? profile.practiceGainMs : 0) + practice + profile.noiseSd * gaussian(random) + exponential(profile.tailMean)
        if (rt > SNARC_TIMING.RESPONSE_LIMIT_MS) return record(null)
        return record({ side, method: profile.input, rtMs: Math.max(150, rt) })
    }
    ;([1, 2] as const).forEach((part) => {
        const practiceSegment: SnarcSegment = part === 1 ? "practice1" : "practice2"
        const blockSegment: SnarcSegment = part === 1 ? "block1" : "block2"
        plan.practice[part - 1][0].forEach((digit, index) => records.push(simulate(practiceSegment, 1, index, digit)))
        plan.parts[part - 1].forEach((digit, index) => records.push(simulate(blockSegment, 0, index, digit)))
    })
    const frame = Number(frameMs.toFixed(3))
    records.push({
        kind: "end",
        skipped: false,
        endedEarly: false,
        abortPhase: null,
        repeat: false,
        seed,
        generatorVersion: plan.generatorVersion,
        materialVersion: SNARC_MATERIAL_VERSION,
        firstMapping,
        uiLanguage: options.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: options.devicePixelRatio ?? null,
        windowBlurs: 0,
        durationSec: Math.round(280 + 30 * random()),
        practiceRounds: [1, 1],
        measurements: SNARC_SEGMENTS.map((segment) => ({ segment, frameMs: frame }))
    })
    return records
}

// The reconciler of "Simulate class": a fresh complete run per synthetic
// student (see above) with the assigned first assignment (the factor key
// equals the summary key, so the simulation follows the server), scored by
// the task's own summary, so the cells, the strings and the values always
// agree. The seed's interface language, frame time (only 2 to 100 ms) and
// pixel ratio are kept; a skipped seed stays skipped.
export function reconcileSimulatedSnarcSummary(variant: Record<string, unknown>, seed: Record<string, unknown>, random: () => number): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const frameMs = snarcParsePipe(seed.frameMs, 2).find((value): value is number => typeof value === "number" && value >= FRAME_MS_RANGE.min && value <= FRAME_MS_RANGE.max)
    const firstMapping = isSnarcMapping(variant.firstMapping) ? variant.firstMapping : isSnarcMapping(seed.firstMapping) ? seed.firstMapping : undefined
    const records = simulateSnarcRecords(random, drawSimulatedSnarcProfile(random), {
        firstMapping,
        frameMs,
        uiLanguage: seed.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: typeof seed.devicePixelRatio === "number" ? seed.devicePixelRatio : null
    })
    return computeSnarcSummary(records) as unknown as Record<string, unknown>
}
