// Gabor patches: contrast and detectability (gabor_contrast, v0.16.5): the
// pure part shared by the runner (gabor_contrast.tsx), the presenter, the
// rehearsal reconciler and the unit tests.
//
// A lecture adaptation after Sasaki and Yamada (2019): a Gabor patch at one
// of six nominal image contrasts (1 to 32 %) is shown for a nominal 100 ms
// (a whole number of frames), the stripes tilted 45 degrees to the left
// ("\": top left to bottom right) or to the right ("/": bottom left to top
// right), and the student says which. Within each person 6 levels x 2
// directions, 60 main trials in two blocks of 30, 8 practice trials at 32 %.
// Per level the share of correct answers among the valid answers (a timely
// answer on a technically valid trial); timeouts and technical failures are
// counted beside it and never scored as correct or wrong. A person enters
// the class curve with at least 8 valid answers at every level. No
// threshold is fitted or interpolated: the class view names a rough 75 %
// range only where exactly one pair of neighbouring levels brackets 75 %.
// Numbers: taskMetadata.ts (GABOR_*).

import { checkFramedPresentation, FRAME_STALL_FACTOR } from "./frameTiming"
import { GABOR_GENERATOR_VERSION, GABOR_GEOMETRY, GABOR_STRUCTURE, GABOR_THRESHOLDS, GABOR_TIMING } from "./taskMetadata"
import { medianOrNull, roundOrNull } from "./taskMath"
import { arrangeSequence, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"

// "left": the stripes run from top left to bottom right ("\", tilted left);
// "right": from bottom left to top right ("/", tilted right)
export type GaborDirection = "left" | "right"
export const GABOR_DIRECTIONS: readonly GaborDirection[] = ["left", "right"]
export const GABOR_LEVEL_COUNT = GABOR_STRUCTURE.LEVELS.length

// --- the image ----------------------------------------------------------------
//
// One canvas holds the whole 320 x 320 CSS px field: background, fixation
// dot and pattern in the same colour pipeline, so the background equals the
// pattern's mean grey (128). The backing store has round(320 x dpr) device
// pixels; each device pixel's centre is taken back to CSS pixels of the
// field, so a high pixel density gets a finer image, never an enlarged
// coarse one. The nominal channel value is 0.5 x [1 + C g cos(2 pi u / 16 +
// phi)] with the 8-bit mean 128: v = round(128 + 128 C g cos(...)); g is a
// circular Gaussian (SD 32 CSS px), and outside a radius of 96 CSS px only
// the background stands. u runs across the stripes: (x + y) / sqrt 2 for
// "/" (constant along the stripes' direction (1, -1) on the screen, whose y
// grows downwards), (x - y) / sqrt 2 for "\".

export function backingStoreSize(dpr: number): number {
    const ratio = Number.isFinite(dpr) && dpr > 0 ? dpr : 1
    return Math.max(1, Math.round(GABOR_GEOMETRY.STAGE_PX * ratio))
}

interface FieldGeometry {
    size: number
    // device pixels per CSS pixel of the field (size / 320)
    scale: number
    // the square of device pixels that can differ from the background
    start: number
    end: number
    envelope: Float32Array
    // u for "/" and for "\" per pixel of that square
    uRight: Float32Array
    uLeft: Float32Array
}

const geometryCache = new Map<number, FieldGeometry>()

function fieldGeometry(size: number): FieldGeometry {
    const cached = geometryCache.get(size)
    if (cached) return cached
    const scale = size / GABOR_GEOMETRY.STAGE_PX
    const half = GABOR_GEOMETRY.STAGE_PX / 2
    const radius = GABOR_GEOMETRY.RADIUS_PX
    const start = Math.max(0, Math.floor((half - radius) * scale) - 1)
    const end = Math.min(size, Math.ceil((half + radius) * scale) + 1)
    const span = end - start
    const envelope = new Float32Array(span * span)
    const uRight = new Float32Array(span * span)
    const uLeft = new Float32Array(span * span)
    const twoSigmaSquared = 2 * GABOR_GEOMETRY.SIGMA_PX * GABOR_GEOMETRY.SIGMA_PX
    for (let row = 0; row < span; row++) {
        const y = (start + row + 0.5) / scale - half
        for (let column = 0; column < span; column++) {
            const x = (start + column + 0.5) / scale - half
            const index = row * span + column
            const squared = x * x + y * y
            envelope[index] = squared <= radius * radius ? Math.exp(-squared / twoSigmaSquared) : 0
            uRight[index] = (x + y) / Math.SQRT2
            uLeft[index] = (x - y) / Math.SQRT2
        }
    }
    const geometry = { size, scale, start, end, envelope, uRight, uLeft }
    geometryCache.set(size, geometry)
    return geometry
}

export interface GaborImage {
    // width and height in device pixels
    size: number
    // RGBA, row by row
    data: Uint8ClampedArray
    // the darkest and lightest grey inside the field
    min: number
    max: number
}

// the background grey (opaque) in every pixel of an RGBA buffer of the
// given size: a fresh buffer, or target when it has the right length
export function fillBackground(size: number, target?: Uint8ClampedArray): Uint8ClampedArray {
    const data = target && target.length === size * size * 4 ? target : new Uint8ClampedArray(size * size * 4)
    for (let index = 0; index < data.length; index += 4) {
        data[index] = GABOR_GEOMETRY.MEAN_8BIT
        data[index + 1] = GABOR_GEOMETRY.MEAN_8BIT
        data[index + 2] = GABOR_GEOMETRY.MEAN_8BIT
        data[index + 3] = 255
    }
    return data
}

// the grey field alone (blank interval, inter-trial interval)
export function renderBlank(dpr: number): GaborImage {
    const size = backingStoreSize(dpr)
    return { size, data: fillBackground(size), min: GABOR_GEOMETRY.MEAN_8BIT, max: GABOR_GEOMETRY.MEAN_8BIT }
}

// the grey field with the small dark fixation dot in the middle
export function renderFixation(dpr: number): GaborImage {
    const size = backingStoreSize(dpr)
    const data = fillBackground(size)
    const scale = size / GABOR_GEOMETRY.STAGE_PX
    const half = GABOR_GEOMETRY.STAGE_PX / 2
    const radius = GABOR_GEOMETRY.FIXATION_RADIUS_PX
    const from = Math.max(0, Math.floor((half - radius - 1) * scale))
    const to = Math.min(size, Math.ceil((half + radius + 1) * scale))
    for (let row = from; row < to; row++) {
        const y = (row + 0.5) / scale - half
        for (let column = from; column < to; column++) {
            const x = (column + 0.5) / scale - half
            if (x * x + y * y > radius * radius) continue
            const index = (row * size + column) * 4
            data[index] = GABOR_GEOMETRY.FIXATION_8BIT
            data[index + 1] = GABOR_GEOMETRY.FIXATION_8BIT
            data[index + 2] = GABOR_GEOMETRY.FIXATION_8BIT
        }
    }
    return { size, data, min: GABOR_GEOMETRY.FIXATION_8BIT, max: GABOR_GEOMETRY.MEAN_8BIT }
}

export interface GaborRenderInput {
    contrast: number
    direction: GaborDirection
    // radians, 0 to 2 pi
    phase: number
    dpr: number
}

// The pattern of one trial on the grey field (the fixation dot is gone).
// target: a buffer of the right length to draw into (the runner reuses one).
export function renderGabor(input: GaborRenderInput, target?: Uint8ClampedArray): GaborImage {
    const size = backingStoreSize(input.dpr)
    const geometry = fieldGeometry(size)
    const data = target && target.length === size * size * 4 ? target : fillBackground(size)
    const contrast = Number.isFinite(input.contrast) ? Math.min(1, Math.max(0, input.contrast)) : 0
    const phase = Number.isFinite(input.phase) ? input.phase : 0
    const amplitude = GABOR_GEOMETRY.MEAN_8BIT * contrast
    const frequency = (2 * Math.PI) / GABOR_GEOMETRY.PERIOD_PX
    const u = input.direction === "right" ? geometry.uRight : geometry.uLeft
    const span = geometry.end - geometry.start
    let min = 255
    let max = 0
    for (let row = 0; row < span; row++) {
        const base = ((geometry.start + row) * size + geometry.start) * 4
        for (let column = 0; column < span; column++) {
            const index = row * span + column
            const g = geometry.envelope[index]
            const value = g === 0
                ? GABOR_GEOMETRY.MEAN_8BIT
                : Math.round(GABOR_GEOMETRY.MEAN_8BIT + amplitude * g * Math.cos(frequency * u[index] + phase))
            const at = base + column * 4
            data[at] = value
            data[at + 1] = value
            data[at + 2] = value
            data[at + 3] = 255
            if (g > 0) {
                if (value < min) min = value
                if (value > max) max = value
            }
        }
    }
    return { size, data, min, max }
}

// the Michelson contrast of the 8-bit image as drawn (max - min) / (max + min),
// in percent with two decimals: at 1 % nominal the rounding leaves 127 to 129
export function realisedContrastPercent(image: Pick<GaborImage, "min" | "max">): number {
    const total = image.max + image.min
    return total > 0 ? Number((((image.max - image.min) / total) * 100).toFixed(2)) : 0
}

// The CSS offset that puts an edge at a CSS position on a whole device pixel
// (a canvas between device pixels is resampled and blurs): the fraction of
// a device pixel to move back, in CSS pixels (0 to just under 1 / dpr)
export function devicePixelShift(positionCss: number, dpr: number): number {
    if (!Number.isFinite(positionCss) || !Number.isFinite(dpr) || dpr <= 0) return 0
    const device = positionCss * dpr
    const fraction = device - Math.floor(device + 1e-6)
    return fraction > 1e-6 ? fraction / dpr : 0
}

// --- the sequence -------------------------------------------------------------

export interface GaborItem {
    // 0 to 5 (1 % to 32 %)
    level: number
    contrast: number
    direction: GaborDirection
    // radians, uniform on [0, 2 pi)
    phase: number
}

// The run's sequence from one seed, drawn by the generator of
// GABOR_GENERATOR_VERSION: the three levels with 3 left / 2 right in block 1
// (the others 2 / 3; block 2 the other way round), the order of block 1,
// that of block 2 (the constraints continue across the boundary), the
// practice order, the practice phases, the main phases.
export interface GaborPlan {
    seed: number
    generatorVersion: string
    practice: GaborItem[]
    main: GaborItem[]
    // the levels that start with three left-tilted trials in block 1
    leftFirstLevels: number[]
}

type Unphased = Omit<GaborItem, "phase">

// a strictly rising or falling run of more than MAX_MONOTONE_RUN levels
// would end with the candidate
export function endsMonotoneRun(placed: readonly Pick<GaborItem, "level">[], candidate: Pick<GaborItem, "level">): boolean {
    const window = GABOR_STRUCTURE.MAX_MONOTONE_RUN
    if (placed.length < window) return false
    const run = [...placed.slice(placed.length - window).map((item) => item.level), candidate.level]
    let rising = true
    let falling = true
    for (let index = 1; index < run.length; index++) {
        if (!(run[index] > run[index - 1])) rising = false
        if (!(run[index] < run[index - 1])) falling = false
    }
    return rising || falling
}

export const GABOR_SEQUENCE_CONSTRAINTS: SequenceConstraints<Pick<GaborItem, "level" | "direction">> = {
    runs: [{ value: (item) => item.direction, maxRun: GABOR_STRUCTURE.MAX_DIRECTION_RUN }],
    noRepeat: [(item) => item.level],
    accept: (placed, candidate) => !endsMonotoneRun(placed, candidate)
}

const PRACTICE_CONSTRAINTS: SequenceConstraints<Pick<GaborItem, "direction">> = {
    runs: [{ value: (item) => item.direction, maxRun: GABOR_STRUCTURE.MAX_DIRECTION_RUN }]
}

function blockItems(leftFirst: ReadonlySet<number>, block: 1 | 2): Unphased[] {
    const items: Unphased[] = []
    GABOR_STRUCTURE.LEVELS.forEach((contrast, level) => {
        const leftInBlock1 = leftFirst.has(level) ? 3 : 2
        const left = block === 1 ? leftInBlock1 : GABOR_STRUCTURE.PER_LEVEL_PER_BLOCK - leftInBlock1
        for (let index = 0; index < GABOR_STRUCTURE.PER_LEVEL_PER_BLOCK; index++) {
            items.push({ level, contrast, direction: index < left ? "left" : "right" })
        }
    })
    return items
}

function randomPhase(random: () => number): number {
    return Math.min(2 * Math.PI - 1e-9, random() * 2 * Math.PI)
}

export function buildGaborPlan(seed: number): GaborPlan {
    const random = seededRandom(seed)
    const levels = Array.from({ length: GABOR_LEVEL_COUNT }, (_, index) => index)
    for (let index = levels.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[levels[index], levels[swap]] = [levels[swap], levels[index]]
    }
    const leftFirst = new Set(levels.slice(0, 3))
    let block1: Unphased[] = []
    let block2: Unphased[] = []
    // forward draws practically always succeed; a whole new pair of blocks
    // is drawn in the rare case that one breaks a rule at the boundary
    for (let attempt = 0; attempt < 50; attempt++) {
        block1 = arrangeSequence(blockItems(leftFirst, 1), GABOR_SEQUENCE_CONSTRAINTS, random)
        block2 = arrangeSequence(blockItems(leftFirst, 2), GABOR_SEQUENCE_CONSTRAINTS, random, { prefix: block1 })
        if (satisfiesConstraints([...block1, ...block2], GABOR_SEQUENCE_CONSTRAINTS)) break
    }
    const practiceItems: Unphased[] = Array.from({ length: GABOR_STRUCTURE.PRACTICE_TRIALS }, (_, index) => ({
        level: GABOR_LEVEL_COUNT - 1,
        contrast: GABOR_STRUCTURE.PRACTICE_CONTRAST,
        direction: index < GABOR_STRUCTURE.PRACTICE_TRIALS / 2 ? "left" : "right"
    }))
    const practiceOrder = arrangeSequence(practiceItems, PRACTICE_CONSTRAINTS, random)
    const practice = practiceOrder.map((item) => ({ ...item, phase: randomPhase(random) }))
    const main = [...block1, ...block2].map((item) => ({ ...item, phase: randomPhase(random) }))
    return { seed, generatorVersion: GABOR_GENERATOR_VERSION, practice, main, leftFirstLevels: [...leftFirst].sort((a, b) => a - b) }
}

// --- records ------------------------------------------------------------------

export type GaborStage = "practice" | "main"
// why a trial is technically invalid: the page hidden (from the pattern to
// the end of the blank, or while the answer was due), the stimulus area,
// the window width, the zoom, the pinch zoom or the orientation changed
// between the pattern and the end of the blank, or the pattern's frames
// broke the rule (an interval over 1.5 median frames, or more than one
// median frame off the plan)
export type GaborTechnical = "hidden" | "width" | "zoom" | "pinch" | "orientation" | "stage" | "frameStall" | "durationDeviation"
export type GaborInputMethod = "key" | "mouse" | "touch" | "pen"
export type GaborSequenceStep = "fixation" | "pattern" | "blank" | "response"

export interface GaborTrial extends GaborItem {
    kind: "trial"
    stage: GaborStage
    isPractice: boolean
    // 0-based within its stage (the main trials 0 to 59)
    trialIndex: number
    // 1 or 2 for the main trials, 0 for the practice
    block: number
    response: GaborDirection | null
    correct: boolean | null
    // from the answer phase's frame-stamped onset (quality control only)
    rtMs: number | null
    // no answer within the 1.8 s on a technically valid trial; a trial
    // without an answer whose pattern frames broke the rule is technical
    // only (timeout false), like every technically invalid trial
    timeout: boolean
    technical: GaborTechnical | null
    // presses of F or J before the answer phase (discarded)
    earlyPresses: number
    inputMethod: GaborInputMethod | null
    // the presentation: the segment's median frame, the planned frames and
    // duration, the measured duration (blank's frame minus pattern's frame),
    // the longest interval and every interval of the pattern, the measured
    // fixation and blank
    frameMs: number | null
    frames: number
    plannedMs: number | null
    measuredMs: number | null
    longestIntervalMs: number | null
    intervals: number[]
    fixationMs: number | null
    blankMs: number | null
    // the 8-bit Michelson contrast as drawn, percent
    realisedContrast: number | null
    timestampIso: string
}

export interface GaborEndRecord {
    kind: "end"
    // the student chose "Skip task" (before or during the run)
    skipped: boolean
    seed: number
    generatorVersion: string
    uiLanguage: string
    devicePixelRatio: number | null
    canvasPx: number | null
    // the three frame measurements (before the practice, block 1, block 2):
    // median frame, planned frames for 100 ms, intervals over 1.5 medians
    measurements: Array<{ segment: "practice" | "block1" | "block2"; frameMs: number | null; frames: number; longIntervals: number }>
}

export type GaborRecord = GaborTrial | GaborEndRecord

export function isGaborEndRecord(record: GaborRecord): record is GaborEndRecord {
    return (record as GaborEndRecord).kind === "end"
}

export type GaborOutcome = "valid" | "timeout" | "technical"

export function outcomeOf(trial: Pick<GaborTrial, "technical" | "response">): GaborOutcome {
    if (trial.technical !== null) return "technical"
    return trial.response === null ? "timeout" : "valid"
}

// how a trial ended: an answer, the time limit, or an interruption
export type GaborTrialEnd =
    | { kind: "answer"; response: GaborDirection; atMs: number; method: GaborInputMethod }
    | { kind: "timeout" }
    | { kind: "technical"; reason: GaborTechnical }

export interface GaborTrialRecordInput {
    item: GaborItem
    stage: GaborStage
    index: number
    end: GaborTrialEnd
    // the answer phase's frame-stamped onset (performance.now() clock)
    responseOnsetMs: number | null
    frameMs: number | null
    frames: number
    log: { onsets: Partial<Record<GaborSequenceStep, number>>; intervals: Partial<Record<GaborSequenceStep, number[]>> }
    earlyPresses: number
    realisedContrast: number | null
    timestampIso: string
}

// One presentation as a trial record (kept pure so the rules are tested):
// an interruption makes the trial technical and leaves it without an
// answer; the pattern's frames are judged once the blank has begun (a
// stalled frame or a duration off by more than a frame makes the trial
// technical, the answer stays in the record but is not scored); an answer
// later than the 1.8 s (a late timer) is a timeout. timeout marks only a
// technically valid trial without an answer; the runner shows "No answer
// recorded." whenever the student gave none, whatever the frame check says.
export function buildGaborTrialRecord(input: GaborTrialRecordInput): GaborTrial {
    const { item, stage, index, end, log, frameMs, frames } = input
    const patternCheck = frameMs !== null && typeof log.onsets.pattern === "number" && typeof log.onsets.blank === "number"
        ? checkFramedPresentation({ frames, frameMs, onsetMs: log.onsets.pattern, offsetMs: log.onsets.blank, intervals: log.intervals.pattern ?? [] })
        : null
    const interruption = end.kind === "technical" ? end.reason : null
    const onset = input.responseOnsetMs
    let response: GaborDirection | null = end.kind === "answer" ? end.response : null
    let rtMs = end.kind === "answer" && onset !== null ? end.atMs - onset : null
    if (rtMs !== null && (rtMs > GABOR_TIMING.RESPONSE_LIMIT_MS || rtMs < 0)) {
        response = null
        rtMs = null
    }
    const technical: GaborTechnical | null = interruption ?? patternCheck?.fault ?? null
    const answered = interruption === null ? response : null
    const difference = (from: GaborSequenceStep, to: GaborSequenceStep) => {
        const start = log.onsets[from]
        const stop = log.onsets[to]
        return typeof start === "number" && typeof stop === "number" ? Number((stop - start).toFixed(1)) : null
    }
    return {
        kind: "trial",
        level: item.level,
        contrast: item.contrast,
        direction: item.direction,
        phase: Number(item.phase.toFixed(4)),
        stage,
        isPractice: stage === "practice",
        trialIndex: index,
        block: stage === "main" ? (index < GABOR_STRUCTURE.TRIALS_PER_BLOCK ? 1 : 2) : 0,
        response: answered,
        correct: answered === null ? null : answered === item.direction,
        rtMs: answered !== null && rtMs !== null ? Math.round(rtMs) : null,
        timeout: technical === null && answered === null,
        technical,
        earlyPresses: Math.max(0, Math.round(input.earlyPresses)),
        inputMethod: answered !== null && end.kind === "answer" ? end.method : null,
        frameMs: frameMs === null ? null : Number(frameMs.toFixed(3)),
        frames,
        plannedMs: patternCheck ? Number(patternCheck.plannedMs.toFixed(1)) : null,
        measuredMs: patternCheck && patternCheck.measuredMs !== null ? Number(patternCheck.measuredMs.toFixed(1)) : null,
        longestIntervalMs: patternCheck && patternCheck.longestIntervalMs !== null ? Number(patternCheck.longestIntervalMs.toFixed(1)) : null,
        intervals: (log.intervals.pattern ?? []).map((value) => Number(value.toFixed(2))),
        fixationMs: difference("fixation", "pattern"),
        blankMs: difference("blank", "response"),
        realisedContrast: input.realisedContrast,
        timestampIso: input.timestampIso
    }
}

// the frame intervals of a measurement longer than 1.5 median frames
export function countLongIntervals(intervals: readonly number[], frameMs: number | null): number {
    if (frameMs === null || !Number.isFinite(frameMs)) return 0
    return intervals.filter((value) => Number.isFinite(value) && value > FRAME_STALL_FACTOR * frameMs).length
}

// --- the compact trial log ------------------------------------------------------
//
// One block of 30 main trials as one string, 13 characters per trial,
// separated by commas (389 characters): the level 1-6 (1 %, 2 %, 4 %, 8 %,
// 16 %, 32 %), the shown direction L ("\") or R ("/"), the phase in whole
// degrees (000-359), the answer L, R or - (none), the time from the answer
// phase's onset in ms (0000-1800, xxxx without an answer), the outcome (v
// valid, o no answer in time, h hidden page, g size or orientation changed,
// z zoom changed, f a stalled frame in the pattern, d the pattern's
// duration off by more than a frame) and the early presses (0-9). Example:
// 3R127L0642v0 is 4 %, tilted right, phase 127 degrees, answered left after
// 642 ms, valid (wrong), no early press.

const TECHNICAL_CODES: Record<GaborTechnical, string> = {
    hidden: "h",
    width: "g",
    stage: "g",
    orientation: "g",
    zoom: "z",
    pinch: "z",
    frameStall: "f",
    durationDeviation: "d"
}

export function outcomeCodeOf(trial: Pick<GaborTrial, "technical" | "response">): string {
    if (trial.technical !== null) return TECHNICAL_CODES[trial.technical] ?? "t"
    return trial.response === null ? "o" : "v"
}

const directionCode = (direction: GaborDirection | null) => (direction === "left" ? "L" : direction === "right" ? "R" : "-")

export function trialCodeOf(trial: GaborTrial): string {
    const degrees = ((Math.round((trial.phase * 180) / Math.PI) % 360) + 360) % 360
    const rt = trial.response !== null && typeof trial.rtMs === "number" ? String(Math.min(9999, Math.max(0, trial.rtMs))).padStart(4, "0") : "xxxx"
    return `${trial.level + 1}${directionCode(trial.direction)}${String(degrees).padStart(3, "0")}${directionCode(trial.response)}${rt}${outcomeCodeOf(trial)}${Math.min(9, trial.earlyPresses)}`
}

export interface DecodedGaborTrial {
    level: number
    direction: GaborDirection
    phaseDegrees: number
    response: GaborDirection | null
    rtMs: number | null
    outcome: string
    earlyPresses: number
}

// the reverse of trialCodeOf (the instructor guide documents the format)
export function decodeTrialLog(log: string): DecodedGaborTrial[] {
    if (typeof log !== "string" || log.length === 0) return []
    return log.split(",").flatMap((code): DecodedGaborTrial[] => {
        const match = /^([1-6])([LR])(\d{3})([LR-])(\d{4}|xxxx)([vohgzfd])(\d)$/.exec(code)
        if (!match) return []
        const side = (value: string): GaborDirection | null => (value === "L" ? "left" : value === "R" ? "right" : null)
        return [{
            level: Number(match[1]) - 1,
            direction: side(match[2]) as GaborDirection,
            phaseDegrees: Number(match[3]),
            response: side(match[4]),
            rtMs: match[5] === "xxxx" ? null : Number(match[5]),
            outcome: match[6],
            earlyPresses: Number(match[7])
        }]
    })
}

// --- summary ------------------------------------------------------------------

// the summary keys of the six level accuracies, in level order
export const GABOR_ACCURACY_KEYS = ["acc1", "acc2", "acc4", "acc8", "acc16", "acc32"] as const

export interface GaborSummary {
    // percent correct among the valid answers per level (null without one)
    acc1: number | null
    acc2: number | null
    acc4: number | null
    acc8: number | null
    acc16: number | null
    acc32: number | null
    // per level, pipe-separated in level order (1 % first): valid answers,
    // correct answers, timeouts, technical failures
    validByLevel: string
    correctByLevel: string
    timeoutsByLevel: string
    technicalByLevel: string
    // at least 8 valid answers at every level: the person enters the class curve
    evaluable: boolean
    // the headline: the mean of the six level accuracies (null unless evaluable)
    accuracy: number | null
    // percent correct among the valid answers with stripes tilted left / right (all levels)
    accLeft: number | null
    accRight: number | null
    // correct answers among the valid answers and timeouts (a timeout as a
    // wrong answer; CSV only, clearly labelled there)
    accInclOmissions: number | null
    // the omission share: main trials without an answer in time per main
    // trial, percent (null without a main trial); the student's result and
    // the class totals per level show it
    omissionPct: number | null
    validTotal: number
    timeoutCount: number
    technicalCount: number
    techHidden: number
    techGeometry: number
    techTiming: number
    earlyPresses: number
    practiceCorrect: number
    // the three frame measurements, pipe-separated (practice|block1|block2):
    // median frame in ms, planned frames for 100 ms, intervals over 1.5 medians
    frameMs: string
    framesPlanned: string
    measureLongIntervals: string
    // the median measured pattern duration of the main trials
    durationMedianMs: number | null
    // the median realised 8-bit contrast per level, percent, pipe-separated
    realisedContrast: string
    // the compact logs of the two blocks (see trialCodeOf)
    trialsBlock1: string
    trialsBlock2: string
    mainTrials: number
    // skipped before the first main trial; endedEarly: skipped later
    skipped: boolean
    endedEarly: boolean
    // the platform's quality fields, both always 0: no anticipation rule
    // here (an answer after the 300 ms of pattern and blank is never
    // premature), and the task's own rule (8 valid answers at every level)
    // decides who enters the curve, so the platform's 50 % timeout gate
    // never leaves a run out (the omission share is omissionPct)
    suspectCount: number
    timeoutRate: number
    seed: number | null
    generatorVersion: string
    devicePixelRatio: number | null
    canvasPx: number | null
    uiLanguage: string | null
}

export interface GaborLevelCounts {
    valid: number
    correct: number
    timeouts: number
    technical: number
}

export function countLevel(trials: readonly GaborTrial[], level: number): GaborLevelCounts {
    const atLevel = trials.filter((trial) => trial.level === level)
    const valid = atLevel.filter((trial) => outcomeOf(trial) === "valid")
    return {
        valid: valid.length,
        correct: valid.filter((trial) => trial.correct === true).length,
        timeouts: atLevel.filter((trial) => outcomeOf(trial) === "timeout").length,
        technical: atLevel.filter((trial) => outcomeOf(trial) === "technical").length
    }
}

function percentOrNull(numerator: number, denominator: number): number | null {
    return denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : null
}

function joinPipe(values: ReadonlyArray<number | null>): string {
    return values.map((value) => (value === null || !Number.isFinite(value) ? "x" : String(value))).join("|")
}

// a pipe string of numbers back into numbers (null for x or garbage)
export function parsePipe(value: unknown, length: number = GABOR_LEVEL_COUNT): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "" || part === "x") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

