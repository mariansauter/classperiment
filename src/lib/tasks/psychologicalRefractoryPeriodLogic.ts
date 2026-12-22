// Psychological refractory period: two tasks in quick succession
// (psychological_refractory_period, v0.19.4; students see "Shape and
// Arrow"): the pure part shared by the runner
// (psychological_refractory_period.tsx), the presenter
// (psychologicalRefractoryPeriodPresenter.ts), the rehearsal reconciler and
// the unit tests.
//
// A teaching adaptation of the PRP paradigm (Pashler, 1994) with two visual
// two-choice tasks instead of a tone and a picture: a shape (circle or
// square, D or F with the left hand) and, after an SOA of 50, 350, 650 or
// 950 ms, an arrow (left or right, J or K with the right hand), the shape
// always answered first. Within each person: SOA x shape x arrow, with the
// key-arrow compatibility balanced per SOA. 8 practice trials (fixed SOA
// order, each shape x arrow combination twice; one repeat round with new
// combinations), then 80 main trials in two blocks of 40: per block and SOA
// exactly 10 (5 circles / 5 squares, 5 left / 5 right, the combinations
// 3/2/2/3 or 2/3/3/2 drawn per SOA, block 2 the complement), so 5 per SOA x
// shape x arrow overall; at most 3 equal SOAs, 4 equal shapes and 4 equal
// arrow directions in a row, also across the block boundary.
//
// Scoring (the specification): a trial is valid (v) with both answers
// correct, the shape first, 150 <= RT1 <= 2500 ms from the shape's frame,
// 150 <= RT2 <= 3000 ms from the arrow's frame, at least 100 ms between the
// two answers (else g, grouped) and not both by mouse or pen (else e). The
// status precedence: technical (h hidden page > w window change > z size,
// zoom or orientation > u irregular frames in the shape phase) > a (too
// early: RT1 or RT2 under 150 ms, or an arrow key after the shape answer but
// before the arrow) > o (an arrow key before the shape answer) > s (no
// complete answer pair by the deadline, RT1 over 2500 ms or RT2 over
// 3000 ms) > 1 / 2 / b
// (wrong shape key, wrong arrow key, both) > e > g > v. Only v enters the
// medians (per SOA, whole ms, at least 8 valid trials, else missing); no SD
// trimming. The PRP effect = median RT2 at 50 ms minus at 950 ms; the same
// for RT1, and the RT2 drop from 50 to 350 ms; all three only for a complete
// run (not skipped, not ended early, at least 8 valid trials at all four
// SOAs). A missing value is never 0. Numbers: taskMetadata.ts (PRP_*).

