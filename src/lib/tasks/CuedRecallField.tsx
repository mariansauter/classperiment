"use client"
// The cued-recall field (v0.19.0, Batch 5 Lane C5): ONE typed word for a
// cue within a time limit, question after question, shared by the word
// pairs of entry 43 (paired_associate_interference) and the categories of
// entry 44 (retrieval_induced_forgetting). The question's rules (the gap,
// the arm time, the limit, the one-word rule, the record) and the scorer
// (scoreCuedAnswer) are pure in cuedRecallLogic.ts; this file holds the hook
// that keeps a phase's state (useCuedRecallField), the field
// (CuedRecallField), its quiet time bar (CuedRecallTimeBar, also placeable
// on its own) and isCuedRecallTarget. The one-word rule is checkEntry of
// freeRecallLogic.ts; the input's attributes follow FreeRecallPanel.tsx.
//
// One input for a whole phase. The runner mounts <CuedRecallField> once per
// question phase and keeps it mounted (same place, same key) until the
// phase ends: the input is never remounted, disabled, readOnly or
// display: none, also not under a pause layer or the end dialog, so a phone
// keeps its on-screen keyboard. iOS opens the keyboard only for a focus()
// inside a user gesture: the start button's click handler mounts the field
// with flushSync and calls recall.focus() in the same handler (synchronous,
// preventScroll); so do "Continue task" (EndTaskControl's onCancel, with
// returnFocusRef={recall.inputRef} so the control does not take the focus
// back to its own button) and the "Continue" of an interruption page.
//
// Questions. recall.open(onsetTs[, { refocus: true }]) in the frame callback
// that paints the cue (onsetTs: that frame's timestamp): the field is
// cleared, the arm time and the limit count from onsetTs, the time bar
// starts; refocus: when the focus is not on the field and no alertdialog is
// open, the field takes it back (helps keyboards; on iOS it does not
// replace the gesture). The question ends once: Enter in the field (a fresh
// press) or "Next" from armMs on with one word (how "enter" / "button"); an
// empty submit with emptySubmit "end" (text ""); "Don't know" (how
// "dontKnow"); the limit (how "limit", rtMs = limitMs; the field's text is
// taken when it is one word, else remainder: true). A submit stamped at or
// after the limit is the limit. onAnswer(record) then fires once and the
// field is closed. Several words or more than maxChars at a submit, and an
// empty submit with "prompt", show the task's status line, and the
// question goes on; typing clears the line.
//
// The gap. Between questions the field is closed: its value stays empty,
// every input event is discarded and counted (record.discarded of the next
// question; the first question of a phase counts from the field's mount),
// and open() clears it once more in the onset frame. close() closes it at
// once: a running question ends without a record (the runner's technical
// question "h", e.g. a hidden page). Unmount of the field or of the runner
// = cancel: no callback fires afterwards.
//
// Keys. The field's own elements give every keydown on them to the
// runner-wide key-press guard (keyGuard.keyDown; a modifier chord is the
// browser's and not tracked, as in useResponseFields); Enter answers only as
// a fresh press, never as the form's implicit submission, and an input
// method's Enter (composing) only confirms its text. The runner's window
// keydown listener skips every event for which isCuedRecallTarget(target)
// is true and never hands those to useResponseFields; the rest go to the
// guard as before. Keyup reaches the guard through useKeyPressGuard.
//
// Buttons. "Next" (type submit; the field's form never submits) and the
// optional "Don't know" never take the focus: pointerdown and mousedown are
// prevented (FreeRecallPanel's "Add"). Enter or Space on a focused button
// acts like its click, as a fresh press only (the button's own activation is
// prevented); after either the field takes the focus back synchronously
// unless an alertdialog is open.
//
// Look (fixed CSS px, light in both themes like the tasks' stages): the
// optional stem (the task's element) directly before the input; the input
// 48 px high with 20-px text by default (inputClassName adds to it; keep
// 16 px or more, else iOS zooms in), a 2-px #404040 border on white,
// #1a1a1a text; "Next" filled #1a1a1a, "Don't know" white, both at least
// 44 x 44 px. buttons "beside" (default, 44): the buttons follow the input
// in its row and wrap under it, right-aligned, when the row is too narrow
// (the input keeps 160 px); "below" (43): the buttons in their own row
// under the input, centred. Under them the quiet time bar (showTimeBar;
// aria-hidden, 4 px, no numbers) and the polite status line. The input is
// named by aria-labelledby (the task's cue, and its label when it shows
// one). Every word comes from the task as JSX: the field renders no text of
// its own.
//
// Playwright hooks: data-cued-recall (the root; also what
// isCuedRecallTarget matches) with data-cued-recall-state ("open" |
// "closed") and data-cued-recall-question (open() calls so far);
// data-cued-recall-input, -stem, -next, -dont-know, -timebar (with
// -timebar-running), -timebar-fill, -status (with data-cued-recall-problem).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react"