export function computeGaborSummary(records: readonly GaborRecord[]): GaborSummary {
    const end = records.find(isGaborEndRecord) ?? null
    const trials = records.filter((record): record is GaborTrial => !isGaborEndRecord(record))
    const main = trials.filter((trial) => trial.stage === "main" && !trial.isPractice)
    const practice = trials.filter((trial) => trial.stage === "practice")
    const skipped = end?.skipped === true && main.length === 0
    const endedEarly = end?.skipped === true && main.length > 0
    const counts = GABOR_STRUCTURE.LEVELS.map((_, level) => countLevel(main, level))
    const accuracies = counts.map((count) => percentOrNull(count.correct, count.valid))
    const evaluable = !skipped && counts.every((count) => count.valid >= GABOR_THRESHOLDS.MIN_VALID_PER_LEVEL)
    const accuracy = evaluable ? roundOrNull(accuracies.reduce((sum: number, value) => sum + (value ?? 0), 0) / GABOR_LEVEL_COUNT, 1) : null
    const valid = main.filter((trial) => outcomeOf(trial) === "valid")
    const bySide = (direction: GaborDirection) => {
        const side = valid.filter((trial) => trial.direction === direction)
        return percentOrNull(side.filter((trial) => trial.correct === true).length, side.length)
    }
    const timeouts = main.filter((trial) => outcomeOf(trial) === "timeout").length
    const technical = (causes: readonly GaborTechnical[]) => main.filter((trial) => trial.technical !== null && causes.includes(trial.technical)).length
    const measurement = (segment: GaborEndRecord["measurements"][number]["segment"]) => end?.measurements?.find((item) => item.segment === segment) ?? null
    const segments = ["practice", "block1", "block2"] as const
    const realised = GABOR_STRUCTURE.LEVELS.map((_, level) => roundOrNull(medianOrNull(main.filter((trial) => trial.level === level && typeof trial.realisedContrast === "number").map((trial) => trial.realisedContrast as number)), 2))
    const blockLog = (block: number) => main.filter((trial) => trial.block === block).map(trialCodeOf).join(",")
    return {
        acc1: accuracies[0],
        acc2: accuracies[1],
        acc4: accuracies[2],
        acc8: accuracies[3],
        acc16: accuracies[4],
        acc32: accuracies[5],
        validByLevel: counts.map((count) => count.valid).join("|"),
        correctByLevel: counts.map((count) => count.correct).join("|"),
        timeoutsByLevel: counts.map((count) => count.timeouts).join("|"),
        technicalByLevel: counts.map((count) => count.technical).join("|"),
        evaluable,
        accuracy,
        accLeft: bySide("left"),
        accRight: bySide("right"),
        accInclOmissions: percentOrNull(valid.filter((trial) => trial.correct === true).length, valid.length + timeouts),
        omissionPct: percentOrNull(timeouts, main.length),
        validTotal: valid.length,
        timeoutCount: timeouts,
        technicalCount: main.filter((trial) => outcomeOf(trial) === "technical").length,
        techHidden: technical(["hidden"]),
        techGeometry: technical(["width", "stage", "orientation", "zoom", "pinch"]),
        techTiming: technical(["frameStall", "durationDeviation"]),
        earlyPresses: main.reduce((sum, trial) => sum + trial.earlyPresses, 0),
        practiceCorrect: practice.filter((trial) => trial.correct === true).length,
        frameMs: joinPipe(segments.map((segment) => roundOrNull(measurement(segment)?.frameMs ?? null, 2))),
        framesPlanned: joinPipe(segments.map((segment) => measurement(segment)?.frames ?? null)),
        measureLongIntervals: joinPipe(segments.map((segment) => measurement(segment)?.longIntervals ?? null)),
        durationMedianMs: roundOrNull(medianOrNull(main.map((trial) => trial.measuredMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value))), 1),
        realisedContrast: joinPipe(realised),
        trialsBlock1: blockLog(1),
        trialsBlock2: blockLog(2),
        mainTrials: main.length,
        skipped,
        endedEarly,
        suspectCount: 0,
        timeoutRate: 0,
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? GABOR_GENERATOR_VERSION,
        devicePixelRatio: end?.devicePixelRatio ?? null,
        canvasPx: end?.canvasPx ?? null,
        uiLanguage: end?.uiLanguage ?? null
    }
}

