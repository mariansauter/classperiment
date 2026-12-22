"use client"
import React, { useState, useEffect, useCallback, useRef } from "react"
import { TaskNode } from "./registry"
import { reportTaskProgress } from "./taskProgress"
import { formatMetric } from "./summaryFormat"
import {
    buildMotionTrialPlan,
    computeMotionSummary,
    type MotionStimulus,
    type MotionSummary,
    type MotionTrial
} from "./motionDecisionLogic"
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
import { useCoverPause } from "./useCoverPause"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface MotionConfig {
    trialsPerCoherence: number
    timeoutMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

// trial and summary types, the trial plan and the scoring live in motionDecisionLogic.ts
export type { MotionSummary, MotionTrial } from "./motionDecisionLogic"

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "Answer the direction the dots move together in, left or right."

const InstructionsComp = ({ config }: { config: MotionConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Perceptual Decision Task</h3>
            <p>You will see a cloud of moving dots.</p>
            <p>Some of the dots randomly jump around, but a portion of them are moving <strong>together</strong> either to the LEFT or to the RIGHT.</p>
            <p>Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.</p>
            <ul className="list-disc pl-5 mt-2 text-sm text-muted-foreground space-y-1">
                <li>Sometimes it will be very obvious.</li>
                <li>Other times it will be very difficult to tell. Trust your gut.</li>
            </ul>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[F]</span>} <span className="font-bold">&larr; Left</span></div>
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[J]</span>} <span className="font-bold">Right &rarr;</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
                </div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {config.trialsPerCoherence * 3 * 2}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again with the same
// coherence and direction (new random dots, as every presentation draws
// them). The dot animation stops while covered. FEEDBACK holds (its trial is
// recorded and the index moves on only when it ends; it is shown again in
// full), as do the practice-complete screen and the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: MotionConfig, onComplete: (trials: MotionTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<MotionTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    // Practice first (at the easiest coherence), then the scored deck (motionDecisionLogic.ts)
    const [stimuli, setStimuli] = useState<MotionStimulus[]>([])

    const canvasRef = useRef<HTMLCanvasElement>(null)
    const requestRef = useRef<number | undefined>(undefined)

    useEffect(() => {
        setStimuli(buildMotionTrialPlan(config.trialsPerCoherence, practiceCount))
    }, [config.trialsPerCoherence, practiceCount])

    const totalTrials = stimuli.length
    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    // after a recorded trial: the end, the practice feedback, or the pause
    // before the next trial
    const finishTrial = useCallback((trial: MotionTrial) => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current)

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

        const keyMap: Record<string, "left" | "right"> = { f: 'left', j: 'right' }
        const response = keyMap[keyVal]
        if (!response) return

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        finishTrial({
            trialIndex: currentTrialIdx,
            isPractice: stim.isPractice,
            coherence: stim.coherence,
            direction: stim.direction,
            response,
            correct: response === stim.direction,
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
                    coherence: stim.coherence,
                    direction: stim.direction,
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

    // Canvas RDK rendering
    useEffect(() => {
        // covered: no animation (the cleanup cancels the frame loop)
        if (paused) return
        if (phase === "STIMULUS" && canvasRef.current) {
            const canvas = canvasRef.current
            const ctx = canvas.getContext("2d")
            if (!ctx) return

            const w = canvas.width
            const h = canvas.height
            const stim = stimuli[currentTrialIdx]
            if (!stim) return // defensive: never crash the runner on an out-of-bounds index

            const NUM_DOTS = 150
            const DOT_RADIUS = 2
            const SPEED = 2.5 // pixels per frame

            type Dot = { x: number, y: number }
            const dots: Dot[] = Array.from({ length: NUM_DOTS }, () => ({
                x: Math.random() * w,
                y: Math.random() * h
            }))

            const renderLoop = () => {
                // Clear
                ctx.fillStyle = "rgba(0,0,0,1)"
                ctx.fillRect(0, 0, w, h)

                ctx.fillStyle = "rgba(255,255,255,1)"
                ctx.beginPath()

                for (let i = 0; i < NUM_DOTS; i++) {
                    const dot = dots[i]
                    const isSignal = Math.random() < stim.coherence

                    if (isSignal) {
                        // Move consistently
                        dot.x += stim.direction === "right" ? SPEED : -SPEED
                    } else {
                        // Plot somewhere completely random to avoid motion streaks, or move randomly
                        // Random walk looks more fluid than jumping
                        const angle = Math.random() * Math.PI * 2
                        dot.x += Math.cos(angle) * SPEED
                        dot.y += Math.sin(angle) * SPEED
                    }

                    // Wrap edges
                    if (dot.x < 0) dot.x = w
                    if (dot.x > w) dot.x = 0
                    if (dot.y < 0) dot.y = h
                    if (dot.y > h) dot.y = 0

                    ctx.moveTo(dot.x, dot.y)
                    ctx.arc(dot.x, dot.y, DOT_RADIUS, 0, Math.PI * 2)
                }

                ctx.fill()

                // Draw fixation
                ctx.fillStyle = "red"
                ctx.fillRect(w / 2 - 1, h / 2 - 4, 2, 8)
                ctx.fillRect(w / 2 - 4, h / 2 - 1, 8, 2)

                requestRef.current = requestAnimationFrame(renderLoop)
            }

            requestRef.current = requestAnimationFrame(renderLoop)

            return () => {
                if (requestRef.current) cancelAnimationFrame(requestRef.current)
            }
        }
    }, [phase, paused, currentTrialIdx, stimuli])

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
    if (phase === "FIXATION") return <><div className="text-6xl text-red-500 font-black">+</div>{practiceMarks}</>
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />{practiceMarks}</>

    return (
        <>
            <div className={`relative ${phase === "STIMULUS" ? "opacity-100" : "opacity-0 hidden"}`}>
                <canvas ref={canvasRef} width={400} height={400} className="w-[min(400px,90vw,55vh)] h-[min(400px,90vw,55vh)] rounded-full shadow-2xl bg-black border-4 border-foreground" />
            </div>
            {practiceMarks}
        </>
    )
}

const SummaryComp = ({ summary }: { summary: MotionSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile
                label="Sensitivity Slope"
                value={formatMetric(summary.slopeAcc, "", { signed: true })}
                sub="Accuracy / Coherence Unit"
                title="Psychometric Slope (% Accuracy / % Coherence)"
                emphasis
            />
            {/* per coherence level: accuracy as the value, median RT of the correct trials below */}
            <SummaryTile label="5% Coherence" value={formatMetric(summary.acc5)} unit="%" sub={formatMetric(summary.rt5, "ms")} />
            <SummaryTile label="15% Coherence" value={formatMetric(summary.acc15)} unit="%" sub={formatMetric(summary.rt15, "ms")} />
            <SummaryTile label="30% Coherence" value={formatMetric(summary.acc30)} unit="%" sub={formatMetric(summary.rt30, "ms")} />
        </SummaryGrid>
    )
}

export const motionDecisionTask: TaskNode<MotionConfig, MotionTrial, MotionSummary> = {
    taskName: "motion_decision",
    taskVersion: "1.0",
    displayName: "Random Dot Motion (RDK)",
    defaultConfig: {
        trialsPerCoherence: 10, // 3 * 2 * 10 = 60 trials total
        timeoutMs: 4000,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeMotionSummary,
    validateConfig: (cfg: any) => ({
        trialsPerCoherence: Number(cfg?.trialsPerCoherence) || 10,
        timeoutMs: Number(cfg?.timeoutMs) || 4000,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 4)
    })
}
