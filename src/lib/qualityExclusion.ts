import type { SummaryEvent } from "./apiContract"

// Rows whose quality signals say most trials were suspect/timeout, or whose
// task flagged them itself (summary.qualityExclude, e.g. Letter Search below
// its accuracy gate): kept in storage and CSV, but excluded from class
// aggregates/plots and counted as excluded (see getAggregates in
// serverStore.ts). A module of its own so tests can import it without the
// server store.
export function isQualityExcluded(event: SummaryEvent): boolean {
    return (event.quality?.suspectRate ?? 0) > 0.5
        || (event.quality?.timeoutRate ?? 0) > 0.5
        || event.summary?.qualityExclude === true
}
