// Rapid visual processing: digit streams, trial plan and scoring
// (unit-tested in tests/rapidVisualProcessing.test.ts). The runner
// (rapid_visual_processing.tsx) shows the plan; nothing here touches the
// DOM. Pure TypeScript with relative imports only, so the unit tests can
// import it without JSX or the @/ alias.
//
// 1.1 (v0.25.0, owner decision on DATA-4): d′ from the log-linear corrected
// rates (sdtLogLinear in taskMath.ts) instead of rates limited to 0.005 and
// 0.995; hitRate and falseAlarmRate stay the plain proportions.

import { medianOrNull, roundOrNull, sdtLogLinear, shuffle } from "./taskMath"

export interface RapidVisualProcessingTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    digits: number[]
    isTarget: boolean
    response: "absent" | "present" | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface RapidVisualProcessingSummary {
    accuracy: number
    hitRate: number
    falseAlarmRate: number
    dPrime: number
    medRt: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

export const TARGET_SEQUENCE = [2, 4, 6] as const
export const STREAM_LENGTH = 5

export function includesTargetSequence(digits: number[]) {
    for (let index = 0; index <= digits.length - 3; index++) {
        if (
            digits[index] === TARGET_SEQUENCE[0]
            && digits[index + 1] === TARGET_SEQUENCE[1]
            && digits[index + 2] === TARGET_SEQUENCE[2]
        ) {
            return true
        }
    }

    return false
}

export function hasImmediateRepeat(digits: number[]) {
    for (let index = 1; index < digits.length; index++) {
        if (digits[index] === digits[index - 1]) {
            return true
        }
    }

    return false
}

function buildNonTargetDigits(length: number, random: () => number) {
    while (true) {
        const digits = Array.from({ length }, () => 1 + Math.floor(random() * 9))
        if (!includesTargetSequence(digits) && !hasImmediateRepeat(digits)) {
            return digits
        }
    }
}

function buildTargetDigits(length: number, random: () => number) {
    while (true) {
        const digits = buildNonTargetDigits(length, random)
        const startIndex = Math.floor(random() * (length - TARGET_SEQUENCE.length + 1))

        digits.splice(startIndex, TARGET_SEQUENCE.length, ...TARGET_SEQUENCE)

        if (!hasImmediateRepeat(digits)) {
            return digits
        }
    }
}

export interface RapidVisualProcessingStimulus {
    digits: number[]
    isTarget: boolean
    isPractice: boolean
}

// Half the streams hold 2-4-6 (every even position before the shuffle),
// shuffled. The same generator deals the practice block.
export function buildRapidVisualProcessingDeck(count: number, isPractice: boolean, random: () => number = Math.random): RapidVisualProcessingStimulus[] {
    const cells = Array.from({ length: count }, (_, index) => {
        const isTarget = index % 2 === 0
        const digits = isTarget
            ? buildTargetDigits(STREAM_LENGTH, random)
            : buildNonTargetDigits(STREAM_LENGTH, random)

        return { digits, isTarget, isPractice }
    })

    return shuffle(cells, random)
}

// The run: the practice block first, then the scored deck. The scored deck
// is drawn first, so with the same random numbers it is the deck a run
// without practice gets (and with practiceTrials = 0 the plan is exactly the
// deck of the runner before v0.25.0).
export function buildRapidVisualProcessingTrialPlan(trialsCount: number, practiceTrials: number, random: () => number = Math.random): RapidVisualProcessingStimulus[] {
    const main = buildRapidVisualProcessingDeck(trialsCount, false, random)
    const practice = practiceTrials > 0 ? buildRapidVisualProcessingDeck(practiceTrials, true, random) : []
    return [...practice, ...main]
}

export function computeRapidVisualProcessingSummary(allTrials: RapidVisualProcessingTrial[]): RapidVisualProcessingSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const valid = trials.filter((trial) => !trial.timeout && !trial.suspectRT)
    const targets = valid.filter((trial) => trial.isTarget)
    const nonTargets = valid.filter((trial) => !trial.isTarget)
    const hits = targets.filter((trial) => trial.response === "present").length
    const falseAlarms = nonTargets.filter((trial) => trial.response === "present").length
    const hitRate = targets.length ? hits / targets.length : 0
    const falseAlarmRate = nonTargets.length ? falseAlarms / nonTargets.length : 0
    const sdt = sdtLogLinear({ hits, signalTrials: targets.length, falseAlarms, noiseTrials: nonTargets.length })

    return {
        accuracy: trials.length ? Math.round((trials.filter((trial) => trial.correct).length / trials.length) * 100) : 0,
        hitRate: Math.round(hitRate * 100),
        falseAlarmRate: Math.round(falseAlarmRate * 100),
        dPrime: Number(sdt.dPrime.toFixed(2)),
        // no correct valid trial: no median RT (null), not 0 ms
        medRt: roundOrNull(medianOrNull(valid.filter((trial) => trial.correct).map((trial) => trial.rtMs))),
        suspectWarning: trials.length > 0 && (trials.filter((trial) => trial.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: trials.length > 0 && (trials.filter((trial) => trial.timeout).length / trials.length) > 0.1
    }
}
