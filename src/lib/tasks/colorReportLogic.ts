// Continuous colour report with two or six colours (color_report, v0.16.2):
// the angles, the seeded stimulus generator, the trial records and the
// scoring, shared by the runner (color_report.tsx), the colour wheel
// (ColorWheel.tsx), the rehearsal reconciler and the unit tests.
// Lecture version of the continuous colour report (Zhang & Luck, 2008):
// two or six coloured squares for 200 ms (counted in frames), 900 ms of
// retention, then the colour of one marked position is chosen on a colour
// wheel that is rotated at random on every trial and confirmed with
// "Confirm colour" (at most 8 s). Within each person: 48 scored trials, 24
// per load, in two blocks of 24. Descriptive only: no guessing rate, no
// capacity, no precision parameter is estimated.
// Palette: colorReportMaterials.ts; timings, structure and geometry:
// taskMetadata.ts (CCR_*).

import { checkFramedPresentation } from "./frameTiming"
import { CCR_GENERATOR_VERSION, CCR_GEOMETRY, CCR_STRUCTURE, CCR_THRESHOLDS, CCR_TIMING } from "./taskMetadata"
import { createRng, medianOrNull, roundOrNull, shuffle } from "./taskMath"

export type CcrLoad = 2 | 4 | 6
// v0.33.0 (a lecturer's remark, an owner's decision): the larger of a run's
// two loads is a session setting, 6 (the standard) or 4. Six colours can
// frustrate, and four should already differ from two. A run with 4 is a
// variant of its own (COLOR_REPORT_LOAD4_VERSION): its summary keys carry
// a 4 where the standard run's carry a 6 (err4, valid4, e4b1Pct ...), so no
// column ever holds another load than its name says.
export type CcrLargerLoad = 4 | 6
export const CCR_DEFAULT_LARGER_LOAD: CcrLargerLoad = 6

// a setting or a stored value as a larger load: 4 only when it says 4
export function toLargerLoad(value: unknown): CcrLargerLoad {
    return Number(value) === 4 ? 4 : CCR_DEFAULT_LARGER_LOAD
}

// the two loads of a run, the smaller first
export function ccrLoadsFor(largerLoad: CcrLargerLoad = CCR_DEFAULT_LARGER_LOAD): readonly CcrLoad[] {
    return [2, largerLoad]
}

// the standard run's loads
export const CCR_LOADS: readonly CcrLoad[] = ccrLoadsFor()

// the larger load of a run from its summary: a run with four colours has
// the keys with a 4 (also a skipped one, with empty values)
export function ccrLargerLoadOf(summary: Record<string, unknown>): CcrLargerLoad {
    return "valid4" in summary || "err4" in summary ? 4 : CCR_DEFAULT_LARGER_LOAD
}

// --- angles -------------------------------------------------------------------
//
// Screen angles: 0 degrees at the top of the wheel, growing clockwise.
// Palette angles: the hue h of the palette (0, 2, ..., 358). A trial's wheel
// rotation puts the middle of hue h's segment at the screen angle
// (h + rotation) mod 360; each segment reaches from 1 degree before to 1
// degree after its middle, and a boundary belongs to the next segment
// clockwise.

export function mod360(value: number): number {
    const turned = value % 360
    const result = turned < 0 ? turned + 360 : turned
    // -0 and 360 after float noise
    return result === 0 || result >= 360 ? 0 : result
}

// the screen angle of a point relative to the wheel's centre (dy grows
// downwards, as on the screen)
export function screenAngleOf(dx: number, dy: number): number {
    return mod360((Math.atan2(dx, -dy) * 180) / Math.PI)
}

// The answer of a screen angle: the rotation is taken off first, the result
// brought back into 0-360 and only then rounded to the nearest even palette
// angle; a tie goes to the next value clockwise. The screen angle itself is
// never rounded first. Rotation 37: screen 47 gives 10, screen 48 gives 12.
export function paletteAngleFor(screenAngle: number, rotation: number): number {
    const palette = mod360(screenAngle - rotation)
    return mod360(2 * Math.floor(palette / 2 + 0.5))
}

// where the middle of a palette angle's segment sits on the screen
export function screenAngleOfPalette(paletteAngle: number, rotation: number): number {
    return mod360(paletteAngle + rotation)
}

// the segment whose middle lies nearest to the top of the wheel: the first
// arrow key starts there (the rotation makes it a different hue every trial)
export function topSegment(rotation: number): number {
    return paletteAngleFor(0, rotation)
}

// an arrow key moves the selection by 2 degrees (10 with Shift), wrapping
// at 0/358; the first press starts at the top segment and moves one step
// from it (the specification: "startet beim Farbsegment ... und bewegt
// sich um den jeweiligen Schritt")
export function stepSelection(current: number | null, rotation: number, direction: 1 | -1, large: boolean): number {
    const start = current ?? topSegment(rotation)
    return mod360(start + direction * (large ? 10 : 2))
}

// The signed error: the shortest difference from the target to the answer,
// from -180 up to (not including) +180. Target 358, answer 0: +2.
export function signedError(target: number, response: number): number {
    return mod360(response - target + 180) - 180
}

// the absolute error, 0 to 180 (also the circular distance of two colours)
export function circularDistance(a: number, b: number): number {
    return Math.abs(signedError(a, b))
}