// the six level accuracies of a summary (null where missing)
export function levelAccuracies(summary: Record<string, unknown>): Array<number | null> {
    return GABOR_ACCURACY_KEYS.map((key) => {
        const value = summary[key]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    })
}

// --- the class view ------------------------------------------------------------

// The rough 75 % range: the index i of the one gap between neighbouring
// levels that brackets 75 % (every point up to i below 75, every point from
// i + 1 on, the upper end included, at or above 75), or null: all points
// below, all at or above, several crossings, a missing point. No
// interpolation and no extrapolation. The class means are compared
// unrounded (74.96 is below 75); only the float noise of a mean that is
// exactly 75 (74.99999999999999 from ten one-decimal values) counts as 75.
const BRACKET_EPSILON = 1e-9
export function bracketingGap(points: ReadonlyArray<number | null>, target: number = GABOR_THRESHOLDS.TARGET_PERCENT): number | null {
    if (points.length < 2 || points.some((value) => value === null || !Number.isFinite(value))) return null
    const reached = (points as number[]).map((value) => value >= target - BRACKET_EPSILON)
    for (let gap = 0; gap < reached.length - 1; gap++) {
        if (reached.slice(0, gap + 1).every((value) => !value) && reached.slice(gap + 1).every((value) => value)) return gap
    }
    return null
}

