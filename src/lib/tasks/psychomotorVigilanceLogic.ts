// Psychomotor vigilance task: foreperiod plan and scoring (unit-tested in
// tests/psychomotorVigilance.test.ts). The runner (psychomotor_vigilance.tsx)
// shows the plan; nothing here touches the DOM. Pure TypeScript with
// relative imports only, so the unit tests can import it without JSX or the
// @/ alias.

import { median, medianOrNull, roundOrNull, standardDeviation } from "./taskMath"

export interface PsychomotorVigilanceTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    foreperiodMs: number
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    lapse: boolean
    timestampIso: string
}

export interface PsychomotorVigilanceSummary {
    medianRt: number | null
    medianRtShortForeperiod: number | null
    medianRtLongForeperiod: number | null
    foreperiodEffectMs: number | null
    timeOnTaskSlopeMsPerMin: number | null
    lapseCount: number
    lapseRate: number | null
    slowTrialPct: number
    rtVariability: number | null
    timeoutRate: number
    suspectWarning: boolean
    timeoutWarning: boolean
}

export const LAPSE_THRESHOLD_MS = 500
const FOREPERIOD_SPLIT_MS = 2500
const MIN_FOREPERIOD_BIN_TRIALS = 3
const MIN_SLOPE_TRIALS = 10

export interface PsychomotorVigilanceStimulus {
    foreperiodMs: number
    isPractice: boolean
}

// One foreperiod per trial, uniform between the two delays, whole ms. The
// same generator deals the practice block.
export function buildPsychomotorVigilanceDeck(
    count: number,
    minForeperiodMs: number,
    maxForeperiodMs: number,
    isPractice: boolean,
    random: () => number = Math.random
): PsychomotorVigilanceStimulus[] {
    return Array.from({ length: count }, () => ({
        foreperiodMs: Math.round(minForeperiodMs + random() * (maxForeperiodMs - minForeperiodMs)),
        isPractice
    }))
}

// The run: the practice block first, then the scored foreperiods. The scored
// ones are drawn first, so with the same random numbers they are the ones a
// run without practice gets (and with practiceTrials = 0 the plan is exactly
// the foreperiods of the runner before v0.25.0).
export function buildPsychomotorVigilanceTrialPlan(
    trialsCount: number,
    minForeperiodMs: number,
    maxForeperiodMs: number,
    practiceTrials: number,
    random: () => number = Math.random
): PsychomotorVigilanceStimulus[] {
    const main = buildPsychomotorVigilanceDeck(trialsCount, minForeperiodMs, maxForeperiodMs, false, random)
    const practice = practiceTrials > 0 ? buildPsychomotorVigilanceDeck(practiceTrials, minForeperiodMs, maxForeperiodMs, true, random) : []
    return [...practice, ...main]
}

export function computeTimeOnTaskSlope(valid: PsychomotorVigilanceTrial[]): number | null {
    const points = valid
        .map((trial) => ({ x: (Date.parse(trial.timestampIso) - trial.rtMs) / 60000, y: trial.rtMs }))
        .filter((point) => Number.isFinite(point.x))

    if (points.length < MIN_SLOPE_TRIALS) return null

    const meanX = points.reduce((total, point) => total + point.x, 0) / points.length
    const meanY = points.reduce((total, point) => total + point.y, 0) / points.length
    const covariance = points.reduce((total, point) => total + (point.x - meanX) * (point.y - meanY), 0)
    const varianceX = points.reduce((total, point) => total + (point.x - meanX) ** 2, 0)

    if (varianceX === 0) return null
    return Math.round((covariance / varianceX) * 10) / 10
}

export function computePsychomotorVigilanceSummary(allTrials: PsychomotorVigilanceTrial[]): PsychomotorVigilanceSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const valid = trials.filter((trial) => !trial.timeout && !trial.suspectRT)
    const validRt = valid.map((trial) => trial.rtMs)
    const scoredTrials = trials.filter((trial) => !trial.suspectRT)
    const lapseCount = trials.filter((trial) => trial.lapse).length
    const shortForeperiodRt = valid.filter((trial) => trial.foreperiodMs < FOREPERIOD_SPLIT_MS).map((trial) => trial.rtMs)
    const longForeperiodRt = valid.filter((trial) => trial.foreperiodMs >= FOREPERIOD_SPLIT_MS).map((trial) => trial.rtMs)
    // Null (not 0) when a foreperiod bin has too few valid responses — e.g. an
    // all-timeout participant — so the server-side aggregation skips these
    // fields instead of pulling the class median toward 0.
    const medianRtShortForeperiod = shortForeperiodRt.length >= MIN_FOREPERIOD_BIN_TRIALS ? Math.round(median(shortForeperiodRt)) : null
    const medianRtLongForeperiod = longForeperiodRt.length >= MIN_FOREPERIOD_BIN_TRIALS ? Math.round(median(longForeperiodRt)) : null

    return {
        // no valid response at all (e.g. every trial timed out): no median and
        // no variability, not 0 ms
        medianRt: roundOrNull(medianOrNull(validRt)),
        medianRtShortForeperiod,
        medianRtLongForeperiod,
        foreperiodEffectMs: medianRtShortForeperiod !== null && medianRtLongForeperiod !== null
            ? medianRtShortForeperiod - medianRtLongForeperiod
            : null,
        timeOnTaskSlopeMsPerMin: computeTimeOnTaskSlope(valid),
        lapseCount,
        lapseRate: scoredTrials.length ? lapseCount / scoredTrials.length : null,
        slowTrialPct: trials.length ? Math.round((lapseCount / trials.length) * 100) : 0,
        rtVariability: validRt.length ? Math.round(standardDeviation(validRt)) : null,
        timeoutRate: trials.length ? Math.round((trials.filter((trial) => trial.timeout).length / trials.length) * 100) : 0,
        suspectWarning: trials.length > 0 && (trials.filter((trial) => trial.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: trials.length > 0 && (trials.filter((trial) => trial.timeout).length / trials.length) > 0.1
    }
}