// the bin of an absolute error in the six fixed 30-degree bins (0-29, 30-59,
// ..., 150-180: 180 belongs to the last)
export function errorBinOf(absError: number): number {
    return Math.min(CCR_STRUCTURE.ERROR_BINS - 1, Math.max(0, Math.floor(absError / 30)))
}

// --- geometry -----------------------------------------------------------------

// the centre of a position (1 to 8, position 1 at the top, clockwise)
// relative to the field's centre, in CSS pixels
export function positionOffset(position: number): { x: number; y: number } {
    const radians = ((position - 1) * 45 * Math.PI) / 180
    return {
        x: CCR_GEOMETRY.POSITION_RADIUS_PX * Math.sin(radians),
        y: -CCR_GEOMETRY.POSITION_RADIUS_PX * Math.cos(radians)
    }
}

// a press that starts a selection: on the ring, or at most 12 px outside it
// (the same angle rule); a drag once begun keeps working anywhere
export function isRingPress(dx: number, dy: number): boolean {
    const radius = Math.hypot(dx, dy)
    return radius >= CCR_GEOMETRY.WHEEL_INNER_PX && radius <= CCR_GEOMETRY.WHEEL_OUTER_PX + CCR_GEOMETRY.TAP_TOLERANCE_PX
}

// --- the stimulus sequence ----------------------------------------------------

export interface CcrItem {
    load: CcrLoad
    // the occupied positions (1 to 8, ascending) and their palette angles
    positions: number[]
    colors: number[]
    targetPosition: number
    targetColor: number
    // the wheel's rotation, a whole number from 0 to 359
    rotation: number
}

// The whole sequence of one run, drawn from one seed by the generator of
// CCR_GENERATOR_VERSION: the untimed demo, 6 practice trials and the 48
// main trials (the first 24 are block 1). Seed and version reproduce it.
export interface CcrPlan {
    seed: number
    generatorVersion: string
    demo: CcrItem
    practice: CcrItem[]
    main: CcrItem[]
}

export const CCR_PALETTE_ANGLES: readonly number[] = Array.from({ length: CCR_STRUCTURE.PALETTE_SIZE }, (_, index) => index * 2)

function randomInt(random: () => number, count: number): number {
    return Math.min(count - 1, Math.floor(random() * count))
}

// The other colours of an array: drawn one after another from the palette,
// each at least 30 degrees (circular) from every colour already in the
// array, the target included, so no value appears twice. Five exclusion
// windows of 29 values leave at least 35 of the 180, so a draw always
// succeeds.
export function drawOtherColors(targetColor: number, count: number, random: () => number): number[] {
    const chosen = [targetColor]
    const others: number[] = []
    for (let index = 0; index < count; index++) {
        const candidates = CCR_PALETTE_ANGLES.filter((angle) => chosen.every((color) => circularDistance(angle, color) >= CCR_STRUCTURE.MIN_COLOR_DISTANCE_DEG))
        const pick = candidates[randomInt(random, candidates.length)]
        chosen.push(pick)
        others.push(pick)
    }
    return others
}

// one array: the other occupied positions are a random choice from the
// remaining seven, the rotation is drawn last, independently of the rest
export function buildItem(load: CcrLoad, targetPosition: number, targetColor: number, random: () => number): CcrItem {
    const remaining = Array.from({ length: CCR_STRUCTURE.POSITIONS }, (_, index) => index + 1).filter((position) => position !== targetPosition)
    const otherPositions = shuffle(remaining, random).slice(0, load - 1)
    const otherColors = drawOtherColors(targetColor, load - 1, random)
    const pairs = [[targetPosition, targetColor], ...otherPositions.map((position, index) => [position, otherColors[index]])].sort((a, b) => a[0] - b[0])
    return {
        load,
        positions: pairs.map(([position]) => position),
        colors: pairs.map(([, color]) => color),
        targetPosition,
        targetColor,
        rotation: randomInt(random, 360)
    }
}

// The 24 trials of one load: every position is the target three times, and
// the target colours fall twice into each 30-degree sector (a random even
// angle among the sector's 15), the sectors dealt independently of the
// positions.
export function buildLoadItems(load: CcrLoad, random: () => number): CcrItem[] {
    const positions = shuffle(Array.from({ length: CCR_STRUCTURE.POSITIONS * CCR_STRUCTURE.TARGETS_PER_POSITION }, (_, index) => (index % CCR_STRUCTURE.POSITIONS) + 1), random)
    const sectors = shuffle(Array.from({ length: CCR_STRUCTURE.SECTORS * CCR_STRUCTURE.TARGETS_PER_SECTOR }, (_, index) => index % CCR_STRUCTURE.SECTORS), random)
    return positions.map((position, index) => buildItem(load, position, sectors[index] * 30 + 2 * randomInt(random, 15), random))
}

function wouldExceedRun(order: readonly CcrLoad[], load: CcrLoad): boolean {
    if (order.length < CCR_STRUCTURE.MAX_RUN) return false
    for (let index = order.length - CCR_STRUCTURE.MAX_RUN; index < order.length; index++) {
        if (order[index] !== load) return false
    }
    return true
}

