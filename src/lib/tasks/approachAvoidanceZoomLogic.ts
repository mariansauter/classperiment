// Approach–avoidance: word zoom adaptation (approach_avoidance_zoom,
// v0.18.7; version 2.0 in v0.35.0): the run plan, the movement rules, the
// zoom, the trial records, the scoring, the compact trial strings and the
// simulation reconciler, shared by the runner (approach_avoidance_zoom.tsx),
// the presenter (approachAvoidanceZoomPresenter.ts), "Simulate class" and
// the unit tests.
//
// Design: within every person 2 (valence) x 2 (movement). Rule A brings
// positive words closer and moves negative ones away, rule B the reverse;
// the server assigns which rule comes first (ruleOrder AB / BA). The two
// fields lie one above the other and mean the same for everyone: the upper
// field (keys O or E) moves a word away, the lower one (keys M or C) brings
// it closer. Each section holds the 16 main words four times each (64
// trials), so the cells positive/closer (PA) and negative/away (NV) come
// from the rule-A section, positive/away (PV) and negative/closer (NA) from
// the rule-B section, 32 trials each. Orders: one seed per run; per section
// a random order with at most three words of the same valence in a row and
// never the same word twice in a row; per section and practice attempt the
// 8 practice words once (the repeat in a new order, no word repeated across
// the boundary).
//
// The word stays until the first answer, and every answer is followed by
// its movement. A usable time: a technically valid, correct first answer
// from 200 to 2000 ms after the word's frame-stamped onset (both inclusive,
// whole ms rounded down). Wrong movements, answers later than 2000 ms and
// answers under 200 ms (each correct or wrong) and technical failures are
// counted apart per cell; nothing is filled in and there is no error
// penalty. Per person the four cell medians, C = (PA + NV) / 2 (the rule
// that matches: positive closer, negative away), I = (PV + NA) / 2 and the
// contrast delta = I − C in ms. A valid contrast needs all 128 main trials,
// both practices passed and at least 16 usable times in every cell (a
// teaching rule, not a reliability claim); 0 and negative values stay
// valid. The accuracy per cell: correct first answers over the technically
// valid main trials of the cell, whatever their time. A later run on a
// device whose first practice trial already started in this session run is
// a repeat (repeatMarker.ts): kept, left out of the class (qualityExclude).
//
// Up to task version 1.0 the fields lay side by side (F / J, the side of
// "bring closer" drawn per person: approachSide), the word stayed at most
// 1500 ms (then the unchanged word for 200 ms, no movement) and the zoom
// went from 1 to 1.5 or 0.5 in 200 ms.

import type { ResponseMethod } from "./responseFieldsLogic"
import {
    AAZ_GENERATOR_VERSION,
    AAZ_GEOMETRY,
    AAZ_MATERIAL_VERSIONS,
    AAZ_RULE_ORDERS,
    AAZ_STAGE,
    AAZ_STRUCTURE,
    AAZ_THRESHOLDS,
    AAZ_TIMING,
    type AazRuleOrder
} from "./taskMetadata"
import { aazMainValence, aazPracticeValence, type AazLanguage, type AazValence } from "./approachAvoidanceZoomMaterials"
import { medianOrNull } from "./taskMath"
import { arrangeSequence, seededRandom, type SequenceConstraints } from "./taskSequence"

export type AazRule = "A" | "B"
// "approach" brings the word closer (it grows), "avoid" moves it away
export type AazMove = "approach" | "avoid"
// valence x movement: positive/closer, positive/away, negative/closer, negative/away
export type AazCell = "PA" | "PV" | "NA" | "NV"
export const AAZ_CELLS: readonly AazCell[] = ["PA", "PV", "NA", "NV"]
export const AAZ_RULES: readonly AazRule[] = ["A", "B"]

// --- assignment and rules ------------------------------------------------------

export function isAazRuleOrder(value: unknown): value is AazRuleOrder {
    return typeof value === "string" && (AAZ_RULE_ORDERS as readonly string[]).includes(value)
}

export function drawAazRuleOrder(random: () => number = Math.random): AazRuleOrder {
    return random() < 0.5 ? "AB" : "BA"
}

// the rule of section 1 or 2
export function aazRuleOfSection(order: AazRuleOrder, section: 1 | 2): AazRule {
    return (order === "AB") === (section === 1) ? "A" : "B"
}

// the movement the rule asks for
export function aazCorrectMove(rule: AazRule, valence: AazValence): AazMove {
    return (rule === "A") === (valence === "positive") ? "approach" : "avoid"
}

export function aazCellOf(valence: AazValence, move: AazMove): AazCell {
    return `${valence === "positive" ? "P" : "N"}${move === "approach" ? "A" : "V"}` as AazCell
}

// The two fields, one above the other, the same for everyone: the upper
// field (index 0) moves a word away, the lower one (index 1) brings it
// closer. Two key pairs answer at once, O above M for the right hand and E
// above C for the left (key tokens, keys.ts; the runner matches them with
// keyMode "physicalAlso")
export const AAZ_FIELD_KEYS: ReadonlyArray<readonly string[]> = [["o", "e"], ["m", "c"]]
export const AAZ_MOVES_BY_FIELD: readonly AazMove[] = ["avoid", "approach"]

