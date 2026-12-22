// "Arrows and Patterns" (response_priming, v0.20.7): the pure part shared by
// the runner (response_priming.tsx), the presenter
// (responsePrimingPresenter.ts), the rehearsal reconciler and the unit tests.
//
// Response priming with arrows in the arrangement of a line mask (no
// superimposed arrows): a small double arrow (the prime) for two frames at
// 60 Hz in the middle, then nothing (v), the mask together with the large
// double arrow above or below the middle (k, mask-target SOA 0 ms) or the
// mask for 100 ms and then the target (l, SOA 100 ms); the target for 100
// ms, then an empty field until the answer (F = left, J = right), at most
// 1500 ms from the target's first frame. Fully within the person.
//
// The plan (generator rpr-gen-1, one seed per run): 12 practice trials (4
// per condition, the first two without a mask, at most 2 equal conditions in
// a row), 168 main trials in two blocks of 84 (per block v 12, k 36, l 36,
// each half compatible, target directions and places balanced per cell; at
// most 3 equal conditions and 4 equal compatibilities, directions or places
// in a row, also across the block boundary), 24 identification trials (8 per
// condition, at most 3 equal conditions and prime directions and 4 equal
// places in a row). Every masked trial gets one of the 24 masks, never the
// same in two masked trials in a row.
//
// Frames: the measured median frame snaps to a nominal rate (50 … 240 Hz,
// within 2 %); prime P = max(1, ⌊R/30 + ½⌋), mask, empty field and target
// M = max(1, ⌊R/10 + ½⌋) frames (rounded half up from the nominal rate, so
// a microsecond of jitter never flips the plan at 75 or 165 Hz); without a
// nominal rate the same from the median.
//
// Scoring (the specification): status by precedence technical (h hidden
// page, w window change, z window size / zoom / orientation / stage, u
// irregular frames of the prime or of the mask / empty field) > a (an answer
// before the target or under 150 ms after it) > s (no answer within 1500 ms;
// a later answer before the window closed keeps its direction and time; the
// code tests "no answer at all" before a, with the same result) > f
// (the other direction) > v. Per cell (condition x compatibility) the median
// of the valid response times in whole ms; the effects are incompatible
// minus compatible. The two masked effects need a complete main part and at
// least 22 of 36 valid trials in each masked cell; the effect without a
// mask also at least 6 of 12 in both unmasked cells. A missing value is
// never 0. Numbers: taskMetadata.ts (RPR_*).

import { FRAME_MS_RANGE, FRAME_STALL_FACTOR, checkFramedPresentation } from "./frameTiming"
import {
    RPR_FALLBACK_FRAME_MS,
    RPR_GENERATOR_VERSION,
    RPR_MATERIAL_VERSION,
    RPR_STRUCTURE,
    RPR_THRESHOLDS,
    RPR_TIMING,
    responsePrimingQualifies
} from "./taskMetadata"
import { arrangeSequence, drawSeed, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"
import { numberTag } from "../locale"

// --- design ------------------------------------------------------------------------

export type RprCondition = "v" | "k" | "l"
export type RprCompat = "c" | "i"
export type RprDirection = "l" | "r"
export type RprPosition = "a" | "b"
export type RprSegment = "practice" | "block1" | "block2" | "id"
export const RPR_CONDITION_LIST: readonly RprCondition[] = ["v", "k", "l"]
export const RPR_COMPATS: readonly RprCompat[] = ["c", "i"]
export const RPR_DIRECTIONS: readonly RprDirection[] = ["l", "r"]
export const RPR_POSITIONS: readonly RprPosition[] = ["a", "b"]
export const RPR_SEGMENTS: readonly RprSegment[] = ["practice", "block1", "block2", "id"]
// the six cells in the order of every pipe string: vC, vI, kC, kI, lC, lI
export const RPR_CELLS: ReadonlyArray<{ condition: RprCondition; compat: RprCompat }> = RPR_CONDITION_LIST.flatMap((condition) => RPR_COMPATS.map((compat) => ({ condition, compat })))

export function otherDirection(direction: RprDirection): RprDirection {
    return direction === "l" ? "r" : "l"
}

// the prime's direction follows from the target's and the compatibility
export function primeDirectionOf(target: RprDirection, compat: RprCompat): RprDirection {
    return compat === "c" ? target : otherDirection(target)
}

// the field of a direction: 0 = F / left, 1 = J / right
export function fieldOfDirection(direction: RprDirection): 0 | 1 {
    return direction === "l" ? 0 : 1
}

export function directionOfField(index: number): RprDirection {
    return index === 1 ? "r" : "l"
}

export function isMaskedCondition(condition: RprCondition): boolean {
    return condition !== "v"
}

// --- the plan ----------------------------------------------------------------------

export interface RprPlannedTrial {
    condition: RprCondition
    compat: RprCompat
    // the target's and the prime's direction
    target: RprDirection
    prime: RprDirection
    // the target above (a) or below (b) the middle
    position: RprPosition
    // the mask's index 0-23 (null without a mask)
    mask: number | null
}

export interface RprPlan {
    seed: number
    generatorVersion: string
    // the practice round and the repeat round (12 trials each)
    practice: [RprPlannedTrial[], RprPlannedTrial[]]
    // two blocks of 84
    blocks: [RprPlannedTrial[], RprPlannedTrial[]]
    // 24 identification trials
    id: RprPlannedTrial[]
}

function shuffled<T>(values: readonly T[], random: () => number): T[] {
    const copy = [...values]
    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
    }
    return copy
}

// half of a list's places above, half below, independent of the directions (from the seed)
function balancedPositions(count: number, random: () => number): RprPosition[] {
    const half = Math.floor(count / 2)
    return shuffled([...Array.from({ length: half }, () => "a" as const), ...Array.from({ length: count - half }, () => "b" as const)], random)
}

// the trials of one cell: n/2 left and n/2 right targets, places half and half
function cellTrials(condition: RprCondition, compat: RprCompat, count: number, random: () => number): RprPlannedTrial[] {
    const targets: RprDirection[] = [...Array.from({ length: count / 2 }, () => "l" as const), ...Array.from({ length: count / 2 }, () => "r" as const)]
    const positions = balancedPositions(count, random)
    return targets.map((target, index) => ({ condition, compat, target, prime: primeDirectionOf(target, compat), position: positions[index], mask: null }))
}

export const RPR_MAIN_CONSTRAINTS: SequenceConstraints<RprPlannedTrial> = {
    runs: [
        { value: (trial) => trial.condition, maxRun: RPR_STRUCTURE.MAX_CONDITION_RUN },
        { value: (trial) => trial.compat, maxRun: RPR_STRUCTURE.MAX_COMPAT_RUN },
        { value: (trial) => trial.target, maxRun: RPR_STRUCTURE.MAX_DIRECTION_RUN },
        { value: (trial) => trial.position, maxRun: RPR_STRUCTURE.MAX_POSITION_RUN }
    ]
}

export const RPR_PRACTICE_CONSTRAINTS: SequenceConstraints<RprPlannedTrial> = {
    runs: [{ value: (trial) => trial.condition, maxRun: RPR_STRUCTURE.PRACTICE_MAX_CONDITION_RUN }]
}

export const RPR_ID_CONSTRAINTS: SequenceConstraints<RprPlannedTrial> = {
    runs: [
        { value: (trial) => trial.condition, maxRun: RPR_STRUCTURE.ID_MAX_CONDITION_RUN },
        { value: (trial) => trial.prime, maxRun: RPR_STRUCTURE.ID_MAX_PRIME_DIRECTION_RUN },
        { value: (trial) => trial.position, maxRun: RPR_STRUCTURE.ID_MAX_POSITION_RUN }
    ]
}

function arranged(items: readonly RprPlannedTrial[], constraints: SequenceConstraints<RprPlannedTrial>, random: () => number, prefix: readonly RprPlannedTrial[] = []): RprPlannedTrial[] {
    let order = arrangeSequence(items, constraints, random, { prefix })
    for (let attempt = 0; attempt < 20 && !satisfiesConstraints(order, constraints, prefix); attempt++) {
        order = arrangeSequence(items, constraints, random, { prefix })
    }
    return order.map((trial) => ({ ...trial }))
}

