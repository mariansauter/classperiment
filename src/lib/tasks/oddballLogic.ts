// Oddball task: rare and frequent shapes (oddball, v0.20.3; students see
// "Square or Diamond?"): the pure part shared by the runner (oddball.tsx),
// the presenter (oddballPresenter.ts), the rehearsal reconciler and the unit
// tests.
//
// The behavioural side of the oddball paradigm as a two-choice task: a
// filled square (F, the left field) or the same square turned by 45 degrees
// (J, the right field) in the middle of the stage. In each of two parts one
// shape is rare (16 of the 80 scored trials) and the other one frequent;
// part 2 swaps the roles, so the same shape is compared when rare and when
// frequent. Which shape is rare in part 1 is the server's counterbalance
// factor rareFirst. A part is 4 lead-in trials with the frequent shape (the
// cross durations 300-600 ms once each, recorded, never scored), then four
// segments of 20 scored trials with exactly 4 rare shapes (each cross
// duration once) and 16 frequent ones (each cross duration four times);
// never more than 2 rare shapes in a row, also across segments. Practice: 8
// trials, each shape 4 times with each cross duration once, at most 2 equal
// shapes in a row; a repeat round draws a new order. One seed per run.
//
// Scoring (the specification): a trial is valid (v) with the correct key and
// a rounded RT of 150-1500 ms from the shape's frame, without a technical
// fault. The precedence: technical (h hidden page, w window change, z window
// size / zoom / orientation / stage, by the cause detected first; u an
// irregular first frame of the shape) > a (too early: under 150 ms) > s (no
// answer with a rounded RT of at most 1500 ms) > e (the other key) > v. Per
// part the medians of the valid frequent and rare RTs (at least 40 and 10);
// the person's difference is the mean over both parts of median rare minus
// median frequent, stored as rtRare - rtFrequent (multiples of 0.25, exact).
// The two cells right after a change of shape count a scored trial whose
// previous trial in the part showed the other shape and was valid, without
// a pause mark on the trial itself. Error shares: e / (v + e + s). A missing
// value is never 0. Numbers: taskMetadata.ts (ODD_*).