export function aazFieldOfMove(move: AazMove): 0 | 1 {
    return move === "avoid" ? 0 : 1
}

// --- the frame and the zoom ------------------------------------------------------

// The frame's side for the room a screen offers (the runner's working width
// and the height below the sticky header): FRAME_MIN_PX where the area
// just fits (AAZ_STAGE), larger in steps of FRAME_STEP_PX while the whole
// area and a margin still fit, at most FRAME_MAX_PX; FRAME_PX without a
// measurement
export function aazFramePx(roomWidth: number, roomHeight: number): number {
    const { FRAME_PX, FRAME_MIN_PX, FRAME_MAX_PX, FRAME_STEP_PX, FRAME_ROOM_MARGIN_PX, AREA_EXTRA_PX } = AAZ_GEOMETRY
    const byWidth = roomWidth - AREA_EXTRA_PX
    const byHeight = roomHeight - (AAZ_STAGE.height + AAZ_STAGE.chrome.height - FRAME_MIN_PX) - FRAME_ROOM_MARGIN_PX
    const room = Math.min(byWidth, byHeight, FRAME_MAX_PX)
    if (!Number.isFinite(room)) return FRAME_PX
    return Math.max(FRAME_MIN_PX, Math.floor(room / FRAME_STEP_PX) * FRAME_STEP_PX)
}

// what the area needs around a frame of this side (the width never under
// AAZ_STAGE's, the height AAZ_STAGE's for the smallest frame)
export function aazAreaWidth(framePx: number): number {
    return Math.max(AAZ_STAGE.width, framePx + AAZ_GEOMETRY.AREA_EXTRA_PX)
}
export function aazAreaHeight(framePx: number): number {
    return AAZ_STAGE.height + AAZ_STAGE.chrome.height + (framePx - AAZ_GEOMETRY.FRAME_MIN_PX)
}

// the font sizes grow with the frame (24 px and 32 px in the 260 px frame)
export function aazFontPx(framePx: number): number {
    return Number(((AAZ_GEOMETRY.FONT_PX * framePx) / AAZ_GEOMETRY.FRAME_PX).toFixed(2))
}
export function aazFixationFontPx(framePx: number): number {
    return Number(((AAZ_GEOMETRY.FIXATION_FONT_PX * framePx) / AAZ_GEOMETRY.FRAME_PX).toFixed(2))
}

// "Bring closer": the factor at which the word (measured at its normal
// size) fills APPROACH_FILL of the frame's width, and no more than that of
// its height; never under 1. A word that could not be measured gets the
// fallback factor
export function aazApproachScale(framePx: number, wordWidth: number, wordHeight: number): number {
    if (!(wordWidth > 0) || !(wordHeight > 0) || !(framePx > 0)) return AAZ_GEOMETRY.APPROACH_FALLBACK_SCALE
    const fill = framePx * AAZ_GEOMETRY.APPROACH_FILL
    return Number(Math.max(1, Math.min(fill / wordWidth, fill / wordHeight)).toFixed(4))
}

// The scale of the word during the zoom, elapsedMs after its onset: linear
// from 1 to the word's own factor (closer) or to 0.25 (away) over ZOOM_MS,
// held at the end (the centre stays fixed: transform-origin centre)
export function aazZoomScaleAt(move: AazMove, elapsedMs: number, approachScale: number = AAZ_GEOMETRY.APPROACH_FALLBACK_SCALE): number {
    const target = move === "approach" ? approachScale : AAZ_GEOMETRY.AVOID_SCALE
    const progress = Number.isFinite(elapsedMs) ? Math.min(1, Math.max(0, elapsedMs / AAZ_TIMING.ZOOM_MS)) : 0
    return 1 + (target - 1) * progress
}

// --- the plan ------------------------------------------------------------------

// one place of an order: a main word (index 0-15) or a practice word (0-7)
export interface AazItem {
    index: number
    valence: AazValence
}

export interface AazPlan {
    seed: number
    generatorVersion: string
    // per section the practice attempts 1 and 2 (the same eight words, newly ordered)
    practice: [AazItem[][], AazItem[][]]
    // section 1 and section 2, 64 places each
    sections: [AazItem[], AazItem[]]
}

export const AAZ_ORDER_CONSTRAINTS: SequenceConstraints<AazItem> = {
    runs: [{ value: (item) => item.valence, maxRun: AAZ_STRUCTURE.MAX_VALENCE_RUN }],
    noRepeat: [(item) => item.index]
}

function sectionItems(): AazItem[] {
    const items: AazItem[] = []
    for (let repeat = 0; repeat < AAZ_STRUCTURE.REPEATS_PER_WORD; repeat++) {
        for (let index = 0; index < 16; index++) items.push({ index, valence: aazMainValence(index) })
    }
    return items
}

function practiceItems(): AazItem[] {
    return Array.from({ length: AAZ_STRUCTURE.PRACTICE_TRIALS }, (_, index) => ({ index, valence: aazPracticeValence(index) }))
}

