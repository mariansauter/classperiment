// Digit span, the one-sequence protocol (task version 1.0): types and
// scoring exactly as they were before v0.13.1. The runner, instructions and
// tiles are in digit_span_legacy.tsx; this file holds what tests and the
// server need without JSX.
export interface LegacyDigitSpanConfig {
    maxSpan: number
    responseTimeoutMs: number
}

export interface LegacyDigitSpanTrial {
    trialIndex: number
    mode: "forward" | "backward"
    sequence: number[]
    response: number[]
    correct: boolean
    rtMs: number
    timeout: boolean
    timestampIso: string
}

export interface LegacyDigitSpanSummary {
    forwardSpan: number
    backwardSpan: number
    combinedSpan: number
    accForward: number
    accBackward: number
    timeoutWarning: boolean
    suspectWarning: boolean
}

export function computeLegacyDigitSpanSummary(trials: LegacyDigitSpanTrial[]): LegacyDigitSpanSummary {
    const getSpan = (mode: "forward" | "backward") => {
        const modeTrials = trials.filter((trial) => trial.mode === mode && trial.correct)
        // seed 0, not 2: presented lengths start at 3, so a floor of 2 would fabricate an unearnable span
        return modeTrials.reduce((best, trial) => Math.max(best, trial.sequence.length), 0)
    }

    const forwardTrials = trials.filter((trial) => trial.mode === "forward")
    const backwardTrials = trials.filter((trial) => trial.mode === "backward")
    const forwardSpan = getSpan("forward")
    const backwardSpan = getSpan("backward")

    return {
        forwardSpan,
        backwardSpan,
        combinedSpan: Number(((forwardSpan + backwardSpan) / 2).toFixed(1)),
        accForward: forwardTrials.length ? Math.round((forwardTrials.filter((trial) => trial.correct).length / forwardTrials.length) * 100) : 0,
        accBackward: backwardTrials.length ? Math.round((backwardTrials.filter((trial) => trial.correct).length / backwardTrials.length) * 100) : 0,
        timeoutWarning: trials.length > 0 && (trials.filter((trial) => trial.timeout).length / trials.length) > 0.1,
        suspectWarning: false
    }
}
