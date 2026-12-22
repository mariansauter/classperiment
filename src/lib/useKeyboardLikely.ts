"use client"

import { useEffect, useState } from "react"

// Whether the device likely has a keyboard (v0.16.7), for key hints next to
// on-screen buttons (DRM's F / J, the Gabor answer keys): the PRIMARY
// pointer is fine (a mouse or a touchpad; also a touchscreen laptop, whose
// any-pointer is coarse) or a key was pressed. Phones and tablets without a
// keyboard: false. useTouchDevice stays the platform's rule for the shared
// pad and the touch hints. SSR and the first client render report true (the
// keys show, as before the mount effect of useTouchDevice).
export function keyboardLikelyFrom(input: { finePrimaryPointer: boolean; keyPressed: boolean }): boolean {
    return input.finePrimaryPointer || input.keyPressed
}

export function useKeyboardLikely(): boolean {
    const [keyboardLikely, setKeyboardLikely] = useState(true)

    useEffect(() => {
        const fineQuery = window.matchMedia("(pointer: fine)")
        let keyPressed = false
        const sync = () => setKeyboardLikely(keyboardLikelyFrom({ finePrimaryPointer: fineQuery.matches, keyPressed }))
        const onKeyDown = () => {
            if (keyPressed) return
            keyPressed = true
            sync()
        }

        sync()
        fineQuery.addEventListener("change", sync)
        window.addEventListener("keydown", onKeyDown, true)
        return () => {
            fineQuery.removeEventListener("change", sync)
            window.removeEventListener("keydown", onKeyDown, true)
        }
    }, [])

    return keyboardLikely
}
