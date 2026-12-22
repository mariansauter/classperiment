"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { TaskNode } from "./registry"
import { formatMetric } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { clampPracticeTrials, PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import {
    buildPsychomotorVigilanceTrialPlan,
    computePsychomotorVigilanceSummary,
    LAPSE_THRESHOLD_MS,
    type PsychomotorVigilanceSummary,
    type PsychomotorVigilanceTrial
} from "./psychomotorVigilanceLogic"
import { useCoverPause } from "./useCoverPause"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface PsychomotorVigilanceConfig {
    trialsCount: number
    minForeperiodMs: number
    maxForeperiodMs: number
    timeoutMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

export type { PsychomotorVigilanceSummary, PsychomotorVigilanceTrial } from "./psychomotorVigilanceLogic"

// The space bar and Enter answer here, so the "Start the real task" button
// takes no key for this long (a late press meant for the last practice
// trial would start the scored block unread)
const PRACTICE_TRANSITION_ARM_MS = 600

const InstructionsComp = ({ config }: { config: PsychomotorVigilanceConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Psychomotor Vigilance Task</h3>
            <p>Keep watching the center of the screen.</p>
            {isTouchDevice
                ? <p>After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.</p>
                : <p>After an unpredictable delay, a bright target will appear. Press <strong>Respond</strong> as quickly as you can.</p>}
            <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
                <div className="space-y-2 text-center">
                    <div className="border-b border-primary/20 pb-1 font-bold">{isTouchDevice ? "Touch Buttons" : "Response Key"}</div>
                    <div className="mt-2 font-mono text-sm">{isTouchDevice ? "Tap either side button" : "[J] Respond"}</div>
                </div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm italic text-muted-foreground">Total trials: {config.trialsCount}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "WAIT" | "STIMULUS" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again with its planned
// foreperiod (the wait starts anew, so the time since the last stimulus is
// longer once); the practice-complete screen and the end hold
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "WAIT", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: PsychomotorVigilanceConfig; onComplete: (trials: PsychomotorVigilanceTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<PsychomotorVigilanceTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [stimTime, setStimTime] = useState(0)
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    // practice first (psychomotorVigilanceLogic.ts); no feedback after a
    // practice trial: there is no wrong answer here
    const plan = useMemo(
        () => buildPsychomotorVigilanceTrialPlan(config.trialsCount, config.minForeperiodMs, config.maxForeperiodMs, practiceCount),
        [config.maxForeperiodMs, config.minForeperiodMs, config.trialsCount, practiceCount]
    )

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    const finalizeTrial = useCallback((trial: PsychomotorVigilanceTrial) => {
        if (answeredTrialRef.current === trial.trialIndex) return
        answeredTrialRef.current = trial.trialIndex

        setTrials((previous) => [...previous, trial])
        reportTaskProgress(trial.trialIndex + 1, plan.length)

        if (currentTrialIdx >= plan.length - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
            return
        }

        const next = plan[currentTrialIdx + 1]
        setPhase(trial.isPractice && next && !next.isPractice ? "PRACTICE_TRANSITION" : "ITI")
        setCurrentTrialIdx((previous) => previous + 1)
    }, [currentTrialIdx, plan, onComplete, trials])

    const handleInput = useCallback((keyValue: string) => {
        if (phase !== "STIMULUS" || isPaused()) return

        if (!["j", "space", "enter"].includes(keyValue)) return

        const rt = performance.now() - stimTime
        finalizeTrial({
            trialIndex: currentTrialIdx,
            isPractice: plan[currentTrialIdx].isPractice,
            foreperiodMs: plan[currentTrialIdx].foreperiodMs,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 100,
            lapse: rt >= LAPSE_THRESHOLD_MS,
            timestampIso: new Date().toISOString()
        })
    }, [currentTrialIdx, finalizeTrial, plan, phase, isPaused, stimTime])

    useEffect(() => {
        const keydown = (event: KeyboardEvent) => handleInput(keyToken(event) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const timer = setTimeout(() => setPhase("WAIT"), 1000)
            return () => clearTimeout(timer)
        }

        if (phase === "WAIT") {
            const timer = setTimeout(() => {
                setStimTime(performance.now())
                setPhase("STIMULUS")
            }, plan[currentTrialIdx].foreperiodMs)
            return () => clearTimeout(timer)
        }

        if (phase === "STIMULUS") {
            const timer = setTimeout(() => {
                if (isPaused()) return
                finalizeTrial({
                    trialIndex: currentTrialIdx,
                    isPractice: plan[currentTrialIdx].isPractice,
                    foreperiodMs: plan[currentTrialIdx].foreperiodMs,
                    rtMs: config.timeoutMs,
                    timeout: true,
                    suspectRT: false,
                    lapse: true,
                    timestampIso: new Date().toISOString()
                })
            }, config.timeoutMs)
            return () => clearTimeout(timer)
        }

        if (phase === "ITI") {
            const timer = setTimeout(() => setPhase("WAIT"), 500)
            return () => clearTimeout(timer)
        }
    }, [config.timeoutMs, currentTrialIdx, finalizeTrial, plan, phase, paused, isPaused])

    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("WAIT")} armDelayMs={PRACTICE_TRANSITION_ARM_MS} />
    if (phase === "COMPLETE") return null

    // Practice only: the badge (a frame label, draws nothing here). A run
    // without practice renders exactly what it did before v0.25.0.
    const practiceMark = plan[currentTrialIdx]?.isPractice && <PracticeBadge />

    if (phase === "GET_READY") return <><div className="text-2xl font-bold">Get Ready...</div>{practiceMark}</>

    if (phase === "WAIT") {
        return (
            <>
                <div className="flex flex-col items-center gap-4">
                    <div className="h-8 w-8 rounded-full border-4 border-muted-foreground/30" />
                    <div className="text-sm font-semibold uppercase tracking-[0.25em] text-muted-foreground">Stay Ready</div>
                </div>
                {practiceMark}
            </>
        )
    }

    if (phase === "STIMULUS") {
        return (
            <>
                <div className="flex flex-col items-center gap-6">
                    <div className="h-24 w-24 animate-pulse rounded-full bg-primary shadow-[0_0_50px_rgba(59,130,246,0.4)]" />
                    <div className="text-lg font-black uppercase tracking-[0.3em] text-primary">Respond</div>
                </div>
                {practiceMark}
            </>
        )
    }

    // ITI: an empty stage
    return <>{null}{practiceMark}</>
}

const SummaryComp = ({ summary }: { summary: PsychomotorVigilanceSummary }) => {
    // Nine tiles. The three wide ones (Lapses, Slow Trials, Quality Flags) make
    // 12 cells that fill every row without a gap at 2, 3 and 4 columns
    // (phone, medium, desktop result column) instead of leaving 4+4+1.
    return (
        <SummaryGrid>
            <SummaryTile label="Lapses" value={formatMetric(summary.lapseCount)} emphasis wide />
            <SummaryTile label="Median RT" value={formatMetric(summary.medianRt)} unit="ms" />
            <SummaryTile
                label="RT Variability"
                value={formatMetric(summary.rtVariability)}
                unit="ms"
                sub={<>Timeouts: {formatMetric(summary.timeoutRate, "%")}</>}
            />
            <SummaryTile label="Slow Trials" value={formatMetric(summary.slowTrialPct)} unit="%" sub="RT ≥ 500ms" wide />
            <SummaryTile label="Short-Wait RT" value={formatMetric(summary.medianRtShortForeperiod)} unit="ms" sub="Wait < 2.5s" />
            <SummaryTile label="Long-Wait RT" value={formatMetric(summary.medianRtLongForeperiod)} unit="ms" sub="Wait ≥ 2.5s" />
            <SummaryTile
                label="Wait-Time Effect"
                value={formatMetric(summary.foreperiodEffectMs, "", { signed: true })}
                unit="ms"
                sub="Short − long wait"
            />
            <SummaryTile
                label="Vigilance Decrement"
                value={formatMetric(summary.timeOnTaskSlopeMsPerMin, "", { signed: true })}
                unit="ms/min"
                sub="RT change per minute"
            />
            {/* two flags of equal rank: small stacked lines instead of one big value */}
            <SummaryTile
                label="Quality Flags"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Suspect: {summary.suspectWarning ? "High" : "OK"}</span>
                        <span className="block">Timeouts: {summary.timeoutWarning ? "High" : "OK"}</span>
                    </span>
                }
                wide
            />
        </SummaryGrid>
    )
}

export const psychomotorVigilanceTask: TaskNode<PsychomotorVigilanceConfig, PsychomotorVigilanceTrial, PsychomotorVigilanceSummary> = {
    taskName: "psychomotor_vigilance",
    taskVersion: "1.0",
    displayName: "Psychomotor Vigilance Task",
    defaultConfig: {
        trialsCount: 55,
        minForeperiodMs: 1000,
        maxForeperiodMs: 4000,
        timeoutMs: 2000,
        practiceTrials: 2
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computePsychomotorVigilanceSummary,
    validateConfig: (config: any) => ({
        trialsCount: Number(config?.trialsCount) || 55,
        minForeperiodMs: Number(config?.minForeperiodMs) || 1000,
        maxForeperiodMs: Number(config?.maxForeperiodMs) || 4000,
        timeoutMs: Number(config?.timeoutMs) || 2000,
        practiceTrials: clampPracticeTrials(config?.practiceTrials, 2)
    })
}
