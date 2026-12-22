import { SUMMARY_LOCALE_FIELD_NAMES } from "./material/summaryFields"

export function median(values: number[]): number {
    if (values.length === 0) return 0

    const sorted = [...values].sort((a, b) => a - b)
    const middleIndex = Math.floor(sorted.length / 2)

    return sorted.length % 2 === 0
        ? (sorted[middleIndex - 1] + sorted[middleIndex]) / 2
        : sorted[middleIndex]
}

function isNumericString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0 && Number.isFinite(Number(value))
}

function aggregateNumericValues(values: number[]) {
    const hasFraction = values.some((value) => !Number.isInteger(value))
    const aggregated = median(values)

    return hasFraction ? Number(aggregated.toFixed(2)) : Math.round(aggregated)
}

export function aggregateSummaryObjects(summaries: Array<Record<string, unknown>>) {
    const aggregate: Record<string, unknown> = {}
    const allKeys = new Set<string>()

    for (const summary of summaries) {
        for (const key of Object.keys(summary)) {
            allKeys.add(key)
        }
    }
    // v0.22.0: the language fields of a run (uiLocale, materialLanguage,
    // currency; summaryFields.ts) are stored, never aggregated
    for (const key of SUMMARY_LOCALE_FIELD_NAMES) allKeys.delete(key)

    for (const key of Array.from(allKeys)) {
        const values = summaries
            .map((summary) => summary[key])
            .filter((value) => value !== undefined)

        // type-detect from the first NON-null value so one student's null
        // (e.g. an empty condition) cannot force the whole class aggregate to null
        const firstDefined = values.find((value) => value !== undefined && value !== null)

        if (typeof firstDefined === "number") {
            const numericValues = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value))
            if (numericValues.length > 0) {
                aggregate[key] = aggregateNumericValues(numericValues)
            }
            continue
        }

        if (isNumericString(firstDefined)) {
            const numericValues = values
                .filter(isNumericString)
                .map((value) => Number(value))

            if (numericValues.length > 0) {
                aggregate[key] = median(numericValues).toFixed(1)
            }
            continue
        }

        if (typeof firstDefined === "boolean") {
            const trueCount = values.filter(Boolean).length
            aggregate[key] = trueCount >= Math.ceil(values.length / 2)
            continue
        }

        if (firstDefined === undefined && values.length > 0) {
            // every student reported null for this field
            aggregate[key] = null
        }
    }

    return aggregate
}
