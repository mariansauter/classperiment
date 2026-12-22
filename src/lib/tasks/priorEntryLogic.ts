// The pure part of "First or at the Same Time?" (prior_entry, v0.20.6):
// the plan of a run from one seed (generator pen-gen-1), the frame plan of a
// section (marking c, gap g and step unit u in whole frames), the technical
// check of a presentation, the trial records and their tokens, the
// model-free personal estimates (Spearman-Kärber for the order judgment,
// the centroid of the "same time" answers for the simultaneity judgment),
// the summary, the parse helpers of the class view and the reconciler of
// "Simulate class". No React; the runner (prior_entry.tsx), the presenter
// (priorEntryPresenter.ts) and the unit tests share it. Numbers:
// taskMetadata.ts (PEN_*).
//
// The onset difference is always relative to the shape in the marked box:
// level k = -4 ... +4 (index i = k + 4), positive = the marked shape first,
// negative = it came later, 0 = both in the same frame. The personal shift
// "towards the marked shape" has the opposite sign where it matters: a shift
// of +x ms means the order curve crosses 50 % at about -x ms.
import { FRAME_MS_RANGE, FRAME_STALL_FACTOR, framesForDuration } from "./frameTiming"
import {
    PEN_BLOCK_ORDERS,
    PEN_FALLBACK_FRAME_MS,
    PEN_FIXATION_MS,
    PEN_GENERATOR_VERSION,
    PEN_MATERIAL_VERSION,
    PEN_STRUCTURE,
    PEN_THRESHOLDS,
    PEN_TIMING
} from "./taskMetadata"
import { arrangeSequence, drawSeed, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"
import { numberTag } from "../locale"

export type PenJudgment = "toj" | "sj"
export type PenBlockOrder = (typeof PEN_BLOCK_ORDERS)[number]
export type PenSegment = "practice1" | "block1" | "practice2" | "block2"
export const PEN_SEGMENTS: readonly PenSegment[] = ["practice1", "block1", "practice2", "block2"]
// the side of the marking; n = no marking (only the two 0-ms practice trials of the simultaneity part)
export type PenCue = "l" | "r" | "n"
// c = circle, q = square: the shape in the marked box (with n: in the left box)
export type PenShape = "c" | "q"
// the answer: order c | q (the shape named first), simultaneity g (same time) | n (in sequence)
export type PenResponse = "c" | "q" | "g" | "n"
export type PenStatus = "v" | "a" | "s" | "h" | "z" | "u"
export type PenInterruption = "h" | "z"
export const PEN_STATUSES: readonly PenStatus[] = ["v", "a", "s", "h", "z", "u"]
export type PenInput = "key" | "touch" | "mouse" | "pen" | "assistive"
// the order of the summary's inputMethods "key|touch|mouse|pen|assistive"
export const PEN_INPUTS: readonly PenInput[] = ["key", "touch", "mouse", "pen", "assistive"]
export const PEN_INPUT_CODES: Record<PenInput, string> = { key: "k", touch: "t", mouse: "m", pen: "p", assistive: "x" }
const INPUT_BY_CODE: Record<string, PenInput> = { k: "key", t: "touch", m: "mouse", p: "pen", x: "assistive" }
export type PenAbortPhase = "practice1" | "block1" | "switch" | "practice2" | "block2"

export function isPenBlockOrder(value: unknown): value is PenBlockOrder {
    return value === "tojFirst" || value === "sjFirst"
}

// /try (no server assignment): the order of the parts at random
export function drawPenBlockOrder(random: () => number = Math.random): PenBlockOrder {
    return random() < 0.5 ? "tojFirst" : "sjFirst"
}

export function isPenPracticeSegment(segment: PenSegment): boolean {
    return segment === "practice1" || segment === "practice2"
}

// 1 or 2: the part of a segment in the run's order
export function penPartOfSegment(segment: PenSegment): 1 | 2 {
    return segment === "practice1" || segment === "block1" ? 1 : 2
}

// the judgment of a part: tojFirst = the order judgment in part 1
export function penJudgmentOfPart(blockOrder: PenBlockOrder, part: 1 | 2): PenJudgment {
    return (blockOrder === "tojFirst") === (part === 1) ? "toj" : "sj"
}

export function penJudgmentOfSegment(blockOrder: PenBlockOrder, segment: PenSegment): PenJudgment {
    return penJudgmentOfPart(blockOrder, penPartOfSegment(segment))
}

// the level k (-4 ... +4) of an index 0 ... 8
export function penLevelK(index: number): number {
    return index - PEN_STRUCTURE.ZERO_INDEX
}

// +1: the marked shape first, -1: later, 0: both in the same frame
export function penDirection(index: number): -1 | 0 | 1 {
    const k = penLevelK(index)
    return k > 0 ? 1 : k < 0 ? -1 : 0
}

export function penOtherShape(shape: PenShape): PenShape {
    return shape === "c" ? "q" : "c"
}

// --- the plan ----------------------------------------------------------------------

export interface PenPlannedTrial {
    // 0 ... 8 (4 = 0 ms)
    level: number
    cue: PenCue
    cuedShape: PenShape
    fixationMs: number
}

export interface PenPlan {
    seed: number
    generatorVersion: string
    blockOrder: PenBlockOrder
    // the 54 main trials of each judgment in presentation order
    main: Record<PenJudgment, PenPlannedTrial[]>
    // the practice rounds 1 and 2 of each judgment (4 trials each)
    practice: Record<PenJudgment, [PenPlannedTrial[], PenPlannedTrial[]]>
    // a(i) of each level (the cell rule), per judgment
    cellA: Record<PenJudgment, number[]>
}

interface PartItem {
    level: number
    cue: "l" | "r"
    cuedShape: PenShape
}

// within a part: at most 3 equal marking sides, 3 equal shapes in the
// marked box, 2 equal levels and 3 equal directions in a row
export const PEN_PART_CONSTRAINTS: SequenceConstraints<PartItem> = {
    runs: [
        { value: (item) => item.cue, maxRun: PEN_STRUCTURE.MAX_SIDE_RUN },
        { value: (item) => item.cuedShape, maxRun: PEN_STRUCTURE.MAX_SHAPE_RUN },
        { value: (item) => item.level, maxRun: PEN_STRUCTURE.MAX_LEVEL_RUN },
        { value: (item) => penDirection(item.level), maxRun: PEN_STRUCTURE.MAX_DIRECTION_RUN }
    ]
}

function shuffled<Item>(items: readonly Item[], random: () => number): Item[] {
    const copy = [...items]
    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
    }
    return copy
}

function drawFixation(random: () => number): number {
    return PEN_FIXATION_MS[Math.min(PEN_FIXATION_MS.length - 1, Math.floor(random() * PEN_FIXATION_MS.length))]
}

// The cell rule of a part: per level the cells (left/circle, left/square,
// right/circle, right/square) hold (a, 3 - a, 3 - a, a) trials, a in {1, 2};
// mirrored levels complement each other (a(+k) + a(-k) = 3) and exactly two
// of the four positive levels have a = 1 (6 choices); a(0) from the seed
export function drawPenCellA(random: () => number): number[] {
    const ones = new Set(shuffled([1, 2, 3, 4], random).slice(0, 2))
    const a = new Array<number>(PEN_STRUCTURE.LEVELS).fill(0)
    for (let k = 1; k <= 4; k++) {
        a[PEN_STRUCTURE.ZERO_INDEX + k] = ones.has(k) ? 1 : 2
        a[PEN_STRUCTURE.ZERO_INDEX - k] = 3 - a[PEN_STRUCTURE.ZERO_INDEX + k]
    }
    a[PEN_STRUCTURE.ZERO_INDEX] = random() < 0.5 ? 1 : 2
    return a
}