// one block of 84: per condition x compatibility v 6, k 18, l 18 (half left,
// half right; places half and half per cell)
function drawBlock(random: () => number, prefix: readonly RprPlannedTrial[]): RprPlannedTrial[] {
    const items = RPR_CELLS.flatMap(({ condition, compat }) => cellTrials(condition, compat, RPR_STRUCTURE.PER_CELL[condition] / RPR_STRUCTURE.BLOCKS, random))
    return arranged(items, RPR_MAIN_CONSTRAINTS, random, prefix)
}

// the practice: per condition x compatibility one left and one right target,
// one above and one below (which from the seed); first one compatible and
// one incompatible trial without a mask (order from the seed), then the
// other ten with at most 2 equal conditions in a row, the first two counted
function drawPractice(random: () => number): RprPlannedTrial[] {
    const cells = RPR_CELLS.map(({ condition, compat }) => cellTrials(condition, compat, 2, random))
    const unmasked = [cells[0], cells[1]].map((cell) => shuffled(cell, random))
    const first = shuffled([unmasked[0][0], unmasked[1][0]], random)
    const rest = [unmasked[0][1], unmasked[1][1], ...cells.slice(2).flat()]
    return [...first.map((trial) => ({ ...trial })), ...arranged(rest, RPR_PRACTICE_CONSTRAINTS, random, first)]
}

// the identification part: per condition prime direction x compatibility x
// 2, in each of these four combinations one target above and one below
function drawIdentification(random: () => number): RprPlannedTrial[] {
    const items: RprPlannedTrial[] = []
    for (const condition of RPR_CONDITION_LIST) {
        for (const prime of RPR_DIRECTIONS) {
            for (const compat of RPR_COMPATS) {
                const target = compat === "c" ? prime : otherDirection(prime)
                for (const position of RPR_POSITIONS) items.push({ condition, compat, target, prime, position, mask: null })
            }
        }
    }
    return arranged(items, RPR_ID_CONSTRAINTS, random)
}

// the masks of a list in order: uniform from the 24, never the same in two
// masked trials in a row (unmasked trials in between do not break the rule)
export function assignRprMasks(trials: readonly RprPlannedTrial[], random: () => number, previous: number | null = null): RprPlannedTrial[] {
    let last = previous
    return trials.map((trial) => {
        if (!isMaskedCondition(trial.condition)) return { ...trial, mask: null }
        let mask = Math.min(RPR_STRUCTURE.MASK_COUNT - 1, Math.floor(random() * RPR_STRUCTURE.MASK_COUNT))
        if (mask === last) {
            // the other 23, uniform
            const other = Math.min(RPR_STRUCTURE.MASK_COUNT - 2, Math.floor(random() * (RPR_STRUCTURE.MASK_COUNT - 1)))
            mask = other >= (last as number) ? other + 1 : other
        }
        last = mask
        return { ...trial, mask }
    })
}

function lastMask(trials: readonly RprPlannedTrial[]): number | null {
    for (let index = trials.length - 1; index >= 0; index--) {
        if (trials[index].mask !== null) return trials[index].mask
    }
    return null
}

// The whole plan of one run from one seed (generator rpr-gen-1), drawn in
// this order: the sub-seeds of practice round 1, practice round 2, block 1,
// block 2, the identification part and the masks; block 2 is arranged with
// block 1 as its prefix; the main masks run on across the block boundary.
export function buildResponsePrimingPlan(seed: number): RprPlan {
    const random = seededRandom(seed)
    const seeds = Array.from({ length: 6 }, () => drawSeed(random))
    const maskRandom = seededRandom(seeds[5])
    const block1 = drawBlock(seededRandom(seeds[2]), [])
    const block2 = drawBlock(seededRandom(seeds[3]), block1)
    const practice1 = assignRprMasks(drawPractice(seededRandom(seeds[0])), maskRandom)
    const practice2 = assignRprMasks(drawPractice(seededRandom(seeds[1])), maskRandom)
    const main1 = assignRprMasks(block1, maskRandom)
    const main2 = assignRprMasks(block2, maskRandom, lastMask(main1))
    const id = assignRprMasks(drawIdentification(seededRandom(seeds[4])), maskRandom)
    return { seed, generatorVersion: RPR_GENERATOR_VERSION, practice: [practice1, practice2], blocks: [main1, main2], id }
}

// a segment's planned trial (practice: round 1 or 2)
export function rprPlanTrial(plan: RprPlan, segment: RprSegment, index: number, round = 1): RprPlannedTrial | null {
    if (segment === "practice") return plan.practice[round === 2 ? 1 : 0][index] ?? null
    if (segment === "id") return plan.id[index] ?? null
    return plan.blocks[segment === "block1" ? 0 : 1][index] ?? null
}

export function rprSegmentLength(segment: RprSegment): number {
    if (segment === "practice") return RPR_STRUCTURE.PRACTICE_TRIALS
    if (segment === "id") return RPR_STRUCTURE.ID_TRIALS
    return RPR_STRUCTURE.TRIALS_PER_BLOCK
}

// --- frames ------------------------------------------------------------------------

export interface RprFramePlan {
    // the nominal rate (Hz), null without one
    rate: number | null
    // frames of the prime and of mask, empty field and target
    prime: number
    mask: number
}

// the standard rate within 2 % of 1000 / median, or null
export function rprNominalRate(frameMs: number | null | undefined): number | null {
    if (typeof frameMs !== "number" || !Number.isFinite(frameMs) || frameMs <= 0) return null
    const hz = 1000 / frameMs
    let best: number | null = null
    for (const rate of RPR_TIMING.NOMINAL_RATES_HZ) {
        if (Math.abs(hz - rate) / rate <= RPR_TIMING.NOMINAL_TOLERANCE && (best === null || Math.abs(hz - rate) < Math.abs(hz - best))) best = rate
    }
    return best
}

// The frame plan of a measured median: whole frames, rounded half up from
// the nominal rate (P = max(1, ⌊R/30 + ½⌋), M = max(1, ⌊R/10 + ½⌋)); without
// a nominal rate from the median (P = max(1, ⌊(100/3)/m + ½⌋), M = max(1,
// ⌊100/m + ½⌋)); without a plausible median the plan of 60 Hz
export function rprFramePlan(frameMs: number | null | undefined): RprFramePlan {
    const rate = rprNominalRate(frameMs)
    if (rate !== null) {
        return { rate, prime: Math.max(1, Math.floor(rate / RPR_TIMING.PRIME_PER_SECOND + 0.5)), mask: Math.max(1, Math.floor(rate / RPR_TIMING.MASK_PER_SECOND + 0.5)) }
    }
    const median = typeof frameMs === "number" && Number.isFinite(frameMs) && frameMs > 0 ? frameMs : RPR_FALLBACK_FRAME_MS
    return {
        rate: null,
        prime: Math.max(1, Math.floor(1000 / RPR_TIMING.PRIME_PER_SECOND / median + 0.5)),
        mask: Math.max(1, Math.floor(1000 / RPR_TIMING.MASK_PER_SECOND / median + 0.5))
    }
}

// "R:P,M" (R = x without a nominal rate)
export function rprFramePlanCode(plan: RprFramePlan): string {
    return `${plan.rate === null ? "x" : plan.rate}:${plan.prime},${plan.mask}`
}

// below 50 observed frames per second (or no plausible measurement) a part
// does not start; refused only below 49.5 (a 50 Hz display always passes)
export function rprRefreshTooSlow(frameMs: number | null): boolean {
    return frameMs === null || !Number.isFinite(frameMs) || frameMs <= 0 || 1000 / frameMs < RPR_TIMING.MIN_REFRESH_HZ - RPR_TIMING.REFRESH_TOLERANCE_HZ
}

// the frame intervals of a measurement longer than 1.5 median frames
export function rprCountLongIntervals(intervals: readonly number[], frameMs: number | null): number {
    if (frameMs === null || !Number.isFinite(frameMs)) return 0
    return intervals.filter((value) => Number.isFinite(value) && value > FRAME_STALL_FACTOR * frameMs).length
}

