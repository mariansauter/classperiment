// Simon task: trial plan and scoring (unit-tested in tests/simon.test.ts).
// The runner (simon.tsx) shows the plan; nothing here touches the DOM.
// Pure TypeScript with relative imports only, so the unit tests can import
// it without JSX or the @/ alias.

import { differenceOrNull, medianOrNull, roundOrNull, shuffle } from "./taskMath"

export type SimonCondition = "congruent" | "incongruent"
export type SimonSide = "left" | "right"
export type SimonColor = "blue" | "green"

export interface SimonTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    condition: SimonCondition
    stimulusSide: SimonSide
    color: SimonColor
    response: SimonSide | null // mapped from F/J
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface SimonSummary {
    // null = no correct trial in that condition (no median, no effect)
    medCongruent: number | null
    medIncongruent: number | null
    errCongruent: string
    errIncongruent: string
    simonEffect: number | null
    suspectCount: number
    suspectWarning: boolean
    timeoutRate: number
    timeoutWarning: boolean
}

// F = left, blue; J = right, green
export interface SimonStimulus {
    color: SimonColor
    stimulusSide: SimonSide
    condition: SimonCondition
    isPractice: boolean
}

// Exact balanced deck: 50/50 congruent/incongruent, side balanced within
// condition, shuffled. The same generator deals the practice block.
export function buildSimonDeck(count: number, isPractice: boolean, random: () => number = Math.random): SimonStimulus[] {
    const congruentCount = Math.floor(count / 2)
    const incongruentCount = count - congruentCount

    const buildCondition = (condition: SimonCondition, conditionCount: number): SimonStimulus[] => {
        const sides: SimonSide[] = []
        for (let i = 0; i < Math.floor(conditionCount / 2); i++) sides.push("left", "right")
        if (conditionCount % 2 !== 0) sides.push(random() > 0.5 ? "left" : "right")

        // F (left) = blue. J (right) = green.
        // Congruent: blue on left, green on right.
        return sides.map((stimulusSide) => ({
            color: (condition === "congruent") === (stimulusSide === "left") ? "blue" : "green",
            stimulusSide,
            condition,
            isPractice
        }))
    }

    return shuffle([
        ...buildCondition("congruent", congruentCount),
        ...buildCondition("incongruent", incongruentCount)
    ], random)
}

// The run: the practice block first, then the scored deck. The scored deck
// is drawn first, so with the same random numbers it is the deck a run
// without practice gets (and with practiceTrials = 0 the plan is exactly the
// deck of the runner before v0.25.0).
export function buildSimonTrialPlan(trialsCount: number, practiceTrials: number, random: () => number = Math.random): SimonStimulus[] {
    const main = buildSimonDeck(trialsCount, false, random)
    const practice = practiceTrials > 0 ? buildSimonDeck(practiceTrials, true, random) : []
    return [...practice, ...main]
}

export function computeSimonSummary(allTrials: SimonTrial[]): SimonSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    // RT medians use correct responses only; error rates use all trials
    const rtTrials = trials.filter(t => t.correct && !t.timeout && !t.suspectRT)
    const cong = trials.filter(t => t.condition === "congruent")
    const incong = trials.filter(t => t.condition === "incongruent")

    // a condition without a single correct trial has no median (null, not 0 ms)
    const cRt = roundOrNull(medianOrNull(rtTrials.filter(t => t.condition === "congruent").map(t => t.rtMs)))
    const iRt = roundOrNull(medianOrNull(rtTrials.filter(t => t.condition === "incongruent").map(t => t.rtMs)))

    return {
        medCongruent: cRt,
        medIncongruent: iRt,
        errCongruent: cong.length ? ((cong.filter(t => !t.correct).length / cong.length) * 100).toFixed(1) : "0.0",
        errIncongruent: incong.length ? ((incong.filter(t => !t.correct).length / incong.length) * 100).toFixed(1) : "0.0",
        simonEffect: differenceOrNull(iRt, cRt),
        suspectCount: trials.filter(t => t.suspectRT).length,
        suspectWarning: (trials.filter(t => t.suspectRT).length / trials.length) > 0.1,
        timeoutRate: Math.round((trials.filter(t => t.timeout).length / trials.length) * 100),
        timeoutWarning: (trials.filter(t => t.timeout).length / trials.length) > 0.1
    }
}