import { cn } from "@/lib/utils"
import {
    CUED_DEFAULT_ARM_MS,
    CUED_DEFAULT_MAX_CHARS,
    CUED_FIELD_INITIAL,
    cuedFieldStep,
    type CuedEmptySubmit,
    type CuedEntryProblem,
    type CuedFieldEvent,
    type CuedFieldSettings,
    type CuedFieldState,
    type CuedFieldStep,
    type CuedRecallRecord,
    type CuedSubmitHow
} from "./cuedRecallLogic"
import type { KeyPressTracker } from "./keyPressGuard"
import { isModifierChord, plausibleStamp } from "./responseFieldsLogic"

export interface CuedRecallFieldOptions {
    // the question's limit (43: 12,000; 44: 7,000 in the interim test,
    // 8,000 in the final test and the practice); read at each open()
    limitMs: number
    // Enter, "Next" and "Don't know" count from this long after the onset
    // (default 250)
    armMs?: number
    // an empty submit: "end" ends the question as no answer (44), "prompt"
    // shows status.empty and the question goes on (43)
    emptySubmit: CuedEmptySubmit
    // characters of one word (default 40, FREE_RECALL_LIMITS.maxEntryChars);
    // the input holds one more
    maxChars?: number
    // the runner-wide tracker (useKeyPressGuard)
    keyGuard: KeyPressTracker
    // once per question, at its end
    onAnswer: (record: CuedRecallRecord) => void
}

// what the field and the time bar render (the runner only reads it)
export interface CuedRecallFieldState {
    // a question is running
    open: boolean
    value: string
    problem: CuedEntryProblem | null
    // open() calls so far (a new time bar per question)
    question: number
    onsetTs: number | null
    limitMs: number
    maxChars: number
}

// the field's own handlers (CuedRecallField wires them; a runner never calls them)
export interface CuedRecallFieldHandlers {
    onInputChange: React.ChangeEventHandler<HTMLInputElement>
    onInputKeyDown: React.KeyboardEventHandler<HTMLInputElement>
    onNextClick: React.MouseEventHandler<HTMLButtonElement>
    onNextKeyDown: React.KeyboardEventHandler<HTMLButtonElement>
    onDontKnowClick: React.MouseEventHandler<HTMLButtonElement>
    onDontKnowKeyDown: React.KeyboardEventHandler<HTMLButtonElement>
    onButtonKeyUp: React.KeyboardEventHandler<HTMLButtonElement>
    // the field left the page: a running question ends without a record,
    // the discarded count starts again
    onFieldDetach: () => void
}

export interface CuedRecallFieldControls {
    // a question begins at the frame that painted the cue
    open: (onsetTs: number, options?: { refocus?: boolean }) => void
    // closed at once; a running question ends without a record
    close: () => void
    // the input takes the focus now (synchronous, preventScroll): call it in
    // the click handler that mounted the field (iOS keyboard)
    focus: () => void
    isOpen: () => boolean
    // the input element (EndTaskControl's returnFocusRef)
    inputRef: RefObject<HTMLInputElement | null>
    state: CuedRecallFieldState
    handlers: CuedRecallFieldHandlers
}