// the notice before the next part: at least 3 long intervals in its
// measurement, or at least 25 % technically invalid trials in the part before
export function rprIrregularDisplay(longIntervals: number, previousTrials: number, previousTechnical: number): boolean {
    if (longIntervals >= RPR_THRESHOLDS.IRREGULAR_LONG_INTERVALS) return true
    return previousTrials > 0 && previousTechnical / previousTrials >= RPR_THRESHOLDS.IRREGULAR_TECHNICAL_SHARE
}

// the frame time the checks use: a plausible measured median, else 1000/60
export function usableRprFrameMs(frameMs: number | null | undefined): number {
    return typeof frameMs === "number" && Number.isFinite(frameMs) && frameMs >= FRAME_MS_RANGE.min && frameMs <= FRAME_MS_RANGE.max ? frameMs : RPR_FALLBACK_FRAME_MS
}

// The deadline of an answer window: the runner's own frame loop ends it at
// the first frame whose timestamp lies at least `limit` after the onset
// (never earlier, at most one frame later)
export function rprDeadlineReached(onsetMs: number, timestampMs: number, limitMs: number): boolean {
    return timestampMs - onsetMs >= limitMs
}

// the frame at which a window closes, from a list of frame timestamps (the tests)
export function rprDeadlineFrame(onsetMs: number, timestamps: readonly number[], limitMs: number): number | null {
    for (const timestamp of timestamps) {
        if (rprDeadlineReached(onsetMs, timestamp, limitMs)) return timestamp
    }
    return null
}

// the steps of a trial's frame sequence (useFrameTiming)
export type RprSequenceStep = "fixation" | "prime" | "blank" | "mask" | "maskTarget" | "target" | "after" | "blankAfter" | "question"

// the steps of a trial in order: the cross, the prime, then per condition;
// the main part ends in the open step `after`, the identification part in
// the empty field before the question and the open question
export function rprStepOrder(condition: RprCondition, identification: boolean): RprSequenceStep[] {
    const middle: RprSequenceStep[] = condition === "v" ? ["blank", "target"] : condition === "k" ? ["maskTarget"] : ["mask", "target"]
    return ["fixation", "prime", ...middle, ...(identification ? (["blankAfter", "question"] as RprSequenceStep[]) : (["after"] as RprSequenceStep[]))]
}

// the step that follows the prime (mask, empty field or mask with target)
export function rprSecondStep(condition: RprCondition): RprSequenceStep {
    return condition === "v" ? "blank" : condition === "k" ? "maskTarget" : "mask"
}

// the step whose frame shows the target
export function rprTargetStep(condition: RprCondition): RprSequenceStep {
    return condition === "k" ? "maskTarget" : "target"
}

export interface RprFrameLog {
    onsets: Partial<Record<RprSequenceStep, number>>
    intervals: Partial<Record<RprSequenceStep, number[]>>
}

export interface RprPresentationCheck {
    fault: boolean
    // the measured prime duration, the measured mask / empty-field duration
    // and the measured SOA (target onset minus prime onset)
    primeMs: number | null
    maskMs: number | null
    soaMs: number | null
}

// The presentation check u (checkFramedPresentation twice per trial): the
// prime for P frames (from its frame to the next step's) and the mask or the
// empty field for M frames (to the step after it); a fault is an interval
// over 1.5 median frames or a duration more than one median frame off the
// plan. A window that an answer cut short (only too early) gets the stall
// rule alone (no end, so no duration).
export function checkRprPresentation(input: { condition: RprCondition; identification: boolean; plan: Pick<RprFramePlan, "prime" | "mask">; frameMs: number; log: RprFrameLog }): RprPresentationCheck {
    const { condition, plan, log } = input
    const frameMs = usableRprFrameMs(input.frameMs)
    const order = rprStepOrder(condition, input.identification)
    const onsetOf = (step: RprSequenceStep) => {
        const value = log.onsets[step]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    }
    const nextOnset = (step: RprSequenceStep) => {
        const index = order.indexOf(step)
        return index >= 0 && index + 1 < order.length ? onsetOf(order[index + 1]) : null
    }
    const primeOnset = onsetOf("prime")
    if (primeOnset === null) return { fault: false, primeMs: null, maskMs: null, soaMs: null }
    const prime = checkFramedPresentation({ frames: plan.prime, frameMs, onsetMs: primeOnset, offsetMs: nextOnset("prime"), intervals: log.intervals.prime ?? [] })
    const second = rprSecondStep(condition)
    const secondOnset = onsetOf(second)
    const mask = secondOnset === null
        ? null
        : checkFramedPresentation({ frames: plan.mask, frameMs, onsetMs: secondOnset, offsetMs: nextOnset(second), intervals: log.intervals[second] ?? [] })
    const targetOnset = onsetOf(rprTargetStep(condition))
    return {
        fault: prime.fault !== null || (mask !== null && mask.fault !== null),
        primeMs: prime.measuredMs,
        maskMs: mask?.measuredMs ?? null,
        soaMs: targetOnset === null ? null : targetOnset - primeOnset
    }
}

// --- trials ------------------------------------------------------------------------

export type RprStatus = "v" | "f" | "a" | "s" | "h" | "w" | "z" | "u"
export type RprInterruption = "h" | "w" | "z"
export const RPR_TECHNICAL: readonly RprStatus[] = ["h", "w", "z", "u"]
export type RprInput = "key" | "touch" | "mouse" | "pen" | "assistive"
// the order of the input counts (inputMethods): k | t | m | p | x
export const RPR_INPUTS: readonly RprInput[] = ["key", "touch", "mouse", "pen", "assistive"]
export const RPR_INPUT_CODES: Record<RprInput, string> = { key: "k", touch: "t", mouse: "m", pen: "p", assistive: "x" }
const INPUT_BY_CODE: Record<string, RprInput> = { k: "key", t: "touch", m: "mouse", p: "pen", x: "assistive" }

export function isRprTechnical(status: RprStatus): boolean {
    return status === "h" || status === "w" || status === "z" || status === "u"
}

// the first answer from the prime's frame (main part) or from the question
// (identification): the direction, how, and its time from the target's
// first frame (main; null for an answer before the target) or from the
// question (identification), unrounded
export interface RprAnswer {
    direction: RprDirection
    method: RprInput
    timeMs: number | null
}

export interface RprClassified {
    status: RprStatus
    response: RprDirection | null
    method: RprInput | null
    // whole ms (null without an answer or for one before the target)
    rtMs: number | null
}

function roundedTime(value: number | null | undefined): number | null {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null
    return Math.round(value)
}

// A main or practice trial (pure, so the rules are tested): technical (h,
// w, z by the cause detected first, then u) > a (before the target or under
// 150 ms) > s (none within 1500 ms; a later answer keeps direction and time)
// > f (the other direction) > v. A technical trial keeps the answer it got.
export function classifyRprMainTrial(input: { target: RprDirection; answer: RprAnswer | null; interruption: RprInterruption | null; frameFault: boolean }): RprClassified {
    const { answer } = input
    const rt = answer ? roundedTime(answer.timeMs) : null
    const fields = answer ? { response: answer.direction, method: answer.method, rtMs: rt } : { response: null, method: null, rtMs: null }
    if (input.interruption) return { status: input.interruption, ...fields }
    if (input.frameFault) return { status: "u", ...fields }
    if (!answer) return { status: "s", response: null, method: null, rtMs: null }
    if (rt === null || rt < RPR_THRESHOLDS.MIN_RT_MS) return { status: "a", ...fields }
    if (rt > RPR_THRESHOLDS.MAX_RT_MS) return { status: "s", ...fields }
    if (answer.direction !== input.target) return { status: "f", ...fields }
    return { status: "v", ...fields }
}