function partItemsOf(cellA: readonly number[]): PartItem[] {
    const items: PartItem[] = []
    cellA.forEach((a, level) => {
        const cells: Array<[PartItem["cue"], PenShape, number]> = [["l", "c", a], ["l", "q", 3 - a], ["r", "c", 3 - a], ["r", "q", a]]
        for (const [cue, cuedShape, count] of cells) {
            for (let copy = 0; copy < count; copy++) items.push({ level, cue, cuedShape })
        }
    })
    return items
}

function drawMainPart(random: () => number): { trials: PenPlannedTrial[]; cellA: number[] } {
    const cellA = drawPenCellA(random)
    const items = partItemsOf(cellA)
    let order = arrangeSequence(items, PEN_PART_CONSTRAINTS, random)
    for (let attempt = 0; attempt < 20 && !satisfiesConstraints(order, PEN_PART_CONSTRAINTS); attempt++) {
        order = arrangeSequence(items, PEN_PART_CONSTRAINTS, random)
    }
    return { trials: order.map((item) => ({ ...item, fixationMs: drawFixation(random) })), cellA }
}

// the order practice: twice +133 and twice -133 ms, all marked; per
// direction once left and once right, once the circle and once the square
// in the marked box
function drawTojPractice(random: () => number): PenPlannedTrial[] {
    const pair = (level: number): PenPlannedTrial[] => {
        const circleLeft = random() < 0.5
        return [
            { level, cue: "l", cuedShape: circleLeft ? "c" : "q", fixationMs: 0 },
            { level, cue: "r", cuedShape: circleLeft ? "q" : "c", fixationMs: 0 }
        ]
    }
    const levels = PEN_STRUCTURE.LEVELS - 1
    return shuffled([...pair(levels), ...pair(0)], random).map((trial) => ({ ...trial, fixationMs: drawFixation(random) }))
}

// the simultaneity practice: twice 0 ms WITHOUT a marking (the circle once
// left, once right: cuedShape names the shape in the left box), once +133
// and once -133 ms with the marking (side and shape from the seed)
function drawSjPractice(random: () => number): PenPlannedTrial[] {
    const marked = (level: number): PenPlannedTrial => ({ level, cue: random() < 0.5 ? "l" : "r", cuedShape: random() < 0.5 ? "c" : "q", fixationMs: 0 })
    const items: PenPlannedTrial[] = [
        { level: PEN_STRUCTURE.ZERO_INDEX, cue: "n", cuedShape: "c", fixationMs: 0 },
        { level: PEN_STRUCTURE.ZERO_INDEX, cue: "n", cuedShape: "q", fixationMs: 0 },
        marked(PEN_STRUCTURE.LEVELS - 1),
        marked(0)
    ]
    return shuffled(items, random).map((trial) => ({ ...trial, fixationMs: drawFixation(random) }))
}

// The whole plan of one run from one seed (generator pen-gen-1), drawn in
// this order: the sub-seeds of the order part, the simultaneity part, the
// order practice rounds 1 and 2 and the simultaneity practice rounds 1 and
// 2. The parts are drawn independently (no rule across their boundary) and
// do not depend on blockOrder.
export function buildPriorEntryPlan(seed: number, blockOrder: PenBlockOrder): PenPlan {
    const random = seededRandom(seed)
    const seeds = Array.from({ length: 6 }, () => drawSeed(random))
    const toj = drawMainPart(seededRandom(seeds[0]))
    const sj = drawMainPart(seededRandom(seeds[1]))
    return {
        seed,
        generatorVersion: PEN_GENERATOR_VERSION,
        blockOrder,
        main: { toj: toj.trials, sj: sj.trials },
        practice: {
            toj: [drawTojPractice(seededRandom(seeds[2])), drawTojPractice(seededRandom(seeds[3]))],
            sj: [drawSjPractice(seededRandom(seeds[4])), drawSjPractice(seededRandom(seeds[5]))]
        },
        cellA: { toj: toj.cellA, sj: sj.cellA }
    }
}

// a segment's planned trial (practice: round 1 or 2)
export function penPlanTrial(plan: PenPlan, segment: PenSegment, index: number, round = 1): PenPlannedTrial | null {
    const judgment = penJudgmentOfSegment(plan.blockOrder, segment)
    const list = isPenPracticeSegment(segment) ? plan.practice[judgment][round === 2 ? 1 : 0] : plan.main[judgment]
    return list[index] ?? null
}

// The layout of a trial: the shapes in the left and the right box, the
// marked side (null: no marking) and the side of the leading shape (null at
// 0 ms: both in the same frame)
export interface PenLayout {
    left: PenShape
    right: PenShape
    markedSide: "l" | "r" | null
    leadingSide: "l" | "r" | null
}

export function penLayoutOf(trial: Pick<PenPlannedTrial, "level" | "cue" | "cuedShape">): PenLayout {
    // with n the "marked" box of the token is the left one (no marking shows)
    const cuedSide: "l" | "r" = trial.cue === "r" ? "r" : "l"
    const otherSide: "l" | "r" = cuedSide === "l" ? "r" : "l"
    const shapeAt = (side: "l" | "r") => (side === cuedSide ? trial.cuedShape : penOtherShape(trial.cuedShape))
    const direction = penDirection(trial.level)
    return {
        left: shapeAt("l"),
        right: shapeAt("r"),
        markedSide: trial.cue === "n" ? null : cuedSide,
        leadingSide: direction > 0 ? cuedSide : direction < 0 ? otherSide : null
    }
}

// the shape that really came first (null at 0 ms)
export function penFirstShape(trial: Pick<PenPlannedTrial, "level" | "cue" | "cuedShape">): PenShape | null {
    const direction = penDirection(trial.level)
    if (direction === 0) return null
    return direction > 0 ? trial.cuedShape : penOtherShape(trial.cuedShape)
}

// --- the frame plan ----------------------------------------------------------------

export interface PenFramePlan {
    // the marking, the gap to the first shape and the step unit, in whole frames
    c: number
    g: number
    u: number
    // the median the plan was made with, and the actual step u x f
    frameMs: number
    stepMs: number
}

// a measured median, or the 60-Hz plan's frame when there is none
export function penUsableFrameMs(frameMs: number | null | undefined): number {
    return typeof frameMs === "number" && Number.isFinite(frameMs) && frameMs >= FRAME_MS_RANGE.min && frameMs <= FRAME_MS_RANGE.max ? frameMs : PEN_FALLBACK_FRAME_MS
}

// c = frames(50), g = max(1, frames(100) - c), u = frames(100 / 3); step = u x f
export function penFramePlan(frameMs: number | null | undefined): PenFramePlan {
    const f = penUsableFrameMs(frameMs)
    const c = framesForDuration(PEN_TIMING.CUE_MS, f)
    const g = Math.max(1, framesForDuration(PEN_TIMING.CTI_MS, f) - c)
    const u = framesForDuration(PEN_TIMING.STEP_MS, f)
    return { c, g, u, frameMs: f, stepMs: u * f }
}

export function penPlanText(plan: Pick<PenFramePlan, "c" | "g" | "u">): string {
    return `${plan.c},${plan.g},${plan.u}`
}

// A new measurement within a main part keeps the part's first plan when its
// median is at most 10 % off the first measurement of that part
export function penKeepsPlan(firstFrameMs: number, newFrameMs: number): boolean {
    if (!Number.isFinite(firstFrameMs) || firstFrameMs <= 0 || !Number.isFinite(newFrameMs)) return false
    return Math.abs(newFrameMs - firstFrameMs) / firstFrameMs <= PEN_THRESHOLDS.FRAME_CHANGE_MAX + 1e-9
}

