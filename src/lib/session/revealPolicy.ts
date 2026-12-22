// v0.24.0 (LEC-1): what the dashboard checks before a reveal. In a task
// whose reveal closes the data collection (TaskDefinition.closesAtReveal),
// every summary that arrives after the session's first reveal stays out of
// the class result (serverStore.ingestSummary). The server stamps no reveal
// before Start; the dashboard does not offer Reveal in the waiting room and
// asks first when a closing reveal would leave runs out.

export type RevealSessionStatus = "created" | "running" | "ended" | "locked"

// Reveal is offered once the session was started (running, locked or ended)
export function canOfferReveal(status: RevealSessionStatus): boolean {
    return status !== "created"
}

// How many runs a reveal now would leave out of the class result: the
// students who started and have not finished yet. 0 means no confirmation is
// needed (the task does not close at the reveal, an earlier reveal already
// closed the collection, the class has finished, or the session has not
// been started).
export function runsLeftOutByReveal(input: {
    closesAtReveal: boolean
    alreadyClosed: boolean
    status: RevealSessionStatus
    startedCount: number
    finishedCount: number
}): number {
    if (!input.closesAtReveal || input.alreadyClosed || !canOfferReveal(input.status)) return 0
    return Math.max(0, input.startedCount - input.finishedCount)
}
