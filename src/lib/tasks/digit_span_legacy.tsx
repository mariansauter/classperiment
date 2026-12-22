"use client"

// Digit span, the one-sequence protocol (task version 1.0): the runner,
// instructions, tiles and scoring exactly as they were before v0.13.1. One
// sequence per length from 3 digits up to maxSpan, forward then backward,
// every length, 700 ms per digit; a timeout scores the sequence as wrong.
// Sessions and lesson links from before v0.13.1 (config with maxSpan) and new
// sessions with Sequences / Length = 1 run it; digit_span.tsx chooses.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { formatMetric } from "./summaryFormat"
import { useTouchDevice } from "@/lib/useTouchDevice"

import type { LegacyDigitSpanConfig, LegacyDigitSpanSummary, LegacyDigitSpanTrial } from "./digitSpanLegacyLogic"
import { keyToken } from "@/lib/keys"

export { computeLegacyDigitSpanSummary } from "./digitSpanLegacyLogic"
export type { LegacyDigitSpanConfig, LegacyDigitSpanSummary, LegacyDigitSpanTrial } from "./digitSpanLegacyLogic"

const DIGIT_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"]

function generateDigitSequence(length: number) {
    const sequence: number[] = []
    while (sequence.length < length) {
        const nextDigit = Math.floor(Math.random() * 10)
        if (sequence[sequence.length - 1] !== nextDigit) {
            sequence.push(nextDigit)
        }
    }
    return sequence
}

export const LegacyDigitSpanInstructions = ({ config }: { config: LegacyDigitSpanConfig }) => {
    const totalTrials = Math.max(0, (config.maxSpan - 2) * 2)
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Digit Memory Span</h3>
            <p>You will see short digit sequences one digit at a time.</p>
            <p>Some trials ask you to repeat them <strong>forward</strong>; others ask you to repeat them <strong>backward</strong>.</p>
            {isTouchDevice
                ? <p>After each sequence, enter the digits by tapping the on-screen keypad, then tap <strong>Submit</strong>.</p>
                : <p>After each sequence, enter the digits using the on-screen keypad or your number keys, then tap <strong>Submit</strong> or press <strong>Enter</strong>.</p>}
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {totalTrials}</p>
        </div>
    )
}