// the planned onset difference of a level, |k| x u x f
export function penPlannedSoaMs(level: number, plan: Pick<PenFramePlan, "u" | "frameMs">): number {
    return Math.abs(penLevelK(level)) * plan.u * plan.frameMs
}

// --- the presentation check (status u) --------------------------------------------

export type PenSequenceStep = "fixation" | "cue" | "gap" | "first" | "both" | "deadline"

export interface PenFrameLog {
    onsets: Partial<Record<PenSequenceStep, number>>
    intervals: Partial<Record<PenSequenceStep, number[]>>
}

export type PenTimingFault = "frameStall" | "bothInterval" | "soaDeviation" | "ctiDeviation"

export interface PenPresentationCheck {
    // the measured onset difference (both - first; 0 at level 0) and the
    // measured time from the marking to the first shape (null without the frames)
    soaMs: number | null
    ctiMs: number | null
    bothIntervalMs: number | null
    fault: PenTimingFault | null
}

// The technical check of one presentation (the pattern of
// checkDotProbePresentation), f = the median of the last measurement:
// - a frame interval from the marking's frame up to and including the one
//   that ends with the frame of both shapes longer than 1.5 f;
// - the first interval from the frame of both shapes longer than 1.5 f
//   (without it, the time from that frame to the trial's end is its lower
//   bound: a stall right after the change delays the second shape unseen);
// - the measured onset difference more than f off |k| x u x f;
// - the measured marking-to-first-shape time more than f off (c + g) x f.
export function checkPriorEntryPresentation(input: { frameMs: number; plan: Pick<PenFramePlan, "c" | "g" | "u">; level: number; log: PenFrameLog; endMs?: number | null }): PenPresentationCheck {
    const { frameMs, plan, level, log } = input
    const onset = (step: PenSequenceStep) => {
        const value = log.onsets[step]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    }
    const finite = (values: number[] | undefined) => (values ?? []).filter((value) => Number.isFinite(value))
    const cue = onset("cue")
    const first = onset("first")
    const both = onset("both")
    const lead = [...finite(log.intervals.cue), ...finite(log.intervals.gap), ...finite(log.intervals.first)]
    const bothIntervals = finite(log.intervals.both)
    const bothIntervalMs = bothIntervals.length > 0 ? bothIntervals[0] : null
    const k = Math.abs(penLevelK(level))
    const soaMs = both === null ? null : k === 0 ? 0 : first === null ? null : both - first
    const firstShape = k === 0 ? both : first
    const ctiMs = cue !== null && firstShape !== null ? firstShape - cue : null
    const limit = FRAME_STALL_FACTOR * frameMs
    let fault: PenTimingFault | null = null
    if (cue !== null && lead.some((value) => value > limit)) fault = "frameStall"
    else if (both !== null) {
        if (bothIntervalMs !== null && bothIntervalMs > limit) fault = "bothInterval"
        else if (bothIntervalMs === null && typeof input.endMs === "number" && Number.isFinite(input.endMs) && input.endMs > limit) fault = "bothInterval"
        else if (soaMs !== null && Math.abs(soaMs - k * plan.u * frameMs) > frameMs) fault = "soaDeviation"
        else if (soaMs === null) fault = "soaDeviation"
        else if (ctiMs !== null && Math.abs(ctiMs - (plan.c + plan.g) * frameMs) > frameMs) fault = "ctiDeviation"
    }
    return { soaMs, ctiMs, bothIntervalMs, fault }
}

// --- the trial records ------------------------------------------------------------

export type PenTrialEnd =
    | { kind: "answer"; field: 0 | 1; method: PenInput; rtMs: number }
    | { kind: "early"; method: PenInput }
    | { kind: "timeout" }
    | { kind: "technical"; cause: PenInterruption }

export interface PenTrial {
    kind: "trial"
    segment: PenSegment
    judgment: PenJudgment
    isPractice: boolean
    // 1 or 2 in the practice, 0 in a main part
    round: number
    // 0-based within the segment
    index: number
    level: number
    cue: PenCue
    cuedShape: PenShape
    fixationMs: number
    status: PenStatus
    timingFault: PenTimingFault | null
    // the answer (kept for a technical trial, never scored)
    response: PenResponse | null
    method: PenInput | null
    // whole ms from the frame of both shapes
    rtMs: number | null
    // the measured onset difference (whole ms) and marking-to-first-shape time (0.1 ms)
    soaMs: number | null
    ctiMs: number | null
    // the planned onset difference |k| x u x f (0.1 ms), the plan, its step
    // and the median the check used
    plannedSoaMs: number
    plan: string
    stepMs: number
    frameMs: number
    // presses during the fixation (counted, ignored)
    earlyPresses: number
    // practice: the answer was right (null without an answer)
    correct: boolean | null
}

// the answer of a field: F (0) = circle / same time, J (1) = square / in sequence
export function penResponseOf(judgment: PenJudgment, field: 0 | 1): PenResponse {
    if (judgment === "toj") return field === 0 ? "c" : "q"
    return field === 0 ? "g" : "n"
}

// the right answer of a trial: the order judgment names the first shape
// (none at 0 ms), the simultaneity judgment g at 0 ms, else n
export function penCorrectResponse(judgment: PenJudgment, trial: Pick<PenPlannedTrial, "level" | "cue" | "cuedShape">): PenResponse | null {
    if (judgment === "sj") return penDirection(trial.level) === 0 ? "g" : "n"
    return penFirstShape(trial)
}

function roundTo(value: number, digits: number): number {
    const rounded = Number(value.toFixed(digits))
    return Object.is(rounded, -0) ? 0 : rounded
}

export interface PenTrialRecordInput {
    segment: PenSegment
    judgment: PenJudgment
    round: number
    index: number
    planned: PenPlannedTrial
    plan: PenFramePlan
    // the median of the last measurement (the check's f)
    checkFrameMs: number
    end: PenTrialEnd
    log: PenFrameLog
    // the time from the frame of both shapes to the trial's end (the lower bound of its first interval)
    endMs?: number | null
    earlyPresses: number
}

// a record from the trial's end: the precedence technical (h, z, then u) > a > s > v
export function buildPenTrialRecord(input: PenTrialRecordInput): PenTrial {
    const { planned, plan, end, judgment } = input
    const practice = isPenPracticeSegment(input.segment)
    // without a logged interval after the frame of both shapes, the answer's
    // time (from that frame) is the lower bound of that interval
    const endMs = input.endMs ?? (end.kind === "answer" ? end.rtMs : null)
    const check = checkPriorEntryPresentation({ frameMs: input.checkFrameMs, plan, level: planned.level, log: input.log, endMs })
    const interruption = end.kind === "technical" ? end.cause : null
    let status: PenStatus
    if (interruption !== null) status = interruption
    else if (check.fault !== null) status = "u"
    else if (end.kind === "early") status = "a"
    else if (end.kind === "timeout") status = "s"
    else status = "v"
    const response = end.kind === "answer" ? penResponseOf(judgment, end.field) : null
    const method = end.kind === "answer" || end.kind === "early" ? end.method : null
    const rtMs = end.kind === "answer" ? Math.max(0, Math.min(9999, Math.round(end.rtMs))) : null
    const right = penCorrectResponse(judgment, planned)
    return {
        kind: "trial",
        segment: input.segment,
        judgment,
        isPractice: practice,
        round: practice ? input.round : 0,
        index: input.index,
        level: planned.level,
        cue: planned.cue,
        cuedShape: planned.cuedShape,
        fixationMs: planned.fixationMs,
        status,
        timingFault: interruption === null ? check.fault : null,
        response,
        method,
        rtMs,
        soaMs: check.soaMs === null ? null : Math.max(0, Math.min(999, Math.round(Math.abs(check.soaMs)))),
        ctiMs: check.ctiMs === null ? null : roundTo(check.ctiMs, 1),
        plannedSoaMs: roundTo(penPlannedSoaMs(planned.level, plan), 1),
        plan: penPlanText(plan),
        stepMs: plan.stepMs,
        frameMs: input.checkFrameMs,
        earlyPresses: Math.max(0, input.earlyPresses),
        correct: status === "v" && response !== null && right !== null ? response === right : status === "v" ? false : null
    }
}