import { checkFramedPresentation, FRAME_MS_RANGE, framesForDuration } from "./frameTiming"
import { PRP_GENERATOR_VERSION, PRP_MATERIAL_VERSION, PRP_SOAS, PRP_STRUCTURE, PRP_THRESHOLDS, PRP_TIMING } from "./taskMetadata"
import { arrangeSequence, drawSeed, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"

// --- design ------------------------------------------------------------------------

export type PrpShape = "c" | "s"
export type PrpArrow = "l" | "r"
export type PrpSoaIndex = 0 | 1 | 2 | 3
export type PrpSegment = "practice" | "block1" | "block2"
export const PRP_SEGMENTS: readonly PrpSegment[] = ["practice", "block1", "block2"]
export const PRP_SOA_INDICES: readonly PrpSoaIndex[] = [0, 1, 2, 3]

export interface PrpItem {
    soaIndex: PrpSoaIndex
    shape: PrpShape
    arrow: PrpArrow
}

// the four shape x arrow combinations in a fixed order: circle-left,
// circle-right, square-left, square-right
export const PRP_COMBINATIONS: ReadonlyArray<{ shape: PrpShape; arrow: PrpArrow }> = [
    { shape: "c", arrow: "l" },
    { shape: "c", arrow: "r" },
    { shape: "s", arrow: "l" },
    { shape: "s", arrow: "r" }
]
// a block's counts of the four combinations at one SOA: A = 3/2/2/3, B = 2/3/3/2
export type PrpSplit = "A" | "B"
export const PRP_SPLIT_COUNTS: Record<PrpSplit, readonly number[]> = { A: [3, 2, 2, 3], B: [2, 3, 3, 2] }

export function otherSplit(split: PrpSplit): PrpSplit {
    return split === "A" ? "B" : "A"
}

// the planned SOA of an index in nominal ms
export function prpSoaMs(soaIndex: number): number {
    return PRP_SOAS[soaIndex] ?? PRP_SOAS[0]
}

// key-arrow compatibility: the shape key's place (D left, F right of the
// left pair) and the arrow's direction agree for circle + left and square + right
export function isPrpCompatible(item: Pick<PrpItem, "shape" | "arrow">): boolean {
    return (item.shape === "c" && item.arrow === "l") || (item.shape === "s" && item.arrow === "r")
}

// at most 3 equal SOAs, 4 equal shapes and 4 equal arrow directions in a row
export const PRP_SEQUENCE_CONSTRAINTS: SequenceConstraints<PrpItem> = {
    runs: [
        { value: (item) => item.soaIndex, maxRun: PRP_STRUCTURE.MAX_SOA_RUN },
        { value: (item) => item.shape, maxRun: PRP_STRUCTURE.MAX_SHAPE_RUN },
        { value: (item) => item.arrow, maxRun: PRP_STRUCTURE.MAX_ARROW_RUN }
    ]
}

// The 40 items of a block: per SOA 10, the four combinations counted by the
// block's split of that SOA (block 1: the drawn split, block 2: its complement)
export function prpBlockItems(splits: readonly PrpSplit[], block: 1 | 2): PrpItem[] {
    const items: PrpItem[] = []
    PRP_SOA_INDICES.forEach((soaIndex) => {
        const split = block === 1 ? splits[soaIndex] ?? "A" : otherSplit(splits[soaIndex] ?? "A")
        PRP_COMBINATIONS.forEach((combination, index) => {
            for (let count = 0; count < PRP_SPLIT_COUNTS[split][index]; count++) items.push({ soaIndex, shape: combination.shape, arrow: combination.arrow })
        })
    })
    return items
}

// One practice round: the fixed SOA order, each combination twice at places
// drawn from the round's own random source
export function prpPracticeRound(random: () => number): PrpItem[] {
    const combinations = PRP_COMBINATIONS.flatMap((combination) => [combination, combination])
    for (let index = combinations.length - 1; index > 0; index--) {
        const swap = Math.min(index, Math.floor(random() * (index + 1)))
        ;[combinations[index], combinations[swap]] = [combinations[swap], combinations[index]]
    }
    return PRP_STRUCTURE.PRACTICE_SOA_ORDER.map((soaIndex, index) => ({ soaIndex: soaIndex as PrpSoaIndex, shape: combinations[index].shape, arrow: combinations[index].arrow }))
}

// the whole plan of one run from one seed, drawn by the generator
// PRP_GENERATOR_VERSION in this order: two practice sub-seeds, the split
// sub-seed, then the two block sub-seeds; block 2 with block 1 as the
// prefix of its constraints. A draw that breaks a constraint (practically
// never) takes the next sub-seed.
export interface PrpPlan {
    seed: number
    generatorVersion: string
    // the practice round and the repeat round (same SOA order, new combinations)
    practice: [PrpItem[], PrpItem[]]
    // block 1's split per SOA (block 2 gets the complement)
    splits: PrpSplit[]
    blockSeeds: [number, number]
    blocks: [PrpItem[], PrpItem[]]
}

export function buildPrpPlan(seed: number): PrpPlan {
    const random = seededRandom(seed)
    const practiceSeeds = [drawSeed(random), drawSeed(random)]
    const splitSeed = drawSeed(random)
    let block1Seed = drawSeed(random)
    let block2Seed = drawSeed(random)
    const splitRandom = seededRandom(splitSeed)
    const splits: PrpSplit[] = PRP_SOA_INDICES.map(() => (splitRandom() < 0.5 ? "A" : "B"))
    const practice: [PrpItem[], PrpItem[]] = [prpPracticeRound(seededRandom(practiceSeeds[0])), prpPracticeRound(seededRandom(practiceSeeds[1]))]
    let block1 = arrangeSequence(prpBlockItems(splits, 1), PRP_SEQUENCE_CONSTRAINTS, seededRandom(block1Seed))
    for (let attempt = 0; attempt < 20 && !satisfiesConstraints(block1, PRP_SEQUENCE_CONSTRAINTS); attempt++) {
        block1Seed = drawSeed(random)
        block1 = arrangeSequence(prpBlockItems(splits, 1), PRP_SEQUENCE_CONSTRAINTS, seededRandom(block1Seed))
    }
    let block2 = arrangeSequence(prpBlockItems(splits, 2), PRP_SEQUENCE_CONSTRAINTS, seededRandom(block2Seed), { prefix: block1 })
    for (let attempt = 0; attempt < 20 && !satisfiesConstraints(block2, PRP_SEQUENCE_CONSTRAINTS, block1); attempt++) {
        block2Seed = drawSeed(random)
        block2 = arrangeSequence(prpBlockItems(splits, 2), PRP_SEQUENCE_CONSTRAINTS, seededRandom(block2Seed), { prefix: block1 })
    }
    return { seed, generatorVersion: PRP_GENERATOR_VERSION, practice, splits, blockSeeds: [block1Seed, block2Seed], blocks: [block1, block2] }
}

// the item of a segment's trial (practice: round 1 or 2)
export function prpPlanItem(plan: PrpPlan, segment: PrpSegment, index: number, round = 1): PrpItem | null {
    if (segment === "practice") return plan.practice[round === 2 ? 1 : 0][index] ?? null
    return plan.blocks[segment === "block1" ? 0 : 1][index] ?? null
}

// --- frames ------------------------------------------------------------------------

// the planned whole frames of the four SOAs at a measured median frame
// (60 Hz: 3/21/39/57, 120 Hz: 6/42/78/114)
export function prpSoaFramesFor(frameMs: number): number[] {
    return PRP_SOAS.map((soa) => framesForDuration(soa, frameMs))
}

// the planned SOA of a trial: its frames times the median frame, whole ms
export function prpPlannedSoaMs(frames: number, frameMs: number): number {
    return Math.round(frames * frameMs)
}

// the steps of a trial's frame sequence (useFrameTiming): the fixation for
// 500 ms, the shape for the planned SOA frames, the arrow for 3000 ms and the
// open deadline step, whose entry ends a trial still running
export type PrpSequenceStep = "fixation" | "s1" | "s2" | "deadline"

export interface PrpFrameLog {
    onsets: Partial<Record<PrpSequenceStep, number>>
    intervals: Partial<Record<PrpSequenceStep, number[]>>
}

// u: irregular frames in the shape phase (an interval over 1.5 median frames,
// or the measured SOA more than one frame off its plan); a shape phase that a
// trial end cut short is judged on its intervals only
export function prpFrameFault(log: PrpFrameLog, soaFrames: number, frameMs: number): boolean {
    const onset = log.onsets.s1
    if (typeof onset !== "number" || !Number.isFinite(onset)) return false
    const check = checkFramedPresentation({ frames: soaFrames, frameMs, onsetMs: onset, offsetMs: log.onsets.s2, intervals: log.intervals.s1 ?? [] })
    return check.fault !== null
}

// --- trials ------------------------------------------------------------------------

export type PrpShapeKey = "d" | "f"
export type PrpArrowKey = "j" | "k"
export type PrpKey = PrpShapeKey | PrpArrowKey
// the four answer fields in the order of the keys D, F, J, K
export const PRP_KEYS: readonly PrpKey[] = ["d", "f", "j", "k"]
export type PrpInputMethod = "key" | "touch" | "mouse" | "pen" | "assistive"
export const PRP_INPUT_METHODS: readonly PrpInputMethod[] = ["key", "touch", "mouse", "pen", "assistive"]
const INPUT_CODES: Record<PrpInputMethod, string> = { key: "k", touch: "t", mouse: "m", pen: "p", assistive: "x" }
export type PrpStatus = "v" | "1" | "2" | "b" | "o" | "g" | "s" | "a" | "e" | "h" | "w" | "z" | "u"
export type PrpInterruption = "h" | "w" | "z"
export const PRP_TECHNICAL: readonly PrpStatus[] = ["h", "w", "z", "u"]

export function isShapeKey(key: PrpKey): key is PrpShapeKey {
    return key === "d" || key === "f"
}

export function correctShapeKey(shape: PrpShape): PrpShapeKey {
    return shape === "c" ? "d" : "f"
}

export function correctArrowKey(arrow: PrpArrow): PrpArrowKey {
    return arrow === "l" ? "j" : "k"
}

// one press: the key or field, how, and the event's own time (performance.now base)
export interface PrpPress {
    key: PrpKey
    method: PrpInputMethod
    stamp: number
}

// what the runner saw of one trial: the frame stamps of the shape (t1) and the
// arrow (t2, null when it was never drawn), the first shape answer from t1
// (R1), the arrow press that ended the trial and how it counted (answer = R2;
// order = before R1; early = after R1 but before t2), an interruption from the
// fixation's onset to the end (h, w, z), and the frame log
export interface PrpObservation {
    t1: number | null
    t2: number | null
    r1: PrpPress | null
    arrow: PrpPress | null
    arrowRole: "answer" | "order" | "early" | null
    interruption: PrpInterruption | null
    log: PrpFrameLog
}

// --- the two openings of a trial -----------------------------------------------------
//
// The answer fields (useResponseFields) give one answer per opening. A trial
// needs two answers from two field sets with two onsets, so the runner opens
// them twice: opening A from the shape's frame (t1), opening B from the
// arrow's frame (t2). The first press in A decides: a shape key is R1 (when
// the arrow is already on screen, B opens at once with t2, so the next press
// is classified against B), an arrow key an order error. After R1 and before
// the arrow's frame A is answered: a further shape key is only counted, an
// arrow key ends the trial as too early. In B an arrow key is R2; a shape key
// is only counted and B opens again with the same values. A press before an
// opening's onset (the hook's "early"): during the fixation or stamped before
// t1 it is counted as an early press; stamped before t2 while B is open, an
// arrow key is too early and a shape key extra. Presses at or after an
// opening's end (the hook's "late") are ignored: the deadline frame ends the
// trial. Pure, so the rules are tested; the runner applies the result.

export type PrpOpening = "none" | "A" | "A-answered" | "B"

export interface PrpAnswerState {
    opening: PrpOpening
    t1: number | null
    t2: number | null
    r1: PrpPress | null
    arrow: PrpPress | null
    arrowRole: "answer" | "order" | "early" | null
    early: number
    extra: number
}

export function prpInitialAnswerState(): PrpAnswerState {
    return { opening: "none", t1: null, t2: null, r1: null, arrow: null, arrowRole: null, early: 0, extra: 0 }
}

export interface PrpAnswerStep {
    state: PrpAnswerState
    // how the trial ends now (null: it goes on)
    end: "answer" | "order" | "early" | null
    // open the arrow's window from this onset (B, or B again)
    openArrowWindow: number | null
}

// the shape's frame: opening A from t1
export function prpOnShapeFrame(state: PrpAnswerState, t1: number): PrpAnswerStep {
    return { state: { ...state, t1, opening: "A" }, end: null, openArrowWindow: null }
}

// the arrow's frame: B opens now when the shape was answered before it
export function prpOnArrowFrame(state: PrpAnswerState, t2: number): PrpAnswerStep {
    if (state.opening === "A-answered") return { state: { ...state, t2, opening: "B" }, end: null, openArrowWindow: t2 }
    return { state: { ...state, t2 }, end: null, openArrowWindow: null }
}

// one press as the answer fields classified it against the live opening
export function prpOnPress(state: PrpAnswerState, outcome: "answer" | "extra" | "early", key: PrpKey, method: PrpInputMethod, stamp: number): PrpAnswerStep {
    const shape = isShapeKey(key)
    const unchanged = { state, end: null, openArrowWindow: null }
    if (outcome === "answer") {
        if (state.opening === "A") {
            if (shape) {
                const r1: PrpPress = { key, method, stamp }
                return state.t2 !== null
                    ? { state: { ...state, r1, opening: "B" }, end: null, openArrowWindow: state.t2 }
                    : { state: { ...state, r1, opening: "A-answered" }, end: null, openArrowWindow: null }
            }
            return { state: { ...state, arrow: { key, method, stamp }, arrowRole: "order" }, end: "order", openArrowWindow: null }
        }
        if (state.opening === "B") {
            if (shape) return { state: { ...state, extra: state.extra + 1 }, end: null, openArrowWindow: state.t2 }
            return { state: { ...state, arrow: { key, method, stamp }, arrowRole: "answer" }, end: "answer", openArrowWindow: null }
        }
        return unchanged
    }
    if (outcome === "extra") {
        if (state.opening !== "A-answered") return unchanged
        if (shape) return { state: { ...state, extra: state.extra + 1 }, end: null, openArrowWindow: null }
        // stamped before the arrow's frame: its time is no RT2
        return { state: { ...state, arrow: { key, method, stamp: Number.NaN }, arrowRole: "early" }, end: "early", openArrowWindow: null }
    }
    // early: before the opening's onset
    if (state.opening === "none" || state.opening === "A") return { state: { ...state, early: state.early + 1 }, end: null, openArrowWindow: null }
    if (state.opening !== "B") return unchanged
    if (shape) return { state: { ...state, extra: state.extra + 1 }, end: null, openArrowWindow: null }
    return { state: { ...state, arrow: { key, method, stamp: Number.NaN }, arrowRole: "early" }, end: "early", openArrowWindow: null }
}

export interface PrpTrial {
    kind: "trial"
    segment: PrpSegment
    // a practice trial: the platform's trial count (countCompletedTrials, the
    // result page's "Trials" and quality.completedTrials) leaves it out
    isPractice: boolean
    // 1 or 2 in the practice, 0 in the main part
    round: number
    // 0-based within its segment's plan
    index: number
    soaIndex: PrpSoaIndex
    shape: PrpShape
    arrow: PrpArrow
    status: PrpStatus
    // R1 (d / f) and the arrow key (R2, or the key that ended the trial as o or a)
    a1: PrpShapeKey | null
    a2: PrpArrowKey | null
    m1: PrpInputMethod | null
    m2: PrpInputMethod | null
    // whole ms: R1 from t1; the arrow key from t2 (only when the arrow was
    // drawn and the press came from t2 on); the measured SOA t2 - t1; R2 - R1
    rt1: number | null
    rt2: number | null
    soaMs: number | null
    iriMs: number | null
    // the measurement the trial ran with
    frameMs: number | null
    soaFrames: number
    plannedSoaMs: number
    // presses during the fixation (ignored), further shape presses after R1 (ignored)
    earlyPresses: number
    extraPresses: number
}

function whole(value: number): number {
    const rounded = Math.round(value)
    return rounded === 0 ? 0 : rounded
}

// The status and the times of one trial (pure, so the rules are tested): the
// specification's precedence technical (h > w > z > u) > a > o > s > 1/2/b > e > g > v
export function classifyPrpTrial(item: Pick<PrpItem, "shape" | "arrow">, observation: Omit<PrpObservation, "log">, frameFault = false): { status: PrpStatus; rt1: number | null; rt2: number | null; soaMs: number | null; iriMs: number | null } {
    const { t1, t2, r1, arrow, arrowRole, interruption } = observation
    const rt1 = r1 && t1 !== null ? Math.max(0, whole(r1.stamp - t1)) : null
    const rt2 = arrow && t2 !== null && arrow.stamp >= t2 ? Math.max(0, whole(arrow.stamp - t2)) : null
    const soaMs = t1 !== null && t2 !== null ? Math.max(0, whole(t2 - t1)) : null
    const r2 = arrowRole === "answer" ? arrow : null
    const iriMs = r1 && r2 ? whole(r2.stamp - r1.stamp) : null
    const times = { rt1, rt2, soaMs, iriMs }
    if (interruption) return { status: interruption, ...times }
    if (frameFault) return { status: "u", ...times }
    const early = (rt1 !== null && rt1 < PRP_THRESHOLDS.MIN_RT_MS)
        || arrowRole === "early"
        || (r2 !== null && rt2 !== null && rt2 < PRP_THRESHOLDS.MIN_RT_MS)
    if (early) return { status: "a", ...times }
    if (arrowRole === "order") return { status: "o", ...times }
    if (!r1 || !r2 || rt1 === null || rt2 === null || rt1 > PRP_THRESHOLDS.MAX_RT1_MS || rt2 > PRP_THRESHOLDS.MAX_RT2_MS) return { status: "s", ...times }
    const shapeWrong = r1.key !== correctShapeKey(item.shape)
    const arrowWrong = r2.key !== correctArrowKey(item.arrow)
    if (shapeWrong && arrowWrong) return { status: "b", ...times }
    if (shapeWrong) return { status: "1", ...times }
    if (arrowWrong) return { status: "2", ...times }
    if (isPointer(r1.method) && isPointer(r2.method)) return { status: "e", ...times }
    if (iriMs !== null && iriMs < PRP_THRESHOLDS.GROUPING_IRI_MS) return { status: "g", ...times }
    return { status: "v", ...times }
}

// mouse and pen are pointers; touch is not (two thumbs)
export function isPointer(method: PrpInputMethod | null): boolean {
    return method === "mouse" || method === "pen"
}

export interface PrpTrialRecordInput {
    item: PrpItem
    segment: PrpSegment
    round: number
    index: number
    observation: PrpObservation
    frameMs: number | null
    soaFrames: number
    earlyPresses: number
    extraPresses: number
}

// One trial as its record (pure): the frame check of the shape phase (u),
// the classification, the answers as they came. Never replaced.
export function buildPrpTrialRecord(input: PrpTrialRecordInput): PrpTrial {
    const { item, observation } = input
    const frameMs = input.frameMs !== null && Number.isFinite(input.frameMs) && input.frameMs > 0 ? input.frameMs : null
    const fault = observation.interruption === null && prpFrameFault(observation.log, input.soaFrames, frameMs ?? 1000 / 60)
    const classified = classifyPrpTrial(item, observation, fault)
    const arrowKey = observation.arrow && !isShapeKey(observation.arrow.key) ? observation.arrow.key : null
    const shapeKey = observation.r1 && isShapeKey(observation.r1.key) ? observation.r1.key : null
    return {
        kind: "trial",
        segment: input.segment,
        isPractice: input.segment === "practice",
        round: input.segment === "practice" ? input.round : 0,
        index: input.index,
        soaIndex: item.soaIndex,
        shape: item.shape,
        arrow: item.arrow,
        status: classified.status,
        a1: shapeKey,
        a2: arrowKey,
        m1: shapeKey ? observation.r1?.method ?? null : null,
        m2: arrowKey ? observation.arrow?.method ?? null : null,
        rt1: classified.rt1,
        rt2: classified.rt2,
        soaMs: classified.soaMs,
        iriMs: classified.iriMs,
        frameMs: frameMs === null ? null : Number(frameMs.toFixed(3)),
        soaFrames: input.soaFrames,
        plannedSoaMs: prpPlannedSoaMs(input.soaFrames, frameMs ?? 1000 / 60),
        earlyPresses: Math.max(0, Math.round(input.earlyPresses)),
        extraPresses: Math.max(0, Math.round(input.extraPresses))
    }
}

// --- the token of a trial -----------------------------------------------------------
//
// <i><f><p><a1><a2><st><m1><m2>.<rt1>.<rt2>.<soa>: SOA index 0-3, shape c|s,
// arrow l|r, R1 d|f|-, the arrow key j|k|-, the status letter, the inputs of
// a1 and a2 (k key, t touch, m mouse, p pen, x assistive, - none), then RT1,
// RT2 and the measured SOA in whole ms (x when missing), each capped at 9999.
// At most 23 characters; tokens are separated by ";".

function capped(value: number | null): string {
    if (value === null || !Number.isFinite(value)) return "x"
    return String(Math.min(PRP_THRESHOLDS.TIME_CAP_MS, Math.max(0, Math.round(value))))
}

export function prpToken(trial: Pick<PrpTrial, "soaIndex" | "shape" | "arrow" | "a1" | "a2" | "status" | "m1" | "m2" | "rt1" | "rt2" | "soaMs">): string {
    const input = (method: PrpInputMethod | null) => (method ? INPUT_CODES[method] : "-")
    return `${trial.soaIndex}${trial.shape}${trial.arrow}${trial.a1 ?? "-"}${trial.a2 ?? "-"}${trial.status}${input(trial.m1)}${input(trial.m2)}.${capped(trial.rt1)}.${capped(trial.rt2)}.${capped(trial.soaMs)}`
}

export interface DecodedPrpTrial {
    soaIndex: PrpSoaIndex
    shape: PrpShape
    arrow: PrpArrow
    a1: PrpShapeKey | null
    a2: PrpArrowKey | null
    status: PrpStatus
    m1: PrpInputMethod | null
    m2: PrpInputMethod | null
    rt1: number | null
    rt2: number | null
    soaMs: number | null
    // circle + left or square + right
    compatible: boolean
}

const TOKEN_PATTERN = /^([0-3])([cs])([lr])([df-])([jk-])([v12bogsaehwzu])([ktmpx-])([ktmpx-])\.(\d{1,4}|x)\.(\d{1,4}|x)\.(\d{1,4}|x)$/
const INPUT_BY_CODE: Record<string, PrpInputMethod> = { k: "key", t: "touch", m: "mouse", p: "pen", x: "assistive" }

export function decodePrpToken(token: string): DecodedPrpTrial | null {
    const match = TOKEN_PATTERN.exec(token)
    if (!match) return null
    const number = (text: string) => (text === "x" ? null : Number(text))
    const shape = match[2] as PrpShape
    const arrow = match[3] as PrpArrow
    return {
        soaIndex: Number(match[1]) as PrpSoaIndex,
        shape,
        arrow,
        a1: match[4] === "-" ? null : (match[4] as PrpShapeKey),
        a2: match[5] === "-" ? null : (match[5] as PrpArrowKey),
        status: match[6] as PrpStatus,
        m1: INPUT_BY_CODE[match[7]] ?? null,
        m2: INPUT_BY_CODE[match[8]] ?? null,
        rt1: number(match[9]),
        rt2: number(match[10]),
        soaMs: number(match[11]),
        compatible: isPrpCompatible({ shape, arrow })
    }
}

// every main trial of a summary, in presentation order, from trials1 ... trials5
export function decodePrpTrials(summary: Record<string, unknown>, keys: readonly string[] = ["trials1", "trials2", "trials3", "trials4", "trials5"]): DecodedPrpTrial[] {
    const decoded: DecodedPrpTrial[] = []
    for (const key of keys) {
        const text = typeof summary[key] === "string" ? (summary[key] as string) : ""
        if (!text) continue
        for (const token of text.split(";")) {
            const trial = decodePrpToken(token)
            if (trial) decoded.push(trial)
        }
    }
    return decoded
}

// --- records -----------------------------------------------------------------------

export interface PrpMeasurement {
    segment: PrpSegment
    frameMs: number | null
    refreshHz: number | null
    // the planned frames of the four SOAs
    soaFrames: number[]
}

export interface PrpEndRecord {
    kind: "end"
    // "Skip task" on the start screen
    skipped: boolean
    // "End task" confirmed (practice, block1, pause, block2)
    endedEarly: boolean
    abortPhase: string | null
    // a second run on this device in the session run (repeatMarker.ts)
    repeat: boolean
    seed: number
    generatorVersion: string
    materialVersion: string
    uiLanguage: string
    devicePixelRatio: number | null
    // window blurs outside a trial (counted only)
    windowBlurs: number
    // from the runner's start screen to the end, whole seconds
    durationSec: number | null
    measurements: PrpMeasurement[]
}

export type PrpRecord = PrpTrial | PrpEndRecord

export function isPrpEndRecord(record: PrpRecord): record is PrpEndRecord {
    return (record as PrpEndRecord).kind === "end"
}

// --- the summary -------------------------------------------------------------------

export interface PrpSummary {
    // the three differences (whole ms), only for a complete run
    prpEffect: number | null
    rt1Effect: number | null
    rt2Drop: number | null
    // the medians of the valid trials per SOA (whole ms; null under 8 valid)
    rt1Soa50: number | null
    rt1Soa350: number | null
    rt1Soa650: number | null
    rt1Soa950: number | null
    rt2Soa50: number | null
    rt2Soa350: number | null
    rt2Soa650: number | null
    rt2Soa950: number | null
    // "n|n|n|n"
    validBySoa: string
    accT1Pct: number | null
    accT2Pct: number | null
    // "t1/t2|..." whole %, x when missing
    accBySoa: string
    // g / (v + g), whole %
    groupedPct: number | null
    groupedBySoa: string
    orderErrorCount: number
    iriSoa50: number | null
    // per SOA "v|1|2|b|o|g|s|a|e|t" (t = h + w + z + u), the four joined by ";"
    statusBySoa: string
    mainTrials: number
    earlyPresses: number
    extraPresses: number
    windowBlurs: number
    // "k1|k2" (x for a round that did not run)
    practiceCorrect: string
    // per part (practice|block1|block2): the median frame of the last measurement, and its planned SOA frames
    frameMs: string
    soaFrames: string
    // per SOA the median measured SOA over the main trials
    soaMeasuredMedians: string
    // technically invalid main trials "h|w|z|u"
    technicalByCause: string
    // main-part answers "key|touch|mouse|pen|assistive"
    inputMethods: string
    trials1: string
    trials2: string
    trials3: string
    trials4: string
    trials5: string
    trialsPractice: string
    seed: number | null
    generatorVersion: string
    materialVersion: string
    uiLanguage: string
    devicePixelRatio: number | null
    durationSec: number | null
    skipped: boolean
    endedEarly: boolean
    abortPhase: string | null
    repeat: boolean
    qualityExclude: boolean
    // the platform's quality fields, both always 0: the task's own rule decides
    suspectCount: number
    timeoutRate: number
}

// the median of whole ms values, whole ms (null for none)
export function prpMedian(values: readonly number[]): number | null {
    const finite = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b)
    if (finite.length === 0) return null
    const middle = Math.floor(finite.length / 2)
    const median = finite.length % 2 === 1 ? finite[middle] : (finite[middle - 1] + finite[middle]) / 2
    return whole(median)
}

