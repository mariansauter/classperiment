// Counting Bounces (counting_bounces, v0.20.4): the generator cb-gen-1, the
// analytic paths, the records of a run, the scoring, the comparison rule with
// its nine reasons, the per-person summary, the Wilson and Newcombe helpers
// of the class view's lines and the rehearsal. Pure TypeScript (imports:
// taskMetadata, the material module's types, taskSequence), so the unit
// tests load it directly.
//
// Generator cb-gen-1. Each shape has one unfolded coordinate u per axis that
// only ever moves in one direction (signs sx, sy fixed for the round); its
// position is the fold of u at the edges (period 592 = 2 x 296), so only an
// edge reverses a direction: a course change in the middle of the field
// changes angle and speed but never looks like a bounce. Segments of
// 1,000-2,500 ms, each with a speed of 50-90 px/s and an angle of 25-65
// degrees to the horizontal, cover the 15,000 ms of motion. A touch is the
// moment u reaches a whole multiple of 296. One try draws, for shapes 0 to 7
// in turn and each with a fresh number from the round's source
// seededRandom(seed + 1000 * round): sx, sy, x0, y0, then per segment its
// duration, speed and angle until 15,000 ms are covered. A try is accepted
// when the eight start centres are at least 28 px apart, the counted shapes
// (0-3) touch the edges 16 to 22 times in [0, 15,000) ms, two such touches
// are at least 200 ms apart and none lies in [0, 300) or (14,700, 15,000]
// ms; the same source then draws the drawing order (Fisher-Yates over the
// eight shapes). After 20,000 failed tries the round takes the plan of
// FALLBACK_SEED 53 (the same rules, fallback: true). Positions are computed
// analytically from the time since the motion began, never step by step.

import { CB_COLOURS, CB_GENERATOR, CB_GENERATOR_VERSION, CB_GEOMETRY, CB_MATERIAL_VERSION, CB_STRUCTURE, CB_THRESHOLDS, CB_TIMING, cbNoticedInMain } from "./taskMetadata"
import { CB_SHAPE_ANSWERS, type CbColour, type CbFamiliarityAnswer, type CbInterruption, type CbLanguage, type CbReason, type CbSeenAnswer, type CbShapeAnswer } from "./countingBouncesMaterials"
import { drawSeed, isSeed, seededRandom } from "./taskSequence"

export { cbNoticedInMain }

const RANGE = CB_GEOMETRY.RANGE_PX
const PERIOD = 2 * RANGE
const MOTION_MS = CB_TIMING.MOTION_MS
// degrees to radians as Python's math.radians computes it (x * (pi / 180)),
// so the generator's Python port finds the same plans
const DEGREE = Math.PI / 180
// a segment lasts at least 1,000 ms: at most 15 cover 15,000 ms
const MAX_SEGMENTS = 16
const SHAPES = CB_STRUCTURE.SHAPES

export type CbRound = 1 | 2 | 3 | 4
export const CB_ROUNDS: readonly CbRound[] = [1, 2, 3, 4]
export type CbDirection = "ltr" | "rtl"
export type CbShapeKind = "L" | "T"

export function isCbColour(value: unknown): value is CbColour {
    return value === "white" || value === "black"
}

export function isCbDirection(value: unknown): value is CbDirection {
    return value === "ltr" || value === "rtl"
}

// --- the plan of a round --------------------------------------------------------------

// one straight piece of a shape's path in unfolded coordinates: from t0 for
// d ms with the velocity (vx, vy) in px per ms; (ux, uy) is the unfolded
// position at t0
export interface CbSegment {
    t0: number
    d: number
    vx: number
    vy: number
    ux: number
    uy: number
}

export interface CbShapePlan {
    index: number
    kind: CbShapeKind
    // the counted shapes are 0-3 (the colour is set only when drawing)
    attended: boolean
    sx: 1 | -1
    sy: 1 | -1
    x0: number
    y0: number
    segments: CbSegment[]
}

export interface CbRoundPlan {
    round: CbRound
    // the try that was accepted (of the round's own seed, or of the fallback seed)
    tries: number
    fallback: boolean
    shapes: CbShapePlan[]
    // the counted shapes' touches of an edge, in ms of motion time, ascending
    touches: number[]
    trueCount: number
    // the shapes' indices in drawing order (the first is drawn first, the last on top)
    drawOrder: number[]
}

export interface CbPlan {
    seed: number
    generatorVersion: string
    rounds: CbRoundPlan[]
    crossDirection: CbDirection
    // the orders of the answer symbols after round 3 and after round 4
    shapeOrder3: CbShapeAnswer[]
    shapeOrder4: CbShapeAnswer[]
}

// plan indices 0 and 1 are L, 2 and 3 T (the counted colour), 4 and 5 L, 6 and 7 T
export function cbShapeKind(index: number): CbShapeKind {
    return index % 4 < 2 ? "L" : "T"
}

// the raw draws of one try, kept in typed arrays so that a rejected try
// costs no objects (the draw order is binding; the values are only turned
// into velocities when the start rule passes)
interface RawTry {
    sx: Int8Array
    sy: Int8Array
    x0: Float64Array
    y0: Float64Array
    count: Int32Array
    t0: Float64Array
    d: Float64Array
    speed: Float64Array
    angle: Float64Array
}