function sameOrder(a: readonly AazItem[], b: readonly AazItem[]): boolean {
    return a.length === b.length && a.every((item, index) => item.index === b[index].index)
}

// The whole plan of a run from one seed (independent of the assignment, so
// a reload in the same tab rebuilds it exactly)
export function buildAazPlan(seed: number): AazPlan {
    const random = seededRandom(seed)
    const practiceFor = (): AazItem[][] => {
        const first = arrangeSequence(practiceItems(), AAZ_ORDER_CONSTRAINTS, random)
        let second = arrangeSequence(practiceItems(), AAZ_ORDER_CONSTRAINTS, random, { prefix: first })
        for (let attempt = 0; attempt < 20 && sameOrder(first, second); attempt++) second = arrangeSequence(practiceItems(), AAZ_ORDER_CONSTRAINTS, random, { prefix: first })
        return [first, second]
    }
    const practice1 = practiceFor()
    const section1 = arrangeSequence(sectionItems(), AAZ_ORDER_CONSTRAINTS, random)
    const practice2 = practiceFor()
    const section2 = arrangeSequence(sectionItems(), AAZ_ORDER_CONSTRAINTS, random)
    return { seed, generatorVersion: AAZ_GENERATOR_VERSION, practice: [practice1, practice2], sections: [section1, section2] }
}

// --- records -------------------------------------------------------------------

export type AazStage = "practice" | "main"
// the steps of one trial: the fixation cross, the word (until the first
// answer), the chosen movement (zoom), the empty frame (blank) and the end
// of the trial
export type AazStep = "fixation" | "word" | "zoom" | "blank" | "end"
// why a trial is technically invalid: the page hidden, the window lost the
// focus, the window width, the zoom, the pinch zoom, the orientation or the
// frame-and-fields area changed (from the fixation to the end of the zoom;
// these pause the run), the accepted answer used another input than the
// previous accepted answer (a pause asks to keep one input), or a measured
// fixation or zoom more than 50 ms off its plan (no pause)
export type AazTechnical = "hidden" | "blur" | "width" | "zoom" | "pinch" | "orientation" | "stage" | "inputSwitch" | "timing"
export const AAZ_INTERRUPTIONS: ReadonlySet<AazTechnical> = new Set<AazTechnical>(["hidden", "blur", "width", "zoom", "pinch", "orientation", "stage"])
export type AazInputMethod = ResponseMethod
// the input class of an answer: an activation by assistive technology
// counts with the keys (both come from the keyboard)
export type AazInputClass = "key" | "touch" | "mouse" | "pen"

export function aazInputClass(method: AazInputMethod): AazInputClass {
    if (method === "touch" || method === "mouse" || method === "pen") return method
    return "key"
}

export interface AazTrial {
    kind: "trial"
    stage: AazStage
    isPractice: boolean
    section: 1 | 2
    rule: AazRule
    // 1 or 2 in the practice, null in the main part
    attempt: number | null
    // the place in its list: 0-7 in a practice attempt, 0-63 in a section
    index: number
    // the word: main index 0-15 or practice index 0-7
    wordIndex: number
    valence: AazValence
    correctMove: AazMove
    // the movement chosen (null: the trial was interrupted before an answer)
    move: AazMove | null
    // from the word's frame-stamped onset, whole ms rounded down
    rtMs: number | null
    technical: AazTechnical | null
    inputMethod: AazInputMethod | null
    // new presses of an answer key and touches of a field during the
    // fixation (ignored, counted); a held key never counts
    earlyPresses: number
    // measured durations (frame timestamps, ms) and the frame used for the plan
    fixationMs: number | null
    zoomMs: number | null
    // the zoom's onset after the answer's own time stamp (the time ends before the zoom)
    zoomLagMs: number | null
    frameMs: number | null
    timestampIso: string
}

export interface AazEndRecord {
    kind: "end"
    // completed: all 128 main trials; practiceFailed: a second practice
    // attempt under 6 correct answers ended the run
    endReason: "completed" | "practiceFailed"
    failedRule: AazRule | null
    ruleOrder: AazRuleOrder
    seed: number
    generatorVersion: string
    materialVersion: string
    language: AazLanguage
    // the frame's side in CSS px (the last block's; it changes only after a
    // pause for a changed window)
    framePx: number | null
    // correct first answers per practice attempt, by rule
    practiceCorrect: { A: number[]; B: number[] }
    // the median frame of each measurement (before the practices, the sections and after pauses)
    frameMeasurements: Array<number | null>
    // the pause screens after interruptions and input switches
    pauses: number
    devicePixelRatio: number | null
    // the first practice trial was started on this device in this session run before
    repeat?: boolean
}

export type AazRecord = AazTrial | AazEndRecord

export function isAazEndRecord(record: AazRecord): record is AazEndRecord {
    return (record as AazEndRecord).kind === "end"
}

export type AazTrialEnd =
    | { kind: "answer"; move: AazMove; stamp: number; method: AazInputMethod }
    // an interruption; an answer given before it (during the zoom) is kept, unscored
    | { kind: "technical"; reason: AazTechnical; answer?: { move: AazMove; stamp: number; method: AazInputMethod } | null }