// An identification trial: technical > s (no answer within 4 s; a later
// answer keeps direction and time) > v (answered within 4 s)
export function classifyRprIdTrial(input: { answer: RprAnswer | null; interruption: RprInterruption | null; frameFault: boolean }): RprClassified {
    const { answer } = input
    const ms = answer ? roundedTime(answer.timeMs) : null
    const fields = answer ? { response: answer.direction, method: answer.method, rtMs: ms } : { response: null, method: null, rtMs: null }
    if (input.interruption) return { status: input.interruption, ...fields }
    if (input.frameFault) return { status: "u", ...fields }
    if (!answer || ms === null) return { status: "s", response: null, method: null, rtMs: null }
    if (ms > RPR_TIMING.ID_LIMIT_MS) return { status: "s", ...fields }
    return { status: "v", ...fields }
}

export interface RprTrial {
    kind: "trial"
    segment: RprSegment
    // a practice trial: the platform's trial count leaves it out
    isPractice: boolean
    // 1 or 2 in the practice (the repeat round), 0 elsewhere
    round: number
    // 0-based within its segment's plan
    index: number
    condition: RprCondition
    compat: RprCompat
    target: RprDirection
    prime: RprDirection
    position: RprPosition
    mask: number | null
    status: RprStatus
    response: RprDirection | null
    method: RprInput | null
    // main and practice: from the target's first frame; identification: from the question (whole ms)
    rtMs: number | null
    // presses during the cross (identification: before the question; ignored)
    earlyPresses: number
    // the measured prime, mask / empty-field and SOA durations (one decimal)
    primeMs: number | null
    maskMs: number | null
    soaMs: number | null
    // the median frame of the segment's last measurement and the plan used ("R:P,M")
    frameMs: number
    framePlan: string
}

export interface RprTrialRecordInput {
    segment: RprSegment
    round: number
    index: number
    planned: RprPlannedTrial
    answer: RprAnswer | null
    interruption: RprInterruption | null
    log: RprFrameLog
    frameMs: number | null
    plan: RprFramePlan
    earlyPresses: number
}

function rounded(value: number | null | undefined, digits: number): number | null {
    if (typeof value !== "number" || !Number.isFinite(value)) return null
    const result = Number(value.toFixed(digits))
    return result === 0 ? 0 : result
}

// One trial as its record (pure): the presentation check (u), the
// classification, the measured durations. Never replaced in the main part
// and the identification part; an interrupted practice trial (h, w, z) is
// shown again (the summary keeps the last attempt per place).
export function buildRprTrialRecord(input: RprTrialRecordInput): RprTrial {
    const frameMs = usableRprFrameMs(input.frameMs)
    const identification = input.segment === "id"
    const check = checkRprPresentation({ condition: input.planned.condition, identification, plan: input.plan, frameMs, log: input.log })
    const classified = identification
        ? classifyRprIdTrial({ answer: input.answer, interruption: input.interruption, frameFault: check.fault })
        : classifyRprMainTrial({ target: input.planned.target, answer: input.answer, interruption: input.interruption, frameFault: check.fault })
    const practice = input.segment === "practice"
    return {
        kind: "trial",
        segment: input.segment,
        isPractice: practice,
        round: practice ? (input.round === 2 ? 2 : 1) : 0,
        index: input.index,
        condition: input.planned.condition,
        compat: input.planned.compat,
        target: input.planned.target,
        prime: input.planned.prime,
        position: input.planned.position,
        mask: input.planned.mask,
        status: classified.status,
        response: classified.response,
        method: classified.method,
        rtMs: classified.rtMs,
        earlyPresses: Math.max(0, Math.round(input.earlyPresses)),
        primeMs: rounded(check.primeMs, 1),
        maskMs: rounded(check.maskMs, 1),
        soaMs: rounded(check.soaMs, 1),
        frameMs: rounded(frameMs, 3) ?? RPR_FALLBACK_FRAME_MS,
        framePlan: rprFramePlanCode(input.plan)
    }
}

// --- tokens ------------------------------------------------------------------------
//
// Main and practice <b><c><t><o><r><st><m><rt>: b the condition v | k | l, c
// the compatibility c | i, t the target direction l | r, o the target's
// place a (above) | b (below), r the first answer l | r | - (also for a and
// for an answer after 1500 ms), st the status v | f | a | s | h | w | z | u,
// m the input k (key) | t (touch) | m (mouse) | p (pen) | x (assistive
// technology) | -, rt the whole ms from the target's first frame (0-9999;
// over 1500 only with s), x without an answer or for one before the target.
// Identification <b><c><p><o><r><st><m><ms>: p the prime direction, st v
// (answered within 4 s) | s | h | w | z | u, ms the whole ms from the
// question or x. At most 11 characters; tokens are separated by ";".

function timeText(ms: number | null): string {
    return ms === null || !Number.isFinite(ms) ? "x" : String(Math.min(9999, Math.max(0, Math.round(ms))))
}

export function rprMainToken(trial: Pick<RprTrial, "condition" | "compat" | "target" | "position" | "response" | "status" | "method" | "rtMs">): string {
    const input = trial.method ? RPR_INPUT_CODES[trial.method] : "-"
    return `${trial.condition}${trial.compat}${trial.target}${trial.position}${trial.response ?? "-"}${trial.status}${input}${timeText(trial.rtMs)}`
}

export function rprIdToken(trial: Pick<RprTrial, "condition" | "compat" | "prime" | "position" | "response" | "status" | "method" | "rtMs">): string {
    const input = trial.method ? RPR_INPUT_CODES[trial.method] : "-"
    return `${trial.condition}${trial.compat}${trial.prime}${trial.position}${trial.response ?? "-"}${trial.status}${input}${timeText(trial.rtMs)}`
}

export interface DecodedRprMainTrial {
    condition: RprCondition
    compat: RprCompat
    target: RprDirection
    position: RprPosition
    response: RprDirection | null
    status: RprStatus
    method: RprInput | null
    rtMs: number | null
}

export interface DecodedRprIdTrial {
    condition: RprCondition
    compat: RprCompat
    prime: RprDirection
    position: RprPosition
    response: RprDirection | null
    status: RprStatus
    method: RprInput | null
    ms: number | null
}

const MAIN_TOKEN = /^([vkl])([ci])([lr])([ab])([lr-])([vfashwzu])([ktmpx-])(\d{1,4}|x)$/
const ID_TOKEN = /^([vkl])([ci])([lr])([ab])([lr-])([vshwzu])([ktmpx-])(\d{1,4}|x)$/

export function decodeRprMainToken(token: string): DecodedRprMainTrial | null {
    const match = MAIN_TOKEN.exec(token)
    if (!match) return null
    return {
        condition: match[1] as RprCondition,
        compat: match[2] as RprCompat,
        target: match[3] as RprDirection,
        position: match[4] as RprPosition,
        response: match[5] === "-" ? null : (match[5] as RprDirection),
        status: match[6] as RprStatus,
        method: INPUT_BY_CODE[match[7]] ?? null,
        rtMs: match[8] === "x" ? null : Number(match[8])
    }
}

export function decodeRprIdToken(token: string): DecodedRprIdTrial | null {
    const match = ID_TOKEN.exec(token)
    if (!match) return null
    return {
        condition: match[1] as RprCondition,
        compat: match[2] as RprCompat,
        prime: match[3] as RprDirection,
        position: match[4] as RprPosition,
        response: match[5] === "-" ? null : (match[5] as RprDirection),
        status: match[6] as RprStatus,
        method: INPUT_BY_CODE[match[7]] ?? null,
        ms: match[8] === "x" ? null : Number(match[8])
    }
}

// the keys of the six main token strings (block 1: 1-3, block 2: 4-6)
export const RPR_TRIAL_KEYS = ["trials1", "trials2", "trials3", "trials4", "trials5", "trials6"] as const

// every main trial from the six strings, in presentation order
export function decodeRprMainTrials(summary: Record<string, unknown>): DecodedRprMainTrial[] {
    const decoded: DecodedRprMainTrial[] = []
    for (const key of RPR_TRIAL_KEYS) {
        const text = typeof summary[key] === "string" ? (summary[key] as string) : ""
        if (!text) continue
        for (const token of text.split(";")) {
            const trial = decodeRprMainToken(token)
            if (trial) decoded.push(trial)
        }
    }
    return decoded
}

