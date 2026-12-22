"use client"
import React, { useState, useEffect, useCallback, useRef } from "react"
import { TaskNode } from "./registry"
import { formatMetric } from "./summaryFormat"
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
import {
    buildPopoutTrialPlan,
    computePopoutSummary,
    SEARCH_GRID_COLS,
    SEARCH_GRID_ROWS,
    type PopoutStimulus,
    type PopoutSummary,
    type PopoutTrial
} from "./popoutSearchLogic"
import { useCoverPause } from "./useCoverPause"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface PopoutConfig {
    repsPerCondition: number
    timeoutMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

export type { PopoutSummary, PopoutTrial } from "./popoutSearchLogic"

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "Present if you see a blue circle, Absent if there is none."

const InstructionsComp = ({ config }: { config: PopoutConfig }) => {
    // Total trials = 2 (conditions) * 3 (set sizes) * 2 (target present/absent) * repetitions
    const totalTrials = 2 * 3 * 2 * config.repsPerCondition
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Visual Search Task</h3>
            <p>You will see a grid containing several shapes.</p>
            <p>Your task is to determine whether a <strong>Blue Circle</strong> is PRESENT or ABSENT as quickly and accurately as possible.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[F]</span>} <span className="font-bold">&larr; Absent</span></div>
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[J]</span>} <span className="font-bold">Present &rarr;</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
                </div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {totalTrials}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again with the same
// display. FEEDBACK holds (its trial is recorded and the index moves on only
// when it ends; it is shown again in full), as do the practice-complete
// screen and the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: PopoutConfig, onComplete: (trials: PopoutTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<PopoutTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    // Practice first, then the scored deck (popoutSearchLogic.ts)
    const [stimuli, setStimuli] = useState<PopoutStimulus[]>([])

    useEffect(() => {
        setStimuli(buildPopoutTrialPlan(config.repsPerCondition, practiceCount))
    }, [config.repsPerCondition, practiceCount])

    const totalTrials = stimuli.length
    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    // after a recorded trial: the end, the practice feedback, or the pause
    // before the next trial
    const finishTrial = useCallback((trial: PopoutTrial) => {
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

        const keyMap: Record<string, "absent" | "present"> = { f: 'absent', j: 'present' }
        const response = keyMap[keyVal]
        if (!response) return

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        const correct = (response === "present" && stim.targetPresent) || (response === "absent" && !stim.targetPresent)

        finishTrial({
            trialIndex: currentTrialIdx,
            isPractice: stim.isPractice,
            condition: stim.condition,
            setSize: stim.setSize,
            targetPresent: stim.targetPresent,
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
                    condition: stim.condition,
                    setSize: stim.setSize,
                    targetPresent: stim.targetPresent,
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
            const t = setTimeout(() => setPhase("FIXATION"), 300)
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
    if (phase === "FIXATION") return <><div className="text-6xl font-black">+</div>{practiceMarks}</>
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />{practiceMarks}</>

    if (phase === "STIMULUS") {
        if (!stim) return <>{null}{practiceMarks}</> // defensive: never crash the runner on an out-of-bounds index

        return (
            <>
                <div className="w-[min(400px,90vw,52vh)] aspect-square relative border-2 border-border/50 bg-background/50 rounded-xl">
                    {stim.shapes.map(shape => {
                        const row = Math.floor(shape.pos / SEARCH_GRID_COLS)
                        const col = shape.pos % SEARCH_GRID_COLS

                        const top = (row / SEARCH_GRID_ROWS) * 100 + "%"
                        const left = (col / SEARCH_GRID_COLS) * 100 + "%"
                        const w = 100 / SEARCH_GRID_COLS + "%"
                        const h = 100 / SEARCH_GRID_ROWS + "%"

                        // CVD-safe palette: blue-600 vs orange-500 stays discriminable under
                        // red-green color-vision deficiency and clearly differs in luminance
                        if (shape.type === "target") {
                            // Blue Circle — identical opacity/shadow across shapes so only color/shape differ
                            return <div key={shape.id} className="absolute flex items-center justify-center" style={{ top, left, width: w, height: h }}>
                                <div className="w-[48%] aspect-square rounded-full bg-blue-600" />
                            </div>
                        } else if (shape.type === "distractor1") {
                            // Orange Circle
                            return <div key={shape.id} className="absolute flex items-center justify-center" style={{ top, left, width: w, height: h }}>
                                <div className="w-[48%] aspect-square rounded-full bg-orange-500" />
                            </div>
                        } else {
                            // Blue Square — sharp corners so the square reads as a square, not a squircle
                            return <div key={shape.id} className="absolute flex items-center justify-center" style={{ top, left, width: w, height: h }}>
                                <div className="w-[48%] aspect-square rounded-[2px] bg-blue-600" />
                            </div>
                        }
                    })}
                </div>
                {practiceMarks}
            </>
        )
    }

    // ITI: an empty stage
    return <>{null}{practiceMarks}</>
}

const SummaryComp = ({ summary }: { summary: PopoutSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile
                label="Feature Slope"
                value={formatMetric(summary.slopePopout)}
                unit="ms / item"
                title="Reaction time increase per additional item"
                emphasis
            />
            <SummaryTile
                label="Conjunction Slope"
                value={formatMetric(summary.slopeHard)}
                unit="ms / item"
                title="Reaction time increase per additional item"
                emphasis
            />
            {/* two numbers per tile, no headline number: small lines in the value
                slot, allowed to wrap ("Konjunktion: 1234 ms" on a 360px phone) */}
            <SummaryTile
                label="Median RTs"
                value={
                    <span className="block whitespace-normal text-base">
                        <span className="block">Feature: {formatMetric(summary.medRtPopout)} {summary.medRtPopout != null && <span className="text-xs">ms</span>}</span>
                        <span className="block">Conjunction: {formatMetric(summary.medRtHard)} {summary.medRtHard != null && <span className="text-xs">ms</span>}</span>
                    </span>
                }
            />
            <SummaryTile
                label="Data Quality"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Error Rate: {summary.errRate}%</span>
                        <span className="block">Timeout: <span className="text-destructive">{summary.timeoutWarning ? "YES" : "NO"}</span></span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}

export const popoutSearchTask: TaskNode<PopoutConfig, PopoutTrial, PopoutSummary> = {
    taskName: "popout_search",
    taskVersion: "1.0",
    displayName: "Visual Search (Present/Absent)",
    defaultConfig: {
        repsPerCondition: 2, // 2 reps * 2 conditions * 3 setsizes * 2 target presence = 24 trials
        timeoutMs: 4000,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computePopoutSummary,
    validateConfig: (cfg: any) => ({
        repsPerCondition: Number(cfg?.repsPerCondition) || 2,
        timeoutMs: Number(cfg?.timeoutMs) || 4000,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 4)
    })
}