import { FRAME_MS_RANGE } from "./frameTiming"
import { tQuantile975 } from "./statUtils"
import {
    ODD_FALLBACK_FRAME_MS,
    ODD_FIXATION_MS,
    ODD_GENERATOR_VERSION,
    ODD_MATERIAL_VERSION,
    ODD_STRUCTURE,
    ODD_THRESHOLDS,
    ODD_TIMING,
    oddballQualifies
} from "./taskMetadata"
import { arrangeSequence, drawSeed, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"
import { numberTag } from "../locale"

// --- design ------------------------------------------------------------------------

export type OddShape = "square" | "diamond"
export type OddSegment = "practice" | "part1" | "part2"
export type OddPart = 1 | 2
// practice: a practice trial; leadIn: trials 1-4 of a part (the frequent
// shape, never scored); rare / frequent: the scored trials 5-84
export type OddKind = "practice" | "leadIn" | "rare" | "frequent"
export type OddFixIndex = 0 | 1 | 2 | 3
export const ODD_SEGMENTS: readonly OddSegment[] = ["practice", "part1", "part2"]
export const ODD_FIX_INDICES: readonly OddFixIndex[] = [0, 1, 2, 3]

export function isOddShape(value: unknown): value is OddShape {
    return value === "square" || value === "diamond"
}

export function otherShape(shape: OddShape): OddShape {
    return shape === "square" ? "diamond" : "square"
}

// the rare shape of a part: part 1 the server's rareFirst, part 2 the other one
export function rareShapeOf(rareFirst: OddShape, part: OddPart): OddShape {
    return part === 1 ? rareFirst : otherShape(rareFirst)
}

// a part's shape for a kind (lead-in and frequent: the frequent shape)
export function shapeOfKind(rareFirst: OddShape, part: OddPart, kind: "leadIn" | "rare" | "frequent"): OddShape {
    const rare = rareShapeOf(rareFirst, part)
    return kind === "rare" ? rare : otherShape(rare)
}

export function partOfSegment(segment: OddSegment): OddPart | null {
    return segment === "part1" ? 1 : segment === "part2" ? 2 : null
}

export function segmentOfPart(part: OddPart): OddSegment {
    return part === 1 ? "part1" : "part2"
}

// the correct field of a shape: 0 = F / left = square, 1 = J / right = diamond
export function fieldOfShape(shape: OddShape): 0 | 1 {
    return shape === "square" ? 0 : 1
}

export function shapeOfField(index: number): OddShape {
    return index === 1 ? "diamond" : "square"
}

// a random rare shape for part 1 where no server assigned one (/try)
export function drawOddRareFirst(random: () => number = Math.random): OddShape {
    return random() < 0.5 ? "square" : "diamond"
}

export function fixationMsOf(index: OddFixIndex): number {
    return ODD_FIXATION_MS[index]
}

// --- the plan ----------------------------------------------------------------------

export interface OddPlannedTrial {
    kind: OddKind
    shape: OddShape
    fixIndex: OddFixIndex
}

export interface OddPlan {
    seed: number
    generatorVersion: string
    rareFirst: OddShape
    // the practice round and the repeat round (8 trials each)
    practice: [OddPlannedTrial[], OddPlannedTrial[]]
    // per part 84 trials: 4 lead-in, then 80 scored
    parts: [OddPlannedTrial[], OddPlannedTrial[]]
}

// the items of a part before the shapes are set (the kind and the cross)
interface PartItem {
    kind: "leadIn" | "rare" | "frequent"
    fixIndex: OddFixIndex
}

// practice: at most 2 equal shapes in a row
export const ODD_PRACTICE_CONSTRAINTS: SequenceConstraints<OddPlannedTrial> = {
    runs: [{ value: (trial) => trial.shape, maxRun: ODD_STRUCTURE.PRACTICE_MAX_RUN }]
}

// a part: never a third rare shape in a row; runs of the frequent shape are
// free (an `accept` rule rather than a `runs` constraint, which would limit
// them as well)
export function acceptsRare(placed: ReadonlyArray<{ kind: OddKind }>, candidate: { kind: OddKind }): boolean {
    if (candidate.kind !== "rare") return true
    const run = ODD_STRUCTURE.MAX_RARE_RUN
    if (placed.length < run) return true
    for (let back = 1; back <= run; back++) {
        if (placed[placed.length - back].kind !== "rare") return true
    }
    return false
}

export const ODD_PART_CONSTRAINTS: SequenceConstraints<PartItem> = {
    accept: (placed, candidate) => acceptsRare(placed, candidate)
}

function drawPractice(random: () => number): OddPlannedTrial[] {
    const items: OddPlannedTrial[] = (["square", "diamond"] as const).flatMap((shape) => ODD_FIX_INDICES.map((fixIndex) => ({ kind: "practice" as const, shape, fixIndex })))
    let order = arrangeSequence(items, ODD_PRACTICE_CONSTRAINTS, random)
    for (let attempt = 0; attempt < 20 && !satisfiesConstraints(order, ODD_PRACTICE_CONSTRAINTS); attempt++) {
        order = arrangeSequence(items, ODD_PRACTICE_CONSTRAINTS, random)
    }
    return order.map((trial) => ({ ...trial }))
}

function drawPart(random: () => number): PartItem[] {
    // the lead-in: the four cross durations once each, in random order
    const leadIn = arrangeSequence<PartItem>(ODD_FIX_INDICES.map((fixIndex) => ({ kind: "leadIn", fixIndex })), {}, random)
    const placed: PartItem[] = leadIn.map((item) => ({ ...item }))
    const segmentItems: PartItem[] = [
        ...ODD_FIX_INDICES.map((fixIndex) => ({ kind: "rare" as const, fixIndex })),
        ...ODD_FIX_INDICES.flatMap((fixIndex) => [0, 1, 2, 3].map(() => ({ kind: "frequent" as const, fixIndex })))
    ]
    for (let segment = 0; segment < ODD_STRUCTURE.SEGMENTS_PER_PART; segment++) {
        let order = arrangeSequence(segmentItems, ODD_PART_CONSTRAINTS, random, { prefix: placed })
        for (let attempt = 0; attempt < 20 && !satisfiesConstraints(order, ODD_PART_CONSTRAINTS, placed); attempt++) {
            order = arrangeSequence(segmentItems, ODD_PART_CONSTRAINTS, random, { prefix: placed })
        }
        placed.push(...order.map((item) => ({ ...item })))
    }
    return placed
}

// The whole plan of one run from one seed (generator oddball-gen-1), drawn in
// this order: the sub-seeds of practice round 1, practice round 2, part 1 and
// part 2. The kinds and crosses do not depend on rareFirst; the shapes follow
// from the kind, the part and rareFirst.
export function buildOddballPlan(seed: number, rareFirst: OddShape): OddPlan {
    const random = seededRandom(seed)
    const seeds = [drawSeed(random), drawSeed(random), drawSeed(random), drawSeed(random)]
    const part = (index: 0 | 1): OddPlannedTrial[] => drawPart(seededRandom(seeds[2 + index])).map((item) => ({
        kind: item.kind,
        fixIndex: item.fixIndex,
        shape: shapeOfKind(rareFirst, index === 0 ? 1 : 2, item.kind)
    }))
    return {
        seed,
        generatorVersion: ODD_GENERATOR_VERSION,
        rareFirst,
        practice: [drawPractice(seededRandom(seeds[0])), drawPractice(seededRandom(seeds[1]))],
        parts: [part(0), part(1)]
    }
}

// a segment's planned trial (practice: round 1 or 2)
export function oddPlanTrial(plan: OddPlan, segment: OddSegment, index: number, round = 1): OddPlannedTrial | null {
    if (segment === "practice") return plan.practice[round === 2 ? 1 : 0][index] ?? null
    return plan.parts[segment === "part1" ? 0 : 1][index] ?? null
}

// --- frames ------------------------------------------------------------------------

// the steps of a trial's frame sequence (useFrameTiming): the cross for its
// planned duration, the shape for one frame (so that its first frame
// interval is logged) and the open hold until the answer or the time limit
export type OddSequenceStep = "fixation" | "shape" | "hold"

export interface OddFrameLog {
    onsets: Partial<Record<OddSequenceStep, number>>
    intervals: Partial<Record<OddSequenceStep, number[]>>
}

// The irregular-frame rule u: the shape's first frame interval (from its
// frame t0 to the next frame, log.intervals.shape[0]) longer than 1.5
// median frames of the last measurement. When the trial ended before that
// frame came, the time from t0 to the end (the rounded RT or 1500 ms) is a
// lower bound of the interval and gives u when it exceeds 1.5 median frames.
// A long interval during the cross only lengthens the cross: never u.
export function oddFrameFault(log: OddFrameLog, frameMs: number, endMs: number | null): { fault: boolean; shapeIntervalMs: number | null } {
    const onset = log.onsets.shape
    if (typeof onset !== "number" || !Number.isFinite(onset)) return { fault: false, shapeIntervalMs: null }
    const limit = ODD_THRESHOLDS.FRAME_STALL_FACTOR * frameMs
    const first = (log.intervals.shape ?? []).find((value) => Number.isFinite(value))
    if (typeof first === "number") return { fault: first > limit, shapeIntervalMs: first }
    return { fault: typeof endMs === "number" && Number.isFinite(endMs) && endMs > limit, shapeIntervalMs: null }
}

// the frame time the u rule uses: a plausible measured median, else 1000/60
export function usableOddFrameMs(frameMs: number | null | undefined): number {
    return typeof frameMs === "number" && Number.isFinite(frameMs) && frameMs >= FRAME_MS_RANGE.min && frameMs <= FRAME_MS_RANGE.max ? frameMs : ODD_FALLBACK_FRAME_MS
}

// --- trials ------------------------------------------------------------------------

export type OddStatus = "v" | "e" | "s" | "a" | "h" | "w" | "z" | "u"
export type OddInterruption = "h" | "w" | "z"
export const ODD_STATUSES: readonly OddStatus[] = ["v", "e", "s", "a", "h", "w", "z", "u"]
export const ODD_TECHNICAL: readonly OddStatus[] = ["h", "w", "z", "u"]
export type OddInput = "key" | "mouse" | "touch" | "pen" | "assistive"
// the order of the input counts (inputMethods): key | mouse | touch | pen | assistive
export const ODD_INPUTS: readonly OddInput[] = ["key", "mouse", "touch", "pen", "assistive"]
export const ODD_INPUT_CODES: Record<OddInput, string> = { key: "k", mouse: "m", touch: "t", pen: "p", assistive: "x" }
const INPUT_BY_CODE: Record<string, OddInput> = { k: "key", m: "mouse", t: "touch", p: "pen", x: "assistive" }

export function isOddTechnical(status: OddStatus): boolean {
    return status === "h" || status === "w" || status === "z" || status === "u"
}

// mouse (a touchpad reports itself as one) and pen are pointers; touch and assistive technology are not
export function isOddPointer(method: OddInput | null): boolean {
    return method === "mouse" || method === "pen"
}

// the first answer from the shape's frame: the shape answered, how, and its
// time from t0 (unrounded; the rules use the rounded value)
export interface OddAnswer {
    shape: OddShape
    method: OddInput
    rtMs: number
}

// The status and the answer fields of one trial (pure, so the rules are
// tested): the precedence technical (h, w, z by the cause detected first,
// then u) > a > s > e > v. RT is rounded to whole ms before every rule; an
// answer with a rounded RT over 1500 ms counts as none (s). A u trial keeps
// the answer it got, unscored.
export function classifyOddTrial(input: {
    shape: OddShape
    answer: OddAnswer | null
    interruption: OddInterruption | null
    frameFault: boolean
}): { status: OddStatus; response: OddShape | null; method: OddInput | null; rtMs: number | null } {
    const { answer } = input
    const roundedRt = answer && Number.isFinite(answer.rtMs) ? Math.max(0, Math.round(answer.rtMs)) : null
    const answered = answer !== null && roundedRt !== null && roundedRt <= ODD_THRESHOLDS.MAX_RT_MS
    const fields = answered && answer
        ? { response: answer.shape, method: answer.method, rtMs: roundedRt }
        : { response: null, method: null, rtMs: null }
    if (input.interruption) return { status: input.interruption, ...fields }
    if (input.frameFault) return { status: "u", ...fields }
    if (!answered || roundedRt === null || !answer) return { status: "s", response: null, method: null, rtMs: null }
    if (roundedRt < ODD_THRESHOLDS.MIN_RT_MS) return { status: "a", ...fields }
    if (answer.shape !== input.shape) return { status: "e", ...fields }
    return { status: "v", ...fields }
}

export interface OddTrial {
    kind: "trial"
    segment: OddSegment
    // a practice trial: the platform's trial count (countCompletedTrials, the
    // result page's "Trials" and quality.completedTrials) leaves it out
    isPractice: boolean
    // 1 or 2 in the practice (the repeat round), 0 in the main part
    round: number
    // 0-based within its segment's plan
    index: number
    trialKind: OddKind
    shape: OddShape
    fixIndex: OddFixIndex
    status: OddStatus
    // the shape answered, how, and the rounded RT (null without an answer)
    response: OddShape | null
    method: OddInput | null
    rtMs: number | null
    // the first main trial after a pause within the part (the pause mark)
    pauseMark: boolean
    // presses during the cross (ignored)
    earlyPresses: number
    // the median frame the u rule used, and the shape's first frame interval
    frameMs: number
    shapeIntervalMs: number | null
}

export interface OddTrialRecordInput {
    segment: OddSegment
    round: number
    index: number
    planned: OddPlannedTrial
    pauseMark: boolean
    // the first answer, null for the time limit or an interruption
    answer: OddAnswer | null
    interruption: OddInterruption | null
    log: OddFrameLog
    // the median frame of the last measurement (null: the fallback)
    frameMs: number | null
    earlyPresses: number
}

function rounded(value: number | null | undefined, digits: number): number | null {
    if (typeof value !== "number" || !Number.isFinite(value)) return null
    const result = Number(value.toFixed(digits))
    return result === 0 ? 0 : result
}

// One trial as its record (pure): the frame check of the shape's first
// frame (u), the classification, the answer as it came. Never replaced in
// the main part; an interrupted practice trial is shown again (the runner
// records both attempts; the summary keeps the last one per place).
export function buildOddTrialRecord(input: OddTrialRecordInput): OddTrial {
    const frameMs = usableOddFrameMs(input.frameMs)
    const endMs = input.answer && Number.isFinite(input.answer.rtMs)
        ? Math.max(0, Math.round(input.answer.rtMs))
        : input.interruption === null ? ODD_TIMING.RESPONSE_LIMIT_MS : null
    const check = input.interruption === null ? oddFrameFault(input.log, frameMs, endMs) : { fault: false, shapeIntervalMs: (input.log.intervals.shape ?? [])[0] ?? null }
    const classified = classifyOddTrial({ shape: input.planned.shape, answer: input.answer, interruption: input.interruption, frameFault: check.fault })
    const practice = input.segment === "practice"
    return {
        kind: "trial",
        segment: input.segment,
        isPractice: practice,
        round: practice ? (input.round === 2 ? 2 : 1) : 0,
        index: input.index,
        trialKind: input.planned.kind,
        shape: input.planned.shape,
        fixIndex: input.planned.fixIndex,
        status: classified.status,
        response: classified.response,
        method: classified.method,
        rtMs: classified.rtMs,
        pauseMark: !practice && input.pauseMark,
        earlyPresses: Math.max(0, Math.round(input.earlyPresses)),
        frameMs: rounded(frameMs, 3) ?? ODD_FALLBACK_FRAME_MS,
        shapeIntervalMs: rounded(check.shapeIntervalMs, 1)
    }
}

// --- tokens ------------------------------------------------------------------------
//
// Main part <k><i><st><m><rt>: k r (rare) | f (frequent) | l (lead-in),
// upper case R | F | L for the first trial after a pause within the part;
// i the cross index 0-3 (300/400/500/600 ms); st the status v | e | s | a |
// h | w | z | u; m the input k (key) | m (mouse) | t (touch) | p (pen) | x
// (assistive technology) | - (none); rt the whole ms of the first answer
// from t0 (also for e and a), x without an answer. Practice <s><i><st><m><rt>
// with s = q (square) | d (diamond). At most 8 characters; tokens are
// separated by ";".

function rtText(rtMs: number | null): string {
    return rtMs === null || !Number.isFinite(rtMs) ? "x" : String(Math.min(ODD_THRESHOLDS.MAX_RT_MS, Math.max(0, Math.round(rtMs))))
}

export function oddMainToken(trial: Pick<OddTrial, "trialKind" | "fixIndex" | "status" | "method" | "rtMs" | "pauseMark">): string {
    const letter = trial.trialKind === "rare" ? "r" : trial.trialKind === "frequent" ? "f" : "l"
    const kind = trial.pauseMark ? letter.toUpperCase() : letter
    const input = trial.method ? ODD_INPUT_CODES[trial.method] : "-"
    return `${kind}${trial.fixIndex}${trial.status}${input}${rtText(trial.rtMs)}`
}

export function oddPracticeToken(trial: Pick<OddTrial, "shape" | "fixIndex" | "status" | "method" | "rtMs">): string {
    const input = trial.method ? ODD_INPUT_CODES[trial.method] : "-"
    return `${trial.shape === "square" ? "q" : "d"}${trial.fixIndex}${trial.status}${input}${rtText(trial.rtMs)}`
}

export interface DecodedOddMainTrial {
    trialKind: "leadIn" | "rare" | "frequent"
    pauseMark: boolean
    fixIndex: OddFixIndex
    status: OddStatus
    method: OddInput | null
    rtMs: number | null
}

export interface DecodedOddPracticeTrial {
    shape: OddShape
    fixIndex: OddFixIndex
    status: OddStatus
    method: OddInput | null
    rtMs: number | null
}

const MAIN_TOKEN = /^([rflRFL])([0-3])([vesahwzu])([kmtpx-])(\d{1,4}|x)$/
const PRACTICE_TOKEN = /^([qd])([0-3])([vesahwzu])([kmtpx-])(\d{1,4}|x)$/

export function decodeOddMainToken(token: string): DecodedOddMainTrial | null {
    const match = MAIN_TOKEN.exec(token)
    if (!match) return null
    const letter = match[1]
    const lower = letter.toLowerCase()
    return {
        trialKind: lower === "r" ? "rare" : lower === "f" ? "frequent" : "leadIn",
        pauseMark: letter !== lower,
        fixIndex: Number(match[2]) as OddFixIndex,
        status: match[3] as OddStatus,
        method: INPUT_BY_CODE[match[4]] ?? null,
        rtMs: match[5] === "x" ? null : Number(match[5])
    }
}

export function decodeOddPracticeToken(token: string): DecodedOddPracticeTrial | null {
    const match = PRACTICE_TOKEN.exec(token)
    if (!match) return null
    return {
        shape: match[1] === "q" ? "square" : "diamond",
        fixIndex: Number(match[2]) as OddFixIndex,
        status: match[3] as OddStatus,
        method: INPUT_BY_CODE[match[4]] ?? null,
        rtMs: match[5] === "x" ? null : Number(match[5])
    }
}

// the keys of a part's two token strings
export const ODD_TRIAL_KEYS: Record<OddPart, readonly [string, string]> = { 1: ["trials1a", "trials1b"], 2: ["trials2a", "trials2b"] }

// the main trials of one part from its two strings, with their shapes (from
// the kind, the part and rareFirst)
export function decodeOddballPart(summary: Record<string, unknown>, part: OddPart): Array<DecodedOddMainTrial & { shape: OddShape }> {
    const rareFirst = isOddShape(summary.rareFirst) ? summary.rareFirst : "square"
    const decoded: Array<DecodedOddMainTrial & { shape: OddShape }> = []
    for (const key of ODD_TRIAL_KEYS[part]) {
        const text = typeof summary[key] === "string" ? (summary[key] as string) : ""
        if (!text) continue
        for (const token of text.split(";")) {
            const trial = decodeOddMainToken(token)
            if (trial) decoded.push({ ...trial, shape: shapeOfKind(rareFirst, part, trial.trialKind) })
        }
    }
    return decoded
}

// --- records -----------------------------------------------------------------------

export interface OddMeasurement {
    segment: OddSegment
    // the median frame (ms); null when two measurements gave no plausible
    // median and the section ran with 1000/60 ms
    frameMs: number | null
}

export type OddAbortPhase = "practice" | "practiceEnd" | "part1" | "break" | "part2" | "paused"

export interface OddEndRecord {
    kind: "end"
    // "Skip task" on the start screen
    skipped: boolean
    // "End task" confirmed, with the place it ended in
    endedEarly: boolean
    abortPhase: OddAbortPhase | null
    // a second run on this device in the session run (repeatMarker.ts)
    repeat: boolean
    seed: number
    generatorVersion: string
    materialVersion: string
    rareFirst: OddShape
    uiLanguage: string
    devicePixelRatio: number | null
    // window blurs outside the critical window (counted only)
    windowBlurs: number
    // from the runner's start screen to the end, whole seconds
    durationSec: number | null
    // the practice rounds begun (0-2; the summary counts a round once it
    // showed a trial)
    practiceRounds: number
    // every frame measurement in order (the last one of a section counts)
    measurements: OddMeasurement[]
}

export type OddRecord = OddTrial | OddEndRecord

export function isOddEndRecord(record: OddRecord): record is OddEndRecord {
    return (record as OddEndRecord).kind === "end"
}

// --- arithmetic --------------------------------------------------------------------

// the median of a list (null for none)
export function oddMedian(values: readonly number[]): number | null {
    const finite = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b)
    if (finite.length === 0) return null
    const middle = Math.floor(finite.length / 2)
    return finite.length % 2 === 1 ? finite[middle] : (finite[middle - 1] + finite[middle]) / 2
}

