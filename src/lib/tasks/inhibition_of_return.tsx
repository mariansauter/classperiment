"use client"
// Inhibition of return (inhibition_of_return): three boxes, a flash (the
// cue) in the left or the right outer box, non-predictive, then the target
// after a long, jittered cue-target interval. 1.1 (v0.18.21): the target is
// a triangle pointing up or down, and the student answers its direction (F
// up, J down, or the two side buttons on a phone), never its location, so
// the flash cannot prime the response; the mean SOA is a setting. The deck,
// the records and the scoring live in inhibitionOfReturnLogic.ts; the
// timing and the settings in taskMetadata.ts (IOR_TIMING,
// InhibitionOfReturnSettings). v0.25.0: an unscored practice block with
// feedback comes first, and a turned phone pauses the run (useCoverPause.ts).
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
import { IOR_DEFAULT_CONFIG, IOR_TASK_VERSION, IOR_TIMING, validateInhibitionOfReturnConfig, type InhibitionOfReturnSettings } from "./taskMetadata"
import { buildIorTrialPlan, computeIorSummary, iorConditionOf, iorShapeForKey, type IorPlannedStimulus, type IORSummary, type IORTrial } from "./inhibitionOfReturnLogic"
import type { PosnerShape } from "./posnerCueingLogic"
import { useCoverPause } from "./useCoverPause"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export type IORConfig = InhibitionOfReturnSettings
export type { IORSummary, IORTrial } from "./inhibitionOfReturnLogic"

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "Answer the direction of the triangle; ignore the flash and the box."

// the target: a triangle pointing up or down, drawn the same size either way
const Triangle = ({ shape, className }: { shape: PosnerShape; className?: string }) => (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} data-ior-shape={shape}>
        <polygon points={shape === "up" ? "50,8 94,88 6,88" : "50,92 94,12 6,12"} fill="currentColor" />
    </svg>
)