export interface AazTrialRecordInput {
    item: AazItem
    stage: AazStage
    section: 1 | 2
    rule: AazRule
    attempt: number | null
    index: number
    end: AazTrialEnd
    // the frame timestamps at which each step was entered
    onsets: Partial<Record<AazStep, number>>
    frameMs: number | null
    earlyPresses: number
    // the answer's input class differs from the previous accepted answer's
    inputSwitch: boolean
    timestampIso: string
}

const between = (onsets: Partial<Record<AazStep, number>>, from: AazStep, to: AazStep): number | null => {
    const start = onsets[from]
    const stop = onsets[to]
    return typeof start === "number" && typeof stop === "number" && Number.isFinite(start) && Number.isFinite(stop) ? Number((stop - start).toFixed(1)) : null
}

// the measured fixation and zoom against their plan (50 ms)
export function isAazTimingInvalid(fixationMs: number | null, zoomMs: number | null): boolean {
    const off = (measured: number | null, planned: number) => measured !== null && Math.abs(measured - planned) > AAZ_TIMING.TIMING_TOLERANCE_MS
    return off(fixationMs, AAZ_TIMING.FIXATION_MS) || off(zoomMs, AAZ_TIMING.ZOOM_MS)
}

// One trial as a record (pure, so the rules are tested): an interruption
// makes the trial technical (an answer before it stays in the record,
// unscored); an input switch makes it technical, then a phase more than
// 50 ms off its plan; the time is stored in whole ms rounded down, so the
// 200 ms rule on the stored value equals the rule on the measured one, and
// an answer 2000.x ms after the onset is still usable. There is no limit:
// a later answer keeps its time and its movement.
export function buildAazTrialRecord(input: AazTrialRecordInput): AazTrial {
    const { item, stage, end, onsets } = input
    const interruption = end.kind === "technical" ? end.reason : null
    const answer = end.kind === "answer" ? end : end.kind === "technical" ? end.answer ?? null : null
    const wordOnset = onsets.word
    let rt = answer && typeof wordOnset === "number" ? answer.stamp - wordOnset : null
    let move: AazMove | null = answer ? answer.move : null
    if (rt === null || !Number.isFinite(rt) || rt < 0) {
        rt = null
        move = null
    }
    const fixationMs = between(onsets, "fixation", "word")
    const zoomMs = between(onsets, "zoom", "blank")
    const zoomOnset = onsets.zoom
    const technical: AazTechnical | null = interruption
        ?? (input.inputSwitch && move !== null ? "inputSwitch" : null)
        ?? (isAazTimingInvalid(fixationMs, zoomMs) ? "timing" : null)
    return {
        kind: "trial",
        stage,
        isPractice: stage === "practice",
        section: input.section,
        rule: input.rule,
        attempt: stage === "practice" ? input.attempt : null,
        index: input.index,
        wordIndex: item.index,
        valence: item.valence,
        correctMove: aazCorrectMove(input.rule, item.valence),
        move,
        // the nanosecond only absorbs the floating-point remainder of the subtraction
        rtMs: rt === null ? null : Math.floor(rt + 1e-6),
        technical,
        inputMethod: move !== null && answer ? answer.method : null,
        earlyPresses: Math.max(0, Math.round(input.earlyPresses)),
        fixationMs,
        zoomMs,
        zoomLagMs: move !== null && answer && typeof zoomOnset === "number" ? Number((zoomOnset - answer.stamp).toFixed(1)) : null,
        frameMs: input.frameMs === null ? null : Number(input.frameMs.toFixed(3)),
        timestampIso: input.timestampIso
    }
}

export type AazOutcome = "usable" | "wrong" | "timeout" | "fast" | "technical"

// the outcome of a main trial (mutually exclusive): technical; an answer
// later than 2000 ms, correct or wrong ("timeout": the name of version 1.0,
// where it was no answer within the limit; a trial without an answer is
// technical now); an answer under 200 ms (correct or wrong); a wrong
// movement from 200 to 2000 ms; a usable time
export function classifyAazTrial(trial: Pick<AazTrial, "technical" | "move" | "correctMove" | "rtMs">): AazOutcome {
    if (trial.technical !== null) return "technical"
    if (trial.move === null || trial.rtMs === null || trial.rtMs > AAZ_THRESHOLDS.RT_MAX_MS) return "timeout"
    if (trial.rtMs < AAZ_THRESHOLDS.RT_MIN_MS) return "fast"
    if (trial.move !== trial.correctMove) return "wrong"
    return "usable"
}

// a correct first answer on a technically valid trial (for the accuracy:
// a correct answer under 200 ms or over 2000 ms counts)
export function isAazCorrectFirst(trial: Pick<AazTrial, "technical" | "move" | "correctMove" | "rtMs">): boolean {
    return trial.technical === null && trial.move !== null && trial.rtMs !== null && trial.move === trial.correctMove
}