function fixed(value: number | null, digits: number): number | null {
    if (value === null || !Number.isFinite(value)) return null
    const result = Number(value.toFixed(digits))
    return result === 0 ? 0 : result
}

function percentOf(numerator: number, denominator: number): number | null {
    return denominator > 0 ? fixed((numerator / denominator) * 100, 1) : null
}

// a median of whole ms (a multiple of 0.5) as text: "460", "460.5"; x unset
function medianText(value: number | null): string {
    return value === null ? "x" : String(value)
}

function pipe(values: ReadonlyArray<number | string | null>): string {
    return values.map((value) => (value === null || (typeof value === "number" && !Number.isFinite(value)) ? "x" : String(value))).join("|")
}

// a "a|b|c" string back into numbers (null for x or garbage)
export function oddParsePipe(value: unknown, length: number): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "" || part === "x") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

// The main input of a run from its first answers (key, mouse, touch, pen,
// assistive; S = their sum): "pointer" when more than one answer in ten came
// by mouse, touchpad or pen (10 x (mouse + pen) > S), else "keys" when at
// least nine in ten came by key (10 x key >= 9 x S), else "touch" likewise,
// else "mixed"; null without any answer. Whole numbers only (no rounding)
export type OddInputMain = "pointer" | "keys" | "touch" | "mixed"
export function oddInputMain(counts: readonly number[]): OddInputMain | null {
    const [key, mouse, touch, pen, assistive] = ODD_INPUTS.map((_, index) => Math.max(0, Math.round(counts[index] ?? 0)))
    const total = key + mouse + touch + pen + assistive
    if (total === 0) return null
    if (ODD_THRESHOLDS.POINTER_DIVISOR * (mouse + pen) > total) return "pointer"
    if (10 * key >= ODD_THRESHOLDS.MAIN_INPUT_TENTHS * total) return "keys"
    if (10 * touch >= ODD_THRESHOLDS.MAIN_INPUT_TENTHS * total) return "touch"
    return "mixed"
}

