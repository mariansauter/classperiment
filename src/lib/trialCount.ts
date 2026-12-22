import { countMainTrials } from "./tasks/taskPractice"

// Number of scored trials in a finished run: the "Trials" figure of the
// result page and the base of the per-trial quality rates it sends
// (quality.completedTrials, suspectRate, focusLostRate). Practice trials are
// not scored (countMainTrials: isPractice === true is left out, untagged
// legacy trials count), and a task may close its results with records that
// are not trials; Letter Search adds one of kind "end" with the final answers
// and the run's settings, the font-size task (v0.16.1) one of kind "recall"
// with its free recall next to its end record. For a task without practice,
// recall or end records the count equals results.length.
// Import-free apart from the import-free taskPractice.ts, so the unit tests
// can load it.
export function countCompletedTrials(records: readonly unknown[]): number {
    return countMainTrials(records.filter((record) => !isClosingRecord(record)) as ReadonlyArray<{ isPractice?: unknown }>)
}

// the records that close a run rather than count as a trial
const CLOSING_KINDS: ReadonlySet<unknown> = new Set(["end", "recall"])

function isClosingRecord(record: unknown): boolean {
    return typeof record === "object" && record !== null && CLOSING_KINDS.has((record as { kind?: unknown }).kind)
}
