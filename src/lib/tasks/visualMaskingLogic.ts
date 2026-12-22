// Visual masking with a pattern mask (visual_masking, v0.17.5): the pure
// part shared by the runner (visual_masking.tsx), the presenter
// (visualMaskingPresenter.ts), the rehearsal reconciler and the unit tests.
//
// Backward pattern masking as a Classperiment teaching adaptation (after
// Turvey, 1973; Breitmeyer, 2008, for the forms of masking functions): a
// black T for a nominal 33.3 ms (whole frames), its crossbar up, right,
// down or left; then on the same spot a mask of 32 black lines after an ISI
// of 0, 50 or 150 ms for 100 ms, or nothing (the unmasked control). The
// answer opens 300 ms after the T's end in every condition. Within each
// person 4 conditions x 4 directions x 4 = 64 main trials in two blocks of
// 32 (each cell twice per block). A valid answer is a choice within 2 s on
// a technically intact trial; omissions are counted apart and never scored;
// the accuracy of a condition is the unweighted mean of its four direction
// rates; the headline is unmasked minus ISI 0 in percentage points. Numbers:
// taskMetadata.ts (MSK_*).
//
// The material of one participation, from one seed: 16 masks (each used once
// in every masked condition and as the planning index of one unmasked
// trial) and 4 separate practice masks. A balanced base mapping sigma gives
// every direction to four masks; in condition c (0 unmasked, 1 ISI 0, 2 ISI
// 50, 3 ISI 150) mask m shows direction (sigma(m) + c) mod 4 (a Latin
// rotation), so each condition has every direction four times and every
// mask meets every direction once over the four conditions.

import { keyToken, type KeyLike } from "../keys"
import { checkFramedPresentation, FRAME_STALL_FACTOR, framesForDuration } from "./frameTiming"
import { MSK_GENERATOR_VERSION, MSK_GEOMETRY, MSK_MATERIAL_VERSION, MSK_STRUCTURE, MSK_THRESHOLDS, MSK_TIMING } from "./taskMetadata"
import { medianOrNull, roundOrNull } from "./taskMath"
import { arrangeSequence, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"

// --- conditions and directions -------------------------------------------------

export type MskCondition = "unmasked" | "isi0" | "isi50" | "isi150"
// the order of every pipe string, table and figure: the control first
export const MSK_CONDITIONS: readonly MskCondition[] = ["unmasked", "isi0", "isi50", "isi150"]
export const MSK_MASKED_CONDITIONS: readonly MskCondition[] = ["isi0", "isi50", "isi150"]
// the direction of the crossbar
export type MskDirection = "up" | "right" | "down" | "left"
// the fixed order of the 2 x 2 answer fields and of the digits 1-4
export const MSK_DIRECTIONS: readonly MskDirection[] = ["up", "right", "down", "left"]

// the rotation of the T (clockwise on the screen) that puts its crossbar there
export function rotationOf(direction: MskDirection): number {
    return MSK_DIRECTIONS.indexOf(direction) * 90
}

// the digit of the answer field (1 up, 2 right, 3 down, 4 left)
export function digitOf(direction: MskDirection): string {
    return String(MSK_DIRECTIONS.indexOf(direction) + 1)
}

export function directionOfDigit(digit: string): MskDirection | null {
    const index = Number(digit) - 1
    return Number.isInteger(index) && index >= 0 && index < MSK_DIRECTIONS.length ? MSK_DIRECTIONS[index] : null
}

// the digit keys of the top row and of the numeric keypad (the physical key
// where the browser names it, else the character: keys.ts mode codeFirst)
const CODE_FIRST = { mode: "codeFirst" } as const
export function directionForKey(event: KeyLike): MskDirection | null {
    const token = keyToken(event, CODE_FIRST)
    return token !== null && /^[1-4]$/.test(token) ? directionOfDigit(token) : null
}

// the ISI of a masked condition in ms (null: no mask)
export function isiMsOf(condition: MskCondition): number | null {
    if (condition === "isi0") return 0
    if (condition === "isi50") return MSK_TIMING.ISI50_MS
    if (condition === "isi150") return MSK_TIMING.ISI150_MS
    return null
}

export function isMasked(condition: MskCondition): boolean {
    return condition !== "unmasked"
}

// --- the T ------------------------------------------------------------------------

// the two strokes of the T around the centre (before the rotation): the bar
// from (-12,-12) to (12,-12), the stem from (0,-12) to (0,12)
export function tStrokes(): Array<{ x1: number; y1: number; x2: number; y2: number }> {
    const arm = MSK_GEOMETRY.T_ARM_PX
    return [
        { x1: -arm, y1: -arm, x2: arm, y2: -arm },
        { x1: 0, y1: -arm, x2: 0, y2: arm }
    ]
}

// --- the masks --------------------------------------------------------------------

export type MskAngle = 0 | 45 | 90 | 135

export interface MskStroke {
    // the centre in CSS px from the stage's centre (whole pixels)
    x: number
    y: number
    angle: MskAngle
}

export interface MskMask {
    strokes: MskStroke[]
    // centre lines that cross the central 28 x 28 target square
    crossings: number
}

// the two ends of a stroke's centre line
export function strokeEnds(stroke: MskStroke): { x1: number; y1: number; x2: number; y2: number } {
    const half = MSK_GEOMETRY.MASK_STROKE_LENGTH_PX / 2
    const radians = (stroke.angle * Math.PI) / 180
    const dx = Math.cos(radians) * half
    const dy = Math.sin(radians) * half
    return { x1: stroke.x - dx, y1: stroke.y - dy, x2: stroke.x + dx, y2: stroke.y + dy }
}

// the four corners of a stroke's rectangle (butt ends: exactly its length)
export function strokeCorners(stroke: MskStroke): Array<{ x: number; y: number }> {
    const { x1, y1, x2, y2 } = strokeEnds(stroke)
    const radians = (stroke.angle * Math.PI) / 180
    const width = MSK_GEOMETRY.MASK_STROKE_WIDTH_PX / 2
    const nx = -Math.sin(radians) * width
    const ny = Math.cos(radians) * width
    return [
        { x: x1 + nx, y: y1 + ny },
        { x: x1 - nx, y: y1 - ny },
        { x: x2 + nx, y: y2 + ny },
        { x: x2 - nx, y: y2 - ny }
    ]
}

// every corner inside the central square of the mask (72 x 72)
export function strokeInside(stroke: MskStroke, half: number = MSK_GEOMETRY.MASK_HALF_PX): boolean {
    return strokeCorners(stroke).every((corner) => Math.abs(corner.x) <= half + 1e-9 && Math.abs(corner.y) <= half + 1e-9)
}

// Liang-Barsky: does the segment touch the square [-half, half]^2?
export function segmentCrossesSquare(x1: number, y1: number, x2: number, y2: number, half: number): boolean {
    const dx = x2 - x1
    const dy = y2 - y1
    let t0 = 0
    let t1 = 1
    const edges: Array<[number, number]> = [
        [-dx, x1 + half],
        [dx, half - x1],
        [-dy, y1 + half],
        [dy, half - y1]
    ]
    for (const [p, q] of edges) {
        if (p === 0) {
            if (q < 0) return false
            continue
        }
        const t = q / p
        if (p < 0) {
            if (t > t1) return false
            if (t > t0) t0 = t
        } else {
            if (t < t0) return false
            if (t < t1) t1 = t
        }
    }
    return t0 <= t1
}

export function strokeCrossesTarget(stroke: MskStroke): boolean {
    const { x1, y1, x2, y2 } = strokeEnds(stroke)
    return segmentCrossesSquare(x1, y1, x2, y2, MSK_GEOMETRY.TARGET_HALF_PX)
}

export function countCrossings(strokes: readonly MskStroke[]): number {
    return strokes.filter(strokeCrossesTarget).length
}

// how often a mask is drawn again before the fallback (practically never needed)
export const MSK_MASK_ATTEMPTS = 60

// One mask: 8 strokes at each of 0, 45, 90 and 135 degrees, the centres on
// whole pixels drawn uniformly in [-22, 22] on both axes (every stroke then
// lies in the 72 x 72 square); drawn again while fewer than 12 centre lines
// cross the central 28 x 28 square. After MSK_MASK_ATTEMPTS draws the last
// draw is completed deterministically: a stroke that crosses nothing has
// its centre moved toward the middle (x 14/22, inside the target square),
// in its order, until 12 cross. The generator therefore always ends.
export function drawMask(random: () => number): MskMask {
    const range = MSK_GEOMETRY.MASK_CENTRE_RANGE_PX
    const coordinate = () => Math.min(range, Math.floor(random() * (2 * range + 1)) - range)
    let strokes: MskStroke[] = []
    for (let attempt = 0; attempt < MSK_MASK_ATTEMPTS; attempt++) {
        strokes = []
        for (const angle of MSK_GEOMETRY.MASK_ANGLES) {
            for (let index = 0; index < MSK_GEOMETRY.MASK_STROKES_PER_ANGLE; index++) {
                strokes.push({ x: coordinate(), y: coordinate(), angle: angle as MskAngle })
            }
        }
        const crossings = countCrossings(strokes)
        if (crossings >= MSK_GEOMETRY.MIN_CROSSINGS) return { strokes, crossings }
    }
    const scale = MSK_GEOMETRY.TARGET_HALF_PX / range
    for (let index = 0; index < strokes.length && countCrossings(strokes) < MSK_GEOMETRY.MIN_CROSSINGS; index++) {
        const stroke = strokes[index]
        if (strokeCrossesTarget(stroke)) continue
        strokes[index] = { ...stroke, x: Math.round(stroke.x * scale), y: Math.round(stroke.y * scale) }
    }
    return { strokes, crossings: countCrossings(strokes) }
}

// --- the plan ---------------------------------------------------------------------

export interface MskItem {
    condition: MskCondition
    direction: MskDirection
    // 0-15 in the main trials (the unmasked trials: a planning index only),
    // 0-3 in the practice (its own masks)
    maskIndex: number
}

function shuffled<T>(values: readonly T[], random: () => number): T[] {
    const copy = [...values]
    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
    }
    return copy
}

