"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { TaskNode } from "./registry"
import {
    buildStimulusQualityTrialPlan,
    computeStimulusQualitySummary,
    type StimulusQualitySummary,
    type StimulusQualityTrial
} from "./stimulusQualityLogic"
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
import { useCoverPause } from "./useCoverPause"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface StimulusQualityConfig {
    trialsCount: number
    timeoutMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

// trial and summary types and the scoring live in stimulusQualityLogic.ts
export type { StimulusQualitySummary, StimulusQualityTrial }

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "2 → left, 5 → right, however clear the digit looks."

const InstructionsComp = ({ config }: { config: StimulusQualityConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Stimulus Quality</h3>
            <p>You will see either the digit <strong>2</strong> or <strong>5</strong>.</p>
            <p>Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.</p>
            <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
                <div className="space-y-2 text-center">
                    <div className="border-b border-primary/20 pb-1 font-bold">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="mt-2 flex flex-col gap-2 font-mono text-sm">
                        <div className="flex w-20 justify-between">{!isTouchDevice && <span>[F]</span>}<span>2</span></div>
                        <div className="flex w-20 justify-between">{!isTouchDevice && <span>[J]</span>}<span>5</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
                </div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm italic text-muted-foreground">Total trials: {config.trialsCount}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again. FEEDBACK holds
// (its trial is recorded and the index moves on only when it ends; it is
// shown again in full), as do the practice-complete screen and the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: StimulusQualityConfig; onComplete: (trials: StimulusQualityTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<StimulusQualityTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [stimTime, setStimTime] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    // practice first, then the scored deck (stimulusQualityLogic.ts)
    const stimuli = useMemo(() => buildStimulusQualityTrialPlan(config.trialsCount, practiceCount), [config.trialsCount, practiceCount])

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    const finalizeTrial = useCallback((trial: StimulusQualityTrial) => {
        if (answeredTrialRef.current === trial.trialIndex) return
        answeredTrialRef.current = trial.trialIndex

        setTrials((previous) => [...previous, trial])
        reportTaskProgress(trial.trialIndex + 1, stimuli.length)

        if (currentTrialIdx >= stimuli.length - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
            return
        }

        if (trial.isPractice) {
            // the FEEDBACK timer moves on to the next trial
            setFeedback(trial.timeout ? "timeout" : trial.correct ? "correct" : "wrong")
            setPhase("FEEDBACK")
            return
        }

        setPhase("ITI")
        setCurrentTrialIdx((previous) => previous + 1)
    }, [currentTrialIdx, onComplete, stimuli.length, trials])

    const handleInput = useCallback((keyValue: string) => {
        if (phase !== "STIMULUS" || isPaused()) return

        const responseMap: Record<string, "2" | "5"> = { f: "2", j: "5" }
        const response = responseMap[keyValue]
        if (!response) return

        const stimulus = stimuli[currentTrialIdx]
        const rt = performance.now() - stimTime

        finalizeTrial({
            trialIndex: currentTrialIdx,
            isPractice: stimulus.isPractice,
            digit: stimulus.digit,
            quality: stimulus.quality,
            response,
            correct: response === stimulus.digit,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
            timestampIso: new Date().toISOString()
        })
    }, [currentTrialIdx, finalizeTrial, phase, isPaused, stimTime, stimuli])

    useEffect(() => {
        const keydown = (event: KeyboardEvent) => handleInput(keyToken(event) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    useEffect(() => {
        if (phase !== "STIMULUS" || paused) return

        const timer = setTimeout(() => {
            if (isPaused()) return
            const stimulus = stimuli[currentTrialIdx]
            finalizeTrial({
                trialIndex: currentTrialIdx,
                isPractice: stimulus.isPractice,
                digit: stimulus.digit,
                quality: stimulus.quality,
                response: null,
                correct: false,
                rtMs: config.timeoutMs,
                timeout: true,
                suspectRT: false,
                timestampIso: new Date().toISOString()
            })
        }, config.timeoutMs)

        return () => clearTimeout(timer)
    }, [config.timeoutMs, currentTrialIdx, finalizeTrial, phase, paused, isPaused, stimuli])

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

    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const timer = setTimeout(() => setPhase("FIXATION"), 1000)
            return () => clearTimeout(timer)
        }

        if (phase === "FIXATION") {
            const timer = setTimeout(() => {
                setStimTime(performance.now())
                setPhase("STIMULUS")
            }, 300)
            return () => clearTimeout(timer)
        }

        if (phase === "ITI") {
            const timer = setTimeout(() => setPhase("FIXATION"), 250)
            return () => clearTimeout(timer)
        }
    }, [phase, paused])

    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />
    if (phase === "COMPLETE") return null

    const stimulus = stimuli[currentTrialIdx]
    // Practice only: the badge (a frame label, draws nothing here) and the
    // feedback announcer, which stays mounted through every trial phase. A
    // run without practice renders exactly what it did before v0.25.0.
    const practiceMarks = (
        <>
            {stimulus?.isPractice && <PracticeBadge />}
            {practiceCount > 0 && <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={PRACTICE_REMINDER} />}
        </>
    )

    if (phase === "GET_READY") return <><div className="text-2xl font-bold">Get Ready...</div>{practiceMarks}</>
    if (phase === "FIXATION") return <><div className="text-6xl font-black">+</div>{practiceMarks}</>
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />{practiceMarks}</>

    if (phase === "STIMULUS") {
        // defensive: never crash the runner on an out-of-bounds index
        if (!stimulus) return <>{null}{practiceMarks}</>
        return (
            <>
                <div className="relative flex h-40 w-56 items-center justify-center rounded-3xl border bg-background shadow-inner">
                    <div
                        className="text-[7rem] font-black"
                        style={stimulus.quality === "degraded"
                            ? { filter: "blur(1.5px) contrast(0.7)", opacity: 0.7, textShadow: "0 0 10px rgba(0,0,0,0.15)" }
                            : undefined}
                    >
                        {stimulus.digit}
                    </div>
                    {stimulus.quality === "degraded" && (
                        <div className="pointer-events-none absolute inset-0 rounded-3xl bg-[radial-gradient(circle_at_20%_20%,rgba(0,0,0,0.06),transparent_20%),radial-gradient(circle_at_70%_45%,rgba(0,0,0,0.08),transparent_24%),radial-gradient(circle_at_45%_80%,rgba(0,0,0,0.05),transparent_18%)]" />
                    )}
                </div>
                {practiceMarks}
            </>
        )
    }

    // ITI: an empty stage
    return <>{null}{practiceMarks}</>
}

const SummaryComp = ({ summary }: { summary: StimulusQualitySummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile label="Quality Cost" value={formatMetric(summary.qualityCost)} unit="ms" emphasis />
            <SummaryTile
                label="Clear Stimuli"
                value={formatMetric(summary.clearRt)}
                unit="ms"
                sub={<>Acc: {formatMetric(summary.clearAcc, "%")}</>}
            />
            <SummaryTile
                label="Degraded Stimuli"
                value={formatMetric(summary.degradedRt)}
                unit="ms"
                sub={<>Acc: {formatMetric(summary.degradedAcc, "%")}</>}
            />
            {/* two flags, no headline number: small lines in the value slot */}
            <SummaryTile
                label="Quality Flags"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Suspect: {summary.suspectWarning ? "High" : "OK"}</span>
                        <span className="block">Timeouts: {summary.timeoutWarning ? "High" : "OK"}</span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}

export const stimulusQualityTask: TaskNode<StimulusQualityConfig, StimulusQualityTrial, StimulusQualitySummary> = {
    taskName: "stimulus_quality",
    taskVersion: "1.0",
    displayName: "Stimulus Quality Task",
    defaultConfig: {
        trialsCount: 40,
        timeoutMs: 1800,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeStimulusQualitySummary,
    validateConfig: (config: any) => ({
        trialsCount: Number(config?.trialsCount) || 40,
        timeoutMs: Number(config?.timeoutMs) || 1800,
        practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
    })
}
