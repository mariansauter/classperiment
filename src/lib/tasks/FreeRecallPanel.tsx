"use client"
// Free recall typed one word at a time (v0.16.1), shared by Remembering Words
// (serial_position) and the font-size task (font_size_jol): one input field
// with Add, the student's own entries as chips that can be removed until the
// time runs out, a status line for refused entries, and the countdown. The
// typed words stay in memory during the recall only; at the end the task
// gets them normalised with the time of each entry (useFreeRecall). The
// rules for one entry and the scoring live in freeRecallLogic.ts.
//
// Every text comes from the task module (props ending in Label or Text,
// headings and the timer as elements), so each task keeps its own words and
// its own German runtime copy; the panel itself renders no English.
import React, { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { checkEntry, FREE_RECALL_LIMITS, type FreeRecallEntryProblem, type FreeRecallLimits } from "./freeRecallLogic"
import { dirAttribute } from "../locale/bidi"

// a typed entry as it is kept during the recall: normalised, with the time
// since the recall began
export interface FreeRecallTypedEntry {
    normalized: string
    atMs: number
}

export interface FreeRecallOutcome {
    entries: FreeRecallTypedEntry[]
    // the text in the field when the time ran out that was not one word
    invalidRemainder: number
}

export type FreeRecallStatus = "idle" | "running" | "ended"

// December 2026: the words are typed with an input method, which holds the text
// until the student confirms it. "words" (Japanese): the held text is a word in
// kana and counts as it stands. "spelling" (Chinese): it is pinyin and no word
// yet, so Add waits for the confirmation and the end of the time drops it.
// Undefined (every other language): the panel does what it always did.
export type FreeRecallInputMethod = "words" | "spelling"

export interface FreeRecallControls {
    status: FreeRecallStatus
    chips: { text: string; normalized: string }[]
    input: string
    problem: FreeRecallEntryProblem | null
    lastAdded: string | null
    remainingMs: number
    limits: FreeRecallLimits
    // the id of the panel's field (the hook gives it the focus)
    inputId: string
    // clears the entries for a new list (nothing runs)
    reset: () => void
    // the recall begins: the countdown runs and the field takes the focus
    begin: (durationMs: number) => void
    setInput: (value: string) => void
    // the field's text as an entry (Enter or Add)
    submit: () => void
    remove: (normalized: string) => void
    inputMethod?: FreeRecallInputMethod
    // the input method holds text that is not confirmed yet
    setComposing?: (composing: boolean) => void
}

// The state of one recall at a time. At the end of the time the field's text
// becomes the last entry when it is one valid new word; a duplicate is
// dropped without a word, a remainder of several words is only counted. Then
// onTimeUp gets the entries (once per begin()).
//
// Pass the limits as a module-level constant. The hook reads them (and
// onTimeUp) through refs, so its callbacks stay the same for the whole
// recall: the countdown runs on one interval from begin() to the end, and the
// field takes the focus once when the recall begins, never again while the
// student tabs to Add or to a chip's Remove (as Remembering Words did before
// the panel was shared).
//
// January 2027: clean is a step before the rule for one entry (withoutMarks for the
// Arabic, Persian and Hebrew pools; a module-level function, as the limits are).
// Undefined (every other caller): the text as typed.
export function useFreeRecall({ limits = FREE_RECALL_LIMITS, inputMethod, clean, onTimeUp }: { limits?: FreeRecallLimits; inputMethod?: FreeRecallInputMethod; clean?: (text: string) => string; onTimeUp: (outcome: FreeRecallOutcome) => void }): FreeRecallControls {
    const [status, setStatus] = useState<FreeRecallStatus>("idle")
    const [chips, setChips] = useState<{ text: string; normalized: string }[]>([])
    const [input, setInputState] = useState("")
    const [problem, setProblem] = useState<FreeRecallEntryProblem | null>(null)
    const [lastAdded, setLastAdded] = useState<string | null>(null)
    const [remainingMs, setRemainingMs] = useState(0)

    const typedRef = useRef<FreeRecallTypedEntry[]>([])
    const inputId = useId()
    const focusInput = useCallback(() => {
        document.getElementById(inputId)?.focus()
    }, [inputId])
    const inputValueRef = useRef("")
    const startRef = useRef(0)
    const deadlineRef = useRef(0)
    const durationRef = useRef(0)
    // one end per begin(): the round that ended last
    const roundRef = useRef(0)
    const endedRoundRef = useRef(0)
    const onTimeUpRef = useRef(onTimeUp)
    useEffect(() => {
        onTimeUpRef.current = onTimeUp
    }, [onTimeUp])
    const limitsRef = useRef(limits)
    useEffect(() => {
        limitsRef.current = limits
    }, [limits])
    const cleanRef = useRef(clean)
    useEffect(() => {
        cleanRef.current = clean
    }, [clean])
    // pinyin that the input method still holds (only ever true for "spelling")
    const unconfirmedRef = useRef(false)
    // kana that the input method still holds (only ever true for "words")
    const heldRef = useRef(false)
    // the held text that Add has taken over, until the next composition begins
    const takenRef = useRef<string | null>(null)
    const setComposing = useCallback((composing: boolean) => {
        unconfirmedRef.current = composing && inputMethod === "spelling"
        heldRef.current = composing && inputMethod === "words"
        if (composing) takenRef.current = null
    }, [inputMethod])

    const clearField = () => {
        setInputState("")
        inputValueRef.current = ""
    }

    const reset = useCallback(() => {
        typedRef.current = []
        takenRef.current = null
        setChips([])
        clearField()
        setProblem(null)
        setLastAdded(null)
        setStatus("idle")
    }, [])

    const begin = useCallback((durationMs: number) => {
        roundRef.current += 1
        durationRef.current = durationMs
        startRef.current = performance.now()
        deadlineRef.current = startRef.current + durationMs
        setRemainingMs(durationMs)
        setStatus("running")
    }, [])

    const setInput = useCallback((value: string) => {
        // a browser that hands over the held text only after Add took it: the
        // word is in the list already, the field stays empty
        if (takenRef.current !== null && value === takenRef.current) {
            clearField()
            return
        }
        setInputState(value)
        inputValueRef.current = value
        setProblem(null)
    }, [])

    // one entry: trimmed, one word, not yet entered
    const addEntry = useCallback((text: string) => {
        const verdict = checkEntry(cleanRef.current ? cleanRef.current(text) : text, typedRef.current.map((entry) => entry.normalized), limitsRef.current)
        if (!verdict.ok) {
            if (verdict.problem !== "empty") setProblem(verdict.problem)
            return
        }
        typedRef.current = [...typedRef.current, { normalized: verdict.normalized, atMs: Math.round(performance.now() - startRef.current) }]
        setChips((current) => [...current, { text: text.trim(), normalized: verdict.normalized }])
        clearField()
        setProblem(null)
        setLastAdded(text.trim())
    }, [])

    const submit = useCallback(() => {
        if (unconfirmedRef.current) return
        const text = inputValueRef.current
        const held = heldRef.current
        // Add in the middle of a composition: a field emptied now could keep the
        // held text and glue it to the next word. Losing the focus ends the
        // composition; the field gets the focus back below, in the same press.
        if (held) document.getElementById(inputId)?.blur()
        heldRef.current = false
        addEntry(text)
        // emptied: the entry was taken over
        if (held && inputValueRef.current === "") takenRef.current = text
        // the field keeps the focus (and a phone its keyboard)
        focusInput()
    }, [addEntry, focusInput, inputId])

    const remove = useCallback((normalized: string) => {
        typedRef.current = typedRef.current.filter((entry) => entry.normalized !== normalized)
        setChips((current) => current.filter((chip) => chip.normalized !== normalized))
        setProblem(null)
        setLastAdded(null)
        focusInput()
    }, [focusInput])

    const finish = useCallback(() => {
        if (endedRoundRef.current === roundRef.current) return
        endedRoundRef.current = roundRef.current
        let invalidRemainder = 0
        const pending = unconfirmedRef.current ? "" : inputValueRef.current.trim()
        unconfirmedRef.current = false
        heldRef.current = false
        if (pending !== "") {
            const verdict = checkEntry(cleanRef.current ? cleanRef.current(pending) : pending, typedRef.current.map((entry) => entry.normalized), limitsRef.current)
            if (verdict.ok) {
                typedRef.current = [...typedRef.current, { normalized: verdict.normalized, atMs: durationRef.current }]
                setChips((current) => [...current, { text: pending, normalized: verdict.normalized }])
            } else if (verdict.problem === "severalWords") {
                invalidRemainder = 1
            }
        }
        clearField()
        setProblem(null)
        setLastAdded(null)
        const entries = typedRef.current
        typedRef.current = []
        setStatus("ended")
        onTimeUpRef.current({ entries, invalidRemainder })
    }, [])

    // the field takes the focus once when the recall begins (focusInput is
    // the same function for the whole life of the panel)
    useEffect(() => {
        if (status === "running") focusInput()
    }, [focusInput, status])

    // the countdown of the recall: one interval from begin() to the end
    // (finish is the same function for the whole recall), so neither a
    // keystroke nor the tick itself restarts it
    useEffect(() => {
        if (status !== "running") return
        const tick = setInterval(() => {
            const left = deadlineRef.current - performance.now()
            setRemainingMs(left)
            if (left <= 0) {
                clearInterval(tick)
                finish()
            }
        }, 200)
        return () => clearInterval(tick)
    }, [finish, status])

    return { status, chips, input, problem, lastAdded, remainingMs, limits, inputId, reset, begin, setInput, submit, remove, inputMethod, setComposing }
}

export interface FreeRecallPanelProps {
    recall: FreeRecallControls
    // the heading row: a heading and the timer, each the task's own element
    heading: ReactNode
    timer: ReactNode
    // under the heading row (the font-size task's recall instruction)
    description?: ReactNode
    // the field's name: its aria-label, or a visible label with showInputLabel
    inputLabel: string
    showInputLabel?: boolean
    placeholder?: string
    addLabel: string
    removeLabel: string
    listLabel: string
    // the status line
    endText: string
    addedText: string
    severalWordsText: string
    tooLongText: string
    duplicateText: string
    limitText: string
    // the HTML lang of the typed words where it decides their shapes (Chinese, Japanese)
    // or their direction (Arabic, Persian, Hebrew)
    wordLang?: string
    className?: string
}

export function FreeRecallPanel({
    recall,
    heading,
    timer,
    description,
    inputLabel,
    showInputLabel = false,
    placeholder,
    addLabel,
    removeLabel,
    listLabel,
    endText,
    addedText,
    severalWordsText,
    tooLongText,
    duplicateText,
    limitText,
    wordLang,
    className
}: FreeRecallPanelProps) {
    const idPrefix = useId()
    const running = recall.status === "running"
    const limitReached = recall.chips.length >= recall.limits.maxEntries
    const problemText: Record<FreeRecallEntryProblem, string> = {
        empty: "",
        severalWords: severalWordsText,
        tooLong: tooLongText,
        duplicate: duplicateText,
        limit: limitText
    }

    return (
        <div className={cn("flex w-full flex-col gap-3", className)} data-recall-status={recall.status}>
            <div className="flex items-baseline justify-between gap-4">
                {heading}
                {timer}
            </div>
            {description}
            {showInputLabel && (
                <label htmlFor={recall.inputId} className="-mb-1 text-sm font-medium text-foreground">{inputLabel}</label>
            )}
            {/* side by side from 360 px; on narrower screens the field keeps the full width */}
            <form
                className="flex flex-col gap-2 min-[360px]:flex-row"
                onSubmit={(event) => {
                    event.preventDefault()
                    if (!running) return
                    recall.submit()
                }}
            >
                <Input
                    id={recall.inputId}
                    value={recall.input}
                    lang={wordLang}
                    dir={dirAttribute(wordLang) ?? undefined}
                    onChange={(event) => recall.setInput(event.target.value)}
                    // the Enter that confirms the input method's text adds nothing (Safari: keyCode 229)
                    onKeyDown={recall.inputMethod && ((event) => {
                        if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault()
                    })}
                    onCompositionStart={recall.inputMethod && (() => recall.setComposing?.(true))}
                    onCompositionEnd={recall.inputMethod && (() => recall.setComposing?.(false))}
                    disabled={!running || limitReached}
                    placeholder={placeholder}
                    aria-label={showInputLabel ? undefined : inputLabel}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    maxLength={recall.limits.maxEntryChars + 1}
                    enterKeyHint="enter"
                    // 16 px: iOS zooms into a smaller field when it takes the focus
                    className="min-w-0 flex-1 text-base"
                />
                {/* a press must not take the focus from the field */}
                <Button type="submit" disabled={!running || limitReached} onMouseDown={(event) => event.preventDefault()}>{addLabel}</Button>
            </form>
            <p role="status" aria-live="polite" className="min-h-[1.25rem] text-sm text-muted-foreground">
                {recall.status === "ended"
                    ? <span>{endText}</span>
                    : limitReached
                        ? <span>{limitText}</span>
                        : recall.problem
                            ? <span>{problemText[recall.problem]}</span>
                            : recall.lastAdded
                                ? <><span>{addedText}</span><span lang={wordLang}>{recall.lastAdded}</span></>
                                : null}
            </p>
            {/* a long list scrolls in its own area: the field and "Add" stay in view (v0.15.1).
                The padding (offset by the negative margin, so nothing moves) leaves
                room inside the scroll area for the remove buttons' hit areas */}
            <ul className="-mx-1 -my-2 flex max-h-[40vh] flex-wrap content-start gap-2 overflow-y-auto overscroll-contain px-1 py-2" aria-label={listLabel}>
                {recall.chips.map((chip, index) => (
                    <li key={chip.normalized} className="flex max-w-full items-center gap-1 rounded-full border border-border bg-muted px-3 py-1 text-sm font-medium">
                        <span id={`${idPrefix}-${index}`} lang={wordLang} className="min-w-0 break-all">{chip.text}</span>
                        {running && (
                            // the icon stays small; an invisible 44 x 44 px area centred
                            // on it takes the tap (a mistyped word on a phone)
                            <button type="button" aria-label={removeLabel} aria-describedby={`${idPrefix}-${index}`} title={removeLabel} onClick={() => recall.remove(chip.normalized)} className="relative shrink-0 rounded-full p-0.5 text-muted-foreground after:absolute after:left-1/2 after:top-1/2 after:h-11 after:w-11 after:-translate-x-1/2 after:-translate-y-1/2 after:content-[''] hover:text-foreground" data-recall-remove="">
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    )
}