// --- the tokens --------------------------------------------------------------------

// <i><c><s><r><st><m>.<rt>.<soa>: level, marking side (n = none), shape in
// the marked box, answer (- none), status, input (- none), RT from the frame
// of both shapes (x none), measured onset difference (x without the frame of
// both shapes); at most 15 characters
export function penToken(trial: Pick<PenTrial, "level" | "cue" | "cuedShape" | "response" | "status" | "method" | "rtMs" | "soaMs">): string {
    const rt = trial.rtMs === null ? "x" : String(Math.max(0, Math.min(9999, Math.round(trial.rtMs))))
    const soa = trial.soaMs === null ? "x" : String(Math.max(0, Math.min(999, Math.round(trial.soaMs))))
    return `${trial.level}${trial.cue}${trial.cuedShape}${trial.response ?? "-"}${trial.status}${trial.method ? PEN_INPUT_CODES[trial.method] : "-"}.${rt}.${soa}`
}

export interface DecodedPenTrial {
    level: number
    cue: PenCue
    cuedShape: PenShape
    response: PenResponse | null
    status: PenStatus
    method: PenInput | null
    rtMs: number | null
    soaMs: number | null
}

const TOKEN = /^([0-8])([lrn])([cq])([cqgn-])([vashzu])([ktmpx-])\.(\d{1,4}|x)\.(\d{1,3}|x)$/

export function decodePenToken(token: string): DecodedPenTrial | null {
    const match = TOKEN.exec(token)
    if (!match) return null
    return {
        level: Number(match[1]),
        cue: match[2] as PenCue,
        cuedShape: match[3] as PenShape,
        response: match[4] === "-" ? null : (match[4] as PenResponse),
        status: match[5] as PenStatus,
        method: match[6] === "-" ? null : INPUT_BY_CODE[match[6]],
        rtMs: match[7] === "x" ? null : Number(match[7]),
        soaMs: match[8] === "x" ? null : Number(match[8])
    }
}

export const PEN_TRIAL_KEYS: Record<PenJudgment, readonly [string, string, string]> = {
    toj: ["tojTrials1", "tojTrials2", "tojTrials3"],
    sj: ["sjTrials1", "sjTrials2", "sjTrials3"]
}

// the main trials of a judgment from the summary's three strings
export function decodePenTrials(summary: Record<string, unknown>, judgment: PenJudgment): DecodedPenTrial[] {
    const trials: DecodedPenTrial[] = []
    for (const key of PEN_TRIAL_KEYS[judgment]) {
        const text = summary[key]
        if (typeof text !== "string" || text === "") continue
        for (const token of text.split(";")) {
            const decoded = decodePenToken(token)
            if (decoded) trials.push(decoded)
        }
    }
    return trials
}

// --- the end record ---------------------------------------------------------------

export interface PenMeasurement {
    segment: PenSegment
    // the median (null: two implausible measurements, the 60-Hz plan applied)
    frameMs: number | null
    // a new measurement within a main part more than 10 % off its first one
    // (the plan switched from the next trial on: the part has no value)
    switched: boolean
}

export interface PenEndRecord {
    kind: "end"
    skipped: boolean
    endedEarly: boolean
    abortPhase: PenAbortPhase | null
    repeat: boolean
    seed: number | null
    generatorVersion: string
    materialVersion: string
    blockOrder: PenBlockOrder
    uiLanguage: string
    devicePixelRatio: number | null
    windowBlurs: number
    durationSec: number | null
    measurements: PenMeasurement[]
}

export type PenRecord = PenTrial | PenEndRecord

export function isPenEndRecord(record: PenRecord): record is PenEndRecord {
    return record.kind === "end"
}

// --- the personal estimates -------------------------------------------------------

export interface PenLevelCounts {
    // valid trials per level, and those with the counted answer ("marked shape first" / "same time")
    n: number[]
    k: number[]
}

export function penLevelCounts(trials: ReadonlyArray<Pick<PenTrial, "level" | "status" | "response" | "cuedShape">>, judgment: PenJudgment): PenLevelCounts {
    const n = new Array<number>(PEN_STRUCTURE.LEVELS).fill(0)
    const k = new Array<number>(PEN_STRUCTURE.LEVELS).fill(0)
    for (const trial of trials) {
        if (trial.status !== "v" || trial.response === null) continue
        n[trial.level] += 1
        const counted = judgment === "toj" ? trial.response === trial.cuedShape : trial.response === "g"
        if (counted) k[trial.level] += 1
    }
    return { n, k }
}

// The Spearman-Kärber location of the order curve (Miller & Ulrich, 2001),
// with x_i = (i - 4) s and the shares p_i = k_i / n_i (unequal n_i allowed,
// no monotonisation): PSS = x_8 + s / 2 - s Σ p_i; null when a level has no
// valid trial. The shift towards the marked shape is -PSS.
export function penSpearmanKarber(counts: PenLevelCounts, stepMs: number): number | null {
    if (counts.n.some((value) => value <= 0)) return null
    const sum = counts.n.reduce((total, n, index) => total + counts.k[index] / n, 0)
    const lastX = penLevelK(PEN_STRUCTURE.LEVELS - 1) * stepMs
    return lastX + stepMs / 2 - stepMs * sum
}

// correct orders at 100 and 133 ms: (k_7 + k_8 + (n_0 - k_0) + (n_1 - k_1)) / (n_0 + n_1 + n_7 + n_8), %
export function penOrderCorrectPct(counts: PenLevelCounts): number | null {
    const total = counts.n[0] + counts.n[1] + counts.n[7] + counts.n[8]
    if (total <= 0) return null
    const correct = counts.k[7] + counts.k[8] + (counts.n[0] - counts.k[0]) + (counts.n[1] - counts.k[1])
    return (100 * correct) / total
}

// "same time" at the small differences (levels 3-5) minus at 100 and 133 ms (0, 1, 7, 8), points
export function penSjContrast(counts: PenLevelCounts): number | null {
    const levels = [0, 1, 3, 4, 5, 7, 8]
    if (levels.some((level) => counts.n[level] <= 0)) return null
    const q = (level: number) => counts.k[level] / counts.n[level]
    return 100 * ((q(3) + q(4) + q(5)) / 3 - (q(0) + q(1) + q(7) + q(8)) / 4)
}

// The centroid of the "same time" answers, C = Σ x_i q_i / Σ q_i over the
// nine levels (the actual step); the shift towards the marked shape is -C
export function penSjCentroid(counts: PenLevelCounts, stepMs: number): number | null {
    if (counts.n.some((value) => value <= 0)) return null
    let weights = 0
    let moment = 0
    counts.n.forEach((n, index) => {
        const q = counts.k[index] / n
        weights += q
        moment += penLevelK(index) * stepMs * q
    })
    return weights > 0 ? moment / weights : null
}

export type PenTojStatus = "ok" | "tooFew" | "noOrder" | "mixedStep" | "notRun"
export type PenSjStatus = "ok" | "tooFew" | "flat" | "mixedStep" | "notRun"

