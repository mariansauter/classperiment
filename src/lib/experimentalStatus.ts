// The count behind the status "in Erprobung" (experimental): which sessions
// count as successful, and how many of them a task needs before the operator
// is told that the status can be lifted. Owner decisions of 2026-11-25: a
// session counts with at least 10 finished students and at least 70 % of the
// starters finishing; the threshold is 5 such sessions on 5 different days;
// the status itself is still lifted by hand (taskMetadata.ts), the nightly
// digest only names the tasks that reached the threshold.

// Whether the class result of a session went in the direction the task
// expects (tasks/expectedDirection.ts). Three outcomes, so the noise of a
// small class never reads as a failure: "expected" = the class value lies on
// the expected side; "opposite" = its whole 95 % interval lies on the other
// side; "unclear" = everything in between.
export type DirectionOutcome = "expected" | "unclear" | "opposite"

export const DIRECTION_OUTCOMES: readonly DirectionOutcome[] = ["expected", "unclear", "opposite"]

export function isDirectionOutcome(value: unknown): value is DirectionOutcome {
    return typeof value === "string" && (DIRECTION_OUTCOMES as readonly string[]).includes(value)
}

export const EXPERIMENTAL_THRESHOLDS = {
    // finished students of a session that counts
    minFinished: 10,
    // of the students who started, the share that finished
    minCompletion: 0.7,
    // different civil days with a session that counts
    minDays: 5
} as const

export function isSuccessfulSession(counts: { startedCount: number; finishedCount: number }): boolean {
    return counts.finishedCount >= EXPERIMENTAL_THRESHOLDS.minFinished
        && counts.finishedCount >= EXPERIMENTAL_THRESHOLDS.minCompletion * Math.max(counts.startedCount, 1)
}
