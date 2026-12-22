// Frame-locked brief presentations (v0.16.2): a stimulus shown for a whole
// number of the screen's frames instead of a number of milliseconds. Before
// a block the runner measures the median of 60 frame intervals
// (requestAnimationFrame) and sets the planned duration to the nearest
// whole number of frames (200 ms: 12 frames at 60 Hz, 24 at 120 Hz, 10 at
// 50 Hz). useFrameTiming.ts shows and hides the stimulus imperatively
// inside animation-frame callbacks, logs every frame interval while it is
// on screen and stamps the flip that hides it (a retention interval starts
// there). This module holds the pure part: the median, the frame count, the
// plan and the technical judgement of a presentation (an interval longer
// than 1.5 times the median, or a total duration more than one median frame
// off its plan, makes the trial technically invalid). Shared by the colour
// report and, later, the Gabor patches and the Sperling partial report. No
// imports: the unit tests load it directly.

// frame intervals measured before a block
export const FRAME_SAMPLE_INTERVALS = 60
// an interval longer than this many median frames is a stalled frame
export const FRAME_STALL_FACTOR = 1.5
// plausible frame lengths (500 Hz to 10 Hz); a median outside is not used
export const FRAME_MS_RANGE = { min: 2, max: 100 } as const

// the intervals between consecutive frame timestamps
export function frameIntervals(timestamps: readonly number[]): number[] {
    const intervals: number[] = []
    for (let index = 1; index < timestamps.length; index++) {
        const interval = timestamps[index] - timestamps[index - 1]
        if (Number.isFinite(interval) && interval > 0) intervals.push(interval)
    }
    return intervals
}

// the median frame length of the measured intervals, or null when there
// are none or the median is implausible (a hidden page, a stalled tab)
export function medianFrameMs(intervals: readonly number[]): number | null {
    const finite = intervals.filter((value) => Number.isFinite(value) && value > 0).sort((a, b) => a - b)
    if (finite.length === 0) return null
    const middle = Math.floor(finite.length / 2)
    const median = finite.length % 2 === 0 ? (finite[middle - 1] + finite[middle]) / 2 : finite[middle]
    return median >= FRAME_MS_RANGE.min && median <= FRAME_MS_RANGE.max ? median : null
}

// the whole number of frames nearest to the planned duration, at least one
export function framesForDuration(durationMs: number, frameMs: number): number {
    if (!Number.isFinite(durationMs) || !Number.isFinite(frameMs) || frameMs <= 0) return 1
    return Math.max(1, Math.round(durationMs / frameMs))
}

// the duration a number of frames is planned to last
export function plannedFrameDurationMs(frames: number, frameMs: number): number {
    return frames * frameMs
}

// A timed (not frame-counted) step switches at the frame boundary nearest
// to its plan: a change made inside a frame callback paints with that
// frame, so the step has been visible for now - onset when it is replaced.
export function isFrameDue(onsetMs: number, nowMs: number, frameMs: number, durationMs: number): boolean {
    return nowMs - onsetMs + frameMs / 2 >= durationMs
}

export type FramedPresentationFault = "frameStall" | "durationDeviation"

export interface FramedPresentationCheck {
    frames: number
    frameMs: number
    plannedMs: number
    // the stimulus's measured time on screen: the timestamp of the hiding
    // frame minus that of the showing frame
    measuredMs: number | null
    deviationMs: number | null
    longestIntervalMs: number | null
    // the first rule the presentation breaks, null when it is valid
    fault: FramedPresentationFault | null
}

// The technical judgement of one frame-counted presentation: an interval
// longer than 1.5 median frames (a frame the browser dropped or stalled),
// or a measured duration more than one median frame off the plan. A
// presentation that never ended (no offset) is not judged here.
export function checkFramedPresentation(input: {
    frames: number
    frameMs: number
    onsetMs: number | null | undefined
    offsetMs: number | null | undefined
    intervals: readonly number[]
}): FramedPresentationCheck {
    const { frames, frameMs, onsetMs, offsetMs, intervals } = input
    const plannedMs = plannedFrameDurationMs(frames, frameMs)
    const measuredMs = typeof onsetMs === "number" && typeof offsetMs === "number" && Number.isFinite(onsetMs) && Number.isFinite(offsetMs)
        ? offsetMs - onsetMs
        : null
    const finite = intervals.filter((value) => Number.isFinite(value))
    const longestIntervalMs = finite.length > 0 ? Math.max(...finite) : null
    const deviationMs = measuredMs === null ? null : measuredMs - plannedMs
    let fault: FramedPresentationFault | null = null
    if (longestIntervalMs !== null && longestIntervalMs > FRAME_STALL_FACTOR * frameMs) fault = "frameStall"
    else if (deviationMs !== null && Math.abs(deviationMs) > frameMs) fault = "durationDeviation"
    return { frames, frameMs, plannedMs, measuredMs, deviationMs, longestIntervalMs, fault }
}