function enoughValid(counts: PenLevelCounts): boolean {
    const total = counts.n.reduce((sum, value) => sum + value, 0)
    return counts.n.every((value) => value >= PEN_THRESHOLDS.MIN_VALID_PER_LEVEL) && total >= PEN_THRESHOLDS.MIN_VALID_TOTAL
}

export function penTojStatus(input: { complete: boolean; mixedStep: boolean; counts: PenLevelCounts }): PenTojStatus {
    if (!input.complete) return "notRun"
    if (input.mixedStep) return "mixedStep"
    if (!enoughValid(input.counts)) return "tooFew"
    const correct = penOrderCorrectPct(input.counts)
    if (correct === null || correct < PEN_THRESHOLDS.MIN_ORDER_CORRECT_PCT) return "noOrder"
    return "ok"
}

export function penSjStatus(input: { complete: boolean; mixedStep: boolean; counts: PenLevelCounts }): PenSjStatus {
    if (!input.complete) return "notRun"
    if (input.mixedStep) return "mixedStep"
    if (!enoughValid(input.counts)) return "tooFew"
    const contrast = penSjContrast(input.counts)
    if (contrast === null || contrast < PEN_THRESHOLDS.MIN_SJ_CONTRAST_PTS) return "flat"
    return "ok"
}

// --- the summary --------------------------------------------------------------------

export interface PriorEntrySummary {
    // the main values (ms, one decimal; null without a value: never 0)
    peToj: number | null
    peSj: number | null
    peDiff: number | null
    tojStatus: PenTojStatus
    sjStatus: PenSjStatus
    blockOrder: PenBlockOrder
    // "k/n|…" over the nine levels: "marked shape first" / "same time" of the valid answers
    tojCuedFirst: string
    sjSimultaneous: string
    // descriptive values (%, points; one decimal)
    tojAt0Pct: number | null
    sjAt0Pct: number | null
    tojOrderCorrectPct: number | null
    sjContrastPts: number | null
    circleFirstPct: number | null
    // "order|simultaneity": the median answer time of the valid trials (whole ms, x none)
    medianAnswerMs: string
    // counts: "v,a,s,t|v,a,s,t" (t = h + z + u) and "h,z,u|h,z,u" per judgment (order|simultaneity)
    trialCounts: string
    technicalByCause: string
    earlyPresses: number
    windowBlurs: number
    // the main part's answers "key|touch|mouse|pen|assistive"
    inputMethods: string
    // "t1|t2|s1|s2": correct of 4 per practice round, x for a round not run
    practiceCorrect: string
    practiceInterrupted: number
    mainTrials: number
    // "order practice|order|simultaneity practice|simultaneity": the median
    // frame of the section's last measurement (two decimals; x = the 60-Hz
    // plan without a plausible measurement; - = not run)
    frameMs: string
    // "c,g,u|c,g,u" and "order|simultaneity": the first plan of each main part and its step (- not run)
    framePlan: string
    stepMs: string
    // "a,b,c,d|a,b,c,d": the median measured onset difference per |k| = 1 ... 4 (whole ms, x none)
    soaMeasuredMedians: string
    ctiMeasuredMedian: number | null
    devicePixelRatio: number | null
    tojTrials1: string
    tojTrials2: string
    tojTrials3: string
    sjTrials1: string
    sjTrials2: string
    sjTrials3: string
    // "t:…|s:…": the 4 tokens of each judgment's last practice round in plan order
    practiceTrials: string
    seed: number | null
    generatorVersion: string
    materialVersion: string
    uiLanguage: string
    durationSec: number | null
    skipped: boolean
    endedEarly: boolean
    abortPhase: PenAbortPhase | null
    repeat: boolean
    qualityExclude: boolean
    // the platform's quality fields, both always 0: the task's own rule decides
    suspectCount: number
    timeoutRate: number
}

// the summary's 47 keys in their order (the CSV, the tests)
export const PEN_SUMMARY_KEYS: ReadonlyArray<keyof PriorEntrySummary> = [
    "peToj", "peSj", "peDiff", "tojStatus", "sjStatus", "blockOrder",
    "tojCuedFirst", "sjSimultaneous",
    "tojAt0Pct", "sjAt0Pct", "tojOrderCorrectPct", "sjContrastPts", "circleFirstPct", "medianAnswerMs",
    "trialCounts", "technicalByCause", "earlyPresses", "windowBlurs", "inputMethods", "practiceCorrect", "practiceInterrupted", "mainTrials",
    "frameMs", "framePlan", "stepMs", "soaMeasuredMedians", "ctiMeasuredMedian", "devicePixelRatio",
    "tojTrials1", "tojTrials2", "tojTrials3", "sjTrials1", "sjTrials2", "sjTrials3", "practiceTrials",
    "seed", "generatorVersion", "materialVersion", "uiLanguage", "durationSec",
    "skipped", "endedEarly", "abortPhase", "repeat", "qualityExclude", "suspectCount", "timeoutRate"
]

export function penMedian(values: readonly number[]): number | null {
    const finite = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b)
    if (finite.length === 0) return null
    const middle = Math.floor(finite.length / 2)
    return finite.length % 2 === 0 ? (finite[middle - 1] + finite[middle]) / 2 : finite[middle]
}

function share(numerator: number, denominator: number): number | null {
    return denominator > 0 ? roundTo((100 * numerator) / denominator, 1) : null
}

// the practice trials of a round that count: the last attempt per place
// that was not voided (h, z: a voided practice trial is shown again)
export function penPracticeRound(trials: readonly PenTrial[], judgment: PenJudgment, round: number): PenTrial[] {
    const byIndex = new Map<number, PenTrial>()
    for (const trial of trials) {
        if (!trial.isPractice || trial.judgment !== judgment || trial.round !== round) continue
        if (trial.status === "h" || trial.status === "z") continue
        byIndex.set(trial.index, trial)
    }
    return [...byIndex.entries()].sort(([a], [b]) => a - b).map(([, trial]) => trial)
}

// "correct" = status v with the right answer
export function penPracticeCorrect(trials: readonly PenTrial[], judgment: PenJudgment, round: number): number {
    return penPracticeRound(trials, judgment, round).filter((trial) => trial.status === "v" && trial.correct === true).length
}

function countsText(counts: PenLevelCounts): string {
    return counts.n.map((n, index) => `${counts.k[index]}/${n}`).join("|")
}

export interface PenJudgmentScores {
    complete: boolean
    mixedStep: boolean
    counts: PenLevelCounts
    stepMs: number | null
    plan: string | null
    status: PenTojStatus | PenSjStatus
    value: number | null
}

function scoreJudgment(judgment: PenJudgment, main: readonly PenTrial[], measurements: readonly PenMeasurement[], blockSegment: PenSegment | null): PenJudgmentScores {
    const trials = main.filter((trial) => trial.judgment === judgment)
    const complete = trials.length === PEN_STRUCTURE.TRIALS_PER_PART
    const mixedStep = blockSegment !== null && measurements.some((entry) => entry.segment === blockSegment && entry.switched)
    const counts = penLevelCounts(trials, judgment)
    const first = trials[0] ?? null
    const stepMs = first ? first.stepMs : null
    if (judgment === "toj") {
        const status = penTojStatus({ complete, mixedStep, counts })
        const pss = status === "ok" && stepMs !== null ? penSpearmanKarber(counts, stepMs) : null
        return { complete, mixedStep, counts, stepMs, plan: first?.plan ?? null, status, value: pss === null ? null : roundTo(-pss, 1) }
    }
    const status = penSjStatus({ complete, mixedStep, counts })
    const centroid = status === "ok" && stepMs !== null ? penSjCentroid(counts, stepMs) : null
    return { complete, mixedStep, counts, stepMs, plan: first?.plan ?? null, status, value: centroid === null ? null : roundTo(-centroid, 1) }
}