// the practice criterion: a correct first answer within 2000 ms; an
// interrupted practice trial counts as not correct (no replacement); a
// practice trial with a timing deviation or an input switch keeps its answer
export function isAazPracticeCorrect(trial: Pick<AazTrial, "technical" | "move" | "correctMove" | "rtMs">): boolean {
    if (trial.technical !== null && AAZ_INTERRUPTIONS.has(trial.technical)) return false
    return trial.move !== null && trial.rtMs !== null && trial.rtMs <= AAZ_THRESHOLDS.RT_MAX_MS && trial.move === trial.correctMove
}

// the feedback of a practice trial in the empty frame: the other movement
// first, then a correct answer later than 2000 ms
export type AazFeedback = "correct" | "otherMove" | "faster"
export function aazPracticeFeedback(trial: Pick<AazTrial, "move" | "correctMove" | "rtMs">): AazFeedback {
    if (trial.move === null || trial.rtMs === null) return "faster"
    if (trial.move !== trial.correctMove) return "otherMove"
    return trial.rtMs > AAZ_THRESHOLDS.RT_MAX_MS ? "faster" : "correct"
}

export function aazPracticeCorrectCount(trials: readonly AazTrial[], section: 1 | 2, attempt: number): number {
    return trials.filter((trial) => trial.isPractice && trial.section === section && trial.attempt === attempt && isAazPracticeCorrect(trial)).length
}

// --- the compact trial strings ---------------------------------------------------
//
// One section of 64 main trials as one string of 6 characters per trial,
// without separators (384 characters): the word as one hexadecimal digit
// (0-7 the positive main words, 8-f the negative ones, in the material's
// order), the movement chosen (a bring closer, v move away, x none; upper
// case A, V, X for a technically invalid trial) and the time from the
// word's onset in four digits (0000-9999, a longer time is written as 9999;
// ---- without an answer, which only an interrupted trial has). Example:
// 3a0612 is main word 3 (positive), brought closer after 612 ms. Whether
// the movement was correct follows from the section's rule and the word's
// valence. technicalCodes holds one character per main trial in order
// (section 1, then 2): "." technically valid, h page hidden, b window lost
// the focus, g window width, frame area or orientation changed, z zoom or
// pinch zoom changed, t a fixation or zoom more than 50 ms off its plan, i
// another input than the previous answer.

const TECHNICAL_CODES: Record<AazTechnical, string> = { hidden: "h", blur: "b", width: "g", stage: "g", orientation: "g", zoom: "z", pinch: "z", timing: "t", inputSwitch: "i" }

export function aazTrialCode(trial: Pick<AazTrial, "wordIndex" | "move" | "technical" | "rtMs">): string {
    const word = Math.max(0, Math.min(15, Math.round(trial.wordIndex))).toString(16)
    const letter = trial.move === "approach" ? "a" : trial.move === "avoid" ? "v" : "x"
    const rt = trial.move !== null && typeof trial.rtMs === "number" ? String(Math.min(9999, Math.max(0, trial.rtMs))).padStart(4, "0") : "----"
    return `${word}${trial.technical !== null ? letter.toUpperCase() : letter}${rt}`
}

export function aazTechnicalCode(trial: Pick<AazTrial, "technical">): string {
    return trial.technical === null ? "." : TECHNICAL_CODES[trial.technical] ?? "t"
}

export interface DecodedAazTrial {
    wordIndex: number
    move: AazMove | null
    technical: boolean
    rtMs: number | null
}

// the reverse of aazTrialCode (the instructor guide documents the format)
export function decodeAazTrials(text: unknown): DecodedAazTrial[] {
    if (typeof text !== "string" || text.length === 0) return []
    const trials: DecodedAazTrial[] = []
    for (let start = 0; start + 6 <= text.length; start += 6) {
        const match = /^([0-9a-f])([avxAVX])(\d{4}|----)$/.exec(text.slice(start, start + 6))
        if (!match) continue
        const letter = match[2].toLowerCase()
        trials.push({
            wordIndex: parseInt(match[1], 16),
            move: letter === "a" ? "approach" : letter === "v" ? "avoid" : null,
            technical: match[2] !== letter,
            rtMs: match[3] === "----" ? null : Number(match[3])
        })
    }
    return trials
}

// --- summary ---------------------------------------------------------------------

// practiceFailedA / B: the run ended after two practice attempts under rule
// A / B below 6 correct answers; incomplete: fewer than the 128 planned main
// trials; tooFewInCell: fewer than 16 usable times in a cell
export type AazContrastReason = "practiceFailedA" | "practiceFailedB" | "incomplete" | "tooFewInCell"
export type AazInputMode = AazInputClass | "mixed"

export interface AazCellCounts {
    trials: number
    usable: number
    correct: number
    wrong: number
    // answers later than 2000 ms (the name of version 1.0)
    timeout: number
    fast: number
    technical: number
}