function round1(value: number | null): number | null {
    if (value === null || !Number.isFinite(value)) return null
    const result = Math.round(value * 10) / 10
    return result === 0 ? 0 : result
}

function percent(numerator: number, denominator: number): number | null {
    return denominator > 0 ? whole((numerator / denominator) * 100) : null
}

function pipe(values: ReadonlyArray<number | string | null>): string {
    return values.map((value) => (value === null || (typeof value === "number" && !Number.isFinite(value)) ? "x" : String(value))).join("|")
}

// a "a|b|c" string back into numbers (null for x or garbage)
export function prpParsePipe(value: unknown, length: number): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "" || part === "x") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

// the trials whose R1 counts for the shape accuracy: an R1, none of h, w, z, u, a, o
function countsForShapeAccuracy(trial: Pick<PrpTrial, "a1" | "status">): boolean {
    return trial.a1 !== null && !["h", "w", "z", "u", "a", "o"].includes(trial.status)
}

// the trials whose R2 counts for the arrow accuracy: R1 and R2 in the right
// order, none of h, w, z, u, a (an o trial has no R1)
function countsForArrowAccuracy(trial: Pick<PrpTrial, "a1" | "a2" | "status">): boolean {
    return trial.a1 !== null && trial.a2 !== null && !["h", "w", "z", "u", "a", "o"].includes(trial.status)
}

