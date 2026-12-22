// The rotate overlay from the runner's point of view (v0.16.3), a channel
// like taskRails.ts and taskProgress.ts. A touch phone turned to portrait
// during a landscape task shows the rotate overlay; normally the task page
// and /try unmount the runner there and mount a fresh one after turning
// back. A task with keepMountedWhenRotated (taskMetadata.ts; the IAT, whose
// 190-word run must not restart) stays mounted under the overlay, hidden
// and inert, and the page reports every change of that covered state. A
// runner that listens treats "covered" like a hidden page: the word on
// screen becomes technically invalid and the run pauses.
//
// v0.25.0: the speeded runners pause instead of restarting (useCoverPause.ts
// on top of this file). The channel therefore also keeps the covered state
// as a value that a runner can read at any moment, not only as an event.
// Import-free on purpose: the unit tests use the channel and the rule below
// directly.
export const TASK_COVERED_EVENT = "cogclass:task-covered"

export interface TaskCoveredDetail {
    covered: boolean
}

export function isTaskCoveredDetail(value: unknown): value is TaskCoveredDetail {
    return Boolean(value) && typeof value === "object" && typeof (value as { covered?: unknown }).covered === "boolean"
}

export interface TaskCoverChannel {
    report: (covered: boolean) => void
    isCovered: () => boolean
    subscribe: (listener: () => void) => () => void
}

// The state behind the channel. `announce` runs on every report (the window
// event the IAT listens to); subscribers hear only real changes, which is
// what useSyncExternalStore expects.
export function createTaskCoverChannel(announce: (covered: boolean) => void = () => {}): TaskCoverChannel {
    let covered = false
    const listeners = new Set<() => void>()

    return {
        report: (next) => {
            const changed = next !== covered
            covered = next
            announce(next)
            if (!changed) return
            for (const listener of [...listeners]) listener()
        },
        isCovered: () => covered,
        subscribe: (listener) => {
            listeners.add(listener)
            return () => {
                listeners.delete(listener)
            }
        }
    }
}

// One channel per page (browser only)
const browserChannel = createTaskCoverChannel((covered) => {
    window.dispatchEvent(new CustomEvent<TaskCoveredDetail>(TASK_COVERED_EVENT, { detail: { covered } }))
})

// host side (task-page.tsx, try-task-page.tsx)
export function reportTaskCovered(covered: boolean) {
    if (typeof window === "undefined") return
    browserChannel.report(covered)
}

// runner side (useCoverPause.ts); false outside the browser
export function isTaskCovered(): boolean {
    return typeof window === "undefined" ? false : browserChannel.isCovered()
}

export function subscribeTaskCovered(listener: () => void): () => void {
    if (typeof window === "undefined") return () => {}
    return browserChannel.subscribe(listener)
}

// --- The pause rule for runners (useCoverPause.ts) ---
//
// While covered, a runner stops every timer and takes no response. What it
// does when the cover comes and when it goes depends on the phase it is in:
//
// "restart": the phase belongs to the trial at hand or leads up to it (its
//   get-ready, fixation, stimulus and response window, the plain pause
//   before it). The runner goes back to its lead-in, and the trial at hand
//   starts again from its beginning with the same stimulus; a trial that was
//   on screen is dropped without a record.
// "hold": every other phase (instructions, a feedback after a recorded
//   trial, the practice-complete screen, a break, the end). Nothing is lost:
//   a screen that waits for a button simply waits, and a timed phase starts
//   again from its beginning once the cover is gone.
export type CoverPauseAction = "restart" | "hold"

export function coverPauseAction<Phase extends string>(phase: Phase, restartPhases: readonly Phase[]): CoverPauseAction {
    return restartPhases.includes(phase) ? "restart" : "hold"
}

// Whether a change of the covered state calls for the runner's restart: on
// every real change (cover and uncover), in a restart phase only. Restarting
// on cover drops the trial on screen at once; restarting again on uncover
// catches a phase timer that fired between the cover and the moment the
// runner stopped its timers.
export function shouldRestartOnCoverChange<Phase extends string>(
    previousCovered: boolean,
    covered: boolean,
    phase: Phase,
    restartPhases: readonly Phase[]
): boolean {
    return previousCovered !== covered && coverPauseAction(phase, restartPhases) === "restart"
}