// at least one person with 8 valid answers at some level (the second
// empty text of the specification: some levels have enough, nobody all six)
export function hasEnoughAtSomeLevel(summaries: ReadonlyArray<Record<string, unknown>>): boolean {
    return summaries.some((summary) => parsePipe(summary.validByLevel).some((value) => typeof value === "number" && value >= GABOR_THRESHOLDS.MIN_VALID_PER_LEVEL))
}

// --- rehearsal ------------------------------------------------------------------

export interface SimulatedGaborProfile {
    // the contrast (percent) at which this simulated student is 75 % correct
    thresholdPercent: number
    // the steepness of the logistic in log2 contrast
    slope: number
    // wrong answers at any contrast (lapses)
    lapse: number
    timeoutRate: number
    technicalRate: number
}

// percent correct of a profile at a contrast (chance 50 %, 75 % at the threshold)
export function simulatedPercentCorrect(profile: SimulatedGaborProfile, contrastPercent: number): number {
    const logistic = 1 / (1 + Math.exp(-profile.slope * (Math.log2(contrastPercent) - Math.log2(profile.thresholdPercent))))
    return 100 * (0.5 + (0.5 - profile.lapse) * logistic)
}

export function drawSimulatedProfile(random: () => number): SimulatedGaborProfile {
    // thresholds from 3 to 10 % (uniform in log contrast), slopes 1.2 to 3,
    // and one student in eight with many timeouts (not evaluable)
    const thresholdPercent = Math.exp(Math.log(3) + random() * (Math.log(10) - Math.log(3)))
    const slow = random() < 0.125
    return {
        thresholdPercent,
        slope: 1.2 + random() * 1.8,
        lapse: random() * 0.04,
        timeoutRate: slow ? 0.25 + random() * 0.15 : random() * 0.03,
        technicalRate: random() * 0.02
    }
}

