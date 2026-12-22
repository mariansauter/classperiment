"use client"
import React, { useState, useEffect, useCallback, useRef } from "react"
import { TaskNode } from "./registry"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { differenceOrNull, medianOrNull, roundOrNull, shuffle } from "./taskMath"
import { formatMetric } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { clampPracticeTrials, filterMainTrials, PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import { useCoverPause } from "./useCoverPause"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface FlankerConfig {
    trialsCount: number
    timeoutMs: number
    practiceTrials: number
}

export interface FlankerTrial {
    trialIndex: number
    isPractice: boolean
    condition: "congruent" | "incongruent"
    targetDirection: "left" | "right"
    response: "left" | "right" | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface FlankerSummary {
    // null = no correct trial in that condition (no median, no effect)
    medCongruent: number | null
    medIncongruent: number | null
    errCongruent: string
    errIncongruent: string
    flankerEffect: number | null
    suspectCount: number
    suspectWarning: boolean
    timeoutRate: number
    timeoutWarning: boolean
}

const InstructionsComp = ({ config }: { config: FlankerConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Flanker Task</h3>
            <p>You will see a row of 5 arrows on the screen.</p>
            <p>Your task is to identify the direction of the <strong>CENTER arrow</strong> as quickly and accurately as possible, ignoring the flanking arrows on the outside.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                        <div className="flex justify-between w-32">{!isTouchDevice && <span>[F]</span>} <span className="font-bold">&larr; Left</span></div>
                        <div className="flex justify-between w-32">{!isTouchDevice && <span>[J]</span>} <span className="font-bold">Right &rarr;</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
                </div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {config.trialsCount}</p>
        </div>
    )
}

const PreviewComp = () => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-4">
            <div className="text-5xl font-mono font-black tracking-widest">{"<<><<"}</div>
            <div className="flex gap-3 font-mono text-xs">
                <div className="flex items-center gap-2 rounded border bg-background px-2 py-1">
                    {!isTouchDevice && <span>[F]</span>}
                    <span className="font-bold">&larr; Left</span>
                </div>
                <div className="flex items-center gap-2 rounded border bg-background px-2 py-1">
                    {!isTouchDevice && <span>[J]</span>}
                    <span className="font-bold">Right &rarr;</span>
                </div>
            </div>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again; the
// practice-complete screen and the end hold
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: FlankerConfig, onComplete: (trials: FlankerTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<FlankerTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // Stimuli Gen
    type StimulusDef = { str: string, targetDirection: "left" | "right", condition: "congruent" | "incongruent", isPractice: boolean }
    const [stimuli, setStimuli] = useState<StimulusDef[]>([])

    useEffect(() => {
        // Exact balanced deck: 50/50 congruent/incongruent, direction balanced within condition
        const congruentCount = Math.floor(config.trialsCount / 2)
        const incongruentCount = config.trialsCount - congruentCount

        const makeStimulus = (condition: "congruent" | "incongruent", targetDirection: "left" | "right", isPractice: boolean): StimulusDef => {
            const target = targetDirection === "left" ? "<" : ">"
            const flanker = condition === "congruent" ? target : (targetDirection === "left" ? ">" : "<")
            return {
                str: `${flanker}${flanker}${target}${flanker}${flanker}`,
                targetDirection,
                condition,
                isPractice
            }
        }

        const buildCondition = (condition: "congruent" | "incongruent", count: number): StimulusDef[] => {
            const targets: ("left" | "right")[] = []
            for (let i = 0; i < Math.floor(count / 2); i++) targets.push("left", "right")
            if (count % 2 !== 0) targets.push(Math.random() > 0.5 ? "left" : "right")

            return targets.map(targetDirection => makeStimulus(condition, targetDirection, false))
        }

        // Practice block: alternating congruent/incongruent with randomized target
        // directions; generated separately so the exact balanced main deck below
        // is untouched
        const practiceCount = clampPracticeTrials(config.practiceTrials, 0)
        const practice = Array.from({ length: practiceCount }, (_, index) =>
            makeStimulus(index % 2 === 0 ? "congruent" : "incongruent", Math.random() > 0.5 ? "left" : "right", true))

        setStimuli([
            ...practice,
            ...shuffle([
                ...buildCondition("congruent", congruentCount),
                ...buildCondition("incongruent", incongruentCount)
            ])
        ])
    }, [config.trialsCount, config.practiceTrials])

    const totalTrials = stimuli.length
    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    const handleInput = useCallback((keyVal: string) => {
        if (phase !== "STIMULUS" || isPaused()) return

        const rt = performance.now() - stimTime
        const stim = stimuli[currentTrialIdx]

        const keyMap: Record<string, "left" | "right"> = { f: 'left', j: 'right' }
        const mappedDir = keyMap[keyVal]
        if (!mappedDir) return

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        const trial: FlankerTrial = {
            trialIndex: currentTrialIdx,
            isPractice: stim.isPractice,
            condition: stim.condition,
            targetDirection: stim.targetDirection,
            response: mappedDir,
            correct: mappedDir === stim.targetDirection,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
            timestampIso: new Date().toISOString()
        }

        setTrials(prev => [...prev, trial])
        reportTaskProgress(currentTrialIdx + 1, totalTrials)

        if (currentTrialIdx >= totalTrials - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
        } else {
            const nextStim = stimuli[currentTrialIdx + 1]
            setPhase(stim.isPractice && nextStim && !nextStim.isPractice ? "PRACTICE_TRANSITION" : "ITI")
            setCurrentTrialIdx(prev => prev + 1)
        }
    }, [phase, isPaused, stimTime, stimuli, currentTrialIdx, totalTrials, trials, onComplete])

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
                const trial: FlankerTrial = {
                    trialIndex: currentTrialIdx,
                    isPractice: stim.isPractice,
                    condition: stim.condition,
                    targetDirection: stim.targetDirection,
                    response: null,
                    correct: false,
                    rtMs: config.timeoutMs,
                    timeout: true,
                    suspectRT: false,
                    timestampIso: new Date().toISOString()
                }
                setTrials(prev => [...prev, trial])
                reportTaskProgress(currentTrialIdx + 1, totalTrials)
                if (currentTrialIdx >= totalTrials - 1) {
                    setPhase("COMPLETE")
                    onComplete([...trials, trial])
                } else {
                    const nextStim = stimuli[currentTrialIdx + 1]
                    setPhase(stim.isPractice && nextStim && !nextStim.isPractice ? "PRACTICE_TRANSITION" : "ITI")
                    setCurrentTrialIdx(prev => prev + 1)
                }
            }, config.timeoutMs)
            return () => clearTimeout(timer)
        }
    }, [phase, paused, isPaused, currentTrialIdx, stimuli, totalTrials, config.timeoutMs, trials, onComplete])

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

    if (phase === "GET_READY") return <div>Get Ready...</div>
    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />
    if (phase === "COMPLETE") return null

    const stim = stimuli[currentTrialIdx]
    // size container: the arrow row scales with the stage (.flanker-arrows in globals.css)
    return (
        <div className="relative flex w-full items-center justify-center self-stretch [container-type:inline-size]">
            {stim?.isPractice && <PracticeBadge />}
            {phase === "FIXATION" && <div className="text-6xl font-black">+</div>}
            {phase === "STIMULUS" && stim && (
                <div className="flanker-arrows font-mono font-black tracking-widest">{stim.str}</div>
            )}
        </div>
    )
}