const STATUS_COLUMNS: ReadonlyArray<readonly PrpStatus[]> = [["v"], ["1"], ["2"], ["b"], ["o"], ["g"], ["s"], ["a"], ["e"], ["h", "w", "z", "u"]]

// the practice trials of one round, the last attempt per place (a trial
// interrupted by h, w or z is shown again and replaces its attempt)
export function prpPracticeRoundTrials(trials: readonly PrpTrial[], round: number): PrpTrial[] {
    const byIndex = new Map<number, PrpTrial>()
    for (const trial of trials) {
        if (trial.segment === "practice" && trial.round === round) byIndex.set(trial.index, trial)
    }
    return [...byIndex.entries()].sort(([a], [b]) => a - b).map(([, trial]) => trial)
}

// the fully correct (valid) trials of a practice round
export function prpPracticeCorrect(trials: readonly PrpTrial[], round: number): number {
    return prpPracticeRoundTrials(trials, round).filter((trial) => trial.status === "v").length
}

export function computePrpSummary(records: readonly PrpRecord[]): PrpSummary {
    const end = records.find(isPrpEndRecord) ?? null
    const trials = records.filter((record): record is PrpTrial => !isPrpEndRecord(record))
    const main = trials.filter((trial) => trial.segment !== "practice")
    const skipped = end?.skipped === true && main.length === 0
    const endedEarly = end?.endedEarly === true
    const repeat = end?.repeat === true
    const bySoa = (soaIndex: number) => main.filter((trial) => trial.soaIndex === soaIndex)
    const valid = (soaIndex: number) => bySoa(soaIndex).filter((trial) => trial.status === "v")
    const minimum = PRP_THRESHOLDS.MIN_VALID_PER_SOA
    const medianOf = (soaIndex: number, key: "rt1" | "rt2" | "iriMs") => {
        const list = valid(soaIndex)
        if (list.length < minimum) return null
        return prpMedian(list.map((trial) => trial[key]).filter((value): value is number => typeof value === "number"))
    }
    const rt1 = PRP_SOA_INDICES.map((soaIndex) => medianOf(soaIndex, "rt1"))
    const rt2 = PRP_SOA_INDICES.map((soaIndex) => medianOf(soaIndex, "rt2"))
    // the three differences only for a complete run with every SOA at its minimum
    const complete = !skipped && !endedEarly && PRP_SOA_INDICES.every((soaIndex) => valid(soaIndex).length >= minimum)
        && rt1.every((value) => value !== null) && rt2.every((value) => value !== null)
    const difference = (a: number | null, b: number | null) => (complete && a !== null && b !== null ? whole(a - b) : null)
    // accuracy
    const shapeTrials = (list: readonly PrpTrial[]) => list.filter(countsForShapeAccuracy)
    const arrowTrials = (list: readonly PrpTrial[]) => list.filter(countsForArrowAccuracy)
    const shapeAccuracy = (list: readonly PrpTrial[]) => {
        const counted = shapeTrials(list)
        return percent(counted.filter((trial) => trial.a1 === correctShapeKey(trial.shape)).length, counted.length)
    }
    const arrowAccuracy = (list: readonly PrpTrial[]) => {
        const counted = arrowTrials(list)
        return percent(counted.filter((trial) => trial.a2 === correctArrowKey(trial.arrow)).length, counted.length)
    }
    const grouped = (list: readonly PrpTrial[]) => {
        const g = list.filter((trial) => trial.status === "g").length
        const v = list.filter((trial) => trial.status === "v").length
        return percent(g, g + v)
    }
    const statusRow = (list: readonly PrpTrial[]) => STATUS_COLUMNS.map((statuses) => list.filter((trial) => statuses.includes(trial.status)).length).join("|")
    // the last measurement of each part
    const measurement = (segment: PrpSegment) => {
        const entries = (end?.measurements ?? []).filter((entry) => entry.segment === segment)
        return entries.length > 0 ? entries[entries.length - 1] : null
    }
    const methodCounts = PRP_INPUT_METHODS.map((method) => main.reduce((sum, trial) => sum + (trial.m1 === method ? 1 : 0) + (trial.m2 === method ? 1 : 0), 0))
    const answers = methodCounts.reduce((sum, count) => sum + count, 0)
    const pointerAnswers = methodCounts[2] + methodCounts[3]
    const mainlyPointer = answers > 0 && pointerAnswers / answers > PRP_THRESHOLDS.POINTER_SHARE_MAX
    const tokens = main.map(prpToken)
    const tokenString = (part: number) => tokens.slice(part * PRP_STRUCTURE.TOKENS_PER_STRING, (part + 1) * PRP_STRUCTURE.TOKENS_PER_STRING).join(";")
    const practiceRounds = [1, 2].map((round) => prpPracticeRoundTrials(trials, round))
    const lastPracticeRound = practiceRounds[1].length > 0 ? practiceRounds[1] : practiceRounds[0]
    const technical = (status: PrpStatus) => main.filter((trial) => trial.status === status).length
    return {
        prpEffect: difference(rt2[0], rt2[3]),
        rt1Effect: difference(rt1[0], rt1[3]),
        rt2Drop: difference(rt2[0], rt2[1]),
        rt1Soa50: rt1[0],
        rt1Soa350: rt1[1],
        rt1Soa650: rt1[2],
        rt1Soa950: rt1[3],
        rt2Soa50: rt2[0],
        rt2Soa350: rt2[1],
        rt2Soa650: rt2[2],
        rt2Soa950: rt2[3],
        validBySoa: PRP_SOA_INDICES.map((soaIndex) => valid(soaIndex).length).join("|"),
        accT1Pct: shapeAccuracy(main),
        accT2Pct: arrowAccuracy(main),
        accBySoa: PRP_SOA_INDICES.map((soaIndex) => `${shapeAccuracy(bySoa(soaIndex)) ?? "x"}/${arrowAccuracy(bySoa(soaIndex)) ?? "x"}`).join("|"),
        groupedPct: grouped(main),
        groupedBySoa: pipe(PRP_SOA_INDICES.map((soaIndex) => grouped(bySoa(soaIndex)))),
        orderErrorCount: technical("o"),
        iriSoa50: medianOf(0, "iriMs"),
        statusBySoa: PRP_SOA_INDICES.map((soaIndex) => statusRow(bySoa(soaIndex))).join(";"),
        mainTrials: main.length,
        earlyPresses: main.reduce((sum, trial) => sum + trial.earlyPresses, 0),
        extraPresses: main.reduce((sum, trial) => sum + trial.extraPresses, 0),
        windowBlurs: Math.max(0, Math.round(end?.windowBlurs ?? 0)),
        practiceCorrect: practiceRounds.map((round) => (round.length > 0 ? String(round.filter((trial) => trial.status === "v").length) : "x")).join("|"),
        frameMs: pipe(PRP_SEGMENTS.map((segment) => {
            const value = measurement(segment)?.frameMs
            return typeof value === "number" && Number.isFinite(value) ? Number(value.toFixed(2)) : null
        })),
        soaFrames: PRP_SEGMENTS.map((segment) => {
            const entry = measurement(segment)
            return entry && entry.soaFrames.length === 4 ? entry.soaFrames.join(",") : "x"
        }).join("|"),
        soaMeasuredMedians: pipe(PRP_SOA_INDICES.map((soaIndex) => {
            const values = bySoa(soaIndex).map((trial) => trial.soaMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value)).sort((a, b) => a - b)
            if (values.length === 0) return null
            const middle = Math.floor(values.length / 2)
            return round1(values.length % 2 === 1 ? values[middle] : (values[middle - 1] + values[middle]) / 2)
        })),
        technicalByCause: [technical("h"), technical("w"), technical("z"), technical("u")].join("|"),
        inputMethods: methodCounts.join("|"),
        trials1: tokenString(0),
        trials2: tokenString(1),
        trials3: tokenString(2),
        trials4: tokenString(3),
        trials5: tokenString(4),
        trialsPractice: lastPracticeRound.map(prpToken).join(";"),
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? PRP_GENERATOR_VERSION,
        materialVersion: end?.materialVersion ?? PRP_MATERIAL_VERSION,
        uiLanguage: end?.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: end?.devicePixelRatio ?? null,
        durationSec: end && typeof end.durationSec === "number" && Number.isFinite(end.durationSec) ? Math.max(0, Math.round(end.durationSec)) : null,
        skipped,
        endedEarly,
        abortPhase: endedEarly ? end?.abortPhase ?? null : null,
        repeat,
        // the task's own rule: a repeat, a skipped or an ended run, and a run
        // answered mostly with the mouse or a pen stay in the CSV and out of
        // the class figures (repeats and pointer runs keep their values)
        qualityExclude: repeat || skipped || endedEarly || mainlyPointer,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- the class view ----------------------------------------------------------------

const finiteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// a person in the class result: a PRP effect and no exclusion (the same
// predicate as distribution.getValue)
export function isPrpEvaluable(summary: Record<string, unknown>): boolean {
    return summary.qualityExclude !== true && finiteNumber(summary.prpEffect)
}

// the share of the main-part answers given with the mouse or a pen (null without answers)
export function prpPointerShare(summary: Record<string, unknown>): number | null {
    const counts = prpParsePipe(summary.inputMethods, 5)
    if (counts.some((value) => value === null)) return null
    const total = (counts as number[]).reduce((sum, value) => sum + value, 0)
    return total > 0 ? ((counts[2] as number) + (counts[3] as number)) / total : null
}

// a run answered mostly with the mouse or a pen (more than 50 %)
export function isPrpPointerRun(summary: Record<string, unknown>): boolean {
    const share = prpPointerShare(summary)
    return share !== null && share > PRP_THRESHOLDS.POINTER_SHARE_MAX
}

// a person's counts per status column (v|1|2|b|o|g|s|a|e|t) at one SOA
export function prpStatusCounts(summary: Record<string, unknown>, soaIndex: number): Array<number | null> {
    const groups = typeof summary.statusBySoa === "string" ? summary.statusBySoa.split(";") : []
    return prpParsePipe(groups[soaIndex] ?? "", 10)
}

// the side table's columns at one SOA: valid, errors (1, 2, b), together (g),
// other (o, s, a, e and the technical t)
export function prpOutcomeColumns(summary: Record<string, unknown>, soaIndex: number): Array<number | null> {
    const counts = prpStatusCounts(summary, soaIndex)
    if (counts.some((value) => value === null)) return [null, null, null, null]
    const [v, one, two, both, order, together, slow, early, pointer, technical] = counts as number[]
    return [v, one + two + both, together, order + slow + early + pointer + technical]
}

// a person's shape or arrow accuracy at one SOA (accBySoa "t1/t2|...")
export function prpAccuracyAt(summary: Record<string, unknown>, soaIndex: number, task: 1 | 2): number | null {
    const parts = typeof summary.accBySoa === "string" ? summary.accBySoa.split("|") : []
    const pair = (parts[soaIndex] ?? "").split("/")
    const text = pair[task - 1]
    if (text === undefined || text === "" || text === "x") return null
    const value = Number(text)
    return Number.isFinite(value) ? value : null
}

// a person's frames per second in one part (frameMs: practice|block1|block2)
export function prpRefreshHz(summary: Record<string, unknown>, part: 0 | 1 | 2): number | null {
    const frameMs = prpParsePipe(summary.frameMs, 3)[part]
    return typeof frameMs === "number" && frameMs > 0 ? 1000 / frameMs : null
}

// a run measured below 50 Hz in any part
export function prpBelowFrameRate(summary: Record<string, unknown>): boolean {
    return ([0, 1, 2] as const).some((part) => {
        const hz = prpRefreshHz(summary, part)
        return hz !== null && hz < PRP_THRESHOLDS.LOW_FRAME_RATE_HZ
    })
}

// the medians and the three differences rebuilt from the tokens alone (the
// guide's decoding; the tests and the browser check compare them with the
// summary); complete = the run's own flags (not skipped, not ended early)
export function recomputePrpFromTokens(summary: Record<string, unknown>): { rt1: Array<number | null>; rt2: Array<number | null>; prpEffect: number | null; rt1Effect: number | null; rt2Drop: number | null } {
    const decoded = decodePrpTrials(summary)
    const valid = (soaIndex: number) => decoded.filter((trial) => trial.soaIndex === soaIndex && trial.status === "v")
    const median = (soaIndex: number, key: "rt1" | "rt2") => {
        const list = valid(soaIndex)
        if (list.length < PRP_THRESHOLDS.MIN_VALID_PER_SOA) return null
        return prpMedian(list.map((trial) => trial[key]).filter((value): value is number => value !== null))
    }
    const rt1 = PRP_SOA_INDICES.map((soaIndex) => median(soaIndex, "rt1"))
    const rt2 = PRP_SOA_INDICES.map((soaIndex) => median(soaIndex, "rt2"))
    const complete = summary.skipped !== true && summary.endedEarly !== true && rt1.every((value) => value !== null) && rt2.every((value) => value !== null)
    const difference = (a: number | null, b: number | null) => (complete && a !== null && b !== null ? whole(a - b) : null)
    return { rt1, rt2, prpEffect: difference(rt2[0], rt2[3]), rt1Effect: difference(rt1[0], rt1[3]), rt2Drop: difference(rt2[0], rt2[1]) }
}

// --- rehearsal ----------------------------------------------------------------------
//
// "Simulate class": every synthetic student is a fresh run of its own plan,
// answered by a central-bottleneck model and scored by the task's own summary:
// RT1 = A1 + B1 + C1 (perception, decision, motor), RT2 = max(A2, A1 + B1 -
// SOA) + B2 + C2, so RT2 falls with a slope near -1 at short SOAs and is flat
// at long ones while RT1 stays flat; some persons group their answers at
// short SOAs, a few errors, order errors at 50 ms, slow and technical trials;
// key or touch answers only (no one-pointer trials). The numbers are
// assumptions for the rehearsal, not literature values.

export interface SimulatedPrpProfile {
    perceptionMs: number
    decision1Ms: number
    decision2Ms: number
    motorMs: number
    noiseSd: number
    tailMean: number
    errorRate: number
    // the chance of a grouped answer pair at 50 ms (less at 350, none later)
    groupingRate: number
    orderErrorRate: number
    technicalRate: number
    input: PrpInputMethod
}

function gaussian(random: () => number): number {
    const u = Math.max(1e-9, random())
    const v = random()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function drawSimulatedPrpProfile(random: () => number): SimulatedPrpProfile {
    const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
    return {
        perceptionMs: clamp(150 + 20 * gaussian(random), 100, 220),
        decision1Ms: clamp(380 + 70 * gaussian(random), 220, 600),
        decision2Ms: clamp(300 + 60 * gaussian(random), 180, 500),
        motorMs: clamp(120 + 20 * gaussian(random), 80, 180),
        noiseSd: clamp(70 + 20 * gaussian(random), 35, 130),
        tailMean: clamp(60 + 25 * gaussian(random), 15, 140),
        errorRate: clamp(0.03 + 0.02 * gaussian(random), 0, 0.12),
        groupingRate: random() < 0.25 ? clamp(0.2 + 0.1 * gaussian(random), 0.05, 0.45) : 0.02,
        orderErrorRate: clamp(0.02 + 0.015 * gaussian(random), 0, 0.08),
        technicalRate: random() < 0.15 ? 0.03 : 0.004,
        input: random() < 0.5 ? "key" : "touch"
    }
}

// a complete simulated run: the plan of a fresh seed, every trial answered by
// the profile and recorded as the runner would (frame logs at an even rate)
export function simulatePrpRecords(
    random: () => number,
    profile: SimulatedPrpProfile,
    frameMs = 1000 / 60,
    extras: { uiLanguage?: string; devicePixelRatio?: number | null } = {}
): PrpRecord[] {
    const seed = drawSeed(random)
    const plan = buildPrpPlan(seed)
    const soaFrames = prpSoaFramesFor(frameMs)
    const records: PrpRecord[] = []
    const jitter = () => profile.noiseSd * gaussian(random) - profile.tailMean * Math.log(Math.max(1e-9, random())) - profile.tailMean
    const simulate = (item: PrpItem, segment: PrpSegment, round: number, index: number): PrpTrial => {
        const frames = soaFrames[item.soaIndex]
        const t1 = 1000
        const t2 = t1 + frames * frameMs
        const log: PrpFrameLog = {
            onsets: { fixation: t1 - PRP_TIMING.FIXATION_MS, s1: t1, s2: t2 },
            intervals: { s1: Array.from({ length: frames }, () => frameMs) }
        }
        const base = { t1, t2, r1: null, arrow: null, arrowRole: null, interruption: null, log } as PrpObservation
        const record = (observation: PrpObservation) => buildPrpTrialRecord({ item, segment, round, index, observation, frameMs, soaFrames: frames, earlyPresses: 0, extraPresses: 0 })
        if (random() < profile.technicalRate) {
            const cause: PrpInterruption = random() < 0.5 ? "h" : "z"
            return record({ ...base, t2: null, interruption: cause, log: { onsets: { s1: t1 }, intervals: { s1: [frameMs] } } })
        }
        const soa = frames * frameMs
        if (item.soaIndex === 0 && random() < profile.orderErrorRate) {
            const arrowKey = random() < 0.5 ? correctArrowKey(item.arrow) : correctArrowKey(item.arrow === "l" ? "r" : "l")
            return record({ ...base, arrow: { key: arrowKey, method: profile.input, stamp: t2 + 280 + 60 * random() }, arrowRole: "order" })
        }
        const shapeWrong = random() < profile.errorRate
        const arrowWrong = random() < profile.errorRate
        const shapeKey: PrpShapeKey = shapeWrong ? (correctShapeKey(item.shape) === "d" ? "f" : "d") : correctShapeKey(item.shape)
        const arrowKey: PrpArrowKey = arrowWrong ? (correctArrowKey(item.arrow) === "j" ? "k" : "j") : correctArrowKey(item.arrow)
        // the bottleneck: the arrow's decision waits for the shape's decision
        const decisionEnd1 = profile.perceptionMs + profile.decision1Ms + 0.6 * jitter()
        let rt1 = Math.max(160, decisionEnd1 + profile.motorMs + 0.4 * jitter())
        const decisionStart2 = Math.max(profile.perceptionMs, decisionEnd1 - soa)
        let rt2 = Math.max(160, decisionStart2 + profile.decision2Ms + profile.motorMs + 0.6 * jitter())
        // grouping: the shape answer waits for the arrow's decision and both come almost together
        const groupChance = item.soaIndex === 0 ? profile.groupingRate : item.soaIndex === 1 ? profile.groupingRate / 3 : 0
        if (random() < groupChance) rt1 = Math.max(rt1, rt2 + soa - (20 + 70 * random()))
        if (rt1 > 2600 || rt2 > 2990) {
            // no complete answer pair before the deadline
            return record({ ...base, r1: rt1 <= 2600 ? { key: shapeKey, method: profile.input, stamp: t1 + rt1 } : null })
        }
        // the arrow answer never before the shape answer
        rt2 = Math.max(rt2, rt1 - soa + 30 + 40 * random())
        return record({ ...base, r1: { key: shapeKey, method: profile.input, stamp: t1 + rt1 }, arrow: { key: arrowKey, method: profile.input, stamp: t2 + rt2 }, arrowRole: "answer" })
    }
    plan.practice[0].forEach((item, index) => records.push(simulate(item, "practice", 1, index)))
    plan.blocks[0].forEach((item, index) => records.push(simulate(item, "block1", 0, index)))
    plan.blocks[1].forEach((item, index) => records.push(simulate(item, "block2", 0, index)))
    const measurement = (segment: PrpSegment): PrpMeasurement => ({ segment, frameMs: Number(frameMs.toFixed(3)), refreshHz: Number((1000 / frameMs).toFixed(1)), soaFrames })
    records.push({
        kind: "end",
        skipped: false,
        endedEarly: false,
        abortPhase: null,
        repeat: false,
        seed,
        generatorVersion: plan.generatorVersion,
        materialVersion: PRP_MATERIAL_VERSION,
        uiLanguage: extras.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: extras.devicePixelRatio ?? null,
        windowBlurs: 0,
        durationSec: Math.round(230 + 40 * random()),
        measurements: PRP_SEGMENTS.map(measurement)
    })
    return records
}

// The reconciler of "Simulate class": a fresh complete run per synthetic
// student (see above), scored by the task's own summary, so the medians, the
// statuses and the tokens always agree. The seed's interface language, frame
// time (only inside 2 to 100 ms) and pixel ratio are kept; a skipped seed
// stays skipped.
export function reconcileSimulatedPrpSummary(_variant: Record<string, unknown>, seed: Record<string, unknown>, random: () => number): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    const frameMs = prpParsePipe(seed.frameMs, 3).find((value): value is number => typeof value === "number" && value >= FRAME_MS_RANGE.min && value <= FRAME_MS_RANGE.max) ?? 1000 / 60
    const records = simulatePrpRecords(random, drawSimulatedPrpProfile(random), frameMs, {
        uiLanguage: seed.uiLanguage === "de" ? "de" : "en",
        devicePixelRatio: typeof seed.devicePixelRatio === "number" ? seed.devicePixelRatio : null
    })
    return computePrpSummary(records) as unknown as Record<string, unknown>
}
