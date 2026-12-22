"use client"
// The positional letter answer of the Sperling partial report (v0.16.8):
// LetterSlotRow shows the four answer positions in their left-to-right
// order, the current one framed, each a radio button that selects it for a
// correction (arrow keys move between them); LetterKeypad offers the task's
// letters as a 6 x 3 pad of keys of 44 x 44 CSS px in a fixed order, "Don't
// know" and the confirm button, which works only when every position holds
// a letter or "?". The state rules (fill and move on, Backspace, select) are
// letterSlots.ts; the runner owns the state, the physical keyboard and the
// time limit. Every word comes in through the props, so the runner's file
// holds (and its runtime copy translates) all of the text.

import React, { useRef } from "react"
import { Check, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { DONT_KNOW } from "./letterSlots"

// a click on a key must not move the focus there: Enter then confirms the
// row instead of pressing the key again
const keepFocus = (event: React.MouseEvent) => event.preventDefault()

export function LetterSlotRow({
    slots,
    current,
    marks = null,
    interactive,
    onSelect,
    groupLabel,
    positionLabel,
    emptyText,
    dontKnowText,
    correctText,
    wrongText,
    className
}: {
    slots: readonly string[]
    current: number
    // after a confirmed answer: 1 right at this position, 0 not (no marks: null)
    marks?: readonly number[] | null
    interactive: boolean
    onSelect: (index: number) => void
    groupLabel: string
    positionLabel: string
    emptyText: string
    dontKnowText: string
    correctText: string
    wrongText: string
    className?: string
}) {
    const refs = useRef<Array<HTMLButtonElement | null>>([])
    const move = (from: number, step: number) => {
        const next = Math.min(slots.length - 1, Math.max(0, from + step))
        onSelect(next)
        refs.current[next]?.focus({ preventScroll: true })
    }
    return (
        <div role="radiogroup" aria-label={groupLabel} className={cn("flex items-start justify-center gap-2", className)} data-spr-slots="">
            {slots.map((value, index) => {
                const selected = interactive && index === current
                const mark = marks ? marks[index] : null
                return (
                    <div key={index} className="flex flex-col items-center gap-0.5">
                        <button
                            ref={(element) => {
                                refs.current[index] = element
                            }}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            tabIndex={interactive ? (selected ? 0 : -1) : -1}
                            disabled={!interactive}
                            onMouseDown={keepFocus}
                            onClick={() => onSelect(index)}
                            onKeyDown={(event) => {
                                // Enter confirms the row (the runner's keyboard handler), it does not press the position
                                if (event.key === "Enter") {
                                    event.preventDefault()
                                } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                                    event.preventDefault()
                                    move(index, 1)
                                } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                                    event.preventDefault()
                                    move(index, -1)
                                }
                            }}
                            className={cn(
                                "flex h-14 w-[52px] touch-manipulation select-none items-center justify-center rounded-lg border-2 bg-white font-mono text-[28px] font-semibold leading-none text-black outline-none [forced-color-adjust:none] focus-visible:ring-4 focus-visible:ring-blue-500/70 focus-visible:ring-offset-1 disabled:cursor-default",
                                selected ? "border-[3px] border-blue-700 shadow-[0_0_0_3px_rgba(29,78,216,0.25)]" : "border-neutral-500",
                                mark === 1 && "border-emerald-700",
                                mark === 0 && "border-rose-700"
                            )}
                            data-spr-slot={index}
                            data-spr-slot-value={value === "" ? "_" : value}
                            data-spr-slot-current={selected ? "yes" : undefined}
                        >
                            <span className="sr-only">{positionLabel}</span>
                            <span className="sr-only">{index + 1}</span>
                            <span className="sr-only">: </span>
                            {value === "" ? <span className="sr-only">{emptyText}</span> : value === DONT_KNOW ? <><span aria-hidden="true">?</span><span className="sr-only">{dontKnowText}</span></> : <span>{value}</span>}
                        </button>
                        {mark !== null && (
                            <span className={cn("flex h-5 items-center", mark === 1 ? "text-emerald-700" : "text-rose-700")} data-spr-mark={mark}>
                                {mark === 1 ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}
                                <span className="sr-only">{mark === 1 ? correctText : wrongText}</span>
                            </span>
                        )}
                    </div>
                )
            })}
        </div>
    )
}

export function LetterKeypad({
    letters,
    enabled,
    canConfirm,
    showKeys,
    onLetter,
    onDontKnow,
    onConfirm,
    padLabel,
    dontKnowLabel,
    confirmLabel,
    className,
    keypadRef
}: {
    letters: readonly string[]
    enabled: boolean
    canConfirm: boolean
    // the keyboard hint "?" where a keyboard is likely (Enter confirms, as
    // the instructions say; its hint would not fit beside the German label)
    showKeys: boolean
    onLetter: (letter: string) => void
    onDontKnow: () => void
    onConfirm: () => void
    padLabel: string
    dontKnowLabel: string
    confirmLabel: string
    className?: string
    keypadRef?: React.Ref<HTMLDivElement>
}) {
    return (
        <div ref={keypadRef} className={cn("flex w-[284px] flex-col gap-2", className)} data-spr-pad="">
            <div role="group" aria-label={padLabel} className="grid grid-cols-6 gap-1">
                {letters.map((letter) => (
                    <button
                        key={letter}
                        type="button"
                        disabled={!enabled}
                        onMouseDown={keepFocus}
                        onClick={() => onLetter(letter)}
                        className="flex h-11 w-11 touch-manipulation select-none items-center justify-center rounded-lg border border-border bg-card font-mono text-lg font-semibold text-foreground shadow-sm outline-none transition-none active:bg-muted focus-visible:ring-4 focus-visible:ring-primary/60 disabled:opacity-60"
                        data-spr-key={letter}
                    >
                        {letter}
                    </button>
                ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
                <button
                    type="button"
                    disabled={!enabled}
                    onMouseDown={keepFocus}
                    onClick={onDontKnow}
                    className="flex h-11 touch-manipulation select-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 text-sm font-semibold text-foreground shadow-sm outline-none transition-none active:bg-muted focus-visible:ring-4 focus-visible:ring-primary/60 disabled:opacity-60"
                    data-spr-dont-know=""
                >
                    <span>{dontKnowLabel}</span>
                    {showKeys && <kbd aria-hidden="true" className="rounded border border-current/40 px-1 font-mono text-xs opacity-80">?</kbd>}
                </button>
                <button
                    type="button"
                    disabled={!enabled || !canConfirm}
                    onMouseDown={keepFocus}
                    onClick={onConfirm}
                    className="flex h-11 touch-manipulation select-none items-center justify-center gap-1.5 rounded-lg bg-primary px-2 text-sm font-semibold text-primary-foreground shadow-sm outline-none transition-none focus-visible:ring-4 focus-visible:ring-primary/60 disabled:opacity-45"
                    data-spr-confirm=""
                >
                    <span>{confirmLabel}</span>
                </button>
            </div>
        </div>
    )
}
