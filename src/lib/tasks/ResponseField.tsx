"use client"
// One answer field of a reaction-time runner (v0.18.0, Batch 4 Lane C),
// optional: it takes useResponseFields' fieldProps(index) and draws the
// field as a button of at least 44 × 44 CSS px in the same light look in
// both themes (white, a 2-px #404040 border, #1a1a1a text, forced colours
// kept), without a tap highlight, text selection, long-press menu or
// double-tap zoom. The key hint ("F") stands under the label, hidden from
// screen readers (the key is in aria-keyshortcuts) and left out on touch
// devices (showKeyHint false: useKeyboardLikely / useTouchDevice). The
// highlighted look (a thick dark ring, no colour for right or wrong) is the
// task's short "chosen" mark. Each task keeps its own layout around the
// fields; every word comes from the task.
import React, { type ReactNode } from "react"

import { cn } from "@/lib/utils"
import type { ResponseFieldProps } from "./useResponseFields"

export interface ResponseFieldViewProps extends ResponseFieldProps {
    label: ReactNode
    // e.g. "F"
    keyHint?: ReactNode
    // false on touch devices (useKeyboardLikely / useTouchDevice)
    showKeyHint: boolean
    // a short chosen look; the task decides when
    highlighted?: boolean
    className?: string
    // e.g. 32's colour swatch, above the label
    children?: ReactNode
}

export function ResponseField({ label, keyHint, showKeyHint, highlighted = false, className, children, ...fieldProps }: ResponseFieldViewProps) {
    return (
        <button
            type="button"
            {...fieldProps}
            className={cn(
                "flex min-h-[44px] min-w-[44px] touch-manipulation select-none flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-[#404040] bg-white px-3 py-1.5 text-base font-semibold leading-tight text-[#1a1a1a] shadow-sm outline-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] [forced-color-adjust:none] focus-visible:ring-2 focus-visible:ring-[#1a1a1a] focus-visible:ring-offset-2",
                // the chosen field, briefly: a thick outline, no colour for right or wrong
                highlighted && "border-[#1a1a1a] ring-4 ring-[#1a1a1a]/60",
                className
            )}
            data-response-field-highlighted={highlighted ? "true" : undefined}
        >
            {children}
            <span>{label}</span>
            {showKeyHint && keyHint ? (
                <kbd aria-hidden="true" className="font-mono text-xs font-bold text-[#404040]" data-response-field-key="">{keyHint}</kbd>
            ) : null}
        </button>
    )
}
