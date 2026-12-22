"use client"
import React, { useState, useEffect, useCallback, useRef } from "react"
import { TaskNode } from "./registry"
import { reportTaskProgress } from "./taskProgress"
import { formatMetric } from "./summaryFormat"
import {
    buildBlinkTrialPlan,
    computeBlinkSummary,
    FULL_STREAM_LENGTH,
    type BlinkStimulus,
    type BlinkSummary,
    type BlinkTrial
} from "./attentionalBlinkLogic"
import { clampPracticeTrials, PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import { useCoverPause } from "./useCoverPause"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { Button } from "@/components/ui/button"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface BlinkConfig {
    trialsPerLag: number
    rsvpRateMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

// trial and summary types, the trial plan and the scoring live in attentionalBlinkLogic.ts
export type { BlinkSummary, BlinkTrial } from "./attentionalBlinkLogic"

const BLINK_RESPONSE_DIGITS = [2, 3, 4, 5, 6, 7, 8, 9]

const InstructionsComp = ({ config }: { config: BlinkConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Attentional Blink</h3>
            <p>You will see a rapid stream of letters appearing one by one in the center of the screen.</p>
            <p>Hidden inside this stream of letters are <strong>TWO NUMBERS (digits from 2-9)</strong>.</p>
            <p>Your task is to identify and remember these two numbers.</p>
            <p>{isTouchDevice ? "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad." : "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad."}</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex flex-col justify-center mt-4 shadow-inner text-center">
                <div className="font-bold border-b border-primary/20 pb-1 mb-2">Example</div>
                <div className="font-mono text-xl tracking-[0.2em] font-black text-muted-foreground">
                    X K R <span className="text-primary">4</span> L <span className="text-primary">7</span> T M P
                </div>
                <div className="text-sm mt-2 font-medium">{isTouchDevice ? "You would enter the numbers " : "You would type the numbers "}<span className="font-mono bg-muted px-1">4</span> and <span className="font-mono bg-muted px-1">7</span> at the end of the trial.</div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {config.trialsPerLag * 3}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "RSVP" | "RESPONSE1" | "RESPONSE2" | "PRACTICE_TRANSITION" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the trial at
// currentTrialIdx starts again from its "Get Ready": the whole stream runs
// again with the same items, and a first digit already entered is dropped
// (the trial is recorded only after the second digit). The
// practice-complete screen and the end hold.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "RSVP", "RESPONSE1", "RESPONSE2"]

const RunnerComp = ({ config, onComplete }: { config: BlinkConfig, onComplete: (trials: BlinkTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<BlinkTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)

    // RSVP Rendering state
    const [rsvpIndex, setRsvpIndex] = useState(0)

    // Response state
    const [resp1, setResp1] = useState<number | null>(null)

    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => {
        setRsvpIndex(0)
        setResp1(null)
        setPhase("GET_READY")
    })

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    // Practice streams first, then the scored ones (attentionalBlinkLogic.ts)
    const [stimuli, setStimuli] = useState<BlinkStimulus[]>([])

    useEffect(() => {
        setStimuli(buildBlinkTrialPlan(config.trialsPerLag, practiceCount))
    }, [config.trialsPerLag, practiceCount])

    const totalTrials = stimuli.length

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or taps) within one event-loop task all see the stale
    // phase === "RESPONSE2". The ref is set synchronously before any state
    // update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    // RSVP Loop
    useEffect(() => {
        // covered: no timer; the restart shows the stream again from its start
        if (paused) return
        if (phase === "RSVP") {
            if (rsvpIndex >= FULL_STREAM_LENGTH) {
                setPhase("RESPONSE1")
                return
            }

            const timer = setTimeout(() => {
                setRsvpIndex(prev => prev + 1)
            }, config.rsvpRateMs)

            return () => clearTimeout(timer)
        }
    }, [phase, paused, rsvpIndex, config.rsvpRateMs])

    const handleInput = useCallback((keyVal: string) => {
        if (phase !== "RESPONSE1" && phase !== "RESPONSE2") return
        if (isPaused()) return

        const num = parseInt(keyVal)
        if (isNaN(num) || !BLINK_RESPONSE_DIGITS.includes(num)) return

        if (phase === "RESPONSE1") {
            setResp1(num)
            setPhase("RESPONSE2")
        } else if (phase === "RESPONSE2") {
            if (answeredTrialRef.current === currentTrialIdx) return
            answeredTrialRef.current = currentTrialIdx

            const stim = stimuli[currentTrialIdx]
            const t1Correct = resp1 === stim.t1
            const t2Correct = num === stim.t2

            const trial: BlinkTrial = {
                trialIndex: currentTrialIdx,
                isPractice: stim.isPractice,
                lag: stim.lag,
                t1: stim.t1,
                t2: stim.t2,
                resp1,
                resp2: num,
                t1Correct,
                t2Correct,
                timestampIso: new Date().toISOString()
            }

            setTrials(prev => [...prev, trial])
            reportTaskProgress(currentTrialIdx + 1, totalTrials)

            if (currentTrialIdx >= totalTrials - 1) {
                setPhase("COMPLETE")
                onComplete([...trials, trial])
            } else {
                // no feedback in practice (two reports per stream); the
                // "Start the real task" screen after the last practice stream
                const nextStim = stimuli[currentTrialIdx + 1]
                setRsvpIndex(0)
                setResp1(null)
                setCurrentTrialIdx(prev => prev + 1)
                setPhase(stim.isPractice && nextStim && !nextStim.isPractice ? "PRACTICE_TRANSITION" : "GET_READY")
            }
        }
    }, [phase, isPaused, currentTrialIdx, resp1, stimuli, totalTrials, trials, onComplete])

    useEffect(() => {
        const keydown = (e: KeyboardEvent) => handleInput(keyToken(e) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    // Initial phase transitions
    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const t = setTimeout(() => setPhase("FIXATION"), 1000)
            return () => clearTimeout(t)
        }
        if (phase === "FIXATION") {
            const t = setTimeout(() => {
                setPhase("RSVP")
                setRsvpIndex(0)
            }, 500)
            return () => clearTimeout(t)
        }
    }, [phase, paused])

    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("GET_READY")} />

    const stim = stimuli[currentTrialIdx]
    // Practice only: the badge (a frame label, draws nothing here). A run
    // without practice renders exactly what it did before v0.25.0.
    const practiceBadge = stim?.isPractice && <PracticeBadge />

    if (phase === "GET_READY") return <><div>Get Ready...</div>{practiceBadge}</>
    if (phase === "FIXATION") return <><div className="text-6xl font-black">+</div>{practiceBadge}</>

    if (phase === "RSVP") {
        if (!stim) return null // defensive: never crash the runner on an out-of-bounds index
        const currentItem = stim.stream[rsvpIndex]
        return <><div className="text-8xl font-black font-mono">{currentItem}</div>{practiceBadge}</>
    }

    const renderResponsePrompt = (prompt: string) => (
        <div className="w-full max-w-2xl space-y-6 text-center">
            <div className="space-y-2">
                <div className="text-2xl font-bold">{prompt}</div>
                <div className="text-muted-foreground">Tap a digit or use the number keys 2-9.</div>
                {phase === "RESPONSE2" && resp1 !== null && (
                    <div className="text-sm font-semibold text-primary">First response: {resp1}</div>
                )}
            </div>

            <div className="grid grid-cols-4 gap-3 rounded-[28px] border border-white/70 bg-white/90 p-4 shadow-sm">
                {BLINK_RESPONSE_DIGITS.map((digit) => (
                    <Button
                        key={digit}
                        type="button"
                        variant="outline"
                        className="h-14 text-lg font-black"
                        onClick={() => handleInput(String(digit))}
                    >
                        {digit}
                    </Button>
                ))}
            </div>
        </div>
    )

    if (phase === "RESPONSE1") {
        return <>{renderResponsePrompt("What was the FIRST number?")}{practiceBadge}</>
    }

    if (phase === "RESPONSE2") {
        return <>{renderResponsePrompt("What was the SECOND number?")}{practiceBadge}</>
    }

    return null
}

const SummaryComp = ({ summary }: { summary: BlinkSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile
                label="Blink Magnitude"
                value={formatMetric(summary.blinkMagnitude)}
                unit="%"
                sub="Lag 8 ACC - Lag 2 ACC"
                title="Magnitude of Attentional Blink"
                emphasis
            />
            <SummaryTile label="T1 Detection" value={formatMetric(summary.t1Acc)} unit="%" sub="Overall T1 Accuracy" />
            {/* the three lags share one wide tile so the blink curve reads left to right;
                summary-tile-columns shrinks the gap with the tile, so they fit a 320px phone */}
            <SummaryTile
                label="T2 Accuracy (Given T1 Correct)"
                value={
                    <span className="summary-tile-columns text-xl">
                        <span className="block">
                            <span className="block text-destructive">{formatMetric(summary.t2AccLag2, "%")}</span>
                            <span className="block text-xs font-normal text-muted-foreground">Lag 2</span>
                        </span>
                        <span className="block">
                            <span className="block text-primary/70">{formatMetric(summary.t2AccLag4, "%")}</span>
                            <span className="block text-xs font-normal text-muted-foreground">Lag 4</span>
                        </span>
                        <span className="block">
                            <span className="block text-emerald-500">{formatMetric(summary.t2AccLag8, "%")}</span>
                            <span className="block text-xs font-normal text-muted-foreground">Lag 8</span>
                        </span>
                    </span>
                }
                wide
            />
        </SummaryGrid>
    )
}

export const attentionalBlinkTask: TaskNode<BlinkConfig, BlinkTrial, BlinkSummary> = {
    taskName: "attentional_blink",
    taskVersion: "1.0",
    displayName: "Attentional Blink",
    defaultConfig: {
        trialsPerLag: 10, // 30 trials total
        rsvpRateMs: 100,
        practiceTrials: 2
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeBlinkSummary,
    validateConfig: (cfg: any) => ({
        trialsPerLag: Number(cfg?.trialsPerLag) || 10,
        rsvpRateMs: Number(cfg?.rsvpRateMs) || 100,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 2)
    })
}
