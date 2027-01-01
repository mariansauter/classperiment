// Shared histogram math for the class distribution: the instructor dashboard,
// the projector, and the student "you vs the class" card must bin identically,
// so the numeric core lives here (pure, import-safe on server and client).

import { localeInfo, localiseDecimal, ltrNumber } from "./locale"

export interface HistogramBin {
    start: number
    end: number
    count: number
}

// a number with a fixed count of decimals; a value that rounds to zero
// carries no sign ("0.00", never "-0.00"; v0.17.11: the paired panel's
// d_z and t beside its difference)
export function formatFixedNumber(value: number, decimals: number) {
    return (Number(value.toFixed(decimals)) === 0 ? 0 : value).toFixed(decimals)
}

export function formatHistogramValue(value: number) {
    const abs = Math.abs(value)
    const decimals = abs >= 100 ? 0 : abs >= 10 ? 1 : 2
    // a value that rounds to zero carries no sign ("0.00", never "-0.00"; v0.17.11)
    return formatFixedNumber(value, decimals)
}

export function computeMedian(values: number[]) {
    if (values.length === 0) return null
    const sorted = [...values].sort((left, right) => left - right)
    const mid = Math.floor(sorted.length / 2)

    return sorted.length % 2 === 0
        ? (sorted[mid - 1] + sorted[mid]) / 2
        : sorted[mid]
}

export function buildHistogramBins(values: number[], binCount = 10): HistogramBin[] {
    if (values.length === 0) return []

    const min = Math.min(...values)
    const max = Math.max(...values)

    if (min === max) {
        return [{ start: min, end: max, count: values.length }]
    }

    const width = (max - min) / binCount
    const counts = Array.from({ length: binCount }, () => 0)

    values.forEach((value) => {
        const rawIndex = Math.floor((value - min) / width)
        const index = Math.max(0, Math.min(binCount - 1, rawIndex))
        counts[index] += 1
    })

    return counts.map((count, index) => ({
        start: min + (width * index),
        end: min + (width * (index + 1)),
        count
    }))
}

// The bins a STUDENT'S device receives (classResults.ts): equal width like
// buildHistogramBins, but every edge is a multiple of a smooth step (1, 2,
// 2.5 or 5 times a power of ten). The exact bins above start at the class
// minimum and end at the class maximum, which are two persons' values; here
// the lowest and the highest value lie somewhere inside the first and the
// last bin, and a class in which everyone has the same value shows one bin of
// that step instead of the value. Bins are [edge, edge + step), so
// findHistogramBinIndex applies; about `binCount` bins, at most two more.
const SMOOTH_STEPS = [1, 2, 2.5, 5, 10]

function smoothStepAtLeast(span: number): number {
    if (!(span > 0) || !Number.isFinite(span)) return 1
    const power = 10 ** Math.floor(Math.log10(span))
    const factor = SMOOTH_STEPS.find((candidate) => candidate * power >= span * (1 - 1e-9)) ?? 10
    return factor * power
}

const cleanEdge = (value: number) => Number(value.toPrecision(12))

export function buildRoundedHistogramBins(values: number[], binCount = 10): HistogramBin[] {
    const finite = values.filter((value) => Number.isFinite(value))
    if (finite.length === 0) return []

    const min = Math.min(...finite)
    const max = Math.max(...finite)
    // everyone alike: a step of about a tenth of the value's size (at least 1 hundredth)
    const step = min === max ? smoothStepAtLeast(Math.max(Math.abs(min) / 10, 0.01)) : smoothStepAtLeast((max - min) / binCount)
    const first = Math.floor(min / step + 1e-9)
    const indexOf = (value: number) => Math.floor(value / step + 1e-9) - first
    const counts = Array.from({ length: indexOf(max) + 1 }, () => 0)
    finite.forEach((value) => {
        counts[Math.max(0, Math.min(counts.length - 1, indexOf(value)))] += 1
    })
    return counts.map((count, index) => ({
        start: cleanEdge((first + index) * step),
        end: cleanEdge((first + index + 1) * step),
        count
    }))
}

