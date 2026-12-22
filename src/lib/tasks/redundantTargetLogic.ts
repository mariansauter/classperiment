// Redundant target task: trial plan and scoring (pure, unit-tested; the
// runner is redundant_target.tsx).
//
// Paradigm (Schmid & Schenk, 2022, "Definition: Redundant target paradigm",
// Cortex 146): a simple detection task. A target appears left or right of
// fixation, or two identical targets appear on both sides at once, and the
// observer presses one key as soon as anything appears. Responses are faster
// with two targets than with one (the redundant target effect). On catch
// trials nothing appears and no response is due.
//
// The effect is small and robust for groups but not for single persons
// (Schmid, Hesse & Schenk, 2023, Cortex 169), so the class mean is the
// result to look at.
//
// Scoring (1.1, as in the colleague's lab, with medians instead of means):
// a median per kind of trial, the one-dot value as the mean of the left and
// the right median, and the gain as one dot minus two dots.

import { differenceOrNull, medianOrNull, roundOrNull, shuffle } from "./taskMath"
import {
    getRtePracticeConditions,
    type RedundantTargetCondition,
    type RedundantTargetSettings
} from "./taskMetadata"

export type { RedundantTargetCondition, RedundantTargetSettings } from "./taskMetadata"

// A response this soon after target onset cannot be a reaction to it
export const RTE_ANTICIPATION_MS = 100

// When a run stays out of the class result (summary.qualityExclude, read by
// qualityExclusion.ts). The rules are meant for responses that do not depend
// on the dot (keys pressed in a steady rhythm), not for slow or careless
// students. Provisional values; the row always stays in the CSV.
export const RTE_EXCLUSION = {
    // fewer than this share of the trials of a kind (left, right, both)
    // gave a valid reaction time
    MIN_VALID_SHARE: 0.5,
    // a response on at least this share of the catch trials ...
    FALSE_ALARM_SHARE: 0.5,
    // ... in a session with at least this many of them
    MIN_CATCH_TRIALS: 4,
    // an early response on more than this share of all trials
    EARLY_TRIAL_SHARE: 0.5
} as const

// the result page shows its caution notes above this share of trials
const RTE_WARNING_SHARE = 0.1

export interface RedundantTargetPlannedTrial {
    condition: RedundantTargetCondition
    // waiting time with the fixation cross before the target (or, on a catch
    // trial, before the empty response window)
    foreperiodMs: number
    isPractice: boolean
}

export interface RedundantTargetTrial extends RedundantTargetPlannedTrial {
    trialIndex: number
    responded: boolean
    // from target onset; the response window (timeoutMs) without a response
    rtMs: number
    // a target trial without a response in the window (a miss)
    timeout: boolean
    // a response on a catch trial
    falseAlarm: boolean
    // a response sooner than RTE_ANTICIPATION_MS after target onset
    suspectRT: boolean
    // responses before the target appeared (the waiting time then restarted)
    anticipations: number
    timestampIso: string
}

export interface RedundantTargetSummary {
    // rtSingle − rtRedundant: positive = faster with two targets
    redundancyGain: number | null
    // mean of rtLeft and rtRight (null when one side has no valid trial)
    rtSingle: number | null
    rtRedundant: number | null
    rtLeft: number | null
    rtRight: number | null
    // the conservative gain: the faster of the two sides − rtRedundant
    gainVsFaster: number | null
    validSingle: number
    validRedundant: number
    // % of target trials without a response (misses)
    timeoutRate: number
    // % of catch trials with a response; null without catch trials
    falseAlarmRate: number | null
    // responses before the target, summed over the scored trials
    anticipations: number
    // responses sooner than RTE_ANTICIPATION_MS after target onset
    suspectCount: number
    // caution notes of the result page: many missed dots; many trials with an
    // early response (before the dot or sooner than RTE_ANTICIPATION_MS after it)
    timeoutWarning: boolean
    suspectWarning: boolean
    // the run stays out of the class result (RTE_EXCLUSION)
    qualityExclude: boolean
}

// the waiting time is drawn from [lower, upper]; a session whose minimum
// exceeds its maximum simply swaps the two
export function getForeperiodRange(settings: Pick<RedundantTargetSettings, "minForeperiodMs" | "maxForeperiodMs">): { lower: number; upper: number } {
    return {
        lower: Math.min(settings.minForeperiodMs, settings.maxForeperiodMs),
        upper: Math.max(settings.minForeperiodMs, settings.maxForeperiodMs)
    }
}

export function drawForeperiodMs(
    settings: Pick<RedundantTargetSettings, "minForeperiodMs" | "maxForeperiodMs">,
    random: () => number = Math.random
): number {
    const { lower, upper } = getForeperiodRange(settings)
    return Math.round(lower + random() * (upper - lower))
}

// Practice first (a fixed cycle through the kinds of dot trial), then the
// scored trials in random order: trialsPerSide each with a target on the
// left and on the right, twice as many with targets on both sides (one and
// two targets equally often), plus the catch trials.
export function buildRedundantTargetPlan(settings: RedundantTargetSettings, random: () => number = Math.random): RedundantTargetPlannedTrial[] {
    const practice = getRtePracticeConditions(settings.practiceTrials)
    const perSide = Math.max(0, Math.floor(settings.trialsPerSide))
    const catchTrials = Math.max(0, Math.floor(settings.catchTrials))
    const main: RedundantTargetCondition[] = [
        ...Array.from({ length: perSide }, () => "left" as const),
        ...Array.from({ length: perSide }, () => "right" as const),
        ...Array.from({ length: 2 * perSide }, () => "both" as const),
        ...Array.from({ length: catchTrials }, () => "catch" as const)
    ]

    return [
        ...practice.map((condition) => ({ condition, foreperiodMs: drawForeperiodMs(settings, random), isPractice: true })),
        ...shuffle(main, random).map((condition) => ({ condition, foreperiodMs: drawForeperiodMs(settings, random), isPractice: false }))
    ]
}

