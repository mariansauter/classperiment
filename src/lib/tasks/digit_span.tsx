"use client"

// Digit span: forward and backward immediate memory span. Two protocols:
// - Sequences / Length = 2 (task version 2.0, new in v0.13.1, experimental):
//   two different sequences at every length, a direction ends after two
//   misses at one length, each direction starts with a short practice. This
//   file. Sequences and scoring: digitSpanLogic.ts (unit-tested).
// - Sequences / Length = 1 (task version 1.0): the protocol the task always
//   had, unchanged in digit_span_legacy.tsx. Sessions and lesson links from
//   before v0.13.1 (config with maxSpan) run it.
// Settings, timing and versions: taskMetadata.ts.

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { cn } from "@/lib/utils"
import { TaskNode } from "./registry"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { reportPracticeEnded } from "./taskPractice"
import { getPracticeFeedbackMs, PracticeBadge, PracticeFeedback, PracticeFeedbackAnnouncer, type PracticeFeedbackOutcome } from "./practice"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { DIGIT_SPAN_DEFAULT_CONFIG, DIGIT_SPAN_TASK_VERSION, DS_TIMING, validateDigitSpanConfig, type DigitSpanSettings } from "./taskMetadata"
import {
    buildDirectionOrder,
    computeDigitSpanSummary,
    DS_ALL_PRACTICE_SEQUENCES,
    DS_PRACTICE_SEQUENCES,
    DS_PRESENTATION,
    expectedResponse,
    generateDigitSequence,
    getMaxLength,
    getStartLength,
    isTwoSequenceProtocol,
    maxSequencesOfDirection,
    runsDirection,
    sameSequence,
    type DigitSpanDirection,
    type DigitSpanSummary,
    type DigitSpanTrial,
    parseByLength
} from "./digitSpanLogic"
import {
    computeLegacyDigitSpanSummary,
    LegacyDigitSpanInstructions,
    LegacyDigitSpanRunner,
    LegacyDigitSpanSummaryView,
    type LegacyDigitSpanSummary,
    type LegacyDigitSpanTrial
} from "./digit_span_legacy"
import { keyToken } from "@/lib/keys"

export type { DigitSpanSettings as DigitSpanConfig } from "./taskMetadata"
export type { DigitSpanSummary, DigitSpanTrial } from "./digitSpanLogic"

type AnyTrial = DigitSpanTrial | LegacyDigitSpanTrial
type AnySummary = DigitSpanSummary | LegacyDigitSpanSummary

const DIGIT_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"]
const DIRECTION_LABEL: Record<DigitSpanDirection, string> = { forward: "Forward", backward: "Backward" }
const PRACTICE_REMINDER: Record<DigitSpanDirection, string> = {
    forward: "Same order as shown.",
    backward: "Reverse order: the last digit first."
}

// the settings of the one-sequence protocol (1.0): its own longest length
const legacyConfigOf = (settings: DigitSpanSettings) => ({ maxSpan: settings.maxSpan, responseTimeoutMs: settings.responseTimeoutMs })

// ---------------------------------------------------------------- instructions

const InstructionsComp = ({ config }: { config: DigitSpanSettings }) => {
    const settings = validateDigitSpanConfig(config)
    const isTouchDevice = useTouchDevice()
    if (!isTwoSequenceProtocol(settings)) return <LegacyDigitSpanInstructions config={legacyConfigOf(settings)} />

    const forward = runsDirection("forward", settings)
    const backward = runsDirection("backward", settings)
    const total = maxSequencesOfDirection("forward", settings) + maxSequencesOfDirection("backward", settings)

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Digit Memory Span</h3>
            <p>You will see short digit sequences, one digit at a time. Remember the digits and their order.</p>
            {isTouchDevice
                ? <p>When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.</p>
                : <p>When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.</p>}
            <p>When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.</p>
            {forward && backward
                ? <p>In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.</p>
                : forward
                    ? <p>You enter the digits in the same order. A short practice sequence comes first.</p>
                    : <p>You enter the digits in reverse order. A short practice sequence comes first.</p>}
            <p className="mt-4 text-sm italic text-muted-foreground"><span>Total sequences: up to </span>{total}</p>
        </div>
    )
}