function createRawTry(): RawTry {
    return {
        sx: new Int8Array(SHAPES),
        sy: new Int8Array(SHAPES),
        x0: new Float64Array(SHAPES),
        y0: new Float64Array(SHAPES),
        count: new Int32Array(SHAPES),
        t0: new Float64Array(SHAPES * MAX_SEGMENTS),
        d: new Float64Array(SHAPES * MAX_SEGMENTS),
        speed: new Float64Array(SHAPES * MAX_SEGMENTS),
        angle: new Float64Array(SHAPES * MAX_SEGMENTS)
    }
}

function drawRawTry(random: () => number, raw: RawTry): void {
    for (let shape = 0; shape < SHAPES; shape++) {
        raw.sx[shape] = random() < 0.5 ? 1 : -1
        raw.sy[shape] = random() < 0.5 ? 1 : -1
        raw.x0[shape] = RANGE * random()
        raw.y0[shape] = RANGE * random()
        let t = 0
        let count = 0
        while (t < MOTION_MS) {
            const at = shape * MAX_SEGMENTS + count
            const d = CB_GENERATOR.SEGMENT_MIN_MS + CB_GENERATOR.SEGMENT_SPAN_MS * random()
            raw.t0[at] = t
            raw.d[at] = d
            raw.speed[at] = CB_GENERATOR.SPEED_MIN_PX_S + CB_GENERATOR.SPEED_SPAN_PX_S * random()
            raw.angle[at] = CB_GENERATOR.ANGLE_MIN_DEG + CB_GENERATOR.ANGLE_SPAN_DEG * random()
            count += 1
            t += d
        }
        raw.count[shape] = count
    }
}

// the squared start distance far enough from 28 px: the plain square decides,
// only a pair within a hair of 28 px asks Math.hypot (the Python port's
// math.hypot, so both decide every pair alike; a whole try stays cheap)
const MIN_DISTANCE_SQUARED = CB_GENERATOR.MIN_START_DISTANCE_PX * CB_GENERATOR.MIN_START_DISTANCE_PX
const DISTANCE_SLACK = 1e-6

function startsApart(raw: RawTry): boolean {
    for (let first = 0; first < SHAPES; first++) {
        for (let second = first + 1; second < SHAPES; second++) {
            const dx = raw.x0[first] - raw.x0[second]
            const dy = raw.y0[first] - raw.y0[second]
            const squared = dx * dx + dy * dy
            if (squared > MIN_DISTANCE_SQUARED + DISTANCE_SLACK) continue
            if (squared < MIN_DISTANCE_SQUARED - DISTANCE_SLACK || Math.hypot(dx, dy) < CB_GENERATOR.MIN_START_DISTANCE_PX) return false
        }
    }
    return true
}

// the velocity of a segment in px per ms, computed as the Python port does
function velocity(sign: number, speed: number, angleDeg: number, axis: 0 | 1): number {
    const angle = angleDeg * DEGREE
    return axis === 0 ? sign * speed * Math.cos(angle) / 1000 : sign * speed * Math.sin(angle) / 1000
}

// The moments in [0, 15,000) ms at which one axis of one shape reaches a
// multiple of 296: per segment, every multiple after u at the segment's start
// (exclusive) up to u at its end (inclusive; the last segment ends at 15,000)
function rawAxisTouches(raw: RawTry, shape: number, axis: 0 | 1, out: number[]): void {
    let u = axis === 0 ? raw.x0[shape] : raw.y0[shape]
    const sign = axis === 0 ? raw.sx[shape] : raw.sy[shape]
    for (let index = 0; index < raw.count[shape]; index++) {
        const at = shape * MAX_SEGMENTS + index
        const t0 = raw.t0[at]
        const d = raw.d[at]
        const v = velocity(sign, raw.speed[at], raw.angle[at], axis)
        const t1 = Math.min(t0 + d, MOTION_MS)
        const u1 = u + v * (t1 - t0)
        if (v > 0) {
            let k = Math.floor(u / RANGE) + 1
            while (k * RANGE <= u1) {
                const t = t0 + (k * RANGE - u) / v
                if (t >= 0 && t < MOTION_MS) out.push(t)
                k += 1
            }
        } else if (v < 0) {
            let k = Math.ceil(u / RANGE) - 1
            while (k * RANGE >= u1) {
                const t = t0 + (k * RANGE - u) / v
                if (t >= 0 && t < MOTION_MS) out.push(t)
                k -= 1
            }
        }
        u = u + v * d
        if (t0 + d >= MOTION_MS) break
    }
}

// the counted shapes' touches of an accepted try (ascending), or null
function acceptedTouches(raw: RawTry): number[] | null {
    if (!startsApart(raw)) return null
    const events: number[] = []
    for (let shape = 0; shape < CB_STRUCTURE.ATTENDED; shape++) {
        rawAxisTouches(raw, shape, 0, events)
        rawAxisTouches(raw, shape, 1, events)
        // already too many (every draw of the try is made, so nothing changes for the next try)
        if (events.length > CB_GENERATOR.COUNT_MAX) return null
    }
    events.sort((left, right) => left - right)
    const count = events.length
    if (count < CB_GENERATOR.COUNT_MIN || count > CB_GENERATOR.COUNT_MAX) return null
    for (let index = 0; index + 1 < count; index++) {
        if (events[index + 1] - events[index] < CB_GENERATOR.MIN_GAP_MS) return null
    }
    if (events[0] < CB_GENERATOR.EDGE_MS || events[count - 1] > MOTION_MS - CB_GENERATOR.EDGE_MS) return null
    return events
}

