// Affect Misattribution Procedure (affect_misattribution, v0.16.6): the trial
// orders, the trial records, the scoring, the compact trial strings and the
// simulation reconciler, shared by the runner (affect_misattribution.tsx),
// the presenter, "Simulate class" and the unit tests.
//
// Lecture version after Payne, Cheng, Govorun & Stewart (2005) with our own
// material (affectMisattributionMaterials.ts): within each person three prime
// conditions (a positive OASIS photo, a plain grey square, a negative OASIS
// photo), 20 main trials each in two sections of 30. In every section the 10
// positive and the 10 negative main photos appear once and the grey square 10
// times; at most two equal conditions in a row, never two grey squares in a
// row, and at least 5 other trials between the two showings of a photo (also
// across the section boundary). The 60 main symbols Z01-Z60 are dealt onto
// the 60 places independently for every person. Practice: the 4 practice
// photos once and the grey square twice with U01-U06, no two grey squares in
// a row, in a new order on the one repeat. Everything comes from one seed,
// which the summary and the CSV carry.
//
// A judgement is valid when the trial was technically valid and the first
// answer came 100 to 5000 ms after the mask's onset (both inclusive); earlier
// answers are anticipations, none in 5000 ms a timeout, each counted apart
// and never filled in. Per condition p = pleasant valid judgements / valid
// judgements (0 and 100 are normal values, no valid judgement = missing),
// stored in percent with three decimals; the personal contrast is
// positive minus negative from these stored shares, in points (so the
// headline, the bars and the paired panel start from the same numbers). A
// personal contrast needs all 60 planned trials run and at least 12 valid
// judgements in each condition; reaction times serve the data quality only.
// A later run on a device whose first practice trial already started in
// this session run is a repeat (repeatMarker.ts): it keeps its values but
// stays out of the class figures (qualityExclude), and the server keeps the
// first run.

