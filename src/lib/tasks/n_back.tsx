"use client"
import React, { useCallback, useEffect, useRef, useState } from "react"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { TaskNode } from "./registry"
import { formatMetric } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { clampPracticeTrials, PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import { computeNBackSummary, type NBackSummary, type NBackTrial } from "./nBackLogic"
import { N_BACK_TASK_VERSION } from "./taskMetadata"
import { useCoverPause } from "./useCoverPause"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface NBackConfig {
    nLevel: number
    timeoutMs: number
    trialsCount: number
    practiceTrials: number
}

export type { NBackSummary, NBackTrial } from "./nBackLogic"

const LETTER_POOL = ["B", "F", "H", "K", "M", "Q", "R", "T"]

const InstructionsComp = ({ config }: { config: NBackConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">N-Back Task</h3>
            <p>You will see one letter at a time in the center of the screen.</p>
            <p>{isTouchDevice ? "Tap " : "Press "}<strong>Match</strong> if the current letter matches the one shown <strong>{config.nLevel} step{config.nLevel === 1 ? "" : "s"} back</strong>{isTouchDevice ? ". Otherwise tap " : ". Otherwise press "}<strong>No Match</strong>.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                        <div className="flex justify-between items-center w-36">{!isTouchDevice && <span>[F]</span>} <span className="font-bold">No Match</span></div>
                        <div className="flex justify-between items-center w-36">{!isTouchDevice && <span>[J]</span>} <span className="font-bold">Match</span></div>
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
        <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-2">
                <div className="w-12 h-14 rounded-lg border flex items-center justify-center text-3xl font-black">B</div>
                <span aria-hidden className="text-muted-foreground">&rarr;</span>
                <div className="w-12 h-14 rounded-lg border flex items-center justify-center text-3xl font-black">K</div>
                <span aria-hidden className="text-muted-foreground">&rarr;</span>
                <div className="w-12 h-14 rounded-lg border-2 border-primary bg-primary/10 flex items-center justify-center text-3xl font-black text-primary">B</div>
            </div>
            <div className="rounded-md border border-primary/20 bg-primary/5 px-2 py-1 font-mono text-xs">
                {!isTouchDevice && "[J] "}
                <span className="font-bold">Match</span>
            </div>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the letter at currentTrialIdx is shown again (the earlier
// letters are not repeated); the practice-complete screen and the end hold
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: NBackConfig; onComplete: (trials: NBackTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<NBackTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))
    const [stimuli, setStimuli] = useState<Array<{ isTarget: boolean; stimulus: string; isPractice: boolean }>>([])
    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    useEffect(() => {
        const buildStream = (length: number, isPractice: boolean) => {
            const stream: Array<{ isTarget: boolean; stimulus: string; isPractice: boolean }> = []
            for (let index = 0; index < length; index++) {
                if (index < config.nLevel) {
                    stream.push({
                        isTarget: false,
                        stimulus: LETTER_POOL[Math.floor(Math.random() * LETTER_POOL.length)],
                        isPractice
                    })
                    continue
                }

                const shouldBeTarget = Math.random() < 0.3
                const nBackStimulus = stream[index - config.nLevel].stimulus

                if (shouldBeTarget) {
                    stream.push({ isTarget: true, stimulus: nBackStimulus, isPractice })
                    continue
                }

                const alternatives = LETTER_POOL.filter((letter) => letter !== nBackStimulus)
                stream.push({
                    isTarget: false,
                    stimulus: alternatives[Math.floor(Math.random() * alternatives.length)],
                    isPractice
                })
            }
            return stream
        }

        // Practice block: a self-contained warm-up stream with its own leading
        // nLevel non-targets and at least one guaranteed match; generated
        // separately so the main stream below is untouched
        const practiceCount = clampPracticeTrials(config.practiceTrials, 0)
        const practiceStream = practiceCount > 0 ? buildStream(practiceCount + config.nLevel, true) : []
        if (practiceStream.length > 0 && !practiceStream.some((item) => item.isTarget)) {
            const lastIndex = practiceStream.length - 1
            practiceStream[lastIndex] = {
                isTarget: true,
                stimulus: practiceStream[lastIndex - config.nLevel].stimulus,
                isPractice: true
            }
        }

        setStimuli([...practiceStream, ...buildStream(config.trialsCount, false)])
    }, [config.nLevel, config.practiceTrials, config.trialsCount])

    const totalTrials = stimuli.length

    const finalizeTrial = useCallback((trial: NBackTrial) => {
        if (answeredTrialRef.current === trial.trialIndex) return
        answeredTrialRef.current = trial.trialIndex

        setTrials((previous) => [...previous, trial])
        reportTaskProgress(trial.trialIndex + 1, totalTrials)

        if (currentTrialIdx >= totalTrials - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
            return
        }

        const nextStimulus = stimuli[currentTrialIdx + 1]
        setPhase(trial.isPractice && nextStimulus && !nextStimulus.isPractice ? "PRACTICE_TRANSITION" : "ITI")
        setCurrentTrialIdx((previous) => previous + 1)
    }, [currentTrialIdx, onComplete, stimuli, totalTrials, trials])

    const handleInput = useCallback((keyValue: string) => {
        if (phase !== "STIMULUS" || isPaused()) return

        const responseMap: Record<string, "nonmatch" | "match"> = { f: "nonmatch", j: "match" }
        const response = responseMap[keyValue]
        if (!response) return

        const rt = performance.now() - stimTime
        const stimulus = stimuli[currentTrialIdx]

        finalizeTrial({
            trialIndex: currentTrialIdx,
            isPractice: stimulus.isPractice,
            stimulus: stimulus.stimulus,
            nLevel: config.nLevel,
            isTarget: stimulus.isTarget,
            response,
            correct: (response === "match" && stimulus.isTarget) || (response === "nonmatch" && !stimulus.isTarget),
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
            timestampIso: new Date().toISOString()
        })
    }, [config.nLevel, currentTrialIdx, finalizeTrial, phase, isPaused, stimTime, stimuli])

    useEffect(() => {
        const keydown = (event: KeyboardEvent) => handleInput(keyToken(event) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    useEffect(() => {
        if (phase !== "STIMULUS" || paused) return

        const timeout = setTimeout(() => {
            if (isPaused()) return
            const stimulus = stimuli[currentTrialIdx]
            finalizeTrial({
                trialIndex: currentTrialIdx,
                isPractice: stimulus.isPractice,
                stimulus: stimulus.stimulus,
                nLevel: config.nLevel,
                isTarget: stimulus.isTarget,
                response: null,
                correct: false,
                rtMs: config.timeoutMs,
                timeout: true,
                suspectRT: false,
                timestampIso: new Date().toISOString()
            })
        }, config.timeoutMs)

        return () => clearTimeout(timeout)
    }, [config.nLevel, config.timeoutMs, currentTrialIdx, finalizeTrial, phase, paused, isPaused, stimuli])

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
            }, 400)
            return () => clearTimeout(timer)
        }

        if (phase === "ITI") {
            const timer = setTimeout(() => setPhase("FIXATION"), 250)
            return () => clearTimeout(timer)
        }
    }, [phase, paused])

    if (phase === "GET_READY") return <div className="text-2xl font-bold">Get Ready...</div>
    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />
    if (phase === "FIXATION") return <div className="text-6xl font-black">+</div>

    if (phase === "STIMULUS" && stimuli[currentTrialIdx]) {
        return (
            <div className="flex h-64 w-full max-w-md flex-col items-center justify-center gap-4">
                {stimuli[currentTrialIdx].isPractice && <PracticeBadge />}
                <div className="text-sm uppercase tracking-[0.3em] text-muted-foreground font-bold">{config.nLevel}-Back</div>
                <div className="text-[clamp(5rem,25vmin,8rem)] font-black tracking-[0.2em]">{stimuli[currentTrialIdx].stimulus}</div>
            </div>
        )
    }

    return null
}