// at most 3 equal conditions and 3 equal directions in a row; never the
// same mask index in two neighbouring trials
export const MSK_SEQUENCE_CONSTRAINTS: SequenceConstraints<MskItem> = {
    runs: [
        { value: (item) => item.condition, maxRun: MSK_STRUCTURE.MAX_CONDITION_RUN },
        { value: (item) => item.direction, maxRun: MSK_STRUCTURE.MAX_DIRECTION_RUN }
    ],
    noRepeat: [(item) => item.maskIndex]
}

// The whole material and order of one run, from one seed, drawn by the
// generator of MSK_GENERATOR_VERSION in this order: the 16 main masks, the
// 4 practice masks, the base mapping (four masks per direction), per
// condition x direction the split of its four masks into the two blocks
// (two each), the order of block 1 and of block 2 (the limits continue
// across the boundary; both drawn again in the rare case that the boundary
// breaks one), the practice's masks and order.
export interface MskPlan {
    seed: number
    generatorVersion: string
    materialVersion: string
    masks: MskMask[]
    practiceMasks: MskMask[]
    // the base direction (0 up ... 3 left) of every mask
    baseMapping: number[]
    practice: MskItem[]
    main: MskItem[]
}

export function buildVisualMaskingPlan(seed: number): MskPlan {
    const random = seededRandom(seed)
    const masks = Array.from({ length: MSK_STRUCTURE.MASKS }, () => drawMask(random))
    const practiceMasks = Array.from({ length: MSK_STRUCTURE.PRACTICE_MASKS }, () => drawMask(random))
    const perDirection = MSK_STRUCTURE.MASKS / MSK_STRUCTURE.DIRECTIONS
    const baseMapping = shuffled(Array.from({ length: MSK_STRUCTURE.MASKS }, (_, index) => Math.floor(index / perDirection)), random)
    const blocks: MskItem[][] = Array.from({ length: MSK_STRUCTURE.BLOCKS }, () => [])
    MSK_CONDITIONS.forEach((condition, conditionIndex) => {
        for (const direction of MSK_DIRECTIONS) {
            const directionIndex = MSK_DIRECTIONS.indexOf(direction)
            const cell = baseMapping
                .map((base, maskIndex) => ({ base, maskIndex }))
                .filter(({ base }) => (base + conditionIndex) % MSK_STRUCTURE.DIRECTIONS === directionIndex)
                .map(({ maskIndex }): MskItem => ({ condition, direction, maskIndex }))
            shuffled(cell, random).forEach((item, index) => {
                blocks[Math.floor(index / MSK_STRUCTURE.PER_CELL_PER_BLOCK)].push(item)
            })
        }
    })
    let main: MskItem[] = []
    for (let attempt = 0; attempt < 50; attempt++) {
        const ordered: MskItem[] = []
        for (const block of blocks) ordered.push(...arrangeSequence(block, MSK_SEQUENCE_CONSTRAINTS, random, { prefix: ordered }))
        main = ordered
        if (satisfiesConstraints(ordered, MSK_SEQUENCE_CONSTRAINTS)) break
    }
    // the practice: every direction once unmasked and once with the 150 ms
    // ISI; the masked trials get the four practice masks, the unmasked ones
    // a practice planning index (both in a random assignment)
    const practiceMaskOrder = shuffled([0, 1, 2, 3], random)
    const practicePlanning = shuffled([0, 1, 2, 3], random)
    const practiceCells: MskItem[] = MSK_DIRECTIONS.flatMap((direction, index): MskItem[] => [
        { condition: "unmasked", direction, maskIndex: practicePlanning[index] },
        { condition: "isi150", direction, maskIndex: practiceMaskOrder[index] }
    ])
    const practice = arrangeSequence(practiceCells, MSK_SEQUENCE_CONSTRAINTS, random)
    return { seed, generatorVersion: MSK_GENERATOR_VERSION, materialVersion: MSK_MATERIAL_VERSION, masks, practiceMasks, baseMapping, practice, main }
}