import { responseIndex, type KeyLike } from "../keys"
import {
    AMP_GENERATOR_VERSION,
    AMP_MATERIAL_VERSION,
    AMP_PLEASANT_SIDES,
    AMP_STRUCTURE,
    AMP_THRESHOLDS,
    AMP_TIMING,
    type AmpPleasantSide
} from "./taskMetadata"
import { AMP_MAIN_SYMBOL_IDS, AMP_PRACTICE_SYMBOL_IDS, photoById, photosOf } from "./affectMisattributionMaterials"
import { medianOrNull, roundOrNull, shuffle } from "./taskMath"
import { arrangeSequence, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"

export type AmpCondition = "positive" | "neutral" | "negative"
export const AMP_CONDITIONS: readonly AmpCondition[] = ["positive", "neutral", "negative"]
// the answer categories and the two answer fields
export type AmpCategory = "pleasant" | "unpleasant"
export type AmpSide = "left" | "right"

// one place of an order: the prime (a photo id, null for the grey square)
// and the symbol that follows it
export interface AmpItem {
    condition: AmpCondition
    photoId: string | null
    symbolId: string
}

export interface AmpPlan {
    seed: number
    generatorVersion: string
    // the practice round 1 and its repeat (the same six pairs, newly ordered)
    practice: AmpItem[][]
    // section 1 and section 2, 30 places each
    sections: AmpItem[][]
}

type Slot = Pick<AmpItem, "condition" | "photoId">

// at least MIN_PHOTO_GAP other trials since this photo was last shown
export function photoGapAllows(placed: readonly Pick<AmpItem, "photoId">[], candidate: Pick<AmpItem, "photoId">): boolean {
    if (!candidate.photoId) return true
    for (let index = placed.length - 1; index >= 0 && placed.length - 1 - index < AMP_STRUCTURE.MIN_PHOTO_GAP; index--) {
        if (placed[index].photoId === candidate.photoId) return false
    }
    return true
}

function noAdjacentGrey(placed: readonly Pick<AmpItem, "condition">[], candidate: Pick<AmpItem, "condition">): boolean {
    const last = placed[placed.length - 1]
    return !(candidate.condition === "neutral" && last?.condition === "neutral")
}

export const AMP_SECTION_CONSTRAINTS: SequenceConstraints<Slot> = {
    runs: [{ value: (slot) => slot.condition, maxRun: AMP_STRUCTURE.MAX_CONDITION_RUN }],
    accept: (placed, candidate) => noAdjacentGrey(placed, candidate) && photoGapAllows(placed, candidate)
}

export const AMP_PRACTICE_CONSTRAINTS: SequenceConstraints<AmpItem> = {
    accept: (placed, candidate) => noAdjacentGrey(placed, candidate)
}

// does a whole main order (both sections) keep every rule?
export function satisfiesAmpMainOrder(order: readonly Slot[]): boolean {
    return satisfiesConstraints(order, AMP_SECTION_CONSTRAINTS)
}

function sectionSlots(): Slot[] {
    const photos = (group: "positive" | "negative") => photosOf(group, "main").map((photo): Slot => ({ condition: group, photoId: photo.id }))
    const grey = Array.from({ length: AMP_STRUCTURE.TRIALS_PER_SECTION / 3 }, (): Slot => ({ condition: "neutral", photoId: null }))
    return [...photos("positive"), ...photos("negative"), ...grey]
}

function sameOrder(a: readonly AmpItem[], b: readonly AmpItem[]): boolean {
    return a.length === b.length && a.every((item, index) => item.symbolId === b[index].symbolId)
}

// The whole order of a run from one seed: section 1, section 2 (its rules
// hold across the boundary), the main symbols dealt onto the 60 places, the
// practice pairs and their two orders.
export function buildAmpPlan(seed: number): AmpPlan {
    const random = seededRandom(seed)
    const first = arrangeSequence(sectionSlots(), AMP_SECTION_CONSTRAINTS, random)
    const second = arrangeSequence(sectionSlots(), AMP_SECTION_CONSTRAINTS, random, { prefix: first })
    const symbols = shuffle(AMP_MAIN_SYMBOL_IDS, random)
    const main = [...first, ...second].map((slot, index): AmpItem => ({ ...slot, symbolId: symbols[index] }))
    const practiceSlots: Slot[] = [
        ...photosOf("positive", "practice").map((photo): Slot => ({ condition: "positive", photoId: photo.id })),
        ...photosOf("negative", "practice").map((photo): Slot => ({ condition: "negative", photoId: photo.id })),
        { condition: "neutral", photoId: null },
        { condition: "neutral", photoId: null }
    ]
    const practiceSymbols = shuffle(AMP_PRACTICE_SYMBOL_IDS, random)
    const pairs = practiceSlots.map((slot, index): AmpItem => ({ ...slot, symbolId: practiceSymbols[index] }))
    const round1 = arrangeSequence(pairs, AMP_PRACTICE_CONSTRAINTS, random)
    let round2 = arrangeSequence(pairs, AMP_PRACTICE_CONSTRAINTS, random)
    // the repeat in a new order
    for (let attempt = 0; attempt < 20 && sameOrder(round1, round2); attempt++) round2 = arrangeSequence(pairs, AMP_PRACTICE_CONSTRAINTS, random)
    return {
        seed,
        generatorVersion: AMP_GENERATOR_VERSION,
        practice: [round1, round2],
        sections: [main.slice(0, AMP_STRUCTURE.TRIALS_PER_SECTION), main.slice(AMP_STRUCTURE.TRIALS_PER_SECTION)]
    }
}

// --- sides ------------------------------------------------------------------------

export function isPleasantSide(value: unknown): value is AmpPleasantSide {
    return typeof value === "string" && (AMP_PLEASANT_SIDES as readonly string[]).includes(value)
}

export function drawPleasantSide(random: () => number = Math.random): AmpPleasantSide {
    return random() < 0.5 ? "left" : "right"
}

export function categoryForSide(side: AmpSide, pleasantSide: AmpPleasantSide): AmpCategory {
    return side === pleasantSide ? "pleasant" : "unpleasant"
}

export function sideForCategory(category: AmpCategory, pleasantSide: AmpPleasantSide): AmpSide {
    if (category === "pleasant") return pleasantSide
    return pleasantSide === "left" ? "right" : "left"
}

// F answers with the left field, J with the right one (the physical key
// first, else the letter: keys.ts mode physicalAlso with physicalFirst)
const SIDE_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["j"]]
const PHYSICAL_ALSO = { mode: "physicalAlso", physicalFirst: true } as const
export function sideForKey(event: KeyLike): AmpSide | null {
    const field = responseIndex(event, SIDE_KEYS, PHYSICAL_ALSO)
    return field === 0 ? "left" : field === 1 ? "right" : null
}

// --- records --------------------------------------------------------------------------

export type AmpStage = "practice" | "main"
// the steps of one presentation, in the order of the frame sequence
export type AmpStep = "fixation" | "prime" | "blank" | "symbol" | "mask"
// why a trial is technically invalid: the page hidden, the window lost the
// focus, the window width, the zoom, the pinch zoom, the orientation or the
// stimulus area changed (from the fixation to the answer; these pause the
// run), or a measured photo, blank or symbol phase more than 35 ms off its
// plan (no pause)
export type AmpTechnical = "hidden" | "blur" | "width" | "zoom" | "pinch" | "orientation" | "stage" | "timing"
export const AMP_INTERRUPTIONS: ReadonlySet<AmpTechnical> = new Set<AmpTechnical>(["hidden", "blur", "width", "zoom", "pinch", "orientation", "stage"])
export type AmpInputMethod = "key" | "mouse" | "touch" | "pen"

