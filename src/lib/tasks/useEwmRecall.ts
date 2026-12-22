"use client"
// The typed free recall of "Remembering a word list" (emotional_word_memory,
// v0.18.8): a task-local copy of the shared useFreeRecall
// (FreeRecallPanel.tsx), which stays unchanged for its other users. It
// returns the same FreeRecallControls, so the shared FreeRecallPanel renders
// it, and adds what this task's specification asks for:
// - several words separated by a comma, a semicolon or a line break are
//   single entries, on Enter or "Add" and for the field's text at the end
//   (emotionalWordMemoryLogic.ts splitEntryText); a paste with line breaks
//   keeps them apart (a single-line field would glue the words together);
//   a part with an inner space stays one refused entry;
// - a refused second entry of a word already in the list counts as a
//   repetition (the panel's line says so; nothing is added);
// - finishNow(): the early end after the student confirmed "Finish recall",
//   with the same capture of the field's text and the actual duration;
// - abandon(): the recall stops without a result ("End task" confirmed).
// One end per round, as in the shared hook: the countdown, finishNow() and
// abandon() can never end a round twice, so a word confirmed as the time
// runs out is taken exactly once.
import { useCallback, useEffect, useId, useRef, useState } from "react"

import type { FreeRecallControls, FreeRecallStatus, FreeRecallTypedEntry } from "./FreeRecallPanel"
import { checkEntry, FREE_RECALL_LIMITS, type FreeRecallEntryProblem, type FreeRecallLimits } from "./freeRecallLogic"
import { EWM_SEPARATOR, pastedText, splitEntryText } from "./emotionalWordMemoryLogic"

export interface EwmRecallOutcome {
    entries: FreeRecallTypedEntry[]
    // refused second entries of a word already in the list
    repetitions: number
    // parts of the field's text at the end that were not one word
    invalidRemainder: number
    // ms from begin() to the end (the planned duration at the time-up)
    recallMs: number
    endedEarly: boolean
}

export interface EwmRecallControls extends FreeRecallControls {
    // the student confirmed "Finish recall": ends the round now
    finishNow: () => void
    // "End task" confirmed: the round stops without a result
    abandon: () => void
}

