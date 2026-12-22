// N-back task: scoring (unit-tested in tests/nBack.test.ts). The runner
// (n_back.tsx) shows the stream; nothing here touches the DOM. Pure
// TypeScript with relative imports only, so the unit tests can import it
// without JSX or the @/ alias.
//
// 1.1 (v0.25.0, owner decision on DATA-4): d′ from the log-linear corrected
// rates (sdtLogLinear in taskMath.ts) instead of rates limited to 0.005 and
// 0.995; hitRate and falseAlarmRate stay the plain proportions.

import { medianOrNull, roundOrNull, sdtLogLinear } from "./taskMath"

export interface NBackTrial {
    trialIndex: number
    isPractice: boolean
    stimulus: string
    nLevel: number
    isTarget: boolean
    response: "nonmatch" | "match" | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface NBackSummary {
    accOverall: number
    hitRate: number
    falseAlarmRate: number
    dPrime: number
    // null = no correct scorable response (no median)
    medRt: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

export function computeNBackSummary(trials: NBackTrial[]): NBackSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const mainTrials = trials.filter((trial) => trial.isPractice !== true)
    // The first nLevel main-stream trials can never contain a match, so they are
    // warm-up: responses during them count neither as hits nor as false alarms and
    // are excluded from every performance metric (quality warnings still cover all
    // main trials).
    const nLevel = mainTrials[0]?.nLevel ?? 0
    const firstMainIndex = mainTrials.length ? mainTrials[0].trialIndex : 0
    const scorable = mainTrials.filter((trial) => trial.trialIndex >= firstMainIndex + nLevel)
    const valid = scorable.filter((trial) => !trial.timeout && !trial.suspectRT)
    // Target timeouts count as misses (no response to a target lowers the hit rate);
    // non-target timeouts stay excluded because in this explicit-response design a
    // timeout is an incorrect omission, not a correct rejection.
    const targetTrials = scorable.filter((trial) => trial.isTarget && !trial.suspectRT)
    const nonTargetTrials = valid.filter((trial) => !trial.isTarget)
    const hits = targetTrials.filter((trial) => trial.response === "match")
    const falseAlarms = nonTargetTrials.filter((trial) => trial.response === "match")
    const hitRate = targetTrials.length ? hits.length / targetTrials.length : 0
    const falseAlarmRate = nonTargetTrials.length ? falseAlarms.length / nonTargetTrials.length : 0
    const sdt = sdtLogLinear({ hits: hits.length, signalTrials: targetTrials.length, falseAlarms: falseAlarms.length, noiseTrials: nonTargetTrials.length })

    return {
        accOverall: scorable.length ? Math.round((scorable.filter((trial) => trial.correct).length / scorable.length) * 100) : 0,
        hitRate: Math.round(hitRate * 100),
        falseAlarmRate: Math.round(falseAlarmRate * 100),
        dPrime: Number(sdt.dPrime.toFixed(2)),
        medRt: roundOrNull(medianOrNull(valid.filter((trial) => trial.correct).map((trial) => trial.rtMs))),
        suspectWarning: mainTrials.length > 0 && (mainTrials.filter((trial) => trial.suspectRT).length / mainTrials.length) > 0.1,
        timeoutWarning: mainTrials.length > 0 && (mainTrials.filter((trial) => trial.timeout).length / mainTrials.length) > 0.1
    }
}
