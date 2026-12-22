import type { SummaryEvent } from "./apiContract"
import { isQualityExcluded } from "./qualityExclusion"
import { getTaskDefinition } from "./tasks/taskMetadata"

// Which stored rows count in the class result (v0.25.0). One module for the
// dashboard's aggregates (serverStore.getAggregates) and the class CSV's
// in_class_result column (server/sessionCsv.ts), so the file and the
// dashboard cannot drift apart. Relative imports only, so the unit tests can
// load it without the store.

// a row of a task whose reveal closes the data collection that arrived
// after the reveal (the stamp of ingestSummary): outside every class result
export function isAfterRevealRow(taskName: string, event: SummaryEvent): boolean {
    return event.afterReveal === true && getTaskDefinition(taskName)?.closesAtReveal === true
}

// A row counts when it is a device's own run (a repeated run kept apart is
// never counted), arrived before a closing reveal and is not left out by the
// quality rule (qualityExclusion.ts). These are the rows the dashboard's
// aggregate, distribution and presenter are computed from.
export function countsInClassResult(taskName: string, event: SummaryEvent, isRepeatRow = false): boolean {
    return !isRepeatRow && !isAfterRevealRow(taskName, event) && !isQualityExcluded(event)
}
