"use client"
// The browser side of the stage guard (stageGuard.ts): arm() records the
// view and listens until disarm() or the first change that counts, which
// it reports once through onInterrupt. Listens to visibilitychange, the
// window's resize, the visual viewport's resize (pinch zoom) and a
// resolution media query (browser zoom, another screen). Practice phases
// stay unguarded: the runner arms the guard when its test begins.
// v0.16.2: arm({ element, orientation: true }) also watches the stimulus
// area (a ResizeObserver and its rectangle at every check) and the screen
// orientation; the colour report arms it for each trial from the memory
// array to the end of the answer.

import { useCallback, useEffect, useRef } from "react"

import { captureStage, compareStage, type StageGeometryInterruption, type StageInterruption, type StageRect, type StageSnapshot } from "./stageGuard"

export interface StageGuardOptions {
    // the stimulus area whose size and horizontal position must not change
    element?: Element | null
    // the screen orientation must not change
    orientation?: boolean
}

export interface StageGuard {
    // records the view and starts listening; returns the recorded view
    arm: (options?: StageGuardOptions) => StageSnapshot
    disarm: () => void
    // the view recorded by the last arm(), null before
    snapshot: () => StageSnapshot | null
}

// the stimulus area in page coordinates (the vertical position is not compared)
function stageRectOf(element: Element | null | undefined): StageRect | null {
    if (!element) return null
    const rect = element.getBoundingClientRect()
    return { left: rect.left + (window.scrollX || 0), width: rect.width, height: rect.height }
}

// the screen orientation ("portrait-primary", ...; else portrait or
// landscape from the media query); the colour report's layout watch uses it too
export function currentOrientation(): string | null {
    const type = typeof screen !== "undefined" ? screen.orientation?.type : undefined
    if (typeof type === "string" && type.length > 0) return type
    if (typeof window.matchMedia === "function") return window.matchMedia("(orientation: portrait)").matches ? "portrait" : "landscape"
    return null
}

// R: the causes the runner handles (a guard without the stimulus area and
// the orientation reports StageInterruption only)
export function useStageGuard<R extends StageGeometryInterruption = StageInterruption>(onInterrupt: (reason: R) => void): StageGuard {
    const onInterruptRef = useRef(onInterrupt)
    const cleanupRef = useRef<(() => void) | null>(null)
    const snapshotRef = useRef<StageSnapshot | null>(null)
    useEffect(() => {
        onInterruptRef.current = onInterrupt
    }, [onInterrupt])

    const disarm = useCallback(() => {
        cleanupRef.current?.()
        cleanupRef.current = null
    }, [])

    const arm = useCallback((options?: StageGuardOptions) => {
        cleanupRef.current?.()
        const element = options?.element ?? null
        const watchOrientation = options?.orientation === true
        const capture = () => captureStage(window, {
            stage: stageRectOf(element),
            orientation: watchOrientation ? currentOrientation() : null
        })
        const start = capture()
        snapshotRef.current = start
        let done = false
        const report = (reason: StageGeometryInterruption) => {
            if (done) return
            done = true
            cleanupRef.current?.()
            cleanupRef.current = null
            onInterruptRef.current(reason as R)
        }
        const check = () => {
            if (document.hidden) {
                report("hidden")
                return
            }
            const change = compareStage(start, capture())
            if (change) report(change)
        }
        const resolution = typeof window.matchMedia === "function" ? window.matchMedia(`(resolution: ${start.devicePixelRatio}dppx)`) : null
        const viewport = window.visualViewport ?? null
        const observer = element && typeof ResizeObserver !== "undefined" ? new ResizeObserver(check) : null
        const orientation = watchOrientation && typeof screen !== "undefined" ? screen.orientation ?? null : null
        document.addEventListener("visibilitychange", check)
        window.addEventListener("resize", check)
        viewport?.addEventListener("resize", check)
        resolution?.addEventListener("change", check)
        if (element) observer?.observe(element)
        if (watchOrientation) {
            orientation?.addEventListener("change", check)
            window.addEventListener("orientationchange", check)
        }
        cleanupRef.current = () => {
            document.removeEventListener("visibilitychange", check)
            window.removeEventListener("resize", check)
            viewport?.removeEventListener("resize", check)
            resolution?.removeEventListener("change", check)
            observer?.disconnect()
            if (watchOrientation) {
                orientation?.removeEventListener("change", check)
                window.removeEventListener("orientationchange", check)
            }
        }
        return start
    }, [])

    const snapshot = useCallback(() => snapshotRef.current, [])

    // nothing listens after the runner is gone
    useEffect(() => disarm, [disarm])

    return { arm, disarm, snapshot }
}