// The loads of the 48 main trials: 12 of each load in each block, at most
// three trials of one load in a row over the whole sequence (the block
// boundary included). Forward draws weighted by what is left, started over
// when they get stuck; a fixed pattern only if every attempt fails.
export function drawLoadOrder(random: () => number, loads: readonly CcrLoad[] = CCR_LOADS): CcrLoad[] {
    for (let attempt = 0; attempt < 1000; attempt++) {
        const order: CcrLoad[] = []
        let stuck = false
        for (let block = 0; block < CCR_STRUCTURE.BLOCKS && !stuck; block++) {
            const left = Object.fromEntries(loads.map((load) => [load, CCR_STRUCTURE.PER_LOAD_PER_BLOCK])) as Record<CcrLoad, number>
            for (let index = 0; index < CCR_STRUCTURE.TRIALS_PER_BLOCK; index++) {
                const allowed = loads.filter((load) => left[load] > 0 && !wouldExceedRun(order, load))
                if (allowed.length === 0) {
                    stuck = true
                    break
                }
                const total = allowed.reduce((sum, load) => sum + left[load], 0)
                let draw = random() * total
                let pick = allowed[allowed.length - 1]
                for (const load of allowed) {
                    draw -= left[load]
                    if (draw < 0) {
                        pick = load
                        break
                    }
                }
                order.push(pick)
                left[pick] -= 1
            }
        }
        if (!stuck) return order
    }
    return Array.from({ length: CCR_STRUCTURE.MAIN_TRIALS }, (_, index) => (Math.floor(index / 2) % 2 === 0 ? loads[0] : loads[1]))
}

// The run's sequence. The order of the draws is part of the generator
// version: the 24 trials of load 2, those of the larger load, the split of
// each load into its two blocks, the order of the loads, the practice, the
// demo. v0.33.0: the larger load is 6 (the standard) or 4; with 6 a seed
// gives the plan it always gave, so seed, generator version and the larger
// load together reproduce a run.
export function buildColorReportPlan(seed: number, largerLoad: CcrLargerLoad = CCR_DEFAULT_LARGER_LOAD): CcrPlan {
    const random = createRng(seed)
    const loads = ccrLoadsFor(largerLoad)
    // in this order: the draws of the smaller load come first
    const smallerItems = buildLoadItems(loads[0], random)
    const largerItems = buildLoadItems(loads[1], random)
    const split = [shuffle(smallerItems, random), shuffle(largerItems, random)]
    const blocks: Array<Record<number, CcrItem[]>> = [0, 1].map((block) => ({
        [loads[0]]: split[0].slice(block * CCR_STRUCTURE.PER_LOAD_PER_BLOCK, (block + 1) * CCR_STRUCTURE.PER_LOAD_PER_BLOCK),
        [loads[1]]: split[1].slice(block * CCR_STRUCTURE.PER_LOAD_PER_BLOCK, (block + 1) * CCR_STRUCTURE.PER_LOAD_PER_BLOCK)
    }))
    const order = drawLoadOrder(random, loads)
    const main = order.map((load, index) => {
        const block = blocks[index < CCR_STRUCTURE.TRIALS_PER_BLOCK ? 0 : 1]
        return block[load].shift() as CcrItem
    })
    const practiceLoads = shuffle([...Array(CCR_STRUCTURE.PRACTICE_PER_LOAD).fill(loads[0]), ...Array(CCR_STRUCTURE.PRACTICE_PER_LOAD).fill(loads[1])] as CcrLoad[], random)
    const practice = practiceLoads.map((load) => buildItem(load, 1 + randomInt(random, CCR_STRUCTURE.POSITIONS), 2 * randomInt(random, CCR_STRUCTURE.PALETTE_SIZE), random))
    const demo = buildItem(2, 1 + randomInt(random, CCR_STRUCTURE.POSITIONS), 2 * randomInt(random, CCR_STRUCTURE.PALETTE_SIZE), random)
    return { seed, generatorVersion: CCR_GENERATOR_VERSION, demo, practice, main }
}

// --- records ------------------------------------------------------------------

export type CcrStage = "demo" | "practice" | "main"
// why a trial is technically invalid: the page hidden, the stimulus area,
// the window width, the zoom, the pinch zoom or the orientation changed
// between the array and the end of the answer, or the array's frames broke
// the rule (an interval over 1.5 median frames, or more than one frame off)
export type CcrTechnical = "hidden" | "width" | "zoom" | "pinch" | "orientation" | "stage" | "frameStall" | "durationDeviation"
// the input of the last selection change (a pen counts with touch in the summary)
export type CcrInputMethod = "mouse" | "touch" | "pen" | "keyboard"

export interface CcrTrial extends CcrItem {
    kind: "trial"
    stage: CcrStage
    // demo and practice: never scored
    isPractice: boolean
    // 0-based within its stage (the main trials 0 to 47)
    trialIndex: number
    // 1 or 2 for the main trials, 0 otherwise
    block: number
    // the confirmed palette angle; null for an omission and a technically
    // void answer phase
    response: number | null
    signedError: number | null
    absError: number | null
    // the time limit passed without a confirmation (a preview selection
    // does not count)
    omission: boolean
    technical: CcrTechnical | null
    // from the answer phase's frame-stamped onset
    confirmMs: number | null
    firstSelectMs: number | null
    selectionChanges: number
    inputMethod: CcrInputMethod | null
    // the presentation: the block's median frame, the array's planned
    // frames and duration, its measured duration (hiding frame minus
    // showing frame), its longest frame interval, every interval, and the
    // measured fixation and retention
    frameMs: number | null
    arrayFrames: number | null
    arrayPlannedMs: number | null
    arrayMs: number | null
    arrayLongestFrameMs: number | null
    arrayIntervals: number[]
    fixationMs: number | null
    retentionMs: number | null
    timestampIso: string
}