export function useEwmRecall({ limits = FREE_RECALL_LIMITS, onEnd }: { limits?: FreeRecallLimits; onEnd: (outcome: EwmRecallOutcome) => void }): EwmRecallControls {
    const [status, setStatus] = useState<FreeRecallStatus>("idle")
    const [chips, setChips] = useState<{ text: string; normalized: string }[]>([])
    const [input, setInputState] = useState("")
    const [problem, setProblem] = useState<FreeRecallEntryProblem | null>(null)
    const [lastAdded, setLastAdded] = useState<string | null>(null)
    const [remainingMs, setRemainingMs] = useState(0)

    const typedRef = useRef<FreeRecallTypedEntry[]>([])
    const repetitionsRef = useRef(0)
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
    const statusRef = useRef<FreeRecallStatus>("idle")
    const onEndRef = useRef(onEnd)
    useEffect(() => {
        onEndRef.current = onEnd
    }, [onEnd])
    const limitsRef = useRef(limits)
    useEffect(() => {
        limitsRef.current = limits
    }, [limits])

    const setFieldText = (value: string) => {
        setInputState(value)
        inputValueRef.current = value
    }
    const changeStatus = (next: FreeRecallStatus) => {
        statusRef.current = next
        setStatus(next)
    }

    const reset = useCallback(() => {
        typedRef.current = []
        repetitionsRef.current = 0
        setChips([])
        setFieldText("")
        setProblem(null)
        setLastAdded(null)
        changeStatus("idle")
    }, [])

    const begin = useCallback((durationMs: number) => {
        roundRef.current += 1
        durationRef.current = durationMs
        startRef.current = performance.now()
        deadlineRef.current = startRef.current + durationMs
        setRemainingMs(durationMs)
        changeStatus("running")
    }, [])

    const setInput = useCallback((value: string) => {
        setFieldText(value)
        setProblem(null)
    }, [])

    // The parts of a text as entries, in order. A refused second entry counts
    // as a repetition; a part refused for another reason (several words, too
    // long, the limit) stays in the field with the parts after it, so the
    // student can correct it. Returns the text left for the field.
    const addParts = useCallback((text: string, atMs: number | null): string => {
        const parts = splitEntryText(text)
        let lastProblem: FreeRecallEntryProblem | null = null
        let added: string | null = null
        const kept: string[] = []
        for (const part of parts) {
            if (kept.length > 0) {
                kept.push(part)
                continue
            }
            const verdict = checkEntry(part, typedRef.current.map((entry) => entry.normalized), limitsRef.current)
            if (verdict.ok) {
                const at = atMs ?? Math.round(performance.now() - startRef.current)
                typedRef.current = [...typedRef.current, { normalized: verdict.normalized, atMs: at }]
                setChips((current) => [...current, { text: part, normalized: verdict.normalized }])
                added = part
                lastProblem = null
                continue
            }
            if (verdict.problem === "duplicate") {
                repetitionsRef.current += 1
                lastProblem = "duplicate"
                continue
            }
            if (verdict.problem === "empty") continue
            lastProblem = verdict.problem
            kept.push(part)
        }
        setProblem(lastProblem)
        setLastAdded(lastProblem === null ? added : null)
        return kept.join(", ")
    }, [])

    const submit = useCallback(() => {
        if (statusRef.current !== "running") return
        setFieldText(addParts(inputValueRef.current, null))
        // the field keeps the focus (and a phone its keyboard)
        focusInput()
    }, [addParts, focusInput])

    const remove = useCallback((normalized: string) => {
        typedRef.current = typedRef.current.filter((entry) => entry.normalized !== normalized)
        setChips((current) => current.filter((chip) => chip.normalized !== normalized))
        setProblem(null)
        setLastAdded(null)
        focusInput()
    }, [focusInput])

    // the round ends: the field's text is taken over (each part once; a part
    // of several words is only counted), then onEnd gets the entries
    const end = useCallback((early: boolean) => {
        if (endedRoundRef.current === roundRef.current || statusRef.current !== "running") return
        endedRoundRef.current = roundRef.current
        const recallMs = early ? Math.max(0, Math.round(performance.now() - startRef.current)) : durationRef.current
        let invalidRemainder = 0
        for (const part of splitEntryText(inputValueRef.current)) {
            const verdict = checkEntry(part, typedRef.current.map((entry) => entry.normalized), limitsRef.current)
            if (verdict.ok) {
                typedRef.current = [...typedRef.current, { normalized: verdict.normalized, atMs: recallMs }]
                setChips((current) => [...current, { text: part, normalized: verdict.normalized }])
            } else if (verdict.problem === "duplicate") {
                repetitionsRef.current += 1
            } else if (verdict.problem !== "empty") {
                invalidRemainder += 1
            }
        }
        setFieldText("")
        setProblem(null)
        setLastAdded(null)
        const entries = typedRef.current
        const repetitions = repetitionsRef.current
        typedRef.current = []
        repetitionsRef.current = 0
        changeStatus("ended")
        onEndRef.current({ entries, repetitions, invalidRemainder, recallMs, endedEarly: early })
    }, [])

    const finishNow = useCallback(() => end(true), [end])

    const abandon = useCallback(() => {
        endedRoundRef.current = roundRef.current
        typedRef.current = []
        repetitionsRef.current = 0
        setFieldText("")
        setProblem(null)
        setLastAdded(null)
        changeStatus("ended")
    }, [])

    // the field takes the focus once when the recall begins
    useEffect(() => {
        if (status === "running") focusInput()
    }, [focusInput, status])

    // the countdown: one interval from begin() to the end
    useEffect(() => {
        if (status !== "running") return
        const tick = setInterval(() => {
            const left = deadlineRef.current - performance.now()
            setRemainingMs(left)
            if (left <= 0) {
                clearInterval(tick)
                end(false)
            }
        }, 200)
        return () => clearInterval(tick)
    }, [end, status])

    // a paste with a separator (a comma, a semicolon, a line break): its
    // complete parts become entries at once and the last part stays in the
    // field (a single-line field would drop the line breaks and glue the
    // words together, and its length limit would cut a long paste)
    useEffect(() => {
        if (status !== "running") return
        const field = document.getElementById(inputId) as HTMLInputElement | null
        if (!field) return
        const onPaste = (event: ClipboardEvent) => {
            const text = event.clipboardData?.getData("text") ?? ""
            if (!EWM_SEPARATOR.test(text)) return
            event.preventDefault()
            const current = inputValueRef.current
            const from = field.selectionStart ?? current.length
            const to = field.selectionEnd ?? current.length
            const parts = `${current.slice(0, from)}${pastedText(text)}${current.slice(to)}`.split(EWM_SEPARATOR)
            const last = (parts.pop() ?? "").trim()
            const kept = addParts(parts.join(","), null)
            setFieldText(kept !== "" ? (last !== "" ? `${kept}, ${last}` : kept) : last)
        }
        field.addEventListener("paste", onPaste)
        return () => field.removeEventListener("paste", onPaste)
    }, [addParts, inputId, status])

    return { status, chips, input, problem, lastAdded, remainingMs, limits, inputId, reset, begin, setInput, submit, remove, finishNow, abandon }
}