// --- records -----------------------------------------------------------------------

export interface RprMeasurement {
    segment: RprSegment
    // the median frame (ms; three decimals); null without a plausible median
    frameMs: number | null
    // the plan of this measurement ("R:P,M")
    plan: string
    longIntervals: number
    // the display check refused it (below 50 frames per second)
    refused: boolean
    // the notice of an irregular display followed it
    irregular: boolean
}

export type RprAbortPhase = "practice" | "block1" | "pause" | "block2" | "id"

export interface RprEndRecord {
    kind: "end"
    // "Skip task" on the start screen, or "Skip today" at a display check
    // before the practice or a block
    skipped: boolean
    // "Skip today" at a display check before the practice or a block
    displayTooSlow: boolean
    // "End task" confirmed (also "Skip today" before the identification part), with its place
    endedEarly: boolean
    abortPhase: RprAbortPhase | null
    repeat: boolean
    seed: number
    generatorVersion: string
    materialVersion: string
    uiLanguage: string
    devicePixelRatio: number | null
    durationSec: number | null
    // the practice rounds begun (0-2)
    practiceRounds: number
    // every frame measurement in order
    measurements: RprMeasurement[]
}

export type RprRecord = RprTrial | RprEndRecord

export function isRprEndRecord(record: RprRecord): record is RprEndRecord {
    return (record as RprEndRecord).kind === "end"
}

// --- arithmetic --------------------------------------------------------------------

export function rprMedian(values: readonly number[]): number | null {
    const finite = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b)
    if (finite.length === 0) return null
    const middle = Math.floor(finite.length / 2)
    return finite.length % 2 === 1 ? finite[middle] : (finite[middle - 1] + finite[middle]) / 2
}

// whole ms, never -0
function wholeMs(value: number | null): number | null {
    if (value === null || !Number.isFinite(value)) return null
    const result = Math.round(value)
    return result === 0 ? 0 : result
}

function pipe(values: ReadonlyArray<number | string | null>): string {
    return values.map((value) => (value === null || (typeof value === "number" && !Number.isFinite(value)) ? "x" : String(value))).join("|")
}

// a "a|b|c" string back into numbers (null for x or garbage)
export function rprParsePipe(value: unknown, length: number): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "" || part === "x") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

// --- scoring ----------------------------------------------------------------------

// what the scoring needs of a main trial (records and tokens alike)
export interface RprScoringTrial {
    condition: RprCondition
    compat: RprCompat
    status: RprStatus
    rtMs: number | null
}

export interface RprCellScore {
    condition: RprCondition
    compat: RprCompat
    valid: number
    // v, f, a, s, t (t = h + w + z + u)
    counts: [number, number, number, number, number]
    // the median of the valid times in whole ms (null under the cell's minimum)
    median: number | null
}

// the six cells of the main trials, in the order vC, vI, kC, kI, lC, lI
export function scoreRprCells(trials: readonly RprScoringTrial[]): RprCellScore[] {
    return RPR_CELLS.map(({ condition, compat }) => {
        const cell = trials.filter((trial) => trial.condition === condition && trial.compat === compat)
        const count = (statuses: readonly RprStatus[]) => cell.filter((trial) => statuses.includes(trial.status)).length
        const validRts = cell.filter((trial) => trial.status === "v" && trial.rtMs !== null).map((trial) => trial.rtMs as number)
        return {
            condition,
            compat,
            valid: validRts.length,
            counts: [count(["v"]), count(["f"]), count(["a"]), count(["s"]), count(RPR_TECHNICAL)],
            median: validRts.length >= RPR_THRESHOLDS.MIN_VALID[condition] ? wholeMs(rprMedian(validRts)) : null
        }
    })
}

export interface RprEffects {
    effectMaskedShort: number | null
    effectMaskedLong: number | null
    effectVisible: number | null
}

// The three effects from the cells: both masked effects for a complete main
// part with all four masked medians; the effect without a mask also needs
// both unmasked medians (it never takes the masked effects away)
export function rprEffectsOf(cells: readonly RprCellScore[], complete: boolean): RprEffects {
    const median = (condition: RprCondition, compat: RprCompat) => cells.find((cell) => cell.condition === condition && cell.compat === compat)?.median ?? null
    const [vC, vI, kC, kI, lC, lI] = [median("v", "c"), median("v", "i"), median("k", "c"), median("k", "i"), median("l", "c"), median("l", "i")]
    const masked = complete && kC !== null && kI !== null && lC !== null && lI !== null
    return {
        effectMaskedShort: masked ? wholeMs((kI as number) - (kC as number)) : null,
        effectMaskedLong: masked ? wholeMs((lI as number) - (lC as number)) : null,
        effectVisible: masked && vC !== null && vI !== null ? wholeMs(vI - vC) : null
    }
}

export interface RprIdScores {
    // per cell [correct, answered]
    cells: Array<[number, number]>
    // per condition, whole % (null under 6 answered of 8)
    byCondition: Array<number | null>
    // over k and l, whole % (null under 12 answered of 16)
    masked: number | null
}

// what the identification scoring needs of a trial
export interface RprIdScoringTrial {
    condition: RprCondition
    compat: RprCompat
    prime: RprDirection
    response: RprDirection | null
    status: RprStatus
}

export function scoreRprIdentification(trials: readonly RprIdScoringTrial[]): RprIdScores {
    const answered = (trial: RprIdScoringTrial) => trial.status === "v" && trial.response !== null
    const cells = RPR_CELLS.map(({ condition, compat }): [number, number] => {
        const cell = trials.filter((trial) => trial.condition === condition && trial.compat === compat && answered(trial))
        return [cell.filter((trial) => trial.response === trial.prime).length, cell.length]
    })
    const percent = (correct: number, total: number) => Math.round((correct / total) * 100)
    const byCondition = RPR_CONDITION_LIST.map((_, index) => {
        const correct = cells[2 * index][0] + cells[2 * index + 1][0]
        const total = cells[2 * index][1] + cells[2 * index + 1][1]
        return total >= RPR_THRESHOLDS.MIN_ID_PER_CONDITION ? percent(correct, total) : null
    })
    const maskedCorrect = cells[2][0] + cells[3][0] + cells[4][0] + cells[5][0]
    const maskedTotal = cells[2][1] + cells[3][1] + cells[4][1] + cells[5][1]
    return { cells, byCondition, masked: maskedTotal >= RPR_THRESHOLDS.MIN_ID_MASKED ? percent(maskedCorrect, maskedTotal) : null }
}

// --- the summary -------------------------------------------------------------------

export type RprEffectReason = "skipped" | "displayTooSlow" | "endedEarly" | "tooFew"

export interface ResponsePrimingSummary {
    // the three effects (whole ms, incompatible minus compatible)
    effectMaskedShort: number | null
    effectMaskedLong: number | null
    effectVisible: number | null
    // the cell medians (whole ms; null under the cell's minimum)
    rtVisC: number | null
    rtVisI: number | null
    rtShortC: number | null
    rtShortI: number | null
    rtLongC: number | null
    rtLongI: number | null
    // "n|n|n|n|n|n" (vC, vI, kC, kI, lC, lI)
    validByCell: string
    // per cell "v|f|a|s|t", the six groups joined by ";"
    statusByCell: string
    // identification: "k/n|…" per cell; "v|k|l" whole % (x under 6 answered); over k and l
    idByCell: string | null
    idPctByCondition: string | null
    idMaskedPct: number | null
    earlyPresses: number
    // the main part's answers "k|t|m|p|x"
    inputMethods: string
    // "k1|k2" (x for a round not run)
    practiceCorrect: string
    // the main trials by cause "h|w|z|u"
    technicalByCause: string
    // per segment practice|block1|block2|id; a changed plan "old>new"
    frameMs: string
    framePlan: string
    primeMsMedian: number | null
    maskMsMedian: number | null
    // "v|k|l": the median measured SOA per condition
    soaMeasuredMedians: string
    irregularNotices: number
    slowDisplayCount: number
    mainTrials: number
    trials1: string
    trials2: string
    trials3: string
    trials4: string
    trials5: string
    trials6: string
    trialsPractice: string
    trialsId: string
    seed: number | null
    generatorVersion: string
    materialVersion: string
    uiLanguage: string
    devicePixelRatio: number | null
    durationSec: number | null
    skipped: boolean
    endedEarly: boolean
    abortPhase: RprAbortPhase | null
    repeat: boolean
    effectReason: RprEffectReason | null
    qualityExclude: boolean
    // the platform's quality fields, both always 0: the task's own rule decides
    suspectCount: number
    timeoutRate: number
}