// a complete simulated run: the plan of a fresh seed, every trial answered
// by the profile (binomial by construction), as the runner would record it
export function simulateGaborRecords(random: () => number, profile: SimulatedGaborProfile, frameMs = 1000 / 60, extras: Partial<Pick<GaborEndRecord, "devicePixelRatio" | "canvasPx" | "uiLanguage">> = {}): GaborRecord[] {
    const seed = 1 + Math.min(2147483646, Math.floor(random() * 2147483646))
    const plan = buildGaborPlan(seed)
    const frames = Math.max(1, Math.round(GABOR_TIMING.PATTERN_MS / frameMs))
    const records: GaborRecord[] = []
    const simulate = (item: GaborItem, stage: GaborStage, index: number): GaborTrial => {
        const technical = random() < profile.technicalRate
        const timeout = !technical && random() < profile.timeoutRate
        const correct = random() * 100 < simulatedPercentCorrect(profile, item.contrast * 100)
        const response: GaborDirection = correct ? item.direction : item.direction === "left" ? "right" : "left"
        // v0.33.0: the simulated response time falls with the visibility (0 at
        // chance, 1 at the ceiling), so the rehearsal's figure of the response
        // times shows what a class is expected to show: about 0.9 s where the
        // stripes are guessed, about 0.5 s where they are plain. One draw as
        // before (420 to 1020 ms whatever the contrast), so the stream stays
        const visibility = Math.min(1, Math.max(0, (simulatedPercentCorrect(profile, item.contrast * 100) - 50) / 50))
        const rt = Math.round(360 + 420 * (1 - visibility) + random() * 260)
        const onset = 1000
        const patternOnset = onset - GABOR_TIMING.BLANK_MS - frames * frameMs
        return buildGaborTrialRecord({
            item,
            stage,
            index,
            end: technical ? { kind: "technical", reason: "frameStall" } : timeout ? { kind: "timeout" } : { kind: "answer", response, atMs: onset + rt, method: random() < 0.5 ? "key" : "touch" },
            responseOnsetMs: onset,
            frameMs,
            frames,
            log: {
                onsets: { fixation: patternOnset - GABOR_TIMING.FIXATION_MS, pattern: patternOnset, blank: patternOnset + frames * frameMs, response: onset },
                intervals: { pattern: Array.from({ length: frames }, () => frameMs) }
            },
            earlyPresses: random() < 0.03 ? 1 : 0,
            realisedContrast: null,
            timestampIso: "2026-10-14T00:00:00.000Z"
        })
    }
    plan.practice.forEach((item, index) => records.push(simulate(item, "practice", index)))
    plan.main.forEach((item, index) => records.push(simulate(item, "main", index)))
    records.push({
        kind: "end",
        skipped: false,
        seed,
        generatorVersion: plan.generatorVersion,
        uiLanguage: extras.uiLanguage ?? "en",
        devicePixelRatio: extras.devicePixelRatio ?? null,
        canvasPx: extras.canvasPx ?? null,
        measurements: (["practice", "block1", "block2"] as const).map((segment) => ({ segment, frameMs, frames, longIntervals: 0 }))
    })
    return records
}

