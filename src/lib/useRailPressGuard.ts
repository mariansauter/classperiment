"use client"
// Parallel touches on the two side buttons (v0.16.3, opt-in per task:
// TaskDefinition.railPressGuard). A press that begins while another finger
// is still down on a rail is not dispatched to the runner: the runner only
// sees synthetic keydowns and could not tell two fingers apart. The first
// finger answers as usual. Releases are watched on the window (a finger that
// slides off the button still ends its press); a hidden page or a window
// without focus forgets every press, because releases can be lost then.

import { useCallback, useEffect, useRef } from "react"

export function useRailPressGuard(enabled: boolean): (pointerId: number) => boolean {
    const activeRef = useRef(new Set<number>())

    useEffect(() => {
        if (!enabled) return
        const active = activeRef.current
        const release = (event: PointerEvent) => {
            active.delete(event.pointerId)
        }
        const forget = () => active.clear()
        const onVisibility = () => {
            if (document.hidden) forget()
        }
        window.addEventListener("pointerup", release, true)
        window.addEventListener("pointercancel", release, true)
        window.addEventListener("blur", forget)
        document.addEventListener("visibilitychange", onVisibility)
        return () => {
            window.removeEventListener("pointerup", release, true)
            window.removeEventListener("pointercancel", release, true)
            window.removeEventListener("blur", forget)
            document.removeEventListener("visibilitychange", onVisibility)
            forget()
        }
    }, [enabled])

    // true: the press may answer; false: another finger is still down
    return useCallback((pointerId: number) => {
        if (!enabled) return true
        const active = activeRef.current
        const free = active.size === 0 || (active.size === 1 && active.has(pointerId))
        active.add(pointerId)
        return free
    }, [enabled])
}
