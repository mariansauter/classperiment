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
import { buildSimonTrialPlan, computeSimonSummary, type SimonStimulus, type SimonSummary, type SimonTrial } from "./simonLogic"
import { useCoverPause } from "./useCoverPause"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export type { SimonSummary, SimonTrial } from "./simonLogic"

export interface SimonConfig {
    trialsCount: number
    timeoutMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "Blue → left, green → right, wherever the circle appears."

const InstructionsComp = ({ config }: { config: SimonConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Simon Task</h3>
            <p>You will see a colored circle appear on either the left or right side of the screen.</p>
            <p>Your task is to respond to the <strong>COLOR</strong> of the circle as quickly and accurately as possible, while ignoring where it appears.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1 flex items-center gap-2">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                        <div className="flex items-center justify-between w-40">
                            {!isTouchDevice && <span>[F]</span>}
                            <span className="font-bold text-blue-500 flex items-center gap-2">
                                <div className="w-4 h-4 rounded-full bg-blue-500"></div> Blue
                            </span>
                        </div>
                        <div className="flex items-center justify-between w-40">
                            {!isTouchDevice && <span>[J]</span>}
                            <span className="font-bold text-green-500 flex items-center gap-2">
                                <div className="w-4 h-4 rounded-full bg-green-500"></div> Green
                            </span>
                        </div>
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
// GET_READY and the trial at currentTrialIdx starts again. FEEDBACK holds
// (its trial is recorded and the index moves on only when it ends; it is
// shown again in full), as do the practice-complete screen and the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: SimonConfig, onComplete: (trials: SimonTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<SimonTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)
    const totalTrials = practiceCount + config.trialsCount

    // F = left, blue; J = right, green. Practice first (simonLogic.ts)
    const [stimuli, setStimuli] = useState<SimonStimulus[]>([])

    useEffect(() => {
        setStimuli(buildSimonTrialPlan(config.trialsCount, practiceCount))
    }, [config.trialsCount, practiceCount])

    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    // after a recorded trial: the end, the practice feedback, or the pause
    // before the next trial
    const finishTrial = useCallback((trial: SimonTrial) => {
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

        // Map keys to the response side they physically represent
        const keyMap: Record<string, { side: "left" | "right", color: "blue" | "green" }> = {
            f: { side: 'left', color: 'blue' },
            j: { side: 'right', color: 'green' }
        }

        const mapped = keyMap[keyVal]
        if (!mapped) return

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        finishTrial({
            trialIndex: currentTrialIdx,
            isPractice: stim.isPractice,
            condition: stim.condition,
            stimulusSide: stim.stimulusSide,
            color: stim.color,
            response: mapped.side,
            correct: mapped.color === stim.color,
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
                    stimulusSide: stim.stimulusSide,
                    color: stim.color,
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
            }, 300)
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
        // defensive: never crash the runner on an out-of-bounds index
        if (!stim) return <>{null}{practiceMarks}</>
        return (
            <>
                <div className="flex w-full max-w-2xl justify-between items-center relative h-64">
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl font-black opacity-20">+</div>
                    <div className="w-32 flex justify-center">
                        {stim.stimulusSide === "left" && (
                            <div className={`w-32 h-32 rounded-full ${stim.color === 'blue' ? 'bg-blue-500' : 'bg-green-500'} shadow-xl`} />
                        )}
                    </div>
                    <div className="w-32 flex justify-center">
                        {stim.stimulusSide === "right" && (
                            <div className={`w-32 h-32 rounded-full ${stim.color === 'blue' ? 'bg-blue-500' : 'bg-green-500'} shadow-xl`} />
                        )}
                    </div>
                </div>
                {practiceMarks}
            </>
        )
    }

    // ITI: an empty stage
    return <>{null}{practiceMarks}</>
}

const SummaryComp = ({ summary }: { summary: SimonSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile label="Simon Effect" value={formatMetric(summary.simonEffect)} unit="ms" emphasis />
            <SummaryTile
                label="Congr. RT"
                value={formatMetric(summary.medCongruent)}
                unit="ms"
                sub={<>Err: {summary.errCongruent}%</>}
            />
            <SummaryTile
                label="Incong. RT"
                value={formatMetric(summary.medIncongruent)}
                unit="ms"
                sub={<>Err: {summary.errIncongruent}%</>}
            />
            {/* two quality numbers, no headline number: small lines in the value slot */}
            <SummaryTile
                label="Data Quality"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Suspect: {summary.suspectCount}</span>
                        <span className="block">Timeout: {formatMetric(summary.timeoutRate, "%")}</span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}

export const simonTask: TaskNode<SimonConfig, SimonTrial, SimonSummary> = {
    taskName: "simon",
    taskVersion: "1.0",
    displayName: "Simon Task",
    defaultConfig: {
        trialsCount: 40,
        timeoutMs: 1500,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeSimonSummary,
    validateConfig: (cfg: any) => ({
        trialsCount: Number(cfg?.trialsCount) || 40,
        timeoutMs: Number(cfg?.timeoutMs) || 1500,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 4)
    })
}