// "Simulate class": every synthetic student is a fresh simulated run (a
// logistic curve with its own threshold and slope, binomial answers, a few
// timeouts and technical failures, one in eight with so many timeouts that
// it is not evaluable), scored by the task's own summary, so the counts,
// the accuracies, the logs and the evaluable flag always agree. The seed's
// device facts (pixel ratio, canvas, frame measurements, realised
// contrasts, language) are kept; a skipped seed stays skipped.
export function reconcileSimulatedGaborSummary(
    _variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const frameMs = parsePipe(seed.frameMs, 3).find((value): value is number => typeof value === "number" && value > 0) ?? 1000 / 60
    const records = simulateGaborRecords(random, drawSimulatedProfile(random), frameMs, {
        devicePixelRatio: typeof seed.devicePixelRatio === "number" ? seed.devicePixelRatio : null,
        canvasPx: typeof seed.canvasPx === "number" ? seed.canvasPx : null,
        uiLanguage: typeof seed.uiLanguage === "string" ? seed.uiLanguage : "en"
    })
    const summary = computeGaborSummary(records) as unknown as Record<string, unknown>
    for (const key of ["frameMs", "framesPlanned", "measureLongIntervals", "realisedContrast"]) {
        if (typeof seed[key] === "string") summary[key] = seed[key]
    }
    return summary
}

