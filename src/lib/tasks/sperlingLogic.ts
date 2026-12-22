// Sperling partial report: cue delay (sperling_partial_report, v0.16.8): the
// pure part shared by the runner (sperling_partial_report.tsx), the
// presenter, the rehearsal reconciler and the unit tests.
//
// A lecture adaptation after Sperling (1960): a 3 x 4 field of capital
// letters for a nominal 50 ms (a whole number of frames), then a black arrow
// left of one row, on the frame that hides the field (immediate cue) or
// 1,000 ms after the field's end (delayed cue), for 200 ms; the student
// enters the four letters of that row in their positions. Within each
// person 2 delays x 3 rows x 6 repetitions = 36 main trials in three blocks
// of 12 (2 per delay x row in each block). A letter counts only at its
// original position; per person, delay and row the correct positions over
// 4 x the technically valid trials of that row; the accuracy of a delay is
// the unweighted mean of its three row rates, and the personal advantage of
// the immediate cue the difference in percentage points. No capacity number
// is computed. Numbers: taskMetadata.ts (SPR_*).
//
// The binding material recipe per delay: a random base order of the 18
// letters; for each shift s = 0..17 one field whose grid position p (0 top
// left to 11 bottom right, row by row) holds the base order's entry
// (s + p) mod 18, queried row s mod 3. Per delay every letter stands once at
// every position over the 18 fields, every row is queried 6 times and every
// letter is the target once in each queried column. The two delays have
// independent base orders (the second is drawn again while any full field
// equals one of the first).
//
// v0.20.9 (a lecturer's report): three settings, the defaults the protocol above: the
// field's duration (50, 100, 150 or 200 ms in whole frames), the time to
// answer (8, 12 or 16 s) and the letters per row (4, or 3: a 3 x 3 field of
// 9 positions from the same recipe, so per delay every letter still stands
// once at every position over the 18 fields; the pad keeps its 18 letters).
// The row length is read from the field itself (12 or 9 letters), so the
// scoring and the codes follow it; the summary carries all three values.

import { checkFramedPresentation, FRAME_STALL_FACTOR, type FramedPresentationCheck } from "./frameTiming"
import { DONT_KNOW } from "./letterSlots"
import { SPR_DEFAULT_CONFIG, SPR_GENERATOR_VERSION, SPR_LETTERS, SPR_STRUCTURE, SPR_THRESHOLDS, SPR_TIMING, validateSperlingConfig, type SperlingSettings } from "./taskMetadata"
import { medianOrNull, roundOrNull } from "./taskMath"
import { arrangeSequence, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"

export type SprDelay = "immediate" | "delayed"
export const SPR_DELAYS: readonly SprDelay[] = ["immediate", "delayed"]
// 0 top, 1 middle, 2 bottom
export type SprRow = 0 | 1 | 2
export const SPR_ROWS: readonly SprRow[] = [0, 1, 2]
export const SPR_POOL: readonly string[] = SPR_LETTERS

export function delayMsOf(delay: SprDelay): number {
    return delay === "immediate" ? 0 : SPR_TIMING.LONG_DELAY_MS
}

// --- the material -------------------------------------------------------------

export interface SprItem {
    delay: SprDelay
    row: SprRow
    // the recipe's shift s (0-17); null for the examples and the practice,
    // whose fields are drawn outside the balance
    shift: number | null
    // the 12 letters row by row (position 0 top left ... 11 bottom right)
    letters: string
}

// v0.20.9: the letters per row of a field (12 letters: 4, 9 letters: 3)
export function columnsOf(letters: string): number {
    return Math.max(1, Math.round(letters.length / SPR_STRUCTURE.ROWS))
}

// the letters of the queried row, left to right (four, or three in a 3 x 3 field)
export function targetsOf(item: Pick<SprItem, "letters" | "row">): string {
    const columns = columnsOf(item.letters)
    const start = item.row * columns
    return item.letters.slice(start, start + columns)
}

// the recipe's field for one shift of a base order (columns: the letters per row)
export function recipeField(baseOrder: string, shift: number, columns: number = SPR_STRUCTURE.COLUMNS): { letters: string; row: SprRow } {
    let letters = ""
    for (let position = 0; position < SPR_STRUCTURE.ROWS * columns; position++) {
        letters += baseOrder[(shift + position) % SPR_STRUCTURE.POOL_SIZE]
    }
    return { letters, row: (shift % SPR_STRUCTURE.ROWS) as SprRow }
}

// the 18 fields of one delay (shift 0 to 17)
export function buildDelayFields(baseOrder: string, delay: SprDelay, columns: number = SPR_STRUCTURE.COLUMNS): SprItem[] {
    return Array.from({ length: SPR_STRUCTURE.POOL_SIZE }, (_, shift) => ({ delay, shift, ...recipeField(baseOrder, shift, columns) }))
}

function shuffled<T>(values: readonly T[], random: () => number): T[] {
    const copy = [...values]
    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
    }
    return copy
}

export function drawBaseOrder(random: () => number): string {
    return shuffled(SPR_POOL, random).join("")
}

// does any full field of one base order equal a full field of the other?
export function fieldsCollide(first: string, second: string, columns: number = SPR_STRUCTURE.COLUMNS): boolean {
    const fields = new Set(Array.from({ length: SPR_STRUCTURE.POOL_SIZE }, (_, shift) => recipeField(first, shift, columns).letters))
    for (let shift = 0; shift < SPR_STRUCTURE.POOL_SIZE; shift++) {
        if (fields.has(recipeField(second, shift, columns).letters)) return true
    }
    return false
}

// a field of 12 (or 9) different letters drawn freely from the pool (the
// examples and the practice, outside the balance)
function freeField(random: () => number, columns: number): string {
    return shuffled(SPR_POOL, random).slice(0, SPR_STRUCTURE.ROWS * columns).join("")
}

// at most 3 equal delays and 2 equal queried rows in a row
export const SPR_SEQUENCE_CONSTRAINTS: SequenceConstraints<Pick<SprItem, "delay" | "row">> = {
    runs: [
        { value: (item) => item.delay, maxRun: SPR_STRUCTURE.MAX_DELAY_RUN },
        { value: (item) => item.row, maxRun: SPR_STRUCTURE.MAX_ROW_RUN }
    ]
}

