// The geometry and visibility guard of a run (v0.16.1): tasks whose stimuli
// must stay geometrically stable (the font-size task; later the colour
// report, Gabor patches and the Sperling partial report) end the evaluable
// part of a run when the page is hidden or the view changes. This module
// holds the pure part: what is recorded when the guarded phase begins and
// which change counts. A hidden tab, a change of the window width
// (resizing, rotating a phone), of the device pixel ratio (browser zoom, a
// move to another screen) or of the pinch zoom ends the phase. A change of
// the height alone does not: a phone's keyboard and its browser bars change
// only the height. useStageGuard.ts wires it to the browser's events. No
// imports: the unit tests load it directly.
//
// v0.16.2 (the colour report): a guard may also watch the stimulus area
// itself and the screen orientation. Then a change of the area's width,
// height or horizontal position on the page, or of the orientation, counts
// as well; its vertical position does not (a phone's browser bars move a
// page up and down without changing what the stimuli look like).

export type StageInterruption = "hidden" | "width" | "zoom" | "pinch"
// the further causes of a guard that watches the stimulus area and the orientation
export type StageGeometryInterruption = StageInterruption | "orientation" | "stage"

// the stimulus area: its size and its horizontal position on the page
export interface StageRect {
    left: number
    width: number
    height: number
}

export interface StageSnapshot {
    // the window in CSS pixels
    width: number
    height: number
    devicePixelRatio: number
    // the pinch zoom of the visual viewport (1 = none)
    scale: number
    // v0.16.2, only for a guard that watches them: the stimulus area and
    // the screen orientation ("portrait-primary", ...)
    stage?: StageRect
    orientation?: string
}

// float slack: a pixel ratio of 1.25 can read 1.2500000001; a rectangle
// measured at sub-pixel positions can differ in the last digits
export const STAGE_TOLERANCE = { width: 0.5, devicePixelRatio: 0.01, scale: 0.01, rect: 0.5 } as const

function rectChanged(start: StageRect, now: StageRect): boolean {
    return Math.abs(now.width - start.width) > STAGE_TOLERANCE.rect
        || Math.abs(now.height - start.height) > STAGE_TOLERANCE.rect
        || Math.abs(now.left - start.left) > STAGE_TOLERANCE.rect
}

// the change between two views that ends a guarded phase, or null; the
// order names the cause when several change at once (browser zoom also
// changes the width in CSS pixels). The stimulus area and the orientation
// count only when both views carry them.
export function compareStage(start: StageSnapshot, now: StageSnapshot): Exclude<StageGeometryInterruption, "hidden"> | null {
    if (Math.abs(now.devicePixelRatio - start.devicePixelRatio) > STAGE_TOLERANCE.devicePixelRatio) return "zoom"
    if (Math.abs(now.scale - start.scale) > STAGE_TOLERANCE.scale) return "pinch"
    if (start.orientation !== undefined && now.orientation !== undefined && start.orientation !== now.orientation) return "orientation"
    if (Math.abs(now.width - start.width) > STAGE_TOLERANCE.width) return "width"
    if (start.stage && now.stage && rectChanged(start.stage, now.stage)) return "stage"
    return null
}

// "1366x768" for the summary
export function describeViewport(snapshot: Pick<StageSnapshot, "width" | "height">): string {
    return `${Math.round(snapshot.width)}x${Math.round(snapshot.height)}`
}

function finiteOr(value: unknown, fallback: number): number {
    return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : fallback
}

// the view of a window (or any object shaped like one); extras: the
// stimulus area's rectangle (left in page coordinates) and the orientation,
// for a guard that watches them
export function captureStage(view: {
    innerWidth: number
    innerHeight: number
    devicePixelRatio?: number
    visualViewport?: { scale?: number } | null
}, extras?: { stage?: StageRect | null; orientation?: string | null }): StageSnapshot {
    const snapshot: StageSnapshot = {
        width: finiteOr(view.innerWidth, 0),
        height: finiteOr(view.innerHeight, 0),
        devicePixelRatio: finiteOr(view.devicePixelRatio, 1),
        scale: finiteOr(view.visualViewport?.scale, 1)
    }
    const rect = extras?.stage
    if (rect && [rect.left, rect.width, rect.height].every((value) => typeof value === "number" && Number.isFinite(value))) {
        snapshot.stage = { left: rect.left, width: rect.width, height: rect.height }
    }
    if (typeof extras?.orientation === "string" && extras.orientation.length > 0) snapshot.orientation = extras.orientation
    return snapshot
}
