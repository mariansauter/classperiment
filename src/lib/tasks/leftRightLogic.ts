// Left-right task: trial plan and scoring (unit-tested in tests/leftRight.test.ts).
// The runner (left_right.tsx) shows the plan; nothing here touches the DOM.
// Pure TypeScript with relative imports only, so the unit tests can import
// it without JSX or the @/ alias.

import { differenceOrNull, medianOrNull, roundOrNull, shuffle } from "./taskMath"

export type LeftRightSide = "left" | "right"

export interface LeftRightTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    word: LeftRightSide
    position: LeftRightSide
    response: LeftRightSide | null
    correct: boolean
    corresponding: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface LeftRightSummary {
    correspondingRt: number | null
    nonCorrespondingRt: number | null
    spatialEffect: number | null
    correspondingAcc: number
    nonCorrespondingAcc: number
    suspectWarning: boolean
    timeoutWarning: boolean
}

export interface LeftRightStimulus {
    word: LeftRightSide
    position: LeftRightSide
    isPractice: boolean
}

// The four cells (word x position) dealt in turn and shuffled: an exactly
// balanced deck for a multiple of four. The same generator deals the
// practice block (four practice trials show every cell once).
export function buildLeftRightDeck(count: number, isPractice: boolean, random: () => number = Math.random): LeftRightStimulus[] {
    const cells: Array<{ word: LeftRightSide; position: LeftRightSide }> = [
        { word: "left", position: "left" },
        { word: "left", position: "right" },
        { word: "right", position: "left" },
        { word: "right", position: "right" }
    ]
    const expanded = Array.from({ length: count }, (_, index) => ({ ...cells[index % cells.length], isPractice }))
    return shuffle(expanded, random)
}

// The run: the practice block first, then the scored deck. The scored deck
// is drawn first, so with the same random numbers it is the deck a run
// without practice gets (and with practiceTrials = 0 the plan is exactly the
// deck of the runner before v0.25.0).
export function buildLeftRightTrialPlan(trialsCount: number, practiceTrials: number, random: () => number = Math.random): LeftRightStimulus[] {
    const main = buildLeftRightDeck(trialsCount, false, random)
    const practice = practiceTrials > 0 ? buildLeftRightDeck(practiceTrials, true, random) : []
    return [...practice, ...main]
}

export function computeLeftRightSummary(allTrials: LeftRightTrial[]): LeftRightSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const valid = trials.filter((trial) => !trial.timeout && !trial.suspectRT && trial.correct)
    const correspondingTrials = valid.filter((trial) => trial.corresponding)
    const nonCorrespondingTrials = valid.filter((trial) => !trial.corresponding)
    const allCorresponding = trials.filter((trial) => trial.corresponding)
    const allNonCorresponding = trials.filter((trial) => !trial.corresponding)

    // null (not 0) when a condition has no correct, valid trial
    const correspondingRt = roundOrNull(medianOrNull(correspondingTrials.map((trial) => trial.rtMs)))
    const nonCorrespondingRt = roundOrNull(medianOrNull(nonCorrespondingTrials.map((trial) => trial.rtMs)))

    return {
        correspondingRt,
        nonCorrespondingRt,
        spatialEffect: differenceOrNull(nonCorrespondingRt, correspondingRt),
        correspondingAcc: allCorresponding.length ? Math.round((allCorresponding.filter((trial) => trial.correct).length / allCorresponding.length) * 100) : 0,
        nonCorrespondingAcc: allNonCorresponding.length ? Math.round((allNonCorresponding.filter((trial) => trial.correct).length / allNonCorresponding.length) * 100) : 0,
        suspectWarning: trials.length > 0 && (trials.filter((trial) => trial.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: trials.length > 0 && (trials.filter((trial) => trial.timeout).length / trials.length) > 0.1
    }
}