// --- frames -------------------------------------------------------------------------

// the planned whole frames of one measurement: each segment rounded on its own
export interface MskFramePlan {
    target: number
    isi50: number
    isi150: number
    mask: number
    // from the T's end to the answer fields (300 ms), in every condition
    toAnswer: number
}

export function framePlanFor(frameMs: number): MskFramePlan {
    return {
        target: framesForDuration(MSK_TIMING.TARGET_MS, frameMs),
        isi50: framesForDuration(MSK_TIMING.ISI50_MS, frameMs),
        isi150: framesForDuration(MSK_TIMING.ISI150_MS, frameMs),
        mask: framesForDuration(MSK_TIMING.MASK_MS, frameMs),
        toAnswer: framesForDuration(MSK_TIMING.ANSWER_ONSET_MS, frameMs)
    }
}

// one trial's frames: the T, the ISI (0 for ISI 0: the mask starts on the
// frame that hides the T), the mask (0 unmasked) and the empty field until
// the answer; the answer comes toAnswer frames after the T's end (at least
// after the mask's end)
export interface MskTrialFrames {
    target: number
    isi: number
    mask: number
    blank: number
    toAnswer: number
}

export function trialFramesFor(condition: MskCondition, plan: MskFramePlan): MskTrialFrames {
    if (condition === "unmasked") return { target: plan.target, isi: 0, mask: 0, blank: plan.toAnswer, toAnswer: plan.toAnswer }
    const isi = condition === "isi0" ? 0 : condition === "isi50" ? plan.isi50 : plan.isi150
    const toAnswer = Math.max(plan.toAnswer, isi + plan.mask)
    return { target: plan.target, isi, mask: plan.mask, blank: toAnswer - isi - plan.mask, toAnswer }
}

// "t,i50,i150,m,a": the plan as it is stored per segment
export function framePlanCode(plan: MskFramePlan | null): string {
    return plan ? [plan.target, plan.isi50, plan.isi150, plan.mask, plan.toAnswer].join(",") : "x"
}

// below 50 observed frames per second (or no plausible measurement) a block
// does not start; refused only below 49.5 (a 50 Hz display always passes)
export function refreshTooSlow(frameMs: number | null): boolean {
    return frameMs === null || !Number.isFinite(frameMs) || frameMs <= 0 || 1000 / frameMs < MSK_TIMING.MIN_REFRESH_HZ - MSK_TIMING.REFRESH_TOLERANCE_HZ
}

// the frame intervals of a measurement longer than 1.5 median frames
export function countLongIntervals(intervals: readonly number[], frameMs: number | null): number {
    if (frameMs === null || !Number.isFinite(frameMs)) return 0
    return intervals.filter((value) => Number.isFinite(value) && value > FRAME_STALL_FACTOR * frameMs).length
}

// the notice before the next part: many long intervals in its measurement,
// or many technically invalid trials in the part before
export function irregularDisplay(longIntervals: number, previousTrials: number, previousTechnical: number): boolean {
    if (longIntervals >= MSK_THRESHOLDS.IRREGULAR_LONG_INTERVALS) return true
    return previousTrials > 0 && previousTechnical / previousTrials >= MSK_THRESHOLDS.IRREGULAR_TECHNICAL_SHARE
}

export type MskSequenceStep = "fixation" | "target" | "isi" | "mask" | "blank" | "response"
export interface MskFrameLog {
    onsets: Partial<Record<MskSequenceStep, number>>
    intervals: Partial<Record<MskSequenceStep, number[]>>
}
// the critical window (the T's onset to the answer's onset), the same in
// all four conditions: an interval over 1.5 median frames, the T's
// duration, the mask's onset after the T's end, the mask's duration or the
// answer's onset after the T's end more than one median frame off its plan
export type MskTimingFault = "frameStall" | "targetDuration" | "maskOnset" | "maskDuration" | "answerOnset"

export interface MskPresentationCheck {
    targetPlannedMs: number
    targetMs: number | null
    // the mask's onset after the T's end (the measured ISI) and its plan
    maskOnsetPlannedMs: number | null
    maskOnsetMs: number | null
    // the mask's onset after the T's onset
    soaMs: number | null
    maskPlannedMs: number | null
    maskMs: number | null
    answerOnsetPlannedMs: number
    answerOnsetMs: number | null
    longestIntervalMs: number | null
    // every frame interval from the T's onset to the answer's onset
    intervals: number[]
    fault: MskTimingFault | null
}