function blockSegmentOf(blockOrder: PenBlockOrder, judgment: PenJudgment): PenSegment {
    return penJudgmentOfPart(blockOrder, 1) === judgment ? "block1" : "block2"
}

function practiceSegmentOf(blockOrder: PenBlockOrder, judgment: PenJudgment): PenSegment {
    return penJudgmentOfPart(blockOrder, 1) === judgment ? "practice1" : "practice2"
}

export function computePriorEntrySummary(records: readonly PenRecord[]): PriorEntrySummary {
    const end = records.find(isPenEndRecord) ?? null
    const trials = records.filter((record): record is PenTrial => !isPenEndRecord(record))
    const main = trials.filter((trial) => !trial.isPractice)
    const skipped = end?.skipped === true && main.length === 0
    const endedEarly = end?.endedEarly === true
    const repeat = end?.repeat === true
    const blockOrder: PenBlockOrder = end && isPenBlockOrder(end.blockOrder) ? end.blockOrder : "tojFirst"
    const measurements = end?.measurements ?? []
    const toj = scoreJudgment("toj", main, measurements, blockSegmentOf(blockOrder, "toj"))
    const sj = scoreJudgment("sj", main, measurements, blockSegmentOf(blockOrder, "sj"))
    // a part's descriptive values only for a finished part on one plan: a
    // part that did not run (or ran in part) or ran mixed-step stores none
    const described = (scores: PenJudgmentScores) => scores.status !== "notRun" && scores.status !== "mixedStep"
    const describedOf = (judgment: PenJudgment) => described(judgment === "toj" ? toj : sj)
    const mainOf = (judgment: PenJudgment) => main.filter((trial) => trial.judgment === judgment)
    const statusCount = (judgment: PenJudgment, statuses: readonly PenStatus[]) => mainOf(judgment).filter((trial) => statuses.includes(trial.status)).length
    const trialRow = (judgment: PenJudgment) => [statusCount(judgment, ["v"]), statusCount(judgment, ["a"]), statusCount(judgment, ["s"]), statusCount(judgment, ["h", "z", "u"])].join(",")
    const causeRow = (judgment: PenJudgment) => [statusCount(judgment, ["h"]), statusCount(judgment, ["z"]), statusCount(judgment, ["u"])].join(",")
    const validOf = (judgment: PenJudgment) => mainOf(judgment).filter((trial) => trial.status === "v" && trial.rtMs !== null)
    const medianRt = (judgment: PenJudgment) => {
        if (!describedOf(judgment)) return "x"
        const median = penMedian(validOf(judgment).map((trial) => trial.rtMs as number))
        return median === null ? "x" : String(Math.round(median))
    }
    const tojValid = validOf("toj")
    const at0 = (scores: PenJudgmentScores) => (described(scores) ? share(scores.counts.k[PEN_STRUCTURE.ZERO_INDEX], scores.counts.n[PEN_STRUCTURE.ZERO_INDEX]) : null)
    const orderCorrect = described(toj) ? penOrderCorrectPct(toj.counts) : null
    const contrast = described(sj) ? penSjContrast(sj.counts) : null
    // the practice: a round ran once it showed a trial
    const practiceRan = (judgment: PenJudgment, round: number) => trials.some((trial) => trial.isPractice && trial.judgment === judgment && trial.round === round)
    const practiceCell = (judgment: PenJudgment, round: number) => (practiceRan(judgment, round) ? String(penPracticeCorrect(trials, judgment, round)) : "x")
    const lastRound = (judgment: PenJudgment) => (practiceRan(judgment, 2) ? 2 : practiceRan(judgment, 1) ? 1 : 0)
    const practiceTokens = (judgment: PenJudgment) => {
        const round = lastRound(judgment)
        return round > 0 ? penPracticeRound(trials, judgment, round).map(penToken).join(";") : ""
    }
    // the last measurement of each section (x: the 60-Hz plan; -: not run)
    const sectionFrame = (segment: PenSegment) => {
        const entries = measurements.filter((entry) => entry.segment === segment)
        if (entries.length === 0) return "-"
        const last = entries[entries.length - 1]
        return typeof last.frameMs === "number" && Number.isFinite(last.frameMs) ? last.frameMs.toFixed(2) : "x"
    }
    const soaMedians = (judgment: PenJudgment) => [1, 2, 3, 4].map((k) => {
        const values = mainOf(judgment).filter((trial) => Math.abs(penLevelK(trial.level)) === k && trial.soaMs !== null).map((trial) => trial.soaMs as number)
        const median = penMedian(values)
        return median === null ? "x" : String(Math.round(median))
    }).join(",")
    const ctiMedian = penMedian(main.filter((trial) => trial.ctiMs !== null).map((trial) => trial.ctiMs as number))
    const tokens = (judgment: PenJudgment) => mainOf(judgment).map(penToken)
    const slice = (judgment: PenJudgment, part: number) => tokens(judgment).slice(part * PEN_STRUCTURE.TOKENS_PER_STRING, (part + 1) * PEN_STRUCTURE.TOKENS_PER_STRING).join(";")
    // the main part's answers by input (a too-early press keeps its input in its token only)
    const methodCounts = PEN_INPUTS.map((method) => main.filter((trial) => trial.response !== null && trial.method === method).length)
    const peToj = toj.value
    const peSj = sj.value
    return {
        peToj,
        peSj,
        peDiff: peToj !== null && peSj !== null ? roundTo(peToj - peSj, 1) : null,
        tojStatus: toj.status as PenTojStatus,
        sjStatus: sj.status as PenSjStatus,
        blockOrder,
        tojCuedFirst: countsText(toj.counts),
        sjSimultaneous: countsText(sj.counts),
        tojAt0Pct: at0(toj),
        sjAt0Pct: at0(sj),
        tojOrderCorrectPct: orderCorrect === null ? null : roundTo(orderCorrect, 1),
        sjContrastPts: contrast === null ? null : roundTo(contrast, 1),
        circleFirstPct: described(toj) ? share(tojValid.filter((trial) => trial.response === "c").length, tojValid.length) : null,
        medianAnswerMs: `${medianRt("toj")}|${medianRt("sj")}`,
        trialCounts: `${trialRow("toj")}|${trialRow("sj")}`,
        technicalByCause: `${causeRow("toj")}|${causeRow("sj")}`,
        earlyPresses: main.reduce((sum, trial) => sum + trial.earlyPresses, 0),
        windowBlurs: Math.max(0, Math.round(end?.windowBlurs ?? 0)),
        inputMethods: methodCounts.join("|"),
        practiceCorrect: [practiceCell("toj", 1), practiceCell("toj", 2), practiceCell("sj", 1), practiceCell("sj", 2)].join("|"),
        practiceInterrupted: trials.filter((trial) => trial.isPractice && (trial.status === "h" || trial.status === "z")).length,
        mainTrials: main.length,
        frameMs: [practiceSegmentOf(blockOrder, "toj"), blockSegmentOf(blockOrder, "toj"), practiceSegmentOf(blockOrder, "sj"), blockSegmentOf(blockOrder, "sj")].map(sectionFrame).join("|"),
        framePlan: `${toj.plan ?? "-"}|${sj.plan ?? "-"}`,
        stepMs: `${toj.stepMs === null ? "-" : toj.stepMs.toFixed(1)}|${sj.stepMs === null ? "-" : sj.stepMs.toFixed(1)}`,
        soaMeasuredMedians: `${soaMedians("toj")}|${soaMedians("sj")}`,
        ctiMeasuredMedian: ctiMedian === null ? null : roundTo(ctiMedian, 1),
        devicePixelRatio: end?.devicePixelRatio ?? null,
        tojTrials1: slice("toj", 0),
        tojTrials2: slice("toj", 1),
        tojTrials3: slice("toj", 2),
        sjTrials1: slice("sj", 0),
        sjTrials2: slice("sj", 1),
        sjTrials3: slice("sj", 2),
        practiceTrials: `t:${practiceTokens("toj")}|s:${practiceTokens("sj")}`,
        seed: end && typeof end.seed === "number" && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? PEN_GENERATOR_VERSION,
        materialVersion: end?.materialVersion ?? PEN_MATERIAL_VERSION,
        uiLanguage: end?.uiLanguage === "de" ? "de" : "en",
        durationSec: end && typeof end.durationSec === "number" && Number.isFinite(end.durationSec) ? Math.max(0, Math.round(end.durationSec)) : null,
        skipped,
        endedEarly,
        abortPhase: endedEarly ? end?.abortPhase ?? null : null,
        repeat,
        // the task's own rule: a repeat, a skipped and an ended run stay in
        // the CSV (with the values of a finished part) and out of the class
        qualityExclude: repeat || skipped || endedEarly,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- numbers as the result shows them ---------------------------------------------

// A number in the page's language (German: decimal comma) with fixed
// decimals, rounded as the class card rounds it (Intl.NumberFormat: half
// away from zero); the sign apart: 0 when the shown digits are all zero
export function penNumberParts(value: number, locale: string, decimals: number): { text: string; sign: -1 | 0 | 1 } {
    const text = new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: false }).format(Math.abs(value))
    const sign = Number(text.replace(",", ".")) === 0 ? 0 : value < 0 ? -1 : 1
    return { text, sign }
}