// --- scoring of the parts (records and tokens alike) ---------------------------------

// what the scoring needs of a main trial
export interface OddScoringTrial {
    trialKind: OddKind
    shape: OddShape
    status: OddStatus
    rtMs: number | null
    pauseMark: boolean
    method?: OddInput | null
}

export interface OddPartScores {
    // the medians of the valid frequent and rare RTs (null under the thresholds)
    frequent: number | null
    rare: number | null
    validFrequent: number
    validRare: number
    // v + e + s and e of the frequent and the rare scored trials
    countedFrequent: number
    wrongFrequent: number
    countedRare: number
    wrongRare: number
    // the valid RTs of the two cells right after a change of shape
    rareAfterChange: number[]
    frequentAfterChange: number[]
}

const isScored = (trial: { trialKind: OddKind }) => trial.trialKind === "rare" || trial.trialKind === "frequent"

// One part's scores from its main trials in presentation order (lead-in
// included: it is the previous trial of the first scored one)
export function scoreOddballPart(trials: readonly OddScoringTrial[]): OddPartScores {
    const validRts = (kind: "rare" | "frequent") => trials.filter((trial) => trial.trialKind === kind && trial.status === "v" && trial.rtMs !== null).map((trial) => trial.rtMs as number)
    const frequentRts = validRts("frequent")
    const rareRts = validRts("rare")
    const counted = (kind: "rare" | "frequent") => trials.filter((trial) => trial.trialKind === kind && (trial.status === "v" || trial.status === "e" || trial.status === "s")).length
    const wrong = (kind: "rare" | "frequent") => trials.filter((trial) => trial.trialKind === kind && trial.status === "e").length
    const rareAfterChange: number[] = []
    const frequentAfterChange: number[] = []
    trials.forEach((trial, index) => {
        if (!isScored(trial) || index === 0) return
        const previous = trials[index - 1]
        // the previous trial showed the other shape and was valid, and no
        // pause lies in between (the pause mark sits on this trial)
        if (previous.shape === trial.shape || previous.status !== "v" || trial.pauseMark) return
        if (trial.status !== "v" || trial.rtMs === null) return
        ;(trial.trialKind === "rare" ? rareAfterChange : frequentAfterChange).push(trial.rtMs)
    })
    return {
        frequent: frequentRts.length >= ODD_THRESHOLDS.MIN_VALID_FREQUENT ? oddMedian(frequentRts) : null,
        rare: rareRts.length >= ODD_THRESHOLDS.MIN_VALID_RARE ? oddMedian(rareRts) : null,
        validFrequent: frequentRts.length,
        validRare: rareRts.length,
        countedFrequent: counted("frequent"),
        wrongFrequent: wrong("frequent"),
        countedRare: counted("rare"),
        wrongRare: wrong("rare"),
        rareAfterChange,
        frequentAfterChange
    }
}