type FieldView = Omit<CuedRecallFieldState, "maxChars">

const INITIAL_VIEW: FieldView = { open: false, value: "", problem: null, question: 0, onsetTs: null, limitMs: 0 }

const ACTIVATION_KEYS: ReadonlySet<string> = new Set(["Enter", " ", "Spacebar"])

function settingsOf(options: CuedRecallFieldOptions): CuedFieldSettings {
    return {
        armMs: typeof options.armMs === "number" ? options.armMs : CUED_DEFAULT_ARM_MS,
        emptySubmit: options.emptySubmit,
        maxChars: typeof options.maxChars === "number" ? options.maxChars : CUED_DEFAULT_MAX_CHARS
    }
}

function viewOf(state: CuedFieldState, question: number): FieldView {
    return { open: state.open, value: state.value, problem: state.problem, question, onsetTs: state.onsetTs, limitMs: state.limitMs }
}

function sameView(a: FieldView, b: FieldView): boolean {
    return a.open === b.open && a.value === b.value && a.problem === b.problem && a.question === b.question && a.onsetTs === b.onsetTs && a.limitMs === b.limitMs
}

// an open alertdialog (EndTaskControl's confirmation) keeps the focus
function dialogOpen(): boolean {
    return typeof document !== "undefined" && document.querySelector("[role='alertdialog']") !== null
}