// The technical judgement of one presentation from its frame log, once the
// answer has begun. The T ends on the frame of the next step (the ISI, the
// mask at once, or the empty field).
export function checkMaskingPresentation(input: { condition: MskCondition; frameMs: number; frames: MskTrialFrames; log: MskFrameLog }): MskPresentationCheck {
    const { condition, frameMs, frames, log } = input
    const masked = isMasked(condition)
    const onset = (step: MskSequenceStep) => {
        const value = log.onsets[step]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    }
    const targetOnset = onset("target")
    const targetOffset = onset("isi") ?? onset("mask") ?? onset("blank") ?? onset("response")
    const maskOnset = masked ? onset("mask") : null
    const maskOffset = masked ? onset("blank") ?? onset("response") : null
    const responseOnset = onset("response")
    const targetCheck = targetOnset !== null && targetOffset !== null
        ? checkFramedPresentation({ frames: frames.target, frameMs, onsetMs: targetOnset, offsetMs: targetOffset, intervals: [] })
        : null
    const intervals = (["target", "isi", "mask", "blank"] as const).flatMap((step) => (log.intervals[step] ?? []).filter((value) => Number.isFinite(value)))
    const longestIntervalMs = intervals.length > 0 ? Math.max(...intervals) : null
    const difference = (from: number | null, to: number | null) => (from !== null && to !== null ? to - from : null)
    const targetMs = targetCheck?.measuredMs ?? null
    const maskOnsetPlannedMs = masked ? frames.isi * frameMs : null
    const maskOnsetMs = difference(targetOffset, maskOnset)
    const maskPlannedMs = masked ? frames.mask * frameMs : null
    const maskMs = difference(maskOnset, maskOffset)
    const answerOnsetPlannedMs = frames.toAnswer * frameMs
    const answerOnsetMs = difference(targetOffset, responseOnset)
    const off = (measured: number | null, planned: number | null) => measured !== null && planned !== null && Math.abs(measured - planned) > frameMs
    let fault: MskTimingFault | null = null
    if (responseOnset !== null) {
        if (longestIntervalMs !== null && longestIntervalMs > FRAME_STALL_FACTOR * frameMs) fault = "frameStall"
        else if (off(targetMs, frames.target * frameMs)) fault = "targetDuration"
        else if (masked && off(maskOnsetMs, maskOnsetPlannedMs)) fault = "maskOnset"
        else if (masked && off(maskMs, maskPlannedMs)) fault = "maskDuration"
        else if (off(answerOnsetMs, answerOnsetPlannedMs)) fault = "answerOnset"
    }
    return {
        targetPlannedMs: frames.target * frameMs,
        targetMs,
        maskOnsetPlannedMs,
        maskOnsetMs,
        soaMs: difference(targetOnset, maskOnset),
        maskPlannedMs,
        maskMs,
        answerOnsetPlannedMs,
        answerOnsetMs,
        longestIntervalMs,
        intervals,
        fault
    }
}

// --- records ----------------------------------------------------------------------

export type MskStage = "practice" | "main"
export type MskSegment = "practice" | "block1" | "block2"
export const MSK_SEGMENTS: readonly MskSegment[] = ["practice", "block1", "block2"]
// why a trial is technically invalid: the page hidden (from the fixation to
// the end of the answer), the stage, the window width, the zoom, the pinch
// zoom or the orientation changed in the critical window, or a timing fault
export type MskTechnical = "hidden" | "width" | "zoom" | "pinch" | "orientation" | "stage" | MskTimingFault
export type MskInputMethod = "key" | "mouse" | "touch" | "pen"

export interface MskTrial extends MskItem {
    kind: "trial"
    stage: MskStage
    isPractice: boolean
    // 0-based within its stage (the main trials 0 to 63)
    trialIndex: number
    // 1 or 2 for the main trials, 0 for the practice
    block: number
    // the chosen direction (kept for a technically invalid trial, never scored)
    response: MskDirection | null
    // null without a valid answer (an omission or a technical trial)
    correct: boolean | null
    // from the answer's frame-stamped onset (stored, never interpreted)
    rtMs: number | null
    // no choice within 2 s on a technically intact trial
    omission: boolean
    technical: MskTechnical | null
    // digit presses before the answer's onset (discarded)
    earlyPresses: number
    inputMethod: MskInputMethod | null
    // the presentation: the segment's median frame, the planned frames, the
    // planned and measured times of the critical window, the measured fixation
    frameMs: number | null
    targetFrames: number | null
    isiFrames: number | null
    maskFrames: number | null
    blankFrames: number | null
    answerFrames: number | null
    targetPlannedMs: number | null
    targetMs: number | null
    isiPlannedMs: number | null
    isiMs: number | null
    soaPlannedMs: number | null
    soaMs: number | null
    maskPlannedMs: number | null
    maskMs: number | null
    answerOnsetPlannedMs: number | null
    answerOnsetMs: number | null
    longestIntervalMs: number | null
    intervals: number[]
    fixationMs: number | null
    timestampIso: string
}

export interface MskMeasurement {
    segment: MskSegment
    frameMs: number | null
    refreshHz: number | null
    plan: MskFramePlan
    // intervals over 1.5 medians in the measurement
    longIntervals: number
    // below 50 frames per second: the block was not started
    refused: boolean
    // the irregular-display notice was shown before this part
    irregular: boolean
}

export interface MskEndRecord {
    kind: "end"
    // the student chose "Skip task" or "Skip today" (before or during the run)
    skipped: boolean
    // the run ended at the display check ("Skip today" below 50 frames per second)
    slowDisplay: boolean
    seed: number
    generatorVersion: string
    materialVersion: string
    uiLanguage: string
    devicePixelRatio: number | null
    // every frame measurement in its order (refused ones included)
    measurements: MskMeasurement[]
}

export type MskRecord = MskTrial | MskEndRecord

export function isMskEndRecord(record: MskRecord): record is MskEndRecord {
    return (record as MskEndRecord).kind === "end"
}

// how a trial ended: a choice, the 2 s limit, or an interruption
export type MskTrialEnd =
    | { kind: "answer"; response: MskDirection; atMs: number; method: MskInputMethod }
    | { kind: "timeout" }
    | { kind: "technical"; reason: MskTechnical }

export interface MskTrialRecordInput {
    item: MskItem
    stage: MskStage
    index: number
    end: MskTrialEnd
    // the answer's frame-stamped onset (performance.now() clock)
    responseOnsetMs: number | null
    frameMs: number | null
    frames: MskTrialFrames | null
    log: MskFrameLog
    earlyPresses: number
    timestampIso: string
}

function rounded(value: number | null | undefined, digits: number): number | null {
    return typeof value === "number" && Number.isFinite(value) ? Number(value.toFixed(digits)) : null
}