// The whole material and order of one run, from one seed, drawn by the
// generator of SPR_GENERATOR_VERSION in this order: the base order of the
// immediate cue, that of the delayed cue (drawn again while a full field
// collides), per delay x row the split of its six fields into the three
// blocks (two each), the order of block 1, of block 2 and of block 3 (the
// run limits continue across the boundaries), the practice fields and their
// order, the example fields (top, middle, bottom row in this order).
export interface SprPlan {
    seed: number
    generatorVersion: string
    baseOrders: Record<SprDelay, string>
    examples: SprItem[]
    practice: SprItem[]
    main: SprItem[]
}

// v0.20.9: columns 3 draws the same sequence of random numbers and builds
// the 3 x 3 fields from it; the default (4) is the 1.0 generator unchanged
export function buildSperlingPlan(seed: number, columns: number = SPR_STRUCTURE.COLUMNS): SprPlan {
    const random = seededRandom(seed)
    const immediate = drawBaseOrder(random)
    let delayed = drawBaseOrder(random)
    for (let attempt = 0; attempt < 100 && fieldsCollide(immediate, delayed, columns); attempt++) delayed = drawBaseOrder(random)
    const fields: Record<SprDelay, SprItem[]> = { immediate: buildDelayFields(immediate, "immediate", columns), delayed: buildDelayFields(delayed, "delayed", columns) }
    const blocks: SprItem[][] = Array.from({ length: SPR_STRUCTURE.BLOCKS }, () => [])
    for (const delay of SPR_DELAYS) {
        for (const row of SPR_ROWS) {
            shuffled(fields[delay].filter((item) => item.row === row), random).forEach((item, index) => {
                blocks[Math.floor(index / SPR_STRUCTURE.PER_CELL_PER_BLOCK)].push(item)
            })
        }
    }
    let main: SprItem[] = []
    // forward draws practically always succeed; all three blocks are drawn
    // again in the rare case that one breaks a limit at a boundary
    for (let attempt = 0; attempt < 50; attempt++) {
        const ordered: SprItem[] = []
        for (const block of blocks) ordered.push(...arrangeSequence(block, SPR_SEQUENCE_CONSTRAINTS, random, { prefix: ordered }))
        main = ordered
        if (satisfiesConstraints(ordered, SPR_SEQUENCE_CONSTRAINTS)) break
    }
    const practiceCells: SprItem[] = SPR_DELAYS.flatMap((delay) => SPR_ROWS.map((row) => ({ delay, row, shift: null, letters: freeField(random, columns) })))
    const practice = arrangeSequence(practiceCells, SPR_SEQUENCE_CONSTRAINTS, random)
    const examples: SprItem[] = SPR_ROWS.map((row) => ({ delay: "immediate" as const, row, shift: null, letters: freeField(random, columns) }))
    return { seed, generatorVersion: SPR_GENERATOR_VERSION, baseOrders: { immediate, delayed }, examples, practice, main }
}

// --- frames -------------------------------------------------------------------

export type SprSequenceStep = "fixation" | "field" | "blank" | "cue" | "response"
export interface SprFrameLog {
    onsets: Partial<Record<SprSequenceStep, number>>
    intervals: Partial<Record<SprSequenceStep, number[]>>
}
// the field's frames (an interval over 1.5 median frames, or its duration
// more than one median frame off the plan), an interval over 1.5 median
// frames at the cue switch, or the cue's onset more than one median frame
// off its plan
export type SprTimingFault = "frameStall" | "durationDeviation" | "cueOnset"

// below 50 observed frames per second (or no plausible measurement) a
// block does not start; the measurement's rounding gets half a frame per
// second of tolerance, so only a median interval over 1000 / 49.5 ms
// (about 20.2 ms) refuses and a 50 Hz display is never refused by chance
export function refreshTooSlow(frameMs: number | null): boolean {
    return frameMs === null || !Number.isFinite(frameMs) || frameMs <= 0 || 1000 / frameMs < SPR_TIMING.MIN_REFRESH_HZ - SPR_TIMING.REFRESH_TOLERANCE_HZ
}

export interface SprPresentationCheck {
    field: FramedPresentationCheck | null
    // the cue's onset after the field's last frame: measured, planned
    // (0, or the blank's whole frames), and the deviation
    cueOnsetMs: number | null
    cueOnsetPlannedMs: number
    cueDeviationMs: number | null
    // the longest of the intervals into the cue's first frame and of that frame
    cueSwitchLongestMs: number | null
    // the cue's measured time on screen (to the answer phase's frame)
    cueMs: number | null
    fault: SprTimingFault | null
}

// The technical judgement of one presentation from its frame log. The field
// ends on the frame of the next step (the blank, or the cue at once); the
// immediate cue begins on that very frame, the delayed one after the
// blank's planned frames, both checked against the field's actual end.
export function checkSperlingPresentation(input: {
    delay: SprDelay
    frameMs: number
    fieldFrames: number
    // the blank's planned frames (delayed cue; ignored for the immediate one)
    delayFrames: number
    log: SprFrameLog
}): SprPresentationCheck {
    const { delay, frameMs, fieldFrames, delayFrames, log } = input
    const fieldOnset = log.onsets.field
    const fieldOffset = delay === "delayed" ? log.onsets.blank : log.onsets.cue
    const cueOnset = log.onsets.cue
    const field = typeof fieldOnset === "number" && typeof fieldOffset === "number"
        ? checkFramedPresentation({ frames: fieldFrames, frameMs, onsetMs: fieldOnset, offsetMs: fieldOffset, intervals: log.intervals.field ?? [] })
        : null
    const cueOnsetPlannedMs = delay === "delayed" ? delayFrames * frameMs : 0
    const cueOnsetMs = typeof cueOnset === "number" && typeof fieldOffset === "number" ? cueOnset - fieldOffset : null
    const cueDeviationMs = cueOnsetMs === null ? null : cueOnsetMs - cueOnsetPlannedMs
    const switchIntervals: number[] = []
    const blank = log.intervals.blank ?? []
    if (delay === "delayed" && blank.length > 0) switchIntervals.push(blank[blank.length - 1])
    const cueIntervals = log.intervals.cue ?? []
    if (cueIntervals.length > 0) switchIntervals.push(cueIntervals[0])
    const finite = switchIntervals.filter((value) => Number.isFinite(value))
    const cueSwitchLongestMs = finite.length > 0 ? Math.max(...finite) : null
    const cueMs = typeof cueOnset === "number" && typeof log.onsets.response === "number" ? log.onsets.response - cueOnset : null
    let fault: SprTimingFault | null = field?.fault ?? null
    if (fault === null && cueSwitchLongestMs !== null && cueSwitchLongestMs > FRAME_STALL_FACTOR * frameMs) fault = "frameStall"
    if (fault === null && cueDeviationMs !== null && Math.abs(cueDeviationMs) > frameMs) fault = "cueOnset"
    return { field, cueOnsetMs, cueOnsetPlannedMs, cueDeviationMs, cueSwitchLongestMs, cueMs, fault }
}

