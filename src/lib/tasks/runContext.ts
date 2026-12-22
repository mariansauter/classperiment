// Where a runner runs (v0.16.1): a classroom session on the task page, with
// the session's code and run, or a solo run on /try. Optional for the
// runners; a task that flags repeated runs (repeatMarker.ts) needs it.
export interface TaskRunContext {
    kind: "session" | "try"
    sessionCode?: string
    // the session's current run (a reset starts a new one)
    runId?: string
    // the instructor's rehearsal lane
    testLane?: boolean
}