export interface CcrEndRecord {
    kind: "end"
    // the student chose to skip the task on its first screen
    skipped: boolean
    seed: number
    generatorVersion: string
    uiLanguage: string
    // v0.33.0: the run's larger load (absent in a record from before, and
    // then read from the trials: 6 unless one of them has four colours)
    largerLoad?: CcrLargerLoad
    // the median frame measured before the practice and before each block
    frameMsPractice: number | null
    frameMsBlock1: number | null
    frameMsBlock2: number | null
}

export type CcrRecord = CcrTrial | CcrEndRecord

export function isCcrEndRecord(record: CcrRecord): record is CcrEndRecord {
    return (record as CcrEndRecord).kind === "end"
}

export type CcrOutcome = "valid" | "omission" | "technical"

// every trial is exactly one of: technically invalid, an omission, a valid
// confirmed answer
export function outcomeOf(trial: Pick<CcrTrial, "technical" | "response">): CcrOutcome {
    if (trial.technical !== null) return "technical"
    if (trial.response === null) return "omission"
    return "valid"
}

const TECHNICAL_CODES: Record<CcrTechnical, string> = {
    hidden: "h",
    width: "g",
    stage: "g",
    orientation: "g",
    zoom: "z",
    pinch: "z",
    frameStall: "f",
    durationDeviation: "d"
}

// one character per main trial: v valid, o omission, h hidden page, g size
// or orientation changed, z zoom changed, f a stalled frame in the array, d
// the array's duration off by more than a frame
export function qualityCodeOf(trial: Pick<CcrTrial, "technical" | "response">): string {
    if (trial.technical !== null) return TECHNICAL_CODES[trial.technical] ?? "t"
    return trial.response === null ? "o" : "v"
}

// --- the trial record ----------------------------------------------------------

// how a presentation ended: a confirmed colour, the time limit, or an
// interruption (the page hidden or the view changed: technically invalid,
// the run pauses)
export type CcrTrialEnd = { kind: "confirm" } | { kind: "timeout" } | { kind: "technical"; reason: CcrTechnical }

export type CcrSequenceStep = "fixation" | "array" | "retention" | "response"

export interface CcrTrialRecordInput {
    item: CcrItem
    stage: CcrStage
    // 0-based within its stage
    index: number
    end: CcrTrialEnd
    // the wheel's selection when the trial ended (a preview until confirmed)
    selection: number | null
    // the answer phase's frame-stamped onset and the moment the trial
    // ended, in the same clock (performance.now() milliseconds)
    responseOnsetMs: number | null
    endMs: number
    input: { firstSelectMs: number | null; changes: number; method: CcrInputMethod | null }
    // the segment's median frame and the array's frames (null in the try-out)
    frameMs: number | null
    arrayFrames: number | null
    // the frame log of the trial: each step's onset and the frame
    // intervals while it was on screen
    log: { onsets: Partial<Record<CcrSequenceStep, number>>; intervals: Partial<Record<CcrSequenceStep, number[]>> }
    timestampIso: string
}

// One presentation as a trial record (the runner's finishTrial, kept pure
// so the acceptance rules are tested): only a confirmation counts as an
// answer, so a selection at the time limit is an omission; a confirmation
// later than the 8 s limit (a late timer) is an omission too; an
// interruption voids the answer phase (technical, never an omission); an
// array whose frames broke the rule keeps its confirmed answer in the
// record, technically invalid and left out of the scoring.
export function buildCcrTrialRecord(input: CcrTrialRecordInput): CcrTrial {
    const { item, stage, index, end, log, frameMs, arrayFrames } = input
    const isDemo = stage === "demo"
    // the array's frames, judged once it has been hidden
    const arrayCheck = frameMs !== null && arrayFrames !== null && typeof log.onsets.array === "number" && typeof log.onsets.retention === "number"
        ? checkFramedPresentation({ frames: arrayFrames, frameMs, onsetMs: log.onsets.array, offsetMs: log.onsets.retention, intervals: log.intervals.array ?? [] })
        : null
    const onset = input.responseOnsetMs
    let response = end.kind === "confirm" ? input.selection : null
    let confirmMs = end.kind === "confirm" && onset !== null ? input.endMs - onset : null
    // a confirmation after the limit (a late timer) is no answer
    if (!isDemo && confirmMs !== null && confirmMs > CCR_TIMING.RESPONSE_LIMIT_MS) {
        response = null
        confirmMs = null
    }
    const interruption = end.kind === "technical" ? end.reason : null
    const technical: CcrTechnical | null = interruption ?? arrayCheck?.fault ?? null
    const answered = interruption === null ? response : null
    const signed = answered !== null ? signedError(item.targetColor, answered) : null
    const difference = (from: CcrSequenceStep, to: CcrSequenceStep) => {
        const start = log.onsets[from]
        const stop = log.onsets[to]
        return typeof start === "number" && typeof stop === "number" ? Number((stop - start).toFixed(1)) : null
    }
    return {
        kind: "trial",
        ...item,
        positions: [...item.positions],
        colors: [...item.colors],
        stage,
        isPractice: stage !== "main",
        trialIndex: index,
        block: stage === "main" ? (index < CCR_STRUCTURE.TRIALS_PER_BLOCK ? 1 : 2) : 0,
        response: answered,
        signedError: signed,
        absError: signed === null ? null : Math.abs(signed),
        omission: interruption === null && response === null,
        technical,
        confirmMs: answered !== null && confirmMs !== null ? Math.round(confirmMs) : null,
        firstSelectMs: input.input.firstSelectMs,
        selectionChanges: input.input.changes,
        inputMethod: answered !== null ? input.input.method : null,
        frameMs: frameMs === null ? null : Number(frameMs.toFixed(3)),
        arrayFrames,
        arrayPlannedMs: arrayCheck ? Number(arrayCheck.plannedMs.toFixed(1)) : null,
        arrayMs: arrayCheck && arrayCheck.measuredMs !== null ? Number(arrayCheck.measuredMs.toFixed(1)) : null,
        arrayLongestFrameMs: arrayCheck && arrayCheck.longestIntervalMs !== null ? Number(arrayCheck.longestIntervalMs.toFixed(1)) : null,
        arrayIntervals: (log.intervals.array ?? []).map((value) => Number(value.toFixed(2))),
        fixationMs: difference("fixation", "array"),
        retentionMs: difference("retention", "response"),
        timestampIso: input.timestampIso
    }
}

