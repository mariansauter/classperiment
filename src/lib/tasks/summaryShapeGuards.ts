// Ingest shape guards of rebuilt tasks, called by serverStore.ingestSummary
// for every summary whose version label matches its session. Pages from
// v0.12.4 on label a summary with the version they computed it in, so the
// version check before this one catches them; a page of v0.12.3 or earlier
// (a tab opened before the deploy) labels it with the session's version,
// runs the old runner on the new config and sends a summary of the old
// shape, which would be pooled with the new values. A task whose rebuild
// changes what its summary means adds its guard here; tasks without an entry
// accept any shape.
//
// Next to requiredSummaryKeys (taskMetadata.ts, taskVersionCompat.ts): a
// summary that lacks required keys was computed the old way from trials a
// reload computes again correctly, so it is refused as an outdated app. A
// summary refused here came from trials of the old task, from which the
// current app computes the old summary again, so it is a plain rejection.
//
// Pure TypeScript with relative imports only, so the unit tests
// (tests/summaryShapeGuards.test.ts) can import it without JSX or the @/
// alias.

import { isCardSortingSummaryAccepted } from "./cardSortingLogic"
import { isPosnerLetterMatchSummaryAccepted } from "./posnerLetterMatchLogic"

// (session taskVersion, submitted summary) => keep it?
export type SummaryShapeGuard = (taskVersion: string, summary: unknown) => boolean

const SUMMARY_SHAPE_GUARDS: ReadonlyMap<string, SummaryShapeGuard> = new Map([
    // 2.0: summaries without trialsAdministered (v1 sent 0 errors for a v2 config)
    ["card_sorting", isCardSortingSummaryAccepted],
    // 2.0: summaries without accName (v1 came from the cued rule-switching task)
    ["posner_letter_match", isPosnerLetterMatchSummaryAccepted]
])

export function hasSummaryShapeGuard(taskName: string): boolean {
    return SUMMARY_SHAPE_GUARDS.has(taskName)
}

export function isSummaryShapeAccepted(taskName: string, taskVersion: string, summary: unknown): boolean {
    const guard = SUMMARY_SHAPE_GUARDS.get(taskName)
    return guard ? guard(taskVersion, summary) : true
}