// --- records ------------------------------------------------------------------

export type SprStage = "example" | "practice" | "main"
export type SprSegment = "practice" | "block1" | "block2" | "block3"
export const SPR_SEGMENTS: readonly SprSegment[] = ["practice", "block1", "block2", "block3"]
// why a trial is technically invalid: the page hidden (from the fixation to
// the end of the answer), the stimulus area, the window width, the zoom, the
// pinch zoom or the orientation changed between the fixation and the end of
// the cue, or a timing fault of the field or the cue
export type SprTechnical = "hidden" | "width" | "zoom" | "pinch" | "orientation" | "stage" | SprTimingFault
export type SprInputMethod = "key" | "pointer" | "mixed"

export interface SprTrial extends SprItem {
    kind: "trial"
    stage: SprStage
    // examples and practice: never scored
    isPractice: boolean
    // 0-based within its stage (the main trials 0 to 35)
    trialIndex: number
    // 1 to 3 for the main trials, 0 otherwise
    block: number
    delayMs: number
    targets: string
    // the answer phase was shown (a trial voided before it has none)
    responded: boolean
    // the four answers in their positions: a letter, "?" (Don't know) or ""
    // (empty); empty positions never shift the others
    answers: string[]
    // 1 where the answer is the target letter of that position
    slotScores: number[]
    score: number
    // the 8 s passed without a confirmation (the positions set by then
    // count); a confirmation after the limit (a late timer) counts as this.
    // v0.20.9: the limit of the session's setting (8, 12 or 16 s)
    deadline: boolean
    responseLimitMs: number
    confirmMs: number | null
    technical: SprTechnical | null
    // the window, the zoom or the orientation changed while the answer was
    // due: the trial stays valid; marked r (R with the 8 s passed) in the
    // validity code and counted in layoutInResponseCount
    layoutChangedInResponse: boolean
    inputMethod: SprInputMethod | null
    // the presentation: the segment's median frame, the field's planned
    // frames and duration, its measured duration, longest interval and every
    // interval; the blank's planned frames, the cue's planned and measured
    // onset after the field's end, the cue's frames and measured duration,
    // the measured fixation
    frameMs: number | null
    fieldFrames: number | null
    fieldPlannedMs: number | null
    fieldMs: number | null
    fieldLongestMs: number | null
    fieldIntervals: number[]
    delayFrames: number | null
    cueOnsetPlannedMs: number | null
    cueOnsetMs: number | null
    cueFrames: number | null
    cueMs: number | null
    fixationMs: number | null
    timestampIso: string
}

export interface SprMeasurement {
    segment: SprSegment
    // the median of the 60 intervals and the observed frames per second
    frameMs: number | null
    refreshHz: number | null
    // the planned frames of the field (50 ms), the long blank (1,000 ms) and the cue (200 ms)
    fieldFrames: number
    delayFrames: number
    cueFrames: number
    // intervals over 1.5 medians in the measurement
    longIntervals: number
    // below 50 frames per second: the block was not started
    refused: boolean
}

export interface SprEndRecord {
    kind: "end"
    // v0.20.9: the session's settings (absent in records from before: the standard)
    settings?: SperlingSettings
    // the student chose "Skip task" or "Skip today" (before or during the run)
    skipped: boolean
    // the run ended at the display check ("Skip today" below 50 frames per second)
    slowDisplay: boolean
    seed: number
    generatorVersion: string
    baseOrderImmediate: string
    baseOrderDelayed: string
    uiLanguage: string
    devicePixelRatio: number | null
    // every frame measurement in its order (refused ones included)
    measurements: SprMeasurement[]
}

export type SprRecord = SprTrial | SprEndRecord

export function isSprEndRecord(record: SprRecord): record is SprEndRecord {
    return (record as SprEndRecord).kind === "end"
}

// how a trial ended: a confirmed row, the 8 s limit, or an interruption or
// timing fault (technically invalid)
export type SprTrialEnd = { kind: "confirm" } | { kind: "deadline" } | { kind: "technical"; reason: SprTechnical }

export interface SprTrialRecordInput {
    item: SprItem
    stage: SprStage
    index: number
    end: SprTrialEnd
    answers: readonly string[]
    responded: boolean
    // the answer phase's frame-stamped onset and the end, in one clock
    responseOnsetMs: number | null
    endMs: number
    // the segment's median frame and the planned frames (null in the examples)
    frameMs: number | null
    fieldFrames: number | null
    delayFrames: number | null
    cueFrames: number | null
    log: SprFrameLog
    layoutChangedInResponse: boolean
    inputMethod: SprInputMethod | null
    timestampIso: string
    // v0.20.9: the answer limit of the session (default the standard 8 s)
    responseLimitMs?: number
}

// position by position: 1 only for the target letter at its own position
// (as many positions as the row has letters)
export function scoreSlots(targets: string, answers: readonly string[]): number[] {
    return Array.from({ length: targets.length }, (_, index) => {
        const answer = answers[index] ?? ""
        return answer !== "" && answer !== DONT_KNOW && answer === targets[index] ? 1 : 0
    })
}

function rounded(value: number | null | undefined, digits: number): number | null {
    return typeof value === "number" && Number.isFinite(value) ? Number(value.toFixed(digits)) : null
}