const InstructionsComp = ({ config }: { config: IORConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Inhibition of Return</h3>
            <p>You will see three boxes on the screen. Keep your eyes on the center box.</p>
            <p>One of the outer boxes will briefly flash (the cue). <strong>Ignore the flash</strong>.</p>
            <p>Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.</p>
            <p>Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex flex-col items-center gap-4 mt-4 shadow-inner">
                <div className="font-bold border-b border-primary/20 pb-1 w-full text-center">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                <div className="flex justify-around w-full max-w-xs font-mono text-sm mt-2">
                    <div className="flex flex-col items-center gap-1">
                        {!isTouchDevice && <span className="text-xl font-black bg-background px-3 py-2 rounded border shadow-sm">F</span>}
                        <span className="font-bold">▲ Up</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        {!isTouchDevice && <span className="text-xl font-black bg-background px-3 py-2 rounded border shadow-sm">J</span>}
                        <span className="font-bold">▼ Down</span>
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

type Phase = "GET_READY" | "FIXATION" | "CUE" | "SOA" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again from its fixation
// (flash and target included). FEEDBACK holds (its trial is recorded and the
// index moves on only when it ends; it is shown again in full), as do the
// practice-complete screen and the end.
const RESTART_PHASES: readonly Phase[] = ["GET_READY", "FIXATION", "CUE", "SOA", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: IORConfig, onComplete: (trials: IORTrial[]) => void }) => {
    // the raw stored config (a 1.0 session has no SOA): clamped here
    const { trialsCount, timeoutMs, soaMs } = validateInhibitionOfReturnConfig(config)
    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)
    const [phase, setPhase] = useState<Phase>("GET_READY")
    const [trials, setTrials] = useState<IORTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const [stimuli, setStimuli] = useState<IorPlannedStimulus[]>([])
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    useEffect(() => {
        // the practice first, then the scored deck (inhibitionOfReturnLogic.ts)
        setStimuli(buildIorTrialPlan(trialsCount, soaMs, practiceCount))
    }, [trialsCount, soaMs, practiceCount])

    const totalTrials = stimuli.length
    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    const finishTrial = useCallback((response: PosnerShape | null, rt: number, timeout: boolean) => {
        const stim = stimuli[currentTrialIdx]
        if (!stim) return
        const trial: IORTrial = {
            trialIndex: currentTrialIdx,
            isPractice: stim.isPractice,
            cueLocation: stim.cueLocation,
            targetLocation: stim.targetLocation,
            targetShape: stim.targetShape,
            condition: iorConditionOf(stim),
            soaMs: stim.soaMs,
            response,
            correct: response !== null && response === stim.targetShape,
            rtMs: Math.round(rt),
            timeout,
            suspectRT: !timeout && rt < 150,
            timestampIso: new Date().toISOString()
        }
        setTrials(prev => [...prev, trial])
        reportTaskProgress(currentTrialIdx + 1, totalTrials)

        if (currentTrialIdx >= totalTrials - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
        } else if (stim.isPractice) {
            // the FEEDBACK timer moves on to the next trial
            setFeedback(timeout ? "timeout" : trial.correct ? "correct" : "wrong")
            setPhase("FEEDBACK")
        } else {
            setPhase("ITI")
            setCurrentTrialIdx(prev => prev + 1)
        }
    }, [currentTrialIdx, onComplete, stimuli, totalTrials, trials])

    // the answer: F or J (the side buttons send the same keys), only while the target is on
    const handleInput = useCallback((keyVal: string) => {
        if (phase !== "STIMULUS" || isPaused()) return
        const shape = iorShapeForKey(keyVal)
        if (!shape) return
        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx
        finishTrial(shape, performance.now() - stimTime, false)
    }, [currentTrialIdx, finishTrial, isPaused, phase, stimTime])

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
                finishTrial(null, timeoutMs, true)
            }, timeoutMs)
            return () => clearTimeout(timer)
        }
    }, [phase, paused, isPaused, currentTrialIdx, finishTrial, timeoutMs])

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

    // Phase transitions: the flash lasts IOR_TIMING.CUE_MS, the blank up to the
    // trial's SOA follows, the interval between trials is jittered
    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const t = setTimeout(() => setPhase("FIXATION"), IOR_TIMING.GET_READY_MS)
            return () => clearTimeout(t)
        }
        if (phase === "FIXATION") {
            const t = setTimeout(() => setPhase("CUE"), IOR_TIMING.FIXATION_MS)
            return () => clearTimeout(t)
        }
        if (phase === "CUE") {
            const t = setTimeout(() => setPhase("SOA"), IOR_TIMING.CUE_MS)
            return () => clearTimeout(t)
        }
        if (phase === "SOA") {
            const gap = Math.max(0, (stimuli[currentTrialIdx]?.soaMs ?? soaMs) - IOR_TIMING.CUE_MS)
            const t = setTimeout(() => {
                setPhase("STIMULUS")
                setStimTime(performance.now())
            }, gap)
            return () => clearTimeout(t)
        }
        if (phase === "ITI") {
            const t = setTimeout(() => setPhase("FIXATION"), IOR_TIMING.ITI_MIN_MS + Math.floor(Math.random() * (IOR_TIMING.ITI_MAX_MS - IOR_TIMING.ITI_MIN_MS)))
            return () => clearTimeout(t)
        }
    }, [phase, paused, currentTrialIdx, stimuli, soaMs])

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
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />{practiceMarks}</>

    const showCueLeft = phase === "CUE" && stim?.cueLocation === "left"
    const showCueRight = phase === "CUE" && stim?.cueLocation === "right"
    const showTargetLeft = phase === "STIMULUS" && stim?.targetLocation === "left"
    const showTargetRight = phase === "STIMULUS" && stim?.targetLocation === "right"
    const shape = stim?.targetShape ?? "up"
    // Center fixation is always present except in GET_READY and COMPLETE

    return (
        <>
        <div
            className="flex items-center justify-center gap-8 md:gap-16 w-full select-none"
            data-ior-phase={phase}
            data-ior-trial={currentTrialIdx + 1}
            data-ior-target={phase === "STIMULUS" ? shape : undefined}
            data-ior-side={phase === "STIMULUS" ? stim?.targetLocation : undefined}
        >
            {/* Left Box */}
            <div className={`w-24 h-24 md:w-32 md:h-32 border-4 rounded flex items-center justify-center transition-colors
                ${showCueLeft ? "border-primary bg-primary/20 shadow-lg scale-110" : "border-muted-foreground/30 bg-background"}`}>
                {showTargetLeft && <Triangle shape={shape} className="w-14 h-14 md:w-20 md:h-20 text-foreground" />}
            </div>

            {/* Center Fixation */}
            <div className="w-24 h-24 md:w-32 md:h-32 border-4 rounded border-muted-foreground/30 bg-background flex items-center justify-center">
                <span className="text-3xl font-bold">+</span>
            </div>

            {/* Right Box */}
            <div className={`w-24 h-24 md:w-32 md:h-32 border-4 rounded flex items-center justify-center transition-colors
                ${showCueRight ? "border-primary bg-primary/20 shadow-lg scale-110" : "border-muted-foreground/30 bg-background"}`}>
                {showTargetRight && <Triangle shape={shape} className="w-14 h-14 md:w-20 md:h-20 text-foreground" />}
            </div>
        </div>
        {practiceMarks}
        </>
    )
}

const SummaryComp = ({ summary }: { summary: IORSummary }) => {
    return (
        <SummaryGrid>
            {/* wide: the long label fits, and the two RT tiles share the next row on phones */}
            <SummaryTile
                label="Inhibition of Return (IOR)"
                value={formatMetric(summary.iorEffect, "", { signed: true })}
                unit="ms"
                sub="Cued RT - Uncued RT"
                title="Time relative difference (Cued vs Uncued)"
                emphasis
                wide
            />
            <SummaryTile label="Uncued RT" value={formatMetric(summary.medRtUncued)} unit="ms" />
            <SummaryTile label="Cued RT" value={formatMetric(summary.medRtCued)} unit="ms" sub="(Slower)" />
        </SummaryGrid>
    )
}

export const inhibitionOfReturnTask: TaskNode<IORConfig, IORTrial, IORSummary> = {
    taskName: "inhibition_of_return",
    taskVersion: IOR_TASK_VERSION,
    displayName: "Inhibition of Return (IOR)",
    defaultConfig: { ...IOR_DEFAULT_CONFIG },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: (trials) => computeIorSummary(trials),
    validateConfig: validateInhibitionOfReturnConfig
}