function buildShapes(raw: RawTry): CbShapePlan[] {
    return Array.from({ length: SHAPES }, (_, shape) => {
        const sx = raw.sx[shape] === 1 ? 1 : -1
        const sy = raw.sy[shape] === 1 ? 1 : -1
        const segments: CbSegment[] = []
        let ux = raw.x0[shape]
        let uy = raw.y0[shape]
        for (let index = 0; index < raw.count[shape]; index++) {
            const at = shape * MAX_SEGMENTS + index
            const vx = velocity(sx, raw.speed[at], raw.angle[at], 0)
            const vy = velocity(sy, raw.speed[at], raw.angle[at], 1)
            const d = raw.d[at]
            segments.push({ t0: raw.t0[at], d, vx, vy, ux, uy })
            ux = ux + vx * d
            uy = uy + vy * d
        }
        return { index: shape, kind: cbShapeKind(shape), attended: shape < CB_STRUCTURE.ATTENDED, sx, sy, x0: raw.x0[shape], y0: raw.y0[shape], segments } as CbShapePlan
    })
}

// a Fisher-Yates permutation of 0 .. length - 1 from the source
function shuffledIndices(random: () => number, length: number): number[] {
    const order = Array.from({ length }, (_, index) => index)
    for (let index = order.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[order[index], order[swap]] = [order[swap], order[index]]
    }
    return order
}

// the first accepted try of one source, or null after MAX_TRIES tries
export function findCbRoundPlan(baseSeed: number, round: CbRound, maxTries: number = CB_GENERATOR.MAX_TRIES): Omit<CbRoundPlan, "fallback"> | null {
    const random = seededRandom(baseSeed + CB_GENERATOR.ROUND_SEED_STEP * round)
    const raw = createRawTry()
    for (let tries = 1; tries <= maxTries; tries++) {
        drawRawTry(random, raw)
        const touches = acceptedTouches(raw)
        if (!touches) continue
        const shapes = buildShapes(raw)
        const drawOrder = shuffledIndices(random, SHAPES)
        return { round, tries, shapes, touches, trueCount: touches.length, drawOrder }
    }
    return null
}

// the plan of one round: from the run's seed, else from FALLBACK_SEED (the
// unit test shows that the fallback finds a plan in every round)
export function generateCbRoundPlan(seed: number, round: CbRound): CbRoundPlan {
    const own = findCbRoundPlan(seed, round)
    if (own) return { ...own, fallback: false }
    const fallback = findCbRoundPlan(CB_GENERATOR.FALLBACK_SEED, round)
    if (!fallback) throw new Error("cb-gen-1: the fallback seed found no plan")
    return { ...fallback, fallback: true }
}

// the direction of the cross in rounds 3 and 4, from the seed
export function cbCrossDirection(seed: number): CbDirection {
    return seededRandom(seed + CB_GENERATOR.DIRECTION_SEED_OFFSET)() < 0.5 ? "ltr" : "rtl"
}

// the order of the four answer symbols after round 3 (3) or after round 4 (4)
export function cbShapeOrder(seed: number, after: 3 | 4): CbShapeAnswer[] {
    const random = seededRandom(seed + (after === 3 ? CB_GENERATOR.ORDER3_SEED_OFFSET : CB_GENERATOR.ORDER4_SEED_OFFSET))
    return shuffledIndices(random, CB_SHAPE_ANSWERS.length).map((index) => CB_SHAPE_ANSWERS[index])
}

// the whole run from one seed (the replay rebuilds round 3 alone)
export function buildCbPlan(seed: number): CbPlan {
    return {
        seed,
        generatorVersion: CB_GENERATOR_VERSION,
        rounds: CB_ROUNDS.map((round) => generateCbRoundPlan(seed, round)),
        crossDirection: cbCrossDirection(seed),
        shapeOrder3: cbShapeOrder(seed, 3),
        shapeOrder4: cbShapeOrder(seed, 4)
    }
}

// --- the paths ------------------------------------------------------------------------

// the fold of an unfolded coordinate into [0, 296] (the mathematical rest,
// also for negative u)
export function cbFold(u: number): number {
    const m = ((u % PERIOD) + PERIOD) % PERIOD
    return m <= RANGE ? m : PERIOD - m
}

// a shape's box corner at motion time t (ms; clamped into [0, 15,000])
export function cbShapePosition(shape: CbShapePlan, t: number): { x: number; y: number } {
    const time = Math.min(Math.max(Number.isFinite(t) ? t : 0, 0), MOTION_MS)
    let segment = shape.segments[0]
    for (const candidate of shape.segments) {
        if (candidate.t0 <= time) segment = candidate
        else break
    }
    const dt = time - segment.t0
    return { x: cbFold(segment.ux + segment.vx * dt), y: cbFold(segment.uy + segment.vy * dt) }
}

// the cross is visible from 5,000 ms up to (not including) 10,000 ms
export function cbCrossVisible(t: number): boolean {
    return t >= CB_TIMING.CROSS_FROM_MS && t < CB_TIMING.CROSS_UNTIL_MS
}

