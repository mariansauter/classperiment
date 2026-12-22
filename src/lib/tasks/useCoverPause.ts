"use client"
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react"

import { isTaskCovered, shouldRestartOnCoverChange, subscribeTaskCovered } from "./taskCover"

// Pause instead of restart when a phone is turned to portrait mid-run
// (v0.25.0). The runner's task sets keepMountedWhenRotated (taskMetadata.ts),
// so the page keeps it mounted, hidden and inert, under the rotate overlay
// and reports the covered state (taskCover.ts). This hook is the runner's
// side; the rule it applies is coverPauseAction in taskCover.ts. Exemplars:
// flanker.tsx and simon.tsx.
//
//   const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))
//
// - `restart` sends the runner back to its lead-in for the trial at hand
//   (the index still points at the first trial without a record). It is
//   called when the cover comes and again when it goes, in a restart phase
//   only, and must be safe to call twice.
// - every timer effect returns early while `paused` and lists `paused` in
//   its dependencies, so the timer stops on cover and starts again in full
//   on uncover;
// - every callback that records a trial (response handler, time-out timer)
//   returns first thing when `isPaused()`, which is true from the moment of
//   the report, before React has rendered the cover.
//
// On a desktop or a tablet in landscape the page never reports a cover:
// `paused` stays false and the run is the same as without the hook.
export interface CoverPause {
    paused: boolean
    isPaused: () => boolean
}

export function useCoverPause<Phase extends string>(phase: Phase, restartPhases: readonly Phase[], restart: () => void): CoverPause {
    const paused = useSyncExternalStore(subscribeTaskCovered, isTaskCovered, () => false)

    // the latest phase and restart for the effect below, without making
    // them its dependencies (it must run on a change of `paused` only)
    const latestRef = useRef({ phase, restartPhases, restart })
    useLayoutEffect(() => {
        latestRef.current = { phase, restartPhases, restart }
    })

    // the covered state the runner last acted on; a runner that mounts
    // under the cover starts paused and does nothing until it is uncovered
    const actedOnRef = useRef(paused)
    useEffect(() => {
        const previous = actedOnRef.current
        actedOnRef.current = paused
        const latest = latestRef.current
        if (shouldRestartOnCoverChange(previous, paused, latest.phase, latest.restartPhases)) latest.restart()
    }, [paused])

    return { paused, isPaused: isTaskCovered }
}