const SummaryComp = ({ summary }: { summary: FlankerSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile label="Flanker Effect" value={formatMetric(summary.flankerEffect)} unit="ms" emphasis />
            <SummaryTile label="Congr. RT" value={formatMetric(summary.medCongruent)} unit="ms" sub={<>Err: {summary.errCongruent}%</>} />
            <SummaryTile label="Incong. RT" value={formatMetric(summary.medIncongruent)} unit="ms" sub={<>Err: {summary.errIncongruent}%</>} />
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

function computeFlankerSummary(trials: FlankerTrial[], meta?: any): FlankerSummary {
    const mainTrials = filterMainTrials(trials)
    // RT medians use correct responses only; error rates use all trials
    const rtTrials = mainTrials.filter(t => t.correct && !t.timeout && !t.suspectRT)
    const cong = mainTrials.filter(t => t.condition === "congruent")
    const incong = mainTrials.filter(t => t.condition === "incongruent")

    // a condition without a single correct trial has no median (null, not 0 ms)
    const cRt = roundOrNull(medianOrNull(rtTrials.filter(t => t.condition === "congruent").map(t => t.rtMs)))
    const iRt = roundOrNull(medianOrNull(rtTrials.filter(t => t.condition === "incongruent").map(t => t.rtMs)))

    return {
        medCongruent: cRt,
        medIncongruent: iRt,
        errCongruent: cong.length ? ((cong.filter(t => !t.correct).length / cong.length) * 100).toFixed(1) : "0.0",
        errIncongruent: incong.length ? ((incong.filter(t => !t.correct).length / incong.length) * 100).toFixed(1) : "0.0",
        flankerEffect: differenceOrNull(iRt, cRt),
        suspectCount: mainTrials.filter(t => t.suspectRT).length,
        suspectWarning: (mainTrials.filter(t => t.suspectRT).length / mainTrials.length) > 0.1,
        timeoutRate: Math.round((mainTrials.filter(t => t.timeout).length / mainTrials.length) * 100),
        timeoutWarning: (mainTrials.filter(t => t.timeout).length / mainTrials.length) > 0.1
    }
}

export const flankerTask: TaskNode<FlankerConfig, FlankerTrial, FlankerSummary> = {
    taskName: "flanker",
    taskVersion: "1.0",
    displayName: "Eriksen Flanker Task",
    defaultConfig: {
        trialsCount: 40,
        timeoutMs: 1500,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: computeFlankerSummary,
    validateConfig: (cfg: any) => ({
        trialsCount: Number(cfg?.trialsCount) || 40,
        timeoutMs: Number(cfg?.timeoutMs) || 1500,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 4)
    })
}