// the cross's box corner x at motion time t: linearly from -24 to 320
// (left to right) or back over its 5,000 ms (344 px / 5 s = 68.8 px/s)
export function cbCrossX(t: number, direction: CbDirection): number {
    const span = CB_GEOMETRY.CROSS_TO_X_PX - CB_GEOMETRY.CROSS_FROM_X_PX
    const progress = (t - CB_TIMING.CROSS_FROM_MS) / (CB_TIMING.CROSS_UNTIL_MS - CB_TIMING.CROSS_FROM_MS)
    return direction === "ltr" ? CB_GEOMETRY.CROSS_FROM_X_PX + span * progress : CB_GEOMETRY.CROSS_TO_X_PX - span * progress
}

// --- records ----------------------------------------------------------------------------

export type CbRoundStatus = "complete" | "restarted" | "disturbed"
// what disturbed a round: the stage guard's causes, or a stall of more than
// 500 ms touching the cross's window in round 3
export type CbDisturbReason = CbInterruption | "stall"
export type CbQuestionId = "report3" | "shape3" | "seen4" | "familiarity"
export const CB_ABORT_PHASES = ["start", "ready1", "ready2", "ready3", "ready4", "round1", "round2", "round3", "round4", "count1", "count2", "count3", "interrupted", "report3", "shape3", "seen4", "familiarity"] as const
export type CbAbortPhase = (typeof CB_ABORT_PHASES)[number]

// one attempt of a round (a restarted attempt is followed by another one).
// The result page's "Trials" figure counts the rounds: a restarted attempt,
// the numbers and the answers carry isPractice: true, which keeps them out of
// countCompletedTrials (as the closing questions of other tasks); the
// summary reads every record
export interface CbRoundRecord {
    kind: "round"
    isPractice?: true
    round: CbRound
    attempt: number
    status: CbRoundStatus
    trueCount: number
    fallback: boolean
    // the median frame interval of the still frame (ms), the motion's frames,
    // its intervals longer than 1.5 median frames, its longest interval
    frameMs: number | null
    frames: number
    longFrames: number
    maxGapMs: number | null
    // rounds 3 and 4: the longest interval touching the cross's window and
    // the motion time of the first and the last frame that showed the cross
    maxGapCrossMs: number | null
    crossFirstMs: number | null
    crossLastMs: number | null
    interruption: CbDisturbReason | null
    // the motion time of the last frame before the interruption (or the stall's start)
    interruptedAtMs: number | null
    blurs: number
    timestampIso: string
}

export interface CbCountRecord {
    kind: "count"
    isPractice?: true
    round: 1 | 2 | 3
    value: number
    ms: number
    timestampIso: string
}

export interface CbQuestionRecord {
    kind: "question"
    isPractice?: true
    id: CbQuestionId
    // report3: yes | no | skipped; shape3: a shape | skipped; seen4: a shape
    // | nothing | skipped; familiarity: yes | no | unsure | skipped
    answer: string
    // the shape questions: the order shown, e.g. "circle,cross,letterE,triangle"
    order: string | null
    ms: number
    timestampIso: string
}

export interface CbEndRecord {
    kind: "end"
    uiLanguage: CbLanguage
    materialVersion: string
    generatorVersion: string
    seed: number
    countedColour: CbColour
    crossDirection: CbDirection
    deviceSeenBefore: boolean
    repeat: boolean
    wakeLockApi: boolean
    reducedMotion: boolean
    viewport: string | null
    aborted: boolean
    abortPhase: CbAbortPhase | null
    startedAtIso: string
    endedAtIso: string
}

export type CbRecord = CbRoundRecord | CbCountRecord | CbQuestionRecord | CbEndRecord

// --- scoring ----------------------------------------------------------------------------

export type CbReport3 = "yes" | "no" | "skipped"
export type CbShape3 = CbShapeAnswer | "skipped"
export type CbSeen4 = CbSeenAnswer | "skipped"
export type CbFamiliarity = CbFamiliarityAnswer | "skipped"

export function isCbShapeAnswer(value: unknown): value is CbShapeAnswer {
    return typeof value === "string" && (CB_SHAPE_ANSWERS as readonly string[]).includes(value)
}

// "noticed" in round 3: 100 = "yes" and then the cross; 0 = "yes" and another
// shape, or "no" (with any shape, skipped or none: "no" is an answer); null
// = "yes" without a shape, or no answer to question 1
export function cbNoticed3(report3: CbReport3 | null, shape3: CbShape3 | null): 100 | 0 | null {
    if (report3 === "no") return 0
    if (report3 !== "yes") return null
    if (shape3 === "cross") return 100
    return isCbShapeAnswer(shape3) ? 0 : null
}

// round 4: 100 = the cross; 0 = another shape or "nothing else"; null = skipped or missing
export function cbDetected4(seen4: CbSeen4 | null): 100 | 0 | null {
    if (seen4 === "cross") return 100
    return isCbShapeAnswer(seen4) || seen4 === "nothing" ? 0 : null
}

// the round-3 count within 50 % of the correct number (at 18: 9 to 27);
// null without a count
export function cbCountPlausible(count: number | null, trueCount: number | null): boolean | null {
    if (count === null || trueCount === null) return null
    return Math.abs(count - trueCount) <= CB_THRESHOLDS.PLAUSIBLE_SHARE * trueCount
}

