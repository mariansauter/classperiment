"use client"

// Keyboard focus clear of the sticky header (v0.26, A11Y-5, WCAG 2.2 2.4.11;
// the rule: src/lib/focusClearOfHeader.ts). Only a focus moved by the Tab key
// counts (Shift+Tab up a long page); a click, a script's focus and a running
// task (body[data-task-focus]: the runners keep their own scrolling) are left
// alone. A control in the header or in anything else fixed or sticky (the
// skip link, a dialog) never moves the page.
import { useEffect } from "react"

import { focusUnderHeaderDelta } from "@/lib/focusClearOfHeader"
import { isTaskFocusActive } from "@/lib/taskFocus"

// a focus that follows a Tab press within this time counts as moved by it
const TAB_WINDOW_MS = 500

function isPinned(element: Element): boolean {
    for (let node: Element | null = element; node && node !== document.body; node = node.parentElement) {
        const position = getComputedStyle(node).position
        if (position === "fixed" || position === "sticky") return true
    }
    return false
}

export function FocusClearOfHeader() {
    useEffect(() => {
        let tabAt = Number.NEGATIVE_INFINITY
        let frame = 0
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Tab") tabAt = performance.now()
        }
        const onFocusIn = (event: FocusEvent) => {
            const target = event.target
            if (!(target instanceof Element) || performance.now() - tabAt > TAB_WINDOW_MS || isTaskFocusActive()) return
            cancelAnimationFrame(frame)
            // after the browser's own scroll into view
            frame = requestAnimationFrame(() => {
                const header = document.querySelector(".app-header")
                if (!header || !target.isConnected || isPinned(target)) return
                const delta = focusUnderHeaderDelta(target.getBoundingClientRect(), header.getBoundingClientRect().bottom)
                if (delta !== 0) window.scrollBy(0, delta)
            })
        }
        document.addEventListener("keydown", onKeyDown, true)
        document.addEventListener("focusin", onFocusIn)
        return () => {
            cancelAnimationFrame(frame)
            document.removeEventListener("keydown", onKeyDown, true)
            document.removeEventListener("focusin", onFocusIn)
        }
    }, [])

    return null
}
