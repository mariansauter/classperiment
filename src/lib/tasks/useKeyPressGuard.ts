"use client"
// The held-key guard of a runner (keyPressGuard.ts): the runner asks
// tracker.keyDown(event) in its own keydown handler; this hook records the
// releases and forgets every key when the window loses the focus.

import { useEffect, useState } from "react"

import { createKeyPressTracker, type KeyPressTracker } from "./keyPressGuard"

export function useKeyPressGuard(): KeyPressTracker {
    const [tracker] = useState(createKeyPressTracker)

    useEffect(() => {
        const onKeyUp = (event: KeyboardEvent) => tracker.keyUp(event)
        const onBlur = (event: FocusEvent) => {
            if (event.target === window) tracker.reset()
        }
        window.addEventListener("keyup", onKeyUp, true)
        window.addEventListener("blur", onBlur)
        return () => {
            window.removeEventListener("keyup", onKeyUp, true)
            window.removeEventListener("blur", onBlur)
        }
    }, [tracker])

    return tracker
}