// One trial as a record (kept pure so the rules are tested): an
// interruption or a timing fault makes it technical (scored nowhere, never
// repeated); a confirmation after the 8 s (a late timer) counts as the
// deadline; at the deadline the positions set so far are the answer.
export function buildSperlingTrialRecord(input: SprTrialRecordInput): SprTrial {
    const { item, stage, index, end, log, frameMs, fieldFrames, delayFrames, cueFrames } = input
    const timed = stage !== "example" && frameMs !== null && fieldFrames !== null
    const check = timed
        ? checkSperlingPresentation({ delay: item.delay, frameMs: frameMs as number, fieldFrames: fieldFrames as number, delayFrames: delayFrames ?? 0, log })
        : null
    const interruption = end.kind === "technical" ? end.reason : null
    const technical: SprTechnical | null = interruption ?? check?.fault ?? null
    const onset = input.responseOnsetMs
    let confirmMs = end.kind === "confirm" && onset !== null ? input.endMs - onset : null
    let deadline = end.kind === "deadline"
    const responseLimitMs = typeof input.responseLimitMs === "number" && input.responseLimitMs > 0 ? input.responseLimitMs : SPR_TIMING.RESPONSE_LIMIT_MS
    if (stage !== "example" && confirmMs !== null && confirmMs > responseLimitMs) {
        confirmMs = null
        deadline = true
    }
    const targets = targetsOf(item)
    const answers = Array.from({ length: targets.length }, (_, slot) => {
        const value = input.answers[slot]
        return typeof value === "string" ? value : ""
    })
    const slotScores = scoreSlots(targets, answers)
    const fieldOnset = log.onsets.field
    const difference = (from: SprSequenceStep, to: SprSequenceStep) => {
        const start = log.onsets[from]
        const stop = log.onsets[to]
        return typeof start === "number" && typeof stop === "number" ? Number((stop - start).toFixed(1)) : null
    }
    return {
        kind: "trial",
        delay: item.delay,
        row: item.row,
        shift: item.shift,
        letters: item.letters,
        stage,
        isPractice: stage !== "main",
        trialIndex: index,
        block: stage === "main" ? Math.floor(index / SPR_STRUCTURE.TRIALS_PER_BLOCK) + 1 : 0,
        delayMs: delayMsOf(item.delay),
        targets,
        responded: input.responded,
        answers,
        slotScores,
        score: slotScores.reduce((sum, value) => sum + value, 0),
        deadline: technical === null && deadline,
        responseLimitMs,
        confirmMs: technical === null && confirmMs !== null ? Math.round(confirmMs) : null,
        technical,
        layoutChangedInResponse: input.layoutChangedInResponse,
        inputMethod: input.inputMethod,
        frameMs: timed ? rounded(frameMs, 3) : null,
        fieldFrames: timed ? fieldFrames : null,
        fieldPlannedMs: check?.field ? rounded(check.field.plannedMs, 1) : null,
        fieldMs: check?.field ? rounded(check.field.measuredMs, 1) : null,
        fieldLongestMs: check?.field ? rounded(check.field.longestIntervalMs, 1) : null,
        fieldIntervals: timed && typeof fieldOnset === "number" ? (log.intervals.field ?? []).map((value) => Number(value.toFixed(2))) : [],
        delayFrames: timed ? (item.delay === "delayed" ? delayFrames : 0) : null,
        cueOnsetPlannedMs: check ? rounded(check.cueOnsetPlannedMs, 1) : null,
        cueOnsetMs: check ? rounded(check.cueOnsetMs, 1) : null,
        cueFrames: timed ? cueFrames : null,
        cueMs: check ? rounded(check.cueMs, 1) : null,
        fixationMs: timed ? difference("fixation", "field") : null,
        timestampIso: input.timestampIso
    }
}

export type SprOutcome = "valid" | "technical"

export function outcomeOf(trial: Pick<SprTrial, "technical">): SprOutcome {
    return trial.technical === null ? "valid" : "technical"
}

// --- compact codes --------------------------------------------------------------
//
// The class CSV rebuilds every field from the two base orders and the plan:
// trialPlan "I07|D12|…" (the delay, I immediate or D delayed, and the shift
// 00-17: the field holds the base order's entries shift + p, the queried row
// is shift mod 3), responses "BK?_|…" (four characters per trial: the
// letter, ? for Don't know, _ for an empty position; xxxx when the answer
// phase was never shown; no cell starts with "-", which a spreadsheet would
// read as a formula), validity (one character per trial: v valid, e
// valid with the 8 s passed, r valid with a change of the window size, the
// zoom or the orientation while the answer was due, R the same with the
// 8 s passed, h hidden page, g window size or orientation changed, z zoom
// or pinch zoom changed, f a frame interval over 1.5 median frames in the
// field or at the cue switch, d the field's duration more than one median
// frame off, c the cue's onset more than one median frame off) and
// confirmTimes (ms from the answer phase's onset, x without a
// confirmation).

const TECHNICAL_CODES: Record<SprTechnical, string> = {
    hidden: "h",
    width: "g",
    stage: "g",
    orientation: "g",
    zoom: "z",
    pinch: "z",
    frameStall: "f",
    durationDeviation: "d",
    cueOnset: "c"
}

export function planCodeOf(trial: Pick<SprTrial, "delay" | "shift">): string {
    const shift = typeof trial.shift === "number" ? String(trial.shift).padStart(2, "0") : "xx"
    return `${trial.delay === "immediate" ? "I" : "D"}${shift}`
}

// four characters per trial (three in a 3 x 3 field); x for each position
// when the answer phase was never shown
export function responseCodeOf(trial: Pick<SprTrial, "responded" | "answers">): string {
    const slots = Math.max(1, trial.answers.length)
    if (!trial.responded) return "x".repeat(slots)
    return Array.from({ length: slots }, (_, index) => {
        const value = trial.answers[index] ?? ""
        return value === "" ? "_" : value
    }).join("")
}

export function validityCodeOf(trial: Pick<SprTrial, "technical" | "deadline" | "layoutChangedInResponse">): string {
    if (trial.technical !== null) return TECHNICAL_CODES[trial.technical] ?? "t"
    // the view changed while the answer was due: still valid, but marked
    if (trial.layoutChangedInResponse) return trial.deadline ? "R" : "r"
    return trial.deadline ? "e" : "v"
}

