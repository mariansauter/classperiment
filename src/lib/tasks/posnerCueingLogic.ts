// Posner cueing (posner_cueing): the deck, the trial records and the
// summary, shared by the runner (posner_cueing.tsx), the duration model and
// the unit tests; no React. Two boxes left and right of a fixation cross; a
// peripheral flash (the cue) in one box or in both, then the target in one
// box. 1.1 (v0.18.20): the target is a triangle pointing up or down, and
// the student answers its direction, never its location, so the cue cannot
// prime the response (a location response mixes cueing with response
// priming); the cue-target SOA and the share of valid directional cues are
// settings (POSNER_TIMING, PosnerCueingSettings in taskMetadata.ts). The
// scoring is unchanged: per condition the median RT of the correct,
// unsuspicious answers, the cueing effect as invalid minus valid.
// 1.2 (v0.29.0): the cue type (POSNER_CUE_TYPE). Without it, or with the
// peripheral flash, every function here deals, draws and scores exactly as
// in 1.1 (the same random numbers in the same order). The central arrow
// has no neutral trials: every trial is directional, validPct percent of
// them valid, and the practice alternates valid and invalid. The scoring
// is the same for both; the arrow's runs simply have no neutral trials
// (medNeutral empty, errNeutral 0.0).
import { toToken } from "../keys"
import { differenceOrNull, medianOrNull, roundOrNull, shuffle } from "./taskMath"
import { POSNER_CUE_TYPE, POSNER_STRUCTURE } from "./taskMetadata"

export type PosnerCondition = "valid" | "invalid" | "neutral"
export type PosnerSide = "left" | "right"
export type PosnerCue = "left" | "right" | "both"
// the triangle's direction, which is also the answer
export type PosnerShape = "up" | "down"

export interface PosnerStimulus {
    condition: PosnerCondition
    cueDirection: PosnerCue
    targetDirection: PosnerSide
    targetShape: PosnerShape
    isPractice: boolean
}

