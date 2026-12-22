// Emotional dot probe: a methods demonstration (emotional_dot_probe,
// v0.18.9): the pure part shared by the runner (emotional_dot_probe.tsx),
// the presenter (emotionalDotProbePresenter.ts), the rehearsal reconciler
// and the unit tests.
//
// A teaching adaptation of the dot-probe family (MacLeod, Mathews & Tata,
// 1986) with word pairs and a spatial dot answer in every trial. Within each
// person: emotional word left/right x dot at the emotional/neutral word's
// place. Per block each of the 12 pairs appears once in each of the four
// combinations (48 trials); block 2 is drawn independently of block 1 (block
// 1 only as the prefix, so no pair repeats directly across the pause); 96
// main trials, 24 per combination. 8 practice trials with the two neutral
// pairs (2 pairs x 2 word orders x 2 dot sides).
//
// Scoring (the specification): only correct, technically intact answers of
// 150 to 1500 ms enter the reaction times; earlier answers are premature
// and counted apart; errors, timeouts and technical trials appear with
// their denominators; no SD trimming, no exclusion by the sign of the
// effect. Per combination the median of the valid RTs; congruent = the mean
// of the medians "emotional left / dot left" and "emotional right / dot
// right", incongruent = the mean of "emotional left / dot right" and
// "emotional right / dot left" (both sides equal weight); D = incongruent
// minus congruent (positive: dots at the emotional word's place were
// answered faster in this round). The overall D needs at least 16 valid
// correct RTs per combination over both blocks; D1 and D2 the same
// computation per block with at least 8 per combination and block. The
// overall D comes from the pooled combinations and is not (D1 + D2) / 2.
// Accuracy per congruence: correct answers over the technically intact,
// not premature trials (timeouts count as not correct). Numbers:
// taskMetadata.ts (EDP_*).