export interface AmpTrial extends AmpItem {
    kind: "trial"
    stage: AmpStage
    isPractice: boolean
    // 1 or 2 in the practice, null in the main part
    practiceRound: number | null
    // 0 = practice, 1 or 2 = section
    section: number
    // the place in its list: 0-5 in a practice round, 0-59 in the main part
    index: number
    // the answer field chosen and its category under the assigned side
    side: AmpSide | null
    response: AmpCategory | null
    // from the mask's frame-stamped onset
    rtMs: number | null
    // no answer within 5000 ms on a technically valid trial
    timeout: boolean
    technical: AmpTechnical | null
    // new presses of F or J and touches of an answer field before the mask
    // (ignored, counted); a held key never counts
    earlyPresses: number
    inputMethod: AmpInputMethod | null
    // measured durations (frame timestamps, ms) and the frame used for the plan
    fixationMs: number | null
    primeMs: number | null
    blankMs: number | null
    symbolMs: number | null
    frameMs: number | null
    timestampIso: string
}

export type AmpAwareness = "symbols" | "pictures" | "both" | "unsure" | "none"
export const AMP_AWARENESS_ANSWERS: readonly AmpAwareness[] = ["symbols", "pictures", "both", "unsure", "none"]

export interface AmpEndRecord {
    kind: "end"
    // "Skip today" on the start screen: nothing else was recorded
    skipped: boolean
    // timely answers (0 to 5000 ms after the mask's onset) per practice round
    practiceTimely: number[]
    pleasantSide: AmpPleasantSide
    seed: number
    generatorVersion: string
    materialVersion: string
    uiLanguage: string
    // the awareness question after the 60 trials (null: not reached)
    awareness: AmpAwareness | null
    // the median frame of each measurement (before the practice, the
    // sections and after pauses)
    frameMeasurements: Array<number | null>
    devicePixelRatio: number | null
    // the first practice trial was started on this device in this session
    // run before (repeatMarker.ts); optional for records
    repeat?: boolean
}

export type AmpRecord = AmpTrial | AmpEndRecord

export function isAmpEndRecord(record: AmpRecord): record is AmpEndRecord {
    return (record as AmpEndRecord).kind === "end"
}

export type AmpTrialEnd =
    | { kind: "answer"; side: AmpSide; atMs: number; method: AmpInputMethod }
    | { kind: "timeout" }
    | { kind: "technical"; reason: AmpTechnical }

export interface AmpTrialRecordInput {
    item: AmpItem
    stage: AmpStage
    index: number
    practiceRound: number | null
    end: AmpTrialEnd
    pleasantSide: AmpPleasantSide
    // the frame timestamps at which each step was entered
    onsets: Partial<Record<AmpStep, number>>
    frameMs: number | null
    earlyPresses: number
    timestampIso: string
}

const difference = (onsets: Partial<Record<AmpStep, number>>, from: AmpStep, to: AmpStep): number | null => {
    const start = onsets[from]
    const stop = onsets[to]
    return typeof start === "number" && typeof stop === "number" && Number.isFinite(start) && Number.isFinite(stop) ? Number((stop - start).toFixed(1)) : null
}

// the measured photo, blank and symbol phases against their plan (35 ms)
export function isAmpTimingInvalid(primeMs: number | null, blankMs: number | null, symbolMs: number | null): boolean {
    const off = (measured: number | null, planned: number) => measured !== null && Math.abs(measured - planned) > AMP_TIMING.TIMING_TOLERANCE_MS
    return off(primeMs, AMP_TIMING.PRIME_MS) || off(blankMs, AMP_TIMING.BLANK_MS) || off(symbolMs, AMP_TIMING.SYMBOL_MS)
}

