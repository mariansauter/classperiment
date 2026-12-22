import { getTaskDefinition, getTaskHeadline } from "./taskMetadata"
import { aggregateSummaryObjects } from "./summaryAggregation"

export function aggregateTaskSummaries(taskName: string, summaries: Array<Record<string, unknown>>, config?: unknown) {
    const definition = getTaskDefinition(taskName)

    const aggregate = aggregateSummaryObjects(summaries)

    if (!definition) {
        return {
            aggregate,
            distribution: null
        }
    }

    const allValues = summaries
        .map((summary) => definition.distribution.getValue(summary))
        .filter((value): value is number => typeof value === "number" && Number.isFinite(value))

    return {
        aggregate,
        distribution: {
            // the headline of the session's settings (digit span: by protocol)
            label: getTaskHeadline(definition, config)?.label ?? definition.distribution.label,
            // every usable value, uncapped (v0.24.0): the dashboard's median
            // and histogram, the projector rows, the students' class card and
            // the published class value are all computed from it, so a class
            // above 200 is no longer described by its first 200 finishers.
            // At the session limit of 1000 it is at most 1000 numbers, sent
            // only to the instructor's dashboard (students get bins)
            values: allValues,
            // the number of usable values: the student card's counts
            valueCount: allValues.length
        }
    }
}