const SummaryComp = ({ summary }: { summary: NBackSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile label="d-prime" value={formatMetric(summary.dPrime)} emphasis />
            <SummaryTile label="Accuracy" value={formatMetric(summary.accOverall)} unit="%" />
            {/* two values of equal rank: small stacked lines instead of one big value */}
            <SummaryTile
                label="Hit / False Alarm"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Hits: <span className="font-mono">{formatMetric(summary.hitRate, "%")}</span></span>
                        <span className="block">FA: <span className="font-mono">{formatMetric(summary.falseAlarmRate, "%")}</span></span>
                    </span>
                }
            />
            <SummaryTile label="Median RT" value={formatMetric(summary.medRt)} unit="ms" />
        </SummaryGrid>
    )
}

export const nBackTask: TaskNode<NBackConfig, NBackTrial, NBackSummary> = {
    taskName: "n_back",
    taskVersion: N_BACK_TASK_VERSION,
    displayName: "N-Back Task",
    defaultConfig: {
        nLevel: 2,
        trialsCount: 36,
        timeoutMs: 1750,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: computeNBackSummary,
    validateConfig: (config: any) => ({
        nLevel: Math.min(3, Math.max(1, Number(config?.nLevel) || 2)),
        trialsCount: Number(config?.trialsCount) || 36,
        timeoutMs: Number(config?.timeoutMs) || 1750,
        practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
    })
}