export interface AazSummary {
    // the personal contrast I − C in ms (null with the reason when the run
    // does not qualify; 0 and negative values are valid)
    delta: number | null
    // C = (PA + NV) / 2, the matching rule; I = (PV + NA) / 2
    cRt: number | null
    iRt: number | null
    // the cell medians of the usable times (ms)
    paRt: number | null
    pvRt: number | null
    naRt: number | null
    nvRt: number | null
    // correct first answers over the technically valid main trials of the cell (percent)
    paAcc: number | null
    pvAcc: number | null
    naAcc: number | null
    nvAcc: number | null
    validContrast: boolean
    contrastReason: AazContrastReason | null
    complete: boolean
    mainTrials: number
    // per cell, in the order PA|PV|NA|NV; usableByCell (rtByCell up to
    // v0.33.0) is the number of usable times, not the times
    usableByCell: string
    correctByCell: string
    wrongByCell: string
    // answers later than 2000 ms, correct or wrong
    timeoutByCell: string
    fastByCell: string
    technicalByCell: string
    technicalCount: number
    // hidden page or window blur
    invalidHidden: number
    // window width, zoom, pinch zoom, orientation or the frame area
    invalidGeometry: number
    invalidTiming: number
    invalidInputSwitch: number
    earlyPresses: number
    // correct first answers per practice attempt ("5|7"), "" when not reached
    practiceA: string
    practiceB: string
    ruleOrder: AazRuleOrder | null
    // the frame's side in CSS px
    framePx: number | null
    // the input classes of the accepted main answers
    inputMode: AazInputMode | null
    fixationMsMedian: number | null
    zoomMsMedian: number | null
    frameMs: number | null
    pauses: number
    // the material language (= the device language at the start)
    language: AazLanguage | null
    materialVersion: string
    generatorVersion: string
    seed: number | null
    trialsBlock1: string
    trialsBlock2: string
    technicalCodes: string
    repeat: boolean
    qualityExclude: boolean
    // the platform's quality fields, both always 0: the task's own rules decide
    suspectCount: number
    timeoutRate: number
}

export function countAazCell(trials: readonly AazTrial[], cell: AazCell): AazCellCounts {
    const counts: AazCellCounts = { trials: 0, usable: 0, correct: 0, wrong: 0, timeout: 0, fast: 0, technical: 0 }
    for (const trial of trials) {
        if (aazCellOf(trial.valence, trial.correctMove) !== cell) continue
        counts.trials += 1
        counts[classifyAazTrial(trial)] += 1
        if (isAazCorrectFirst(trial)) counts.correct += 1
    }
    return counts
}

function finiteMedian(values: Array<number | null>, digits = 1): number | null {
    const finite = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    const median = medianOrNull(finite)
    return median === null ? null : Number(median.toFixed(digits))
}

// no negative zero in a stored value
function plain(value: number): number {
    return Object.is(value, -0) ? 0 : value
}

const pipe = (values: readonly number[]) => values.join("|")