// One presentation as a trial record (kept pure so the rules are tested):
// an interruption makes the trial technical without an answer; a timing
// fault of the critical window makes it technical (a choice stays in the
// record, unscored); a choice later than 2 s (a late timer) or before the
// answer's onset is an omission; the first choice counts.
export function buildVisualMaskingTrialRecord(input: MskTrialRecordInput): MskTrial {
    const { item, stage, index, end, log, frameMs, frames } = input
    const check = frameMs !== null && frames !== null && typeof log.onsets.response === "number"
        ? checkMaskingPresentation({ condition: item.condition, frameMs, frames, log })
        : null
    const interruption = end.kind === "technical" ? end.reason : null
    const technical: MskTechnical | null = interruption ?? check?.fault ?? null
    const onset = input.responseOnsetMs
    let response: MskDirection | null = interruption === null && end.kind === "answer" ? end.response : null
    let rtMs = response !== null && end.kind === "answer" && onset !== null ? end.atMs - onset : null
    if (response !== null && (rtMs === null || rtMs > MSK_TIMING.RESPONSE_LIMIT_MS || rtMs < 0)) {
        response = null
        rtMs = null
    }
    const isiPlanned = check?.maskOnsetPlannedMs ?? null
    const fixationOnset = log.onsets.fixation
    const targetOnset = log.onsets.target
    return {
        kind: "trial",
        condition: item.condition,
        direction: item.direction,
        maskIndex: item.maskIndex,
        stage,
        isPractice: stage === "practice",
        trialIndex: index,
        block: stage === "main" ? (index < MSK_STRUCTURE.TRIALS_PER_BLOCK ? 1 : 2) : 0,
        response,
        correct: technical === null && response !== null ? response === item.direction : null,
        rtMs: response !== null && rtMs !== null ? Math.round(rtMs) : null,
        omission: technical === null && response === null,
        technical,
        earlyPresses: Math.max(0, Math.round(input.earlyPresses)),
        inputMethod: response !== null && end.kind === "answer" ? end.method : null,
        frameMs: rounded(frameMs, 3),
        targetFrames: frames ? frames.target : null,
        isiFrames: frames && isMasked(item.condition) ? frames.isi : null,
        maskFrames: frames && isMasked(item.condition) ? frames.mask : null,
        blankFrames: frames ? frames.blank : null,
        answerFrames: frames ? frames.toAnswer : null,
        targetPlannedMs: check ? rounded(check.targetPlannedMs, 1) : null,
        targetMs: check ? rounded(check.targetMs, 1) : null,
        isiPlannedMs: rounded(isiPlanned, 1),
        isiMs: check ? rounded(check.maskOnsetMs, 1) : null,
        soaPlannedMs: check && isiPlanned !== null ? rounded(check.targetPlannedMs + isiPlanned, 1) : null,
        soaMs: check ? rounded(check.soaMs, 1) : null,
        maskPlannedMs: check ? rounded(check.maskPlannedMs, 1) : null,
        maskMs: check ? rounded(check.maskMs, 1) : null,
        answerOnsetPlannedMs: check ? rounded(check.answerOnsetPlannedMs, 1) : null,
        answerOnsetMs: check ? rounded(check.answerOnsetMs, 1) : null,
        longestIntervalMs: check ? rounded(check.longestIntervalMs, 1) : null,
        intervals: check ? check.intervals.map((value) => Number(value.toFixed(2))) : [],
        fixationMs: typeof fixationOnset === "number" && typeof targetOnset === "number" ? Number((targetOnset - fixationOnset).toFixed(1)) : null,
        timestampIso: input.timestampIso
    }
}

export type MskOutcome = "valid" | "omission" | "technical"

export function outcomeOf(trial: Pick<MskTrial, "technical" | "response">): MskOutcome {
    if (trial.technical !== null) return "technical"
    return trial.response === null ? "omission" : "valid"
}

// --- compact codes ------------------------------------------------------------------
//
// The class CSV rebuilds every main trial: trialPlan "A071|U140|…" (the
// condition U unmasked, A ISI 0, B ISI 50, C ISI 150; the mask 00-15, for an
// unmasked trial its planning index; the direction as its answer digit 1 up,
// 2 right, 3 down, 4 left), responses (one entry per trial, separated by
// "|": the chosen digit 1-4, x without a choice), validity (one character
// per trial: v valid, o no choice within 2 s, h hidden page, g window size,
// stage or orientation changed, z zoom or pinch zoom changed, f a frame
// interval over 1.5 median frames in the critical window, d the T's
// duration, m the mask's onset or duration, a the answer's onset more than
// one median frame off)
// and responseTimes (ms from the answer's onset, x without a valid choice,
// separated by "|"). No cell starts with "-", which a spreadsheet would read
// as a formula, and no cell of a complete run is a plain digit string or a
// row of three-digit groups with commas, which a spreadsheet would turn into
// one rounded number (a run without a single "x" would lose its answers).

const CONDITION_CODES: Record<MskCondition, string> = { unmasked: "U", isi0: "A", isi50: "B", isi150: "C" }
const TECHNICAL_CODES: Record<MskTechnical, string> = {
    hidden: "h",
    width: "g",
    stage: "g",
    orientation: "g",
    zoom: "z",
    pinch: "z",
    frameStall: "f",
    targetDuration: "d",
    maskOnset: "m",
    maskDuration: "m",
    answerOnset: "a"
}

export function planCodeOf(item: MskItem): string {
    return `${CONDITION_CODES[item.condition]}${String(item.maskIndex).padStart(2, "0")}${digitOf(item.direction)}`
}

export function responseCodeOf(trial: Pick<MskTrial, "response">): string {
    return trial.response === null ? "x" : digitOf(trial.response)
}

export function validityCodeOf(trial: Pick<MskTrial, "technical" | "response">): string {
    if (trial.technical !== null) return TECHNICAL_CODES[trial.technical] ?? "t"
    return trial.response === null ? "o" : "v"
}

export interface DecodedMskTrial {
    condition: MskCondition
    maskIndex: number
    direction: MskDirection
    response: MskDirection | null
    validity: string
    rtMs: number | null
}

// the reverse of the codes (the instructor guide documents them); the masks
// themselves follow from the seed and the generator version
// (buildVisualMaskingPlan(seed).masks[maskIndex])
export function decodeVisualMaskingCodes(summary: Record<string, unknown>): DecodedMskTrial[] {
    const text = (key: string) => (typeof summary[key] === "string" ? (summary[key] as string) : "")
    const plan = text("trialPlan").length > 0 ? text("trialPlan").split("|") : []
    const responses = text("responses").length > 0 ? text("responses").split("|") : []
    const validity = text("validity")
    const times = text("responseTimes").length > 0 ? text("responseTimes").split("|") : []
    const conditions = Object.fromEntries(Object.entries(CONDITION_CODES).map(([condition, code]) => [code, condition as MskCondition]))
    return plan.flatMap((code, index): DecodedMskTrial[] => {
        const match = /^([UABC])(\d{2})([1-4])$/.exec(code)
        if (!match) return []
        const direction = directionOfDigit(match[3])
        if (!direction) return []
        const time = times[index]
        return [{
            condition: conditions[match[1]],
            maskIndex: Number(match[2]),
            direction,
            response: directionOfDigit(responses[index] ?? "x"),
            validity: validity[index] ?? "",
            rtMs: time !== undefined && time !== "x" && Number.isFinite(Number(time)) ? Number(time) : null
        }]
    })
}