// --- summary ------------------------------------------------------------------

// skipped: the task was skipped; tooFewValid2 / tooFewValid6 / tooFewValidBoth:
// fewer than 16 confirmed, technically valid answers with two colours, with
// six colours (tooFewValid4: with four colours, in a run with that larger
// load), or with both
export type CcrEffectReason = "skipped" | "tooFewValid2" | "tooFewValid4" | "tooFewValid6" | "tooFewValidBoth"

// The keys of the larger load carry its number: a standard run has err6,
// valid6, e6b1Pct ... and none with a 4; a run with four colours (v0.33.0)
// has err4, valid4, e4b1Pct ... and none with a 6. Hence both sets are
// optional here; ccrLargerLoadOf says which a summary has.
export interface CcrSummary {
    // mean absolute error at the larger load minus at 2 colours (degrees on
    // the colour wheel); null with the reason when the run does not qualify
    loadEffect: number | null
    effectReason: CcrEffectReason | null
    // mean absolute and mean signed error per load over the valid answers
    err2: number | null
    err6?: number | null
    err4?: number | null
    signedErr2: number | null
    signedErr6?: number | null
    signedErr4?: number | null
    // per load: valid confirmed answers, omissions, technically invalid trials
    valid2: number | null
    valid6?: number | null
    valid4?: number | null
    omit2: number | null
    omit6?: number | null
    omit4?: number | null
    tech2: number | null
    tech6?: number | null
    tech4?: number | null
    // the load's trials with a colour confirmed within the 8 s, percent,
    // whatever their technical status (an array with broken frames keeps
    // its confirmation here); omissions and technically invalid trials
    // have counts of their own
    confirmed2Pct: number | null
    confirmed6Pct?: number | null
    confirmed4Pct?: number | null
    // the share of the valid answers in each 30-degree error bin, percent
    e2b1Pct: number | null
    e2b2Pct: number | null
    e2b3Pct: number | null
    e2b4Pct: number | null
    e2b5Pct: number | null
    e2b6Pct: number | null
    e6b1Pct?: number | null
    e6b2Pct?: number | null
    e6b3Pct?: number | null
    e6b4Pct?: number | null
    e6b5Pct?: number | null
    e6b6Pct?: number | null
    e4b1Pct?: number | null
    e4b2Pct?: number | null
    e4b3Pct?: number | null
    e4b4Pct?: number | null
    e4b5Pct?: number | null
    e4b6Pct?: number | null
    // median confirmation time of the valid answers per load (ms from the answer phase's onset)
    rt2: number | null
    rt6?: number | null
    rt4?: number | null
    mainTrials: number
    // technically invalid main trials by cause
    techHidden: number
    techGeometry: number
    techTiming: number
    // valid answers by the input of their last selection (pen with touch)
    inputMouse: number
    inputTouch: number
    inputKeyboard: number
    // the median frame of each block, the array's frames, the median measured array duration
    frameMsB1: number | null
    frameMsB2: number | null
    arrayFramesB1: number | null
    arrayFramesB2: number | null
    arrayMsMedian: number | null
    // reproducibility: the seed and the generator rebuild every array; in
    // order of the 48 main trials the answers (palette angle, o omission, t
    // technical, followed by the angle when one was confirmed: t12), the
    // quality codes, the confirmation times (ms, x without a valid answer),
    // the times of the first selection (ms from the answer phase's onset, x
    // without one) and the measured array durations (ms, one decimal, x
    // when not measured); no leading "-": the CSV would guard such a cell as
    // a formula
    seed: number | null
    generatorVersion: string
    responses: string
    qualityCodes: string
    confirmTimes: string
    firstSelectTimes: string
    arrayDurations: string
    skipped: boolean
    uiLanguage: string | null
}