export interface OddEffects {
    rtFrequent: number | null
    rtRare: number | null
    oddballEffect: number | null
    rtRareSwitch: number | null
    rtFrequentSwitch: number | null
    switchEffect: number | null
    switchCounts: [number, number]
    errFrequentPct: number | null
    errRarePct: number | null
    errorEffect: number | null
}

// The person's values from the two parts' scores: the difference only for a
// complete run with both medians in both parts; the switch value only with
// the difference and at least 10 valid trials in both cells; the error
// shares for a complete run with denominators above 0
export function oddEffectsOf(parts: readonly [OddPartScores, OddPartScores], complete: boolean): OddEffects {
    const [one, two] = parts
    const medians = [one.frequent, one.rare, two.frequent, two.rare]
    const hasEffect = complete && medians.every((value) => value !== null)
    const rtFrequent = hasEffect ? fixed(((one.frequent as number) + (two.frequent as number)) / 2, 2) : null
    const rtRare = hasEffect ? fixed(((one.rare as number) + (two.rare as number)) / 2, 2) : null
    const oddballEffect = rtFrequent !== null && rtRare !== null ? fixed(rtRare - rtFrequent, 2) : null
    const rareCell = [...one.rareAfterChange, ...two.rareAfterChange]
    const frequentCell = [...one.frequentAfterChange, ...two.frequentAfterChange]
    const hasSwitch = oddballEffect !== null && rareCell.length >= ODD_THRESHOLDS.MIN_VALID_SWITCH && frequentCell.length >= ODD_THRESHOLDS.MIN_VALID_SWITCH
    const rtRareSwitch = hasSwitch ? fixed(oddMedian(rareCell), 1) : null
    const rtFrequentSwitch = hasSwitch ? fixed(oddMedian(frequentCell), 1) : null
    const switchEffect = rtRareSwitch !== null && rtFrequentSwitch !== null ? fixed(rtRareSwitch - rtFrequentSwitch, 1) : null
    const countedFrequent = one.countedFrequent + two.countedFrequent
    const countedRare = one.countedRare + two.countedRare
    const errFrequentPct = complete ? percentOf(one.wrongFrequent + two.wrongFrequent, countedFrequent) : null
    const errRarePct = complete ? percentOf(one.wrongRare + two.wrongRare, countedRare) : null
    const errorEffect = errFrequentPct !== null && errRarePct !== null ? fixed(errRarePct - errFrequentPct, 1) : null
    return {
        rtFrequent,
        rtRare,
        oddballEffect,
        rtRareSwitch,
        rtFrequentSwitch,
        switchEffect,
        switchCounts: [rareCell.length, frequentCell.length],
        errFrequentPct,
        errRarePct,
        errorEffect
    }
}

// --- the summary -------------------------------------------------------------------

export interface OddballSummary {
    // the main values (null unless the run is complete with both medians in both parts)
    oddballEffect: number | null
    rtFrequent: number | null
    rtRare: number | null
    // "f1|r1|f2|r2": the part medians (x under 40 / 10 valid) and the valid counts
    rtByPart: string
    validByPart: string
    // right after a change of shape: rare after frequent minus frequent after rare
    switchEffect: number | null
    rtRareSwitch: number | null
    rtFrequentSwitch: number | null
    // "rare after frequent|frequent after rare" (valid trials)
    switchCounts: string
    // the wrong-key shares e / (v + e + s), % with one decimal, and their difference in points
    errFrequentPct: number | null
    errRarePct: number | null
    errorEffect: number | null
    errByPart: string
    // why there is no difference: skipped | ended | fewValid (null with one)
    effectReason: "skipped" | "ended" | "fewValid" | null
    // the scored trials by status "v|e|s|a|t" (t = h + w + z + u)
    statusFrequent: string
    statusRare: string
    // every main trial (lead-in included) by cause "h|w|z|u"
    technicalByCause: string
    mainTrials: number
    complete: boolean
    earlyPresses: number
    windowBlurs: number
    // the valid trials of practice round 1 | round 2 (x for a round not run)
    practiceCorrect: string
    // the first answers of every main trial "key|mouse|touch|pen|assistive"
    inputMethods: string
    inputMain: OddInputMain | null
    rareFirst: OddShape
    // the median frame of the last measurement before practice | part 1 | part 2
    frameMs: string
    seed: number | null
    generatorVersion: string
    materialVersion: string
    uiLanguage: string
    devicePixelRatio: number | null
    durationSec: number | null
    trials1a: string
    trials1b: string
    trials2a: string
    trials2b: string
    trialsPractice: string
    skipped: boolean
    endedEarly: boolean
    abortPhase: OddAbortPhase | null
    repeat: boolean
    qualityExclude: boolean
    // the platform's quality fields, both always 0: the task's own rule decides
    suspectCount: number
    timeoutRate: number
}

// the summary's 44 keys in their order (the CSV, the tests)
export const ODD_SUMMARY_KEYS: ReadonlyArray<keyof OddballSummary> = [
    "oddballEffect", "rtFrequent", "rtRare", "rtByPart", "validByPart", "switchEffect", "rtRareSwitch", "rtFrequentSwitch", "switchCounts",
    "errFrequentPct", "errRarePct", "errorEffect", "errByPart", "effectReason",
    "statusFrequent", "statusRare", "technicalByCause", "mainTrials", "complete", "earlyPresses", "windowBlurs", "practiceCorrect", "inputMethods", "inputMain",
    "rareFirst", "frameMs", "seed", "generatorVersion", "materialVersion", "uiLanguage", "devicePixelRatio", "durationSec",
    "trials1a", "trials1b", "trials2a", "trials2b", "trialsPractice",
    "skipped", "endedEarly", "abortPhase", "repeat", "qualityExclude", "suspectCount", "timeoutRate"
]