// One presentation as a trial record (pure, so the rules are tested): an
// interruption makes the trial technical and leaves it without an answer; a
// phase off its plan by more than 35 ms makes it technical too (the answer
// stays in the record but is not scored); an answer later than the 5000 ms
// (a late timer) is a timeout. The time is stored in whole ms rounded down,
// so the 100 ms rule on the stored value equals the rule on the measured
// one (99.6 ms stays an anticipation, 5000.0 ms is valid).
export function buildAmpTrialRecord(input: AmpTrialRecordInput): AmpTrial {
    const { item, stage, index, end, onsets } = input
    const interruption = end.kind === "technical" ? end.reason : null
    const maskOnset = onsets.mask
    let side: AmpSide | null = end.kind === "answer" ? end.side : null
    let rtMs = end.kind === "answer" && typeof maskOnset === "number" ? end.atMs - maskOnset : null
    if (rtMs !== null && (rtMs > AMP_TIMING.RESPONSE_LIMIT_MS || rtMs < 0)) {
        side = null
        rtMs = null
    }
    const primeMs = difference(onsets, "prime", "blank")
    const blankMs = difference(onsets, "blank", "symbol")
    const symbolMs = difference(onsets, "symbol", "mask")
    const technical: AmpTechnical | null = interruption ?? (isAmpTimingInvalid(primeMs, blankMs, symbolMs) ? "timing" : null)
    const answered = interruption === null ? side : null
    return {
        kind: "trial",
        condition: item.condition,
        photoId: item.photoId,
        symbolId: item.symbolId,
        stage,
        isPractice: stage === "practice",
        practiceRound: stage === "practice" ? input.practiceRound : null,
        section: stage === "main" ? (index < AMP_STRUCTURE.TRIALS_PER_SECTION ? 1 : 2) : 0,
        index,
        side: answered,
        response: answered === null ? null : categoryForSide(answered, input.pleasantSide),
        // rounded down; the nanosecond only absorbs the floating-point
        // remainder of the subtraction (a press 100 ms after the mask's
        // onset never becomes 99)
        rtMs: answered !== null && rtMs !== null ? Math.floor(rtMs + 1e-6) : null,
        timeout: technical === null && answered === null,
        technical,
        earlyPresses: Math.max(0, Math.round(input.earlyPresses)),
        inputMethod: answered !== null && end.kind === "answer" ? end.method : null,
        fixationMs: difference(onsets, "fixation", "prime"),
        primeMs,
        blankMs,
        symbolMs,
        frameMs: input.frameMs === null ? null : Number(input.frameMs.toFixed(3)),
        timestampIso: input.timestampIso
    }
}

export type AmpOutcome = "valid" | "anticipation" | "timeout" | "technical"

export function classifyAmpTrial(trial: Pick<AmpTrial, "technical" | "response" | "rtMs">): AmpOutcome {
    if (trial.technical !== null) return "technical"
    if (trial.response === null || trial.rtMs === null || trial.rtMs > AMP_THRESHOLDS.RT_MAX_MS) return "timeout"
    if (trial.rtMs < AMP_THRESHOLDS.RT_MIN_MS) return "anticipation"
    return "valid"
}

// the practice gate: an answer within the window from the mask's onset
// (content is not scored, an answer under 100 ms counts here); trials
// voided by an interruption are shown again and do not count
export function isTimelyPracticeAnswer(trial: Pick<AmpTrial, "technical" | "response" | "rtMs">): boolean {
    if (trial.technical !== null && AMP_INTERRUPTIONS.has(trial.technical)) return false
    return trial.response !== null && trial.rtMs !== null && trial.rtMs >= 0 && trial.rtMs <= AMP_TIMING.RESPONSE_LIMIT_MS
}

// the practice trials of a round that count (not voided by an interruption)
export function countedPracticeTrials(trials: readonly AmpTrial[], round: number): AmpTrial[] {
    return trials.filter((trial) => trial.isPractice && trial.practiceRound === round && !(trial.technical !== null && AMP_INTERRUPTIONS.has(trial.technical)))
}

// --- the compact trial strings ------------------------------------------------------
//
// One section of 30 main trials as one string, 12 characters per trial,
// separated by commas (389 characters): the prime condition (p positive
// photo, n negative photo, g grey square; letters, so no spreadsheet reads
// the cell as a formula and the CSV writer adds no apostrophe), the OASIS
// photo number in three
// digits (000 for the grey square), the symbol number in two digits (01-60
// for Z01-Z60), the answer (a rather pleasant, u rather unpleasant, x none),
// the time from the mask's onset in four digits (0000-5000, ---- without an
// answer) and the outcome (v valid, e anticipation under 100 ms, o no answer
// in time, h hidden page, b window lost the focus, g window width, stimulus
// area or orientation changed, z zoom or pinch zoom changed, t a phase more
// than 35 ms off its plan). Example: p25617a0743v is a positive photo
// (OASIS I256), symbol Z17, rather pleasant after 743 ms, valid.

const CONDITION_CODES: Record<AmpCondition, string> = { positive: "p", negative: "n", neutral: "g" }
const OUTCOME_CODES: Record<AmpTechnical, string> = { hidden: "h", blur: "b", width: "g", stage: "g", orientation: "g", zoom: "z", pinch: "z", timing: "t" }

