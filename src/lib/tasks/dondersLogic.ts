// Donders response types: trial plan and scoring (unit-tested in
// tests/donders.test.ts). The runner (donders_response_types.tsx) shows the
// plan; nothing here touches the DOM. Pure TypeScript with relative imports
// only, so the unit tests can import it without JSX or the @/ alias.

import { differenceOrNull, medianOrNull, roundOrNull, shuffle } from "./taskMath"

export type DondersCondition = "simple" | "go_nogo" | "choice"
export type DondersStimulus = "go" | "nogo" | "left" | "right"
export type DondersResponse = "go" | "left" | "right" | null

export interface DondersTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    condition: DondersCondition
    stimulus: DondersStimulus
    response: DondersResponse
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface DondersSummary {
    simpleRt: number | null
    goNoGoRt: number | null
    choiceRt: number | null
    noGoAccuracy: number
    choiceAccuracy: number
    goNoGoCost: number | null
    choiceCost: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

export interface DondersPlanItem {
    condition: DondersCondition
    stimulus: DondersStimulus
    isPractice: boolean
}

export interface DondersBlockCounts {
    simpleTrials: number
    goNoGoTrials: number
    choiceTrials: number
}

// The items of one block before shuffling: simple = always the go circle;
// go/no-go alternates no-go and go; choice alternates left and right
function blockItems(condition: DondersCondition, count: number, isPractice: boolean): DondersPlanItem[] {
    if (condition === "simple") return Array.from({ length: count }, () => ({ condition, stimulus: "go" as const, isPractice }))
    if (condition === "go_nogo") {
        return Array.from({ length: count }, (_, index) => ({ condition, stimulus: index % 2 === 0 ? "nogo" as const : "go" as const, isPractice }))
    }
    return Array.from({ length: count }, (_, index) => ({ condition, stimulus: index % 2 === 0 ? "left" as const : "right" as const, isPractice }))
}

// The simple block keeps its order (all items are alike); the other two are shuffled
function dealBlock(condition: DondersCondition, count: number, isPractice: boolean, random: () => number): DondersPlanItem[] {
    const items = blockItems(condition, count, isPractice)
    return condition === "simple" ? items : shuffle(items, random)
}

// The run: simple block, go/no-go block, choice block, each preceded by its
// own practice round (practicePerBlock trials from the block's generator,
// v0.25.0). The scored blocks are drawn first and with the random numbers in
// the order the runner used before v0.25.0, so with practicePerBlock = 0 the
// plan is exactly the plan of that runner. A block without scored trials gets
// no practice either.
export function buildDondersTrialPlan(counts: DondersBlockCounts, practicePerBlock: number, random: () => number = Math.random): DondersPlanItem[] {
    const main: Record<DondersCondition, DondersPlanItem[]> = {
        simple: dealBlock("simple", counts.simpleTrials, false, random),
        go_nogo: dealBlock("go_nogo", counts.goNoGoTrials, false, random),
        choice: dealBlock("choice", counts.choiceTrials, false, random)
    }

    const plan: DondersPlanItem[] = []
    for (const condition of ["simple", "go_nogo", "choice"] as const) {
        if (practicePerBlock > 0 && main[condition].length > 0) plan.push(...dealBlock(condition, practicePerBlock, true, random))
        plan.push(...main[condition])
    }
    return plan
}

export function computeDondersSummary(allTrials: DondersTrial[]): DondersSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const valid = trials.filter((trial) => !trial.timeout && !trial.suspectRT && trial.correct)
    // null (not 0) when a condition has no correct, valid trial
    const simpleRt = roundOrNull(medianOrNull(valid.filter((trial) => trial.condition === "simple").map((trial) => trial.rtMs)))
    const goNoGoRt = roundOrNull(medianOrNull(valid.filter((trial) => trial.condition === "go_nogo" && trial.stimulus === "go").map((trial) => trial.rtMs)))
    const choiceRt = roundOrNull(medianOrNull(valid.filter((trial) => trial.condition === "choice").map((trial) => trial.rtMs)))
    const noGoTrials = trials.filter((trial) => trial.condition === "go_nogo" && trial.stimulus === "nogo")
    const choiceTrials = trials.filter((trial) => trial.condition === "choice")

    return {
        simpleRt,
        goNoGoRt,
        choiceRt,
        noGoAccuracy: noGoTrials.length ? Math.round((noGoTrials.filter((trial) => trial.correct).length / noGoTrials.length) * 100) : 0,
        choiceAccuracy: choiceTrials.length ? Math.round((choiceTrials.filter((trial) => trial.correct).length / choiceTrials.length) * 100) : 0,
        goNoGoCost: differenceOrNull(goNoGoRt, simpleRt),
        choiceCost: differenceOrNull(choiceRt, simpleRt),
        suspectWarning: trials.length > 0 && (trials.filter((trial) => trial.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: trials.length > 0 && (trials.filter((trial) => trial.timeout).length / trials.length) > 0.1
    }
}