export interface CbReasonInput {
    repeat: boolean
    deviceSeenBefore: boolean
    round3Status: "complete" | "disturbed" | "notReached"
    aborted: boolean
    report3: CbReport3 | null
    shape3: CbShape3 | null
    seen4: CbSeen4 | null
    countPlausible3: boolean | null
    familiarity: CbFamiliarity | null
}

// The comparison rule: the first reason that applies, or null (in the comparison)
export function cbReasonOf(input: CbReasonInput): CbReason | null {
    if (input.repeat) return "repeat"
    if (input.deviceSeenBefore) return "seenOnDevice"
    if (input.round3Status === "notReached") return "round3NotReached"
    if (input.round3Status === "disturbed") return "round3Disturbed"
    // ended with "End task" before the answers on round 3 were complete: no
    // answer to question 1 yet, or "yes" and no shape yet (never shown as an
    // implausible count)
    if (input.aborted && (input.report3 === null || (input.report3 === "yes" && input.shape3 === null))) return "endedEarly"
    if (input.seen4 !== null && input.seen4 !== "skipped" && input.seen4 !== "cross") return "round4Missed"
    if (input.countPlausible3 === false) return "countImplausible"
    if (input.report3 !== "yes" && input.report3 !== "no") return "noAnswer"
    if (input.report3 === "yes" && !isCbShapeAnswer(input.shape3)) return "noAnswer"
    if (input.familiarity === "yes") return "familiar"
    return null
}

// --- the summary ------------------------------------------------------------------------

export interface CountingBouncesSummary {
    uiLanguage: CbLanguage | null
    materialVersion: string | null
    generatorVersion: string | null
    seed: number | null
    countedColour: CbColour | null
    crossDirection: CbDirection | null
    viewport: string | null
    wakeLockApi: boolean | null
    trueCount1: number | null
    trueCount2: number | null
    trueCount3: number | null
    count1: number | null
    count2: number | null
    count3: number | null
    countError3: number | null
    countPlausible3: boolean | null
    report3: CbReport3 | null
    shape3: CbShape3 | null
    shapeOrder3: string | null
    noticed3: 100 | 0 | null
    msReport3: number | null
    seen4: CbSeen4 | null
    shapeOrder4: string | null
    detected4: 100 | 0 | null
    familiarity: CbFamiliarity | null
    deviceSeenBefore: boolean
    round3Status: "complete" | "disturbed" | "notReached"
    round3DisturbReason: CbDisturbReason | null
    restarts: number
    inMain: boolean
    notInMainReason: CbReason | null
    repeat: boolean
    qualityExclude: boolean
    aborted: boolean
    abortPhase: CbAbortPhase | null
    skipped: boolean
    studyInterrupted: boolean
    complete: boolean
    frameMs: number | null
    longFrames3: number | null
    maxGapCrossMs: number | null
    crossShownMs: number | null
    blurs: number
    durationSec: number | null
    suspectCount: number
    timeoutRate: number
}

// the specification's keys in its order, without reducedMotion: the device's
// reduced-motion setting stays in the run's own record and is not reported
// (privacy audit 2026-11, the owner's decision); 46 keys
export const CB_SUMMARY_KEYS: ReadonlyArray<keyof CountingBouncesSummary> = [
    "uiLanguage", "materialVersion", "generatorVersion", "seed", "countedColour", "crossDirection", "viewport", "wakeLockApi",
    "trueCount1", "trueCount2", "trueCount3", "count1", "count2", "count3", "countError3", "countPlausible3",
    "report3", "shape3", "shapeOrder3", "noticed3", "msReport3", "seen4", "shapeOrder4", "detected4", "familiarity", "deviceSeenBefore",
    "round3Status", "round3DisturbReason", "restarts", "inMain", "notInMainReason", "repeat", "qualityExclude", "aborted", "abortPhase",
    "skipped", "studyInterrupted", "complete", "frameMs", "longFrames3", "maxGapCrossMs", "crossShownMs", "blurs", "durationSec", "suspectCount", "timeoutRate"
]

const isRecord = (value: unknown): value is CbRecord => typeof value === "object" && value !== null && typeof (value as { kind?: unknown }).kind === "string"
const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)
const oneDecimal = (value: number | null): number | null => (value === null ? null : Math.round(value * 10) / 10)

function lastOf<T extends CbRecord>(records: readonly CbRecord[], matches: (record: CbRecord) => record is T): T | null {
    for (let index = records.length - 1; index >= 0; index--) {
        const record = records[index]
        if (matches(record)) return record
    }
    return null
}

function questionAnswer(records: readonly CbRecord[], id: CbQuestionId): CbQuestionRecord | null {
    return lastOf(records, (record): record is CbQuestionRecord => record.kind === "question" && record.id === id)
}

function durationOf(end: CbEndRecord | null): number | null {
    if (!end) return null
    const start = Date.parse(end.startedAtIso)
    const stop = Date.parse(end.endedAtIso)
    return Number.isFinite(start) && Number.isFinite(stop) && stop >= start ? Math.round((stop - start) / 1000) : null
}