// ---------------------------------------------------------------- runner (two sequences per length)

type RunnerPhase =
    | "GET_READY"
    | "BLOCK_INTRO"
    | "HINT"
    | "FIXATION"
    | "PRESENT"
    | "RESPONSE"
    | "FEEDBACK"
    | "BLOCK_READY"
    | "TIMEOUT_NOTE"
    | "ITI"
    | "PAUSED"
    | "RESUME_NOTE"
    | "COMPLETE"

interface CurrentSequence {
    mode: DigitSpanDirection
    length: number
    attempt: number
    sequence: number[]
    isPractice: boolean
    // which of the fixed practice sequences (0 first, 1 retry)
    practiceRound: number
    replaced: boolean
}

// what follows the pause after a sequence
type NextStep =
    | { kind: "sequence"; mode: DigitSpanDirection; length: number; attempt: number }
    | { kind: "block"; index: number }
    | { kind: "complete" }

// what happens when a hidden page is visible again
type Pending =
    | { kind: "resume"; phase: RunnerPhase }
    | { kind: "restartPractice" }
    | { kind: "replace" }
    | { kind: "endDirection" }

const stepKey = (current: CurrentSequence | null) =>
    current ? `${current.mode}-${current.length}-${current.attempt}-${current.isPractice}-${current.practiceRound}-${current.replaced}` : ""

// a button that takes the focus when it appears (the next step is one key away)
const FocusedButton = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => {
    const ref = useRef<HTMLButtonElement>(null)
    useEffect(() => {
        ref.current?.focus()
    }, [])
    return <Button ref={ref} type="button" size="lg" onClick={onClick}>{children}</Button>
}

// "Practice complete." with the button that starts the scored sequences of
// the direction; the practice label of the page frame goes off here
const BlockReady = ({ onStart }: { onStart: () => void }) => {
    useEffect(() => {
        reportPracticeEnded()
    }, [])
    return (
        <div className="space-y-4 text-center">
            <h2 className="text-2xl font-bold">Practice complete.</h2>
            <FocusedButton onClick={onStart}>Start this direction</FocusedButton>
        </div>
    )
}

// keypad buttons must not take the focus on a click: Enter then submits the
// entry instead of pressing the clicked key again
const keepFocus = (event: React.MouseEvent) => event.preventDefault()

