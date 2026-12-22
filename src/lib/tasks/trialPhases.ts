// Timed display phases of one trial (v0.16.0): fixation, prime, blank,
// target and the like, each shown for a planned time and switched at the
// screen's frames (useTrialPhases.ts runs them). This module holds the pure
// part: when a phase is due to end, the measured durations from the onsets
// stamped at the frames that painted each phase, and the tolerance rule
// (a measured phase that misses its plan by more than the tolerance marks
// the trial technically invalid). Shared by affective priming and, later,
// the AMP and the Sperling partial report. No imports: the unit tests load
// it directly.

export interface PhaseSpec<Id extends string> {
    id: Id
    // the planned duration; null for the last phase, which stays until the
    // caller ends the run (a response or the time limit)
    durationMs: number | null
}

// assumed frame length until two frames have been seen (60 Hz)
export const DEFAULT_FRAME_MS = 1000 / 60

// the interval between two frames, bounded: a stalled frame (a busy main
// thread) must not make a phase end far too early, a burst not too late
export function frameIntervalMs(previousMs: number, nowMs: number): number {
    return Math.min(50, Math.max(4, nowMs - previousMs))
}

// The switch is decided one frame ahead: the state change paints with the
// next frame, so a phase ends when the time it has been shown plus one
// frame reaches its plan.
export function isPhaseDue(onsetMs: number, nowMs: number, frameMs: number, durationMs: number): boolean {
    return nowMs - onsetMs + frameMs >= durationMs
}

// the measured duration of every phase that has a successor with an onset:
// the next phase's onset minus its own (whole milliseconds)
export function measurePhaseDurations<Id extends string>(phases: readonly PhaseSpec<Id>[], onsets: Partial<Record<Id, number>>): Partial<Record<Id, number>> {
    const measured: Partial<Record<Id, number>> = {}
    for (let index = 0; index + 1 < phases.length; index++) {
        const start = onsets[phases[index].id]
        const end = onsets[phases[index + 1].id]
        if (typeof start === "number" && typeof end === "number" && Number.isFinite(start) && Number.isFinite(end)) {
            measured[phases[index].id] = Math.round(end - start)
        }
    }
    return measured
}

export interface PhaseTimingCheck<Id extends string> {
    measured: Partial<Record<Id, number>>
    // measured minus planned, for the checked phases that were measured
    deviations: Partial<Record<Id, number>>
    // a checked phase that ended (its successor began) and missed its plan
    // by more than the tolerance
    outOfTolerance: Id[]
    withinTolerance: boolean
}

// The tolerance rule for the given phases (affective priming: prime and
// blank, more than 50 ms off the plan). A phase that never ended (the trial
// stopped before its successor) is not judged here.
export function checkPhaseTiming<Id extends string>(
    phases: readonly PhaseSpec<Id>[],
    onsets: Partial<Record<Id, number>>,
    checked: readonly Id[],
    toleranceMs: number
): PhaseTimingCheck<Id> {
    const measured = measurePhaseDurations(phases, onsets)
    const deviations: Partial<Record<Id, number>> = {}
    const outOfTolerance: Id[] = []
    for (const id of checked) {
        const spec = phases.find((phase) => phase.id === id)
        const value = measured[id]
        if (!spec || spec.durationMs === null || typeof value !== "number") continue
        const deviation = value - spec.durationMs
        deviations[id] = deviation
        if (Math.abs(deviation) > toleranceMs) outOfTolerance.push(id)
    }
    return { measured, deviations, outOfTolerance, withinTolerance: outOfTolerance.length === 0 }
}

// one measured duration against its plan (the summary and the tests)
export function isWithinTolerance(measuredMs: number | null | undefined, plannedMs: number, toleranceMs: number): boolean {
    return typeof measuredMs === "number" && Number.isFinite(measuredMs) && Math.abs(measuredMs - plannedMs) <= toleranceMs
}
