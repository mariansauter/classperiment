"use client"

import { useEffect, useState } from "react"

// Replicates the pointer-coarse detection used by the task host screens
// (task-page.tsx): a device counts as touch when its primary or any pointer
// is coarse. SSR and the first client render report false so hydration stays
// consistent; the real value lands in the mount effect.
export function useTouchDevice(): boolean {
    const [isTouchDevice, setIsTouchDevice] = useState(false)

    useEffect(() => {
        const coarseQuery = window.matchMedia("(pointer: coarse)")
        const anyCoarseQuery = window.matchMedia("(any-pointer: coarse)")
        const syncTouchState = () => setIsTouchDevice(coarseQuery.matches || anyCoarseQuery.matches)

        syncTouchState()
        coarseQuery.addEventListener("change", syncTouchState)
        anyCoarseQuery.addEventListener("change", syncTouchState)
        return () => {
            coarseQuery.removeEventListener("change", syncTouchState)
            anyCoarseQuery.removeEventListener("change", syncTouchState)
        }
    }, [])

    return isTouchDevice
}
