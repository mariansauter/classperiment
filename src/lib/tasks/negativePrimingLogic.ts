// Negative priming: trial plan and scoring (unit-tested in
// tests/negativePriming.test.ts). The runner (negative_priming.tsx) shows
// the plan; nothing here touches the DOM. Pure TypeScript with relative
// imports only, so the unit tests can import it without JSX or the @/ alias.

import { differenceOrNull, medianOrNull, roundOrNull } from "./taskMath"

export type NegativePrimingCondition = "control" | "negative_priming" | "first_trial"

export interface NegativePrimingTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    targetDigit: number
    distractorDigit: number
    condition: NegativePrimingCondition
    response: "odd" | "even" | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface NegativePrimingSummary {
    accOverall: number
    medRtControl: number | null
    medRtNegativePriming: number | null
    negativePrimingEffect: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

export interface NegativePrimingStimulus {
    target: number
    distractor: number
    condition: NegativePrimingCondition
    isPractice: boolean
}

// One sequence of the runner before v0.25.0: negative priming requires the
// N and N+1 dependency, so the pairs are generated in order. Its first
// trial has no trial before it ("first_trial") and is never scored as
// control or negative priming.
export function buildNegativePrimingSequence(count: number, isPractice: boolean, random: () => number = Math.random): NegativePrimingStimulus[] {
    const generated: NegativePrimingStimulus[] = []
    const digits = [2, 3, 4, 5, 6, 7, 8, 9]

    // We generate pairs sequentially
    let lastDistractor = -1
    let lastTarget = -1

    for (let i = 0; i < count; i++) {
        // Is this a negative priming trial? ~50%
        const isNP = i > 0 && random() > 0.5

        let condition: NegativePrimingCondition = i === 0 ? "first_trial" : "control"
        let target = -1
        let distractor = -1

        if (isNP && lastDistractor !== -1) {
            // NP: Target on Trial N becomes Distractor from Trial N-1
            target = lastDistractor
            // Choose a random distractor that is NOT the current target, and NOT the previous target
            const pool = digits.filter(d => d !== target && d !== lastTarget)
            distractor = pool[Math.floor(random() * pool.length)]
            condition = "negative_priming"
        } else {
            // Control Trial: BOTH target and distractor must differ from the previous
            // trial's target AND distractor (full no-repetition control, Tipper 1985),
            // otherwise control RTs are contaminated by repetition/priming effects
            const pool = digits.filter(d => d !== lastDistractor && d !== lastTarget)
            target = pool[Math.floor(random() * pool.length)]
            const distPool = digits.filter(d => d !== target && d !== lastDistractor && d !== lastTarget)
            distractor = distPool[Math.floor(random() * distPool.length)]
        }

        generated.push({ target, distractor, condition, isPractice })
        lastTarget = target
        lastDistractor = distractor
    }

    return generated
}

// The run: the practice block first, then the scored sequence. Each is its
// own sequence: the scored one starts afresh with its "first_trial", so its
// first trial is never scored as an ignored repetition of the last practice
// item. The scored sequence is drawn first, so with the same random numbers
// it is the sequence a run without practice gets (and with practiceTrials =
// 0 the plan is exactly the sequence of the runner before v0.25.0).
export function buildNegativePrimingTrialPlan(trialsCount: number, practiceTrials: number, random: () => number = Math.random): NegativePrimingStimulus[] {
    const main = buildNegativePrimingSequence(trialsCount, false, random)
    const practice = practiceTrials > 0 ? buildNegativePrimingSequence(practiceTrials, true, random) : []
    return [...practice, ...main]
}

export function computeNegativePrimingSummary(allTrials: NegativePrimingTrial[]): NegativePrimingSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const valid = trials.filter(t => t.correct && !t.timeout && !t.suspectRT)

    const controlRts = valid.filter(t => t.condition === "control").map(t => t.rtMs)
    const npRts = valid.filter(t => t.condition === "negative_priming").map(t => t.rtMs)

    // null (not 0) when a condition has no correct, valid trial
    const medRtControl = roundOrNull(medianOrNull(controlRts))
    const medRtNegativePriming = roundOrNull(medianOrNull(npRts))

    const accOverall = trials.length ? Math.round((trials.filter(t => t.correct).length / trials.length) * 100) : 0

    return {
        accOverall,
        medRtControl,
        medRtNegativePriming,
        // The effect is only meaningful when BOTH conditions have valid trials
        negativePrimingEffect: differenceOrNull(medRtNegativePriming, medRtControl),
        suspectWarning: (trials.filter(t => t.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: (trials.filter(t => t.timeout).length / trials.length) > 0.1
    }
}