export function ampOutcomeCode(trial: Pick<AmpTrial, "technical" | "response" | "rtMs">): string {
    if (trial.technical !== null) return OUTCOME_CODES[trial.technical] ?? "t"
    const outcome = classifyAmpTrial(trial)
    return outcome === "valid" ? "v" : outcome === "anticipation" ? "e" : "o"
}

export function ampTrialCode(trial: AmpTrial): string {
    const photo = trial.photoId ? trial.photoId.replace(/^I/, "").padStart(3, "0") : "000"
    const symbol = trial.symbolId.replace(/^[A-Z]/, "").padStart(2, "0")
    const answer = trial.response === "pleasant" ? "a" : trial.response === "unpleasant" ? "u" : "x"
    const rt = trial.response !== null && typeof trial.rtMs === "number" ? String(Math.min(9999, Math.max(0, trial.rtMs))).padStart(4, "0") : "----"
    return `${CONDITION_CODES[trial.condition]}${photo}${symbol}${answer}${rt}${ampOutcomeCode(trial)}`
}

export interface DecodedAmpTrial {
    condition: AmpCondition
    photoId: string | null
    symbolId: string
    response: AmpCategory | null
    rtMs: number | null
    outcome: string
}

// the reverse of ampTrialCode (the instructor guide documents the format)
export function decodeAmpTrials(text: string): DecodedAmpTrial[] {
    if (typeof text !== "string" || text.length === 0) return []
    return text.split(",").flatMap((code): DecodedAmpTrial[] => {
        const match = /^([png])(\d{3})(\d{2})([aux])(\d{4}|----)([vehobgzt])$/.exec(code)
        if (!match) return []
        const condition: AmpCondition = match[1] === "p" ? "positive" : match[1] === "n" ? "negative" : "neutral"
        return [{
            condition,
            photoId: match[2] === "000" ? null : `I${Number(match[2])}`,
            symbolId: `Z${match[3]}`,
            response: match[4] === "a" ? "pleasant" : match[4] === "u" ? "unpleasant" : null,
            rtMs: match[5] === "----" ? null : Number(match[5]),
            outcome: match[6]
        }]
    })
}

// --- summary ------------------------------------------------------------------------------

// skipped: "Skip today" on the start screen; practiceFailed: two practice
// rounds below 4 timely answers; incomplete: fewer than the 60 planned main
// trials; tooFewValid: fewer than 12 valid judgements in a condition
export type AmpEffectReason = "skipped" | "practiceFailed" | "incomplete" | "tooFewValid"

export interface AmpConditionCounts {
    trials: number
    pleasant: number
    valid: number
    timeout: number
    anticipation: number
    technical: number
}

export interface AmpSummary {
    // the personal contrast: positivePct - negativePct, points (three
    // decimals, from the stored shares); null with the reason when the run
    // does not qualify
    ampDelta: number | null
    effectReason: AmpEffectReason | null
    // the share of "rather pleasant" among the valid judgements per
    // condition, percent with three decimals (null without a valid
    // judgement); rounded only for display
    positivePct: number | null
    neutralPct: number | null
    negativePct: number | null
    posPleasant: number
    posValid: number
    posTimeout: number
    posAnticipation: number
    posTechnical: number
    neuPleasant: number
    neuValid: number
    neuTimeout: number
    neuAnticipation: number
    neuTechnical: number
    negPleasant: number
    negValid: number
    negTimeout: number
    negAnticipation: number
    negTechnical: number
    // main trials run (voided ones included); complete: all 60
    mainTrials: number
    complete: boolean
    validCount: number
    timeoutCount: number
    anticipationCount: number
    technicalCount: number
    techHidden: number
    techBlur: number
    techLayout: number
    techTiming: number
    earlyPresses: number
    // descriptive only, never an exclusion: the same category for every
    // valid judgement; only for a run with a personal contrast (null
    // otherwise: one or two valid judgements say nothing about a rater)
    allSameResponse: boolean | null
    // quality only: the median time of the valid judgements
    rtMedian: number | null
    // the medians of the measured phases of the main trials
    primeMsMedian: number | null
    blankMsMedian: number | null
    symbolMsMedian: number | null
    // the median of the frame measurements (ms)
    frameMs: number | null
    // the awareness question (exploratory, never an exclusion; null: not asked)
    awareness: AmpAwareness | null
    practiceRounds: number
    practiceTimely1: number | null
    practiceTimely2: number | null
    practicePassed: boolean
    pleasantSide: AmpPleasantSide | null
    // the page language of the run (German and English runs are pooled)
    language: string | null
    materialVersion: string
    generatorVersion: string
    seed: number | null
    // the compact trial strings of the two sections (see ampTrialCode)
    trialsSection1: string
    trialsSection2: string
    skipped: boolean
    // a later run of the same device in the same session run
    // (repeatMarker.ts): the server keeps it apart from the device's
    // earlier run, and qualityExclude leaves it out of the class figures
    // (the first participation counts)
    repeat: boolean
    qualityExclude: boolean
    // the platform's quality fields, both always 0: the task's own rules
    // (complete run, 12 valid judgements per condition) decide who is in the
    // class figure; anticipations and timeouts are counted above
    suspectCount: number
    timeoutRate: number
}

