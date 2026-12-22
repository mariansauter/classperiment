"use client"
import React, { useState, useEffect, useCallback, useRef } from "react"
import { TaskNode } from "./registry"
import { reportTaskProgress } from "./taskProgress"
import {
    buildChangeTrialPlan,
    computeChangeSummary,
    type ChangeSquare,
    type ChangeStimulus,
    type ChangeSummary,
    type ChangeTrial
} from "./changeDetectionLogic"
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
import { formatMetric } from "./summaryFormat"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface ChangeConfig {
    repsPerSetSize: number
    timeoutMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

// trial and summary types, the trial plan and the scoring live in changeDetectionLogic.ts
export type { ChangeSummary, ChangeTrial }

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "Same if every square kept its color, Different if one changed."

const InstructionsComp = ({ config }: { config: ChangeConfig }) => {
    // Total = 3 set sizes * 2 conditions (change/no-change) * reps
    const totalTrials = 6 * config.repsPerSetSize
    const isTouchDevice = useTouchDevice()
    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Change Detection Task</h3>
            <p>You will briefly see an array of colored squares.</p>
            <p>Then, the screen will go blank for a short moment.</p>
            <p>Another array of squares will appear. Your task is to decide if this second array is exactly the <strong>SAME</strong> as the first, or if one square has a <strong>DIFFERENT</strong> color.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[F]</span>} <span className="font-bold">&larr; Same</span></div>
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[J]</span>} <span className="font-bold">Different &rarr;</span></div>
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

type RunnerPhase = "GET_READY" | "FIXATION" | "MEMORY" | "RETENTION" | "TEST" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again from its fixation:
// the same memory array, the retention interval and the same test array.
// FEEDBACK holds (its trial is recorded and the index moves on only when it
// ends; it is shown again in full), as do the practice-complete screen and
// the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "MEMORY", "RETENTION", "TEST", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: ChangeConfig, onComplete: (trials: ChangeTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<ChangeTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    // Practice first, then the scored deck (changeDetectionLogic.ts)
    const [stimuli, setStimuli] = useState<ChangeStimulus[]>([])

    useEffect(() => {
        setStimuli(buildChangeTrialPlan(config.repsPerSetSize, practiceCount))
    }, [config.repsPerSetSize, practiceCount])

    const totalTrials = stimuli.length
    const [testTime, setTestTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "TEST". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    // after a recorded trial: the end, the practice feedback, or the pause
    // before the next trial
    const finishTrial = useCallback((trial: ChangeTrial) => {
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
        if (phase !== "TEST" || isPaused()) return

        const rt = performance.now() - testTime
        const stim = stimuli[currentTrialIdx]

        const keyMap: Record<string, "same" | "different"> = { f: 'same', j: 'different' }
        const response = keyMap[keyVal]
        if (!response) return

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        const correct = (response === "same" && !stim.isChangeTrial) || (response === "different" && stim.isChangeTrial)

        finishTrial({
            trialIndex: currentTrialIdx,
            isPractice: stim.isPractice,
            setSize: stim.setSize,
            isChangeTrial: stim.isChangeTrial,
            response,
            correct,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
            timestampIso: new Date().toISOString()
        })
    }, [phase, isPaused, testTime, stimuli, currentTrialIdx, finishTrial])

    useEffect(() => {
        const keydown = (e: KeyboardEvent) => handleInput(keyToken(e) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    // Timeout logic
    useEffect(() => {
        if (phase === "TEST" && !paused) {
            const timer = setTimeout(() => {
                if (isPaused() || answeredTrialRef.current === currentTrialIdx) return
                answeredTrialRef.current = currentTrialIdx

                const stim = stimuli[currentTrialIdx]
                finishTrial({
                    trialIndex: currentTrialIdx,
                    isPractice: stim.isPractice,
                    setSize: stim.setSize,
                    isChangeTrial: stim.isChangeTrial,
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
        let t: ReturnType<typeof setTimeout>
        switch (phase) {
            case "GET_READY":
                t = setTimeout(() => setPhase("FIXATION"), 2000)
                break
            case "FIXATION":
                t = setTimeout(() => setPhase("MEMORY"), 500)
                break
            case "MEMORY":
                t = setTimeout(() => setPhase("RETENTION"), 100) // 100ms encoding
                break
            case "RETENTION":
                t = setTimeout(() => {
                    setPhase("TEST")
                    setTestTime(performance.now())
                }, 900) // 900ms maintenance
                break
            case "ITI":
                t = setTimeout(() => setPhase("FIXATION"), 500)
                break
        }
        return () => clearTimeout(t)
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
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />{practiceMarks}</>

    // Render squares
    const renderArray = (arr: ChangeSquare[]) => (
        <div className="w-[min(500px,90vw,55vh)] aspect-square relative border border-border/20 bg-muted/10 rounded-xl">
            {arr.map(sq => (
                <div
                    key={sq.id}
                    className="absolute w-[9.6%] aspect-square rounded-sm shadow-md border border-white/20"
                    style={{ top: sq.top, left: sq.left, backgroundColor: sq.color, transform: 'translate(-50%, -50%)' }}
                />
            ))}
            {phase !== "MEMORY" && phase !== "TEST" && (
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl font-black">+</div>
            )}
        </div>
    )

    if (phase === "FIXATION" || phase === "RETENTION") {
        return (
            <>
                <div className="w-[min(500px,90vw,55vh)] aspect-square relative border border-border/20 bg-muted/10 rounded-xl flex items-center justify-center">
                    <div className="text-4xl font-black">+</div>
                </div>
                {practiceMarks}
            </>
        )
    }

    if (phase === "MEMORY") return <>{renderArray(stim?.memArr || [])}{practiceMarks}</>
    if (phase === "TEST") return <>{renderArray(stim?.testArr || [])}{practiceMarks}</>

    // ITI: an empty stage (COMPLETE: nothing)
    if (phase === "COMPLETE") return null
    return <>{null}{practiceMarks}</>
}

const SummaryComp = ({ summary }: { summary: ChangeSummary }) => {
    return (
        <SummaryGrid>
            {/* "K ≈" is set at unit size so the value fits the headline tile */}
            <SummaryTile
                label="Visual WM Capacity"
                value={
                    summary.overallCapacityK === null ? null : (
                        <>
                            <span className="summary-tile-unit">K ≈</span> {summary.overallCapacityK}
                        </>
                    )
                }
                unit="items"
                title="Cowan's K Capacity"
                emphasis
            />
            <SummaryTile label="Set Size 2" value={formatMetric(summary.acc2, "%")} unit="ACC" sub={<>K = {formatMetric(summary.k2)}</>} />
            <SummaryTile label="Set Size 4" value={formatMetric(summary.acc4, "%")} unit="ACC" sub={<>K = {formatMetric(summary.k4)}</>} />
            <SummaryTile label="Set Size 6" value={formatMetric(summary.acc6, "%")} unit="ACC" sub={<>K = {formatMetric(summary.k6)}</>} />
        </SummaryGrid>
    )
}

export const changeDetectionTask: TaskNode<ChangeConfig, ChangeTrial, ChangeSummary> = {
    taskName: "change_detection",
    taskVersion: "1.0",
    displayName: "Change Detection (Working Memory)",
    defaultConfig: {
        repsPerSetSize: 5, // 5 * 3 * 2 = 30 trials
        timeoutMs: 3000,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeChangeSummary,
    validateConfig: (cfg: any) => ({
        repsPerSetSize: Number(cfg?.repsPerSetSize) || 5,
        timeoutMs: Number(cfg?.timeoutMs) || 3000,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 4)
    })
}
