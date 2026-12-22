// Attentional blink: trial plan and scoring (unit-tested in
// tests/attentionalBlink.test.ts). The runner (attentional_blink.tsx) shows
// the plan; nothing here touches the DOM. Pure TypeScript with relative
// imports only, so the unit tests can import it without JSX or the @/ alias.

export type BlinkLag = 2 | 4 | 8

export interface BlinkTrial {
    trialIndex: number
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    lag: BlinkLag
    t1: number
    t2: number
    resp1: number | null
    resp2: number | null
    t1Correct: boolean
    t2Correct: boolean
    timestampIso: string
}

export interface BlinkSummary {
    t1Acc: number
    // null when the student reported T1 correctly on no trial of that lag:
    // T2 accuracy given T1 correct is then undefined, not 0 %
    t2AccLag2: number | null
    t2AccLag4: number | null
    t2AccLag8: number | null
    blinkMagnitude: number | null
}

export type BlinkStimulus = { lag: BlinkLag, stream: (string | number)[], t1: number, t2: number, isPractice: boolean }

export const FULL_STREAM_LENGTH = 22
const LAGS: readonly BlinkLag[] = [2, 4, 8]
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ".split("") // no I, O
const DIGITS = [2, 3, 4, 5, 6, 7, 8, 9] // no 1, 0

// One stream of 22 items with the two digits T1 and T2, lag items apart, as
// the runner built it before v0.25.0
function buildBlinkStream(lag: BlinkLag, isPractice: boolean, random: () => number): BlinkStimulus {
    // T1 position normally distributed around 5-10
    const t1Pos = Math.floor(random() * 6) + 5
    const t2Pos = t1Pos + lag

    // Shuffle items for this trial
    const trialLetters = [...LETTERS].sort(() => random() - 0.5)
    const trialDigits = [...DIGITS].sort(() => random() - 0.5)

    const t1 = trialDigits[0]
    const t2 = trialDigits[1]

    const stream: (string | number)[] = []
    for (let i = 0; i < FULL_STREAM_LENGTH; i++) {
        if (i === t1Pos) stream.push(t1)
        else if (i === t2Pos) stream.push(t2)
        else {
            // pop a letter
            const l = trialLetters.pop() || "X"
            stream.push(l)
        }
    }

    return { lag, stream, t1, t2, isPractice }
}

// The scored streams, as the runner dealt them before v0.25.0: every lag
// trialsPerLag times, shuffled
export function buildBlinkDeck(trialsPerLag: number, random: () => number = Math.random): BlinkStimulus[] {
    const generated: BlinkStimulus[] = []
    for (let rep = 0; rep < trialsPerLag; rep++) {
        for (const lag of LAGS) {
            generated.push(buildBlinkStream(lag, false, random))
        }
    }

    // Shuffle trials
    for (let i = generated.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [generated[i], generated[j]] = [generated[j], generated[i]]
    }
    return generated
}

// Practice streams from the same generator. The lags come in a random order
// of the three (two practice streams: two different lags), so practice
// shows streams like the scored ones and no rule about the lags
export function buildBlinkPracticeDeck(count: number, random: () => number = Math.random): BlinkStimulus[] {
    const order = [...LAGS]
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]]
    }
    return Array.from({ length: Math.max(0, count) }, (_, i) => buildBlinkStream(order[i % order.length], true, random))
}

// The run: the practice block first, then the scored streams. The scored
// streams are drawn first, so with the same random numbers they are the
// streams a run without practice gets (and with practiceTrials = 0 the plan
// is exactly the plan of the runner before v0.25.0).
export function buildBlinkTrialPlan(trialsPerLag: number, practiceTrials: number, random: () => number = Math.random): BlinkStimulus[] {
    const main = buildBlinkDeck(trialsPerLag, random)
    const practice = practiceTrials > 0 ? buildBlinkPracticeDeck(practiceTrials, random) : []
    return [...practice, ...main]
}

export function computeBlinkSummary(allTrials: BlinkTrial[]): BlinkSummary {
    // practice trials are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)

    const t1Acc = trials.length ? Math.round((trials.filter(t => t.t1Correct).length / trials.length) * 100) : 0

    // Classic AB calculation: T2|T1 (T2 accuracy ONLY when T1 is correct)
    const getT2GivenT1 = (targetLag: 2 | 4 | 8) => {
        const lagTrials = trials.filter(t => t.lag === targetLag)
        const t1CorrectLagTrials = lagTrials.filter(t => t.t1Correct)
        if (!t1CorrectLagTrials.length) return null
        return Math.round((t1CorrectLagTrials.filter(t => t.t2Correct).length / t1CorrectLagTrials.length) * 100)
    }

    const t2AccLag2 = getT2GivenT1(2)
    const t2AccLag4 = getT2GivenT1(4)
    const t2AccLag8 = getT2GivenT1(8)

    // Magnitude is how much worse they are at lag 2 vs lag 8 (recovery point)
    const blinkMagnitude = t2AccLag2 === null || t2AccLag8 === null ? null : Math.max(0, t2AccLag8 - t2AccLag2)

    return {
        t1Acc,
        t2AccLag2,
        t2AccLag4,
        t2AccLag8,
        blinkMagnitude
    }
}