// a per-cell pipe ("12|13|14|15") as numbers (null where a part is missing)
export function aazParsePipe(value: unknown, length = 4): Array<number | null> {
    const parts = typeof value === "string" && value.length > 0 ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

export function computeAazSummary(records: readonly AazRecord[]): AazSummary {
    const end = records.find(isAazEndRecord) ?? null
    const trials = records.filter((record): record is AazTrial => !isAazEndRecord(record))
    const main = trials.filter((trial) => trial.stage === "main" && !trial.isPractice)
    const counts = Object.fromEntries(AAZ_CELLS.map((cell) => [cell, countAazCell(main, cell)])) as Record<AazCell, AazCellCounts>
    const usableTimes = (cell: AazCell) => main.filter((trial) => aazCellOf(trial.valence, trial.correctMove) === cell && classifyAazTrial(trial) === "usable").map((trial) => trial.rtMs)
    const medians = Object.fromEntries(AAZ_CELLS.map((cell) => [cell, finiteMedian(usableTimes(cell))])) as Record<AazCell, number | null>
    const accuracy = (cell: AazCell) => {
        const valid = counts[cell].trials - counts[cell].technical
        return valid > 0 ? Number(((counts[cell].correct / valid) * 100).toFixed(1)) : null
    }

    const practice = (rule: AazRule): number[] => {
        if (end) return end.practiceCorrect[rule] ?? []
        const attempts = Array.from(new Set(trials.filter((trial) => trial.isPractice && trial.rule === rule).map((trial) => trial.attempt))).filter((attempt): attempt is number => typeof attempt === "number").sort()
        const section = trials.find((trial) => trial.isPractice && trial.rule === rule)?.section ?? 1
        return attempts.map((attempt) => aazPracticeCorrectCount(trials, section, attempt))
    }

    const complete = main.length >= AAZ_STRUCTURE.MAIN_TRIALS
    let contrastReason: AazContrastReason | null = null
    if (end?.endReason === "practiceFailed") contrastReason = end.failedRule === "B" ? "practiceFailedB" : "practiceFailedA"
    else if (!complete) contrastReason = "incomplete"
    else if (AAZ_CELLS.some((cell) => counts[cell].usable < AAZ_THRESHOLDS.MIN_PER_CELL)) contrastReason = "tooFewInCell"

    const half = (a: number | null, b: number | null) => (a !== null && b !== null ? plain(Number(((a + b) / 2).toFixed(2))) : null)
    const cRt = half(medians.PA, medians.NV)
    const iRt = half(medians.PV, medians.NA)
    const validContrast = contrastReason === null && cRt !== null && iRt !== null
    const technical = (reasons: readonly AazTechnical[]) => main.filter((trial) => trial.technical !== null && reasons.includes(trial.technical)).length
    const sectionTrials = (section: 1 | 2) => main.filter((trial) => trial.section === section).sort((a, b) => a.index - b.index)
    const ordered = [...sectionTrials(1), ...sectionTrials(2)]
    const classes = new Set(main.filter((trial) => trial.inputMethod !== null).map((trial) => aazInputClass(trial.inputMethod as AazInputMethod)))
    const frames = (end?.frameMeasurements ?? []).filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    const repeat = end?.repeat === true
    const counted = (field: keyof AazCellCounts) => pipe(AAZ_CELLS.map((cell) => counts[cell][field]))

    return {
        delta: validContrast ? plain(Number(((iRt as number) - (cRt as number)).toFixed(2))) : null,
        cRt,
        iRt,
        paRt: medians.PA,
        pvRt: medians.PV,
        naRt: medians.NA,
        nvRt: medians.NV,
        paAcc: accuracy("PA"),
        pvAcc: accuracy("PV"),
        naAcc: accuracy("NA"),
        nvAcc: accuracy("NV"),
        validContrast,
        contrastReason,
        complete,
        mainTrials: main.length,
        usableByCell: counted("usable"),
        correctByCell: counted("correct"),
        wrongByCell: counted("wrong"),
        timeoutByCell: counted("timeout"),
        fastByCell: counted("fast"),
        technicalByCell: counted("technical"),
        technicalCount: main.filter((trial) => trial.technical !== null).length,
        invalidHidden: technical(["hidden", "blur"]),
        invalidGeometry: technical(["width", "zoom", "pinch", "orientation", "stage"]),
        invalidTiming: technical(["timing"]),
        invalidInputSwitch: technical(["inputSwitch"]),
        earlyPresses: main.reduce((sum, trial) => sum + (Number.isFinite(trial.earlyPresses) ? trial.earlyPresses : 0), 0),
        practiceA: practice("A").join("|"),
        practiceB: practice("B").join("|"),
        ruleOrder: end && isAazRuleOrder(end.ruleOrder) ? end.ruleOrder : null,
        framePx: end && typeof end.framePx === "number" && Number.isFinite(end.framePx) && end.framePx > 0 ? Math.round(end.framePx) : null,
        inputMode: classes.size === 0 ? null : classes.size > 1 ? "mixed" : [...classes][0],
        fixationMsMedian: finiteMedian(main.map((trial) => trial.fixationMs)),
        zoomMsMedian: finiteMedian(main.map((trial) => trial.zoomMs)),
        frameMs: frames.length > 0 ? Number((medianOrNull(frames) as number).toFixed(2)) : null,
        pauses: end ? Math.max(0, Math.round(end.pauses)) : 0,
        language: end?.language === "de" || end?.language === "en" ? end.language : null,
        materialVersion: end?.materialVersion ?? AAZ_MATERIAL_VERSIONS.de,
        generatorVersion: end?.generatorVersion ?? AAZ_GENERATOR_VERSION,
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        trialsBlock1: sectionTrials(1).map(aazTrialCode).join(""),
        trialsBlock2: sectionTrials(2).map(aazTrialCode).join(""),
        technicalCodes: ordered.map(aazTechnicalCode).join(""),
        repeat,
        qualityExclude: repeat,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// the persons of the class comparison: a valid contrast with a value
export function aazQualifies(summary: Record<string, unknown>): boolean {
    return summary.validContrast === true && typeof summary.delta === "number" && Number.isFinite(summary.delta)
}

// --- rehearsal ---------------------------------------------------------------------

export interface SimulatedAazProfile {
    // the person's median time in ms
    baseRt: number
    // I − C in ms (the matching rule faster by this much)
    effect: number
    errorRate: number
    // the share of answers later than 2000 ms
    timeoutRate: number
    fastRate: number
    technicalRate: number
}

export function drawSimulatedAazProfile(random: () => number): SimulatedAazProfile {
    // about one student in twelve answers slowly and often wrongly (too few usable times)
    const careless = random() < 0.08
    const normal = () => (random() + random() + random() + random() - 2) / 0.58
    return {
        baseRt: 560 + random() * 180,
        effect: 22 + normal() * 38,
        errorRate: careless ? 0.4 + random() * 0.15 : 0.02 + random() * 0.06,
        timeoutRate: careless ? 0.12 : random() * 0.01,
        fastRate: random() * 0.015,
        technicalRate: random() * 0.012
    }
}

// a complete simulated run as the runner would record it: a fresh seed's
// plan, every answer drawn from the profile, both practices (a repeat when
// the first attempt stays under 6, the end when the second does)
export function simulateAazRecords(random: () => number, profile: SimulatedAazProfile, ruleOrder: AazRuleOrder, language: AazLanguage = "en", frameMs = 1000 / 60): AazRecord[] {
    const seed = 1 + Math.min(2147483646, Math.floor(random() * 2147483646))
    const plan = buildAazPlan(seed)
    const records: AazRecord[] = []
    const frames = (duration: number) => Math.max(1, Math.ceil((duration - frameMs / 2) / frameMs - 1e-9)) * frameMs
    const simulate = (item: AazItem, stage: AazStage, section: 1 | 2, index: number, attempt: number | null, practiceBoost: number): AazTrial => {
        const rule = aazRuleOfSection(ruleOrder, section)
        const correct = aazCorrectMove(rule, item.valence)
        const cell = aazCellOf(item.valence, correct)
        const matching = cell === "PA" || cell === "NV"
        const fixation = 1000
        const word = fixation + frames(AAZ_TIMING.FIXATION_MS)
        const technical = random() < profile.technicalRate
        const late = !technical && random() < profile.timeoutRate * practiceBoost
        const fast = !technical && !late && random() < profile.fastRate
        const wrong = !technical && random() < profile.errorRate * practiceBoost * (matching ? 0.85 : 1.15)
        const centre = profile.baseRt + (matching ? -profile.effect / 2 : profile.effect / 2)
        const lognormal = Math.exp(Math.log(Math.max(260, centre)) + (random() + random() + random() - 1.5) * 0.32)
        const rt = late
            ? AAZ_THRESHOLDS.RT_MAX_MS + 100 + Math.round(random() * 2500)
            : fast ? 120 + Math.round(random() * 70) : Math.min(AAZ_THRESHOLDS.RT_MAX_MS - 20, Math.max(205, Math.round(lognormal)))
        const move: AazMove = wrong ? (correct === "approach" ? "avoid" : "approach") : correct
        const answerAt = word + rt + 0.4
        const zoom = answerAt + frameMs * 0.6
        const blank = zoom + frames(AAZ_TIMING.ZOOM_MS)
        return buildAazTrialRecord({
            item,
            stage,
            section,
            rule,
            attempt,
            index,
            end: technical
                ? { kind: "technical", reason: random() < 0.5 ? "hidden" : "blur" }
                : { kind: "answer", move, stamp: answerAt, method: "key" },
            onsets: technical ? { fixation, word } : { fixation, word, zoom, blank },
            frameMs,
            earlyPresses: random() < 0.03 ? 1 : 0,
            inputSwitch: false,
            timestampIso: "2026-10-23T00:00:00.000Z"
        })
    }
    const practiceCorrect: { A: number[]; B: number[] } = { A: [], B: [] }
    let failedRule: AazRule | null = null
    for (const section of [1, 2] as const) {
        const rule = aazRuleOfSection(ruleOrder, section)
        let passed = false
        for (let attempt = 1; attempt <= AAZ_STRUCTURE.PRACTICE_ATTEMPTS && !passed; attempt++) {
            const items = plan.practice[section - 1][attempt - 1]
            const trials = items.map((item, index) => simulate(item, "practice", section, index, attempt, attempt === 1 ? 1.2 : 0.8))
            records.push(...trials)
            const correctCount = aazPracticeCorrectCount(trials, section, attempt)
            practiceCorrect[rule].push(correctCount)
            passed = correctCount >= AAZ_STRUCTURE.PRACTICE_PASS
        }
        if (!passed) {
            failedRule = rule
            break
        }
        plan.sections[section - 1].forEach((item, index) => records.push(simulate(item, "main", section, index, null, 1)))
    }
    records.push({
        kind: "end",
        endReason: failedRule ? "practiceFailed" : "completed",
        failedRule,
        ruleOrder,
        seed,
        generatorVersion: plan.generatorVersion,
        materialVersion: AAZ_MATERIAL_VERSIONS[language],
        language,
        framePx: AAZ_GEOMETRY.FRAME_PX,
        practiceCorrect,
        frameMeasurements: [frameMs, frameMs, frameMs, frameMs],
        pauses: 0,
        devicePixelRatio: null
    })
    return records
}

// "Simulate class": every synthetic student is a fresh simulated run (a
// personal speed, a personal contrast varying a lot between persons, a few
// errors, late answers, fast answers and interruptions; about one in twelve
// careless enough to have too few usable times), scored by the task's own
// summary, so the medians, C, I, the contrast, the counts, the reasons and
// the trial strings agree. The rule order is the session's assignment
// (applyAssignmentToSummary has set it on the variant), the material
// language the seed's. A synthetic student is a fresh device, never a
// repeat.
export function reconcileSimulatedApproachAvoidanceZoomSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const ruleOrder = isAazRuleOrder(variant.ruleOrder) ? variant.ruleOrder : drawAazRuleOrder(random)
    const language: AazLanguage = seed.language === "de" ? "de" : "en"
    const frameMs = typeof seed.frameMs === "number" && seed.frameMs > 0 ? seed.frameMs : 1000 / 60
    const records = simulateAazRecords(random, drawSimulatedAazProfile(random), ruleOrder, language, frameMs)
    return computeAazSummary(records) as unknown as Record<string, unknown>
}
