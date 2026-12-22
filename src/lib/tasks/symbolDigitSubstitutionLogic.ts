// Symbol digit substitution: code table, trial plan and scoring (unit-tested
// in tests/symbolDigitSubstitution.test.ts). The runner
// (symbol_digit_substitution.tsx) shows the plan; nothing here touches the
// DOM. Pure TypeScript with relative imports only, so the unit tests can
// import it without JSX or the @/ alias.

import { differenceOrNull, medianOrNull, roundOrNull, shuffle } from "./taskMath"

export interface SymbolDigitSubstitutionTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    symbol: string
    correctDigit: number
    response: number | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface SymbolDigitSubstitutionSummary {
    correctCount: number
    accuracy: number
    medianRt: number | null
    earlyRt: number | null
    lateRt: number | null
    fatigueCost: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

// the code table: the same for the whole task
export const SYMBOL_MAP = [
    { symbol: "@", digit: 1 },
    { symbol: "#", digit: 2 },
    { symbol: "%", digit: 3 },
    { symbol: "&", digit: 4 }
]

export interface SymbolDigitStimulus {
    symbol: string
    digit: number
    isPractice: boolean
}

// The deck of the runner before v0.25.0: the four symbols in turn up to the
// count, shuffled. The same generator deals the practice block, so four
// practice trials show each symbol once.
export function buildSymbolDigitDeck(count: number, isPractice: boolean, random: () => number = Math.random): SymbolDigitStimulus[] {
    return shuffle(Array.from({ length: count }, (_, index) => ({ ...SYMBOL_MAP[index % SYMBOL_MAP.length], isPractice })), random)
}

// The run: the practice block first, then the scored deck. The scored deck
// is drawn first, so with the same random numbers it is the deck a run
// without practice gets (with practiceTrials = 0 exactly the deck of the
// runner before v0.25.0).
export function buildSymbolDigitTrialPlan(trialsCount: number, practiceTrials: number, random: () => number = Math.random): SymbolDigitStimulus[] {
    const main = buildSymbolDigitDeck(trialsCount, false, random)
    const practice = practiceTrials > 0 ? buildSymbolDigitDeck(practiceTrials, true, random) : []
    return [...practice, ...main]
}

export function computeSymbolDigitSubstitutionSummary(allTrials: SymbolDigitSubstitutionTrial[]): SymbolDigitSubstitutionSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const valid = trials.filter((trial) => !trial.timeout && !trial.suspectRT && trial.correct)
    const midpoint = Math.max(1, Math.floor(valid.length / 2))
    const early = valid.slice(0, midpoint)
    const late = valid.slice(midpoint)
    // A half without a single valid correct trial has no median (null), and
    // then there is no fatigue cost either (0 or 1 valid trials in the run).
    const earlyRt = roundOrNull(medianOrNull(early.map((trial) => trial.rtMs)))
    const lateRt = roundOrNull(medianOrNull(late.map((trial) => trial.rtMs)))

    return {
        correctCount: trials.filter((trial) => trial.correct).length,
        accuracy: trials.length ? Math.round((trials.filter((trial) => trial.correct).length / trials.length) * 100) : 0,
        medianRt: roundOrNull(medianOrNull(valid.map((trial) => trial.rtMs))),
        earlyRt,
        lateRt,
        fatigueCost: differenceOrNull(lateRt, earlyRt),
        suspectWarning: trials.length > 0 && (trials.filter((trial) => trial.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: trials.length > 0 && (trials.filter((trial) => trial.timeout).length / trials.length) > 0.1
    }
}