export interface DecodedSprTrial {
    delay: SprDelay
    shift: number
    row: SprRow
    letters: string
    targets: string
    // a letter, "?" or "" per position; null when the answer phase was not shown
    answers: string[] | null
    validity: string
    confirmMs: number | null
}

// the reverse of the codes (the instructor guide documents them): every
// main trial with its rebuilt field
export function decodeSperlingCodes(summary: Record<string, unknown>): DecodedSprTrial[] {
    const text = (key: string) => (typeof summary[key] === "string" ? (summary[key] as string) : "")
    const bases: Record<SprDelay, string> = { immediate: text("baseOrderImmediate"), delayed: text("baseOrderDelayed") }
    const plan = text("trialPlan").length > 0 ? text("trialPlan").split("|") : []
    const responses = text("responses").length > 0 ? text("responses").split("|") : []
    const validity = text("validity")
    const times = text("confirmTimes").length > 0 ? text("confirmTimes").split(",") : []
    // v0.20.9: the letters per row of the run (absent before: 4)
    const columns = summary.rowLength === 3 ? 3 : SPR_STRUCTURE.COLUMNS
    return plan.flatMap((code, index): DecodedSprTrial[] => {
        const match = /^([ID])(\d{2})$/.exec(code)
        if (!match) return []
        const delay: SprDelay = match[1] === "I" ? "immediate" : "delayed"
        const shift = Number(match[2])
        const base = bases[delay]
        if (base.length !== SPR_STRUCTURE.POOL_SIZE || shift >= SPR_STRUCTURE.POOL_SIZE) return []
        const { letters, row } = recipeField(base, shift, columns)
        const response = responses[index] ?? "x".repeat(columns)
        const time = times[index]
        return [{
            delay,
            shift,
            row,
            letters,
            targets: targetsOf({ letters, row }),
            answers: /^x+$/.test(response) ? null : response.split("").map((value) => (value === "_" ? "" : value)),
            validity: validity[index] ?? "",
            confirmMs: time !== undefined && time !== "x" && Number.isFinite(Number(time)) ? Number(time) : null
        }]
    })
}

// --- summary ------------------------------------------------------------------

// skipped: the task was skipped before the main part; displayTooSlow: the
// run ended at the display check; endedEarly: the task was skipped during
// the run; tooFewValid: fewer than 12 technically valid trials in a delay
// or fewer than 3 in a row within a delay
export type SprEffectReason = "skipped" | "displayTooSlow" | "endedEarly" | "tooFewValid"

// the six row rates in the order immediate top, middle, bottom, delayed top, middle, bottom
export const SPR_RATE_KEYS = ["immTopPct", "immMiddlePct", "immBottomPct", "delTopPct", "delMiddlePct", "delBottomPct"] as const

export interface SprSummary {
    // letters at their original position, percent: the unweighted mean of
    // the delay's three row rates (null without a valid trial in a row)
    accImmediatePct: number | null
    accDelayedPct: number | null
    // the headline: immediate minus delayed, percentage points, only with
    // at least 12 valid trials per delay and 3 per row within each delay
    cueAdvantagePp: number | null
    effectReason: SprEffectReason | null
    // per delay and row: correct positions over 4 x the valid trials, percent
    immTopPct: number | null
    immMiddlePct: number | null
    immBottomPct: number | null
    delTopPct: number | null
    delMiddlePct: number | null
    delBottomPct: number | null
    // technically valid main trials per delay (null for a skipped run)
    validImmediate: number | null
    validDelayed: number | null
    // pipe-separated in the order of SPR_RATE_KEYS: valid trials and correct positions
    validByCell: string
    correctByCell: string
    mainTrials: number
    validCount: number
    invalidCount: number
    invalidHidden: number
    invalidGeometry: number
    invalidTiming: number
    // per delay (immediate|delayed): technical failures, fully blank
    // answers and the 8 s passed (both among the valid trials)
    technicalByDelay: string
    blankByDelay: string
    deadlineByDelay: string
    // valid trials whose view (window size, zoom, orientation) changed
    // while the answer was due (validity r or R; they stay valid)
    layoutInResponseCount: number
    // among the valid trials: the 8 s passed, all four positions empty; among
    // their positions: empty, "?"
    deadlineCount: number
    deadlinePct: number | null
    blankCount: number
    emptySlotCount: number
    emptySlotPct: number | null
    dontKnowSlotCount: number
    dontKnowSlotPct: number | null
    // the median confirmation time of the confirmed valid trials
    confirmMsMedian: number | null
    // correct positions in the 6 practice trials (of 24; of 18 in the field
    // with 3 letters per row)
    practiceCorrectSlots: number
    // the frame measurements per segment (practice|block1|block2|block3, the
    // last one that started the segment): median frame in ms and the field's
    // planned frames; refusals of the display check
    frameMs: string
    fieldFrames: string
    slowDisplayCount: number
    // the medians of the measured field duration and of the delayed cue's
    // onset after the field's end (main trials)
    fieldMsMedian: number | null
    delayedCueMsMedian: number | null
    // the compact codes (see above)
    baseOrderImmediate: string
    baseOrderDelayed: string
    trialPlan: string
    responses: string
    validity: string
    confirmTimes: string
    skipped: boolean
    endedEarly: boolean
    // the platform's quality fields, both always 0: the task's own rule (12
    // valid trials per delay, 3 per row) decides; a deadline never removes
    // a trial, so the platform's 50 % timeout gate must never apply
    suspectCount: number
    timeoutRate: number
    seed: number | null
    generatorVersion: string
    devicePixelRatio: number | null
    uiLanguage: string | null
    // v0.20.9: the session's settings (the planned field duration in ms, the
    // time to answer in s, the letters per row)
    fieldMsSetting: number
    answerSeconds: number
    rowLength: number
}

function percentOrNull(numerator: number, denominator: number): number | null {
    return denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : null
}

function joinPipe(values: ReadonlyArray<number | null>): string {
    return values.map((value) => (value === null || !Number.isFinite(value) ? "x" : String(value))).join("|")
}

// a pipe string of numbers back into numbers (null for x or garbage)
export function sprParsePipe(value: unknown, length: number): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "" || part === "x") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

export interface SprCellScore {
    delay: SprDelay
    row: SprRow
    valid: number
    correct: number
    // correct positions over 4 (or 3) x the valid trials, percent (unrounded)
    rate: number | null
}