// the summary's 48 keys in their order (the CSV, the tests)
export const RPR_SUMMARY_KEYS: ReadonlyArray<keyof ResponsePrimingSummary> = [
    "effectMaskedShort", "effectMaskedLong", "effectVisible",
    "rtVisC", "rtVisI", "rtShortC", "rtShortI", "rtLongC", "rtLongI",
    "validByCell", "statusByCell", "idByCell", "idPctByCondition", "idMaskedPct",
    "earlyPresses", "inputMethods", "practiceCorrect", "technicalByCause",
    "frameMs", "framePlan", "primeMsMedian", "maskMsMedian", "soaMeasuredMedians",
    "irregularNotices", "slowDisplayCount", "mainTrials",
    "trials1", "trials2", "trials3", "trials4", "trials5", "trials6", "trialsPractice", "trialsId",
    "seed", "generatorVersion", "materialVersion", "uiLanguage", "devicePixelRatio", "durationSec",
    "skipped", "endedEarly", "abortPhase", "repeat", "effectReason", "qualityExclude", "suspectCount", "timeoutRate"
]

// the practice trials of a round that count: the last attempt per place
// (an interrupted trial is shown again and replaced by its repeat)
export function rprPracticeRound(trials: readonly RprTrial[], round: number): RprTrial[] {
    const byIndex = new Map<number, RprTrial>()
    for (const trial of trials) {
        if (trial.segment !== "practice" || trial.round !== round) continue
        byIndex.set(trial.index, trial)
    }
    return [...byIndex.entries()].sort(([a], [b]) => a - b).map(([, trial]) => trial)
}

export function rprPracticeCorrect(trials: readonly RprTrial[], round: number): number {
    return rprPracticeRound(trials, round).filter((trial) => trial.status === "v").length
}

// A segment's measurements as "frameMs" and "framePlan": the last one of a
// run of equal plans; a changed plan "old>new" (more changes: the first and
// the last plan). Refused measurements only stand where no other one came.
export function rprSegmentFrames(measurements: readonly RprMeasurement[], segment: RprSegment): { frameMs: string; plan: string } {
    const own = measurements.filter((entry) => entry.segment === segment)
    const used = own.some((entry) => !entry.refused) ? own.filter((entry) => !entry.refused) : own
    if (used.length === 0) return { frameMs: "x", plan: "x" }
    const runs: RprMeasurement[] = []
    for (const entry of used) {
        if (runs.length > 0 && runs[runs.length - 1].plan === entry.plan) runs[runs.length - 1] = entry
        else runs.push(entry)
    }
    const kept = runs.length > 2 ? [runs[0], runs[runs.length - 1]] : runs
    return {
        frameMs: kept.map((entry) => (entry.frameMs === null ? "x" : entry.frameMs.toFixed(3))).join(">"),
        plan: kept.map((entry) => entry.plan).join(">")
    }
}

function statusRow(counts: readonly number[]): string {
    return counts.join("|")
}

export function computeResponsePrimingSummary(records: readonly RprRecord[]): ResponsePrimingSummary {
    const end = records.find(isRprEndRecord) ?? null
    const trials = records.filter((record): record is RprTrial => !isRprEndRecord(record))
    const blocks: [RprTrial[], RprTrial[]] = [trials.filter((trial) => trial.segment === "block1"), trials.filter((trial) => trial.segment === "block2")]
    const main = [...blocks[0], ...blocks[1]]
    const idTrials = trials.filter((trial) => trial.segment === "id")
    const skipped = end?.skipped === true
    const displayTooSlow = skipped && end?.displayTooSlow === true
    const endedEarly = end?.endedEarly === true
    const endedInId = endedEarly && end?.abortPhase === "id"
    const endedBeforeMainEnd = endedEarly && !endedInId
    const repeat = end?.repeat === true
    const complete = end !== null && !skipped && !endedBeforeMainEnd && blocks.every((block) => block.length === RPR_STRUCTURE.TRIALS_PER_BLOCK)
    const cells = scoreRprCells(main)
    const effects = rprEffectsOf(cells, complete)
    const effectReason: RprEffectReason | null = skipped
        ? (displayTooSlow ? "displayTooSlow" : "skipped")
        : endedBeforeMainEnd ? "endedEarly"
            : !complete || effects.effectMaskedShort === null ? "tooFew" : null
    // the identification values only for a complete identification part
    const idComplete = complete && !endedInId && idTrials.length === RPR_STRUCTURE.ID_TRIALS
    const id = idComplete ? scoreRprIdentification(idTrials) : null
    const methodCounts = RPR_INPUTS.map((method) => main.filter((trial) => trial.method === method).length)
    const practiceRan = (round: number) => trials.some((trial) => trial.isPractice && trial.round === round)
    const rounds = [1, 2].filter(practiceRan)
    const lastRound = rounds.length > 0 ? rounds[rounds.length - 1] : 0
    const measurements = end?.measurements ?? []
    const segmentFrames = RPR_SEGMENTS.map((segment) => rprSegmentFrames(measurements, segment))
    const intact = main.filter((trial) => !isRprTechnical(trial.status))
    const medianOf = (values: Array<number | null>) => rounded(rprMedian(values.filter((value): value is number => value !== null && Number.isFinite(value))), 1)
    const tokens = blocks.map((block) => block.map(rprMainToken))
    const size = RPR_STRUCTURE.TRIALS_PER_STRING
    const tokenString = (block: number, slice: number) => tokens[block].slice(slice * size, (slice + 1) * size).join(";")
    const byCell = (read: (cell: RprCellScore) => number | null) => cells.map(read)
    return {
        effectMaskedShort: effects.effectMaskedShort,
        effectMaskedLong: effects.effectMaskedLong,
        effectVisible: effects.effectVisible,
        rtVisC: cells[0].median,
        rtVisI: cells[1].median,
        rtShortC: cells[2].median,
        rtShortI: cells[3].median,
        rtLongC: cells[4].median,
        rtLongI: cells[5].median,
        validByCell: pipe(byCell((cell) => cell.valid)),
        statusByCell: cells.map((cell) => statusRow(cell.counts)).join(";"),
        idByCell: id ? id.cells.map(([correct, total]) => `${correct}/${total}`).join("|") : null,
        idPctByCondition: id ? pipe(id.byCondition) : null,
        idMaskedPct: id ? id.masked : null,
        earlyPresses: [...main, ...idTrials].reduce((sum, trial) => sum + trial.earlyPresses, 0),
        inputMethods: methodCounts.join("|"),
        practiceCorrect: [1, 2].map((round) => (practiceRan(round) ? String(rprPracticeCorrect(trials, round)) : "x")).join("|"),
        technicalByCause: (["h", "w", "z", "u"] as const).map((status) => main.filter((trial) => trial.status === status).length).join("|"),
        frameMs: segmentFrames.map((entry) => entry.frameMs).join("|"),
        framePlan: segmentFrames.map((entry) => entry.plan).join("|"),
        primeMsMedian: medianOf(intact.map((trial) => trial.primeMs)),
        maskMsMedian: medianOf(intact.map((trial) => trial.maskMs)),
        soaMeasuredMedians: pipe(RPR_CONDITION_LIST.map((condition) => medianOf(intact.filter((trial) => trial.condition === condition).map((trial) => trial.soaMs)))),
        irregularNotices: measurements.filter((entry) => entry.irregular).length,
        slowDisplayCount: measurements.filter((entry) => entry.refused).length,
        mainTrials: main.length,
        trials1: tokenString(0, 0),
        trials2: tokenString(0, 1),
        trials3: tokenString(0, 2),
        trials4: tokenString(1, 0),
        trials5: tokenString(1, 1),
        trials6: tokenString(1, 2),
        trialsPractice: lastRound > 0 ? rprPracticeRound(trials, lastRound).map(rprMainToken).join(";") : "",
        trialsId: idTrials.map(rprIdToken).join(";"),
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? RPR_GENERATOR_VERSION,
        materialVersion: end?.materialVersion ?? RPR_MATERIAL_VERSION,
        uiLanguage: end?.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: end?.devicePixelRatio ?? null,
        durationSec: end && typeof end.durationSec === "number" && Number.isFinite(end.durationSec) ? Math.max(0, Math.round(end.durationSec)) : null,
        skipped,
        endedEarly,
        abortPhase: (skipped || endedEarly) ? end?.abortPhase ?? null : null,
        repeat,
        effectReason,
        // the task's own rule: a repeat, a skipped run and one ended before
        // the end of block 2 stay in the CSV and out of the class figures;
        // ending in the identification part keeps the main values
        qualityExclude: repeat || skipped || endedBeforeMainEnd,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- the personal numbers ---------------------------------------------------------

// whole ms in the page's language, the sign apart (0 when it rounds to zero)
export function rprNumberParts(value: number, locale: string, decimals = 0): { text: string; sign: -1 | 0 | 1 } {
    const text = new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: false }).format(Math.abs(value))
    const sign = Number(text.replace(",", ".")) === 0 ? 0 : value < 0 ? -1 : 1
    return { text, sign }
}

