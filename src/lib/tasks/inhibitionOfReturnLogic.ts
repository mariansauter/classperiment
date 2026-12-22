// Inhibition of return (inhibition_of_return): the deck, the trial records
// and the summary, shared by the runner (inhibition_of_return.tsx), the
// duration model and the unit tests; no React. Three boxes; a flash (the
// cue) in the left or the right box, non-predictive (the target follows in
// the cued box on half of the trials), then the target after a long,
// jittered cue-target interval. 1.1 (v0.18.21): the target is a triangle
// pointing up or down, and the student answers its direction (F up, J
// down, or the two side buttons on a phone), never its location, so the
// flash cannot prime the response; the mean SOA is a setting (IOR_TIMING,
// InhibitionOfReturnSettings in taskMetadata.ts). The scoring is unchanged:
// per condition the median RT of the correct, unsuspicious answers, the
// effect as cued minus uncued. v0.25.0: an unscored practice block comes
// first (buildIorTrialPlan); the summary leaves it out.
import { differenceOrNull, medianOrNull, roundOrNull, shuffle } from "./taskMath"
import { IOR_TIMING } from "./taskMetadata"
import { posnerShapeForKey, type PosnerShape, type PosnerSide } from "./posnerCueingLogic"

export type IorCondition = "cued" | "uncued"

export interface IorStimulus {
    cueLocation: PosnerSide
    targetLocation: PosnerSide
    targetShape: PosnerShape
    // the interval from the flash's onset to the target of this trial (ms)
    soaMs: number
}

// a deck item of the run: the practice block is tagged
export interface IorPlannedStimulus extends IorStimulus {
    isPractice: boolean
}

export interface IORTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    cueLocation: PosnerSide
    targetLocation: PosnerSide
    targetShape: PosnerShape
    condition: IorCondition
    soaMs: number
    response: PosnerShape | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface IORSummary {
    medRtCued: number | null
    medRtUncued: number | null
    iorEffect: number | null
    suspectCount: number
    suspectWarning: boolean
    timeoutWarning: boolean
}

export const iorShapeForKey = posnerShapeForKey

export function iorConditionOf(stimulus: Pick<IorStimulus, "cueLocation" | "targetLocation">): IorCondition {
    return stimulus.cueLocation === stimulus.targetLocation ? "cued" : "uncued"
}

// a trial's SOA: the mean of the setting plus or minus the jitter, in whole
// milliseconds, never shorter than the flash
export function iorTrialSoa(meanSoaMs: number, random: () => number = Math.random): number {
    const jitter = Math.round((random() * 2 - 1) * IOR_TIMING.SOA_JITTER_MS)
    return Math.max(IOR_TIMING.CUE_MS, Math.round(meanSoaMs) + jitter)
}

// the deck: the four cue x target cells in turn, each with the shape
// alternating, repeated up to the count, cut to it and shuffled; the SOA
// drawn per trial, so it is not confounded with the condition
export function buildIorDeck(trialsCount: number, meanSoaMs: number, random: () => number = Math.random): IorStimulus[] {
    const sides: PosnerSide[] = ["left", "right"]
    const cells: Array<Pick<IorStimulus, "cueLocation" | "targetLocation">> = []
    for (const cueLocation of sides) for (const targetLocation of sides) cells.push({ cueLocation, targetLocation })
    const total = Math.max(0, Math.round(trialsCount))
    const items: IorStimulus[] = []
    for (let repetition = 0; items.length < total; repetition++) {
        for (const cell of cells) {
            if (items.length >= total) break
            items.push({ ...cell, targetShape: repetition % 2 === 0 ? "up" : "down", soaMs: iorTrialSoa(meanSoaMs, random) })
        }
    }
    return shuffle(items, random)
}

// The practice block: the four cue x target cells in turn with the shape
// alternating, so four practice trials show both cue positions (cued and
// uncued) and both shapes in each of them; the SOA drawn like the deck's,
// shuffled. Same cells, timing and rule as the scored deck.
export function buildIorPractice(practiceTrials: number, meanSoaMs: number, random: () => number = Math.random): IorStimulus[] {
    const sides: PosnerSide[] = ["left", "right"]
    const cells: Array<Pick<IorStimulus, "cueLocation" | "targetLocation">> = []
    for (const cueLocation of sides) for (const targetLocation of sides) cells.push({ cueLocation, targetLocation })
    const total = Number.isFinite(practiceTrials) ? Math.max(0, Math.round(practiceTrials)) : 0
    const items: IorStimulus[] = []
    for (let index = 0; index < total; index++) {
        const shape: PosnerShape = (index + Math.floor(index / cells.length)) % 2 === 0 ? "up" : "down"
        items.push({ ...cells[index % cells.length], targetShape: shape, soaMs: iorTrialSoa(meanSoaMs, random) })
    }
    return shuffle(items, random)
}

// The run: the practice block first, then the scored deck. The scored deck
// is drawn first, so with the same random numbers it is the deck a run
// without practice gets (and with practiceTrials = 0 the plan is exactly the
// deck of the runner before v0.25.0).
export function buildIorTrialPlan(trialsCount: number, meanSoaMs: number, practiceTrials: number, random: () => number = Math.random): IorPlannedStimulus[] {
    const main = buildIorDeck(trialsCount, meanSoaMs, random).map((stimulus) => ({ ...stimulus, isPractice: false }))
    const practice = practiceTrials > 0 ? buildIorPractice(practiceTrials, meanSoaMs, random).map((stimulus) => ({ ...stimulus, isPractice: true })) : []
    return [...practice, ...main]
}

export function computeIorSummary(allTrials: readonly IORTrial[]): IORSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const valid = trials.filter((trial) => trial.correct && !trial.timeout && !trial.suspectRT)
    // null (not 0) when a condition has no correct, valid trial
    const medRtCued = roundOrNull(medianOrNull(valid.filter((trial) => trial.condition === "cued").map((trial) => trial.rtMs)))
    const medRtUncued = roundOrNull(medianOrNull(valid.filter((trial) => trial.condition === "uncued").map((trial) => trial.rtMs)))
    const suspects = trials.filter((trial) => trial.suspectRT).length
    const timeouts = trials.filter((trial) => trial.timeout).length
    return {
        medRtCued,
        medRtUncued,
        // cued minus uncued: at long SOAs the cued location is the slower one
        iorEffect: differenceOrNull(medRtCued, medRtUncued),
        suspectCount: suspects,
        suspectWarning: trials.length > 0 && suspects / trials.length > 0.1,
        timeoutWarning: trials.length > 0 && timeouts / trials.length > 0.1
    }
}