export function scoreCells(main: readonly SprTrial[]): SprCellScore[] {
    return SPR_DELAYS.flatMap((delay) => SPR_ROWS.map((row) => {
        const valid = main.filter((trial) => trial.delay === delay && trial.row === row && outcomeOf(trial) === "valid")
        const correct = valid.reduce((sum, trial) => sum + trial.score, 0)
        const positions = valid.reduce((sum, trial) => sum + trial.slotScores.length, 0)
        return { delay, row, valid: valid.length, correct, rate: positions > 0 ? (correct / positions) * 100 : null }
    }))
}

// the evaluability rule of the specification
export function isEvaluable(cells: readonly Pick<SprCellScore, "delay" | "valid">[]): boolean {
    return SPR_DELAYS.every((delay) => {
        const ofDelay = cells.filter((cell) => cell.delay === delay)
        const total = ofDelay.reduce((sum, cell) => sum + cell.valid, 0)
        return total >= SPR_THRESHOLDS.MIN_VALID_PER_DELAY && ofDelay.length === SPR_STRUCTURE.ROWS && ofDelay.every((cell) => cell.valid >= SPR_THRESHOLDS.MIN_VALID_PER_ROW)
    })
}

// the accuracy of a delay: the unweighted mean of its three row rates
export function delayAccuracy(cells: readonly SprCellScore[], delay: SprDelay): number | null {
    const rates = cells.filter((cell) => cell.delay === delay).map((cell) => cell.rate)
    if (rates.length !== SPR_STRUCTURE.ROWS || rates.some((rate) => rate === null)) return null
    return (rates as number[]).reduce((sum, rate) => sum + rate, 0) / rates.length
}

function finiteMedian(values: Array<number | null>, digits: number): number | null {
    const numbers = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    return roundOrNull(medianOrNull(numbers), digits)
}

export function computeSperlingSummary(records: readonly SprRecord[]): SprSummary {
    const end = records.find(isSprEndRecord) ?? null
    // the settings the run recorded; records without them come from the 1.0
    // runner (a page loaded before v0.20.9), which always ran the standard
    // whatever the session's settings, so never the session's config
    const settings = end?.settings ? validateSperlingConfig(end.settings) : SPR_DEFAULT_CONFIG
    const trials = records.filter((record): record is SprTrial => !isSprEndRecord(record))
    const main = trials.filter((trial) => trial.stage === "main" && !trial.isPractice)
    const practice = trials.filter((trial) => trial.stage === "practice")
    const skipped = end?.skipped === true && main.length === 0
    const endedEarly = end?.skipped === true && main.length > 0
    const cells = scoreCells(main)
    const evaluable = isEvaluable(cells)
    const accImmediate = roundOrNull(delayAccuracy(cells, "immediate"), 1)
    const accDelayed = roundOrNull(delayAccuracy(cells, "delayed"), 1)
    let effectReason: SprEffectReason | null = null
    if (!evaluable) {
        if (end?.slowDisplay === true) effectReason = "displayTooSlow"
        else if (skipped) effectReason = "skipped"
        else if (endedEarly) effectReason = "endedEarly"
        else effectReason = "tooFewValid"
    }
    // from the two rounded accuracies, so the headline (the mean of these
    // differences), the two plotted class means and the paired panel agree
    const cueAdvantagePp = effectReason === null && accImmediate !== null && accDelayed !== null ? roundOrNull(accImmediate - accDelayed, 1) : null
    const valid = main.filter((trial) => outcomeOf(trial) === "valid")
    const technical = (causes: readonly SprTechnical[]) => main.filter((trial) => trial.technical !== null && causes.includes(trial.technical)).length
    const byDelay = (rows: readonly SprTrial[]) => SPR_DELAYS.map((delay) => rows.filter((trial) => trial.delay === delay).length)
    const blank = valid.filter((trial) => trial.answers.every((value) => value === ""))
    const deadline = valid.filter((trial) => trial.deadline)
    const emptySlots = valid.reduce((sum, trial) => sum + trial.answers.filter((value) => value === "").length, 0)
    const dontKnowSlots = valid.reduce((sum, trial) => sum + trial.answers.filter((value) => value === DONT_KNOW).length, 0)
    const slotCount = valid.reduce((sum, trial) => sum + trial.answers.length, 0)
    // the last accepted measurement of each segment
    const measurement = (segment: SprSegment) => {
        const accepted = (end?.measurements ?? []).filter((entry) => entry.segment === segment && !entry.refused)
        return accepted.length > 0 ? accepted[accepted.length - 1] : null
    }
    const validOfDelay = (delay: SprDelay) => cells.filter((cell) => cell.delay === delay).reduce((sum, cell) => sum + cell.valid, 0)
    return {
        accImmediatePct: accImmediate,
        accDelayedPct: accDelayed,
        cueAdvantagePp,
        effectReason,
        immTopPct: roundOrNull(cells[0].rate, 1),
        immMiddlePct: roundOrNull(cells[1].rate, 1),
        immBottomPct: roundOrNull(cells[2].rate, 1),
        delTopPct: roundOrNull(cells[3].rate, 1),
        delMiddlePct: roundOrNull(cells[4].rate, 1),
        delBottomPct: roundOrNull(cells[5].rate, 1),
        validImmediate: skipped ? null : validOfDelay("immediate"),
        validDelayed: skipped ? null : validOfDelay("delayed"),
        validByCell: cells.map((cell) => cell.valid).join("|"),
        correctByCell: cells.map((cell) => cell.correct).join("|"),
        mainTrials: main.length,
        validCount: valid.length,
        invalidCount: main.length - valid.length,
        invalidHidden: technical(["hidden"]),
        invalidGeometry: technical(["width", "stage", "orientation", "zoom", "pinch"]),
        invalidTiming: technical(["frameStall", "durationDeviation", "cueOnset"]),
        technicalByDelay: byDelay(main.filter((trial) => outcomeOf(trial) === "technical")).join("|"),
        blankByDelay: byDelay(blank).join("|"),
        deadlineByDelay: byDelay(deadline).join("|"),
        layoutInResponseCount: valid.filter((trial) => trial.layoutChangedInResponse).length,
        deadlineCount: deadline.length,
        deadlinePct: percentOrNull(deadline.length, valid.length),
        blankCount: blank.length,
        emptySlotCount: emptySlots,
        emptySlotPct: percentOrNull(emptySlots, slotCount),
        dontKnowSlotCount: dontKnowSlots,
        dontKnowSlotPct: percentOrNull(dontKnowSlots, slotCount),
        confirmMsMedian: finiteMedian(valid.map((trial) => trial.confirmMs), 0),
        practiceCorrectSlots: practice.reduce((sum, trial) => sum + trial.score, 0),
        frameMs: joinPipe(SPR_SEGMENTS.map((segment) => roundOrNull(measurement(segment)?.frameMs ?? null, 2))),
        fieldFrames: joinPipe(SPR_SEGMENTS.map((segment) => measurement(segment)?.fieldFrames ?? null)),
        slowDisplayCount: (end?.measurements ?? []).filter((entry) => entry.refused).length,
        fieldMsMedian: finiteMedian(main.map((trial) => trial.fieldMs), 1),
        delayedCueMsMedian: finiteMedian(main.filter((trial) => trial.delay === "delayed").map((trial) => trial.cueOnsetMs), 1),
        baseOrderImmediate: end?.baseOrderImmediate ?? "",
        baseOrderDelayed: end?.baseOrderDelayed ?? "",
        trialPlan: main.map(planCodeOf).join("|"),
        responses: main.map(responseCodeOf).join("|"),
        validity: main.map(validityCodeOf).join(""),
        confirmTimes: main.map((trial) => (outcomeOf(trial) === "valid" && typeof trial.confirmMs === "number" ? String(Math.min(99999, Math.max(0, Math.round(trial.confirmMs)))) : "x")).join(","),
        skipped,
        endedEarly,
        suspectCount: 0,
        timeoutRate: 0,
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? SPR_GENERATOR_VERSION,
        devicePixelRatio: end?.devicePixelRatio ?? null,
        uiLanguage: end?.uiLanguage ?? null,
        fieldMsSetting: settings.fieldMs,
        answerSeconds: settings.answerSeconds,
        rowLength: settings.rowLength
    }
}