export const CCR_BIN_KEYS: Record<CcrLoad, readonly (keyof CcrSummary)[]> = {
    2: ["e2b1Pct", "e2b2Pct", "e2b3Pct", "e2b4Pct", "e2b5Pct", "e2b6Pct"],
    4: ["e4b1Pct", "e4b2Pct", "e4b3Pct", "e4b4Pct", "e4b5Pct", "e4b6Pct"],
    6: ["e6b1Pct", "e6b2Pct", "e6b3Pct", "e6b4Pct", "e6b5Pct", "e6b6Pct"]
}

interface LoadScore {
    trials: number
    valid: number
    // a colour confirmed within the limit, whatever the technical status
    confirmed: number
    omissions: number
    technical: number
    meanAbs: number | null
    meanSigned: number | null
    bins: Array<number | null>
    rt: number | null
}

function percentOrNull(numerator: number, denominator: number): number | null {
    return denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : null
}

export function scoreLoad(trials: readonly CcrTrial[]): LoadScore {
    const valid = trials.filter((trial) => outcomeOf(trial) === "valid")
    const absolute = valid.map((trial) => trial.absError as number)
    const signed = valid.map((trial) => trial.signedError as number)
    const counts = new Array<number>(CCR_STRUCTURE.ERROR_BINS).fill(0)
    for (const error of absolute) counts[errorBinOf(error)] += 1
    const mean = (values: number[]) => (values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : null)
    return {
        trials: trials.length,
        valid: valid.length,
        confirmed: trials.filter((trial) => trial.response !== null).length,
        omissions: trials.filter((trial) => outcomeOf(trial) === "omission").length,
        technical: trials.filter((trial) => outcomeOf(trial) === "technical").length,
        meanAbs: mean(absolute),
        meanSigned: mean(signed),
        bins: counts.map((count) => percentOrNull(count, valid.length)),
        rt: roundOrNull(medianOrNull(valid.map((trial) => trial.confirmMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value))))
    }
}

// validLarger: the valid answers at the run's larger load
export function effectReasonFor(valid2: number, validLarger: number, largerLoad: CcrLargerLoad = CCR_DEFAULT_LARGER_LOAD): CcrEffectReason | null {
    const few2 = valid2 < CCR_THRESHOLDS.MIN_VALID_PER_LOAD
    const fewLarger = validLarger < CCR_THRESHOLDS.MIN_VALID_PER_LOAD
    if (few2 && fewLarger) return "tooFewValidBoth"
    if (few2) return "tooFewValid2"
    if (fewLarger) return largerLoad === 4 ? "tooFewValid4" : "tooFewValid6"
    return null
}

function finiteMedian(values: Array<number | null>, digits: number): number | null {
    const numbers = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    return roundOrNull(medianOrNull(numbers), digits)
}

function binFields(load: CcrLoad, bins: Array<number | null>): Record<string, number | null> {
    return Object.fromEntries(CCR_BIN_KEYS[load].map((key, index) => [key, bins[index] ?? null]))
}

// one main trial in `responses`: the confirmed palette angle, o for an
// omission, t for a technically invalid trial, followed by its confirmed
// angle when it has one (an array with broken frames: t12)
export function responseCodeOf(trial: Pick<CcrTrial, "technical" | "response">): string {
    if (trial.technical !== null) return trial.response === null ? "t" : `t${trial.response}`
    return trial.response === null ? "o" : String(trial.response)
}

// a time in a compact per-trial string: never negative, capped (the
// summary's strings stay under 400 characters), x when missing
function compactMs(value: number | null, digits: number, cap: number): string {
    if (typeof value !== "number" || !Number.isFinite(value)) return "x"
    const bounded = Math.min(cap, Math.max(0, value))
    return String(Number(bounded.toFixed(digits)))
}

