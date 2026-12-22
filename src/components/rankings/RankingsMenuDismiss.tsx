"use client"

import { useEffect } from "react"

import { closeRankingsMenu } from "@/lib/rankingsView"

// v0.29 (rankings redesign, task switcher): the menu "Andere Aufgabe wählen"
// is a native <details>, so it opens and its links work without JavaScript.
// Its list lies over the card below it; with JavaScript this part closes it
// the way a menu is expected to close: on Escape (focus goes back to its
// summary) and on a click or tap outside it.
export function RankingsMenuDismiss({ menuId }: { menuId: string }) {
    useEffect(() => {
        const details = document.getElementById(menuId)
        if (!(details instanceof HTMLDetailsElement)) return

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return
            // focus returns to the summary only when it was inside the menu
            const focusInside = document.activeElement instanceof Node && details.contains(document.activeElement)
            if (closeRankingsMenu(details, focusInside)) event.preventDefault()
        }
        const onPointerDown = (event: PointerEvent) => {
            if (event.target instanceof Node && !details.contains(event.target)) closeRankingsMenu(details, false)
        }

        document.addEventListener("keydown", onKeyDown)
        document.addEventListener("pointerdown", onPointerDown)
        return () => {
            document.removeEventListener("keydown", onKeyDown)
            document.removeEventListener("pointerdown", onPointerDown)
        }
    }, [menuId])

    return null
}
