"use client"
// The pre-start fit check of a task with fixed stimulus sizes (v0.16.1):
// the runner's stimulus box must offer the task's least stimulus area
// (TaskDefinition minStage, taskRoom.ts stageFits), and every stimulus text
// must fit on one line at every size in the font the page really uses. The
// check waits until the font is loaded (Public Sans comes with
// display: swap: measured too early, a fallback font gives other widths),
// measures each text in a hidden span inside the box, and checks again when
// the window changes while it does not fit. Nothing is ever shrunk: a box
// that is too small shows the device hint instead (StageFitNotice).

import { useCallback, useEffect, useRef, useState, type RefObject } from "react"

import { stageFits, type RoomSize } from "@/lib/taskRoom"

export type StageFitStatus = "checking" | "fits" | "tooSmall"

export interface StageFitMeasure {
    boxWidth: number
    boxHeight: number
    windowHeight: number
    // the widest text at the largest size, in CSS pixels
    widestPx: number
}

// waits for the box's font at the given sizes (no-op without the Font Loading API)
export async function fontsReadyFor(element: HTMLElement, sizesPx: readonly number[], weight = 400): Promise<void> {
    if (typeof document === "undefined" || !("fonts" in document)) return
    const family = getComputedStyle(element).fontFamily
    try {
        await Promise.all(sizesPx.map((size) => document.fonts.load(`${weight} ${size}px ${family}`)))
        await document.fonts.ready
    } catch {
        // a font that cannot load: the measurement below uses what is shown
    }
}

// the widest of the texts at one size, measured in a hidden span inside host
export function measureWidestText(host: HTMLElement, texts: readonly string[], fontSizePx: number, className = ""): number {
    const probe = document.createElement("span")
    probe.className = className
    probe.setAttribute("aria-hidden", "true")
    probe.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;pointer-events:none;font-size:${fontSizePx}px;`
    host.appendChild(probe)
    let widest = 0
    for (const text of texts) {
        probe.textContent = text
        widest = Math.max(widest, probe.getBoundingClientRect().width)
    }
    host.removeChild(probe)
    return widest
}

export function useStageFit(boxRef: RefObject<HTMLElement | null>, options: {
    enabled: boolean
    texts: readonly string[]
    sizesPx: readonly number[]
    minStage: RoomSize
    // the box's inner padding on each side
    paddingPx: number
    // the classes of the stimulus text (font family and weight)
    textClassName: string
}): { status: StageFitStatus; measure: StageFitMeasure | null } {
    const { enabled, texts, sizesPx, minStage, paddingPx, textClassName } = options
    const [status, setStatus] = useState<StageFitStatus>("checking")
    const [measure, setMeasure] = useState<StageFitMeasure | null>(null)
    const runRef = useRef(0)

    const check = useCallback(async () => {
        const box = boxRef.current
        if (!box) return
        const run = ++runRef.current
        setStatus("checking")
        await fontsReadyFor(box, sizesPx)
        if (run !== runRef.current || !boxRef.current) return
        const rect = box.getBoundingClientRect()
        const widestPx = Math.max(0, ...sizesPx.map((size) => measureWidestText(box, texts, size, textClassName)))
        const result = { boxWidth: rect.width, boxHeight: rect.height, windowHeight: window.innerHeight, widestPx }
        setMeasure(result)
        setStatus(stageFits({ width: rect.width, height: rect.height }, window.innerHeight, minStage) && widestPx <= rect.width - 2 * paddingPx ? "fits" : "tooSmall")
    }, [boxRef, minStage, paddingPx, sizesPx, textClassName, texts])

    // every time the check is enabled (the start screens) it runs afresh,
    // and again on every change of the window until the next disable
    useEffect(() => {
        if (!enabled) return
        void check()
        const onResize = () => void check()
        window.addEventListener("resize", onResize)
        return () => {
            runRef.current += 1
            window.removeEventListener("resize", onResize)
        }
    }, [check, enabled])

    return { status, measure }
}
