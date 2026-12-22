// mulberry32: a small, fast generator of numbers in [0, 1) from a 32-bit
// seed. The same seed gives the same numbers on every device, so a run can
// rebuild its whole plan from one stored number (Letter Search's trial
// plan; v0.16.2: the colour report's stimulus sequence, whose seed and
// generator version travel in the summary)
export function createRng(seed: number): () => number {
    let a = seed >>> 0
    return () => {
        a = (a + 0x6D2B79F5) >>> 0
        let t = a
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

export function clamp(value: number, min: number, max: number) {
    return Math.min(max, Math.max(min, value))
}

export function mean(values: number[]) {
    if (values.length === 0) return 0
    return values.reduce((total, value) => total + value, 0) / values.length
}

export function standardDeviation(values: number[]) {
    if (values.length === 0) return 0
    const avg = mean(values)
    const variance = mean(values.map((value) => (value - avg) ** 2))
    return Math.sqrt(variance)
}

export function median(values: number[]) {
    if (values.length === 0) return 0

    const sorted = [...values].sort((a, b) => a - b)
    const middleIndex = Math.floor(sorted.length / 2)

    return sorted.length % 2 === 0
        ? (sorted[middleIndex - 1] + sorted[middleIndex]) / 2
        : sorted[middleIndex]
}

// "No value" variants for summary statistics. A condition without a single
// valid trial has no median: reporting 0 ms would turn every difference score
// into "minus the other condition" on the result page and in the class means.
// null is what the ingest, the class aggregation and the CSV already skip.
export function medianOrNull(values: number[]): number | null {
    return values.length === 0 ? null : median(values)
}

export function meanOrNull(values: number[]): number | null {
    return values.length === 0 ? null : mean(values)
}

export function roundOrNull(value: number | null, digits = 0): number | null {
    if (value === null || !Number.isFinite(value)) return null
    const factor = 10 ** digits
    return Math.round(value * factor) / factor
}

// minuend - subtrahend, or null as soon as one side is missing
export function differenceOrNull(minuend: number | null, subtrahend: number | null): number | null {
    if (minuend === null || subtrahend === null) return null
    return minuend - subtrahend
}

// The z value of a probability, limited to 0.005 to 0.995 first (so 0 and 1
// give finite values). The d′ of the signal detection tasks uses
// sdtLogLinear below instead, whose rates never reach 0 or 1.
export function normSInv(probability: number) {
    return inverseNormal(clamp(probability, 0.005, 0.995))
}

// Signal detection with the log-linear correction (Hautus, 1995): 0.5 is
// added to the hits and to the false alarms, 1 to the number of signal and of
// noise trials, on every run and not only on runs with a rate of 0 or 1. A
// perfect run then has a finite d′ that grows with the number of trials
// (2-back with 11 targets and 23 non-targets: 3.77), instead of the 5.15 that
// limiting the rates to 0.005 and 0.995 gave whatever the trial count
// (v0.25.0, owner decision on DATA-4: n_back, signal_detection and
// rapid_visual_processing 1.1). Without signal trials (or without noise
// trials) the corrected rate is 0.5. The hit and false-alarm rates that a
// task reports as values of their own stay the plain proportions.
export interface SdtCounts {
    hits: number
    signalTrials: number
    falseAlarms: number
    noiseTrials: number
}

export interface SdtValues {
    // the corrected rates the z values are taken from
    hitRate: number
    falseAlarmRate: number
    dPrime: number
    criterionC: number
}

export function sdtLogLinear({ hits, signalTrials, falseAlarms, noiseTrials }: SdtCounts): SdtValues {
    const hitRate = (hits + 0.5) / (signalTrials + 1)
    const falseAlarmRate = (falseAlarms + 0.5) / (noiseTrials + 1)
    const zHit = inverseNormal(hitRate)
    const zFalseAlarm = inverseNormal(falseAlarmRate)
    return {
        hitRate,
        falseAlarmRate,
        dPrime: zHit - zFalseAlarm,
        criterionC: -(zHit + zFalseAlarm) / 2
    }
}

// Acklam's rational approximation of the inverse of the standard normal
// distribution function, for 0 < p < 1
function inverseNormal(p: number) {
    const a1 = -39.6968302866538
    const a2 = 220.946098424521
    const a3 = -275.928510446969
    const a4 = 138.357751867269
    const a5 = -30.6647980661472
    const a6 = 2.50662827745924
    const b1 = -54.4760987982241
    const b2 = 161.585836858041
    const b3 = -155.698979859887
    const b4 = 66.8013118877197
    const b5 = -13.2806815528857
    const c1 = -0.00778489400243029
    const c2 = -0.322396458041136
    const c3 = -2.40075827716184
    const c4 = -2.54973253934373
    const c5 = 4.37466414146497
    const c6 = 2.93816398269878
    const d1 = 0.00778469570904146
    const d2 = 0.32246712907004
    const d3 = 2.44513413714299
    const d4 = 3.75440866190742
    const pLow = 0.02425
    const pHigh = 1 - pLow

    if (p < pLow) {
        const q = Math.sqrt(-2 * Math.log(p))
        return (((((c1 * q + c2) * q + c3) * q + c4) * q + c5) * q + c6) /
            ((((d1 * q + d2) * q + d3) * q + d4) * q + 1)
    }

    if (p <= pHigh) {
        const q = p - 0.5
        const r = q * q
        return (((((a1 * r + a2) * r + a3) * r + a4) * r + a5) * r + a6) * q /
            (((((b1 * r + b2) * r + b3) * r + b4) * r + b5) * r + 1)
    }

    const q = Math.sqrt(-2 * Math.log(1 - p))
    return -(((((c1 * q + c2) * q + c3) * q + c4) * q + c5) * q + c6) /
        ((((d1 * q + d2) * q + d3) * q + d4) * q + 1)
}

// Fisher-Yates on a copy. `random` lets tests pass a seeded generator; a
// readonly input (a constant deck) is never modified.
export function shuffle<T>(values: readonly T[], random: () => number = Math.random): T[] {
    const copy = [...values]

    for (let index = copy.length - 1; index > 0; index--) {
        // min(): a generator that returns exactly 1 must not index past the end
        const swapIndex = Math.min(index, Math.floor(random() * (index + 1)))
        ;[copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]]
    }

    return copy
}