// --- summary ------------------------------------------------------------------------

// skipped: skipped before the main part; displayTooSlow: the run ended at
// the display check; endedEarly: skipped during the main part; tooFewValid:
// fewer than 12 valid answers in a condition or 2 in a direction of one
export type MskEffectReason = "skipped" | "displayTooSlow" | "endedEarly" | "tooFewValid"

export const MSK_ACCURACY_KEYS = ["accUnmaskedPct", "accIsi0Pct", "accIsi50Pct", "accIsi150Pct"] as const

export interface MskSummary {
    // correct identifications, percent: the unweighted mean of the
    // condition's four direction rates (null without a valid answer in a direction)
    accUnmaskedPct: number | null
    accIsi0Pct: number | null
    accIsi50Pct: number | null
    accIsi150Pct: number | null
    // the headline: unmasked minus ISI 0 in percentage points, only with at
    // least 12 valid answers per condition and 2 per direction in each
    maskingEffectPp: number | null
    effectReason: MskEffectReason | null
    // per condition (unmasked|isi0|isi50|isi150): valid answers, omissions,
    // technically invalid trials, and the omissions' share of the intact
    // trials (valid + omissions)
    validByCondition: string
    omissionsByCondition: string
    technicalByCondition: string
    omissionPctByCondition: string
    // per condition x direction (condition by condition, up|right|down|left
    // within each): valid answers and correct ones
    validByCell: string
    correctByCell: string
    mainTrials: number
    validCount: number
    omissionCount: number
    technicalCount: number
    invalidHidden: number
    invalidGeometry: number
    invalidTiming: number
    // digit presses before the answer's onset (main trials; discarded)
    earlyPresses: number
    // correct choices in the 8 practice trials
    practiceCorrect: number
    // per segment (practice|block1|block2, the measurement that started it):
    // the median frame and the planned frames "target,isi50,isi150,mask,toAnswer"
    frameMs: string
    framePlan: string
    slowDisplayCount: number
    irregularNotices: number
    // medians over the main trials: the measured T, the SOA per masked
    // condition (isi0|isi50|isi150), the mask and the answer's onset after
    // the T's end
    targetMsMedian: number | null
    soaMsMedians: string
    maskMsMedian: number | null
    answerOnsetMsMedian: number | null
    seed: number | null
    generatorVersion: string
    materialVersion: string
    // the compact codes (see above)
    trialPlan: string
    responses: string
    validity: string
    responseTimes: string
    skipped: boolean
    endedEarly: boolean
    // the platform's quality fields, both always 0: the task's own rule
    // decides; an omission never removes a person, so the platform's 50 %
    // timeout gate must never apply
    suspectCount: number
    timeoutRate: number
    devicePixelRatio: number | null
    uiLanguage: string | null
}

function percentOrNull(numerator: number, denominator: number): number | null {
    return denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : null
}

function joinPipe(values: ReadonlyArray<number | null>): string {
    return values.map((value) => (value === null || !Number.isFinite(value) ? "x" : String(value))).join("|")
}

// a pipe string of numbers back into numbers (null for x or garbage)
export function mskParsePipe(value: unknown, length: number): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "" || part === "x") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

export interface MskCellScore {
    condition: MskCondition
    direction: MskDirection
    valid: number
    correct: number
    // correct over valid, percent (unrounded)
    rate: number | null
}

export function scoreCells(main: readonly MskTrial[]): MskCellScore[] {
    return MSK_CONDITIONS.flatMap((condition) => MSK_DIRECTIONS.map((direction) => {
        const valid = main.filter((trial) => trial.condition === condition && trial.direction === direction && outcomeOf(trial) === "valid")
        const correct = valid.filter((trial) => trial.correct === true).length
        return { condition, direction, valid: valid.length, correct, rate: valid.length > 0 ? (correct / valid.length) * 100 : null }
    }))
}

// the evaluability rule of the specification
export function isEvaluable(cells: readonly Pick<MskCellScore, "condition" | "valid">[]): boolean {
    return MSK_CONDITIONS.every((condition) => {
        const ofCondition = cells.filter((cell) => cell.condition === condition)
        const total = ofCondition.reduce((sum, cell) => sum + cell.valid, 0)
        return total >= MSK_THRESHOLDS.MIN_VALID_PER_CONDITION && ofCondition.length === MSK_STRUCTURE.DIRECTIONS && ofCondition.every((cell) => cell.valid >= MSK_THRESHOLDS.MIN_VALID_PER_DIRECTION)
    })
}

// the accuracy of a condition: the unweighted mean of its four direction rates
export function conditionAccuracy(cells: readonly MskCellScore[], condition: MskCondition): number | null {
    const rates = cells.filter((cell) => cell.condition === condition).map((cell) => cell.rate)
    if (rates.length !== MSK_STRUCTURE.DIRECTIONS || rates.some((rate) => rate === null)) return null
    return (rates as number[]).reduce((sum, rate) => sum + rate, 0) / rates.length
}

function finiteMedian(values: Array<number | null>, digits: number): number | null {
    const numbers = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    return roundOrNull(medianOrNull(numbers), digits)
}