// the practice trials of a round that count: the last attempt per place that
// was not interrupted (h, w, z; an interrupted trial is shown again)
export function oddPracticeRound(trials: readonly OddTrial[], round: number): OddTrial[] {
    const byIndex = new Map<number, OddTrial>()
    for (const trial of trials) {
        if (trial.segment !== "practice" || trial.round !== round) continue
        if (trial.status === "h" || trial.status === "w" || trial.status === "z") continue
        byIndex.set(trial.index, trial)
    }
    return [...byIndex.entries()].sort(([a], [b]) => a - b).map(([, trial]) => trial)
}

// the valid trials of a practice round
export function oddPracticeCorrect(trials: readonly OddTrial[], round: number): number {
    return oddPracticeRound(trials, round).filter((trial) => trial.status === "v").length
}

// an answer of a practice round by mouse or pen (the practice-end screen's input hint)
export function oddPracticeUsedPointer(trials: readonly OddTrial[], round: number): boolean {
    return oddPracticeRound(trials, round).some((trial) => isOddPointer(trial.method))
}

function statusRow(trials: readonly OddScoringTrial[]): string {
    const count = (statuses: readonly OddStatus[]) => trials.filter((trial) => statuses.includes(trial.status)).length
    return [count(["v"]), count(["e"]), count(["s"]), count(["a"]), count(ODD_TECHNICAL)].join("|")
}

export function computeOddballSummary(records: readonly OddRecord[]): OddballSummary {
    const end = records.find(isOddEndRecord) ?? null
    const trials = records.filter((record): record is OddTrial => !isOddEndRecord(record))
    const main = trials.filter((trial) => !trial.isPractice)
    const parts: [OddTrial[], OddTrial[]] = [main.filter((trial) => trial.segment === "part1"), main.filter((trial) => trial.segment === "part2")]
    const skipped = end?.skipped === true && main.length === 0
    const endedEarly = end?.endedEarly === true
    const repeat = end?.repeat === true
    const complete = end !== null && !skipped && !endedEarly && parts.every((part) => part.length === ODD_STRUCTURE.TRIALS_PER_PART)
    // the server's rareFirst (kept in the end record); without it, from the
    // first trial of part 1 (lead-in and frequent: the other shape is rare)
    const firstOfPart1 = parts[0][0]
    const rareFirst: OddShape = end && isOddShape(end.rareFirst)
        ? end.rareFirst
        : firstOfPart1 ? (firstOfPart1.trialKind === "rare" ? firstOfPart1.shape : otherShape(firstOfPart1.shape)) : "square"
    const scores = parts.map((part) => scoreOddballPart(part)) as [OddPartScores, OddPartScores]
    const effects = oddEffectsOf(scores, complete)
    const effectReason: OddballSummary["effectReason"] = effects.oddballEffect !== null ? null : skipped ? "skipped" : endedEarly || !complete ? "ended" : "fewValid"
    // the scored trials of both parts by shape role
    const scored = main.filter(isScored)
    // the first answers of every main trial, by input
    const methodCounts = ODD_INPUTS.map((method) => main.filter((trial) => trial.method === method).length)
    // the practice: a round ran once it showed a trial (a round begun and
    // ended during its frame measurement has none: x, as a round never
    // begun); the last round that ran counts for trialsPractice
    const practiceRan = (round: number) => trials.some((trial) => trial.isPractice && trial.round === round)
    const practiceRounds = Array.from({ length: ODD_STRUCTURE.PRACTICE_ROUNDS }, (_, index) => index + 1)
    const rounds = Math.max(0, ...practiceRounds.filter(practiceRan))
    const practiceText = rounds > 0 ? oddPracticeRound(trials, rounds).map(oddPracticeToken).join(";") : ""
    // the last measurement of each section
    const sectionFrame = (segment: OddSegment) => {
        const entries = (end?.measurements ?? []).filter((entry) => entry.segment === segment)
        const entry = entries.length > 0 ? entries[entries.length - 1] : null
        return entry && typeof entry.frameMs === "number" && Number.isFinite(entry.frameMs) ? entry.frameMs.toFixed(1) : null
    }
    const tokens = parts.map((part) => part.map(oddMainToken))
    const half = ODD_STRUCTURE.TOKENS_PER_STRING
    const tokenString = (part: number, slice: number) => tokens[part].slice(slice * half, (slice + 1) * half).join(";")
    const errPart = (score: OddPartScores) => [percentOf(score.wrongFrequent, score.countedFrequent), percentOf(score.wrongRare, score.countedRare)]
    return {
        oddballEffect: effects.oddballEffect,
        rtFrequent: effects.rtFrequent,
        rtRare: effects.rtRare,
        rtByPart: [scores[0].frequent, scores[0].rare, scores[1].frequent, scores[1].rare].map(medianText).join("|"),
        validByPart: [scores[0].validFrequent, scores[0].validRare, scores[1].validFrequent, scores[1].validRare].join("|"),
        switchEffect: effects.switchEffect,
        rtRareSwitch: effects.rtRareSwitch,
        rtFrequentSwitch: effects.rtFrequentSwitch,
        switchCounts: effects.switchCounts.join("|"),
        errFrequentPct: effects.errFrequentPct,
        errRarePct: effects.errRarePct,
        errorEffect: effects.errorEffect,
        errByPart: [...errPart(scores[0]), ...errPart(scores[1])].map((value) => (value === null ? "x" : value.toFixed(1))).join("|"),
        effectReason,
        statusFrequent: statusRow(scored.filter((trial) => trial.trialKind === "frequent")),
        statusRare: statusRow(scored.filter((trial) => trial.trialKind === "rare")),
        technicalByCause: (["h", "w", "z", "u"] as const).map((status) => main.filter((trial) => trial.status === status).length).join("|"),
        mainTrials: main.length,
        complete,
        earlyPresses: main.reduce((sum, trial) => sum + trial.earlyPresses, 0),
        windowBlurs: Math.max(0, Math.round(end?.windowBlurs ?? 0)),
        practiceCorrect: practiceRounds.map((round) => (practiceRan(round) ? String(oddPracticeCorrect(trials, round)) : "x")).join("|"),
        inputMethods: methodCounts.join("|"),
        inputMain: oddInputMain(methodCounts),
        rareFirst,
        frameMs: pipe(ODD_SEGMENTS.map(sectionFrame)),
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? ODD_GENERATOR_VERSION,
        materialVersion: end?.materialVersion ?? ODD_MATERIAL_VERSION,
        uiLanguage: end?.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: end?.devicePixelRatio ?? null,
        durationSec: end && typeof end.durationSec === "number" && Number.isFinite(end.durationSec) ? Math.max(0, Math.round(end.durationSec)) : null,
        trials1a: tokenString(0, 0),
        trials1b: tokenString(0, 1),
        trials2a: tokenString(1, 0),
        trials2b: tokenString(1, 1),
        trialsPractice: practiceText,
        skipped,
        endedEarly,
        abortPhase: endedEarly ? end?.abortPhase ?? null : null,
        repeat,
        // the task's own rule: a repeat, a skipped and an ended run stay in
        // the CSV and out of the class figures; a run answered with a mouse,
        // touchpad or pen is NOT excluded (it stays in the error figure and
        // only leaves the headline: oddballQualifies)
        qualityExclude: repeat || skipped || endedEarly,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- the personal numbers ---------------------------------------------------------

// A number in the page's language (German: decimal comma) with a fixed
// number of decimals, rounded as the class card rounds it (Intl.NumberFormat:
// half away from zero), so the tile, the sentence and the card agree; the
// sign apart: 0 when the shown digits are all zero (the result sentence
// follows this shown value: 0.25 reads "0" and "just as fast")
export function oddNumberParts(value: number, locale: string, decimals: number): { text: string; sign: -1 | 0 | 1 } {
    const text = new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: false }).format(Math.abs(value))
    const sign = Number(text.replace(",", ".")) === 0 ? 0 : value < 0 ? -1 : 1
    return { text, sign }
}