// signed: + or − (none on a value that rounds to zero)
export function formatRprNumber(value: number, locale: string, decimals = 0, signed = false): string {
    const { text, sign } = rprNumberParts(value, locale, decimals)
    if (sign === 0) return text
    return `${sign < 0 ? "−" : signed ? "+" : ""}${text}`
}

// --- the class view ----------------------------------------------------------------

export const isResponsePrimingEvaluable = responsePrimingQualifies

const finiteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// the value without a mask: evaluable and with that value
export function rprVisibleQualifies(summary: Record<string, unknown>): boolean {
    return responsePrimingQualifies(summary) && finiteNumber(summary.effectVisible)
}

// the companion figure: evaluable and all three identification values
export function rprIdentificationQualifies(summary: Record<string, unknown>): boolean {
    return responsePrimingQualifies(summary) && rprIdPercents(summary).every((value) => value !== null)
}

// a run that showed main trials
export function rprHasMain(summary: Record<string, unknown>): boolean {
    return finiteNumber(summary.mainTrials) && summary.mainTrials > 0
}

// a person's six cells "v|f|a|s|t" (null when missing or broken)
export function rprStatusCells(summary: Record<string, unknown>): Array<{ v: number; f: number; a: number; s: number; t: number }> | null {
    const groups = typeof summary.statusByCell === "string" ? summary.statusByCell.split(";") : []
    if (groups.length !== RPR_CELLS.length) return null
    const cells = groups.map((group) => rprParsePipe(group, 5))
    if (cells.some((values) => values.some((value) => value === null))) return null
    return cells.map((values) => {
        const [v, f, a, s, t] = values as number[]
        return { v, f, a, s, t }
    })
}

// a condition's two cells summed: [v, f, a + s, t] (the side table)
export function rprConditionOutcomes(summary: Record<string, unknown>, condition: RprCondition): Array<number | null> {
    const cells = rprStatusCells(summary)
    if (!cells) return [null, null, null, null]
    const index = RPR_CONDITION_LIST.indexOf(condition)
    const [c, i] = [cells[2 * index], cells[2 * index + 1]]
    return [c.v + i.v, c.f + i.f, c.a + c.s + i.a + i.s, c.t + i.t]
}

// the error share f / (v + f) of a cell in %, null without v + f
function errorShare(cell: { v: number; f: number }): number | null {
    return cell.v + cell.f > 0 ? (cell.f / (cell.v + cell.f)) * 100 : null
}

// the error difference of a condition: incompatible minus compatible, points
export function rprErrorDifference(summary: Record<string, unknown>, condition: RprCondition): number | null {
    const cells = rprStatusCells(summary)
    if (!cells) return null
    const index = RPR_CONDITION_LIST.indexOf(condition)
    const compatible = errorShare(cells[2 * index])
    const incompatible = errorShare(cells[2 * index + 1])
    return compatible !== null && incompatible !== null ? incompatible - compatible : null
}

// the main trials of a person by status over all cells
export function rprStatusTotals(summary: Record<string, unknown>): { v: number; f: number; a: number; s: number; t: number } | null {
    const cells = rprStatusCells(summary)
    if (!cells) return null
    return cells.reduce((sum, cell) => ({ v: sum.v + cell.v, f: sum.f + cell.f, a: sum.a + cell.a, s: sum.s + cell.s, t: sum.t + cell.t }), { v: 0, f: 0, a: 0, s: 0, t: 0 })
}

// "large arrow correct": v / (v + f + a + s) over the intact main trials, %
export function rprLargeCorrectPct(summary: Record<string, unknown>): number | null {
    const totals = rprStatusTotals(summary)
    if (!totals) return null
    const intact = totals.v + totals.f + totals.a + totals.s
    return intact > 0 ? (totals.v / intact) * 100 : null
}

// a person's identification per cell [correct, answered] (null without a complete part)
export function rprIdCells(summary: Record<string, unknown>): Array<[number, number]> | null {
    if (typeof summary.idByCell !== "string") return null
    const parts = summary.idByCell.split("|")
    if (parts.length !== RPR_CELLS.length) return null
    const cells = parts.map((part): [number, number] | null => {
        const match = /^(\d+)\/(\d+)$/.exec(part)
        return match ? [Number(match[1]), Number(match[2])] : null
    })
    return cells.every((cell) => cell !== null) ? (cells as Array<[number, number]>) : null
}

// a person's identification % per condition [v, k, l]
export function rprIdPercents(summary: Record<string, unknown>): Array<number | null> {
    return rprParsePipe(summary.idPctByCondition, 3)
}

// correct and answered without a mask (the personal tile)
export function rprIdVisible(summary: Record<string, unknown>): { correct: number; answered: number } | null {
    const cells = rprIdCells(summary)
    if (!cells) return null
    return { correct: cells[0][0] + cells[1][0], answered: cells[0][1] + cells[1][1] }
}

// correct and answered with a mask (k and l)
export function rprIdMasked(summary: Record<string, unknown>): { correct: number; answered: number } | null {
    const cells = rprIdCells(summary)
    if (!cells) return null
    return { correct: cells[2][0] + cells[3][0] + cells[4][0] + cells[5][0], answered: cells[2][1] + cells[3][1] + cells[4][1] + cells[5][1] }
}

// a person's technical main trials by cause [h, w, z, u]
export function rprTechnicalOf(summary: Record<string, unknown>): Array<number | null> {
    return rprParsePipe(summary.technicalByCause, 4)
}

// a person's main answers by input [key, touch, mouse, pen, assistive]
export function rprInputCounts(summary: Record<string, unknown>): Array<number | null> {
    return rprParsePipe(summary.inputMethods, 5)
}

// a person's valid trials per cell [vC, vI, kC, kI, lC, lI]
export function rprValidCells(summary: Record<string, unknown>): Array<number | null> {
    return rprParsePipe(summary.validByCell, 6)
}

// the nominal rate before a segment (framePlan "R:P,M", the last plan), else 1000 / frameMs
export function rprRefreshHz(summary: Record<string, unknown>, segment: RprSegment): number | null {
    const index = RPR_SEGMENTS.indexOf(segment)
    const planText = typeof summary.framePlan === "string" ? summary.framePlan.split("|")[index] : undefined
    const lastPlan = planText ? planText.split(">").pop() : undefined
    const rate = lastPlan ? Number(lastPlan.split(":")[0]) : NaN
    if (Number.isFinite(rate) && rate > 0) return rate
    const frameText = typeof summary.frameMs === "string" ? summary.frameMs.split("|")[index] : undefined
    const lastFrame = frameText ? Number(frameText.split(">").pop()) : NaN
    return Number.isFinite(lastFrame) && lastFrame > 0 ? 1000 / lastFrame : null
}