// The state of the field for a whole task: call it once in the runner and
// pass its result to <CuedRecallField recall={…} /> (one field per hook).
// The options are read through a ref (the latest render's), the limit at
// each open(); the returned functions keep their identity.
export function useCuedRecallField(options: CuedRecallFieldOptions): CuedRecallFieldControls {
    const optionsRef = useRef(options)
    useLayoutEffect(() => {
        optionsRef.current = options
    })
    const inputRef = useRef<HTMLInputElement | null>(null)
    const machineRef = useRef<CuedFieldState>(CUED_FIELD_INITIAL)
    const questionRef = useRef(0)
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    // false before the mount and after the unmount: no callback fires then
    const aliveRef = useRef(false)
    const [view, setView] = useState<FieldView>(INITIAL_VIEW)

    const clearLimit = useCallback(() => {
        if (timerRef.current !== null) {
            clearTimeout(timerRef.current)
            timerRef.current = null
        }
    }, [])

    useEffect(() => {
        aliveRef.current = true
        return () => {
            aliveRef.current = false
            clearLimit()
        }
    }, [clearLimit])

    // one event through the pure step; the record (once per question) goes to the runner
    const apply = useCallback((event: CuedFieldEvent): CuedFieldStep => {
        const step = cuedFieldStep(machineRef.current, event, settingsOf(optionsRef.current))
        machineRef.current = step.state
        if (!step.state.open) clearLimit()
        const next = viewOf(step.state, questionRef.current)
        setView((current) => (sameView(current, next) ? current : next))
        if (step.record && aliveRef.current) optionsRef.current.onAnswer(step.record)
        return step
    }, [clearLimit])

    // the limit: a timer to the deadline (again, if it fires early); the
    // question it belongs to is the running one (every end clears it)
    const scheduleLimit = useCallback((deadline: number) => {
        clearLimit()
        const check = () => {
            timerRef.current = null
            if (!machineRef.current.open || !aliveRef.current) return
            const left = deadline - performance.now()
            if (left > 0) {
                timerRef.current = setTimeout(check, Math.ceil(left))
                return
            }
            apply({ type: "limit" })
        }
        timerRef.current = setTimeout(check, Math.max(0, Math.ceil(deadline - performance.now())))
    }, [apply, clearLimit])

    // the field takes the focus back when it lost it and no dialog holds it
    const refocusField = useCallback(() => {
        const input = inputRef.current
        if (!input || !input.isConnected || document.activeElement === input || dialogOpen()) return
        input.focus({ preventScroll: true })
    }, [])

    const focus = useCallback(() => {
        inputRef.current?.focus({ preventScroll: true })
    }, [])

    const open = useCallback((onsetTs: number, openOptions?: { refocus?: boolean }) => {
        const onset = Number.isFinite(onsetTs) ? onsetTs : performance.now()
        const limitMs = optionsRef.current.limitMs
        questionRef.current += 1
        // cleared again in the onset frame (a text an input method kept)
        const input = inputRef.current
        if (input && input.value !== "") input.value = ""
        apply({ type: "open", onsetTs: onset, limitMs })
        if (Number.isFinite(limitMs) && limitMs > 0) scheduleLimit(onset + limitMs)
        if (openOptions?.refocus === true) refocusField()
    }, [apply, refocusField, scheduleLimit])

    const close = useCallback(() => {
        apply({ type: "close" })
    }, [apply])

    const isOpen = useCallback(() => machineRef.current.open, [])

    const submit = useCallback((how: CuedSubmitHow, eventTimeStamp: number) => {
        apply({ type: "submit", how, stamp: plausibleStamp(eventTimeStamp, performance.now()) })
    }, [apply])

    const onInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        apply({ type: "input", value: event.target.value })
    }, [apply])

    const onInputKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
        const native = event.nativeEvent
        // an input method's Enter only confirms its text (Safari: keyCode 229)
        const enter = event.key === "Enter" && !native.isComposing && (native as { keyCode?: number }).keyCode !== 229
        // never the form's implicit submission
        if (enter) event.preventDefault()
        // copy, paste, select all: the browser's, not tracked, never an answer
        if (isModifierChord(native)) return
        const fresh = optionsRef.current.keyGuard.keyDown(native)
        if (enter && fresh) submit("enter", native.timeStamp)
    }, [submit])

    // a button press (click, or the button's own Enter/Space): the question's
    // submit, then the field takes the focus back
    const pressButton = useCallback((how: "button" | "dontKnow", eventTimeStamp: number) => {
        submit(how, eventTimeStamp)
        refocusField()
    }, [refocusField, submit])

    const buttonKeyDown = useCallback((event: React.KeyboardEvent<HTMLButtonElement>, how: "button" | "dontKnow") => {
        const native = event.nativeEvent
        const activation = ACTIVATION_KEYS.has(event.key)
        // the button's own activation is replaced by this one
        if (activation) event.preventDefault()
        if (isModifierChord(native)) return
        const fresh = optionsRef.current.keyGuard.keyDown(native)
        if (activation && fresh) pressButton(how, native.timeStamp)
    }, [pressButton])

    const onNextClick = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
        pressButton("button", event.timeStamp)
    }, [pressButton])
    const onDontKnowClick = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
        pressButton("dontKnow", event.timeStamp)
    }, [pressButton])
    const onNextKeyDown = useCallback((event: React.KeyboardEvent<HTMLButtonElement>) => {
        buttonKeyDown(event, "button")
    }, [buttonKeyDown])
    const onDontKnowKeyDown = useCallback((event: React.KeyboardEvent<HTMLButtonElement>) => {
        buttonKeyDown(event, "dontKnow")
    }, [buttonKeyDown])
    // Space would click the button on its release
    const onButtonKeyUp = useCallback((event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === " " || event.key === "Spacebar") event.preventDefault()
    }, [])
    const onFieldDetach = useCallback(() => {
        apply({ type: "detach" })
    }, [apply])

    const maxChars = typeof options.maxChars === "number" ? options.maxChars : CUED_DEFAULT_MAX_CHARS
    const state = useMemo<CuedRecallFieldState>(() => ({ ...view, maxChars }), [maxChars, view])
    const handlers = useMemo<CuedRecallFieldHandlers>(
        () => ({ onInputChange, onInputKeyDown, onNextClick, onNextKeyDown, onDontKnowClick, onDontKnowKeyDown, onButtonKeyUp, onFieldDetach }),
        [onButtonKeyUp, onDontKnowClick, onDontKnowKeyDown, onFieldDetach, onInputChange, onInputKeyDown, onNextClick, onNextKeyDown]
    )
    return useMemo(() => ({ open, close, focus, isOpen, inputRef, state, handlers }), [close, focus, handlers, isOpen, open, state])
}