// "1.60 – 5.50": an en dash with spaces, so a range with negative bounds
// stays readable ("-14.0 – -10.1", not "-14.0--10.1"). At most 13 characters;
// the label column of the two histogram cards (112 px) also holds the delay
// discounting rows ("8.8 mo – 3.2 yr", delayDisplay.ts).
// Bins of whole numbers, [k, k+group) like the equal-width bins, so
// findHistogramBinIndex applies; a value counts in the bin of its nearest
// whole number. For outcomes on a scale of steps (delay discounting: 1 to
// 32), where equal-width bins would hold several outcomes or none. With
// min and max the bins cover the whole scale, empty ones included, so the
// rows stay the same from class to class; without them, the sampled range.
export function buildIntegerHistogramBins(values: number[], options?: { group?: number; min?: number; max?: number }): HistogramBin[] {
    const group = Math.max(1, Math.round(options?.group ?? 1))
    const rounded = values.filter((value) => Number.isFinite(value)).map((value) => Math.round(value))
    if (rounded.length === 0 && (options?.min === undefined || options?.max === undefined)) return []

    const min = options?.min ?? Math.min(...rounded)
    const max = options?.max ?? Math.max(...rounded)
    const count = Math.max(1, Math.ceil((max - min + 1) / group))
    const bins = Array.from({ length: count }, (_, index) => ({ start: min + index * group, end: min + (index + 1) * group, count: 0 }))
    rounded.forEach((value) => {
        const index = Math.min(count - 1, Math.max(0, Math.floor((value - min) / group)))
        bins[index].count += 1
    })
    return bins
}

// v0.16.7: a headline of whole-number steps (TaskDistributionDescriptor
// steps; DRM: -100 to +100 points in steps of 50): one bin per step from
// min to max, [k, k + step), empty ones included, so every class shows the
// same rows and a value counts in the bin of its step
export interface HistogramSteps {
    min: number
    max: number
    step: number
    signed?: boolean
}

export function stepHistogramOptions(steps: HistogramSteps): { group: number; min: number; max: number } {
    return { group: steps.step, min: steps.min, max: steps.max }
}

// a step as its bin's label and as a value next to it ("+50", "0", "-50";
// a class mean or median between two steps keeps one decimal). With a page
// language (v0.21.3: the student's class card) the page's notation and a
// real minus sign, as the dashboard writes the same steps ("−50", "+12,5");
// a value that rounds to zero at one decimal carries no sign
export function formatStepValue(value: number, signed = false, locale?: string): string {
    if (!Number.isFinite(value)) return String(value)
    if (typeof locale === "string") {
        const magnitude = Math.abs(value)
        const digits = Number.isInteger(value) ? String(magnitude) : magnitude.toFixed(1)
        const info = localeInfo(locale)
        const text = localiseDecimal(digits, info.code)
        if (Number(digits) === 0) return text
        return ltrNumber(value < 0 ? `${info.minus}${text}` : signed ? `+${text}` : text, locale)
    }
    const text = Number.isInteger(value) ? String(value) : value.toFixed(1)
    return signed && value > 0 ? `+${text}` : text
}

export function formatHistogramBinLabel(bin: HistogramBin) {
    return bin.start === bin.end
        ? formatHistogramValue(bin.start)
        : `${formatHistogramValue(bin.start)} – ${formatHistogramValue(bin.end)}`
}

// Bin index for a marker value ("you are here"). Mirrors buildHistogramBins'
// assignment rule exactly — a value on an interior edge belongs to the UPPER
// bin (floor semantics), only the max closes the last bin — so the marker can
// never highlight a bin whose count excludes the student. Values outside the
// sampled range clamp to the edge bins so an outlier still gets a position.
export function findHistogramBinIndex(bins: HistogramBin[], value: number): number | null {
    if (bins.length === 0 || !Number.isFinite(value)) return null
    if (value <= bins[0].start) return 0
    for (let index = 0; index < bins.length; index++) {
        if (value < bins[index].end) return index
    }
    return bins.length - 1
}