export function computeVisualMaskingSummary(records: readonly MskRecord[]): MskSummary {
    const end = records.find(isMskEndRecord) ?? null
    const trials = records.filter((record): record is MskTrial => !isMskEndRecord(record))
    const main = trials.filter((trial) => trial.stage === "main" && !trial.isPractice)
    const practice = trials.filter((trial) => trial.stage === "practice")
    const skipped = end?.skipped === true && main.length === 0
    const endedEarly = end?.skipped === true && main.length > 0
    const cells = scoreCells(main)
    const evaluable = isEvaluable(cells)
    const accuracies = MSK_CONDITIONS.map((condition) => roundOrNull(conditionAccuracy(cells, condition), 1))
    let effectReason: MskEffectReason | null = null
    if (!evaluable) {
        if (end?.slowDisplay === true) effectReason = "displayTooSlow"
        else if (skipped) effectReason = "skipped"
        else if (endedEarly) effectReason = "endedEarly"
        else effectReason = "tooFewValid"
    }
    // from the two rounded accuracies, so the headline (the mean of these
    // differences), the plotted class means and the paired panel agree
    const unmasked = accuracies[0]
    const isi0 = accuracies[1]
    const maskingEffectPp = effectReason === null && unmasked !== null && isi0 !== null ? roundOrNull(unmasked - isi0, 1) : null
    const byCondition = (outcome: MskOutcome) => MSK_CONDITIONS.map((condition) => main.filter((trial) => trial.condition === condition && outcomeOf(trial) === outcome).length)
    const valid = byCondition("valid")
    const omissions = byCondition("omission")
    const technical = byCondition("technical")
    const technicalOf = (causes: readonly MskTechnical[]) => main.filter((trial) => trial.technical !== null && causes.includes(trial.technical)).length
    // the last accepted measurement of each segment
    const measurement = (segment: MskSegment) => {
        const accepted = (end?.measurements ?? []).filter((entry) => entry.segment === segment && !entry.refused)
        return accepted.length > 0 ? accepted[accepted.length - 1] : null
    }
    const validTrials = main.filter((trial) => outcomeOf(trial) === "valid")
    return {
        accUnmaskedPct: accuracies[0],
        accIsi0Pct: accuracies[1],
        accIsi50Pct: accuracies[2],
        accIsi150Pct: accuracies[3],
        maskingEffectPp,
        effectReason,
        validByCondition: valid.join("|"),
        omissionsByCondition: omissions.join("|"),
        technicalByCondition: technical.join("|"),
        omissionPctByCondition: joinPipe(MSK_CONDITIONS.map((_, index) => percentOrNull(omissions[index], valid[index] + omissions[index]))),
        validByCell: cells.map((cell) => cell.valid).join("|"),
        correctByCell: cells.map((cell) => cell.correct).join("|"),
        mainTrials: main.length,
        validCount: validTrials.length,
        omissionCount: main.filter((trial) => outcomeOf(trial) === "omission").length,
        technicalCount: main.filter((trial) => outcomeOf(trial) === "technical").length,
        invalidHidden: technicalOf(["hidden"]),
        invalidGeometry: technicalOf(["width", "stage", "orientation", "zoom", "pinch"]),
        invalidTiming: technicalOf(["frameStall", "targetDuration", "maskOnset", "maskDuration", "answerOnset"]),
        earlyPresses: main.reduce((sum, trial) => sum + trial.earlyPresses, 0),
        practiceCorrect: practice.filter((trial) => trial.correct === true).length,
        frameMs: joinPipe(MSK_SEGMENTS.map((segment) => roundOrNull(measurement(segment)?.frameMs ?? null, 2))),
        framePlan: MSK_SEGMENTS.map((segment) => framePlanCode(measurement(segment)?.plan ?? null)).join("|"),
        slowDisplayCount: (end?.measurements ?? []).filter((entry) => entry.refused).length,
        irregularNotices: (end?.measurements ?? []).filter((entry) => entry.irregular).length,
        targetMsMedian: finiteMedian(main.map((trial) => trial.targetMs), 1),
        soaMsMedians: joinPipe(MSK_MASKED_CONDITIONS.map((condition) => finiteMedian(main.filter((trial) => trial.condition === condition).map((trial) => trial.soaMs), 1))),
        maskMsMedian: finiteMedian(main.map((trial) => trial.maskMs), 1),
        answerOnsetMsMedian: finiteMedian(main.map((trial) => trial.answerOnsetMs), 1),
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? MSK_GENERATOR_VERSION,
        materialVersion: end?.materialVersion ?? MSK_MATERIAL_VERSION,
        trialPlan: main.map(planCodeOf).join("|"),
        responses: main.map(responseCodeOf).join("|"),
        validity: main.map(validityCodeOf).join(""),
        responseTimes: main.map((trial) => (outcomeOf(trial) === "valid" && typeof trial.rtMs === "number" ? String(Math.min(MSK_TIMING.RESPONSE_LIMIT_MS, Math.max(0, Math.round(trial.rtMs)))) : "x")).join("|"),
        skipped,
        endedEarly,
        suspectCount: 0,
        timeoutRate: 0,
        devicePixelRatio: end?.devicePixelRatio ?? null,
        uiLanguage: end?.uiLanguage ?? null
    }
}

// the personal paragraph's "The task was ended early.": not after the
// display check's sentence, which already says the task ended early
export function showsEndedEarlyLine(summary: Pick<MskSummary, "endedEarly" | "effectReason">): boolean {
    return summary.endedEarly === true && summary.effectReason !== "displayTooSlow"
}

// the four accuracies of a summary (null where missing), in the order of MSK_CONDITIONS
export function accuraciesOf(summary: Record<string, unknown>): Array<number | null> {
    return MSK_ACCURACY_KEYS.map((key) => {
        const value = summary[key]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    })
}

// the main trials a run showed per condition (the denominators after an
// early end): from the plan's codes, else the three pipes
export function mskTrialsByCondition(summary: Record<string, unknown>): Array<number | null> {
    const plan = typeof summary.trialPlan === "string" && summary.trialPlan.length > 0 ? summary.trialPlan.split("|") : []
    if (plan.length > 0) return MSK_CONDITIONS.map((condition) => plan.filter((code) => code.startsWith(CONDITION_CODES[condition])).length)
    const valid = mskParsePipe(summary.validByCondition, 4)
    const omissions = mskParsePipe(summary.omissionsByCondition, 4)
    const technical = mskParsePipe(summary.technicalByCondition, 4)
    return MSK_CONDITIONS.map((_, index) => (valid[index] !== null && omissions[index] !== null && technical[index] !== null ? (valid[index] as number) + (omissions[index] as number) + (technical[index] as number) : null))
}

// --- the class view -------------------------------------------------------------------

// a complete comparison: the headline and both of its accuracies
export function hasMaskingEffect(summary: Record<string, unknown>): boolean {
    const finite = (key: string) => typeof summary[key] === "number" && Number.isFinite(summary[key] as number)
    return finite("maskingEffectPp") && finite("accUnmaskedPct") && finite("accIsi0Pct")
}

// a person's omission share of the intact trials of one condition (null
// without an intact trial there)
export function omissionPctOf(summary: Record<string, unknown>, condition: MskCondition): number | null {
    const index = MSK_CONDITIONS.indexOf(condition)
    const valid = mskParsePipe(summary.validByCondition, 4)[index]
    const omissions = mskParsePipe(summary.omissionsByCondition, 4)[index]
    if (valid === null || omissions === null || valid + omissions <= 0) return null
    return Number(((omissions / (valid + omissions)) * 100).toFixed(1))
}

