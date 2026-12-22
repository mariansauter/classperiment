"use client"
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { TaskNode } from "./registry"
import { differenceOrNull, medianOrNull, roundOrNull } from "./taskMath"
import { formatMetric } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { PracticeBadge } from "./practice"
import { reportPracticeEnded } from "./taskPractice"
import { useCoverPause } from "./useCoverPause"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface SerialReactionTimeConfig {
    sequenceRepetitions: number
    timeoutMs: number
}

export interface SerialReactionTimeTrial {
    trialIndex: number
    blockType: "warmup" | "sequence" | "random"
    targetPosition: 0 | 1 | 2 | 3
    response: 0 | 1 | 2 | 3 | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface SerialReactionTimeSummary {
    sequenceMedianRt: number | null
    randomMedianRt: number | null
    disruptionCost: number | null
    sequenceAccuracy: number
    randomAccuracy: number
    suspectWarning: boolean
    timeoutWarning: boolean
}

// key: the printed letter; token: the keys.ts token the keydown is matched by
const RESPONSE_KEYS: Array<{ key: string; token: string; label: string; position: 0 | 1 | 2 | 3 }> = [
    { key: "F", token: "f", label: "Lane 1", position: 0 },
    { key: "G", token: "g", label: "Lane 2", position: 1 },
    { key: "H", token: "h", label: "Lane 3", position: 2 },
    { key: "J", token: "j", label: "Lane 4", position: 3 }
]

const REPEATING_SEQUENCE: Array<0 | 1 | 2 | 3> = [0, 1, 3, 2, 1, 0, 2, 3]

const WARMUP_TRIALS = 12
const RANDOM_PROBE_TRIALS = 16
const RESEQUENCE_REPETITIONS = 2
const LATE_SEQUENCE_WINDOW = 16

const makeRandomTargets = (length: number, previousTarget: 0 | 1 | 2 | 3 | null): Array<0 | 1 | 2 | 3> => {
    const targets: Array<0 | 1 | 2 | 3> = []
    let previous = previousTarget
    while (targets.length < length) {
        const choices = [0, 1, 2, 3].filter((choice) => choice !== previous) as Array<0 | 1 | 2 | 3>
        const next = choices[Math.floor(Math.random() * choices.length)]
        targets.push(next)
        previous = next
    }
    return targets
}

const InstructionsComp = ({ config }: { config: SerialReactionTimeConfig }) => {
    const totalTrials = WARMUP_TRIALS + REPEATING_SEQUENCE.length * (config.sequenceRepetitions + RESEQUENCE_REPETITIONS) + RANDOM_PROBE_TRIALS
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Serial Reaction Time Task</h3>
            <p>One of four locations will light up on each trial.</p>
            <p>{isTouchDevice ? "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task." : "Press or tap the matching lane as quickly and accurately as possible throughout the task."}</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="grid grid-cols-2 gap-2 font-mono text-sm mt-2">
                        {RESPONSE_KEYS.map((item) => (
                            <div key={item.key} className="flex justify-between items-center gap-3">
                                {!isTouchDevice && <span>[{item.key}]</span>}
                                <span className="font-bold">{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {totalTrials}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again; the end holds
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: SerialReactionTimeConfig; onComplete: (trials: SerialReactionTimeTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<SerialReactionTimeTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))
    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns/taps (or an input racing the timeout) within one
    // event-loop task all see the stale phase === "STIMULUS". The ref is set
    // synchronously before any state update, making finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    const stimuli = useMemo(() => {
        const warmupBlock = makeRandomTargets(WARMUP_TRIALS, null).map((targetPosition) => ({
            blockType: "warmup" as const,
            targetPosition
        }))

        const sequenceBlock = Array.from({ length: config.sequenceRepetitions }).flatMap(() => REPEATING_SEQUENCE).map((targetPosition) => ({
            blockType: "sequence" as const,
            targetPosition
        }))

        const lastSequenceTarget = sequenceBlock.length > 0 ? sequenceBlock[sequenceBlock.length - 1].targetPosition : null
        const randomBlock = makeRandomTargets(RANDOM_PROBE_TRIALS, lastSequenceTarget).map((targetPosition) => ({
            blockType: "random" as const,
            targetPosition
        }))

        const reSequenceBlock = Array.from({ length: RESEQUENCE_REPETITIONS }).flatMap(() => REPEATING_SEQUENCE).map((targetPosition) => ({
            blockType: "sequence" as const,
            targetPosition
        }))

        return [...warmupBlock, ...sequenceBlock, ...randomBlock, ...reSequenceBlock]
    }, [config.sequenceRepetitions])

    const currentStimulus = stimuli[currentTrialIdx]

    const finalizeTrial = useCallback((trial: SerialReactionTimeTrial) => {
        if (isPaused() || answeredTrialRef.current === trial.trialIndex) return
        answeredTrialRef.current = trial.trialIndex

        setTrials((previous) => [...previous, trial])
        reportTaskProgress(trial.trialIndex + 1, stimuli.length)
        // v0.25.0: the warm-up block (left out of every summary value) shows
        // the practice label; it goes off with the warm-up's last trial, not
        // after the label's grace time in the first scored trials
        if (trial.blockType === "warmup" && stimuli[trial.trialIndex + 1]?.blockType !== "warmup") reportPracticeEnded()

        if (currentTrialIdx >= stimuli.length - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
            return
        }

        setPhase("ITI")
        setCurrentTrialIdx((previous) => previous + 1)
    }, [currentTrialIdx, isPaused, onComplete, stimuli, trials])

    const handleInput = useCallback((keyValue: string) => {
        if (phase !== "STIMULUS" || !currentStimulus || isPaused()) return

        const responseEntry = RESPONSE_KEYS.find((item) => item.token === keyValue)
        if (!responseEntry) return

        const rt = performance.now() - stimTime

        finalizeTrial({
            trialIndex: currentTrialIdx,
            blockType: currentStimulus.blockType,
            targetPosition: currentStimulus.targetPosition,
            response: responseEntry.position,
            correct: responseEntry.position === currentStimulus.targetPosition,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
            timestampIso: new Date().toISOString()
        })
    }, [currentStimulus, currentTrialIdx, finalizeTrial, isPaused, phase, stimTime])

    useEffect(() => {
        const keydown = (event: KeyboardEvent) => handleInput(keyToken(event) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    useEffect(() => {
        if (phase !== "STIMULUS" || !currentStimulus || paused) return

        const timeout = setTimeout(() => {
            finalizeTrial({
                trialIndex: currentTrialIdx,
                blockType: currentStimulus.blockType,
                targetPosition: currentStimulus.targetPosition,
                response: null,
                correct: false,
                rtMs: config.timeoutMs,
                timeout: true,
                suspectRT: false,
                timestampIso: new Date().toISOString()
            })
        }, config.timeoutMs)

        return () => clearTimeout(timeout)
    }, [config.timeoutMs, currentStimulus, currentTrialIdx, finalizeTrial, paused, phase])

    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const timer = setTimeout(() => setPhase("FIXATION"), 1000)
            return () => clearTimeout(timer)
        }

        if (phase === "FIXATION") {
            const timer = setTimeout(() => {
                setPhase("STIMULUS")
                setStimTime(performance.now())
            }, 350)
            return () => clearTimeout(timer)
        }

        if (phase === "ITI") {
            const timer = setTimeout(() => setPhase("FIXATION"), 200)
            return () => clearTimeout(timer)
        }
    }, [phase, paused])

    if (!currentStimulus) return null
    // the warm-up block is the task's practice: the frame shows the practice
    // label (the badge draws nothing itself), from the get-ready screen on
    const warmupBadge = phase !== "COMPLETE" && currentStimulus.blockType === "warmup" && <PracticeBadge />
    if (phase === "GET_READY") return <><div className="text-2xl font-bold">Get Ready...</div>{warmupBadge}</>

    return (
        <div className="w-full max-w-3xl space-y-6">
            {warmupBadge}
            <div className="text-center text-sm uppercase tracking-[0.25em] text-muted-foreground font-bold">
                Trial {currentTrialIdx + 1} of {stimuli.length}
            </div>
            <div className="grid grid-cols-4 gap-3 sm:gap-4">
                {[0, 1, 2, 3].map((position) => (
                    <button
                        key={position}
                        type="button"
                        aria-label={RESPONSE_KEYS[position].label}
                        className={`h-28 max-h-[24vh] rounded-2xl border transition-all sm:h-40 ${currentStimulus.targetPosition === position && phase === "STIMULUS"
                            ? "bg-primary text-primary-foreground border-primary shadow-lg scale-[1.02]"
                            : "bg-card/50 border-border/70"
                            }`}
                        onPointerDown={(event) => {
                            event.preventDefault()
                            handleInput(RESPONSE_KEYS[position].token)
                        }}
                    />
                ))}
            </div>

            <div className="grid grid-cols-4 gap-3">
                {RESPONSE_KEYS.map((item) => (
                    <Button
                        key={item.key}
                        type="button"
                        variant="outline"
                        className="h-14 flex-col gap-1 rounded-2xl border-white/70 bg-white/[0.92] px-2 text-center shadow-sm"
                        onPointerDown={(event) => {
                            event.preventDefault()
                            handleInput(item.token)
                        }}
                    >
                        <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">{item.key}</span>
                        <span className="text-sm font-semibold text-foreground">{item.label}</span>
                    </Button>
                ))}
            </div>
        </div>
    )
}

const PreviewComp = () => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="w-full max-w-sm space-y-2">
            <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((position) => (
                    <div
                        key={position}
                        className={`h-12 rounded-2xl border ${position === 2
                            ? "bg-primary border-primary shadow-lg"
                            : "bg-card/50 border-border/70"
                            }`}
                    />
                ))}
            </div>
            <div className="grid grid-cols-4 gap-2">
                {RESPONSE_KEYS.map((item) => (
                    <div key={item.key} className="text-center text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                        {isTouchDevice ? item.label : item.key}
                    </div>
                ))}
            </div>
        </div>
    )
}

