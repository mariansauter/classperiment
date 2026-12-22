// Formatting for values on the result tiles. Import-free on purpose: used by
// every task's SummaryView and by the unit tests.

// shown instead of a number when a statistic has no value (empty condition)
export const NO_VALUE = "—"

interface FormatMetricOptions {
    // "+" in front of positive numbers (difference scores)
    signed?: boolean
}

// "187ms", "+84ms", "3.2" — or the dash when the value is missing. Numeric
// strings ("4.2") pass through unchanged, so toFixed output keeps its digits.
export function formatMetric(
    value: number | string | null | undefined,
    unit = "",
    options: FormatMetricOptions = {}
): string {
    if (value === null || value === undefined) return NO_VALUE
    if (typeof value === "number") {
        if (!Number.isFinite(value)) return NO_VALUE
        const sign = options.signed && value > 0 ? "+" : ""
        return `${sign}${value}${unit}`
    }
    if (value.trim() === "" || value === "NaN") return NO_VALUE
    const sign = options.signed && Number(value) > 0 ? "+" : ""
    return `${sign}${value}${unit}`
}
