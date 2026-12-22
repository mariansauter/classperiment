"use client"
// Runs the timed phases of one trial (trialPhases.ts) for a runner: start()
// shows the first phase, every later phase follows when its predecessor is
// due, checked once per frame one frame ahead; the last phase (durationMs
// null) stays until stop(). Each onset is stamped when the phase reaches the
// DOM and again with the timestamp of the frame that paints it, so the
// measured durations are differences of frame times. Nothing advances while
// the page is hidden (no frames); the runner's visibility handler ends the
// trial then.

import { useCallback, useLayoutEffect, useRef, useState } from "react"

import { DEFAULT_FRAME_MS, frameIntervalMs, isPhaseDue, type PhaseSpec } from "./trialPhases"

export interface TrialPhases<Id extends string> {
    // the phase on screen, null between trials
    phase: Id | null
    // a number per start(): effects can tell two runs apart
    run: number | null
    start: () => void
    stop: () => void
    // the onsets of the current run so far (performance.now() time base)
    onsets: () => Partial<Record<Id, number>>
}

export function useTrialPhases<Id extends string>(phases: readonly PhaseSpec<Id>[]): TrialPhases<Id> {
    const [current, setCurrent] = useState<{ run: number; index: number } | null>(null)
    const phasesRef = useRef(phases)
    const runRef = useRef(0)
    // the run whose frames may still switch phases; null after stop()
    const activeRef = useRef<number | null>(null)
    const onsetsRef = useRef<Partial<Record<Id, number>>>({})

    const start = useCallback(() => {
        runRef.current += 1
        activeRef.current = runRef.current
        onsetsRef.current = {}
        setCurrent({ run: runRef.current, index: 0 })
    }, [])

    const stop = useCallback(() => {
        activeRef.current = null
        setCurrent(null)
    }, [])

    const onsets = useCallback(() => onsetsRef.current, [])

    useLayoutEffect(() => {
        if (!current) return
        const { run, index } = current
        const spec = phasesRef.current[index]
        if (!spec) return
        // in the DOM now; re-stamped by the frame that paints it
        onsetsRef.current = { ...onsetsRef.current, [spec.id]: performance.now() }
        let previous: number | null = null
        let painted = false
        let frame = requestAnimationFrame(function tick(timestamp) {
            if (activeRef.current !== run) return
            if (!painted) {
                painted = true
                onsetsRef.current = { ...onsetsRef.current, [spec.id]: timestamp }
            }
            const frameMs = previous === null ? DEFAULT_FRAME_MS : frameIntervalMs(previous, timestamp)
            previous = timestamp
            if (spec.durationMs === null) return
            const onset = onsetsRef.current[spec.id] ?? timestamp
            if (isPhaseDue(onset, performance.now(), frameMs, spec.durationMs)) {
                setCurrent(index + 1 < phasesRef.current.length ? { run, index: index + 1 } : null)
                return
            }
            frame = requestAnimationFrame(tick)
        })
        return () => cancelAnimationFrame(frame)
    }, [current])

    return {
        phase: current ? phasesRef.current[current.index]?.id ?? null : null,
        run: current?.run ?? null,
        start,
        stop,
        onsets
    }
}