// v0.20.9: the settings a summary names (absent in 1.0 summaries: the standard)
export function sperlingSettingsOf(summary: Record<string, unknown>): SperlingSettings {
    return validateSperlingConfig({ fieldMs: summary.fieldMsSetting, answerSeconds: summary.answerSeconds, rowLength: summary.rowLength })
}

export function isDefaultSperlingSettings(settings: SperlingSettings): boolean {
    return settings.fieldMs === SPR_DEFAULT_CONFIG.fieldMs && settings.answerSeconds === SPR_DEFAULT_CONFIG.answerSeconds && settings.rowLength === SPR_DEFAULT_CONFIG.rowLength
}

// the main trials a run showed per cue time (the tiles' denominators after
// an early end): counted from the trial plan's codes, else the valid plus
// the technically invalid trials of that delay; null where unknown
export function sprTrialsByDelay(summary: Record<string, unknown>): Record<SprDelay, number | null> {
    const plan = typeof summary.trialPlan === "string" && summary.trialPlan.length > 0 ? summary.trialPlan.split("|") : []
    if (plan.length > 0) {
        return {
            immediate: plan.filter((code) => code.startsWith("I")).length,
            delayed: plan.filter((code) => code.startsWith("D")).length
        }
    }
    const technical = sprParsePipe(summary.technicalByDelay, SPR_DELAYS.length)
    const valid = [summary.validImmediate, summary.validDelayed]
    const total = (index: number) => {
        const count = valid[index]
        return typeof count === "number" && Number.isFinite(count) && technical[index] !== null ? count + (technical[index] as number) : null
    }
    return { immediate: total(0), delayed: total(1) }
}

// the personal paragraph's "The task was ended early.": not after the
// display check's sentence, which already says the task ended early
export function showsEndedEarlyLine(summary: Pick<SprSummary, "endedEarly" | "effectReason">): boolean {
    return summary.endedEarly === true && summary.effectReason !== "displayTooSlow"
}

// the six row rates of a summary (null where missing), in the order of SPR_RATE_KEYS
export function rowRatesOf(summary: Record<string, unknown>): Array<number | null> {
    return SPR_RATE_KEYS.map((key) => {
        const value = summary[key]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    })
}

// --- the class view ------------------------------------------------------------

export function hasSperlingAdvantage(summary: Record<string, unknown>): boolean {
    const finite = (key: string) => typeof summary[key] === "number" && Number.isFinite(summary[key] as number)
    return finite("cueAdvantagePp") && finite("accImmediatePct") && finite("accDelayedPct")
}

// how many persons have a positive, zero and negative advantage (the
// neutral description of the direction: no success message)
export function directionCounts(summaries: ReadonlyArray<Record<string, unknown>>): { positive: number; zero: number; negative: number; count: number } {
    const values = summaries.filter(hasSperlingAdvantage).map((summary) => summary.cueAdvantagePp as number)
    return {
        positive: values.filter((value) => value > 0).length,
        zero: values.filter((value) => value === 0).length,
        negative: values.filter((value) => value < 0).length,
        count: values.length
    }
}

// the class mean of the persons' unanswered positions (percent), over every
// counted run with a valid main trial; null without one
export function meanEmptySlotPct(summaries: ReadonlyArray<Record<string, unknown>>): number | null {
    const values = summaries
        .filter((summary) => typeof summary.validCount === "number" && (summary.validCount as number) > 0)
        .map((summary) => summary.emptySlotPct)
        .filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    return values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : null
}

// --- rehearsal ------------------------------------------------------------------

export interface SimulatedSperlingProfile {
    // the chance of a correct letter at a position, per delay
    pImmediate: number
    pDelayed: number
    // of the other positions: "?" and empty
    pDontKnow: number
    pEmpty: number
    deadlineRate: number
    technicalRate: number
}