const SummaryComp = ({ summary }: { summary: SerialReactionTimeSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile label="Disruption Cost" value={formatMetric(summary.disruptionCost)} unit="ms" emphasis />
            <SummaryTile
                label="Sequence RT"
                value={formatMetric(summary.sequenceMedianRt)}
                unit="ms"
                sub={<>ACC: {formatMetric(summary.sequenceAccuracy, "%")}</>}
            />
            <SummaryTile
                label="Random RT"
                value={formatMetric(summary.randomMedianRt)}
                unit="ms"
                sub={<>ACC: {formatMetric(summary.randomAccuracy, "%")}</>}
            />
            {/* two flags of equal rank: small stacked lines instead of one big value */}
            <SummaryTile
                label="Data Quality"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Suspect: <span className="font-mono">{summary.suspectWarning ? "YES" : "NO"}</span></span>
                        <span className="block">Timeout: <span className="font-mono">{summary.timeoutWarning ? "YES" : "NO"}</span></span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}

function computeSerialReactionTimeSummary(trials: SerialReactionTimeTrial[]): SerialReactionTimeSummary {
    const scoredTrials = trials.filter((trial) => trial.blockType !== "warmup")
    const allSequenceTrials = scoredTrials.filter((trial) => trial.blockType === "sequence")
    const allRandomTrials = scoredTrials.filter((trial) => trial.blockType === "random")

    const firstRandomTrial = allRandomTrials.length > 0 ? allRandomTrials[0] : null
    const preProbeSequence = firstRandomTrial ? allSequenceTrials.filter((trial) => trial.trialIndex < firstRandomTrial.trialIndex) : allSequenceTrials
    const postProbeSequence = firstRandomTrial ? allSequenceTrials.filter((trial) => trial.trialIndex > firstRandomTrial.trialIndex) : []
    const lateSequenceTrials = [...preProbeSequence.slice(-LATE_SEQUENCE_WINDOW), ...postProbeSequence]

    const validSequence = lateSequenceTrials.filter((trial) => trial.correct && !trial.timeout && !trial.suspectRT)
    const validRandom = allRandomTrials.filter((trial) => trial.correct && !trial.timeout && !trial.suspectRT)
    // null (not 0) when a block type has no correct, valid trial
    const sequenceMedianRt = roundOrNull(medianOrNull(validSequence.map((trial) => trial.rtMs)))
    const randomMedianRt = roundOrNull(medianOrNull(validRandom.map((trial) => trial.rtMs)))

    return {
        sequenceMedianRt,
        randomMedianRt,
        disruptionCost: differenceOrNull(randomMedianRt, sequenceMedianRt),
        sequenceAccuracy: allSequenceTrials.length ? Math.round((allSequenceTrials.filter((trial) => trial.correct).length / allSequenceTrials.length) * 100) : 0,
        randomAccuracy: allRandomTrials.length ? Math.round((allRandomTrials.filter((trial) => trial.correct).length / allRandomTrials.length) * 100) : 0,
        suspectWarning: scoredTrials.length > 0 && (scoredTrials.filter((trial) => trial.suspectRT).length / scoredTrials.length) > 0.1,
        timeoutWarning: scoredTrials.length > 0 && (scoredTrials.filter((trial) => trial.timeout).length / scoredTrials.length) > 0.1
    }
}

export const serialReactionTimeTask: TaskNode<SerialReactionTimeConfig, SerialReactionTimeTrial, SerialReactionTimeSummary> = {
    taskName: "serial_reaction_time",
    taskVersion: "1.0",
    displayName: "Serial Reaction Time Task",
    defaultConfig: {
        sequenceRepetitions: 10,
        timeoutMs: 1400
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: computeSerialReactionTimeSummary,
    validateConfig: (config: any) => ({
        sequenceRepetitions: Number(config?.sequenceRepetitions) || 10,
        timeoutMs: Number(config?.timeoutMs) || 1400
    })
}
