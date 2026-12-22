import { localeInfo } from "./locale"
import { tQuantile975, twoSidedTailProbability } from "./tasks/statUtils"

// Paired within-subject inference on per-participant condition pairs — the
// analysis the class plots invite but never run: instead of eyeballing
// whether two group CIs overlap, test the DIFFERENCE each person shows.
// Effect size first (Cohen's dz), then the CI, then t and p: the panel's
// copy mirrors that order deliberately.

export interface PairedStats {
    n: number
    // mean of (b - a) per participant, in the metric's own units
    meanDiff: number
    sdDiff: number
    ciLow: number
    ciHigh: number
    dz: number
    t: number
    df: number
    p: number
}

export function computePairedStats(pairs: Array<readonly [number, number]>): PairedStats | null {
    const diffs = pairs
        .filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b))
        .map(([a, b]) => b - a)
    const n = diffs.length
    if (n < 3) return null

    const meanDiff = diffs.reduce((sum, value) => sum + value, 0) / n
    const variance = diffs.reduce((sum, value) => sum + (value - meanDiff) ** 2, 0) / (n - 1)
    const sdDiff = Math.sqrt(variance)
    // a class of identical differences (e.g. simulated data gone degenerate)
    // has no meaningful t — better no panel than dz = Infinity
    if (sdDiff === 0) return null

    const standardError = sdDiff / Math.sqrt(n)
    const df = n - 1
    const t = meanDiff / standardError
    const margin = tQuantile975(df) * standardError

    return {
        n,
        meanDiff,
        sdDiff,
        ciLow: meanDiff - margin,
        ciHigh: meanDiff + margin,
        dz: meanDiff / sdDiff,
        t,
        df,
        p: twoSidedTailProbability(Math.abs(t), df)
    }
}

// Cohen's conventional magnitude labels for dz — used only to pick a
// localized adjective, never shown as a cutoff score
export function dzMagnitude(dz: number): "negligible" | "small" | "medium" | "large" {
    const size = Math.abs(dz)
    if (size < 0.2) return "negligible"
    if (size < 0.5) return "small"
    if (size < 0.8) return "medium"
    return "large"
}

// Display bucket for p — reporting "p < .001" instead of "p = 0.0000003"
// keeps the panel out of false-precision territory. Above the .05 line, three
// decimals: two-decimal rounding would print p = 0.052 as "p = 0.05" — the
// exact criterion value — while the CI line right above it includes 0.
// v0.21.3: a German page writes p the DGPs way, with a decimal comma and
// without the leading zero ("p < ,001", "p = ,052"), beside the localised
// dz and t; English keeps the buckets as before ("p < .001", "p = 0.052").
// v0.22.0: the style and the decimal mark come from the locale registry
// (pValue "apa" | "dgps", decimal); de and en write exactly as before
export function formatPValue(p: number, locale?: string): string {
    const english = p < 0.001 ? "p < .001" : p < 0.01 ? "p < .01" : p < 0.05 ? "p < .05" : p > 0.999 ? "p > .999" : `p = ${p.toFixed(3)}`
    const info = localeInfo(locale)
    // DGPs: no leading zero ("p = .052"); then the language's decimal mark
    let text = info.pValue === "dgps" ? english.replace(" 0.", " .") : english
    if (info.decimal !== ".") text = text.replace(" .", ` ${info.decimal}`).replace(/(\d)\.(\d)/, `$1${info.decimal}$2`)
    return text
}