export function computeColorReportSummary(records: readonly CcrRecord[]): CcrSummary {
    const end = records.find(isCcrEndRecord) ?? null
    const main = records.filter((record): record is CcrTrial => !isCcrEndRecord(record) && record.stage === "main" && !record.isPractice)
    const skipped = end?.skipped === true && main.length === 0
    // v0.33.0: the run's larger load, from its end record, else from its trials
    const larger: CcrLargerLoad = end?.largerLoad ?? (main.some((trial) => trial.load === 4) ? 4 : CCR_DEFAULT_LARGER_LOAD)
    const byLoad = (load: CcrLoad) => main.filter((trial) => trial.load === load)
    const score2 = scoreLoad(byLoad(2))
    // score6, err6: the larger load's, whatever its number
    const score6 = scoreLoad(byLoad(larger))
    const effectReason: CcrEffectReason | null = skipped ? "skipped" : effectReasonFor(score2.valid, score6.valid, larger)
    const err2 = roundOrNull(score2.meanAbs, 1)
    const err6 = roundOrNull(score6.meanAbs, 1)
    // from the two rounded means, so the headline (the mean of these
    // differences), the plotted class means and the paired panel agree
    const loadEffect = effectReason === null && err2 !== null && err6 !== null ? roundOrNull(err6 - err2, 1) : null
    const blockTrials = (block: number) => main.filter((trial) => trial.block === block)
    const technical = (causes: readonly CcrTechnical[]) => main.filter((trial) => trial.technical !== null && causes.includes(trial.technical)).length
    const validTrials = main.filter((trial) => outcomeOf(trial) === "valid")
    const perLoad = (value: number) => (skipped ? null : value)

    // the values per load, in the order the summary always had; the larger
    // load's keys carry its number (err6 or err4 ...)
    const perLoadFields = {
        err2,
        [`err${larger}`]: err6,
        signedErr2: roundOrNull(score2.meanSigned, 1),
        [`signedErr${larger}`]: roundOrNull(score6.meanSigned, 1),
        valid2: perLoad(score2.valid),
        [`valid${larger}`]: perLoad(score6.valid),
        omit2: perLoad(score2.omissions),
        [`omit${larger}`]: perLoad(score6.omissions),
        tech2: perLoad(score2.technical),
        [`tech${larger}`]: perLoad(score6.technical),
        confirmed2Pct: skipped ? null : percentOrNull(score2.confirmed, score2.trials),
        [`confirmed${larger}Pct`]: skipped ? null : percentOrNull(score6.confirmed, score6.trials),
        ...binFields(2, score2.bins),
        ...binFields(larger, score6.bins),
        rt2: score2.rt,
        [`rt${larger}`]: score6.rt
    } as Pick<CcrSummary, "err2" | "signedErr2" | "valid2" | "omit2" | "tech2" | "confirmed2Pct" | "e2b1Pct" | "e2b2Pct" | "e2b3Pct" | "e2b4Pct" | "e2b5Pct" | "e2b6Pct" | "rt2">

    return {
        loadEffect,
        effectReason,
        ...perLoadFields,
        mainTrials: main.length,
        techHidden: technical(["hidden"]),
        techGeometry: technical(["width", "stage", "orientation", "zoom", "pinch"]),
        techTiming: technical(["frameStall", "durationDeviation"]),
        inputMouse: validTrials.filter((trial) => trial.inputMethod === "mouse").length,
        inputTouch: validTrials.filter((trial) => trial.inputMethod === "touch" || trial.inputMethod === "pen").length,
        inputKeyboard: validTrials.filter((trial) => trial.inputMethod === "keyboard").length,
        frameMsB1: roundOrNull(end?.frameMsBlock1 ?? null, 2),
        frameMsB2: roundOrNull(end?.frameMsBlock2 ?? null, 2),
        arrayFramesB1: blockTrials(1).find((trial) => typeof trial.arrayFrames === "number")?.arrayFrames ?? null,
        arrayFramesB2: blockTrials(2).find((trial) => typeof trial.arrayFrames === "number")?.arrayFrames ?? null,
        arrayMsMedian: finiteMedian(main.map((trial) => trial.arrayMs), 1),
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? CCR_GENERATOR_VERSION,
        responses: main.map(responseCodeOf).join(","),
        qualityCodes: main.map(qualityCodeOf).join(""),
        confirmTimes: main.map((trial) => (outcomeOf(trial) === "valid" && typeof trial.confirmMs === "number" ? String(Math.round(trial.confirmMs)) : "x")).join(","),
        firstSelectTimes: main.map((trial) => compactMs(trial.firstSelectMs, 0, 99999)).join(","),
        arrayDurations: main.map((trial) => compactMs(trial.arrayMs, 1, 9999.9)).join(","),
        skipped,
        uiLanguage: end?.uiLanguage ?? null
    }
}

// the six bin shares of a load from a summary (null where missing)
export function binsOf(summary: Record<string, unknown>, load: CcrLoad): Array<number | null> {
    return CCR_BIN_KEYS[load].map((key) => {
        const value = summary[key]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    })
}

// --- rehearsal ------------------------------------------------------------------

// the seed's keys a synthetic student takes over unchanged: the whole-trial
// counts and the confirmed shares that follow from them, the presentation,
// the inputs and the reproducibility strings (a jittered copy could leave
// the 24 trials of a load or change the seed)
const SIMULATION_COPIED_KEY = /^((valid|omit|tech)[246]|confirmed[246]Pct|mainTrials|tech(Hidden|Geometry|Timing)|input(Mouse|Touch|Keyboard)|frameMsB[12]|arrayFramesB[12]|arrayMsMedian|seed|generatorVersion|responses|qualityCodes|confirmTimes|firstSelectTimes|arrayDurations|skipped|uiLanguage)$/

function countOf(summary: Record<string, unknown>, key: string): number {
    const value = summary[key]
    return typeof value === "number" && Number.isFinite(value) ? value : 0
}

// six shares that sum to 100 for a mean absolute error: an exponential
// profile over the bins' centres, steeper for a small error
export function simulatedBins(meanError: number): number[] {
    const scale = Math.max(4, meanError)
    const weights = Array.from({ length: CCR_STRUCTURE.ERROR_BINS }, (_, index) => Math.exp(-(15 + 30 * index) / scale))
    const total = weights.reduce((sum, weight) => sum + weight, 0)
    const shares = weights.map((weight) => Number(((weight / total) * 100).toFixed(1)))
    const drift = Number((100 - shares.reduce((sum, share) => sum + share, 0)).toFixed(1))
    shares[0] = Number((shares[0] + drift).toFixed(1))
    return shares
}

