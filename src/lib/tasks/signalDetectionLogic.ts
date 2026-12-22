// Scoring of the signal detection task (yes/no detection of a faint target in
// visual noise), kept apart from the JSX in signal_detection.tsx so the unit
// tests (tests/detectionSummaries.test.ts) can import it without JSX or the
// @/ alias.
//
// A cell without trials has no value: without a single valid signal trial
// there is no hit rate, without a valid noise-only trial no false-alarm rate
// (null, shown as "—", not 0 %). d' and c need both rates, so they are null
// when either is (owner decision, QA round 3 known item h).
//
// v0.25.0: the trial plan with a practice block lives here too
// (buildSignalDetectionTrialPlan), and practice trials never count.

import { medianOrNull, roundOrNull, sdtLogLinear, shuffle } from "./taskMath"

export interface SignalTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    signalPresent: boolean
    response: "signal" | "noise" | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface SignalSummary {
    hitRate: number | null
    falseAlarmRate: number | null
    dPrime: number | null
    criterionC: number | null
    medRt: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

export interface SignalStimulus {
    signalPresent: boolean
    isPractice: boolean
}

// The scored deck: signal or noise by a coin flip per trial (as the runner
// always drew it), so the number of signal trials varies from run to run.
export function buildSignalDetectionDeck(count: number, random: () => number = Math.random): SignalStimulus[] {
    const deck: SignalStimulus[] = []
    for (let i = 0; i < count; i++) {
        deck.push({ signalPresent: random() > 0.5, isPractice: false })
    }
    return deck
}

// The practice block: half signal, half noise (an odd count gets its extra
// trial by a coin flip), shuffled, so even two practice trials show the
// target once and plain noise once. A coin flip per trial would leave
// one practice round in eight with four trials of the same kind.
export function buildSignalDetectionPracticeDeck(count: number, random: () => number = Math.random): SignalStimulus[] {
    const signals = Math.floor(count / 2) + (count % 2 !== 0 && random() > 0.5 ? 1 : 0)
    return shuffle(Array.from({ length: count }, (_, index) => ({ signalPresent: index < signals, isPractice: true })), random)
}

// The run: the practice block first, then the scored deck. The scored deck
// is drawn first, so with the same random numbers it is the deck a run
// without practice gets (and with practiceTrials = 0 the plan is exactly the
// deck of the runner before v0.25.0).
export function buildSignalDetectionTrialPlan(trialsCount: number, practiceTrials: number, random: () => number = Math.random): SignalStimulus[] {
    const main = buildSignalDetectionDeck(trialsCount, random)
    const practice = practiceTrials > 0 ? buildSignalDetectionPracticeDeck(practiceTrials, random) : []
    return [...practice, ...main]
}

export function computeSignalSummary(allTrials: SignalTrial[]): SignalSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter(t => t.isPractice !== true)
    const valid = trials.filter(t => !t.timeout && !t.suspectRT)

    const signalTrials = valid.filter(t => t.signalPresent)
    const noiseTrials = valid.filter(t => !t.signalPresent)

    // Hits: signal present and responded signal
    const hits = signalTrials.filter(t => t.response === "signal")
    const hitRateNum = signalTrials.length ? (hits.length / signalTrials.length) : null

    // False alarms: noise only but responded signal
    const fas = noiseTrials.filter(t => t.response === "signal")
    const faRateNum = noiseTrials.length ? (fas.length / noiseTrials.length) : null

    // SDT Math: both rates or neither. 1.1 (v0.25.0): d' and c from the
    // log-linear corrected rates (sdtLogLinear in taskMath.ts); the two
    // rates above stay the plain proportions
    let dPrime: number | null = null
    let criterionC: number | null = null
    if (hitRateNum !== null && faRateNum !== null) {
        const sdt = sdtLogLinear({ hits: hits.length, signalTrials: signalTrials.length, falseAlarms: fas.length, noiseTrials: noiseTrials.length })
        dPrime = Number(sdt.dPrime.toFixed(2))
        criterionC = Number(sdt.criterionC.toFixed(2))
    }

    return {
        hitRate: hitRateNum === null ? null : Math.round(hitRateNum * 100),
        falseAlarmRate: faRateNum === null ? null : Math.round(faRateNum * 100),
        dPrime,
        criterionC,
        // no valid trial at all: no median RT (null), not 0 ms
        medRt: roundOrNull(medianOrNull(valid.map(t => t.rtMs))),
        suspectWarning: (trials.filter(t => t.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: (trials.filter(t => t.timeout).length / trials.length) > 0.1
    }
}