// signed: + or − (U+2212; none on a value that rounds to zero)
export function formatPenNumber(value: number, locale: string, decimals: number, signed = false): string {
    const { text, sign } = penNumberParts(value, locale, decimals)
    if (sign === 0) return text
    return `${sign < 0 ? "−" : signed ? "+" : ""}${text}`
}

// --- the class view's readers -----------------------------------------------------

const finiteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// a "k/n|…" string as nine pairs (null when it is not one)
export function penParseCounts(value: unknown): PenLevelCounts | null {
    if (typeof value !== "string") return null
    const cells = value.split("|")
    if (cells.length !== PEN_STRUCTURE.LEVELS) return null
    const n: number[] = []
    const k: number[] = []
    for (const cell of cells) {
        const match = /^(\d+)\/(\d+)$/.exec(cell)
        if (!match) return null
        k.push(Number(match[1]))
        n.push(Number(match[2]))
    }
    return { n, k }
}

// a person's share (%) at one level of a curve, null without valid trials there
export function penShareAt(summary: Record<string, unknown>, key: "tojCuedFirst" | "sjSimultaneous", level: number): number | null {
    const counts = penParseCounts(summary[key])
    if (!counts || counts.n[level] <= 0) return null
    return (100 * counts.k[level]) / counts.n[level]
}

// "a|b" or "a,b,c|d,e,f": one side of a pipe (0 = order, 1 = simultaneity) as numbers (x and - give null)
export function penParseSide(value: unknown, side: 0 | 1, length: number): Array<number | null> {
    const empty = new Array<number | null>(length).fill(null)
    if (typeof value !== "string") return empty
    const parts = value.split("|")
    if (parts.length !== 2) return empty
    const cells = parts[side].split(",")
    if (cells.length !== length) return empty
    return cells.map((cell) => (/^-?\d+(\.\d+)?$/.test(cell) ? Number(cell) : null))
}

// the main trials of a judgment by outcome: valid, too early, no answer, technical
export function penTrialCountsOf(summary: Record<string, unknown>, judgment: PenJudgment): Array<number | null> {
    return penParseSide(summary.trialCounts, judgment === "toj" ? 0 : 1, 4)
}

// the technical trials of a judgment by cause: h, z, u
export function penTechnicalOf(summary: Record<string, unknown>, judgment: PenJudgment): Array<number | null> {
    return penParseSide(summary.technicalByCause, judgment === "toj" ? 0 : 1, 3)
}

// a pipe of single numbers ("a|b|c|d"), x and - as null
export function penParsePipe(value: unknown, length: number): Array<number | null> {
    const empty = new Array<number | null>(length).fill(null)
    if (typeof value !== "string") return empty
    const cells = value.split("|")
    if (cells.length !== length) return empty
    return cells.map((cell) => (/^-?\d+(\.\d+)?$/.test(cell) ? Number(cell) : null))
}

// the frame rate (Hz) of a run: the median frame of its main parts' measurements
export function penRefreshHz(summary: Record<string, unknown>): number | null {
    const frames = penParsePipe(summary.frameMs, 4)
    const main = [frames[1], frames[3]].filter(finiteNumber)
    const median = penMedian(main)
    return median === null || median <= 0 ? null : 1000 / median
}

// a run in which a section ran on the 60-Hz plan without a plausible measurement
export function penUnmeasurable(summary: Record<string, unknown>): boolean {
    return typeof summary.frameMs === "string" && summary.frameMs.split("|").includes("x")
}

// the lowest measured frame rate of a run (Hz), over its measured sections
export function penLowestHz(summary: Record<string, unknown>): number | null {
    const frames = penParsePipe(summary.frameMs, 4).filter(finiteNumber).filter((value) => value > 0)
    return frames.length > 0 ? 1000 / Math.max(...frames) : null
}

// the steps of a run's main parts (ms)
export function penStepsOf(summary: Record<string, unknown>): number[] {
    return penParsePipe(summary.stepMs, 2).filter(finiteNumber)
}

// a step more than 10 % off the nominal 33.3 ms
export function penStepDeviates(summary: Record<string, unknown>): boolean {
    return penStepsOf(summary).some((step) => Math.abs(step - PEN_TIMING.STEP_MS) / PEN_TIMING.STEP_MS > PEN_THRESHOLDS.STEP_DEVIATION_MAX)
}

// a run that ran (or began) the given judgment's main part
export function penHasJudgment(summary: Record<string, unknown>, judgment: PenJudgment): boolean {
    const counts = penTrialCountsOf(summary, judgment)
    return counts.every(finiteNumber) && (counts as number[]).reduce((sum, value) => sum + value, 0) > 0
}

// "same time" at 100 and 133 ms (levels 0, 1, 7, 8), % of the valid answers there
export function penSjWideShare(summary: Record<string, unknown>): number | null {
    const counts = penParseCounts(summary.sjSimultaneous)
    if (!counts) return null
    const levels = [0, 1, 7, 8]
    const n = levels.reduce((sum, level) => sum + counts.n[level], 0)
    if (n <= 0) return null
    return (100 * levels.reduce((sum, level) => sum + counts.k[level], 0)) / n
}

// the mean of finite values with its 95 % t-interval (two-sided)
export function penMeanInterval(values: readonly number[]): { mean: number; low: number; high: number; count: number } | null {
    const finite = values.filter(finiteNumber)
    if (finite.length === 0) return null
    const mean = finite.reduce((sum, value) => sum + value, 0) / finite.length
    if (finite.length < 2) return { mean, low: mean, high: mean, count: finite.length }
    const variance = finite.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (finite.length - 1)
    const half = studentT975(finite.length - 1) * Math.sqrt(variance / finite.length)
    return { mean, low: mean - half, high: mean + half, count: finite.length }
}

// the 97.5 % quantile of Student's t (a table up to 30 degrees of freedom, then 1.96 + 2.4 / df)
function studentT975(df: number): number {
    const table = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086, 2.08, 2.074, 2.069, 2.064, 2.06, 2.056, 2.052, 2.048, 2.045, 2.042]
    if (df <= 0) return Number.NaN
    if (df <= table.length) return table[df - 1]
    return 1.96 + 2.4 / df
}

