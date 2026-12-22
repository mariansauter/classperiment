// The value and field helpers of the instructor presenters (v0.17.0): the
// message-key prefixes, the small-group limits, the value specs (ms,
// percent, count, number, scale points), the summary readers, field() and
// the mean and median. Moved unchanged from instructorPresenter.ts, which
// imports them from here and re-exports its former exports. A task's own
// presenter module (src/lib/tasks/<camel>Presenter.ts, exporting
// `<camel>Presenter: PresenterTaskDefinition`) imports its values from this
// file and only types from instructorPresenter.ts, so there is no import
// cycle at run time.
import type { PresenterItemDefinition, PresenterValueSpec } from "./instructorPresenter"

export const LABEL_PREFIX = "pages.instructorSession.results.presenter.labels"

export const msValue = (options?: Partial<PresenterValueSpec>): PresenterValueSpec => ({
    format: "ms",
    ...options
})

export const percentValue = (options?: Partial<PresenterValueSpec>): PresenterValueSpec => ({
    format: "percent",
    ...options
})

// the unit of a difference between two percentages, as a full message key
export const POINTS_UNIT_KEY = "pages.instructorSession.results.presenter.units.points"

export const countValue = (options?: Partial<PresenterValueSpec>): PresenterValueSpec => ({
    format: "count",
    ...options
})

export const numberValue = (options?: Partial<PresenterValueSpec>): PresenterValueSpec => ({
    format: "number",
    ...options
})

export function getNumericValue(summary: Record<string, unknown>, key: string) {
    const value = summary[key]

    if (typeof value === "number" && Number.isFinite(value)) {
        return value
    }

    if (typeof value === "string") {
        const normalized = Number(value)
        return Number.isFinite(normalized) ? normalized : null
    }

    return null
}

export function field(
    id: string,
    key: string,
    label: string,
    value: PresenterValueSpec,
    labelKey?: string,
    options?: { proportion?: boolean; everyone?: boolean; getValue?: (summary: Record<string, unknown>) => number | null; qualifies?: (summary: Record<string, unknown>) => boolean }
): PresenterItemDefinition {
    return {
        id,
        label,
        labelKey,
        value,
        getValue: options?.getValue ?? ((summary) => getNumericValue(summary, key)),
        proportion: options?.proportion,
        everyone: options?.everyone,
        ...(options?.qualifies ? { qualifies: options.qualifies } : {})
    }
}

// the dashboard's names and texts of a design live under this prefix
export const DESIGN_PREFIX = "pages.instructorSession.design"

// fewer hero values than this (and at least one): the small-group line
export const SMALL_SAMPLE_LIMIT = 5

// fewer evaluable answers than this in a group: "the difference may swing"
export const SMALL_GROUP_LIMIT = 5

// the truth effect (v0.16.4): ratings on the scale 1 to 6 and their
// differences in scale points (a full message key for the unit)
export const SCALE_POINTS_UNIT_KEY = "pages.instructorSession.results.presenter.units.scalePoints"
export const scalePointsValue = (options?: Partial<PresenterValueSpec>): PresenterValueSpec => ({
    format: "number",
    decimals: 2,
    unitLabel: "scale points",
    unitLabelKey: SCALE_POINTS_UNIT_KEY,
    ...options
})
export const isFiniteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

export function computeMean(values: number[]) {
    return values.reduce((sum, value) => sum + value, 0) / values.length
}

export function computeMedianOf(values: number[]): number {
    const sorted = [...values].sort((a, b) => a - b)
    const middle = Math.floor(sorted.length / 2)
    return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}