function percentOrNull(count: number, total: number): number | null {
    return total > 0 ? Math.round((count / total) * 100) : null
}

export function computeRedundantTargetSummary(trials: ReadonlyArray<RedundantTargetTrial>): RedundantTargetSummary {
    const scored = trials.filter((trial) => trial.isPractice !== true)
    const targetTrials = scored.filter((trial) => trial.condition !== "catch")
    const catchTrials = scored.filter((trial) => trial.condition === "catch")
    // a valid reaction time: a response in the window that is not an anticipation
    const valid = targetTrials.filter((trial) => trial.responded && !trial.timeout && !trial.suspectRT)
    const rts = (condition: RedundantTargetCondition) => valid.filter((trial) => trial.condition === condition).map((trial) => trial.rtMs)

    const left = rts("left")
    const right = rts("right")
    const both = rts("both")
    // a condition without a valid response has no median (null, not 0 ms)
    const rtLeft = roundOrNull(medianOrNull(left))
    const rtRight = roundOrNull(medianOrNull(right))
    const rtSingle = rtLeft !== null && rtRight !== null ? Math.round((rtLeft + rtRight) / 2) : null
    const rtRedundant = roundOrNull(medianOrNull(both))
    const fasterSide = rtLeft !== null && rtRight !== null ? Math.min(rtLeft, rtRight) : null

    const missed = targetTrials.filter((trial) => trial.timeout).length
    const falseAlarms = catchTrials.filter((trial) => trial.falseAlarm).length
    // trials with a response that cannot be a reaction to the dot
    const earlyTrials = scored.filter((trial) => trial.suspectRT || (Number.isFinite(trial.anticipations) && trial.anticipations > 0)).length
    // every kind of dot trial needs its share of valid reaction times
    const tooFewValid = (["left", "right", "both"] as const).some((condition) => {
        const shown = targetTrials.filter((trial) => trial.condition === condition).length
        return shown > 0 && rts(condition).length < shown * RTE_EXCLUSION.MIN_VALID_SHARE
    })
    const qualityExclude = targetTrials.length > 0 && (
        tooFewValid
        || (catchTrials.length >= RTE_EXCLUSION.MIN_CATCH_TRIALS && falseAlarms >= catchTrials.length * RTE_EXCLUSION.FALSE_ALARM_SHARE)
        || earlyTrials > scored.length * RTE_EXCLUSION.EARLY_TRIAL_SHARE
    )

    return {
        redundancyGain: differenceOrNull(rtSingle, rtRedundant),
        rtSingle,
        rtRedundant,
        rtLeft,
        rtRight,
        gainVsFaster: differenceOrNull(fasterSide, rtRedundant),
        validSingle: left.length + right.length,
        validRedundant: both.length,
        timeoutRate: percentOrNull(missed, targetTrials.length) ?? 0,
        falseAlarmRate: percentOrNull(falseAlarms, catchTrials.length),
        anticipations: scored.reduce((total, trial) => total + (Number.isFinite(trial.anticipations) ? trial.anticipations : 0), 0),
        suspectCount: targetTrials.filter((trial) => trial.suspectRT).length,
        timeoutWarning: targetTrials.length > 0 && missed / targetTrials.length > RTE_WARNING_SHARE,
        suspectWarning: scored.length > 0 && earlyTrials / scored.length > RTE_WARNING_SHARE,
        qualityExclude
    }
}

// Rehearsal ("Simulate class", simulateSummary.ts): the generic jitter varies
// every field on its own, by far more than this task's effect, so the gain
// and the two reaction times of a simulated student would no longer fit
// together. A simulated student therefore keeps the jittered one-dot time
// and gets a gain that scatters around the seed's (a single result is
// unreliable, so some gains turn negative); the other values follow.
export const RTE_SIMULATED_GAIN_SPREAD_MS = 25
const RTE_SIMULATED_SIDE_SPREAD_MS = 10

export function reconcileSimulatedRedundantTargetSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const single = variant.rtSingle
    const seedGain = seed.redundancyGain
    if (typeof single !== "number" || !Number.isFinite(single) || typeof seedGain !== "number" || !Number.isFinite(seedGain)) return variant

    const spread = (range: number) => Math.round((random() * 2 - 1) * range)
    const rtSingle = Math.round(single)
    const gain = Math.round(seedGain) + spread(RTE_SIMULATED_GAIN_SPREAD_MS)
    const rtRedundant = rtSingle - gain
    const hasSides = typeof seed.rtLeft === "number" && typeof seed.rtRight === "number"
    const sideOffset = spread(RTE_SIMULATED_SIDE_SPREAD_MS)
    const rtLeft = hasSides ? rtSingle + sideOffset : null
    const rtRight = hasSides ? rtSingle - sideOffset : null

    return {
        ...variant,
        rtSingle,
        rtRedundant,
        redundancyGain: gain,
        rtLeft,
        rtRight,
        gainVsFaster: rtLeft !== null && rtRight !== null ? Math.min(rtLeft, rtRight) - rtRedundant : null
    }
}