export const LegacyDigitSpanRunner = ({ config, onComplete }: { config: LegacyDigitSpanConfig; onComplete: (trials: LegacyDigitSpanTrial[]) => void }) => {
    const [phase, setPhase] = useState<"GET_READY" | "INSTRUCTION" | "PRESENT" | "RESPONSE" | "ITI" | "COMPLETE">("GET_READY")
    const [trials, setTrials] = useState<LegacyDigitSpanTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [presentationIndex, setPresentationIndex] = useState(0)
    const [responseDigits, setResponseDigits] = useState<number[]>([])
    const [responseStartTime, setResponseStartTime] = useState(0)
    const answeredTrialRef = useRef(-1)

    const trialPlan = useMemo(() => {
        const generated: Array<{ mode: "forward" | "backward"; sequence: number[] }> = []
        for (const mode of ["forward", "backward"] as const) {
            for (let length = 3; length <= config.maxSpan; length++) {
                generated.push({ mode, sequence: generateDigitSequence(length) })
            }
        }
        return generated
    }, [config.maxSpan])

    const currentPlan = trialPlan[currentTrialIdx]
    const expectedResponse = useMemo(() => (
        currentPlan
            ? (currentPlan.mode === "forward" ? currentPlan.sequence : [...currentPlan.sequence].reverse())
            : []
    ), [currentPlan])

    const finalizeTrial = useCallback((timeout: boolean) => {
        if (!currentPlan) return

        // Re-entrancy guard: React batches state updates from native listeners, so
        // multiple Enter keydowns / Submit taps (or one racing the timeout) within a
        // single event-loop task all see the stale phase === "RESPONSE". The ref is
        // set synchronously before any state update, making finalization idempotent
        // per trial.
        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        const trial: LegacyDigitSpanTrial = {
            trialIndex: currentTrialIdx,
            mode: currentPlan.mode,
            sequence: currentPlan.sequence,
            response: responseDigits,
            correct: !timeout && JSON.stringify(responseDigits) === JSON.stringify(expectedResponse),
            rtMs: timeout ? config.responseTimeoutMs : Math.round(performance.now() - responseStartTime),
            timeout,
            timestampIso: new Date().toISOString()
        }

        setTrials((previous) => [...previous, trial])

        if (currentTrialIdx >= trialPlan.length - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
            return
        }

        setResponseDigits([])
        setPresentationIndex(0)
        setPhase("ITI")
        setCurrentTrialIdx((previous) => previous + 1)
    }, [config.responseTimeoutMs, currentPlan, currentTrialIdx, expectedResponse, onComplete, responseDigits, responseStartTime, trialPlan.length, trials])

    const handleDigitInput = useCallback((digit: string) => {
        if (phase !== "RESPONSE") return
        if (responseDigits.length >= expectedResponse.length) return

        const parsed = Number(digit)
        if (!Number.isFinite(parsed)) return

        setResponseDigits((previous) => [...previous, parsed])
    }, [expectedResponse.length, phase, responseDigits.length])

    const handleResponseKey = useCallback((keyValue: string) => {
        if (phase !== "RESPONSE") return

        if (/^\d$/.test(keyValue)) {
            handleDigitInput(keyValue)
            return
        }

        if (keyValue === "backspace") {
            setResponseDigits((previous) => previous.slice(0, -1))
            return
        }

        if (keyValue === "enter") {
            finalizeTrial(false)
        }
    }, [finalizeTrial, handleDigitInput, phase])

    useEffect(() => {
        const keydown = (event: KeyboardEvent) => handleResponseKey(keyToken(event) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleResponseKey])

    useEffect(() => {
        if (phase === "GET_READY") {
            const timer = setTimeout(() => setPhase("INSTRUCTION"), 1000)
            return () => clearTimeout(timer)
        }

        if (phase === "INSTRUCTION") {
            const timer = setTimeout(() => setPhase("PRESENT"), 1200)
            return () => clearTimeout(timer)
        }

        if (phase === "PRESENT") {
            if (!currentPlan) return

            if (presentationIndex >= currentPlan.sequence.length) {
                const timer = setTimeout(() => {
                    setPhase("RESPONSE")
                    setResponseStartTime(performance.now())
                }, 300)
                return () => clearTimeout(timer)
            }

            const timer = setTimeout(() => setPresentationIndex((previous) => previous + 1), 700)
            return () => clearTimeout(timer)
        }

        if (phase === "RESPONSE") {
            const timer = setTimeout(() => finalizeTrial(true), config.responseTimeoutMs)
            return () => clearTimeout(timer)
        }

        if (phase === "ITI") {
            const timer = setTimeout(() => setPhase("INSTRUCTION"), 500)
            return () => clearTimeout(timer)
        }
    }, [config.responseTimeoutMs, currentPlan, finalizeTrial, phase, presentationIndex])

    if (!currentPlan) return null

    if (phase === "GET_READY") return <div className="text-2xl font-bold">Get Ready...</div>

    if (phase === "INSTRUCTION") {
        return (
            <div className="text-center space-y-4">
                <div className="text-sm uppercase tracking-[0.25em] text-muted-foreground font-bold">Next Trial</div>
                <div className="text-4xl font-black">{currentPlan.mode === "forward" ? "Repeat Forward" : "Repeat Backward"}</div>
                <div className="text-muted-foreground">Span length {currentPlan.sequence.length}</div>
            </div>
        )
    }

    if (phase === "PRESENT") {
        return (
            <div className="text-center space-y-4">
                <div className="text-sm uppercase tracking-[0.25em] text-muted-foreground font-bold">{currentPlan.mode === "forward" ? "Forward" : "Backward"}</div>
                <div className="text-[7rem] [@media(orientation:portrait)]:text-[min(7rem,26vw)] font-black font-mono">
                    {presentationIndex < currentPlan.sequence.length ? currentPlan.sequence[presentationIndex] : ""}
                </div>
            </div>
        )
    }

    if (phase === "RESPONSE") {
        return (
            <div className="w-full max-w-3xl space-y-3 sm:space-y-6">
                <div className="text-center">
                    <div className="text-sm uppercase tracking-[0.25em] text-muted-foreground font-bold">{currentPlan.mode === "forward" ? "Forward" : "Backward"}</div>
                    <div className="text-xl sm:text-2xl font-black mt-1 sm:mt-2">Enter the sequence</div>
                </div>

                <div className="flex min-h-[56px] sm:min-h-[88px] items-center justify-center rounded-2xl border bg-card/50 px-4 py-2 sm:py-6">
                    <div className="font-mono text-2xl tracking-[0.22em] sm:text-4xl sm:tracking-[0.35em]">
                        {responseDigits.map((digit) => digit.toString()).join(" ")}
                        {responseDigits.length < expectedResponse.length && <span className="opacity-40">_</span>}
                    </div>
                </div>

                <div className="grid grid-cols-5 gap-2 sm:gap-3">
                    {DIGIT_KEYS.map((digit) => (
                        <Button key={digit} type="button" variant="outline" className="h-11 px-2 text-base font-black sm:h-12 sm:text-lg" onClick={() => handleDigitInput(digit)}>
                            {digit}
                        </Button>
                    ))}
                    <Button type="button" variant="outline" className="col-span-2 h-11 px-2 text-sm font-bold sm:h-12" onClick={() => setResponseDigits((previous) => previous.slice(0, -1))}>
                        Delete
                    </Button>
                    <Button type="button" className="col-span-3 h-11 px-2 text-sm font-bold sm:h-12" onClick={() => finalizeTrial(false)}>
                        Submit
                    </Button>
                </div>
            </div>
        )
    }

    return null
}

export const LegacyDigitSpanSummaryView = ({ summary }: { summary: LegacyDigitSpanSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile label="Forward Span" value={formatMetric(summary.forwardSpan)} emphasis />
            <SummaryTile label="Backward Span" value={formatMetric(summary.backwardSpan)} emphasis />
            <SummaryTile label="Combined Span" value={formatMetric(summary.combinedSpan)} />
            {/* two values of equal rank: small stacked lines instead of one big value */}
            <SummaryTile
                label="Forward / Backward Accuracy"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Forward: <span className="font-mono">{formatMetric(summary.accForward, "%")}</span></span>
                        <span className="block">Backward: <span className="font-mono">{formatMetric(summary.accBackward, "%")}</span></span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}
