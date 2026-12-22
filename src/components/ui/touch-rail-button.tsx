"use client"

import { useEffect, useRef, useState } from "react"

import { getRailLabelFontSize } from "@/lib/touchRailLabel"

// Side-rail response button for shared-pad tasks on touch devices; used by the
// live task host and the playground so both dispatch responses identically.

// how long a rail stays lit after a press
const PRESS_FLASH_MS = 160
export function TouchRailButton({
    button,
    fitLabel,
    disabled,
    onPress,
    canPress
}: {
    // lang (v0.16.3): the language of a label the runner put on the rail
    // (German task material on an English page), for hyphenation
    button: { key: string; label: string; lang?: string }
    // label the size is computed from; hosts pass the pair's longest label
    // (getSharedFitLabel) so both rails of a task use one size
    fitLabel?: string
    disabled: boolean
    onPress: (key: string) => void
    // v0.16.3 (opt-in): false when the touch began while another finger is
    // still down on a rail; the press is then not dispatched
    canPress?: (pointerId: number) => boolean
}) {
    // pointerdown stays the fast touch path; the click fallback serves
    // keyboard and switch-access devices whose activation synthesizes click
    // without pointer events. The timestamp suppresses the synthetic click
    // that echoes our own pointerdown so one tap cannot dispatch the response
    // key twice — the runners' re-entrancy guards remain a second line of
    // defense, not the first.
    const lastPointerDownAtRef = useRef(0)

    // Every accepted press lights the rail up for a moment, so a student
    // knows the tap counted (a reaction task gives no other feedback). The
    // response is dispatched first; the state update only repaints the rail.
    const [pressed, setPressed] = useState(false)
    const pressedTimerRef = useRef<number | null>(null)
    const flash = () => {
        setPressed(true)
        if (pressedTimerRef.current !== null) window.clearTimeout(pressedTimerRef.current)
        pressedTimerRef.current = window.setTimeout(() => setPressed(false), PRESS_FLASH_MS)
    }
    useEffect(() => () => {
        if (pressedTimerRef.current !== null) window.clearTimeout(pressedTimerRef.current)
    }, [])

    return (
        <button
            type="button"
            disabled={disabled}
            onPointerDown={(event) => {
                event.preventDefault()
                lastPointerDownAtRef.current = performance.now()
                if (canPress && !canPress(event.pointerId)) return
                onPress(button.key)
                flash()
            }}
            // long presses fire click on RELEASE: refresh the guard on pointerup
            // so a pointer-initiated click is suppressed regardless of hold time
            onPointerUp={() => { lastPointerDownAtRef.current = performance.now() }}
            onClick={() => {
                if (performance.now() - lastPointerDownAtRef.current < 500) return
                onPress(button.key)
                flash()
            }}
            className={`flex h-full min-h-[320px] w-full flex-col items-center justify-center rounded-[24px] border px-1.5 py-6 text-center shadow-sm transition-colors duration-75 disabled:cursor-not-allowed disabled:opacity-50 lg:px-3 [@media(max-height:480px)]:min-h-0 [@media(max-height:480px)]:py-2 ${pressed ? "border-primary bg-primary/15" : "border-border/80 bg-card active:bg-muted/30"}`}
        >
            {/* The label scales with the rail's width (the wrapper is the
                size container) and its longest word, so "Verschieden" fits a
                93 px rail on a landscape phone; short labels keep 1rem /
                1.25rem from md up. A word that still does not fit hyphenates
                (the page sets lang) instead of overflowing the rail. */}
            <div className="w-full [container-type:inline-size]">
                <span
                    lang={button.lang}
                    className="block break-words font-semibold leading-tight text-foreground hyphens-auto [--rail-label-max:1rem] md:[--rail-label-max:1.25rem]"
                    style={{ fontSize: getRailLabelFontSize(fitLabel ?? button.label, "var(--rail-label-max)") }}
                >
                    {button.label}
                </span>
            </div>
            {/* the key letter means nothing on a pure touch phone (focus group 1, part 2) */}
            <span className="mt-2 hidden text-sm font-medium text-muted-foreground [@media(any-pointer:fine)]:block">
                {button.key}
            </span>
        </button>
    )
}
