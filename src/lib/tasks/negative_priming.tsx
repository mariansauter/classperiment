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
    buildNegativePrimingTrialPlan,
    computeNegativePrimingSummary,
    type NegativePrimingStimulus,
    type NegativePrimingSummary,
    type NegativePrimingTrial
} from "./negativePrimingLogic"
import { useCoverPause } from "./useCoverPause"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export type { NegativePrimingSummary, NegativePrimingTrial } from "./negativePrimingLogic"

export interface NegativePrimingConfig {
    trialsCount: number
    timeoutMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "Judge only the blue number: odd or even."

const InstructionsComp = ({ config }: { config: NegativePrimingConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Negative Priming</h3>
            <p>You will see two numbers on the screen at the same time: one <strong>BLUE</strong> (Target) and one <span className="text-muted-foreground line-through">GRAY</span> (Distractor).</p>
            <p className="font-black text-blue-600 dark:text-blue-500 bg-blue-500/10 p-2 rounded text-center">ONLY pay attention to the BLUE number.</p>
            <p>Your task is to identify whether the <strong className="text-blue-600 dark:text-blue-500">BLUE</strong> number is ODD or EVEN.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex flex-col items-center gap-4 mt-4 shadow-inner">
                <div className="font-bold border-b border-primary/20 pb-1 w-full text-center">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                <div className="flex justify-around w-full max-w-xs font-mono text-sm mt-2">
                    <div className="flex flex-col items-center gap-1">
                        {!isTouchDevice && <span className="text-xl font-black bg-background px-3 py-2 rounded border shadow-sm">F</span>}
                        <span className="font-bold text-blue-600 dark:text-blue-500">ODD Target</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        {!isTouchDevice && <span className="text-xl font-black bg-background px-3 py-2 rounded border shadow-sm">J</span>}
                        <span className="font-bold text-blue-600 dark:text-blue-500">EVEN Target</span>
                    </div>
                </div>
                {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {config.trialsCount}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again (same pair, same
// condition; its interval to the trial before grows by the pause). FEEDBACK
// holds (its trial is recorded and the index moves on only when it ends; it
// is shown again in full), as do the practice-complete screen and the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: NegativePrimingConfig, onComplete: (trials: NegativePrimingTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<NegativePrimingTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    const [stimuli, setStimuli] = useState<NegativePrimingStimulus[]>([])

    // Trial Generation: Negative Priming requires N and N+1 dependency; the
    // practice is a sequence of its own before the scored one (negativePrimingLogic.ts)
    useEffect(() => {
        setStimuli(buildNegativePrimingTrialPlan(config.trialsCount, practiceCount))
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
    const finishTrial = useCallback((trial: NegativePrimingTrial) => {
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

        const keyMap: Record<string, "odd" | "even"> = { f: 'odd', j: 'even' }
        const response = keyMap[keyVal]
        if (!response) return

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        const isOdd = stim.target % 2 !== 0
        const correct = (isOdd && response === "odd") || (!isOdd && response === "even")

        finishTrial({
            trialIndex: currentTrialIdx,
            isPractice: stim.isPractice,
            targetDigit: stim.target,
            distractorDigit: stim.distractor,
            condition: stim.condition,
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
                    targetDigit: stim.target,
                    distractorDigit: stim.distractor,
                    condition: stim.condition,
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
            // never empty: the scored sequence follows the practice block,
            // and the last trial of a run ends it before any feedback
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
            const t = setTimeout(() => setPhase("FIXATION"), 1000)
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

    if (phase === "GET_READY") return <><div className="text-2xl font-bold">Get Ready...</div>{practiceMarks}</>
    if (phase === "FIXATION") return <><div className="text-6xl font-black">+</div>{practiceMarks}</>
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />{practiceMarks}</>

    // Randomize whether Target is Top or Bottom, Left or Right
    // We deterministically render it per trial so it doesn't flicker
    const pos = stim ? (stim.target + stim.distractor) % 4 : 0

    if (phase === "STIMULUS" && stim) {
        // Layout: we can place them side by side or top-bottom
        // The defining feature is TARGET = Blue, DISTRACTOR = Gray
        // pos 0,1: side-by-side. pos 2,3: top-bottom
        const isHorizontal = pos < 2
        const targetFirst = pos % 2 === 0

        // Target and distractor must be equally salient (same weight, shadow, size, full opacity)
        // and differ ONLY in color, otherwise the distractor is not perceptually processed
        // and cannot be suppressed (no suppression = no negative priming effect).
        // Blue-600 vs slate-500 keeps that near-isoluminant balance while staying
        // chromatically distinct under red-green color-vision deficiency.
        const TargetNode = <span className="text-blue-600 dark:text-blue-500 drop-shadow-sm font-black text-[clamp(4rem,16vmin,8rem)] md:text-[clamp(5rem,22vmin,12rem)]">{stim.target}</span>
        const DistractorNode = <span className="text-slate-500 dark:text-slate-400 drop-shadow-sm font-black text-[clamp(4rem,16vmin,8rem)] md:text-[clamp(5rem,22vmin,12rem)]">{stim.distractor}</span>

        return (
            <>
                <div className={`flex ${isHorizontal ? "flex-row gap-16" : "flex-col gap-0"} items-center justify-center select-none font-mono leading-none`}>
                    {targetFirst ? TargetNode : DistractorNode}
                    {!targetFirst ? TargetNode : DistractorNode}
                </div>
                {practiceMarks}
            </>
        )
    }

    if (phase === "COMPLETE") return null

    // ITI: an empty stage
    return <>{null}{practiceMarks}</>
}

const SummaryComp = ({ summary }: { summary: NegativePrimingSummary }) => {
    return (
        <SummaryGrid>
            {/* wide: one row of three on desktop, headline above the pair on phones */}
            <SummaryTile
                label="Negative Priming"
                value={formatMetric(summary.negativePrimingEffect, "", { signed: true })}
                unit="ms"
                sub="NP RT - Control RT"
                title="Time taken longer to respond to a previously ignored distractor"
                emphasis
                wide
            />
            <SummaryTile label="Control Trial RT" value={formatMetric(summary.medRtControl)} unit="ms" />
            <SummaryTile
                label="Negative Primed RT"
                value={formatMetric(summary.medRtNegativePriming)}
                unit="ms"
                sub="(Slower)"
            />
        </SummaryGrid>
    )
}

export const negativePrimingTask: TaskNode<NegativePrimingConfig, NegativePrimingTrial, NegativePrimingSummary> = {
    taskName: "negative_priming",
    taskVersion: "1.0",
    displayName: "Negative Priming",
    defaultConfig: {
        trialsCount: 50,
        timeoutMs: 2000,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeNegativePrimingSummary,
    validateConfig: (cfg: any) => ({
        trialsCount: Number(cfg?.trialsCount) || 50,
        timeoutMs: Number(cfg?.timeoutMs) || 2000,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 4)
    })
}