export function drawSimulatedSperlingProfile(random: () => number): SimulatedSperlingProfile {
    const gauss = () => (random() + random() + random() + random() - 2) * 0.8
    const pImmediate = Math.min(0.92, Math.max(0.3, 0.62 + 0.12 * gauss()))
    // an advantage of about 12 points on average, reversed for some persons
    const pDelayed = Math.min(0.9, Math.max(0.15, pImmediate - (0.12 + 0.09 * gauss())))
    // one simulated person in eight leaves many positions empty
    const sloppy = random() < 0.125
    return {
        pImmediate,
        pDelayed,
        pDontKnow: 0.05 + random() * 0.15,
        pEmpty: sloppy ? 0.25 + random() * 0.2 : random() * 0.06,
        deadlineRate: sloppy ? 0.2 + random() * 0.2 : random() * 0.06,
        technicalRate: random() * 0.03
    }
}

// a complete simulated run: the plan of a fresh seed, every trial answered
// by the profile, recorded as the runner would
export function simulateSperlingRecords(random: () => number, profile: SimulatedSperlingProfile, frameMs = 1000 / 60, extras: Partial<Pick<SprEndRecord, "devicePixelRatio" | "uiLanguage" | "settings">> = {}): SprRecord[] {
    const seed = 1 + Math.min(2147483646, Math.floor(random() * 2147483646))
    const settings = validateSperlingConfig(extras.settings ?? SPR_DEFAULT_CONFIG)
    const plan = buildSperlingPlan(seed, settings.rowLength)
    const responseLimitMs = settings.answerSeconds * 1000
    const fieldFrames = Math.max(1, Math.round(settings.fieldMs / frameMs))
    const delayFrames = Math.max(1, Math.round(SPR_TIMING.LONG_DELAY_MS / frameMs))
    const cueFrames = Math.max(1, Math.round(SPR_TIMING.CUE_MS / frameMs))
    const records: SprRecord[] = []
    const simulate = (item: SprItem, stage: SprStage, index: number): SprTrial => {
        const technical = random() < profile.technicalRate
        const deadline = !technical && random() < profile.deadlineRate
        const targets = targetsOf(item)
        const p = item.delay === "immediate" ? profile.pImmediate : profile.pDelayed
        const answers = targets.split("").map((target) => {
            if (random() < p) return target
            const draw = random()
            if (draw < profile.pEmpty) return ""
            if (draw < profile.pEmpty + profile.pDontKnow) return DONT_KNOW
            const others = SPR_POOL.filter((letter) => letter !== target)
            return others[Math.min(others.length - 1, Math.floor(random() * others.length))]
        })
        // at the deadline the last positions are often still empty
        if (deadline) answers[answers.length - 1] = ""
        const fixation = 1000
        const fieldOnset = fixation + 30 * frameMs
        const fieldOffset = fieldOnset + fieldFrames * frameMs
        const cueOnset = fieldOffset + (item.delay === "delayed" ? delayFrames * frameMs : 0)
        const responseOnset = cueOnset + cueFrames * frameMs
        const confirmMs = 2200 + Math.round(random() * 3800)
        const onsets: SprFrameLog["onsets"] = { fixation, field: fieldOnset, cue: cueOnset, response: responseOnset }
        if (item.delay === "delayed") onsets.blank = fieldOffset
        return buildSperlingTrialRecord({
            item,
            stage,
            index,
            end: technical ? { kind: "technical", reason: "frameStall" } : deadline ? { kind: "deadline" } : { kind: "confirm" },
            answers: technical ? [] : answers.map((value) => (deadline ? value : value === "" ? DONT_KNOW : value)),
            responded: !technical,
            responseOnsetMs: responseOnset,
            endMs: responseOnset + (deadline ? responseLimitMs : confirmMs),
            responseLimitMs,
            frameMs,
            fieldFrames,
            delayFrames,
            cueFrames,
            log: {
                onsets,
                intervals: {
                    field: Array.from({ length: fieldFrames }, () => frameMs),
                    ...(item.delay === "delayed" ? { blank: Array.from({ length: delayFrames }, () => frameMs) } : {}),
                    cue: Array.from({ length: cueFrames }, () => frameMs)
                }
            },
            layoutChangedInResponse: false,
            inputMethod: random() < 0.5 ? "key" : "pointer",
            timestampIso: "2026-10-15T00:00:00.000Z"
        })
    }
    plan.practice.forEach((item, index) => records.push(simulate(item, "practice", index)))
    plan.main.forEach((item, index) => records.push(simulate(item, "main", index)))
    const measurement = (segment: SprSegment): SprMeasurement => ({ segment, frameMs, refreshHz: Number((1000 / frameMs).toFixed(1)), fieldFrames, delayFrames, cueFrames, longIntervals: 0, refused: false })
    records.push({
        kind: "end",
        skipped: false,
        slowDisplay: false,
        seed,
        generatorVersion: plan.generatorVersion,
        baseOrderImmediate: plan.baseOrders.immediate,
        baseOrderDelayed: plan.baseOrders.delayed,
        uiLanguage: extras.uiLanguage ?? "en",
        devicePixelRatio: extras.devicePixelRatio ?? null,
        settings,
        measurements: SPR_SEGMENTS.map(measurement)
    })
    return records
}

// "Simulate class": every synthetic student is a fresh simulated run (its
// own chance of a correct letter per delay, an advantage of the immediate
// cue of about 12 points on average and reversed for some, a few "?",
// empty positions, deadlines and technical failures; one in eight with many
// empty positions), scored by the task's own summary, so the rates, the
// counts, the codes and the headline always agree. The seed's frame
// measurements, pixel ratio and language are kept; a skipped seed stays
// skipped.
export function reconcileSimulatedSperlingSummary(
    _variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const frameMs = sprParsePipe(seed.frameMs, SPR_SEGMENTS.length).find((value): value is number => typeof value === "number" && value > 0) ?? 1000 / 60
    const records = simulateSperlingRecords(random, drawSimulatedSperlingProfile(random), frameMs, {
        devicePixelRatio: typeof seed.devicePixelRatio === "number" ? seed.devicePixelRatio : null,
        uiLanguage: typeof seed.uiLanguage === "string" ? seed.uiLanguage : "en",
        // v0.20.9: the session's settings, as the seed run recorded them
        settings: sperlingSettingsOf(seed)
    })
    const summary = computeSperlingSummary(records) as unknown as Record<string, unknown>
    for (const key of ["frameMs", "fieldFrames"]) {
        if (typeof seed[key] === "string") summary[key] = seed[key]
    }
    return summary
}