// The scoring rebuilt from the tokens alone (the guide's decoding; the tests
// and the browser check compare it with the summary)
export function recomputeResponsePrimingFromTokens(summary: Record<string, unknown>): { cells: RprCellScore[]; effects: RprEffects } {
    const trials = decodeRprMainTrials(summary)
    const cells = scoreRprCells(trials)
    const complete = trials.length === RPR_STRUCTURE.MAIN_TRIALS && summary.skipped !== true && !(summary.endedEarly === true && summary.abortPhase !== "id")
    return { cells, effects: rprEffectsOf(cells, complete) }
}

// --- rehearsal ----------------------------------------------------------------------
//
// "Simulate class": every synthetic student is a fresh run of its own plan,
// answered by the planning model and scored by the task's own summary: a
// base RT N(470, 60) ms (touch 60 ms slower: it shifts every cell alike),
// per trial base + N(0, 55) + Exp(90) ms (an ex-Gaussian), the planning
// effects per person (incompatible minus compatible) without a mask N(45,
// 20), mask with target N(20, 15), mask before target N(-10, 15) ms; errors
// and early answers 20 % in the unmasked incompatible cell, 7 % in the cell
// mask with target / incompatible, 3 % elsewhere; 2 % technical; the
// identification correct with 92 % without a mask, 60 % with the mask with
// target and 55 % with the mask before it. These numbers are the planning
// model's assumptions, not literature values.

export interface SimulatedRprProfile {
    baseRtMs: number
    effects: Record<RprCondition, number>
    noiseSd: number
    tailMean: number
    errorRate: Record<string, number>
    technicalRate: number
    idCorrect: Record<RprCondition, number>
    input: "key" | "touch"
}

function gaussian(random: () => number): number {
    const u = Math.max(1e-9, random())
    const v = random()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function drawSimulatedRprProfile(random: () => number): SimulatedRprProfile {
    const input = random() < 0.4 ? "touch" : "key"
    const clamp = (value: number) => Math.min(0.99, Math.max(0.3, value))
    return {
        baseRtMs: 470 + 60 * gaussian(random) + (input === "touch" ? 60 : 0),
        effects: { v: 45 + 20 * gaussian(random), k: 20 + 15 * gaussian(random), l: -10 + 15 * gaussian(random) },
        noiseSd: 55,
        tailMean: 90,
        errorRate: { vc: 0.03, vi: 0.2, kc: 0.03, ki: 0.07, lc: 0.03, li: 0.03 },
        technicalRate: 0.02,
        idCorrect: { v: clamp(0.92 + 0.05 * gaussian(random)), k: clamp(0.6 + 0.1 * gaussian(random)), l: clamp(0.55 + 0.1 * gaussian(random)) },
        input
    }
}

// the frame log of a simulated trial at an even rate (60 Hz plan)
function simulatedLog(condition: RprCondition, identification: boolean, plan: RprFramePlan, frameMs: number): RprFrameLog {
    const order = rprStepOrder(condition, identification)
    const onsets: Partial<Record<RprSequenceStep, number>> = {}
    const intervals: Partial<Record<RprSequenceStep, number[]>> = {}
    let time = 10000
    for (const step of order) {
        onsets[step] = time
        const frames = step === "fixation" ? Math.round(RPR_TIMING.FIXATION_MS / frameMs)
            : step === "prime" ? plan.prime
                : step === "blankAfter" ? Math.round(RPR_TIMING.ID_BLANK_MS / frameMs)
                    : step === "after" || step === "question" ? 0 : plan.mask
        intervals[step] = Array.from({ length: frames }, () => frameMs)
        time += frames * frameMs
    }
    return { onsets, intervals }
}

// a complete simulated run: the plan of a fresh seed, every trial answered
// by the profile and recorded as the runner would
export function simulateResponsePrimingRecords(
    random: () => number,
    profile: SimulatedRprProfile,
    options: { frameMs?: number; uiLanguage?: string; devicePixelRatio?: number | null } = {}
): RprRecord[] {
    const seed = drawSeed(random)
    const plan = buildResponsePrimingPlan(seed)
    const frameMs = usableRprFrameMs(options.frameMs)
    const framePlan = rprFramePlan(frameMs)
    const records: RprRecord[] = []
    const exponential = (meanMs: number) => -meanMs * Math.log(Math.max(1e-9, 1 - random()))
    const run = (segment: RprSegment, round: number, trials: readonly RprPlannedTrial[]) => {
        trials.forEach((planned, index) => {
            const identification = segment === "id"
            const log = simulatedLog(planned.condition, identification, framePlan, frameMs)
            const record = (answer: RprAnswer | null, interruption: RprInterruption | null = null) => buildRprTrialRecord({ segment, round, index, planned, answer, interruption, log, frameMs, plan: framePlan, earlyPresses: 0 })
            if (segment !== "practice" && random() < profile.technicalRate) {
                records.push(record(null, random() < 0.5 ? "h" : "z"))
                return
            }
            if (identification) {
                const correct = random() < profile.idCorrect[planned.condition]
                records.push(record({ direction: correct ? planned.prime : otherDirection(planned.prime), method: profile.input, timeMs: 700 + 400 * random() }))
                return
            }
            const errorRate = profile.errorRate[`${planned.condition}${planned.compat}`] ?? 0.03
            if (random() < errorRate) {
                // two thirds wrong direction, one third too early
                const early = random() < 1 / 3
                records.push(record({ direction: early ? planned.prime : otherDirection(planned.target), method: profile.input, timeMs: early ? 60 + 70 * random() : profile.baseRtMs + 40 * gaussian(random) }))
                return
            }
            const half = profile.effects[planned.condition] / 2
            let rt = profile.baseRtMs + profile.noiseSd * gaussian(random) + exponential(profile.tailMean) + (planned.compat === "i" ? half : -half)
            if (segment === "practice") rt += 60
            records.push(rt > RPR_TIMING.RESPONSE_LIMIT_MS ? record(null) : record({ direction: planned.target, method: profile.input, timeMs: Math.max(170, rt) }))
        })
    }
    run("practice", 1, plan.practice[0])
    run("block1", 0, plan.blocks[0])
    run("block2", 0, plan.blocks[1])
    run("id", 0, plan.id)
    const frame = Number(frameMs.toFixed(3))
    records.push({
        kind: "end",
        skipped: false,
        displayTooSlow: false,
        endedEarly: false,
        abortPhase: null,
        repeat: false,
        seed,
        generatorVersion: plan.generatorVersion,
        materialVersion: RPR_MATERIAL_VERSION,
        uiLanguage: options.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: options.devicePixelRatio ?? null,
        durationSec: Math.round(340 + 40 * random()),
        practiceRounds: 1,
        measurements: RPR_SEGMENTS.map((segment) => ({ segment, frameMs: frame, plan: rprFramePlanCode(framePlan), longIntervals: 0, refused: false, irregular: false }))
    })
    return records
}

// The reconciler of "Simulate class": a fresh complete run per synthetic
// student, scored by the task's own summary, so the tokens, the medians and
// the values always agree. The seed's interface language, frame time (only
// 2 to 100 ms) and pixel ratio are kept; a skipped seed stays skipped.
export function reconcileSimulatedResponsePrimingSummary(_variant: Record<string, unknown>, seed: Record<string, unknown>, random: () => number): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const frameMs = rprParsePipe(typeof seed.frameMs === "string" ? seed.frameMs.replace(/>/g, "|") : seed.frameMs, 8).find((value): value is number => typeof value === "number" && value >= FRAME_MS_RANGE.min && value <= FRAME_MS_RANGE.max)
    const records = simulateResponsePrimingRecords(random, drawSimulatedRprProfile(random), {
        frameMs,
        uiLanguage: seed.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: typeof seed.devicePixelRatio === "number" ? seed.devicePixelRatio : null
    })
    return computeResponsePrimingSummary(records) as unknown as Record<string, unknown>
}