// signed: + or − (none on a value that rounds to zero)
export function formatOddNumber(value: number, locale: string, decimals: number, signed = false): string {
    const { text, sign } = oddNumberParts(value, locale, decimals)
    if (sign === 0) return text
    return `${sign < 0 ? "−" : signed ? "+" : ""}${text}`
}

// --- the class view ----------------------------------------------------------------

export const isOddballEvaluable = oddballQualifies

const finiteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// a run answered with a mouse, touchpad or pen (more than one answer in ten)
export function isOddPointerRun(summary: Record<string, unknown>): boolean {
    return summary.inputMain === "pointer"
}

// the switch value's people: evaluable and with a value right after a change of shape
export function oddSwitchQualifies(summary: Record<string, unknown>): boolean {
    return oddballQualifies(summary) && finiteNumber(summary.switchEffect)
}

// the error figure's people: every complete counted run with both shares
// (pointer runs and runs without a difference included)
export function oddErrorQualifies(summary: Record<string, unknown>): boolean {
    return summary.qualityExclude !== true && summary.complete === true && finiteNumber(summary.errorEffect)
}

// a run that showed main trials
export function oddHasMain(summary: Record<string, unknown>): boolean {
    return finiteNumber(summary.mainTrials) && summary.mainTrials > 0
}

// a person's part medians [f1, r1, f2, r2]
export function oddRtByPart(summary: Record<string, unknown>): Array<number | null> {
    return oddParsePipe(summary.rtByPart, 4)
}

// the difference of one part, rare minus frequent (null without both medians)
export function oddPartDifference(summary: Record<string, unknown>, part: OddPart): number | null {
    const [f1, r1, f2, r2] = oddRtByPart(summary)
    const frequent = part === 1 ? f1 : f2
    const rare = part === 1 ? r1 : r2
    return frequent !== null && rare !== null ? rare - frequent : null
}

// each shape when frequent and when rare, from the part medians and rareFirst:
// rareFirst square: the square rare = r1, frequent = f2; the diamond rare = r2, frequent = f1
export function oddShapeCells(summary: Record<string, unknown>): Record<"squareFrequent" | "squareRare" | "diamondFrequent" | "diamondRare", number | null> {
    const [f1, r1, f2, r2] = oddRtByPart(summary)
    const squareFirst = summary.rareFirst !== "diamond"
    return squareFirst
        ? { squareRare: r1, squareFrequent: f2, diamondRare: r2, diamondFrequent: f1 }
        : { squareRare: r2, squareFrequent: f1, diamondRare: r1, diamondFrequent: f2 }
}

// a person's scored trials of one role by status: v, e, s, a, t
export function oddStatusOf(summary: Record<string, unknown>, role: "frequent" | "rare"): { v: number; e: number; s: number; a: number; t: number } | null {
    const values = oddParsePipe(role === "frequent" ? summary.statusFrequent : summary.statusRare, 5)
    if (values.some((value) => value === null)) return null
    const [v, e, s, a, t] = values as number[]
    return { v, e, s, a, t }
}

// a person's scored trials of both roles: total and per status
export function oddScoredTotals(summary: Record<string, unknown>): { total: number; v: number; e: number; s: number; a: number; t: number } | null {
    const frequent = oddStatusOf(summary, "frequent")
    const rare = oddStatusOf(summary, "rare")
    if (!frequent || !rare) return null
    const sum = (key: "v" | "e" | "s" | "a" | "t") => frequent[key] + rare[key]
    return { total: sum("v") + sum("e") + sum("s") + sum("a") + sum("t"), v: sum("v"), e: sum("e"), s: sum("s"), a: sum("a"), t: sum("t") }
}

// a person's technical main trials by cause [h, w, z, u]
export function oddTechnicalOf(summary: Record<string, unknown>): Array<number | null> {
    return oddParsePipe(summary.technicalByCause, 4)
}

// a person's first answers by input [key, mouse, touch, pen, assistive]
export function oddInputCounts(summary: Record<string, unknown>): Array<number | null> {
    return oddParsePipe(summary.inputMethods, 5)
}

// a person's frames per second before a section (frameMs "practice|part1|part2")
export function oddRefreshHz(summary: Record<string, unknown>, segment: OddSegment): number | null {
    const frameMs = oddParsePipe(summary.frameMs, 3)[ODD_SEGMENTS.indexOf(segment)]
    return typeof frameMs === "number" && frameMs > 0 ? 1000 / frameMs : null
}

// the class mean of a list with its 95 % t-interval (the hero's rule); null for none
export function oddMeanInterval(values: readonly number[]): { mean: number; low: number; high: number; count: number } | null {
    const finite = values.filter((value) => Number.isFinite(value))
    if (finite.length === 0) return null
    const average = finite.reduce((sum, value) => sum + value, 0) / finite.length
    if (finite.length === 1) return { mean: average, low: average, high: average, count: 1 }
    const variance = finite.reduce((sum, value) => sum + (value - average) ** 2, 0) / (finite.length - 1)
    const margin = tQuantile975(finite.length - 1) * Math.sqrt(variance / finite.length)
    return { mean: average, low: average - margin, high: average + margin, count: finite.length }
}

// The scoring rebuilt from the tokens alone (the guide's decoding; the tests
// and the browser check compare it with the summary): the part medians and
// valid counts, the difference, the switch cells and the error shares. The
// shape of a trial follows from its kind, its part and rareFirst.
export function recomputeOddballFromTokens(summary: Record<string, unknown>): { rtByPart: string; validByPart: string; switchCounts: string } & Omit<OddEffects, "switchCounts"> {
    const parts = ([1, 2] as const).map((part) => decodeOddballPart(summary, part).map((trial): OddScoringTrial => ({ ...trial }))) as [OddScoringTrial[], OddScoringTrial[]]
    const scores = parts.map((part) => scoreOddballPart(part)) as [OddPartScores, OddPartScores]
    const complete = summary.complete === true
    const effects = oddEffectsOf(scores, complete)
    return {
        ...effects,
        rtByPart: [scores[0].frequent, scores[0].rare, scores[1].frequent, scores[1].rare].map(medianText).join("|"),
        validByPart: [scores[0].validFrequent, scores[0].validRare, scores[1].validFrequent, scores[1].validRare].join("|"),
        switchCounts: effects.switchCounts.join("|")
    }
}