const TwoSequenceRunner = ({ settings, assignedFirst, onComplete }: { settings: DigitSpanSettings; assignedFirst?: string; onComplete: (trials: DigitSpanTrial[]) => void }) => {
    // the order of the directions stays fixed for the whole run: the one the
    // server assigned, or drawn here
    const [blocks] = useState(() => buildDirectionOrder(settings, Math.random, assignedFirst))
    const [blockIndex, setBlockIndex] = useState(0)
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [current, setCurrent] = useState<CurrentSequence | null>(null)
    // even steps show a digit, odd steps the blank after it
    const [presentStep, setPresentStep] = useState(0)
    const [response, setResponse] = useState<number[]>([])
    const [inputNote, setInputNote] = useState<"empty" | "full" | null>(null)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const [resumeNote, setResumeNote] = useState<"replace" | "end">("replace")
    const trialsRef = useRef<DigitSpanTrial[]>([])
    const usedRef = useRef<number[][]>([])
    const responseRef = useRef<number[]>([])
    const responseStartRef = useRef(0)
    const deadlineRef = useRef(0)
    const answeredRef = useRef("")
    const interruptionsRef = useRef<Record<DigitSpanDirection, number>>({ forward: 0, backward: 0 })
    const pendingRef = useRef<Pending | null>(null)
    const nextRef = useRef<NextStep>({ kind: "complete" })
    const phaseRef = useRef<RunnerPhase>("GET_READY")
    const currentRef = useRef<CurrentSequence | null>(null)
    const onCompleteRef = useRef(onComplete)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    useEffect(() => {
        responseRef.current = response
    }, [response])
    useEffect(() => {
        phaseRef.current = phase
    }, [phase])
    useEffect(() => {
        currentRef.current = current
    }, [current])

    const finishRun = useCallback(() => {
        setPhase("COMPLETE")
        onCompleteRef.current(trialsRef.current)
    }, [])

    const beginSequence = useCallback((mode: DigitSpanDirection, length: number, attempt: number, isPractice: boolean, practiceRound = 0, replaced = false) => {
        const sequence = isPractice
            ? [...DS_PRACTICE_SEQUENCES[mode][practiceRound]]
            // never a sequence shown before, a practice sequence of either
            // direction, or the reverse of one of them
            : generateDigitSequence(length, Math.random, [...usedRef.current, ...DS_ALL_PRACTICE_SEQUENCES])
        if (!isPractice) usedRef.current = [...usedRef.current, sequence]
        setCurrent({ mode, length: sequence.length, attempt, sequence, isPractice, practiceRound, replaced })
        setResponse([])
        responseRef.current = []
        setInputNote(null)
        setPresentStep(0)
        answeredRef.current = ""
        setPhase("HINT")
    }, [])

    const startBlock = useCallback((index: number) => {
        if (!blocks[index]) {
            finishRun()
            return
        }
        setBlockIndex(index)
        setPhase("BLOCK_INTRO")
    }, [blocks, finishRun])

    // after a direction: the next one, or the end
    const afterDirection = useCallback(() => {
        nextRef.current = blockIndex + 1 < blocks.length ? { kind: "block", index: blockIndex + 1 } : { kind: "complete" }
    }, [blockIndex, blocks.length])

    const finalize = useCallback((options: { timeout?: boolean; gaveUp?: boolean }) => {
        const sequence = currentRef.current
        if (!sequence) return
        const key = stepKey(sequence)
        // a tap racing the timeout, or two Enter presses in one task, finalize once
        if (answeredRef.current === key) return
        answeredRef.current = key

        const answered = options.gaveUp ? [] : responseRef.current
        const trial: DigitSpanTrial = {
            trialIndex: trialsRef.current.length,
            mode: sequence.mode,
            sequence: sequence.sequence,
            response: answered,
            correct: !options.gaveUp && sameSequence(answered, expectedResponse(sequence.mode, sequence.sequence)),
            rtMs: options.timeout ? settings.responseTimeoutMs : Math.round(performance.now() - responseStartRef.current),
            timeout: options.timeout === true,
            attempt: sequence.attempt,
            isPractice: sequence.isPractice,
            gaveUp: options.gaveUp === true,
            interrupted: false,
            replaced: sequence.replaced,
            timestampIso: new Date().toISOString()
        }
        trialsRef.current = [...trialsRef.current, trial]

        if (sequence.isPractice) {
            setFeedback(trial.timeout ? "timeout" : trial.correct ? "correct" : "wrong")
            setPhase("FEEDBACK")
            return
        }

        // the second sequence of a length always comes; after it, one correct
        // sequence goes up a length, two misses end the direction
        const max = getMaxLength(sequence.mode, settings)
        if (sequence.attempt < 2) {
            nextRef.current = { kind: "sequence", mode: sequence.mode, length: sequence.length, attempt: sequence.attempt + 1 }
        } else {
            const atLength = trialsRef.current.filter((entry) => !entry.isPractice && !entry.interrupted && entry.mode === sequence.mode && entry.sequence.length === sequence.length)
            if (atLength.some((entry) => entry.correct) && sequence.length < max) {
                nextRef.current = { kind: "sequence", mode: sequence.mode, length: sequence.length + 1, attempt: 1 }
            } else {
                afterDirection()
            }
        }
        setPhase(options.timeout ? "TIMEOUT_NOTE" : "ITI")
    }, [afterDirection, settings])

    // The page is hidden. A sequence that was being shown or answered is
    // technically invalid: it is recorded as interrupted, and on return a new
    // sequence of the same length replaces it once; a second interruption in
    // the same direction ends that direction as incomplete. Every timer stops
    // until the page is visible again.
    const interrupt = useCallback(() => {
        const phaseNow = phaseRef.current
        const sequence = currentRef.current
        if (phaseNow === "PAUSED" || phaseNow === "COMPLETE" || phaseNow === "BLOCK_INTRO" || phaseNow === "BLOCK_READY") return
        if ((phaseNow === "HINT" || phaseNow === "FIXATION" || phaseNow === "PRESENT" || phaseNow === "RESPONSE") && sequence) {
            if (sequence.isPractice) {
                pendingRef.current = { kind: "restartPractice" }
            } else {
                answeredRef.current = stepKey(sequence)
                trialsRef.current = [...trialsRef.current, {
                    trialIndex: trialsRef.current.length,
                    mode: sequence.mode,
                    sequence: sequence.sequence,
                    response: phaseNow === "RESPONSE" ? responseRef.current : [],
                    correct: false,
                    rtMs: 0,
                    timeout: false,
                    attempt: sequence.attempt,
                    isPractice: false,
                    gaveUp: false,
                    interrupted: true,
                    replaced: sequence.replaced,
                    timestampIso: new Date().toISOString()
                }]
                interruptionsRef.current[sequence.mode] += 1
                pendingRef.current = interruptionsRef.current[sequence.mode] >= 2 ? { kind: "endDirection" } : { kind: "replace" }
            }
        } else {
            pendingRef.current = { kind: "resume", phase: phaseNow }
        }
        setPhase("PAUSED")
    }, [])

    const resume = useCallback(() => {
        const pending = pendingRef.current
        const sequence = currentRef.current
        pendingRef.current = null
        if (!pending) return
        if (pending.kind === "resume") {
            setPhase(pending.phase)
        } else if (pending.kind === "restartPractice" && sequence) {
            beginSequence(sequence.mode, 0, 1, true, sequence.practiceRound)
        } else if (pending.kind === "replace" && sequence) {
            nextRef.current = { kind: "sequence", mode: sequence.mode, length: sequence.length, attempt: sequence.attempt }
            setResumeNote("replace")
            setPhase("RESUME_NOTE")
        } else if (pending.kind === "endDirection") {
            afterDirection()
            setResumeNote("end")
            setPhase("RESUME_NOTE")
        }
    }, [afterDirection, beginSequence])

    useEffect(() => {
        const onVisibility = () => {
            if (document.hidden) interrupt()
            else if (phaseRef.current === "PAUSED") resume()
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [interrupt, resume])

    const submit = useCallback(() => {
        if (phaseRef.current !== "RESPONSE") return
        // a digit or "I do not remember"; an empty Enter keeps the entry open
        if (responseRef.current.length === 0) {
            setInputNote("empty")
            return
        }
        finalize({})
    }, [finalize])

    const addDigit = useCallback((digit: number) => {
        const sequence = currentRef.current
        if (phaseRef.current !== "RESPONSE" || !sequence) return
        if (responseRef.current.length >= sequence.length) return
        const next = [...responseRef.current, digit]
        responseRef.current = next
        setResponse(next)
        setInputNote(next.length >= sequence.length ? "full" : null)
    }, [])

    const deleteDigit = useCallback(() => {
        if (phaseRef.current !== "RESPONSE") return
        const next = responseRef.current.slice(0, -1)
        responseRef.current = next
        setResponse(next)
        setInputNote(null)
    }, [])

    useEffect(() => {
        if (phase !== "RESPONSE") return
        const keydown = (event: KeyboardEvent) => {
            if (typeof event.key !== "string" || event.ctrlKey || event.metaKey || event.altKey) return
            const token = keyToken(event)
            if (token !== null && /^\d$/.test(token)) {
                event.preventDefault()
                if (!event.repeat) addDigit(Number(token))
            } else if (token === "backspace") {
                event.preventDefault()
                if (!event.repeat) deleteDigit()
            } else if (token === "enter") {
                // a button reached with Tab keeps its Enter
                if (event.target instanceof HTMLElement && event.target.closest("button")) return
                event.preventDefault()
                if (!event.repeat) submit()
            }
        }
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [addDigit, deleteDigit, phase, submit])

    const currentKey = stepKey(current)

    // the timers of the run; none runs while the page is hidden (PAUSED)
    useEffect(() => {
        if (phase === "GET_READY") {
            const timer = setTimeout(() => startBlock(0), DS_TIMING.GET_READY_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "HINT") {
            const timer = setTimeout(() => (document.hidden ? interrupt() : setPhase("FIXATION")), DS_TIMING.HINT_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "FIXATION") {
            const timer = setTimeout(() => (document.hidden ? interrupt() : setPhase("PRESENT")), DS_PRESENTATION.fixationMs)
            return () => clearTimeout(timer)
        }
        if (phase === "FEEDBACK") {
            const timer = setTimeout(() => {
                const sequence = currentRef.current
                if (!sequence) return
                if (feedback === "correct" || sequence.practiceRound >= DS_TIMING.PRACTICE_RETRIES) setPhase("BLOCK_READY")
                else beginSequence(sequence.mode, 0, 1, true, sequence.practiceRound + 1)
            }, getPracticeFeedbackMs(feedback))
            return () => clearTimeout(timer)
        }
        if (phase === "TIMEOUT_NOTE") {
            const timer = setTimeout(() => setPhase("ITI"), DS_TIMING.TIMEOUT_NOTE_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "RESUME_NOTE") {
            const timer = setTimeout(() => setPhase("ITI"), DS_TIMING.RESUME_NOTE_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "ITI") {
            const timer = setTimeout(() => {
                const next = nextRef.current
                if (next.kind === "sequence") {
                    const replacing = currentRef.current && !currentRef.current.isPractice
                        && trialsRef.current.length > 0
                        && trialsRef.current[trialsRef.current.length - 1].interrupted
                        && next.mode === currentRef.current.mode && next.length === currentRef.current.length && next.attempt === currentRef.current.attempt
                    beginSequence(next.mode, next.length, next.attempt, false, 0, Boolean(replacing))
                } else if (next.kind === "block") {
                    startBlock(next.index)
                } else {
                    finishRun()
                }
            }, DS_TIMING.ITI_MS)
            return () => clearTimeout(timer)
        }
    }, [beginSequence, feedback, finishRun, interrupt, phase, startBlock])

    // the digits: each on for DIGIT_MS, then a blank for BLANK_MS, also after the last
    useEffect(() => {
        if (phase !== "PRESENT" || !current) return
        if (presentStep >= current.sequence.length * 2) {
            responseStartRef.current = performance.now()
            deadlineRef.current = responseStartRef.current + settings.responseTimeoutMs
            setPhase("RESPONSE")
            return
        }
        const timer = setTimeout(() => (document.hidden ? interrupt() : setPresentStep((step) => step + 1)), presentStep % 2 === 0 ? DS_PRESENTATION.digitMs : DS_PRESENTATION.blankMs)
        return () => clearTimeout(timer)
    }, [current, interrupt, phase, presentStep, settings.responseTimeoutMs])

    // the response clock runs from the end of the digits to the deadline;
    // corrections never move it
    useEffect(() => {
        if (phase !== "RESPONSE") return
        const timer = setTimeout(() => finalize({ timeout: true }), Math.max(0, deadlineRef.current - performance.now()))
        return () => clearTimeout(timer)
        // currentKey: one timer per sequence
    }, [currentKey, finalize, phase])

    const mode = blocks[blockIndex]
    if (phase === "COMPLETE" || !mode) return null
    if (phase === "GET_READY") return <div className="text-2xl font-bold">Get Ready...</div>
    if (phase === "PAUSED") return <div className="text-lg text-muted-foreground" data-ds-phase={phase}>Paused.</div>

    if (phase === "RESUME_NOTE") {
        return (
            <div role="status" className="max-w-xl text-center text-lg font-semibold" data-ds-phase={phase}>
                {resumeNote === "replace"
                    ? "The sequence was interrupted. A new sequence of the same length follows."
                    : "The sequence was interrupted again. This direction ends here."}
            </div>
        )
    }

    if (phase === "BLOCK_INTRO") {
        return (
            <div className="w-full max-w-xl space-y-4 text-center" data-ds-phase={phase} data-ds-mode={mode}>
                <div className="text-sm font-bold uppercase tracking-[0.25em] text-muted-foreground">{DIRECTION_LABEL[mode]}</div>
                <p className="text-xl font-semibold">
                    {mode === "forward"
                        ? "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8."
                        : "Enter the digits in reverse order. Example: 6–2 becomes 2–6."}
                </p>
                <p className="text-muted-foreground">First a practice sequence. It is not scored.</p>
                <FocusedButton onClick={() => beginSequence(mode, 0, 1, true, 0)}>Start practice</FocusedButton>
            </div>
        )
    }

    if (phase === "BLOCK_READY") {
        // a held Enter (the last submit) must not press the focused button
        return (
            <div onKeyDownCapture={(event) => { if (event.repeat) event.preventDefault() }} data-ds-phase={phase} data-ds-mode={mode}>
                <BlockReady onStart={() => beginSequence(mode, getStartLength(mode), 1, false)} />
            </div>
        )
    }

    if (!current) return null
    const directionLabel = DIRECTION_LABEL[current.mode]
    const digit = phase === "PRESENT" && presentStep % 2 === 0 && presentStep / 2 < current.sequence.length ? current.sequence[presentStep / 2] : null

    return (
        <div className="flex w-full max-w-3xl flex-col items-center" data-ds-phase={phase} data-ds-mode={current.mode} data-ds-length={current.length} data-ds-attempt={current.attempt} data-ds-practice={current.isPractice ? "1" : undefined}>
            {current.isPractice && <PracticeBadge />}
            <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={PRACTICE_REMINDER[current.mode]} />

            {phase === "HINT" && (
                <div className="text-center text-4xl font-black">{current.mode === "forward" ? "Recall forward" : "Recall backward"}</div>
            )}

            {phase === "FIXATION" && <div className="text-6xl font-black" aria-hidden="true">+</div>}

            {phase === "PRESENT" && (
                <div className="space-y-4 text-center">
                    <div className="text-sm font-bold uppercase tracking-[0.25em] text-muted-foreground">{directionLabel}</div>
                    <div className="font-mono text-[7rem] font-black [@media(orientation:portrait)]:text-[min(7rem,26vw)] [@media(max-height:480px)]:text-[5rem]">
                        {digit === null ? "" : digit}
                    </div>
                </div>
            )}

            {phase === "FEEDBACK" && <PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER[current.mode]} />}

            {phase === "TIMEOUT_NOTE" && (
                <div role="status" className="text-center text-lg font-semibold">Time is up; response recorded.</div>
            )}

            {(phase === "RESPONSE" || phase === "ITI") && (
                <div className={cn("w-full space-y-3 sm:space-y-5 [@media(max-height:480px)]:space-y-1.5", phase === "ITI" && "invisible")}>
                    <div className="text-center">
                        <div className="text-sm font-bold uppercase tracking-[0.25em] text-muted-foreground">{directionLabel}</div>
                        <div className="mt-1 text-xl font-black sm:mt-2 sm:text-2xl [@media(max-height:480px)]:mt-0 [@media(max-height:480px)]:text-lg">Enter the entire sequence</div>
                    </div>

                    <div className="flex min-h-[56px] items-center justify-center rounded-2xl border bg-card/50 px-4 py-2 sm:min-h-[80px] sm:py-5 [@media(max-height:480px)]:min-h-[40px] [@media(max-height:480px)]:py-1">
                        <div className="font-mono text-2xl tracking-[0.22em] sm:text-4xl sm:tracking-[0.35em] [@media(max-height:480px)]:text-2xl">
                            {response.map((entry) => entry.toString()).join(" ")}
                            {response.length < current.length && <span className="opacity-40">_</span>}
                        </div>
                    </div>

                    <div className="grid grid-cols-5 gap-2 sm:gap-3 [@media(max-height:480px)]:gap-1.5">
                        {DIGIT_KEYS.map((key) => (
                            <Button key={key} type="button" variant="outline" className="h-11 px-2 text-base font-black sm:h-12 sm:text-lg [@media(max-height:480px)]:h-9" onMouseDown={keepFocus} onClick={() => addDigit(Number(key))}>
                                {key}
                            </Button>
                        ))}
                        <Button type="button" variant="outline" className="col-span-2 h-11 px-2 text-sm font-bold sm:h-12 [@media(max-height:480px)]:h-9" onMouseDown={keepFocus} onClick={deleteDigit}>
                            Delete last digit
                        </Button>
                        <Button type="button" className="col-span-3 h-11 px-2 text-sm font-bold sm:h-12 [@media(max-height:480px)]:h-9" onMouseDown={keepFocus} onClick={submit}>
                            Submit
                        </Button>
                    </div>

                    <div className="flex flex-col items-center gap-1 [@media(max-height:480px)]:flex-row [@media(max-height:480px)]:justify-center [@media(max-height:480px)]:gap-3">
                        <Button type="button" variant="ghost" className="h-9 text-sm text-muted-foreground" onMouseDown={keepFocus} onClick={() => finalize({ gaveUp: true })}>
                            I do not remember
                        </Button>
                        {/* mounted all the time: a note that appears with its text is often not announced */}
                        <div role="status" className="min-h-5 text-center text-sm text-muted-foreground">
                            {inputNote === "empty" && "Enter a sequence or choose I do not remember."}
                            {inputNote === "full" && "Sequence complete – submit now or correct it."}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

const RunnerComp = ({ config, assignment, onComplete }: { config: DigitSpanSettings; assignment?: Record<string, string>; onComplete: (trials: AnyTrial[]) => void }) => {
    // the runner receives the session's raw config
    const settings = useMemo(() => validateDigitSpanConfig(config), [config])
    if (!isTwoSequenceProtocol(settings)) {
        return <LegacyDigitSpanRunner config={legacyConfigOf(settings)} onComplete={onComplete as (trials: LegacyDigitSpanTrial[]) => void} />
    }
    return <TwoSequenceRunner settings={settings} assignedFirst={assignment?.directionOrder} onComplete={onComplete as (trials: DigitSpanTrial[]) => void} />
}

const PreviewComp = () => (
    <div className="flex w-full max-w-sm items-center justify-center gap-4">
        <div className="text-center">
            <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground">Forward</div>
            <div className="font-mono text-5xl font-black">7</div>
        </div>
        <span aria-hidden="true" className="text-xl text-muted-foreground/60">→</span>
        <div className="grid grid-cols-3 gap-1.5">
            {["1", "2", "3"].map((key) => (
                <div key={key} className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-base font-black">
                    {key}
                </div>
            ))}
        </div>
    </div>
)

// ---------------------------------------------------------------- summary

// the span of a direction as students see it: "below 3" when no sequence of
// the first length was correct, "at least 9" at the longest length
function spanValue(span: number | null | undefined, belowStart: boolean | undefined, ceilingPct: number | null | undefined, start: number): React.ReactNode {
    if (belowStart) return <><span>below </span>{start}</>
    if (typeof span === "number" && Number.isFinite(span)) {
        return ceilingPct === 100 ? <><span>at least </span>{formatMetric(span)}</> : formatMetric(span)
    }
    return NO_VALUE
}

function spanSub(presented: number | null | undefined, complete: boolean | undefined, ceilingPct: number | null | undefined, belowStart: boolean | undefined): string | undefined {
    if (presented === null) return "not administered"
    if (complete === false) return "incomplete: provisional"
    if (ceilingPct === 100) return "longest length mastered"
    if (belowStart) return "no sequence correct"
    return undefined
}

// one direction's correct sequences per length: "3: 2/2 · 4: 1/2"
const ByLengthLine = ({ prefix, value }: { prefix: "forward" | "backward"; value: string | null | undefined }) => {
    const rows = parseByLength(value)
    if (rows.length === 0) return null
    return (
        <span className="block">
            {prefix === "forward" ? <span>Forward: </span> : <span>Backward: </span>}
            <span className="font-mono">{rows.map((row) => `${row.length}: ${row.correct}/${row.presented}`).join(" · ")}</span>
        </span>
    )
}

const TwoSequenceSummaryView = ({ summary }: { summary: DigitSpanSummary }) => {
    // class aggregates can lack any field: everything goes through formatMetric
    const values = summary as Partial<DigitSpanSummary>
    const counts = (correct: number | null | undefined, presented: number | null | undefined) =>
        typeof correct === "number" && typeof presented === "number" ? <><span className="font-mono">{formatMetric(correct)}</span><span> of </span><span className="font-mono">{formatMetric(presented)}</span></> : NO_VALUE
    const total = (a: number | null | undefined, b: number | null | undefined) => (typeof a === "number" ? a : 0) + (typeof b === "number" ? b : 0)

    return (
        <SummaryGrid>
            <SummaryTile label="Forward Span" value={spanValue(values.forwardSpan, values.forwardBelowStart, values.forwardCeilingPct, 3)} sub={spanSub(values.forwardPresented, values.forwardComplete, values.forwardCeilingPct, values.forwardBelowStart)} emphasis />
            <SummaryTile label="Backward Span" value={spanValue(values.backwardSpan, values.backwardBelowStart, values.backwardCeilingPct, 2)} sub={spanSub(values.backwardPresented, values.backwardComplete, values.backwardCeilingPct, values.backwardBelowStart)} emphasis />
            {/* two counts of equal rank: small stacked lines instead of one big value */}
            <SummaryTile
                label="Correct Sequences"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block"><span>Forward: </span>{counts(values.forwardCorrect, values.forwardPresented)}</span>
                        <span className="block"><span>Backward: </span>{counts(values.backwardCorrect, values.backwardPresented)}</span>
                    </span>
                }
            />
            <SummaryTile
                label="Correct by Length"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <ByLengthLine prefix="forward" value={values.forwardByLength} />
                        <ByLengthLine prefix="backward" value={values.backwardByLength} />
                    </span>
                }
            />
            <SummaryTile
                label="Timeouts and Replacements"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block"><span>Time ran out: </span>{total(values.forwardTimeouts, values.backwardTimeouts)}</span>
                        <span className="block"><span>Replaced sequences: </span>{total(values.forwardReplacements, values.backwardReplacements)}</span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}

const SummaryComp = ({ summary }: { summary: AnySummary }) => {
    if ((summary as Partial<DigitSpanSummary>).protocol === 2) return <TwoSequenceSummaryView summary={summary as DigitSpanSummary} />
    return <LegacyDigitSpanSummaryView summary={summary as LegacyDigitSpanSummary} />
}

export const digitSpanTask: TaskNode<DigitSpanSettings, AnyTrial, AnySummary> = {
    taskName: "digit_span",
    taskVersion: DIGIT_SPAN_TASK_VERSION,
    displayName: "Digit Memory Span",
    defaultConfig: { ...DIGIT_SPAN_DEFAULT_CONFIG },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    // the summary needs the settings (protocol, longest lengths): the pages
    // pass the session's config as the second argument
    computeSummary: (trials: AnyTrial[], meta?: { config?: unknown }) => {
        const settings = validateDigitSpanConfig(meta?.config)
        return isTwoSequenceProtocol(settings)
            ? computeDigitSpanSummary(trials as DigitSpanTrial[], settings)
            : computeLegacyDigitSpanSummary(trials as LegacyDigitSpanTrial[])
    },
    validateConfig: validateDigitSpanConfig
}
