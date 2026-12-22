// Random dot motion: trial plan and scoring (unit-tested in
// tests/motionDecision.test.ts). The runner (motion_decision.tsx) draws the
// dots; nothing here touches the DOM. Pure TypeScript with relative imports
// only, so the unit tests can import it without JSX or the @/ alias.

import { medianOrNull, roundOrNull } from "./taskMath"

export type MotionCoherence = 0.05 | 0.15 | 0.30
export type MotionDirection = "left" | "right"

export interface MotionTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    coherence: MotionCoherence
    direction: MotionDirection
    response: MotionDirection | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface MotionSummary {
    // null when every trial at that coherence timed out or was suspect
    acc5: number | null
    acc15: number | null
    acc30: number | null
    rt5: number | null
    rt15: number | null
    rt30: number | null
    slopeAcc: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

export type MotionStimulus = { coherence: MotionCoherence, direction: MotionDirection, isPractice: boolean }

export const MOTION_COHERENCES: readonly MotionCoherence[] = [0.05, 0.15, 0.30]
const DIRECTIONS: readonly MotionDirection[] = ["left", "right"]

// The scored deck, as the runner dealt it before v0.25.0: every coherence
// with both directions trialsPerCoherence times, shuffled
export function buildMotionDeck(trialsPerCoherence: number, random: () => number = Math.random): MotionStimulus[] {
    const generated: MotionStimulus[] = []
    for (let rep = 0; rep < trialsPerCoherence; rep++) {
        for (const coherence of MOTION_COHERENCES) {
            for (const direction of DIRECTIONS) {
                generated.push({ coherence, direction, isPractice: false })
            }
        }
    }

    // Shuffle
    for (let i = generated.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [generated[i], generated[j]] = [generated[j], generated[i]]
    }
    return generated
}

// Practice trials at the easiest coherence of the set (the highest), the
// two directions alternating, shuffled
export function buildMotionPracticeDeck(count: number, random: () => number = Math.random): MotionStimulus[] {
    const easiest = Math.max(...MOTION_COHERENCES) as MotionCoherence
    const practice: MotionStimulus[] = Array.from({ length: Math.max(0, count) }, (_, i) => ({
        coherence: easiest,
        direction: DIRECTIONS[i % DIRECTIONS.length],
        isPractice: true
    }))
    for (let i = practice.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [practice[i], practice[j]] = [practice[j], practice[i]]
    }
    return practice
}

// The run: the practice block first, then the scored deck. The scored deck
// is drawn first, so with the same random numbers it is the deck a run
// without practice gets (and with practiceTrials = 0 the plan is exactly the
// deck of the runner before v0.25.0).
export function buildMotionTrialPlan(trialsPerCoherence: number, practiceTrials: number, random: () => number = Math.random): MotionStimulus[] {
    const main = buildMotionDeck(trialsPerCoherence, random)
    const practice = practiceTrials > 0 ? buildMotionPracticeDeck(practiceTrials, random) : []
    return [...practice, ...main]
}

// Helper to calculate slope
function calcRecSlope(x: number[], y: number[]) {
    if (x.length === 0 || y.length === 0 || x.length !== y.length) return 0
    const n = x.length
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0
    for (let i = 0; i < n; i++) {
        sumX += x[i]
        sumY += y[i]
        sumXY += x[i] * y[i]
        sumXX += x[i] * x[i]
    }
    const denom = (n * sumXX) - (sumX * sumX)
    if (denom === 0) return 0
    return ((n * sumXY) - (sumX * sumY)) / denom
}

export function computeMotionSummary(allTrials: MotionTrial[]): MotionSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const valid = trials.filter(t => !t.timeout && !t.suspectRT)

    const getStatsForCoh = (coh: 0.05 | 0.15 | 0.3) => {
        const cohTrials = valid.filter(t => t.coherence === coh)
        const acc = cohTrials.length ? Math.round((cohTrials.filter(t => t.correct).length / cohTrials.length) * 100) : null

        // RT usually calculated only on correct trials for decision making
        const correctTrials = cohTrials.filter(t => t.correct)
        // no correct trial at this coherence: no median RT (null), not 0 ms
        const rt = roundOrNull(medianOrNull(correctTrials.map(t => t.rtMs)))

        return { acc, rt }
    }

    const stats5 = getStatsForCoh(0.05)
    const stats15 = getStatsForCoh(0.15)
    const stats30 = getStatsForCoh(0.3)

    // Calculate slope of accuracy
    const x = [0.05, 0.15, 0.30]
    const accuracies = [stats5.acc, stats15.acc, stats30.acc] // e.g. [55, 75, 95]
    const y = accuracies.filter((acc): acc is number => acc !== null)

    // slope corresponds to how much % accuracy drops for every 1% of coherence drop.
    // Given x is 0.05 to 0.30, an increase of 0.25 yields roughly an increase of 40%
    const slopeFull = calcRecSlope(x, y) // e.g., mapping 0-1 unit to % unit.
    // To make it more human readable (Accuracy gain per full 100% coherence equivalent scale):
    // a slope over fewer than all three levels would not be comparable
    const slopeAcc = y.length === x.length ? Math.round(slopeFull) : null

    return {
        acc5: stats5.acc,
        acc15: stats15.acc,
        acc30: stats30.acc,
        rt5: stats5.rt,
        rt15: stats15.rt,
        rt30: stats30.rt,
        slopeAcc,
        suspectWarning: (trials.filter(t => t.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: (trials.filter(t => t.timeout).length / trials.length) > 0.1
    }
}
