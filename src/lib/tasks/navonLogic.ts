// Navon global/local task: trial plan and scoring (unit-tested in
// tests/navon.test.ts). The runner (navon_global_local.tsx) shows the plan;
// nothing here touches the DOM. Pure TypeScript with relative imports only,
// so the unit tests can import it without JSX or the @/ alias.

import { differenceOrNull, medianOrNull, roundOrNull } from "./taskMath"

export type NavonLevel = "global" | "local"
export type NavonLetter = "H" | "S"

export interface NavonTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    targetLevel: NavonLevel
    congruency: "congruent" | "incongruent"
    globalLetter: NavonLetter
    localLetter: NavonLetter
    response: NavonLetter | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface NavonSummary {
    medRtGlobal: number | null
    medRtLocal: number | null
    medRtCongruent: number | null
    medRtIncongruent: number | null
    globalPrecedenceEffect: number | null
    interferenceEffect: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

export interface NavonCell {
    targetLevel: NavonLevel
    globalLetter: NavonLetter
    localLetter: NavonLetter
}

export interface NavonStimulus extends NavonCell {
    isPractice: boolean
}

// An equal mix of global/local and congruent/incongruent
const BASE_TRIALS: readonly NavonCell[] = [
    { targetLevel: "global", globalLetter: "H", localLetter: "H" }, // Congruent
    { targetLevel: "global", globalLetter: "S", localLetter: "S" }, // Congruent
    { targetLevel: "global", globalLetter: "H", localLetter: "S" }, // Incongruent
    { targetLevel: "global", globalLetter: "S", localLetter: "H" }, // Incongruent
    { targetLevel: "local", globalLetter: "H", localLetter: "H" }, // Congruent
    { targetLevel: "local", globalLetter: "S", localLetter: "S" }, // Congruent
    { targetLevel: "local", globalLetter: "H", localLetter: "S" }, // Incongruent
    { targetLevel: "local", globalLetter: "S", localLetter: "H" } // Incongruent
]

// The same eight cells for the practice block, in an order whose every
// beginning of two or four mixes both levels and both answers (H and S),
// incongruent figures first; eight practice trials hold every cell once.
const PRACTICE_ORDER: readonly NavonCell[] = [
    { targetLevel: "global", globalLetter: "H", localLetter: "S" }, // answer H, incongruent
    { targetLevel: "local", globalLetter: "H", localLetter: "S" }, // answer S, incongruent
    { targetLevel: "global", globalLetter: "S", localLetter: "S" }, // answer S, congruent
    { targetLevel: "local", globalLetter: "H", localLetter: "H" }, // answer H, congruent
    { targetLevel: "global", globalLetter: "S", localLetter: "H" }, // answer S, incongruent
    { targetLevel: "local", globalLetter: "S", localLetter: "H" }, // answer H, incongruent
    { targetLevel: "global", globalLetter: "H", localLetter: "H" }, // answer H, congruent
    { targetLevel: "local", globalLetter: "S", localLetter: "S" } // answer S, congruent
]

// Fisher-Yates in place, as the runner always shuffled
function shuffleInPlace<T>(items: T[], random: () => number): T[] {
    for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]]
    }
    return items
}

// The scored deck of the runner before v0.25.0: the eight cells repeated,
// sliced to the exact count and shuffled
export function buildNavonDeck(trialsCount: number, random: () => number = Math.random): NavonStimulus[] {
    const generated: NavonCell[] = []
    const reps = Math.ceil(trialsCount / BASE_TRIALS.length)
    for (let i = 0; i < reps; i++) {
        generated.push(...BASE_TRIALS)
    }
    const sliced = generated.slice(0, trialsCount)
    return shuffleInPlace(sliced, random).map((cell) => ({ ...cell, isPractice: false }))
}

// The practice block: the first practiceTrials cells of PRACTICE_ORDER
// (both levels from two trials on), shuffled
export function buildNavonPractice(practiceTrials: number, random: () => number = Math.random): NavonStimulus[] {
    const total = Number.isFinite(practiceTrials) ? Math.max(0, Math.round(practiceTrials)) : 0
    const cells: NavonCell[] = []
    for (let i = 0; i < total; i++) cells.push(PRACTICE_ORDER[i % PRACTICE_ORDER.length])
    return shuffleInPlace(cells, random).map((cell) => ({ ...cell, isPractice: true }))
}

// The run: the practice block first, then the scored deck. The scored deck
// is drawn first, so with the same random numbers it is the deck a run
// without practice gets (and with practiceTrials = 0 the plan is exactly the
// deck of the runner before v0.25.0).
export function buildNavonTrialPlan(trialsCount: number, practiceTrials: number, random: () => number = Math.random): NavonStimulus[] {
    const main = buildNavonDeck(trialsCount, random)
    const practice = practiceTrials > 0 ? buildNavonPractice(practiceTrials, random) : []
    return [...practice, ...main]
}

export function computeNavonSummary(allTrials: NavonTrial[]): NavonSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const valid = trials.filter(t => t.correct && !t.timeout && !t.suspectRT)

    // null (not 0) when a condition has no correct, valid trial
    const medRtGlobal = roundOrNull(medianOrNull(valid.filter(t => t.targetLevel === "global").map(t => t.rtMs)))
    const medRtLocal = roundOrNull(medianOrNull(valid.filter(t => t.targetLevel === "local").map(t => t.rtMs)))
    const medRtCongruent = roundOrNull(medianOrNull(valid.filter(t => t.congruency === "congruent").map(t => t.rtMs)))
    const medRtIncongruent = roundOrNull(medianOrNull(valid.filter(t => t.congruency === "incongruent").map(t => t.rtMs)))

    return {
        medRtGlobal,
        medRtLocal,
        medRtCongruent,
        medRtIncongruent,
        globalPrecedenceEffect: differenceOrNull(medRtLocal, medRtGlobal),
        interferenceEffect: differenceOrNull(medRtIncongruent, medRtCongruent),
        suspectWarning: (trials.filter(t => t.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: (trials.filter(t => t.timeout).length / trials.length) > 0.1
    }
}