export function computeCountingBouncesSummary(input: readonly unknown[]): CountingBouncesSummary {
    const records = (Array.isArray(input) ? input : []).filter(isRecord)
    const end = lastOf(records, (record): record is CbEndRecord => record.kind === "end")
    const rounds = records.filter((record): record is CbRoundRecord => record.kind === "round")
    const trueCountOf = (round: CbRound): number | null => {
        const record = rounds.find((item) => item.round === round)
        return record && finite(record.trueCount) ? record.trueCount : null
    }
    const countOf = (round: 1 | 2 | 3): number | null => {
        const record = lastOf(records, (item): item is CbCountRecord => item.kind === "count" && item.round === round)
        return record && finite(record.value) ? record.value : null
    }
    // the attempt of round 3 that counts: its last one that was not restarted
    const round3 = lastOf(records, (item): item is CbRoundRecord => item.kind === "round" && item.round === 3 && item.status !== "restarted")
    const round3Status: CountingBouncesSummary["round3Status"] = round3?.status === "disturbed" ? "disturbed" : round3?.status === "complete" ? "complete" : "notReached"

    const trueCount3 = trueCountOf(3)
    const count3 = countOf(3)
    const countError3 = count3 !== null && trueCount3 !== null ? count3 - trueCount3 : null
    const countPlausible3 = cbCountPlausible(count3, trueCount3)

    const reportRecord = questionAnswer(records, "report3")
    const report3: CbReport3 | null = reportRecord ? (reportRecord.answer === "yes" || reportRecord.answer === "no" ? reportRecord.answer : "skipped") : null
    const shapeRecord = questionAnswer(records, "shape3")
    const shape3: CbShape3 | null = shapeRecord ? (isCbShapeAnswer(shapeRecord.answer) ? shapeRecord.answer : "skipped") : null
    const seenRecord = questionAnswer(records, "seen4")
    const seen4: CbSeen4 | null = seenRecord ? (isCbShapeAnswer(seenRecord.answer) || seenRecord.answer === "nothing" ? seenRecord.answer : "skipped") : null
    const familiarityRecord = questionAnswer(records, "familiarity")
    const familiarity: CbFamiliarity | null = familiarityRecord
        ? (familiarityRecord.answer === "yes" || familiarityRecord.answer === "no" || familiarityRecord.answer === "unsure" ? familiarityRecord.answer : "skipped")
        : null

    const repeat = end?.repeat === true
    const deviceSeenBefore = end?.deviceSeenBefore === true
    const aborted = end?.aborted === true
    const noticed3 = cbNoticed3(report3, shape3)
    const reason = cbReasonOf({ repeat, deviceSeenBefore, round3Status, aborted, report3, shape3, seen4, countPlausible3, familiarity })
    const inMain = reason === null && noticed3 !== null
    const crossShown = round3 && finite(round3.crossFirstMs) && finite(round3.crossLastMs) ? Math.round(round3.crossLastMs - round3.crossFirstMs) : null
    const hasCount = records.some((record) => record.kind === "count")

    return {
        uiLanguage: end?.uiLanguage === "de" || end?.uiLanguage === "en" ? end.uiLanguage : null,
        materialVersion: end ? end.materialVersion ?? CB_MATERIAL_VERSION : null,
        generatorVersion: end ? end.generatorVersion ?? CB_GENERATOR_VERSION : null,
        seed: end && isSeed(end.seed) ? end.seed : null,
        countedColour: end && isCbColour(end.countedColour) ? end.countedColour : null,
        crossDirection: end && isCbDirection(end.crossDirection) ? end.crossDirection : null,
        viewport: end && typeof end.viewport === "string" ? end.viewport.slice(0, 40) : null,
        wakeLockApi: end ? end.wakeLockApi === true : null,
        trueCount1: trueCountOf(1),
        trueCount2: trueCountOf(2),
        trueCount3,
        count1: countOf(1),
        count2: countOf(2),
        count3,
        countError3,
        countPlausible3,
        report3,
        shape3,
        shapeOrder3: shapeRecord?.order ?? null,
        noticed3,
        msReport3: reportRecord && finite(reportRecord.ms) ? Math.round(reportRecord.ms) : null,
        seen4,
        shapeOrder4: seenRecord?.order ?? null,
        detected4: cbDetected4(seen4),
        familiarity,
        deviceSeenBefore,
        round3Status,
        round3DisturbReason: round3Status === "disturbed" ? round3?.interruption ?? null : null,
        restarts: rounds.filter((record) => record.status === "restarted").length,
        inMain,
        notInMainReason: inMain ? null : reason ?? "noAnswer",
        repeat,
        qualityExclude: repeat,
        aborted,
        abortPhase: aborted ? end?.abortPhase ?? null : null,
        skipped: aborted && !hasCount,
        studyInterrupted: round3Status === "disturbed",
        complete: familiarity !== null,
        frameMs: round3 && finite(round3.frameMs) ? oneDecimal(round3.frameMs) : null,
        longFrames3: round3 && finite(round3.longFrames) ? round3.longFrames : null,
        maxGapCrossMs: round3 && finite(round3.maxGapCrossMs) ? oneDecimal(round3.maxGapCrossMs) : null,
        crossShownMs: crossShown,
        blurs: rounds.reduce((sum, record) => sum + (finite(record.blurs) ? record.blurs : 0), 0),
        durationSec: durationOf(end),
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- Wilson and Newcombe (the class view's lines) --------------------------------------

// the platform's z (instructorPresenter.ts, buildProportionMetric), so a
// line under the comparison and the comparison itself agree to the last digit
export const CB_WILSON_Z = 1.959964

export interface CbShare {
    // percent
    mean: number
    ciLow: number
    ciHigh: number
    count: number
}

// The share of 100s among `count` values of 0 or 100 with its Wilson interval,
// computed exactly as the platform does (a single value: a point interval)
export function cbWilson(hits: number, count: number): CbShare | null {
    if (!Number.isInteger(hits) || !Number.isInteger(count) || count <= 0 || hits < 0 || hits > count) return null
    const mean = (100 * hits) / count
    if (count === 1) return { mean, ciLow: mean, ciHigh: mean, count }
    const share = Math.min(1, Math.max(0, mean / 100))
    const z2 = CB_WILSON_Z * CB_WILSON_Z
    const centre = (share + z2 / (2 * count)) / (1 + z2 / count)
    const halfWidth = (CB_WILSON_Z / (1 + z2 / count)) * Math.sqrt((share * (1 - share)) / count + z2 / (4 * count * count))
    return {
        mean,
        ciLow: 100 * Math.max(0, Math.min(share, centre - halfWidth)),
        ciHigh: 100 * Math.min(1, Math.max(share, centre + halfWidth)),
        count
    }
}

// Newcombe's hybrid score interval for second minus first, in points
export function cbNewcombe(first: CbShare, second: CbShare): { estimate: number; ciLow: number; ciHigh: number } {
    const estimate = second.mean - first.mean
    return {
        estimate,
        ciLow: estimate - Math.sqrt(((second.mean - second.ciLow) ** 2) + ((first.ciHigh - first.mean) ** 2)),
        ciHigh: estimate + Math.sqrt(((second.ciHigh - second.mean) ** 2) + ((first.mean - first.ciLow) ** 2))
    }
}

// a value as the dashboard shows a signed whole number of points: "+45",
// "-3", "0" (no sign on a value that rounds to zero)
export function cbSignedWhole(value: number): string {
    const digits = Math.abs(value).toFixed(0)
    if (Number(value.toFixed(0)) === 0) return digits
    return value > 0 ? `+${digits}` : `-${digits}`
}

// --- the rehearsal ("Simulate class") ----------------------------------------------------

// the specification's simulation rates (assumptions of the simulation, not
// an expected class pattern)
export const CB_SIMULATION = {
    familiarity: { yes: 0.3, no: 0.58, unsure: 0.1, skipped: 0.02 },
    round3: {
        white: { yesCross: 0.25, yesOther: 0.05, noCross: 0.17, noOther: 0.49, noNone: 0.02, skipped: 0.02 },
        black: { yesCross: 0.82, yesOther: 0.04, noCross: 0.03, noOther: 0.08, noNone: 0.01, skipped: 0.02 },
        familiar: { yesCross: 0.88, yesOther: 0.03, noCross: 0.02, noOther: 0.05, noNone: 0, skipped: 0.02 }
    },
    round4: { cross: 0.94, other: 0.02, nothing: 0.03, skipped: 0.01 },
    trueCount: { min: 17, max: 20 },
    countSd: 2,
    farOff: 0.04,
    disturbed: 0.02,
    deviceSeen: 0.02,
    endedEarly: 0.01,
    frames: [{ ms: 16.7, share: 0.6 }, { ms: 8.3, share: 0.3 }, { ms: 33.3, share: 0.1 }]
} as const

export type CbRound3Pattern = keyof typeof CB_SIMULATION.round3.white

function pick<Key extends string>(random: () => number, table: Readonly<Record<Key, number>>): Key {
    const entries = Object.entries(table) as Array<[Key, number]>
    let draw = random()
    for (const [key, share] of entries) {
        if (draw < share) return key
        draw -= share
    }
    return entries[entries.length - 1][0]
}

function normal(random: () => number): number {
    const first = 1 - random()
    const second = random()
    return Math.sqrt(-2 * Math.log(first)) * Math.cos(2 * Math.PI * second)
}

const OTHER_SHAPES: readonly CbShapeAnswer[] = CB_SHAPE_ANSWERS.filter((shape) => shape !== "cross")

// One simulated run as records, scored afterwards by the task's own summary;
// the generator is not called (20,000 persons stay fast): the correct numbers
// are drawn from 17-20
export function simulateCountingBouncesRecords(random: () => number, options: { countedColour: CbColour; uiLanguage: CbLanguage; viewport?: string | null }): CbRecord[] {
    const startMs = Date.parse("2026-11-01T10:00:00.000Z")
    let clock = startMs
    const iso = (advanceMs: number) => {
        clock += advanceMs
        return new Date(clock).toISOString()
    }
    const familiarity = pick(random, CB_SIMULATION.familiarity)
    const disturbed = random() < CB_SIMULATION.disturbed
    const deviceSeen = random() < CB_SIMULATION.deviceSeen
    const endedEarly = random() < CB_SIMULATION.endedEarly
    let frameDraw = random()
    let frameMs: number = CB_SIMULATION.frames[0].ms
    for (const frame of CB_SIMULATION.frames) {
        if (frameDraw < frame.share) {
            frameMs = frame.ms
            break
        }
        frameDraw -= frame.share
    }
    const seed = drawSeed(random)
    const orders = { 3: cbShapeOrder(seed, 3).join(","), 4: cbShapeOrder(seed, 4).join(",") }
    const records: CbRecord[] = []
    const roundRecord = (round: CbRound, trueCount: number, status: CbRoundStatus, interruption: CbDisturbReason | null = null): CbRoundRecord => {
        const withCross = round >= 3
        const interruptedAtMs = interruption ? Math.round(5000 + 5000 * random()) : null
        return {
            kind: "round", round, attempt: 1, status, trueCount, fallback: false,
            frameMs, frames: Math.round(MOTION_MS / frameMs), longFrames: 0, maxGapMs: frameMs,
            maxGapCrossMs: withCross ? frameMs : null,
            crossFirstMs: withCross ? CB_TIMING.CROSS_FROM_MS + frameMs * random() : null,
            crossLastMs: withCross ? (interruptedAtMs ?? CB_TIMING.CROSS_UNTIL_MS - frameMs * random()) : null,
            interruption, interruptedAtMs, blurs: 0, timestampIso: iso(20000)
        }
    }
    const countOf = (trueCount: number): number => {
        const value = random() < CB_SIMULATION.farOff
            ? Math.round(trueCount * (random() < 0.5 ? 0.3 : 2))
            : Math.round(trueCount + CB_SIMULATION.countSd * normal(random))
        return Math.min(99, Math.max(0, value))
    }
    const trueCounts = [1, 2, 3, 4].map(() => CB_SIMULATION.trueCount.min + Math.floor(random() * (CB_SIMULATION.trueCount.max - CB_SIMULATION.trueCount.min + 1)))
    const end = (aborted: boolean, abortPhase: CbAbortPhase | null): CbEndRecord => ({
        kind: "end", uiLanguage: options.uiLanguage, materialVersion: CB_MATERIAL_VERSION, generatorVersion: CB_GENERATOR_VERSION, seed,
        countedColour: options.countedColour, crossDirection: cbCrossDirection(seed), deviceSeenBefore: deviceSeen, repeat: false,
        wakeLockApi: true, reducedMotion: false, viewport: options.viewport ?? null, aborted, abortPhase,
        startedAtIso: new Date(startMs).toISOString(), endedAtIso: iso(1500)
    })
    for (const round of [1, 2] as const) {
        records.push(roundRecord(round, trueCounts[round - 1], "complete"))
        records.push({ kind: "count", round, value: countOf(trueCounts[round - 1]), ms: Math.round(3000 + 6000 * random()), timestampIso: iso(5000) })
    }
    if (disturbed) {
        records.push(roundRecord(3, trueCounts[2], "disturbed", "hidden"))
    } else {
        records.push(roundRecord(3, trueCounts[2], "complete"))
    }
    if (endedEarly) {
        records.push(end(true, disturbed ? "interrupted" : "count3"))
        return records
    }
    if (!disturbed) records.push({ kind: "count", round: 3, value: countOf(trueCounts[2]), ms: Math.round(3000 + 6000 * random()), timestampIso: iso(5000) })
    const row = familiarity === "yes" ? CB_SIMULATION.round3.familiar : CB_SIMULATION.round3[options.countedColour]
    const pattern = pick(random, row)
    const otherShape = () => OTHER_SHAPES[Math.min(OTHER_SHAPES.length - 1, Math.floor(random() * OTHER_SHAPES.length))]
    const report = pattern === "skipped" ? "skipped" : pattern.startsWith("yes") ? "yes" : "no"
    const shape = pattern === "yesCross" || pattern === "noCross" ? "cross"
        : pattern === "yesOther" || pattern === "noOther" ? otherShape()
            : pattern === "noNone" ? "skipped"
                : CB_SHAPE_ANSWERS[Math.min(3, Math.floor(random() * 4))]
    records.push({ kind: "question", id: "report3", answer: report, order: null, ms: Math.round(2000 + 7000 * random()), timestampIso: iso(6000) })
    records.push({ kind: "question", id: "shape3", answer: shape, order: orders[3], ms: Math.round(2000 + 7000 * random()), timestampIso: iso(6000) })
    records.push(roundRecord(4, trueCounts[3], "complete"))
    const seen = pick(random, CB_SIMULATION.round4)
    const seen4 = seen === "other" ? otherShape() : seen
    records.push({ kind: "question", id: "seen4", answer: seen4, order: orders[4], ms: Math.round(2000 + 6000 * random()), timestampIso: iso(6000) })
    records.push({ kind: "question", id: "familiarity", answer: familiarity, order: null, ms: Math.round(2000 + 6000 * random()), timestampIso: iso(6000) })
    records.push(end(false, null))
    return records
}

// Rehearsal: a fresh run of the colour the session assigned (applied to the
// variant before this runs) in the seed's interface language, scored by the
// task's own summary, so every count, answer, reason and the comparison agree
export function reconcileSimulatedCountingBouncesSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const countedColour: CbColour = isCbColour(variant.countedColour) ? variant.countedColour : isCbColour(seed.countedColour) ? seed.countedColour : random() < 0.5 ? CB_COLOURS[0] : CB_COLOURS[1]
    const uiLanguage: CbLanguage = seed.uiLanguage === "de" ? "de" : "en"
    const viewport = typeof seed.viewport === "string" ? seed.viewport : null
    return computeCountingBouncesSummary(simulateCountingBouncesRecords(random, { countedColour, uiLanguage, viewport })) as unknown as Record<string, unknown>
}