// --- rehearsal ----------------------------------------------------------------------
//
// "Simulate class": every synthetic student is a fresh run of its own plan,
// answered by the planning model and scored by the task's own summary: a
// base RT N(430, 50) ms (touch 60 ms slower: it shifts both shapes alike),
// per trial base + N(0, 50) + Exp(90) ms (an ex-Gaussian), an expectation
// part on the rare shape N(32, 22) ms per person, 20 ms faster when the
// shape repeats the previous one, 15 ms slower after a rare shape, the
// practice 80 ms slower; 3 % wrong keys on the frequent and 9 % on the rare
// shape, 0.4 % too early, 0.3 % technical; two fingers, so no movement
// between the fields; about four in ten simulated persons by touch, the
// others by key (a reconciler does not see the device class), never by
// mouse or pen. The numbers are the planning model's assumptions, not
// literature values.

export interface SimulatedOddballProfile {
    baseRtMs: number
    expectationMs: number
    repetitionMs: number
    afterRareMs: number
    practiceMs: number
    noiseSd: number
    tailMean: number
    errorFrequent: number
    errorRare: number
    earlyRate: number
    technicalRate: number
    input: "key" | "touch"
}

function gaussian(random: () => number): number {
    const u = Math.max(1e-9, random())
    const v = random()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function drawSimulatedOddballProfile(random: () => number): SimulatedOddballProfile {
    const input = random() < 0.4 ? "touch" : "key"
    return {
        baseRtMs: 430 + 50 * gaussian(random) + (input === "touch" ? 60 : 0),
        expectationMs: 32 + 22 * gaussian(random),
        repetitionMs: 20,
        afterRareMs: 15,
        practiceMs: 80,
        noiseSd: 50,
        tailMean: 90,
        errorFrequent: 0.03,
        errorRare: 0.09,
        earlyRate: 0.004,
        technicalRate: 0.003,
        input
    }
}

// a complete simulated run: the plan of a fresh seed, every trial answered by
// the profile and recorded as the runner would (frame logs at an even rate;
// a technical trial pauses, so the next one carries the pause mark)
export function simulateOddballRecords(
    random: () => number,
    profile: SimulatedOddballProfile,
    options: { rareFirst?: OddShape; frameMs?: number; uiLanguage?: string; devicePixelRatio?: number | null } = {}
): OddRecord[] {
    const seed = drawSeed(random)
    const rareFirst = options.rareFirst ?? drawOddRareFirst(random)
    const plan = buildOddballPlan(seed, rareFirst)
    const frameMs = usableOddFrameMs(options.frameMs)
    const records: OddRecord[] = []
    const exponential = (meanMs: number) => -meanMs * Math.log(Math.max(1e-9, 1 - random()))
    const log = (): OddFrameLog => ({ onsets: { fixation: 9500, shape: 10000, hold: 10000 + frameMs }, intervals: { shape: [frameMs] } })
    const run = (segment: OddSegment, round: number, trials: readonly OddPlannedTrial[]) => {
        let pauseMark = false
        trials.forEach((planned, index) => {
            const previous = index > 0 ? trials[index - 1] : null
            const record = (answer: OddAnswer | null, interruption: OddInterruption | null = null) => buildOddTrialRecord({ segment, round, index, planned, pauseMark, answer, interruption, log: log(), frameMs, earlyPresses: 0 })
            const practice = segment === "practice"
            let trial: OddTrial
            if (!practice && random() < profile.technicalRate) {
                trial = record(null, random() < 0.5 ? "h" : "z")
            } else if (random() < profile.earlyRate) {
                trial = record({ shape: random() < 0.5 ? "square" : "diamond", method: profile.input, rtMs: 60 + 80 * random() })
            } else {
                const errorRate = planned.kind === "rare" ? profile.errorRare : profile.errorFrequent
                const shape = random() < errorRate ? otherShape(planned.shape) : planned.shape
                let rt = profile.baseRtMs + profile.noiseSd * gaussian(random) + exponential(profile.tailMean)
                if (practice) rt += profile.practiceMs
                if (planned.kind === "rare") rt += profile.expectationMs
                if (previous && previous.shape === planned.shape) rt -= profile.repetitionMs
                if (previous && previous.kind === "rare") rt += profile.afterRareMs
                trial = rt > ODD_TIMING.RESPONSE_LIMIT_MS ? record(null) : record({ shape, method: profile.input, rtMs: Math.max(160, rt) })
            }
            records.push(trial)
            pauseMark = trial.status === "h" || trial.status === "w" || trial.status === "z"
        })
    }
    run("practice", 1, plan.practice[0])
    run("part1", 0, plan.parts[0])
    run("part2", 0, plan.parts[1])
    const frame = Number(frameMs.toFixed(3))
    records.push({
        kind: "end",
        skipped: false,
        endedEarly: false,
        abortPhase: null,
        repeat: false,
        seed,
        generatorVersion: plan.generatorVersion,
        materialVersion: ODD_MATERIAL_VERSION,
        rareFirst,
        uiLanguage: options.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: options.devicePixelRatio ?? null,
        windowBlurs: 0,
        durationSec: Math.round(250 + 30 * random()),
        practiceRounds: 1,
        measurements: ODD_SEGMENTS.map((segment) => ({ segment, frameMs: frame }))
    })
    return records
}

// The reconciler of "Simulate class": a fresh complete run per synthetic
// student (see above) with the assigned rare shape of part 1 (the factor key
// equals the summary key, so the simulation follows the server), scored by
// the task's own summary, so the tokens, the medians and the values always
// agree. The seed's interface language, frame time (only 2 to 100 ms) and
// pixel ratio are kept; a skipped seed stays skipped.
export function reconcileSimulatedOddballSummary(variant: Record<string, unknown>, seed: Record<string, unknown>, random: () => number): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const frameMs = oddParsePipe(seed.frameMs, 3).find((value): value is number => typeof value === "number" && value >= FRAME_MS_RANGE.min && value <= FRAME_MS_RANGE.max)
    const rareFirst = isOddShape(variant.rareFirst) ? variant.rareFirst : isOddShape(seed.rareFirst) ? seed.rareFirst : undefined
    const records = simulateOddballRecords(random, drawSimulatedOddballProfile(random), {
        rareFirst,
        frameMs,
        uiLanguage: seed.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: typeof seed.devicePixelRatio === "number" ? seed.devicePixelRatio : null
    })
    return computeOddballSummary(records) as unknown as Record<string, unknown>
}
