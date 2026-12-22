// Visual search (present/absent): trial plan and scoring (unit-tested in
// tests/popoutSearch.test.ts). The runner (popout_search.tsx) shows the plan;
// nothing here touches the DOM. Pure TypeScript with relative imports only,
// so the unit tests can import it without JSX or the @/ alias.

import { medianOrNull, roundOrNull, shuffle } from "./taskMath"

export type PopoutCondition = "popout" | "hard"
export type PopoutSetSize = 6 | 12 | 18

export interface PopoutTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    condition: PopoutCondition
    setSize: PopoutSetSize
    targetPresent: boolean
    response: "present" | "absent" | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface PopoutSummary {
    // null = no value: a median needs at least one valid trial in that
    // condition, a slope needs correct target-present trials at two or more
    // set sizes
    medRtPopout: number | null
    medRtHard: number | null
    errRate: string
    slopePopout: number | null
    slopeHard: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

export const SEARCH_GRID_COLS = 6
export const SEARCH_GRID_ROWS = 6
const SEARCH_NUM_POSITIONS = SEARCH_GRID_COLS * SEARCH_GRID_ROWS

const CONDITIONS: readonly PopoutCondition[] = ["popout", "hard"]
const SET_SIZES: readonly PopoutSetSize[] = [6, 12, 18]
const PRESENCES: readonly boolean[] = [true, false]

export type PopoutShape = { id: number, type: "target" | "distractor1" | "distractor2", pos: number }
export type PopoutStimulus = {
    condition: PopoutCondition,
    setSize: PopoutSetSize,
    targetPresent: boolean,
    shapes: PopoutShape[],
    isPractice: boolean
}

// One display: random grid positions, the target (blue circle) if present,
// and the distractors: pop-out = orange circles only, hard = a deterministic
// half/half mix of orange circles and blue squares
function buildPopoutDisplay(condition: PopoutCondition, setSize: PopoutSetSize, targetPresent: boolean, isPractice: boolean, random: () => number): PopoutStimulus {
    // Pick random positions
    const positions = []
    for (let i = 0; i < SEARCH_NUM_POSITIONS; i++) positions.push(i)
    // Shuffle positions
    for (let i = positions.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [positions[i], positions[j]] = [positions[j], positions[i]]
    }

    const shapes: PopoutShape[] = []
    let currentShapeIdx = 0

    // Add target if present
    if (targetPresent) {
        shapes.push({ id: currentShapeIdx++, type: "target", pos: positions.pop()! })
    }

    // Add distractors
    const numDistractors = targetPresent ? setSize - 1 : setSize
    const distractorTypes: ("distractor1" | "distractor2")[] = []
    for (let i = 0; i < numDistractors; i++) {
        distractorTypes.push(condition === "hard" && i % 2 === 1 ? "distractor2" : "distractor1")
    }
    for (const type of shuffle(distractorTypes, random)) {
        shapes.push({ id: currentShapeIdx++, type, pos: positions.pop()! })
    }

    return { condition, setSize, targetPresent, shapes, isPractice }
}

// The scored deck, as the runner dealt it before v0.25.0: every cell
// (condition x set size x presence) repsPerCondition times, shuffled
export function buildPopoutDeck(repsPerCondition: number, random: () => number = Math.random): PopoutStimulus[] {
    const block: PopoutStimulus[] = []
    for (let rep = 0; rep < repsPerCondition; rep++) {
        for (const condition of CONDITIONS) {
            for (const setSize of SET_SIZES) {
                for (const targetPresent of PRESENCES) {
                    block.push(buildPopoutDisplay(condition, setSize, targetPresent, false, random))
                }
            }
        }
    }

    // Shuffle the entire block
    for (let i = block.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [block[i], block[j]] = [block[j], block[i]]
    }
    return block
}

// Practice displays from the same display generator: present and absent
// alternate, pop-out and hard come in pairs, the set sizes cycle through
// 6, 12 and 18 (four practice trials: both conditions, each with and
// without the target), shuffled
export function buildPopoutPracticeDeck(count: number, random: () => number = Math.random): PopoutStimulus[] {
    const practice = Array.from({ length: Math.max(0, count) }, (_, i) =>
        buildPopoutDisplay(
            CONDITIONS[Math.floor(i / 2) % 2],
            SET_SIZES[i % SET_SIZES.length],
            i % 2 === 0,
            true,
            random
        ))
    return shuffle(practice, random)
}

// The run: the practice block first, then the scored deck. The scored deck
// is drawn first, so with the same random numbers it is the deck a run
// without practice gets (and with practiceTrials = 0 the plan is exactly the
// deck of the runner before v0.25.0).
export function buildPopoutTrialPlan(repsPerCondition: number, practiceTrials: number, random: () => number = Math.random): PopoutStimulus[] {
    const main = buildPopoutDeck(repsPerCondition, random)
    const practice = practiceTrials > 0 ? buildPopoutPracticeDeck(practiceTrials, random) : []
    return [...practice, ...main]
}

// Helper to calculate slope using linear regression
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

export function computePopoutSummary(allTrials: PopoutTrial[]): PopoutSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const valid = trials.filter(t => !t.timeout && !t.suspectRT)
    const errRate = trials.length ? ((trials.filter(t => !t.correct).length / trials.length) * 100).toFixed(1) : "0.0"

    const popoutTrials = valid.filter(t => t.condition === "popout")
    const hardTrials = valid.filter(t => t.condition === "hard")

    // a condition without a single valid trial has no median (null, not 0 ms)
    const medRtPopout = roundOrNull(medianOrNull(popoutTrials.map(t => t.rtMs)))
    const medRtHard = roundOrNull(medianOrNull(hardTrials.map(t => t.rtMs)))

    // Calculate slopes for target present trials as is standard
    const tPresentPopout = popoutTrials.filter(t => t.targetPresent && t.correct)
    const tPresentHard = hardTrials.filter(t => t.targetPresent && t.correct)

    const xPop: number[] = []
    const yPop: number[] = []
    tPresentPopout.forEach(t => { xPop.push(t.setSize); yPop.push(t.rtMs) })

    const xHard: number[] = []
    const yHard: number[] = []
    tPresentHard.forEach(t => { xHard.push(t.setSize); yHard.push(t.rtMs) })

    // A slope exists only with trials at two or more set sizes. Below that
    // calcRecSlope falls back to 0, which would read as "perfectly flat
    // search": report no value instead.
    const slopeOrNull = (x: number[], y: number[]) =>
        new Set(x).size < 2 ? null : Math.round(calcRecSlope(x, y))

    const slopePopout = slopeOrNull(xPop, yPop)
    const slopeHard = slopeOrNull(xHard, yHard)

    return {
        medRtPopout,
        medRtHard,
        errRate,
        slopePopout,
        slopeHard,
        suspectWarning: (trials.filter(t => t.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: (trials.filter(t => t.timeout).length / trials.length) > 0.1
    }
}
