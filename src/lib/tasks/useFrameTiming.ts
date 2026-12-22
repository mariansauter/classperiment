"use client"
// The browser side of frame-locked presentations (frameTiming.ts).
//
// measureFrameRate() collects the timestamps of 60 animation-frame
// intervals and resolves with their median (null when implausible, e.g. a
// page hidden meanwhile).
//
// runFrameSequence() runs the steps of one trial at the screen's frames:
// every step is entered inside an animation-frame callback (its enter()
// makes the DOM change imperatively, so it paints with that frame), and its
// onset is the frame's timestamp. A step with `frames` stays for exactly
// that many frames; a step with `durationMs` switches at the frame boundary
// nearest to its plan; a step with neither stays until stop() (no more
// frames are requested then). Every frame interval is logged under the step
// that was on screen. Nothing advances while the page is hidden (no
// frames); the runner's visibility handler ends the trial then.

import { useCallback, useEffect, useRef } from "react"

import { FRAME_SAMPLE_INTERVALS, frameIntervals, isFrameDue, medianFrameMs } from "./frameTiming"

export interface FrameMeasurement {
    frameMs: number | null
    intervals: number[]
}

export interface FrameMeasurementHandle {
    promise: Promise<FrameMeasurement>
    cancel: () => void
}

export function measureFrameRate(count: number = FRAME_SAMPLE_INTERVALS): FrameMeasurementHandle {
    let frame = 0
    let cancelled = false
    const timestamps: number[] = []
    let settle: (value: FrameMeasurement) => void = () => undefined
    const promise = new Promise<FrameMeasurement>((resolve) => {
        settle = resolve
    })
    const tick = (timestamp: number) => {
        if (cancelled) return
        timestamps.push(timestamp)
        if (timestamps.length > count) {
            const intervals = frameIntervals(timestamps)
            settle({ frameMs: medianFrameMs(intervals), intervals })
            return
        }
        frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return {
        promise,
        cancel: () => {
            cancelled = true
            cancelAnimationFrame(frame)
        }
    }
}

export interface FrameSequenceStep<Id extends string> {
    id: Id
    // shown for exactly this many frames (the frame-locked stimulus)
    frames?: number
    // shown until the frame boundary nearest to this time
    durationMs?: number
    // the imperative DOM change of the step, made inside the frame callback
    enter: (timestamp: number) => void
}

export interface FrameSequenceLog<Id extends string> {
    // the frame timestamp at which each step was entered
    onsets: Partial<Record<Id, number>>
    // the frame intervals while each step was on screen
    intervals: Partial<Record<Id, number[]>>
}

export interface FrameSequenceHandle<Id extends string> {
    stop: () => void
    log: () => FrameSequenceLog<Id>
}

export function runFrameSequence<Id extends string>(
    steps: readonly FrameSequenceStep<Id>[],
    frameMs: number,
    onStep?: (id: Id, timestamp: number) => void
): FrameSequenceHandle<Id> {
    const log: FrameSequenceLog<Id> = { onsets: {}, intervals: {} }
    let stopped = false
    let frame = 0
    let index = -1
    let onset = 0
    let framesShown = 0
    let previous: number | null = null

    const enter = (at: number, timestamp: number) => {
        index = at
        onset = timestamp
        framesShown = 0
        const step = steps[at]
        log.onsets[step.id] = timestamp
        log.intervals[step.id] = []
        step.enter(timestamp)
        onStep?.(step.id, timestamp)
    }

    const tick = (timestamp: number) => {
        if (stopped) return
        if (index < 0) {
            enter(0, timestamp)
        } else {
            const step = steps[index]
            if (previous !== null) log.intervals[step.id]?.push(timestamp - previous)
            framesShown += 1
            const due = typeof step.frames === "number"
                ? framesShown >= step.frames
                : typeof step.durationMs === "number" && isFrameDue(onset, timestamp, frameMs, step.durationMs)
            if (due && index + 1 < steps.length) enter(index + 1, timestamp)
        }
        previous = timestamp
        if (stopped) return
        const current = steps[index]
        // the last, open-ended step needs no more frames
        if (typeof current.frames !== "number" && typeof current.durationMs !== "number") return
        frame = requestAnimationFrame(tick)
    }

    if (steps.length > 0) frame = requestAnimationFrame(tick)
    return {
        stop: () => {
            stopped = true
            cancelAnimationFrame(frame)
        },
        log: () => log
    }
}

// The sequence and the measurement of a runner, stopped when it unmounts.
export function useFrameTiming() {
    const sequenceRef = useRef<{ stop: () => void } | null>(null)
    const measureRef = useRef<FrameMeasurementHandle | null>(null)

    const stopSequence = useCallback(() => {
        sequenceRef.current?.stop()
        sequenceRef.current = null
    }, [])

    const startSequence = useCallback(<Id extends string>(steps: readonly FrameSequenceStep<Id>[], frameMs: number, onStep?: (id: Id, timestamp: number) => void): FrameSequenceHandle<Id> => {
        sequenceRef.current?.stop()
        const handle = runFrameSequence(steps, frameMs, onStep)
        sequenceRef.current = handle
        return handle
    }, [])

    const cancelMeasure = useCallback(() => {
        measureRef.current?.cancel()
        measureRef.current = null
    }, [])

    const measure = useCallback((count?: number): Promise<FrameMeasurement> => {
        measureRef.current?.cancel()
        const handle = measureFrameRate(count)
        measureRef.current = handle
        return handle.promise
    }, [])

    useEffect(() => () => {
        sequenceRef.current?.stop()
        measureRef.current?.cancel()
    }, [])

    return { startSequence, stopSequence, measure, cancelMeasure }
}