// "No clear loss of recognition in this round": from 2 complete persons,
// when the lower bound of the 95 % t-interval of the mean personal
// difference (unmasked minus ISI 0) is at most 0 points; never for a single
// observation. A description of this round, not a test.
export function weakMaskingLine(values: readonly number[], tQuantile: (df: number) => number): boolean {
    const finite = values.filter((value) => Number.isFinite(value))
    if (finite.length < 2) return false
    const mean = finite.reduce((sum, value) => sum + value, 0) / finite.length
    const variance = finite.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (finite.length - 1)
    const lower = mean - tQuantile(finite.length - 1) * Math.sqrt(variance / finite.length)
    return lower <= 0
}

// --- rehearsal ----------------------------------------------------------------------

export interface SimulatedMaskingProfile {
    // the chance of a correct choice per condition (in the order of MSK_CONDITIONS)
    pCorrect: [number, number, number, number]
    omissionRate: number
    technicalRate: number
}

export function drawSimulatedMaskingProfile(random: () => number): SimulatedMaskingProfile {
    const gauss = () => (random() + random() + random() + random() - 2) * 0.8
    const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
    const unmasked = clamp(0.9 + 0.06 * gauss(), 0.6, 0.99)
    // a loss of about 30 points at ISI 0 on average, small or reversed for some
    const isi0 = clamp(unmasked - (0.3 + 0.15 * gauss()), 0.2, 0.99)
    // partial recovery with the longer intervals, not always monotone
    const isi50 = clamp(isi0 + (unmasked - isi0) * (0.35 + 0.25 * gauss()), 0.2, 0.99)
    const isi150 = clamp(isi50 + (unmasked - isi50) * (0.5 + 0.3 * gauss()), 0.2, 0.99)
    // one simulated person in eight answers late often
    const late = random() < 0.125
    return {
        pCorrect: [unmasked, isi0, isi50, isi150],
        omissionRate: late ? 0.08 + random() * 0.1 : random() * 0.04,
        technicalRate: random() * 0.03
    }
}

// a complete simulated run: the plan of a fresh seed, every trial answered
// by the profile, recorded as the runner would
export function simulateVisualMaskingRecords(random: () => number, profile: SimulatedMaskingProfile, frameMs = 1000 / 60, extras: Partial<Pick<MskEndRecord, "devicePixelRatio" | "uiLanguage">> = {}): MskRecord[] {
    const seed = 1 + Math.min(2147483646, Math.floor(random() * 2147483646))
    const plan = buildVisualMaskingPlan(seed)
    const framePlan = framePlanFor(frameMs)
    const records: MskRecord[] = []
    const simulate = (item: MskItem, stage: MskStage, index: number): MskTrial => {
        const frames = trialFramesFor(item.condition, framePlan)
        const technical = random() < profile.technicalRate
        const omission = !technical && random() < profile.omissionRate
        const p = profile.pCorrect[MSK_CONDITIONS.indexOf(item.condition)]
        let response: MskDirection = item.direction
        if (random() >= p) {
            const others = MSK_DIRECTIONS.filter((direction) => direction !== item.direction)
            response = others[Math.min(others.length - 1, Math.floor(random() * others.length))]
        }
        const fixation = 1000
        const target = fixation + 30 * frameMs
        const targetEnd = target + frames.target * frameMs
        const onsets: MskFrameLog["onsets"] = { fixation, target }
        const intervals: MskFrameLog["intervals"] = { target: Array.from({ length: frames.target }, () => frameMs) }
        let at = targetEnd
        if (frames.isi > 0) {
            onsets.isi = at
            intervals.isi = Array.from({ length: frames.isi }, () => frameMs)
            at += frames.isi * frameMs
        }
        if (frames.mask > 0) {
            onsets.mask = at
            intervals.mask = Array.from({ length: frames.mask }, () => frameMs)
            at += frames.mask * frameMs
        }
        if (frames.blank > 0) {
            onsets.blank = at
            intervals.blank = Array.from({ length: frames.blank }, () => frameMs)
            at += frames.blank * frameMs
        }
        onsets.response = at
        const rt = 450 + Math.round(random() * 900)
        return buildVisualMaskingTrialRecord({
            item,
            stage,
            index,
            end: technical ? { kind: "technical", reason: "frameStall" } : omission ? { kind: "timeout" } : { kind: "answer", response, atMs: at + rt, method: random() < 0.5 ? "key" : "touch" },
            responseOnsetMs: at,
            frameMs,
            frames,
            log: { onsets, intervals },
            earlyPresses: 0,
            timestampIso: "2026-10-20T00:00:00.000Z"
        })
    }
    plan.practice.forEach((item, index) => records.push(simulate(item, "practice", index)))
    plan.main.forEach((item, index) => records.push(simulate(item, "main", index)))
    const measurement = (segment: MskSegment): MskMeasurement => ({ segment, frameMs, refreshHz: Number((1000 / frameMs).toFixed(1)), plan: framePlan, longIntervals: 0, refused: false, irregular: false })
    records.push({
        kind: "end",
        skipped: false,
        slowDisplay: false,
        seed,
        generatorVersion: plan.generatorVersion,
        materialVersion: plan.materialVersion,
        uiLanguage: extras.uiLanguage ?? "en",
        devicePixelRatio: extras.devicePixelRatio ?? null,
        measurements: MSK_SEGMENTS.map(measurement)
    })
    return records
}

// "Simulate class": every synthetic student is a fresh simulated run (its
// own chance of a correct choice per condition: about 90 % unmasked, a loss
// of about 30 points at ISI 0 with partial recovery at 50 and 150 ms, small
// or reversed for some; a few omissions and technical failures; one in
// eight answers late often), scored by the task's own summary, so the
// accuracies, the counts, the codes and the headline always agree. The
// seed's frame measurements, pixel ratio and language are kept; a skipped
// seed stays skipped.
export function reconcileSimulatedVisualMaskingSummary(
    _variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const frameMs = mskParsePipe(seed.frameMs, MSK_SEGMENTS.length).find((value): value is number => typeof value === "number" && value > 0) ?? 1000 / 60
    const records = simulateVisualMaskingRecords(random, drawSimulatedMaskingProfile(random), frameMs, {
        devicePixelRatio: typeof seed.devicePixelRatio === "number" ? seed.devicePixelRatio : null,
        uiLanguage: typeof seed.uiLanguage === "string" ? seed.uiLanguage : "en"
    })
    const summary = computeVisualMaskingSummary(records) as unknown as Record<string, unknown>
    for (const key of ["frameMs", "framePlan"]) {
        if (typeof seed[key] === "string") summary[key] = seed[key]
    }
    return summary
}
