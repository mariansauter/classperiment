// Scoring of the stimulus quality task (clear vs degraded digits 2 and 5),
// kept apart from the JSX in stimulus_quality.tsx so the unit tests
// (tests/detectionSummaries.test.ts) can import it without JSX or the @/ alias.
//
// A cell without trials has no value: a quality level without a single trial
// has no accuracy (null, shown as "—"), not 0 % (owner decision, QA round 3
// known item h). The RTs were already null without a correct, valid trial.

import { differenceOrNull, medianOrNull, roundOrNull, shuffle } from "./taskMath"

export interface StimulusQualityTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    digit: "2" | "5"
    quality: "clear" | "degraded"
    response: "2" | "5" | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface StimulusQualitySummary {
    clearRt: number | null
    degradedRt: number | null
    qualityCost: number | null
    clearAcc: number | null
    degradedAcc: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

export interface StimulusQualityStimulus {
    digit: "2" | "5"
    quality: "clear" | "degraded"
    isPractice: boolean
}

// The four cells (digit x quality) dealt in turn and shuffled: an exactly
// balanced deck for a multiple of four. The same generator deals the
// practice block (four practice trials show every cell once).
export function buildStimulusQualityDeck(count: number, isPractice: boolean, random: () => number = Math.random): StimulusQualityStimulus[] {
    const cells: Array<{ digit: "2" | "5"; quality: "clear" | "degraded" }> = [
        { digit: "2", quality: "clear" },
        { digit: "2", quality: "degraded" },
        { digit: "5", quality: "clear" },
        { digit: "5", quality: "degraded" }
    ]
    const expanded = Array.from({ length: count }, (_, index) => ({ ...cells[index % cells.length], isPractice }))
    return shuffle(expanded, random)
}

// The run: the practice block first, then the scored deck. The scored deck
// is drawn first, so with the same random numbers it is the deck a run
// without practice gets (and with practiceTrials = 0 the plan is exactly the
// deck of the runner before v0.25.0).
export function buildStimulusQualityTrialPlan(trialsCount: number, practiceTrials: number, random: () => number = Math.random): StimulusQualityStimulus[] {
    const main = buildStimulusQualityDeck(trialsCount, false, random)
    const practice = practiceTrials > 0 ? buildStimulusQualityDeck(practiceTrials, true, random) : []
    return [...practice, ...main]
}

function percentCorrectOrNull(trials: StimulusQualityTrial[]): number | null {
    if (!trials.length) return null
    return Math.round((trials.filter((trial) => trial.correct).length / trials.length) * 100)
}

export function computeStimulusQualitySummary(allTrials: StimulusQualityTrial[]): StimulusQualitySummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const valid = trials.filter((trial) => !trial.timeout && !trial.suspectRT && trial.correct)
    const clearTrials = valid.filter((trial) => trial.quality === "clear")
    const degradedTrials = valid.filter((trial) => trial.quality === "degraded")
    const allClear = trials.filter((trial) => trial.quality === "clear")
    const allDegraded = trials.filter((trial) => trial.quality === "degraded")
    // null (not 0) when a condition has no correct, valid trial
    const clearRt = roundOrNull(medianOrNull(clearTrials.map((trial) => trial.rtMs)))
    const degradedRt = roundOrNull(medianOrNull(degradedTrials.map((trial) => trial.rtMs)))

    return {
        clearRt,
        degradedRt,
        qualityCost: differenceOrNull(degradedRt, clearRt),
        clearAcc: percentCorrectOrNull(allClear),
        degradedAcc: percentCorrectOrNull(allDegraded),
        suspectWarning: trials.length > 0 && (trials.filter((trial) => trial.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: trials.length > 0 && (trials.filter((trial) => trial.timeout).length / trials.length) > 0.1
    }
}