// inside the field (its input or its buttons): the runner's window keydown
// listener skips these events and never hands them to useResponseFields
export function isCuedRecallTarget(target: EventTarget | null): boolean {
    if (typeof Element === "undefined" || !target) return false
    const element = target instanceof Element ? target : target instanceof Node ? target.parentElement : null
    return element !== null && element.closest("[data-cued-recall]") !== null
}

export interface CuedRecallStatusTexts {
    // an empty submit with emptySubmit "prompt" (43)
    empty?: ReactNode
    // several words at a submit
    severalWords: ReactNode
    // more than maxChars at a submit
    tooLong: ReactNode
}

export interface CuedRecallFieldProps {
    recall: CuedRecallFieldControls
    // the id(s) of the elements that name the input, space-separated: the
    // cue (44: category and stem), and its visible label when there is one (43)
    labelledBy: string
    nextLabel: ReactNode
    // renders the "Don't know" button (43)
    dontKnowLabel?: ReactNode
    // the fixed letters directly before the input (44: one or two), the
    // task's element (its lang and size)
    stem?: ReactNode
    status: CuedRecallStatusTexts
    // the quiet bar under the input; a task that shows it elsewhere renders
    // <CuedRecallTimeBar recall={…} /> there and leaves this off
    showTimeBar?: boolean
    // "beside" (default): the buttons follow the input and wrap under it,
    // right-aligned, when the row is too narrow; "below": their own row under
    // the input, centred
    buttons?: "beside" | "below"
    // added to the input's classes (e.g. "text-2xl" for 24-px text); keep
    // the text at 16 px or more
    inputClassName?: string
    className?: string
}

// the input grows from 160 px; the stem, the input and the buttons share one
// wrapping row, so the buttons move under the input when it would get narrower
const INPUT_CLASS =
    "h-12 min-w-[160px] flex-[1_1_160px] rounded-xl border-2 border-[#404040] bg-white px-3 text-xl text-[#1a1a1a] shadow-sm outline-none [forced-color-adjust:none] focus-visible:border-[#1a1a1a] focus-visible:ring-2 focus-visible:ring-[#1a1a1a]/40"
const BUTTON_CLASS =
    "inline-flex min-h-[44px] min-w-[44px] touch-manipulation select-none items-center justify-center rounded-xl border-2 px-4 py-1.5 text-base font-semibold leading-tight shadow-sm outline-none [-webkit-tap-highlight-color:transparent] [forced-color-adjust:none] focus-visible:ring-2 focus-visible:ring-[#1a1a1a] focus-visible:ring-offset-2"
const NEXT_CLASS = "border-[#1a1a1a] bg-[#1a1a1a] text-white"
const DONT_KNOW_CLASS = "border-[#404040] bg-white text-[#1a1a1a]"

// a press on a button never takes the focus from the input (the phone's keyboard stays)
function keepFocus(event: React.SyntheticEvent) {
    event.preventDefault()
}

// the field's form never submits (Enter and the buttons act themselves)
function preventSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
}