const CONDITION_PREFIX: Record<AmpCondition, "pos" | "neu" | "neg"> = { positive: "pos", neutral: "neu", negative: "neg" }

export function countCondition(trials: readonly AmpTrial[], condition: AmpCondition): AmpConditionCounts {
    const counts: AmpConditionCounts = { trials: 0, pleasant: 0, valid: 0, timeout: 0, anticipation: 0, technical: 0 }
    for (const trial of trials) {
        if (trial.condition !== condition) continue
        counts.trials += 1
        const outcome = classifyAmpTrial(trial)
        counts[outcome] += 1
        if (outcome === "valid" && trial.response === "pleasant") counts.pleasant += 1
    }
    return counts
}

// a share in percent with three decimals (12 of 18 = 66.667); displays round it
function percentOrNull(numerator: number, denominator: number): number | null {
    return denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(3)) : null
}

function finiteMedian(values: Array<number | null>, digits = 1): number | null {
    return roundOrNull(medianOrNull(values.filter((value): value is number => typeof value === "number" && Number.isFinite(value))), digits)
}

export function computeAffectMisattributionSummary(records: readonly AmpRecord[]): AmpSummary {
    const end = records.find(isAmpEndRecord) ?? null
    const trials = records.filter((record): record is AmpTrial => !isAmpEndRecord(record))
    const main = trials.filter((trial) => trial.stage === "main" && !trial.isPractice)
    const practice = trials.filter((trial) => trial.isPractice)
    const counts = Object.fromEntries(AMP_CONDITIONS.map((condition) => [condition, countCondition(main, condition)])) as Record<AmpCondition, AmpConditionCounts>
    // the stored shares; the contrast is computed from exactly these
    const share = (condition: AmpCondition) => percentOrNull(counts[condition].pleasant, counts[condition].valid)

    const rounds = Array.from(new Set(practice.map((trial) => trial.practiceRound).filter((round): round is number => typeof round === "number"))).sort()
    const practiceTimely = end?.practiceTimely ?? rounds.map((round) => countedPracticeTrials(practice, round).filter(isTimelyPracticeAnswer).length)
    const practicePassed = practiceTimely.some((count) => count >= AMP_STRUCTURE.PRACTICE_PASS)
    const skipped = end?.skipped === true && main.length === 0

    let effectReason: AmpEffectReason | null = null
    if (skipped) effectReason = "skipped"
    else if (main.length === 0 && !practicePassed) effectReason = "practiceFailed"
    else if (main.length < AMP_STRUCTURE.MAIN_TRIALS) effectReason = "incomplete"
    else if (AMP_CONDITIONS.some((condition) => counts[condition].valid < AMP_THRESHOLDS.MIN_VALID_PER_CONDITION)) effectReason = "tooFewValid"

    const positive = share("positive")
    const neutral = share("neutral")
    const negative = share("negative")
    const valid = main.filter((trial) => classifyAmpTrial(trial) === "valid")
    const categories = new Set(valid.map((trial) => trial.response))
    // only a run with a personal contrast says something about the rater
    const allSame = effectReason === null && valid.length > 0 ? categories.size === 1 : null
    const awareness = end?.awareness ?? null
    const repeat = end?.repeat === true
    const technical = (reasons: readonly AmpTechnical[]) => main.filter((trial) => trial.technical !== null && reasons.includes(trial.technical)).length
    const sectionString = (section: number) => main.filter((trial) => trial.section === section).sort((a, b) => a.index - b.index).map(ampTrialCode).join(",")
    const frames = (end?.frameMeasurements ?? []).filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    const perCondition = Object.fromEntries(AMP_CONDITIONS.flatMap((condition) => {
        const prefix = CONDITION_PREFIX[condition]
        const count = counts[condition]
        return [
            [`${prefix}Pleasant`, count.pleasant],
            [`${prefix}Valid`, count.valid],
            [`${prefix}Timeout`, count.timeout],
            [`${prefix}Anticipation`, count.anticipation],
            [`${prefix}Technical`, count.technical]
        ]
    })) as Pick<AmpSummary, "posPleasant" | "posValid" | "posTimeout" | "posAnticipation" | "posTechnical" | "neuPleasant" | "neuValid" | "neuTimeout" | "neuAnticipation" | "neuTechnical" | "negPleasant" | "negValid" | "negTimeout" | "negAnticipation" | "negTechnical">

    return {
        ampDelta: effectReason === null && positive !== null && negative !== null ? Number((positive - negative).toFixed(3)) : null,
        effectReason,
        positivePct: positive,
        neutralPct: neutral,
        negativePct: negative,
        ...perCondition,
        mainTrials: main.length,
        complete: main.length >= AMP_STRUCTURE.MAIN_TRIALS,
        validCount: valid.length,
        timeoutCount: main.filter((trial) => classifyAmpTrial(trial) === "timeout").length,
        anticipationCount: main.filter((trial) => classifyAmpTrial(trial) === "anticipation").length,
        technicalCount: main.filter((trial) => trial.technical !== null).length,
        techHidden: technical(["hidden"]),
        techBlur: technical(["blur"]),
        techLayout: technical(["width", "zoom", "pinch", "orientation", "stage"]),
        techTiming: technical(["timing"]),
        earlyPresses: main.reduce((sum, trial) => sum + (Number.isFinite(trial.earlyPresses) ? trial.earlyPresses : 0), 0),
        allSameResponse: allSame,
        rtMedian: finiteMedian(valid.map((trial) => trial.rtMs), 0),
        primeMsMedian: finiteMedian(main.map((trial) => trial.primeMs)),
        blankMsMedian: finiteMedian(main.map((trial) => trial.blankMs)),
        symbolMsMedian: finiteMedian(main.map((trial) => trial.symbolMs)),
        frameMs: frames.length > 0 ? roundOrNull(medianOrNull(frames), 2) : null,
        awareness,
        practiceRounds: practiceTimely.length,
        practiceTimely1: practiceTimely[0] ?? null,
        practiceTimely2: practiceTimely[1] ?? null,
        practicePassed,
        pleasantSide: end && isPleasantSide(end.pleasantSide) ? end.pleasantSide : null,
        language: end?.uiLanguage ?? null,
        materialVersion: end?.materialVersion ?? AMP_MATERIAL_VERSION,
        generatorVersion: end?.generatorVersion ?? AMP_GENERATOR_VERSION,
        seed: end && Number.isFinite(end.seed) ? end.seed : null,
        trialsSection1: sectionString(1),
        trialsSection2: sectionString(2),
        skipped,
        repeat,
        qualityExclude: repeat,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// the photo of a trial (null for the grey square), for the runner
export function primePhotoOf(item: Pick<AmpItem, "photoId">) {
    return photoById(item.photoId)
}

// --- rehearsal ------------------------------------------------------------------------------

export interface SimulatedAmpProfile {
    // the probability of "rather pleasant" after the grey square
    base: number
    // positive minus negative photo, as a probability
    effect: number
    timeoutRate: number
    anticipationRate: number
    technicalRate: number
}

export function drawSimulatedAmpProfile(random: () => number): SimulatedAmpProfile {
    // one student in ten answers slowly (many timeouts: too few valid judgements)
    const slow = random() < 0.1
    const normal = () => (random() + random() + random() + random() - 2) / 0.58
    return {
        base: 0.35 + random() * 0.3,
        effect: Math.max(-0.2, Math.min(0.5, 0.14 + normal() * 0.12)),
        timeoutRate: slow ? 0.45 + random() * 0.2 : random() * 0.04,
        anticipationRate: random() * 0.02,
        technicalRate: random() * 0.02
    }
}

const clampProbability = (value: number) => Math.min(0.98, Math.max(0.02, value))

// a complete simulated run as the runner would record it: the plan of a
// fresh seed, every answer drawn from the profile
export function simulateAmpRecords(random: () => number, profile: SimulatedAmpProfile, pleasantSide: AmpPleasantSide, uiLanguage = "en", frameMs = 1000 / 60): AmpRecord[] {
    const seed = 1 + Math.min(2147483646, Math.floor(random() * 2147483646))
    const plan = buildAmpPlan(seed)
    const records: AmpRecord[] = []
    const probability: Record<AmpCondition, number> = {
        positive: clampProbability(profile.base + profile.effect / 2),
        neutral: clampProbability(profile.base + profile.effect * 0.1),
        negative: clampProbability(profile.base - profile.effect / 2)
    }
    // the frame nearest to the plan, as the runner switches (frameTiming.ts isFrameDue)
    const frames = (duration: number) => Math.max(1, Math.ceil((duration - frameMs / 2) / frameMs - 1e-9)) * frameMs
    const simulate = (item: AmpItem, stage: AmpStage, index: number, round: number | null, timeoutRate = profile.timeoutRate): AmpTrial => {
        const fixation = 1000
        const prime = fixation + AMP_TIMING.FIXATION_MS
        const blank = prime + frames(AMP_TIMING.PRIME_MS)
        const symbol = blank + frames(AMP_TIMING.BLANK_MS)
        const mask = symbol + frames(AMP_TIMING.SYMBOL_MS)
        const technical = random() < profile.technicalRate
        const timeout = !technical && random() < timeoutRate
        const anticipation = !technical && !timeout && random() < profile.anticipationRate
        const pleasant = random() < probability[item.condition]
        const rt = anticipation ? 40 + Math.round(random() * 50) : Math.round(Math.exp(Math.log(850) + ((random() + random() + random() - 1.5) * 0.7)))
        const answerAt = mask + Math.min(AMP_TIMING.RESPONSE_LIMIT_MS, rt)
        return buildAmpTrialRecord({
            item,
            stage,
            index,
            practiceRound: round,
            end: technical ? { kind: "technical", reason: random() < 0.5 ? "hidden" : "blur" } : timeout ? { kind: "timeout" } : { kind: "answer", side: sideForCategory(pleasant ? "pleasant" : "unpleasant", pleasantSide), atMs: answerAt, method: random() < 0.5 ? "key" : "touch" },
            pleasantSide,
            onsets: { fixation, prime, blank, symbol, mask },
            frameMs,
            earlyPresses: random() < 0.05 ? 1 : 0,
            timestampIso: "2026-10-14T00:00:00.000Z"
        })
    }
    // the practice with fewer timeouts; a second round (without any) when
    // the first stays under 4 timely answers, as the runner would repeat it
    const practiceTimely: number[] = []
    for (let round = 1; round <= AMP_STRUCTURE.PRACTICE_ATTEMPTS; round++) {
        const trials = plan.practice[round - 1].map((item, index) => simulate(item, "practice", index, round, round === 1 ? profile.timeoutRate / 3 : 0))
        records.push(...trials)
        practiceTimely.push(countedPracticeTrials(trials, round).filter(isTimelyPracticeAnswer).length)
        if (practiceTimely[practiceTimely.length - 1] >= AMP_STRUCTURE.PRACTICE_PASS) break
    }
    plan.sections.flat().forEach((item, index) => records.push(simulate(item, "main", index, null)))
    records.push({
        kind: "end",
        skipped: false,
        practiceTimely,
        pleasantSide,
        seed,
        generatorVersion: plan.generatorVersion,
        materialVersion: AMP_MATERIAL_VERSION,
        uiLanguage,
        awareness: AMP_AWARENESS_ANSWERS[Math.min(AMP_AWARENESS_ANSWERS.length - 1, Math.floor(random() * AMP_AWARENESS_ANSWERS.length))],
        frameMeasurements: [frameMs, frameMs, frameMs],
        devicePixelRatio: null
    })
    return records
}

// "Simulate class": every synthetic student is a fresh simulated run (a
// personal base rate of pleasant judgements and a personal photo effect,
// binomial answers, a few timeouts, anticipations and interruptions, one in
// ten so slow that too few judgements are valid), scored by the task's own
// summary, so the counts, shares, contrast and trial strings agree. The
// side of "rather pleasant" is the one the session assigned
// (applyAssignmentToSummary has set pleasantSide), the language the seed's;
// a skipped seed stays skipped. A synthetic student is a fresh device, never
// a repeat, even when the seed run was one.
export function reconcileSimulatedAffectMisattributionSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    if (seed.skipped === true) return { ...seed, pleasantSide: isPleasantSide(variant.pleasantSide) ? variant.pleasantSide : seed.pleasantSide, repeat: false, qualityExclude: false }
    const side = isPleasantSide(variant.pleasantSide) ? variant.pleasantSide : drawPleasantSide(random)
    const language = typeof seed.language === "string" ? seed.language : "en"
    const frameMs = typeof seed.frameMs === "number" && seed.frameMs > 0 ? seed.frameMs : 1000 / 60
    const records = simulateAmpRecords(random, drawSimulatedAmpProfile(random), side, language, frameMs)
    return computeAffectMisattributionSummary(records) as unknown as Record<string, unknown>
}
