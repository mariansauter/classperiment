"use client"
import React, { useState, useEffect, useCallback, useRef } from "react"
import { TaskNode } from "./registry"
import { reportTaskProgress } from "./taskProgress"
import {
    clampPracticeTrials,
    getPracticeFeedbackMs,
    PracticeBadge,
    PracticeFeedback,
    PracticeFeedbackAnnouncer,
    PracticeFeedbackNotice,
    PracticeNotice,
    PracticeTransition,
    type PracticeFeedbackOutcome
} from "./practice"
import { buildSignalDetectionTrialPlan, computeSignalSummary, type SignalStimulus, type SignalSummary, type SignalTrial } from "./signalDetectionLogic"
import { SIGNAL_DETECTION_TASK_VERSION } from "./taskMetadata"
import { useCoverPause } from "./useCoverPause"
import { formatMetric } from "./summaryFormat"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface SignalConfig {
    trialsCount: number
    timeoutMs: number
    signalAmp?: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

// trial and summary types and the scoring (d', c) live in signalDetectionLogic.ts
export type { SignalSummary, SignalTrial }

// Mean luminance of the noise (128 +/- 80): the patch colour between trials and
// behind a canvas that is not drawn yet
const PATCH_GREY = "rgb(128, 128, 128)"

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "A faint circle in the center → Signal, only noise → Noise."

// Draws a noise patch onto the canvas, optionally with a soft target disc in the center
function drawNoisePatch(canvas: HTMLCanvasElement, signalPresent: boolean, signalAmp: number) {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const w = canvas.width
    const h = canvas.height
    const imgData = ctx.createImageData(w, h)
    const data = imgData.data

    // Baseline noise contrast
    const noiseAmp = 80 // +/- from 128
    const centerX = w / 2
    const centerY = h / 2
    const radius = Math.min(w, h) / 10

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const idx = (y * w + x) * 4
            // Generate noise pixel
            let lum = 128 + (Math.random() * 2 - 1) * noiseAmp

            // Add signal if present
            if (signalPresent) {
                const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2)
                if (dist < radius) {
                    // Apply a soft gaussian-like blur to the signal
                    const envelope = Math.cos((dist / radius) * (Math.PI / 2))
                    lum += signalAmp * envelope
                }
            }

            // Clamp
            lum = Math.max(0, Math.min(255, lum))

            data[idx] = lum
            data[idx + 1] = lum
            data[idx + 2] = lum
            data[idx + 3] = 255
        }
    }
    ctx.putImageData(imgData, 0, 0)
}

const InstructionsComp = ({ config }: { config: SignalConfig }) => {
    const exampleRef = useRef<HTMLCanvasElement>(null)
    const isTouchDevice = useTouchDevice()

    useEffect(() => {
        if (exampleRef.current) {
            // High-visibility example so students know what to look for
            drawNoisePatch(exampleRef.current, true, 80)
        }
    }, [])

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Signal Detection Task</h3>
            <p>You will see a square patch of visual static or noise, like an untuned television.</p>
            <p>On some trials, a very faint <strong>Target Circle</strong> will be hidden in the center of the noise. On other trials, it is just pure noise.</p>
            <p>Your task is to detect whether the target signal was PRESENT or ABSENT.</p>
            <div className="flex flex-col items-center gap-2 mt-4">
                <canvas ref={exampleRef} width={120} height={120} className="rounded shadow bg-gray-500" />
                <p className="text-sm text-muted-foreground italic">Example: the target at high visibility.</p>
            </div>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[F]</span>} <span className="font-bold">&larr; Noise Only</span></div>
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[J]</span>} <span className="font-bold">Signal Present &rarr;</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
                </div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {config.trialsCount}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again, signal or noise
