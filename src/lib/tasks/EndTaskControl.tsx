"use client"
// The end/skip control of a runner (v0.18.0, Batch 4 Lane C): "End task",
// "Skip task" and the like on every screen up to the end, with its
// confirmation. It replaces the task-local dialogs of the IAT, transitive
// inference, the truth effect and the weather task for the Batch 4 runners
// (those keep their copies). State and rules: endTaskControlLogic.ts; this
// file holds the hook that keeps the state (useEndTask) and the control.
//
// Closed: a ghost button (44 px high, muted text), aria-pressed while a
// request waits for the end of the running trial; the waiting look is a
// ring and a background only, never a size change: the outer ring and the
// muted background, plus a dashed inner ring (data-end-task-pending-mark),
// which differs from the focus ring by its shape and stays under forced
// colours, so the waiting state never rests on colour alone. Open (variant
// "dialog"): the button is replaced in place by an in-flow alertdialog
// (the look of the four copies), named by the question; Continue takes the
// focus and the dialog is scrolled fully into view below the sticky header
// when it is not (stageReveal's revealArea, instant; the dialog variant
// opens only between trials), the confirm button is destructive; every
// activation within armMs of opening does nothing (the second click of a
// double click). After Cancel the focus returns to the end button (or to
// returnFocusRef, below). The inline variant (entry 36) opens the same
// block at once while the task keeps running and never scrolls the page (a
// scroll would move the running round's stage, and the stage guard ignores
// vertical moves); after its Cancel the focus stays on the page (not on the
// end button), so the running round gets the next Space.
//
// v0.19.0 (Batch 5 Lane C6): returnFocusRef, optional. When a runner passes
// it, the dialog variant returns the focus after Cancel to
// returnFocusRef.current instead of to its end button: a typed-answer runner
// (43, 44) keeps its one input focused, and a phone its keyboard. The runner
// still focuses its input itself in onCancel (inside the click, for iOS);
// without the prop the control would take the focus back to the end button
// right after. Unset, or when the element is not in the page, the end button
// as before; the inline variant and the confirm ignore it. No existing
// runner passes it, so their focus and their pixels are unchanged.
//
// Keys: Enter and Space on the control's own buttons count only as a fresh
// press (the runner's key-press guard: a key held from before never
// confirms; without a guard an auto-repeat is ignored); the control never
// calls the guard for any other key, so the runner's answer keys stay
// fresh. A runner that answers with Space ignores keydowns for which
// isEndTaskTarget(event.target) is true.
//
// Runner contract (the weather task's): the control sits below the stage
// and the answer fields, outside the element the stage guard watches. A
// press during a timed trial → endTask.request(true, phase): the trial runs
// to its planned end; where the next trial would start the runner calls
// endTask.trialEnded() and on true starts nothing (it disarms its guard
// while the dialog is open and re-arms it in onCancel before the next
// trial). The opening dialog may have scrolled the page: a runner whose
// stage must be fully visible re-reveals it (stageReveal) after onCancel,
// before the next onset. onConfirm: the run is sent aborted with
// abortPhase = state.phase. Every word comes from the task; the control
// renders no text of its own.
import React, { useCallback, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { END_TASK_DEFAULT_ARM_MS, END_TASK_INITIAL, endTaskReducer, endTaskStateName, type EndTaskEvent, type EndTaskState } from "./endTaskControlLogic"
import type { KeyPressTracker } from "./keyPressGuard"
import { revealArea } from "./stageReveal"

export interface EndTask {
    state: EndTaskState
    // for frame callbacks and timers (no stale closure)
    stateRef: { readonly current: EndTaskState }
    request: (inTrial: boolean, phase: string, inline?: boolean) => void
    // where the next timed trial would start: true = the dialog is open now
    // (it just opened, or was open) or the end is confirmed: start nothing
    trialEnded: () => boolean
    cancel: () => void
    confirm: () => void
}

export function useEndTask(): EndTask {
    const [state, setState] = useState<EndTaskState>(END_TASK_INITIAL)
    const stateRef = useRef<EndTaskState>(END_TASK_INITIAL)

    const apply = useCallback((event: EndTaskEvent): EndTaskState => {
        const next = endTaskReducer(stateRef.current, event)
        if (next !== stateRef.current) {
            stateRef.current = next
            setState(next)
        }
        return next
    }, [])

    const request = useCallback((inTrial: boolean, phase: string, inline?: boolean) => {
        apply({ type: "request", inTrial, phase, inline })
    }, [apply])
    const trialEnded = useCallback(() => {
        const next = apply({ type: "trialEnded" })
        return next.open || next.confirmed
    }, [apply])
    const cancel = useCallback(() => {
        apply({ type: "cancel" })
    }, [apply])
    const confirm = useCallback(() => {
        apply({ type: "confirm" })
    }, [apply])

    return useMemo(() => ({ state, stateRef, request, trialEnded, cancel, confirm }), [state, request, trialEnded, cancel, confirm])
}

export interface EndTaskControlProps {
    // "Aufgabe beenden" / "Aufgabe überspringen" / "Vorzeitig beenden" / "Aufgabe hier beenden"
    label: ReactNode
    // the dialog's text (its accessible name)
    question: ReactNode
    continueLabel: ReactNode
    confirmLabel: ReactNode
    // sr-only, polite, while a request waits for the trial's end
    pendingNote?: ReactNode
    state: EndTaskState
    // the runner calls endTask.request(inTrial, phase[, inline])
    onRequest: () => void
    // the runner resumes (re-arms its guard, starts the next trial)
    onCancel: () => void
    // the runner sends the aborted run with abortPhase = state.phase
    onConfirm: () => void
    // "inline" = entry 36 (the round keeps running while the confirm is open)
    variant?: "dialog" | "inline"
    // the dialog's buttons ignore every activation this soon after opening
    armMs?: number
    // Enter/Space on its own buttons count only as a fresh press
    keyGuard?: KeyPressTracker
    // the runner hides the control on screens without an exit (done, interrupted)
    hidden?: boolean
    // v0.19.0: the dialog variant's focus after Cancel (a typed-answer
    // runner's input); unset or not in the page: the end button
    returnFocusRef?: { current: HTMLElement | null }
    className?: string
}

const ACTIVATION_KEYS: ReadonlySet<string> = new Set(["Enter", " ", "Spacebar"])

// the control's own elements: also matched on a button that its own key
// has just removed from the page (Continue closes the dialog before the
// keydown reaches the runner's window listener)
const END_TASK_TARGETS = "[data-end-task], [data-end-task-dialog], [data-end-task-button], [data-end-task-continue], [data-end-task-confirm]"

// inside the control or its open dialog (a runner that answers with Space
// ignores these keydowns)
export function isEndTaskTarget(target: EventTarget | null): boolean {
    if (typeof Element === "undefined" || !target) return false
    const element = target instanceof Element ? target : target instanceof Node ? target.parentElement : null
    return element !== null && element.closest(END_TASK_TARGETS) !== null
}

export function EndTaskControl({ label, question, continueLabel, confirmLabel, pendingNote, state, onRequest, onCancel, onConfirm, variant = "dialog", armMs = END_TASK_DEFAULT_ARM_MS, keyGuard, hidden = false, returnFocusRef, className }: EndTaskControlProps) {
    const idPrefix = useId()
    const questionId = `${idPrefix}-question`
    const buttonRef = useRef<HTMLButtonElement>(null)
    const continueRef = useRef<HTMLButtonElement>(null)
    const dialogRef = useRef<HTMLDivElement>(null)
    // when the dialog opened (performance.now() base)
    const openedAtRef = useRef(Number.NEGATIVE_INFINITY)
    const wasOpenRef = useRef(false)
    // onConfirm fires once, whatever arrives before the runner hides the control
    const confirmFiredRef = useRef(false)
    // the dialog stays in place after the confirm (its buttons disabled)
    // until the runner hides the control
    const open = state.open

    // Opening: Continue takes the focus, the arm time starts, and in the
    // dialog variant the whole dialog is scrolled into the room below the
    // sticky header when it is not (instant; it replaces the 44-px button in
    // place and is taller, so near the fold its buttons would open off
    // screen; the dialog variant opens only between trials). The inline
    // variant opens while the round runs and never scrolls: the page, and
    // with it the round's stage, stays where it is. Closing without a
    // confirm (Cancel): in the dialog variant the focus returns to the end
    // button (to the runner's returnFocusRef element instead, when it gives
    // one that is in the page); in the inline variant it stays on the page
    // (the removed Continue leaves it on the body), because the round is
    // still running: a runner that answers with Space would otherwise send
    // every later Space to the end button, which reopens the dialog.
    useLayoutEffect(() => {
        if (hidden) {
            wasOpenRef.current = false
            return
        }
        if (open && !wasOpenRef.current) {
            openedAtRef.current = performance.now()
            confirmFiredRef.current = false
            continueRef.current?.focus({ preventScroll: true })
            if (variant !== "inline" && dialogRef.current) revealArea(dialogRef.current)
        } else if (!open && wasOpenRef.current && !state.confirmed && variant !== "inline") {
            const returnTarget = returnFocusRef ? returnFocusRef.current : null
            if (returnTarget && returnTarget.isConnected) returnTarget.focus({ preventScroll: true })
            else buttonRef.current?.focus({ preventScroll: true })
        }
        wasOpenRef.current = open
    }, [hidden, open, returnFocusRef, state.confirmed, variant])

    if (hidden) return null

    // a fresh Enter or Space (the button's own activation is replaced by
    // this one); null for every other key, which stays the runner's
    const freshActivation = (event: React.KeyboardEvent<HTMLButtonElement>): boolean | null => {
        if (event.ctrlKey || event.metaKey || event.altKey || !ACTIVATION_KEYS.has(event.key)) return null
        event.preventDefault()
        return keyGuard ? keyGuard.keyDown(event.nativeEvent) : !event.repeat
    }
    // Space would click the button on release
    const onSpaceKeyUp = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === " " || event.key === "Spacebar") event.preventDefault()
    }
    const onContinue = () => {
        if (performance.now() - openedAtRef.current >= armMs && !state.confirmed) onCancel()
    }
    const onConfirmClick = () => {
        if (performance.now() - openedAtRef.current < armMs || state.confirmed || confirmFiredRef.current) return
        confirmFiredRef.current = true
        onConfirm()
    }
    const onContinueKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (freshActivation(event) === true) onContinue()
    }
    const onConfirmKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (freshActivation(event) === true) onConfirmClick()
    }
    const onEndKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (freshActivation(event) === true) onRequest()
    }

    return (
        <div className={cn("flex w-full flex-col items-center", className)} data-end-task="" data-end-task-state={endTaskStateName(state)} data-end-task-variant={variant}>
            {open ? (
                <div ref={dialogRef} role="alertdialog" aria-labelledby={questionId} className="flex max-w-xl flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-center" data-end-task-dialog="">
                    <p id={questionId} className="text-base font-semibold">{question}</p>
                    <div className="flex flex-wrap justify-center gap-2">
                        <Button ref={continueRef} type="button" variant="outline" className="min-h-[44px]" disabled={state.confirmed} onKeyDown={onContinueKeyDown} onKeyUp={onSpaceKeyUp} onClick={onContinue} data-end-task-continue="">{continueLabel}</Button>
                        <Button type="button" variant="destructive" className="min-h-[44px]" disabled={state.confirmed} onKeyDown={onConfirmKeyDown} onKeyUp={onSpaceKeyUp} onClick={onConfirmClick} data-end-task-confirm="">{confirmLabel}</Button>
                    </div>
                </div>
            ) : (
                <Button
                    ref={buttonRef}
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-pressed={state.pending ? true : undefined}
                    className={cn("relative min-h-[44px] text-muted-foreground", state.pending && "bg-muted text-foreground ring-2 ring-ring")}
                    onKeyDown={onEndKeyDown}
                    onKeyUp={onSpaceKeyUp}
                    onClick={onRequest}
                    data-end-task-button=""
                >
                    {label}
                    {/* the waiting mark: a dashed inner ring (absolute: no size change) */}
                    {state.pending ? <span aria-hidden="true" className="pointer-events-none absolute inset-1 rounded-sm border-2 border-dashed border-current" data-end-task-pending-mark="" /> : null}
                </Button>
            )}
            <span className="sr-only" aria-live="polite" data-end-task-pending-note="">{state.pending && !open ? pendingNote : null}</span>
        </div>
    )
}
