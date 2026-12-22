"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

// Screens gate their content behind client-side mount/config checks, so the h1
// often appears a few frames after the route transition — hence the observer.
const HEADING_WAIT_MS = 3000

// The task screen deliberately gets no managed focus target: nothing may run
// near the trial loop (timing is sacred), and the runner listens on window.
const TASK_ROUTE_PATTERN = /^\/[A-Za-z-]+\/task(?:\/|$)/

export default function Template({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const containerRef = useRef<HTMLDivElement>(null)
    const isFirstRenderRef = useRef(true)

    // Focus management for SPA navigations (WCAG 2.4.3): the App Router keeps
    // focus on <body> after a route swap, so screen-reader users get no cue
    // that the screen changed. Move focus to the new screen's h1. The initial
    // page load is skipped so the skip link stays the first tab stop.
    // A screen can mark an element above its h1 with data-route-focus (the
    // Create page's what's-new note): the first of the two in document order
    // takes the focus, so content above the heading is not skipped.
    useEffect(() => {
        if (isFirstRenderRef.current) {
            isFirstRenderRef.current = false
            return
        }
        if (!pathname || TASK_ROUTE_PATTERN.test(pathname)) return

        const container = containerRef.current
        if (!container) return

        const tryFocusHeading = () => {
            const heading = container.querySelector<HTMLElement>("[data-route-focus], h1")
            if (!heading) return false
            // A dialog or autofocused field already claimed focus — do not steal
            // it. <body> and the skip-link target <main> are neutral: browsers'
            // focus fixup lands there when the old screen's focused node unmounts.
            const activeElement = document.activeElement
            const isNeutralFocus = activeElement === document.body ||
                activeElement === document.getElementById("main-content")
            if (!isNeutralFocus) return true
            heading.setAttribute("tabindex", "-1")
            // No outline classes needed: browsers draw the default focus ring
            // via :focus-visible only, so mouse users see no visual change.
            heading.focus()
            return true
        }

        if (tryFocusHeading()) return

        const observer = new MutationObserver(() => {
            if (tryFocusHeading()) observer.disconnect()
        })
        observer.observe(container, { childList: true, subtree: true })
        const timeoutHandle = window.setTimeout(() => observer.disconnect(), HEADING_WAIT_MS)

        return () => {
            observer.disconnect()
            window.clearTimeout(timeoutHandle)
        }
    }, [pathname])

    return (
        <div ref={containerRef} key={pathname} className="page-transition min-h-full flex flex-col flex-1">
            {children}
        </div>
    )
}