// "Simulate class": every synthetic student scales the seed's two mean
// errors by factors of its own (0.75 to 1.25) plus a little noise, so the
// class spreads around the seed's pattern; the load effect follows the two
// means under the 16-per-load rule, the bins follow each mean, the confirmed
// shares are copied with the counts.
export function reconcileSimulatedColorReportSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const out: Record<string, unknown> = { ...variant }
    for (const [key, value] of Object.entries(seed)) {
        if (SIMULATION_COPIED_KEY.test(key)) out[key] = value
    }
    if (seed.skipped === true) return { ...seed }
    const noise = () => (random() + random() + random() - 1.5) * 4
    const scaled = (key: string) => {
        const value = seed[key]
        if (typeof value !== "number" || !Number.isFinite(value)) return null
        return Math.min(150, Math.max(1, Number((value * (0.75 + random() * 0.5) + noise()).toFixed(1))))
    }
    // v0.33.0: the seed's larger load (6, or 4 in a session with that setting)
    const larger = ccrLargerLoadOf(seed)
    const err2 = scaled("err2")
    const err6 = scaled(`err${larger}`)
    out.err2 = err2
    out[`err${larger}`] = err6
    for (const load of ccrLoadsFor(larger)) {
        const error = load === 2 ? err2 : err6
        const shares = error === null ? null : simulatedBins(error)
        CCR_BIN_KEYS[load].forEach((key, index) => {
            out[key] = shares ? shares[index] : null
        })
        out[`signedErr${load}`] = error === null ? null : Number(((random() - 0.5) * 6).toFixed(1))
    }
    const reason = effectReasonFor(countOf(seed, "valid2"), countOf(seed, `valid${larger}`), larger)
    out.effectReason = reason
    out.loadEffect = reason === null && err2 !== null && err6 !== null ? roundOrNull(err6 - err2, 1) : null
    return out
}

// --- the trial file (v0.32.0) ---------------------------------------------------

// One row per main trial of a run, read back from its summary: the compact
// per-trial strings give the answer, the quality and the times, and the seed
// with the generator rebuilds the arrays, so the target colour and the signed
// error need no column of their own in the class CSV. For analyses of the raw
// data such as a mixture model of the errors (Zhang and Luck, 2008). The
// runner shows the plan's main trials in their order and repeats none, so
// the i-th answer belongs to the plan's i-th trial. A run without a seed, or
// of another generator version, keeps its answers and times but has no
// load, target or error. A run with four colours as its larger load is
// rebuilt with that load (v0.33.0).
export interface CcrTrialRow {
    trial: number
    block: number
    load: number | null
    targetPosition: number | null
    targetAngle: number | null
    responseAngle: number | null
    signedError: number | null
    absError: number | null
    quality: string
    valid: boolean
    confirmMs: number | null
    firstSelectMs: number | null
    arrayMs: number | null
}

function listOf(value: unknown, separator: string): string[] {
    return typeof value === "string" && value.length > 0 ? value.split(separator) : []
}

function compactNumber(value: string | undefined): number | null {
    if (value === undefined || value === "" || value === "x") return null
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
}

const ANGLE_CODE = /^[0-9]{1,3}$/

export function colorReportTrialRows(summary: Record<string, unknown>): CcrTrialRow[] {
    const responses = listOf(summary.responses, ",")
    if (responses.length === 0 || responses.length > CCR_STRUCTURE.MAIN_TRIALS) return []
    const quality = typeof summary.qualityCodes === "string" ? summary.qualityCodes : ""
    const confirm = listOf(summary.confirmTimes, ",")
    const firstSelect = listOf(summary.firstSelectTimes, ",")
    const durations = listOf(summary.arrayDurations, ",")
    const seed = summary.seed
    // v0.33.0: the plan of the run's larger load (the keys of the summary say which)
    const plan = typeof seed === "number" && Number.isFinite(seed) && summary.generatorVersion === CCR_GENERATOR_VERSION ? buildColorReportPlan(seed, ccrLargerLoadOf(summary)).main : null
    return responses.map((code, index) => {
        const item = plan?.[index] ?? null
        const technical = code.startsWith("t")
        const angleText = technical ? code.slice(1) : code
        const angle = ANGLE_CODE.test(angleText) ? Number(angleText) : null
        const responseAngle = angle !== null && angle < 360 ? angle : null
        const signed = item && responseAngle !== null ? signedError(item.targetColor, responseAngle) : null
        const qualityCode = quality[index] ?? (technical ? "t" : responseAngle === null ? "o" : "v")
        return {
            trial: index + 1,
            block: index < CCR_STRUCTURE.TRIALS_PER_BLOCK ? 1 : 2,
            load: item ? item.load : null,
            targetPosition: item ? item.targetPosition : null,
            targetAngle: item ? item.targetColor : null,
            responseAngle,
            signedError: signed,
            absError: signed === null ? null : Math.abs(signed),
            quality: qualityCode,
            valid: qualityCode === "v" && responseAngle !== null,
            confirmMs: compactNumber(confirm[index]),
            firstSelectMs: compactNumber(firstSelect[index]),
            arrayMs: compactNumber(durations[index])
        }
    })
}