export interface PosnerTrial {
    trialIndex: number
    isPractice: boolean
    condition: PosnerCondition
    cueDirection: PosnerCue
    targetDirection: PosnerSide
    targetShape: PosnerShape
    response: PosnerShape | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface PosnerSummary {
    // null = no correct trial in that condition (no median, no effect)
    medValid: number | null
    medInvalid: number | null
    medNeutral: number | null
    errValid: string
    errInvalid: string
    errNeutral: string
    cueingEffect: number | null
    suspectCount: number
    suspectWarning: boolean
    timeoutRate: number
    timeoutWarning: boolean
}

// the keys: F for a triangle pointing up, J for one pointing down (the
// phone's two side buttons carry the same labels)
export const POSNER_KEYS: Readonly<Record<string, PosnerShape>> = { F: "up", J: "down" }

// a key token ("f"; the runner passes keys.ts keyToken of the keydown) or a
// key value ("F")
export function posnerShapeForKey(key: string): PosnerShape | null {
    const token = toToken(key)
    return token !== null && token.length === 1 ? POSNER_KEYS[token.toUpperCase()] ?? null : null
}

// the deck's condition counts: one trial in five neutral (both boxes
// flash), of the directional cues validPct percent valid. 1.2: the central
// arrow (cueType 1) has no neutral trial, so all trials are directional
// (64 at 75 %: 48 valid, 16 invalid)
export function posnerDeckCounts(trialsCount: number, validPct: number, cueType: number = POSNER_CUE_TYPE.PERIPHERAL): { valid: number; invalid: number; neutral: number } {
    const total = Math.max(0, Math.round(trialsCount))
    const neutral = cueType === POSNER_CUE_TYPE.CENTRAL ? 0 : Math.round(total * POSNER_STRUCTURE.NEUTRAL_SHARE)
    const directional = total - neutral
    const invalid = Math.round(directional * (1 - Math.min(100, Math.max(0, validPct)) / 100))
    return { valid: directional - invalid, invalid, neutral }
}

// 1.2: the rule the central arrow's instructions state, true for the deck
// the session deals: "3 out of 4" when exactly three quarters of the trials
// are valid (75 % with the create page's trial counts, multiples of 4),
// "half" when exactly half are (50 %: the arrow does not help to predict
// the box), otherwise "about" a percentage: the setting's, unless the deck's
// whole trials put its real share 2.5 points or more away from it (a short
// deck), then the real share rounded
export type PosnerCentralRule = { kind: "threeOfFour" } | { kind: "half" } | { kind: "percent"; percent: number }

export function posnerCentralRule(trialsCount: number, validPct: number): PosnerCentralRule {
    const counts = posnerDeckCounts(trialsCount, validPct, POSNER_CUE_TYPE.CENTRAL)
    const total = counts.valid + counts.invalid
    if (total > 0 && counts.valid * 4 === total * 3) return { kind: "threeOfFour" }
    if (total > 0 && counts.valid * 2 === total) return { kind: "half" }
    const actual = total > 0 ? (100 * counts.valid) / total : validPct
    return { kind: "percent", percent: Math.abs(actual - validPct) < 2.5 ? validPct : Math.round(actual) }
}

function cueFor(condition: PosnerCondition, targetDirection: PosnerSide): PosnerCue {
    if (condition === "neutral") return "both"
    if (condition === "valid") return targetDirection
    return targetDirection === "left" ? "right" : "left"
}

// a condition's trials: the target side alternates (an odd leftover drawn at
// random), the shape alternates within each side, so side and shape are
// balanced and independent; the cue (the flashing box, or the arrow's
// direction) follows the side by the condition, so it is balanced too
export function buildPosnerCondition(condition: PosnerCondition, count: number, random: () => number = Math.random): PosnerStimulus[] {
    const items: PosnerStimulus[] = []
    for (let index = 0; index < count; index++) {
        const lastOdd = index === count - 1 && count % 2 === 1
        const targetDirection: PosnerSide = lastOdd ? (random() < 0.5 ? "left" : "right") : index % 2 === 0 ? "left" : "right"
        const targetShape: PosnerShape = (index + (index >> 1)) % 2 === 0 ? "up" : "down"
        items.push({ condition, cueDirection: cueFor(condition, targetDirection), targetDirection, targetShape, isPractice: false })
    }
    return items
}

// the shuffled main deck (1.2: the central arrow's has no neutral trials;
// an empty condition draws nothing, so the peripheral deck is 1.1's)
export function buildPosnerDeck(trialsCount: number, validPct: number, random: () => number = Math.random, cueType: number = POSNER_CUE_TYPE.PERIPHERAL): PosnerStimulus[] {
    const counts = posnerDeckCounts(trialsCount, validPct, cueType)
    return shuffle([
        ...buildPosnerCondition("valid", counts.valid, random),
        ...buildPosnerCondition("invalid", counts.invalid, random),
        ...buildPosnerCondition("neutral", counts.neutral, random)
    ], random)
}

// the practice: valid, invalid and neutral in turn, so every cue is seen;
// the target side at random, the shape alternating. 1.2: the central
// arrow's practice has valid and invalid arrows only (no neutral), in the
// proportion the instructions state just before it: with a predictive arrow
// (validPct above 50) valid, invalid, valid, valid in turn, so the default
// four practice trials are 3 out of 4 valid and two already show both kinds;
// at 50 % valid and invalid alternate
export function buildPosnerPractice(count: number, random: () => number = Math.random, cueType: number = POSNER_CUE_TYPE.PERIPHERAL, validPct = 75): PosnerStimulus[] {
    const conditions: PosnerCondition[] = cueType === POSNER_CUE_TYPE.CENTRAL
        ? (validPct > 50 ? ["valid", "invalid", "valid", "valid"] : ["valid", "invalid"])
        : ["valid", "invalid", "neutral"]
    const items: PosnerStimulus[] = []
    for (let index = 0; index < Math.max(0, count); index++) {
        const condition = conditions[index % conditions.length]
        const targetDirection: PosnerSide = random() < 0.5 ? "left" : "right"
        items.push({ condition, cueDirection: cueFor(condition, targetDirection), targetDirection, targetShape: index % 2 === 0 ? "up" : "down", isPractice: true })
    }
    return items
}

export function computePosnerSummary(trials: readonly PosnerTrial[]): PosnerSummary {
    const main = trials.filter((trial) => trial.isPractice !== true)
    // RT medians use correct, timely, unsuspicious answers only; the error rates every trial
    const rtTrials = main.filter((trial) => trial.correct && !trial.timeout && !trial.suspectRT)
    const medianOf = (condition: PosnerCondition) => roundOrNull(medianOrNull(rtTrials.filter((trial) => trial.condition === condition).map((trial) => trial.rtMs)))
    const errorsOf = (condition: PosnerCondition) => {
        const all = main.filter((trial) => trial.condition === condition)
        return all.length ? ((all.filter((trial) => !trial.correct).length / all.length) * 100).toFixed(1) : "0.0"
    }
    const medValid = medianOf("valid")
    const medInvalid = medianOf("invalid")
    const suspects = main.filter((trial) => trial.suspectRT).length
    const timeouts = main.filter((trial) => trial.timeout).length
    return {
        medValid,
        medInvalid,
        medNeutral: medianOf("neutral"),
        errValid: errorsOf("valid"),
        errInvalid: errorsOf("invalid"),
        errNeutral: errorsOf("neutral"),
        cueingEffect: differenceOrNull(medInvalid, medValid),
        suspectCount: suspects,
        suspectWarning: main.length > 0 && suspects / main.length > 0.1,
        timeoutRate: main.length > 0 ? Math.round((timeouts / main.length) * 100) : 0,
        timeoutWarning: main.length > 0 && timeouts / main.length > 0.1
    }
}