// --- the response times per level (v0.33.0) -------------------------------------

// A lecturer's wish: with clearly visible stripes nearly every answer is
// right, so the accuracy curve says little at the upper levels, while the
// response time still falls with the contrast. Every response time was
// recorded already (the two trial logs, trialCodeOf); this reads the median
// of the CORRECT valid answers per contrast level back from them, counted
// from the appearance of the answer buttons. A level has a value from
// GABOR_RT_MIN_CORRECT correct answers (half of its ten trials): near the
// threshold about half of the answers are right, fewer would be noise.
export const GABOR_RT_MIN_CORRECT = 5

const correctRtCache = new WeakMap<object, Array<number | null>>()

export function gaborCorrectRtByLevel(summary: Record<string, unknown>): Array<number | null> {
    const cached = correctRtCache.get(summary)
    if (cached) return cached
    const byLevel: number[][] = GABOR_STRUCTURE.LEVELS.map(() => [])
    for (const log of [summary.trialsBlock1, summary.trialsBlock2]) {
        for (const trial of decodeTrialLog(typeof log === "string" ? log : "")) {
            if (trial.outcome !== "v" || trial.response === null || trial.response !== trial.direction || trial.rtMs === null) continue
            byLevel[trial.level]?.push(trial.rtMs)
        }
    }
    const medians = byLevel.map((values) => {
        if (values.length < GABOR_RT_MIN_CORRECT) return null
        const sorted = [...values].sort((a, b) => a - b)
        const middle = Math.floor(sorted.length / 2)
        return Math.round(sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2)
    })
    correctRtCache.set(summary, medians)
    return medians
}