import { FRAME_MS_RANGE, FRAME_STALL_FACTOR, framesForDuration } from "./frameTiming"
import { EDP_MATERIALS, type EdpLanguage, type EdpMaterial } from "./emotionalDotProbeMaterials"
import { EDP_GENERATOR_VERSION, EDP_MATERIAL_VERSIONS, EDP_STRUCTURE, EDP_THRESHOLDS, EDP_TIMING } from "./taskMetadata"
import { medianOrNull } from "./taskMath"
import { arrangeSequence, drawSeed, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"

// --- design ------------------------------------------------------------------------

export type EdpSide = "L" | "R"
// the dot at the place of the emotional (E) or the neutral (N) word
export type EdpProbeAt = "E" | "N"
export type EdpStage = "practice" | "main"
export type EdpSegment = "practice" | "block1" | "block2"
export const EDP_SEGMENTS: readonly EdpSegment[] = ["practice", "block1", "block2"]

export interface EdpMainItem {
    // 0-11, the pair's index in the material
    pair: number
    emoSide: EdpSide
    probeAt: EdpProbeAt
}

export interface EdpPracticeItem {
    // 0-1, the practice pair
    pair: number
    // false: the pair's first word on the left
    swapped: boolean
    probeSide: EdpSide
}

export function otherSide(side: EdpSide): EdpSide {
    return side === "L" ? "R" : "L"
}

export function probeSideOf(item: Pick<EdpMainItem, "emoSide" | "probeAt">): EdpSide {
    return item.probeAt === "E" ? item.emoSide : otherSide(item.emoSide)
}

export function isCongruent(item: Pick<EdpMainItem, "probeAt">): boolean {
    return item.probeAt === "E"
}

// the four combinations in the order of every pipe string: congruent left,
// congruent right, incongruent with the dot right, incongruent with the dot left
export type EdpCell = "eLpL" | "eRpR" | "eLpR" | "eRpL"
export const EDP_CELLS: readonly EdpCell[] = ["eLpL", "eRpR", "eLpR", "eRpL"]

export function cellOf(emoSide: EdpSide, probeSide: EdpSide): EdpCell {
    return `e${emoSide}p${probeSide}` as EdpCell
}

export function cellIsCongruent(cell: EdpCell): boolean {
    return cell === "eLpL" || cell === "eRpR"
}

// at most 3 equal dot sides and 3 equal congruences in a row; a pair never
// directly twice
export const EDP_SEQUENCE_CONSTRAINTS: SequenceConstraints<EdpMainItem> = {
    runs: [
        { value: (item) => probeSideOf(item), maxRun: EDP_STRUCTURE.MAX_SIDE_RUN },
        { value: (item) => item.probeAt, maxRun: EDP_STRUCTURE.MAX_CONGRUENCE_RUN }
    ],
    noRepeat: [(item) => item.pair]
}

// the practice: at most 3 equal dot sides in a row
export const EDP_PRACTICE_CONSTRAINTS: SequenceConstraints<EdpPracticeItem> = {
    runs: [{ value: (item) => item.probeSide, maxRun: EDP_STRUCTURE.MAX_SIDE_RUN }]
}

// the 48 items of a block: every pair in each of the four combinations
export function blockItems(): EdpMainItem[] {
    const items: EdpMainItem[] = []
    for (let pair = 0; pair < EDP_STRUCTURE.PAIRS; pair++) {
        for (const emoSide of ["L", "R"] as const) {
            for (const probeAt of ["E", "N"] as const) items.push({ pair, emoSide, probeAt })
        }
    }
    return items
}

export function practiceItems(): EdpPracticeItem[] {
    const items: EdpPracticeItem[] = []
    for (let pair = 0; pair < 2; pair++) {
        for (const swapped of [false, true]) {
            for (const probeSide of ["L", "R"] as const) items.push({ pair, swapped, probeSide })
        }
    }
    return items
}

// the whole order of one run from one seed, drawn by the generator of
// EDP_GENERATOR_VERSION in this order: three sub-seeds (practice, block 1,
// block 2), then each part from its own sub-seed; block 2 independently,
// with block 1 only as the prefix of its constraints (the seam). A draw that
// breaks a constraint (practically never) takes the next sub-seed.
export interface EdpPlan {
    seed: number
    generatorVersion: string
    language: EdpLanguage
    materialVersion: string
    blockSeeds: [number, number]
    practice: EdpPracticeItem[]
    blocks: [EdpMainItem[], EdpMainItem[]]
}

export function buildEmotionalDotProbePlan(seed: number, language: EdpLanguage): EdpPlan {
    const random = seededRandom(seed)
    const practiceSeed = drawSeed(random)
    let block1Seed = drawSeed(random)
    let block2Seed = drawSeed(random)
    const practice = arrangeSequence(practiceItems(), EDP_PRACTICE_CONSTRAINTS, seededRandom(practiceSeed))
    let block1 = arrangeSequence(blockItems(), EDP_SEQUENCE_CONSTRAINTS, seededRandom(block1Seed))
    for (let attempt = 0; attempt < 20 && !satisfiesConstraints(block1, EDP_SEQUENCE_CONSTRAINTS); attempt++) {
        block1Seed = drawSeed(random)
        block1 = arrangeSequence(blockItems(), EDP_SEQUENCE_CONSTRAINTS, seededRandom(block1Seed))
    }
    let block2 = arrangeSequence(blockItems(), EDP_SEQUENCE_CONSTRAINTS, seededRandom(block2Seed), { prefix: block1 })
    for (let attempt = 0; attempt < 20 && !satisfiesConstraints(block2, EDP_SEQUENCE_CONSTRAINTS, block1); attempt++) {
        block2Seed = drawSeed(random)
        block2 = arrangeSequence(blockItems(), EDP_SEQUENCE_CONSTRAINTS, seededRandom(block2Seed), { prefix: block1 })
    }
    return {
        seed,
        generatorVersion: EDP_GENERATOR_VERSION,
        language,
        materialVersion: EDP_MATERIAL_VERSIONS[language],
        blockSeeds: [block1Seed, block2Seed],
        practice,
        blocks: [block1, block2]
    }
}

// what a trial shows: the two words and the dot's side
export interface EdpDisplay {
    leftWord: string
    rightWord: string
    probeSide: EdpSide
    // null in the practice (two neutral words)
    emoSide: EdpSide | null
    congruent: boolean | null
    // the pair's letter (A-L), practice "P1" / "P2"
    pairId: string
}

export function mainDisplay(item: EdpMainItem, material: EdpMaterial): EdpDisplay {
    const entry = material.pairs[item.pair]
    return {
        leftWord: item.emoSide === "L" ? entry.negative : entry.neutral,
        rightWord: item.emoSide === "L" ? entry.neutral : entry.negative,
        probeSide: probeSideOf(item),
        emoSide: item.emoSide,
        congruent: isCongruent(item),
        pairId: entry.id
    }
}

export function practiceDisplay(item: EdpPracticeItem, material: EdpMaterial): EdpDisplay {
    const entry = material.practice[item.pair]
    return {
        leftWord: item.swapped ? entry.second : entry.first,
        rightWord: item.swapped ? entry.first : entry.second,
        probeSide: item.probeSide,
        emoSide: null,
        congruent: null,
        pairId: `P${item.pair + 1}`
    }
}

export function materialOf(language: EdpLanguage): EdpMaterial {
    return EDP_MATERIALS[language]
}

// --- frames ------------------------------------------------------------------------

// the planned whole frames of one measurement
export interface EdpFramePlan {
    fixation: number
    words: number
}

export function framePlanFor(frameMs: number): EdpFramePlan {
    return {
        fixation: framesForDuration(EDP_TIMING.FIXATION_MS, frameMs),
        words: framesForDuration(EDP_TIMING.WORDS_MS, frameMs)
    }
}

// "fixation,words" as stored per segment
export function framePlanCode(plan: EdpFramePlan | null): string {
    return plan ? `${plan.fixation},${plan.words}` : "x"
}

// the intervals of a measurement longer than 1.5 median frames
export function countLongIntervals(intervals: readonly number[], frameMs: number | null): number {
    if (frameMs === null || !Number.isFinite(frameMs)) return 0
    return intervals.filter((value) => Number.isFinite(value) && value > FRAME_STALL_FACTOR * frameMs).length
}

// fixation and word pair counted in frames; the dot shown for one frame
// (so its first frame interval is logged) and kept until the answer
export type EdpSequenceStep = "fixation" | "words" | "probe" | "hold"

export interface EdpFrameLog {
    onsets: Partial<Record<EdpSequenceStep, number>>
    intervals: Partial<Record<EdpSequenceStep, number[]>>
}

// a frame interval over 1.5 median frames from the fixation to the dot's
// first frame, the word pair more than one median frame off its plan, or the
// dot's first frame interval over 1.5 median frames
export type EdpTimingFault = "frameStall" | "wordDuration" | "probeInterval"

export interface EdpPresentationCheck {
    fixationMs: number | null
    wordMs: number | null
    wordPlannedMs: number
    probeIntervalMs: number | null
    longestIntervalMs: number | null
    fault: EdpTimingFault | null
}

// The technical judgement of one presentation from its frame log, once the
// dot is on screen (the dot's onset is the frame that hides the words).
// `endMs` is the time from the dot's onset to the trial's end (the answer's
// RT, or the time limit). The dot's first frame interval is logged only at
// the next frame; when the trial ended before that frame came, the end is a
// lower bound of the interval, so a stall right after the dot's frame (a
// late-painted dot answered blind) is still caught.
export function checkDotProbePresentation(input: { frameMs: number; frames: EdpFramePlan; log: EdpFrameLog; endMs?: number | null }): EdpPresentationCheck {
    const { frameMs, frames, log } = input
    const onset = (step: EdpSequenceStep) => {
        const value = log.onsets[step]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    }
    const finite = (values: number[] | undefined) => (values ?? []).filter((value) => Number.isFinite(value))
    const fixationOnset = onset("fixation")
    const wordOnset = onset("words")
    const probeOnset = onset("probe")
    const leadIntervals = [...finite(log.intervals.fixation), ...finite(log.intervals.words)]
    const probeIntervals = finite(log.intervals.probe)
    const probeIntervalMs = probeIntervals.length > 0 ? probeIntervals[0] : null
    const all = probeIntervalMs === null ? leadIntervals : [...leadIntervals, probeIntervalMs]
    const longestIntervalMs = all.length > 0 ? Math.max(...all) : null
    const wordPlannedMs = frames.words * frameMs
    const wordMs = wordOnset !== null && probeOnset !== null ? probeOnset - wordOnset : null
    const fixationMs = fixationOnset !== null && wordOnset !== null ? wordOnset - fixationOnset : null
    let fault: EdpTimingFault | null = null
    if (probeOnset !== null) {
        if (leadIntervals.some((value) => value > FRAME_STALL_FACTOR * frameMs)) fault = "frameStall"
        else if (wordMs !== null && Math.abs(wordMs - wordPlannedMs) > frameMs) fault = "wordDuration"
        else if (probeIntervalMs !== null && probeIntervalMs > FRAME_STALL_FACTOR * frameMs) fault = "probeInterval"
        else if (probeIntervalMs === null && typeof input.endMs === "number" && Number.isFinite(input.endMs) && input.endMs > FRAME_STALL_FACTOR * frameMs) fault = "probeInterval"
    }
    return { fixationMs, wordMs, wordPlannedMs, probeIntervalMs, longestIntervalMs, fault }
}

// --- records -----------------------------------------------------------------------

export type EdpStatus = "correct" | "error" | "premature" | "timeout" | "technical"
// a hidden page or a change of the view from the fixation to the answer
export type EdpInterruption = "hidden" | "width" | "zoom" | "pinch" | "orientation" | "stage"
export type EdpTechnical = EdpInterruption | EdpTimingFault
export type EdpInputMethod = "key" | "mouse" | "touch" | "pen" | "assistive"
export const EDP_INPUT_METHODS: readonly EdpInputMethod[] = ["key", "mouse", "touch", "pen", "assistive"]

export interface EdpTrial {
    kind: "trial"
    stage: EdpStage
    isPractice: boolean
    segment: EdpSegment
    // 1 or 2 for the main trials, 0 for the practice
    block: number
    // 0-based within its stage (the main trials 0 to 95)
    trialIndex: number
    pairId: string
    leftWord: string
    rightWord: string
    emoSide: EdpSide | null
    probeSide: EdpSide
    congruent: boolean | null
    status: EdpStatus
    technical: EdpTechnical | null
    // the side answered (kept for a technical trial, never scored)
    response: EdpSide | null
    // whole ms from the dot's frame to the press
    rtMs: number | null
    inputMethod: EdpInputMethod | null
    // presses during the fixation and the words (ignored)
    earlyPresses: number
    frameMs: number | null
    fixationFrames: number | null
    wordFrames: number | null
    fixationMs: number | null
    wordPlannedMs: number | null
    wordMs: number | null
    probeIntervalMs: number | null
    longestIntervalMs: number | null
    timestampIso: string
}

export interface EdpMeasurement {
    segment: EdpSegment
    frameMs: number | null
    refreshHz: number | null
    plan: EdpFramePlan
    longIntervals: number
}

export interface EdpEndRecord {
    kind: "end"
    // "Skip task" on the start screen
    skipped: boolean
    // "End the task here" at the block pause or an interruption pause
    endedEarly: boolean
    abortPhase: string | null
    // a second run on this device in the session run (repeatMarker.ts)
    repeat: boolean
    seed: number
    generatorVersion: string
    materialVersion: string
    language: EdpLanguage
    devicePixelRatio: number | null
    // window blur events during the blocks (logged, never voiding)
    windowBlurs: number
    measurements: EdpMeasurement[]
}

export type EdpRecord = EdpTrial | EdpEndRecord

export function isEdpEndRecord(record: EdpRecord): record is EdpEndRecord {
    return (record as EdpEndRecord).kind === "end"
}

// how a trial ended: an answer (the first fresh press after the dot), the
// 1.5 s limit, or an interruption
export type EdpTrialEnd =
    | { kind: "answer"; side: EdpSide; rtMs: number; method: EdpInputMethod }
    | { kind: "timeout" }
    | { kind: "technical"; reason: EdpInterruption }

// the status of an answer on an intact trial (RT in whole ms): under 150 ms
// premature (any side), over 1500 ms a timeout, else correct or error
export function classifyAnswer(rtMs: number, side: EdpSide, probeSide: EdpSide): Exclude<EdpStatus, "technical"> {
    if (rtMs < EDP_THRESHOLDS.MIN_RT_MS) return "premature"
    if (rtMs > EDP_THRESHOLDS.MAX_RT_MS) return "timeout"
    return side === probeSide ? "correct" : "error"
}

export interface EdpTrialRecordInput {
    display: EdpDisplay
    stage: EdpStage
    segment: EdpSegment
    index: number
    end: EdpTrialEnd
    frameMs: number | null
    frames: EdpFramePlan | null
    log: EdpFrameLog
    earlyPresses: number
    timestampIso: string
}

function rounded(value: number | null | undefined, digits: number): number | null {
    if (typeof value !== "number" || !Number.isFinite(value)) return null
    const result = Number(value.toFixed(digits))
    return result === 0 ? 0 : result
}

// One presentation as a trial record (pure, so the rules are tested): an
// interruption makes the trial technical without an answer; a timing fault
// makes it technical (an answer stays in the record, unscored); otherwise
// the answer's status; never replaced.
export function buildEmotionalDotProbeTrialRecord(input: EdpTrialRecordInput): EdpTrial {
    const { display, stage, segment, index, end, frameMs, frames, log } = input
    // the end from the dot's onset: the answer's RT or the time limit
    const endMs = end.kind === "answer" ? end.rtMs : end.kind === "timeout" ? EDP_TIMING.RESPONSE_LIMIT_MS : null
    const check = frameMs !== null && frames !== null && typeof log.onsets.probe === "number"
        ? checkDotProbePresentation({ frameMs, frames, log, endMs })
        : null
    const interruption = end.kind === "technical" ? end.reason : null
    const technical: EdpTechnical | null = interruption ?? check?.fault ?? null
    const answered = end.kind === "answer" && interruption === null
    const rtMs = answered ? Math.max(0, Math.round(end.rtMs)) : null
    let status: EdpStatus
    if (technical !== null) status = "technical"
    else if (end.kind === "answer" && rtMs !== null) status = classifyAnswer(rtMs, end.side, display.probeSide)
    else status = "timeout"
    // an answer after the limit is no answer
    const keep = answered && rtMs !== null && rtMs <= EDP_THRESHOLDS.MAX_RT_MS
    const main = stage === "main"
    return {
        kind: "trial",
        stage,
        isPractice: !main,
        segment,
        block: main ? (segment === "block2" ? 2 : 1) : 0,
        trialIndex: index,
        pairId: display.pairId,
        leftWord: display.leftWord,
        rightWord: display.rightWord,
        emoSide: display.emoSide,
        probeSide: display.probeSide,
        congruent: display.congruent,
        status,
        technical,
        response: keep && end.kind === "answer" ? end.side : null,
        rtMs: keep ? rtMs : null,
        inputMethod: keep && end.kind === "answer" ? end.method : null,
        earlyPresses: Math.max(0, Math.round(input.earlyPresses)),
        frameMs: rounded(frameMs, 3),
        fixationFrames: frames ? frames.fixation : null,
        wordFrames: frames ? frames.words : null,
        fixationMs: check ? rounded(check.fixationMs, 1) : null,
        wordPlannedMs: check ? rounded(check.wordPlannedMs, 1) : null,
        wordMs: check ? rounded(check.wordMs, 1) : null,
        probeIntervalMs: check ? rounded(check.probeIntervalMs, 1) : null,
        longestIntervalMs: check ? rounded(check.longestIntervalMs, 1) : null,
        timestampIso: input.timestampIso
    }
}

// --- compact codes -----------------------------------------------------------------
//
// The class CSV rebuilds every main trial per block: trialPlan1/2 (3
// characters per trial: the pair's letter A-L of the material, the
// emotional word's side L/R, the dot at the emotional E or the neutral N
// word), status1/2 (one character per trial: c correct, e error, p
// premature under 150 ms, t no answer within 1.5 s, h page hidden, g window
// width, stage or orientation changed, z zoom or pinch zoom changed, f a
// frame interval over 1.5 median frames from the fixation to the dot, d the
// word pair more than one median frame off its plan, i the dot's first
// frame interval over 1.5 median frames) and rt1/2 (whole ms from the dot's
// frame for c, e and p, x otherwise; separated by "|"). No cell starts with
// "-" and no complete cell is a plain number a spreadsheet would convert.

const TECHNICAL_CODES: Record<EdpTechnical, string> = {
    hidden: "h",
    width: "g",
    stage: "g",
    orientation: "g",
    zoom: "z",
    pinch: "z",
    frameStall: "f",
    wordDuration: "d",
    probeInterval: "i"
}
const STATUS_CODES: Record<Exclude<EdpStatus, "technical">, string> = { correct: "c", error: "e", premature: "p", timeout: "t" }
export const EDP_TECHNICAL_REASON_CODES = ["h", "g", "z", "f", "d", "i"] as const

export function planCodeOf(trial: Pick<EdpTrial, "pairId" | "emoSide" | "congruent">): string {
    return `${trial.pairId}${trial.emoSide ?? "L"}${trial.congruent ? "E" : "N"}`
}

export function statusCodeOf(trial: Pick<EdpTrial, "status" | "technical">): string {
    if (trial.status === "technical") return trial.technical ? TECHNICAL_CODES[trial.technical] ?? "f" : "f"
    return STATUS_CODES[trial.status]
}

export function rtCodeOf(trial: Pick<EdpTrial, "status" | "rtMs">): string {
    return (trial.status === "correct" || trial.status === "error" || trial.status === "premature") && typeof trial.rtMs === "number" ? String(trial.rtMs) : "x"
}

export interface DecodedEdpTrial {
    block: 1 | 2
    pairId: string
    emoSide: EdpSide
    probeAt: EdpProbeAt
    probeSide: EdpSide
    congruent: boolean
    cell: EdpCell
    // c e p t h g z f d i
    status: string
    rtMs: number | null
}

// the reverse of the codes (the instructor guide documents them); the
// words follow from the pair's letter and the material version
export function decodeEmotionalDotProbeCodes(summary: Record<string, unknown>): DecodedEdpTrial[] {
    const text = (key: string) => (typeof summary[key] === "string" ? (summary[key] as string) : "")
    const decoded: DecodedEdpTrial[] = []
    for (const block of [1, 2] as const) {
        const plan = text(`trialPlan${block}`)
        const status = text(`status${block}`)
        const times = text(`rt${block}`).length > 0 ? text(`rt${block}`).split("|") : []
        for (let index = 0; index * 3 + 3 <= plan.length; index++) {
            const match = /^([A-L])([LR])([EN])$/.exec(plan.slice(index * 3, index * 3 + 3))
            if (!match) continue
            const emoSide = match[2] as EdpSide
            const probeAt = match[3] as EdpProbeAt
            const probeSide = probeSideOf({ emoSide, probeAt })
            const time = times[index]
            decoded.push({
                block,
                pairId: match[1],
                emoSide,
                probeAt,
                probeSide,
                congruent: probeAt === "E",
                cell: cellOf(emoSide, probeSide),
                status: status[index] ?? "",
                rtMs: time !== undefined && time !== "x" && Number.isFinite(Number(time)) ? Number(time) : null
            })
        }
    }
    return decoded
}

// --- scores ------------------------------------------------------------------------

// one decimal, never -0
export function round1(value: number | null): number | null {
    if (value === null || !Number.isFinite(value)) return null
    const result = Math.round(value * 10) / 10
    return result === 0 ? 0 : result
}

export interface EdpScores {
    // per combination (EDP_CELLS order): the median of the valid RTs (null without one)
    medians: Array<number | null>
    // per combination: the number of valid correct RTs
    counts: number[]
    // with every combination at its minimum
    congruent: number | null
    incongruent: number | null
    d: number | null
    // the mean of the four medians
    base: number | null
}

// The D of a set of trials: the valid correct RTs per combination, their
// medians, the two side means and their difference (from the two rounded
// means, so the class figure and the headline agree); null unless every
// combination has at least minPerCell valid correct RTs.
export function dotProbeScores(trials: ReadonlyArray<{ cell: EdpCell; status: string; rtMs: number | null }>, minPerCell: number): EdpScores {
    const rts = EDP_CELLS.map((cell) => trials
        .filter((trial) => trial.cell === cell && (trial.status === "correct" || trial.status === "c") && typeof trial.rtMs === "number"
            && trial.rtMs >= EDP_THRESHOLDS.MIN_RT_MS && trial.rtMs <= EDP_THRESHOLDS.MAX_RT_MS)
        .map((trial) => trial.rtMs as number))
    const medians = rts.map((values) => round1(medianOrNull(values)))
    const counts = rts.map((values) => values.length)
    const complete = counts.every((count) => count >= minPerCell)
    if (!complete || medians.some((value) => value === null)) return { medians, counts, congruent: null, incongruent: null, d: null, base: null }
    const [eLpL, eRpR, eLpR, eRpL] = medians as number[]
    const congruent = round1((eLpL + eRpR) / 2)
    const incongruent = round1((eLpR + eRpL) / 2)
    const d = congruent !== null && incongruent !== null ? round1(incongruent - congruent) : null
    return { medians, counts, congruent, incongruent, d, base: round1((eLpL + eRpR + eLpR + eRpL) / 4) }
}

// skipped: "Skip task" on the start screen; endedEarly: "End the task here"
// later; tooFewTrials: fewer than 16 valid correct RTs in a combination
export type EdpEffectReason = "skipped" | "endedEarly" | "tooFewTrials"

export interface EdpSummary {
    // the overall D in ms (incongruent minus congruent), from the pooled combinations
    dotProbeD: number | null
    congruentRt: number | null
    incongruentRt: number | null
    // the same per block (at least 8 per combination and block)
    d1: number | null
    d2: number | null
    // the mean of the four medians per block (the same rule as D1 / D2)
    baseRt1: number | null
    baseRt2: number | null
    effectReason: EdpEffectReason | null
    // per combination (eLpL|eRpR|eLpR|eRpL): medians and valid correct RTs over both blocks
    cellMedians: string
    cellCounts: string
    // the same per block ("block 1/block 2")
    cellMediansByBlock: string
    cellCountsByBlock: string
    accCongruentPct: number | null
    accIncongruentPct: number | null
    mainTrials: number
    correctCount: number
    errorCount: number
    timeoutCount: number
    prematureCount: number
    technicalCount: number
    // per congruence: correct|error|timeout|premature|technical
    statusCongruent: string
    statusIncongruent: string
    // technical trials by reason: hidden|geometry|zoom|frame stall|word duration|dot's first interval
    technicalByReason: string
    earlyPresses: number
    windowBlurs: number
    practiceCorrect: number
    // per segment (practice|block1|block2): the median frame and the planned frames "fixation,words"
    frameMs: string
    framePlan: string
    // per block: the median measured word-pair duration
    wordMsMedians: string
    trialPlan1: string
    trialPlan2: string
    status1: string
    status2: string
    rt1: string
    rt2: string
    seed: number | null
    generatorVersion: string
    materialVersion: string
    language: EdpLanguage
    devicePixelRatio: number | null
    // answers by input method: key|mouse|touch|pen|assistive
    inputMethods: string
    skipped: boolean
    endedEarly: boolean
    abortPhase: string | null
    repeat: boolean
    qualityExclude: boolean
    // the platform's quality fields, both always 0: the task's own rule decides
    suspectCount: number
    timeoutRate: number
}

function pipe(values: ReadonlyArray<number | null>): string {
    return values.map((value) => (value === null || !Number.isFinite(value) ? "x" : String(value))).join("|")
}

// a pipe string of numbers back into numbers (null for x or garbage)
export function edpParsePipe(value: unknown, length: number): Array<number | null> {
    const parts = typeof value === "string" ? value.split("|") : []
    return Array.from({ length }, (_, index) => {
        const part = parts[index]
        if (part === undefined || part === "" || part === "x") return null
        const number = Number(part)
        return Number.isFinite(number) ? number : null
    })
}

// one half of a "block 1/block 2" string
export function edpBlockPipe(value: unknown, block: 1 | 2, length: number): Array<number | null> {
    const halves = typeof value === "string" ? value.split("/") : []
    return edpParsePipe(halves[block - 1] ?? "", length)
}

function percentOf(numerator: number, denominator: number): number | null {
    return denominator > 0 ? round1((numerator / denominator) * 100) : null
}

function scoredOf(trial: EdpTrial): { cell: EdpCell; status: string; rtMs: number | null } {
    return { cell: cellOf(trial.emoSide ?? "L", trial.probeSide), status: trial.status, rtMs: trial.rtMs }
}

export function computeEmotionalDotProbeSummary(records: readonly EdpRecord[]): EdpSummary {
    const end = records.find(isEdpEndRecord) ?? null
    const trials = records.filter((record): record is EdpTrial => !isEdpEndRecord(record))
    const main = trials.filter((trial) => trial.stage === "main" && trial.emoSide !== null)
    const practice = trials.filter((trial) => trial.stage === "practice")
    const skipped = end?.skipped === true && main.length === 0
    const endedEarly = end?.endedEarly === true
    const repeat = end?.repeat === true
    const blockTrials = (block: 1 | 2) => main.filter((trial) => trial.block === block)
    const overall = dotProbeScores(main.map(scoredOf), EDP_THRESHOLDS.MIN_PER_CELL)
    const block1 = dotProbeScores(blockTrials(1).map(scoredOf), EDP_THRESHOLDS.MIN_PER_CELL_PER_BLOCK)
    const block2 = dotProbeScores(blockTrials(2).map(scoredOf), EDP_THRESHOLDS.MIN_PER_CELL_PER_BLOCK)
    // a run ended early gives no difference value (the owner's decision)
    const usable = !endedEarly && !skipped
    const dotProbeD = usable ? overall.d : null
    let effectReason: EdpEffectReason | null = null
    if (skipped) effectReason = "skipped"
    else if (endedEarly) effectReason = "endedEarly"
    else if (dotProbeD === null) effectReason = "tooFewTrials"
    const count = (list: EdpTrial[], status: EdpStatus) => list.filter((trial) => trial.status === status).length
    const statusRow = (list: EdpTrial[]) => [count(list, "correct"), count(list, "error"), count(list, "timeout"), count(list, "premature"), count(list, "technical")].join("|")
    const accuracy = (list: EdpTrial[]) => percentOf(count(list, "correct"), count(list, "correct") + count(list, "error") + count(list, "timeout"))
    const congruentTrials = main.filter((trial) => trial.congruent === true)
    const incongruentTrials = main.filter((trial) => trial.congruent === false)
    const technicalOf = (codes: readonly string[]) => main.filter((trial) => trial.status === "technical" && codes.includes(statusCodeOf(trial))).length
    // the last measurement of each segment
    const measurement = (segment: EdpSegment) => {
        const entries = (end?.measurements ?? []).filter((entry) => entry.segment === segment)
        return entries.length > 0 ? entries[entries.length - 1] : null
    }
    const wordMedian = (block: 1 | 2) => round1(medianOrNull(blockTrials(block).map((trial) => trial.wordMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value))))
    const language: EdpLanguage = end?.language === "de" ? "de" : "en"
    const codes = (block: 1 | 2) => {
        const list = blockTrials(block)
        return { plan: list.map(planCodeOf).join(""), status: list.map(statusCodeOf).join(""), rt: list.map(rtCodeOf).join("|") }
    }
    const codes1 = codes(1)
    const codes2 = codes(2)
    const answered = main.filter((trial) => trial.inputMethod !== null)
    return {
        dotProbeD,
        congruentRt: usable && dotProbeD !== null ? overall.congruent : null,
        incongruentRt: usable && dotProbeD !== null ? overall.incongruent : null,
        d1: usable ? block1.d : null,
        d2: usable ? block2.d : null,
        baseRt1: usable && block1.d !== null ? block1.base : null,
        baseRt2: usable && block2.d !== null ? block2.base : null,
        effectReason,
        cellMedians: pipe(overall.medians),
        cellCounts: overall.counts.join("|"),
        cellMediansByBlock: `${pipe(block1.medians)}/${pipe(block2.medians)}`,
        cellCountsByBlock: `${block1.counts.join("|")}/${block2.counts.join("|")}`,
        accCongruentPct: accuracy(congruentTrials),
        accIncongruentPct: accuracy(incongruentTrials),
        mainTrials: main.length,
        correctCount: count(main, "correct"),
        errorCount: count(main, "error"),
        timeoutCount: count(main, "timeout"),
        prematureCount: count(main, "premature"),
        technicalCount: count(main, "technical"),
        statusCongruent: statusRow(congruentTrials),
        statusIncongruent: statusRow(incongruentTrials),
        technicalByReason: EDP_TECHNICAL_REASON_CODES.map((code) => technicalOf([code])).join("|"),
        earlyPresses: main.reduce((sum, trial) => sum + trial.earlyPresses, 0),
        windowBlurs: Math.max(0, Math.round(end?.windowBlurs ?? 0)),
        practiceCorrect: count(practice, "correct"),
        frameMs: pipe(EDP_SEGMENTS.map((segment) => rounded(measurement(segment)?.frameMs ?? null, 2))),
        framePlan: EDP_SEGMENTS.map((segment) => {
            const entry = measurement(segment)
            return entry ? framePlanCode(entry.plan) : "x"
        }).join("|"),
        wordMsMedians: pipe([wordMedian(1), wordMedian(2)]),
        trialPlan1: codes1.plan,
        trialPlan2: codes2.plan,
        status1: codes1.status,
        status2: codes2.status,
        rt1: codes1.rt,
        rt2: codes2.rt,
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        generatorVersion: end?.generatorVersion ?? EDP_GENERATOR_VERSION,
        materialVersion: end?.materialVersion ?? EDP_MATERIAL_VERSIONS[language],
        language,
        devicePixelRatio: end?.devicePixelRatio ?? null,
        inputMethods: EDP_INPUT_METHODS.map((method) => answered.filter((trial) => trial.inputMethod === method).length).join("|"),
        skipped,
        endedEarly,
        abortPhase: endedEarly ? end?.abortPhase ?? null : null,
        repeat,
        // the task's own rule: a repeat on the device and a run ended early
        // stay in the CSV and out of the class figures
        qualityExclude: repeat || endedEarly,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// D, D1 and D2 rebuilt from the CSV codes alone (the guide's decoding; the
// tests and the browser check compare them with the summary)
export function recomputeFromCodes(summary: Record<string, unknown>): { d: number | null; d1: number | null; d2: number | null } {
    const decoded = decodeEmotionalDotProbeCodes(summary)
    const scored = (list: DecodedEdpTrial[]) => list.map((trial) => ({ cell: trial.cell, status: trial.status, rtMs: trial.rtMs }))
    return {
        d: dotProbeScores(scored(decoded), EDP_THRESHOLDS.MIN_PER_CELL).d,
        d1: dotProbeScores(scored(decoded.filter((trial) => trial.block === 1)), EDP_THRESHOLDS.MIN_PER_CELL_PER_BLOCK).d,
        d2: dotProbeScores(scored(decoded.filter((trial) => trial.block === 2)), EDP_THRESHOLDS.MIN_PER_CELL_PER_BLOCK).d
    }
}

// --- the class view -----------------------------------------------------------------

const finiteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// a person in the main comparison: the overall D and both side values
export function hasDotProbeD(summary: Record<string, unknown>): boolean {
    return summary.endedEarly !== true && finiteNumber(summary.dotProbeD) && finiteNumber(summary.congruentRt) && finiteNumber(summary.incongruentRt)
}

// a person in the block comparison: D1 and D2 (and both base RTs)
export function hasBlockValues(summary: Record<string, unknown>): boolean {
    return summary.endedEarly !== true && finiteNumber(summary.d1) && finiteNumber(summary.d2) && finiteNumber(summary.baseRt1) && finiteNumber(summary.baseRt2)
}

// a person's counts per status (correct|error|timeout|premature|technical) for one congruence
export function statusCountsOf(summary: Record<string, unknown>, congruent: boolean): Array<number | null> {
    return edpParsePipe(congruent ? summary.statusCongruent : summary.statusIncongruent, 5)
}

// a person's share of errors or timeouts among the correct, error and timeout trials, percent
export function shareOfStatus(summary: Record<string, unknown>, which: "error" | "timeout"): number | null {
    const rows = [statusCountsOf(summary, true), statusCountsOf(summary, false)]
    if (rows.some((row) => row.slice(0, 3).some((value) => value === null))) return null
    const totals = [0, 1, 2].map((index) => (rows[0][index] as number) + (rows[1][index] as number))
    const denominator = totals[0] + totals[1] + totals[2]
    return denominator > 0 ? round1(((which === "error" ? totals[1] : totals[2]) / denominator) * 100) : null
}

// a person's frames per second before a block (frameMs: practice|block1|block2)
export function refreshBefore(summary: Record<string, unknown>, block: 1 | 2): number | null {
    const frameMs = edpParsePipe(summary.frameMs, 3)[block]
    return typeof frameMs === "number" && frameMs > 0 ? 1000 / frameMs : null
}

// --- rehearsal ----------------------------------------------------------------------

export interface SimulatedDotProbeProfile {
    // the person's typical correct RT and a small, unstable true difference
    baseRt: number
    trueD: number
    // a small left/right difference of the hand or the thumb
    sideOffset: number
    noiseSd: number
    tailMean: number
    errorRate: number
    prematureRate: number
    technicalRate: number
    // v0.18.13: a lapse of attention now and then (no answer within 1.5 s),
    // so the class's "No answer" counts are not always 0
    timeoutRate: number
}

function gaussian(random: () => number): number {
    const u = Math.max(1e-9, random())
    const v = random()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function drawSimulatedDotProbeProfile(random: () => number): SimulatedDotProbeProfile {
    const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
    return {
        // stable base RTs differ a lot between persons
        baseRt: clamp(470 + 65 * gaussian(random), 330, 720),
        // the true bias is tiny compared with the trial noise (Xu et al.)
        trueD: 2 + 5 * gaussian(random),
        sideOffset: 8 * gaussian(random),
        noiseSd: clamp(55 + 15 * gaussian(random), 30, 100),
        tailMean: clamp(60 + 20 * gaussian(random), 20, 120),
        errorRate: clamp(0.025 + 0.015 * gaussian(random), 0, 0.1),
        prematureRate: random() < 0.15 ? 0.03 : 0.004,
        technicalRate: random() < 0.1 ? 0.06 : 0.008,
        timeoutRate: random() < 0.2 ? 0.03 : 0.006
    }
}

// a complete simulated run: the plan of a fresh seed, every trial answered
// by the profile, recorded as the runner would (frame logs at an even rate)
export function simulateEmotionalDotProbeRecords(
    random: () => number,
    profile: SimulatedDotProbeProfile,
    frameMs = 1000 / 60,
    extras: { language?: EdpLanguage; devicePixelRatio?: number | null } = {}
): EdpRecord[] {
    const language = extras.language ?? "en"
    const seed = drawSeed(random)
    const plan = buildEmotionalDotProbePlan(seed, language)
    const material = materialOf(language)
    const frames = framePlanFor(frameMs)
    const records: EdpRecord[] = []
    const simulate = (display: EdpDisplay, stage: EdpStage, segment: EdpSegment, index: number): EdpTrial => {
        const fixation = 1000
        const words = fixation + frames.fixation * frameMs
        const probe = words + frames.words * frameMs
        const log: EdpFrameLog = {
            onsets: { fixation, words, probe, hold: probe + frameMs },
            intervals: {
                fixation: Array.from({ length: frames.fixation }, () => frameMs),
                words: Array.from({ length: frames.words }, () => frameMs),
                probe: [frameMs]
            }
        }
        let end: EdpTrialEnd
        if (random() < profile.technicalRate) {
            end = { kind: "technical", reason: random() < 0.5 ? "hidden" : "width" }
        } else if (random() < profile.prematureRate) {
            end = { kind: "answer", side: random() < 0.5 ? "L" : "R", rtMs: 40 + Math.round(random() * 100), method: "key" }
        } else if (random() < profile.timeoutRate) {
            end = { kind: "timeout" }
        } else {
            const congruentShift = display.congruent === null ? 0 : display.congruent ? -profile.trueD / 2 : profile.trueD / 2
            const sideShift = display.probeSide === "L" ? -profile.sideOffset / 2 : profile.sideOffset / 2
            const tail = -profile.tailMean * Math.log(Math.max(1e-9, random()))
            const rt = Math.max(EDP_THRESHOLDS.MIN_RT_MS + 20, profile.baseRt + congruentShift + sideShift + profile.noiseSd * gaussian(random) + tail)
            if (rt > EDP_THRESHOLDS.MAX_RT_MS) {
                end = { kind: "timeout" }
            } else {
                const wrong = random() < profile.errorRate
                end = { kind: "answer", side: wrong ? otherSide(display.probeSide) : display.probeSide, rtMs: rt, method: random() < 0.55 ? "key" : "touch" }
            }
        }
        return buildEmotionalDotProbeTrialRecord({ display, stage, segment, index, end, frameMs, frames, log, earlyPresses: 0, timestampIso: "2026-10-23T00:00:00.000Z" })
    }
    plan.practice.forEach((item, index) => records.push(simulate(practiceDisplay(item, material), "practice", "practice", index)))
    plan.blocks[0].forEach((item, index) => records.push(simulate(mainDisplay(item, material), "main", "block1", index)))
    plan.blocks[1].forEach((item, index) => records.push(simulate(mainDisplay(item, material), "main", "block2", EDP_STRUCTURE.TRIALS_PER_BLOCK + index)))
    const measurement = (segment: EdpSegment): EdpMeasurement => ({ segment, frameMs, refreshHz: Number((1000 / frameMs).toFixed(1)), plan: frames, longIntervals: 0 })
    records.push({
        kind: "end",
        skipped: false,
        endedEarly: false,
        abortPhase: null,
        repeat: false,
        seed,
        generatorVersion: plan.generatorVersion,
        materialVersion: plan.materialVersion,
        language,
        devicePixelRatio: extras.devicePixelRatio ?? null,
        windowBlurs: 0,
        measurements: EDP_SEGMENTS.map(measurement)
    })
    return records
}

// "Simulate class": every synthetic student is a fresh simulated run (a
// stable personal base RT, a tiny true difference, realistic trial noise
// with a slow tail, a few errors, premature answers, timeouts and technical
// trials), scored by the task's own summary, so D1 and D2 scatter as small
// unreliable differences beside stable base RTs, and the cells, counts and
// codes always agree. The seed's language, frame rate and pixel ratio are
// kept; a skipped seed stays skipped.
export function reconcileSimulatedEmotionalDotProbeSummary(
    _variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed }
    // the seed's frame time only inside the plausible range (2 to 100 ms): a
    // posted tiny value would plan millions of frames per simulated trial
    const frameMs = edpParsePipe(seed.frameMs, EDP_SEGMENTS.length).find((value): value is number => typeof value === "number" && value >= FRAME_MS_RANGE.min && value <= FRAME_MS_RANGE.max) ?? 1000 / 60
    const records = simulateEmotionalDotProbeRecords(random, drawSimulatedDotProbeProfile(random), frameMs, {
        language: seed.language === "de" ? "de" : "en",
        devicePixelRatio: typeof seed.devicePixelRatio === "number" ? seed.devicePixelRatio : null
    })
    return computeEmotionalDotProbeSummary(records) as unknown as Record<string, unknown>
}