// as planned, with a fresh noise sample (the patch is drawn anew for every
// showing). FEEDBACK holds (its trial is recorded and the index moves on
// only when it ends), as do the practice-complete screen and the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: SignalConfig, onComplete: (trials: SignalTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<SignalTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))
    const [stimuli, setStimuli] = useState<SignalStimulus[]>([])
    const canvasRef = useRef<HTMLCanvasElement>(null)

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    // practice first (signalDetectionLogic.ts)
    useEffect(() => {
        setStimuli(buildSignalDetectionTrialPlan(config.trialsCount, practiceCount))
    }, [config.trialsCount, practiceCount])

    const totalTrials = stimuli.length
    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    // after a recorded trial: the end, the practice feedback, or the pause
    // before the next trial
    const finishTrial = useCallback((trial: SignalTrial) => {
        setTrials(prev => [...prev, trial])
        reportTaskProgress(currentTrialIdx + 1, totalTrials)

        if (currentTrialIdx >= totalTrials - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
        } else if (trial.isPractice) {
            // the FEEDBACK timer moves on to the next trial
            setFeedback(trial.timeout ? "timeout" : trial.correct ? "correct" : "wrong")
            setPhase("FEEDBACK")
        } else {
            setPhase("ITI")
            setCurrentTrialIdx(prev => prev + 1)
        }
    }, [currentTrialIdx, totalTrials, trials, onComplete])

    const handleInput = useCallback((keyVal: string) => {
        if (phase !== "STIMULUS" || isPaused()) return

        const rt = performance.now() - stimTime
        const stim = stimuli[currentTrialIdx]
        const isSignal = stim.signalPresent

        const keyMap: Record<string, "noise" | "signal"> = { f: 'noise', j: 'signal' }
        const response = keyMap[keyVal]
        if (!response) return

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        const correct = (response === "signal" && isSignal) || (response === "noise" && !isSignal)

        finishTrial({
            trialIndex: currentTrialIdx,
            isPractice: stim.isPractice,
            signalPresent: isSignal,
            response,
            correct,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
            timestampIso: new Date().toISOString()
        })
    }, [phase, isPaused, stimTime, stimuli, currentTrialIdx, finishTrial])

    useEffect(() => {
        const keydown = (e: KeyboardEvent) => handleInput(keyToken(e) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    // Timeout logic
    useEffect(() => {
        if (phase === "STIMULUS" && !paused) {
            const timer = setTimeout(() => {
                if (isPaused() || answeredTrialRef.current === currentTrialIdx) return
                answeredTrialRef.current = currentTrialIdx

                const stim = stimuli[currentTrialIdx]
                finishTrial({
                    trialIndex: currentTrialIdx,
                    isPractice: stim.isPractice,
                    signalPresent: stim.signalPresent,
                    response: null,
                    correct: false,
                    rtMs: config.timeoutMs,
                    timeout: true,
                    suspectRT: false,
                    timestampIso: new Date().toISOString()
                })
            }, config.timeoutMs)
            return () => clearTimeout(timer)
        }
    }, [phase, paused, isPaused, currentTrialIdx, stimuli, config.timeoutMs, finishTrial])

    // Practice feedback, then the next practice trial, or the
    // "Start the real task" screen after the last one
    useEffect(() => {
        if (phase !== "FEEDBACK" || paused) return

        const timer = setTimeout(() => {
            const next = stimuli[currentTrialIdx + 1]
            // never empty: the scored deck follows the practice block, and
            // the last trial of a run ends it before any feedback
            if (!next) return
            setCurrentTrialIdx(currentTrialIdx + 1)
            setPhase(next.isPractice ? "ITI" : "PRACTICE_TRANSITION")
        }, getPracticeFeedbackMs(feedback))
        return () => clearTimeout(timer)
    }, [phase, paused, currentTrialIdx, feedback, stimuli])

    // Render Canvas logic
    useEffect(() => {
        if (phase === "STIMULUS" && canvasRef.current) {
            // Signal contrast
            const signalAmp = config.signalAmp ?? 40
            drawNoisePatch(canvasRef.current, stimuli[currentTrialIdx].signalPresent, signalAmp)
        }
    }, [phase, currentTrialIdx, stimuli, config.signalAmp])

    // Phase transitions
    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const t = setTimeout(() => setPhase("FIXATION"), 2000)
            return () => clearTimeout(t)
        }
        if (phase === "FIXATION") {
            const t = setTimeout(() => {
                setPhase("STIMULUS")
                setStimTime(performance.now())
            }, 500)
            return () => clearTimeout(t)
        }
        if (phase === "ITI") {
            const t = setTimeout(() => setPhase("FIXATION"), 400)
            return () => clearTimeout(t)
        }
    }, [phase, paused])

    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />
    if (phase === "COMPLETE") return null

    const stim = stimuli[currentTrialIdx]
    // Practice only: the badge (a frame label, draws nothing here) and the
    // feedback announcer, which stays mounted through every trial phase. A
    // run without practice renders exactly what it did before v0.25.0.
    const practiceMarks = (
        <>
            {stim?.isPractice && <PracticeBadge />}
            {practiceCount > 0 && <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={PRACTICE_REMINDER} />}
        </>
    )

    if (phase === "GET_READY") return <><div>Get Ready...</div>{practiceMarks}</>
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />{practiceMarks}</>

    // The patch area stays on screen between trials: a flat grey placeholder
    // (no noise, no target) during the ITI and fixation, so the screen no
    // longer jumps between the grey patch and the near-white page (after-image).
    // Phase timing is unchanged; the canvas is still mounted fresh per trial.
    return (
        <>
            <div className="flex h-[300px] w-[300px] items-center justify-center rounded shadow-xl" style={{ backgroundColor: PATCH_GREY }}>
                {phase === "FIXATION" ? (
                    <div className="text-6xl font-black leading-none">+</div>
                ) : (
                    <canvas
                        ref={canvasRef}
                        width={300}
                        height={300}
                        className={`block rounded ${phase === "STIMULUS" ? "visible" : "invisible"}`}
                        style={{ backgroundColor: PATCH_GREY }}
                    />
                )}
            </div>
            {practiceMarks}
        </>
    )
}

const SummaryComp = ({ summary }: { summary: SignalSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile label="Sensitivity (d-prime)" value={formatMetric(summary.dPrime)} emphasis />
            <SummaryTile label="Criterion (c)" value={formatMetric(summary.criterionC)} emphasis />
            {/* two rates of equal rank: small stacked lines instead of one big value */}
            <SummaryTile
                label="Hit / False Alarm"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Hit Rate: <span className="font-mono text-emerald-600 dark:text-emerald-400">{formatMetric(summary.hitRate, "%")}</span></span>
                        <span className="block">FA Rate: <span className="font-mono text-destructive">{formatMetric(summary.falseAlarmRate, "%")}</span></span>
                    </span>
                }
            />
            <SummaryTile
                label="Data Quality"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Median RT: <span className="font-mono">{formatMetric(summary.medRt, "ms")}</span></span>
                        <span className="block">Timeout: <span className="font-mono">{summary.timeoutWarning ? "YES" : "NO"}</span></span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}

export const signalDetectionTask: TaskNode<SignalConfig, SignalTrial, SignalSummary> = {
    taskName: "signal_detection",
    taskVersion: SIGNAL_DETECTION_TASK_VERSION,
    displayName: "Signal Detection",
    defaultConfig: {
        trialsCount: 50,
        timeoutMs: 2500,
        signalAmp: 40,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeSignalSummary,
    validateConfig: (cfg: any) => ({
        trialsCount: Number(cfg?.trialsCount) || 50,
        timeoutMs: Number(cfg?.timeoutMs) || 2500,
        signalAmp: Number(cfg?.signalAmp) || 40,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 4)
    })
}
