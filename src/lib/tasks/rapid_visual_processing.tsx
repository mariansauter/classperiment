"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { TaskNode } from "./registry"
import {
    buildRapidVisualProcessingTrialPlan,
    computeRapidVisualProcessingSummary,
    type RapidVisualProcessingSummary,
    type RapidVisualProcessingTrial
} from "./rapidVisualProcessingLogic"
import { RAPID_VISUAL_PROCESSING_TASK_VERSION } from "./taskMetadata"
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

export interface RapidVisualProcessingConfig {
    trialsCount: number
    streamRateMs: number
    timeoutMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "Present only when 2, 4, 6 came in a row, in that order."

export type { RapidVisualProcessingSummary, RapidVisualProcessingTrial } from "./rapidVisualProcessingLogic"

const InstructionsComp = ({ config }: { config: RapidVisualProcessingConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Rapid Visual Processing</h3>
            <p>You will see short rapid streams of digits.</p>
            <p>Your job is to decide whether the target sequence <strong>2-4-6</strong> appeared in the stream.</p>
            <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
                <div className="space-y-2 text-center">
                    <div className="border-b border-primary/20 pb-1 font-bold">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="mt-2 flex flex-col gap-2 font-mono text-sm">
                        <div className="flex w-28 justify-between">{!isTouchDevice && <span>[F]</span>}<span>Absent</span></div>
                        <div className="flex w-28 justify-between">{!isTouchDevice && <span>[J]</span>}<span>Present</span></div>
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

type RunnerPhase = "GET_READY" | "FIXATION" | "STREAM" | "RESPONSE" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again with its whole
// stream (the same digits from the first one: a 2-4-6 may straddle the
// moment of the turn). FEEDBACK holds (its trial is recorded and the index
// moves on only when it ends), as do the practice-complete screen and the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STREAM", "RESPONSE", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: RapidVisualProcessingConfig; onComplete: (trials: RapidVisualProcessingTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<RapidVisualProcessingTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [streamIndex, setStreamIndex] = useState(0)
    const [responseStartTime, setResponseStartTime] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => {
        setStreamIndex(0)
        setPhase("GET_READY")
    })

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    // practice first (rapidVisualProcessingLogic.ts)
    const trialPlan = useMemo(() => buildRapidVisualProcessingTrialPlan(config.trialsCount, practiceCount), [config.trialsCount, practiceCount])

    const current = trialPlan[currentTrialIdx]

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "RESPONSE". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    const finalizeTrial = useCallback((trial: RapidVisualProcessingTrial) => {
        if (answeredTrialRef.current === trial.trialIndex) return
        answeredTrialRef.current = trial.trialIndex

        setTrials((previous) => [...previous, trial])
        reportTaskProgress(trial.trialIndex + 1, trialPlan.length)

        if (currentTrialIdx >= trialPlan.length - 1) {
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
        setStreamIndex(0)
    }, [currentTrialIdx, onComplete, trialPlan.length, trials])

    const handleInput = useCallback((keyValue: string) => {
        if (phase !== "RESPONSE" || !current || isPaused()) return

        const responseMap: Record<string, "absent" | "present"> = { f: "absent", j: "present" }
        const response = responseMap[keyValue]
        if (!response) return

        const rt = performance.now() - responseStartTime

        finalizeTrial({
            trialIndex: currentTrialIdx,
            isPractice: current.isPractice,
            digits: current.digits,
            isTarget: current.isTarget,
            response,
            correct: (response === "present") === current.isTarget,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
            timestampIso: new Date().toISOString()
        })
    }, [current, currentTrialIdx, finalizeTrial, phase, isPaused, responseStartTime])

    useEffect(() => {
        const keydown = (event: KeyboardEvent) => handleInput(keyToken(event) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    // Practice feedback, then the next practice trial, or the
    // "Start the real task" screen after the last one
    useEffect(() => {
        if (phase !== "FEEDBACK" || paused) return

        const timer = setTimeout(() => {
            const next = trialPlan[currentTrialIdx + 1]
            // never empty: the scored deck follows the practice block, and
            // the last trial of a run ends it before any feedback
            if (!next) return
            setCurrentTrialIdx(currentTrialIdx + 1)
            setStreamIndex(0)
            setPhase(next.isPractice ? "ITI" : "PRACTICE_TRANSITION")
        }, getPracticeFeedbackMs(feedback))
        return () => clearTimeout(timer)
    }, [phase, paused, currentTrialIdx, feedback, trialPlan])

    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const timer = setTimeout(() => setPhase("FIXATION"), 1000)
            return () => clearTimeout(timer)
        }

        if (phase === "FIXATION") {
            const timer = setTimeout(() => setPhase("STREAM"), 300)
            return () => clearTimeout(timer)
        }

        if (phase === "STREAM") {
            if (!current) return

            if (streamIndex >= current.digits.length - 1) {
                const timer = setTimeout(() => {
                    setPhase("RESPONSE")
                    setResponseStartTime(performance.now())
                }, config.streamRateMs)
                return () => clearTimeout(timer)
            }

            const timer = setTimeout(() => setStreamIndex((previous) => previous + 1), config.streamRateMs)
            return () => clearTimeout(timer)
        }

        if (phase === "RESPONSE" && current) {
            const timer = setTimeout(() => {
                if (isPaused()) return
                finalizeTrial({
                    trialIndex: currentTrialIdx,
                    isPractice: current.isPractice,
                    digits: current.digits,
                    isTarget: current.isTarget,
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

        if (phase === "ITI") {
            const timer = setTimeout(() => setPhase("FIXATION"), 300)
            return () => clearTimeout(timer)
        }
    }, [config.streamRateMs, config.timeoutMs, current, currentTrialIdx, finalizeTrial, phase, paused, isPaused, streamIndex])

    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />
    if (phase === "COMPLETE" || !current) return null

    // Practice only: the badge (a frame label, draws nothing here) and the
    // feedback announcer, which stays mounted through every trial phase. A
    // run without practice renders exactly what it did before v0.25.0.
    const practiceMarks = (
        <>
            {current.isPractice && <PracticeBadge />}
            {practiceCount > 0 && <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={PRACTICE_REMINDER} />}
        </>
    )

    if (phase === "GET_READY") return <><div className="text-2xl font-bold">Get Ready...</div>{practiceMarks}</>
    if (phase === "FIXATION") return <><div className="text-6xl font-black">+</div>{practiceMarks}</>
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />{practiceMarks}</>

    if (phase === "STREAM") {
        return <><div className="font-mono text-[7rem] font-black">{current.digits[streamIndex]}</div>{practiceMarks}</>
    }

    if (phase === "RESPONSE") {
        return (
            <>
                <div className="space-y-4 text-center">
                    <div className="text-sm font-bold uppercase tracking-[0.25em] text-muted-foreground">Did you see 2-4-6?</div>
                    <div className="text-4xl font-black">Target Present?</div>
                </div>
                {practiceMarks}
            </>
        )
    }

    // ITI: an empty stage
    return <>{null}{practiceMarks}</>
}

const SummaryComp = ({ summary }: { summary: RapidVisualProcessingSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile label="d-prime" value={formatMetric(summary.dPrime)} emphasis />
            <SummaryTile label="Accuracy" value={formatMetric(summary.accuracy)} unit="%" />
            {/* two values of equal rank: small stacked lines instead of one big value */}
            <SummaryTile
                label="Hit / False Alarm"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Hits: {formatMetric(summary.hitRate, "%")}</span>
                        <span className="block">FA: {formatMetric(summary.falseAlarmRate, "%")}</span>
                    </span>
                }
            />
            <SummaryTile label="Median RT" value={formatMetric(summary.medRt)} unit="ms" />
        </SummaryGrid>
    )
}

export const rapidVisualProcessingTask: TaskNode<RapidVisualProcessingConfig, RapidVisualProcessingTrial, RapidVisualProcessingSummary> = {
    taskName: "rapid_visual_processing",
    taskVersion: RAPID_VISUAL_PROCESSING_TASK_VERSION,
    displayName: "Rapid Visual Processing",
    defaultConfig: {
        trialsCount: 24,
        streamRateMs: 220,
        timeoutMs: 1500,
        practiceTrials: 2
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeRapidVisualProcessingSummary,
    validateConfig: (config: any) => ({
        trialsCount: Number(config?.trialsCount) || 24,
        streamRateMs: Number(config?.streamRateMs) || 220,
        timeoutMs: Number(config?.timeoutMs) || 1500,
        practiceTrials: clampPracticeTrials(config?.practiceTrials, 2)
    })
}