export function CuedRecallField({ recall, labelledBy, nextLabel, dontKnowLabel, stem, status, showTimeBar = false, buttons = "beside", inputClassName, className }: CuedRecallFieldProps) {
    const { handlers, inputRef, state } = recall
    const { onFieldDetach } = handlers
    // unmount = cancel: a running question ends without a record (and the
    // next phase's field counts its discarded input afresh)
    useLayoutEffect(() => () => onFieldDetach(), [onFieldDetach])
    const problemText = state.problem === "empty" ? status.empty : state.problem === "severalWords" ? status.severalWords : state.problem === "tooLong" ? status.tooLong : null
    const showStem = stem !== undefined && stem !== null && stem !== false
    const beside = buttons !== "below"

    return (
        <div className={cn("flex w-full flex-col gap-2", className)} data-cued-recall="" data-cued-recall-state={state.open ? "open" : "closed"} data-cued-recall-question={state.question}>
            <form noValidate onSubmit={preventSubmit} className="flex w-full flex-wrap items-center gap-2">
                {showStem ? <span className="shrink-0" data-cued-recall-stem="">{stem}</span> : null}
                <input
                    ref={inputRef}
                    type="text"
                    value={state.value}
                    onChange={handlers.onInputChange}
                    onKeyDown={handlers.onInputKeyDown}
                    aria-labelledby={labelledBy}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    enterKeyHint="enter"
                    inputMode="text"
                    maxLength={state.maxChars + 1}
                    className={cn(INPUT_CLASS, inputClassName)}
                    data-cued-recall-input=""
                />
                {/* beside: right-aligned after the input (or under it, when the row is too narrow); below: a row of their own */}
                <div className={cn("flex flex-wrap gap-2", beside ? "ml-auto" : "basis-full justify-center")}>
                    <button
                        type="submit"
                        onPointerDown={keepFocus}
                        onMouseDown={keepFocus}
                        onClick={handlers.onNextClick}
                        onKeyDown={handlers.onNextKeyDown}
                        onKeyUp={handlers.onButtonKeyUp}
                        className={cn(BUTTON_CLASS, NEXT_CLASS)}
                        data-cued-recall-next=""
                    >
                        {nextLabel}
                    </button>
                    {dontKnowLabel !== undefined ? (
                        <button
                            type="button"
                            onPointerDown={keepFocus}
                            onMouseDown={keepFocus}
                            onClick={handlers.onDontKnowClick}
                            onKeyDown={handlers.onDontKnowKeyDown}
                            onKeyUp={handlers.onButtonKeyUp}
                            className={cn(BUTTON_CLASS, DONT_KNOW_CLASS)}
                            data-cued-recall-dont-know=""
                        >
                            {dontKnowLabel}
                        </button>
                    ) : null}
                </div>
            </form>
            {showTimeBar ? <CuedRecallTimeBar recall={recall} /> : null}
            <p role="status" aria-live="polite" className="min-h-[1.25rem] text-sm" data-cued-recall-status="" data-cued-recall-problem={state.problem ?? undefined}>
                {problemText !== null && problemText !== undefined ? <span>{problemText}</span> : null}
            </p>
        </div>
    )
}

// The quiet bar of the running question (aria-hidden, no numbers): full at
// the onset, empty at the limit, absent between questions. Inside the field
// with showTimeBar, or where the task places it (43: above the cue).
export function CuedRecallTimeBar({ recall, className }: { recall: CuedRecallFieldControls; className?: string }) {
    const { open, question, onsetTs, limitMs } = recall.state
    const running = open && onsetTs !== null && Number.isFinite(limitMs) && limitMs > 0
    return (
        <div aria-hidden="true" className={cn("h-1 w-full overflow-hidden rounded-full bg-[#e2e2e2] [forced-color-adjust:none]", className)} data-cued-recall-timebar="" data-cued-recall-timebar-running={running ? "true" : "false"}>
            {running && onsetTs !== null ? <TimeBarFill key={question} deadline={onsetTs + limitMs} /> : null}
        </div>
    )
}

// a new fill per question: full on its first frame, then it runs empty in
// the time that is left to the deadline
function TimeBarFill({ deadline }: { deadline: number }) {
    const [leftMs, setLeftMs] = useState<number | null>(null)
    useEffect(() => {
        const frame = requestAnimationFrame(() => setLeftMs(Math.max(0, deadline - performance.now())))
        return () => cancelAnimationFrame(frame)
    }, [deadline])
    return (
        <div
            className="h-full rounded-full bg-[#7a7a7a]"
            style={leftMs === null ? { width: "100%" } : { width: "0%", transition: `width ${Math.round(leftMs)}ms linear` }}
            data-cued-recall-timebar-fill=""
        />
    )
}
