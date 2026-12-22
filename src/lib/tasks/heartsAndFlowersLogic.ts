// Hearts and flowers: trial plan and scoring (unit-tested in
// tests/heartsAndFlowers.test.ts). The runner (hearts_and_flowers.tsx) shows
// the plan; nothing here touches the DOM. Pure TypeScript with relative
// imports only, so the unit tests can import it without JSX or the @/ alias.

import { differenceOrNull, medianOrNull, roundOrNull, shuffle } from "./taskMath"

export type HeartsBlock = "congruent" | "incongruent" | "mixed"
export type HeartsStimulus = "heart" | "flower"
export type HeartsSide = "left" | "right"

export interface HeartsAndFlowersTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    block: HeartsBlock
    stimulus: HeartsStimulus
    position: HeartsSide
    correctResponse: HeartsSide
    response: HeartsSide | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface HeartsAndFlowersSummary {
    congruentRt: number | null
    incongruentRt: number | null
    mixedRt: number | null
    congruentAcc: number
    incongruentAcc: number
    mixedAcc: number
    mixedCost: number | null
    incongruentCost: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

export interface HeartsAndFlowersPlanItem {
    block: HeartsBlock
    stimulus: HeartsStimulus
    position: HeartsSide
    correctResponse: HeartsSide
    isPractice: boolean
}

export interface HeartsAndFlowersBlockCounts {
    congruentTrials: number
    incongruentTrials: number
    mixedTrials: number
}

type DrawnItem = Omit<HeartsAndFlowersPlanItem, "correctResponse">

// The items of one block before shuffling: hearts (or flowers) on alternating
// sides; the mixed block alternates heart and flower, each on a random side
// (drawn here, in item order)
function blockItems(block: HeartsBlock, count: number, isPractice: boolean, random: () => number): DrawnItem[] {
    if (block === "mixed") {
        return Array.from({ length: count }, (_, index) => ({
            block,
            stimulus: index % 2 === 0 ? "heart" as const : "flower" as const,
            position: random() > 0.5 ? "left" as const : "right" as const,
            isPractice
        }))
    }
    return Array.from({ length: count }, (_, index) => ({
        block,
        stimulus: block === "congruent" ? "heart" as const : "flower" as const,
        position: index % 2 === 0 ? "left" as const : "right" as const,
        isPractice
    }))
}

function withCorrectResponse(item: DrawnItem): HeartsAndFlowersPlanItem {
    return {
        ...item,
        correctResponse: item.stimulus === "heart"
            ? item.position
            : (item.position === "left" ? "right" as const : "left" as const)
    }
}

// The run: hearts block, flowers block, mixed block, each preceded by its
// own practice round (practicePerBlock trials from the block's generator,
// v0.25.0). The scored blocks are drawn first and with the random numbers in
// the order the runner used before v0.25.0, so with practicePerBlock = 0 the
// plan is exactly the plan of that runner. A block without scored trials gets
// no practice either.
export function buildHeartsAndFlowersTrialPlan(
    counts: HeartsAndFlowersBlockCounts,
    practicePerBlock: number,
    random: () => number = Math.random
): HeartsAndFlowersPlanItem[] {
    const congruent = blockItems("congruent", counts.congruentTrials, false, random)
    const incongruent = blockItems("incongruent", counts.incongruentTrials, false, random)
    const mixed = shuffle(blockItems("mixed", counts.mixedTrials, false, random), random)
    const main: Record<HeartsBlock, DrawnItem[]> = {
        congruent: shuffle(congruent, random),
        incongruent: shuffle(incongruent, random),
        mixed
    }

    const plan: DrawnItem[] = []
    for (const block of ["congruent", "incongruent", "mixed"] as const) {
        if (practicePerBlock > 0 && main[block].length > 0) {
            plan.push(...shuffle(blockItems(block, practicePerBlock, true, random), random))
        }
        plan.push(...main[block])
    }
    return plan.map(withCorrectResponse)
}

export function computeHeartsAndFlowersSummary(allTrials: HeartsAndFlowersTrial[]): HeartsAndFlowersSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const valid = trials.filter((trial) => !trial.timeout && !trial.suspectRT && trial.correct)

    // null (not 0) when a block has no correct, valid trial
    const getBlockRt = (block: HeartsBlock) => roundOrNull(medianOrNull(valid.filter((trial) => trial.block === block).map((trial) => trial.rtMs)))
    const getBlockAcc = (block: HeartsBlock) => {
        const blockTrials = trials.filter((trial) => trial.block === block)
        return blockTrials.length ? Math.round((blockTrials.filter((trial) => trial.correct).length / blockTrials.length) * 100) : 0
    }

    const congruentRt = getBlockRt("congruent")
    const incongruentRt = getBlockRt("incongruent")
    const mixedRt = getBlockRt("mixed")

    return {
        congruentRt,
        incongruentRt,
        mixedRt,
        congruentAcc: getBlockAcc("congruent"),
        incongruentAcc: getBlockAcc("incongruent"),
        mixedAcc: getBlockAcc("mixed"),
        mixedCost: differenceOrNull(mixedRt, congruentRt),
        incongruentCost: differenceOrNull(incongruentRt, congruentRt),
        suspectWarning: trials.length > 0 && (trials.filter((trial) => trial.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: trials.length > 0 && (trials.filter((trial) => trial.timeout).length / trials.length) > 0.1
    }
}
