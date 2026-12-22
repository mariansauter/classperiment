const NORMAL_QUANTILE_975 = 1.959964

const LOG_GAMMA_COEFFICIENTS = [
    76.18009172947146,
    -86.50532032941677,
    24.01409824083091,
    -1.231739572450155,
    0.1208650973866179e-2,
    -0.5395239384953e-5
]

function logGamma(x: number): number {
    let y = x
    let tmp = x + 5.5
    tmp -= (x + 0.5) * Math.log(tmp)
    let series = 1.000000000190015
    for (const coefficient of LOG_GAMMA_COEFFICIENTS) {
        y += 1
        series += coefficient / y
    }
    return -tmp + Math.log((2.5066282746310005 * series) / x)
}

// Lentz continued fraction for the regularized incomplete beta (Numerical Recipes 6.4)
function betaContinuedFraction(a: number, b: number, x: number): number {
    const maxIterations = 200
    const epsilon = 3e-14
    const floor = 1e-300
    const qab = a + b
    const qap = a + 1
    const qam = a - 1
    let c = 1
    let d = 1 - (qab * x) / qap
    if (Math.abs(d) < floor) d = floor
    d = 1 / d
    let h = d
    for (let m = 1; m <= maxIterations; m++) {
        const m2 = 2 * m
        let coefficient = (m * (b - m) * x) / ((qam + m2) * (a + m2))
        d = 1 + coefficient * d
        if (Math.abs(d) < floor) d = floor
        c = 1 + coefficient / c
        if (Math.abs(c) < floor) c = floor
        d = 1 / d
        h *= d * c
        coefficient = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2))
        d = 1 + coefficient * d
        if (Math.abs(d) < floor) d = floor
        c = 1 + coefficient / c
        if (Math.abs(c) < floor) c = floor
        d = 1 / d
        const delta = d * c
        h *= delta
        if (Math.abs(delta - 1) < epsilon) break
    }
    return h
}

function regularizedIncompleteBeta(a: number, b: number, x: number): number {
    if (x <= 0) return 0
    if (x >= 1) return 1
    const logPrefix = logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
    const prefix = Math.exp(logPrefix)
    if (x < (a + 1) / (a + b + 2)) {
        return (prefix * betaContinuedFraction(a, b, x)) / a
    }
    return 1 - (prefix * betaContinuedFraction(b, a, 1 - x)) / b
}

// Exact two-sided p for a t statistic (via the regularized incomplete beta).
// Exported for the paired-inference panel; also drives tQuantile975 below.
export function twoSidedTailProbability(t: number, df: number): number {
    return regularizedIncompleteBeta(df / 2, 0.5, df / (df + t * t))
}

const quantileCache = new Map<number, number>()

export function tQuantile975(df: number): number {
    if (!Number.isFinite(df)) return NORMAL_QUANTILE_975

    const clampedDf = Math.max(df, 1)
    const cached = quantileCache.get(clampedDf)
    if (cached !== undefined) return cached

    const targetTail = 0.05
    let low = 0
    let high = 20
    while (twoSidedTailProbability(high, clampedDf) > targetTail && high < 1e6) {
        high *= 2
    }
    for (let i = 0; i < 200; i++) {
        const mid = (low + high) / 2
        if (twoSidedTailProbability(mid, clampedDf) > targetTail) {
            low = mid
        } else {
            high = mid
        }
        if (high - low < 1e-12 * high) break
    }

    const quantile = (low + high) / 2
    quantileCache.set(clampedDf, quantile)
    return quantile
}