// --- Simulate class -----------------------------------------------------------------

// The planning model of the specification (own planning values, no
// literature values): a true shift of the order judgment of N(20, 10) ms and
// of the simultaneity judgment of N(10, 8) ms per person, order curves with
// a spread of 30-90 ms, simultaneity windows with a half-width of 30-150 ms,
// 1-8 % slips; answers by keys or touch
export interface SimulatedPriorEntryProfile {
    tojShiftMs: number
    sjShiftMs: number
    tojSigmaMs: number
    sjHalfWidthMs: number
    lapse: number
    answerMs: number
    earlyRate: number
    timeoutRate: number
    technicalRate: number
    input: "key" | "touch"
}

function gaussian(random: () => number): number {
    const u = Math.max(1e-9, random())
    const v = random()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

// the standard normal distribution function (Abramowitz & Stegun 7.1.26)
function normalCdf(x: number): number {
    const z = Math.abs(x) / Math.SQRT2
    const t = 1 / (1 + 0.3275911 * z)
    const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z)
    return x >= 0 ? (1 + erf) / 2 : (1 - erf) / 2
}

export function drawSimulatedPriorEntryProfile(random: () => number): SimulatedPriorEntryProfile {
    return {
        tojShiftMs: 20 + 10 * gaussian(random),
        sjShiftMs: 10 + 8 * gaussian(random),
        tojSigmaMs: 30 + 60 * random(),
        sjHalfWidthMs: 30 + 120 * random(),
        lapse: 0.01 + 0.07 * random(),
        answerMs: 650 + 250 * random(),
        earlyRate: 0.004,
        timeoutRate: 0.008,
        technicalRate: 0.003,
        input: random() < 0.4 ? "touch" : "key"
    }
}

// the probability of the counted answer at a physical onset difference d (ms, + = the marked shape first)
export function simulatedPenProbability(profile: SimulatedPriorEntryProfile, judgment: PenJudgment, d: number): number {
    if (judgment === "toj") {
        // the curve crosses 50 % at -shift
        return profile.lapse / 2 + (1 - profile.lapse) * normalCdf((d + profile.tojShiftMs) / profile.tojSigmaMs)
    }
    // a flat-topped window around -shift with P = 0.5 at its half-width
    const distance = Math.abs(d + profile.sjShiftMs) / profile.sjHalfWidthMs
    return profile.lapse / 2 + (1 - profile.lapse) * Math.pow(2, -Math.pow(distance, 4))
}

// A complete simulated run: the plan of a fresh seed, every trial answered
// by the profile and recorded as the runner would (frame logs at an even rate)
export function simulatePriorEntryRecords(
    random: () => number,
    profile: SimulatedPriorEntryProfile,
    options: { blockOrder?: PenBlockOrder; frameMs?: number; uiLanguage?: string; devicePixelRatio?: number | null } = {}
): PenRecord[] {
    const seed = drawSeed(random)
    const blockOrder = options.blockOrder ?? drawPenBlockOrder(random)
    const plan = buildPriorEntryPlan(seed, blockOrder)
    const framePlan = penFramePlan(options.frameMs)
    const f = framePlan.frameMs
    const records: PenRecord[] = []
    const logOf = (level: number): PenFrameLog => {
        const cue = 10000
        const gap = cue + framePlan.c * f
        const firstAt = cue + (framePlan.c + framePlan.g) * f
        const lead = Math.abs(penLevelK(level)) * framePlan.u
        const both = firstAt + lead * f
        const onsets: PenFrameLog["onsets"] = { fixation: cue - 600, cue, gap, both }
        const intervals: PenFrameLog["intervals"] = { cue: new Array(framePlan.c).fill(f), gap: new Array(framePlan.g).fill(f), both: [f] }
        if (lead > 0) {
            onsets.first = firstAt
            intervals.first = new Array(lead).fill(f)
        }
        return { onsets, intervals }
    }
    const run = (segment: PenSegment, round: number, planned: readonly PenPlannedTrial[]) => {
        const judgment = penJudgmentOfSegment(blockOrder, segment)
        planned.forEach((trial, index) => {
            const practice = isPenPracticeSegment(segment)
            let end: PenTrialEnd
            if (!practice && random() < profile.technicalRate) end = { kind: "technical", cause: random() < 0.5 ? "h" : "z" }
            else if (random() < profile.earlyRate) end = { kind: "early", method: profile.input }
            else if (random() < profile.timeoutRate) end = { kind: "timeout" }
            else {
                const d = penLevelK(trial.level) * framePlan.stepMs
                const counted = random() < simulatedPenProbability(profile, judgment, d)
                let field: 0 | 1
                if (judgment === "toj") {
                    // the counted answer names the shape in the marked box
                    const named = counted ? trial.cuedShape : penOtherShape(trial.cuedShape)
                    field = named === "c" ? 0 : 1
                } else {
                    field = counted ? 0 : 1
                }
                end = { kind: "answer", field, method: profile.input, rtMs: Math.min(2400, Math.max(180, profile.answerMs + 180 * gaussian(random))) }
            }
            records.push(buildPenTrialRecord({ segment, judgment, round, index, planned: trial, plan: framePlan, checkFrameMs: f, end, log: logOf(trial.level), endMs: null, earlyPresses: 0 }))
        })
    }
    const first = penJudgmentOfPart(blockOrder, 1)
    const second = penJudgmentOfPart(blockOrder, 2)
    run("practice1", 1, plan.practice[first][0])
    run("block1", 0, plan.main[first])
    run("practice2", 1, plan.practice[second][0])
    run("block2", 0, plan.main[second])
    const frame = typeof options.frameMs === "number" && Number.isFinite(options.frameMs) ? Number(options.frameMs.toFixed(3)) : null
    records.push({
        kind: "end",
        skipped: false,
        endedEarly: false,
        abortPhase: null,
        repeat: false,
        seed,
        generatorVersion: plan.generatorVersion,
        materialVersion: PEN_MATERIAL_VERSION,
        blockOrder,
        uiLanguage: options.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: options.devicePixelRatio ?? null,
        windowBlurs: 0,
        durationSec: Math.round(270 + 40 * random()),
        measurements: PEN_SEGMENTS.map((segment) => ({ segment, frameMs: frame, switched: false }))
    })
    return records
}

// The reconciler of "Simulate class": a fresh complete run per synthetic
// student with the assigned order of the parts (the factor key equals the
// summary key, so the simulation follows the server), scored by the task's
// own summary, so the tokens, the curves and the values always agree. The
// seed's interface language, its frame time (only 2 to 100 ms) and pixel
// ratio are kept; a skipped seed stays skipped.
export function reconcileSimulatedPriorEntrySummary(variant: Record<string, unknown>, seed: Record<string, unknown>, random: () => number): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const frameMs = penParsePipe(seed.frameMs, 4).find((value): value is number => typeof value === "number" && value >= FRAME_MS_RANGE.min && value <= FRAME_MS_RANGE.max)
    const blockOrder = isPenBlockOrder(variant.blockOrder) ? variant.blockOrder : isPenBlockOrder(seed.blockOrder) ? seed.blockOrder : undefined
    const records = simulatePriorEntryRecords(random, drawSimulatedPriorEntryProfile(random), {
        blockOrder,
        frameMs: frameMs ?? 1000 / 60,
        uiLanguage: seed.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: typeof seed.devicePixelRatio === "number" ? seed.devicePixelRatio : null
    })
    return computePriorEntrySummary(records) as unknown as Record<string, unknown>
}
