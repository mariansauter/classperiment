"use client"
import React, { useCallback, useEffect, useRef, useState } from "react"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { TaskNode } from "./registry"
import { clamp, differenceOrNull, meanOrNull, medianOrNull, roundOrNull, shuffle } from "./taskMath"
import { formatMetric } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { clampPracticeTrials, filterMainTrials, PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import { useCoverPause } from "./useCoverPause"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface StopSignalConfig {
    initialStopDelayMs: number
    stopTrialPct: number
    timeoutMs: number
    trialsCount: number
    practiceTrials: number
}

export interface StopSignalTrial {
    trialIndex: number
    isPractice: boolean
    targetDirection: "left" | "right"
    isStopTrial: boolean
    stopSignalDelayMs: number | null
    stopSignalPresented: boolean
    response: "left" | "right" | null
    correct: boolean
    stopSuccess: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface StopSignalSummary {
    goAccuracy: number
    // null = no correct go trial (no median)
    goMedianRt: number | null
    stopSuccessRate: number
    // null = the run had no stop trial (no delay to average)
    meanStopDelay: number | null
    // null as soon as go RT or mean stop delay is missing
    approxSsrt: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

const InstructionsComp = ({ config }: { config: StopSignalConfig }) => {
    const estimatedStopTrials = Math.round((config.trialsCount * config.stopTrialPct) / 100)
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Stop Signal Task</h3>
            <p>Most of the time you will respond to the direction of the arrow as quickly as possible.</p>
            <p>On some trials a <strong>STOP</strong> signal will appear shortly after the arrow. If that happens, try to withhold your response.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? "Go Touch Buttons" : "Go Response Keys"}</div>
                    <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[F]</span>} <span className="font-bold">Left</span></div>
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[J]</span>} <span className="font-bold">Right</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
                </div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {config.trialsCount} ({estimatedStopTrials} stop trials expected)</p>
        </div>
    )
}

const PreviewComp = () => {
    return (
        <div className="flex w-full max-w-sm items-center justify-center gap-4">
            <div className="flex items-center justify-center rounded-xl border-4 border-transparent px-4 py-1">
                <div className="text-5xl font-black font-mono">{">"}</div>
            </div>
            <span aria-hidden="true" className="text-xl text-muted-foreground/60">→</span>
            <div className="flex items-center justify-center rounded-xl border-4 border-destructive px-4 py-1">
                <div className="text-5xl font-black font-mono text-destructive">{">"}</div>
            </div>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again, with its stop
// signal (if any) at the same delay: the staircase moves only when a main
// stop trial is recorded, so a dropped trial leaves it where it was. The
// practice-complete screen and the end hold.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: StopSignalConfig; onComplete: (trials: StopSignalTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<StopSignalTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [stimuli, setStimuli] = useState<Array<{ isStopTrial: boolean; targetDirection: "left" | "right"; isPractice: boolean }>>([])
    const [stimTime, setStimTime] = useState(0)
    const [currentStopDelayMs, setCurrentStopDelayMs] = useState(config.initialStopDelayMs)
    const [stopCueVisible, setStopCueVisible] = useState(false)
    // the restart also takes down a stop cue that was on screen, so the
    // repeated arrow does not open with it
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => {
        setStopCueVisible(false)
        setPhase("GET_READY")
    })

    useEffect(() => {
        const stopTrialsCount = clamp(Math.round((config.trialsCount * config.stopTrialPct) / 100), 0, config.trialsCount)
        const goTrialsCount = config.trialsCount - stopTrialsCount

        // Constrained pseudo-randomization (classic SST practice): instead of one
        // global shuffle — which allows long go runs and clustered stops — split
        // the sequence into blocks of ~4 trials and distribute the stop trials
        // round-robin across ALL blocks (each block gets its floor/ceil share at
        // any stop rate), then shuffle within each block. Total stop/go counts
        // stay exactly the same; stops spread across the whole run so the SSD
        // staircase keeps updating and no stop-free tail can be learned.
        const blockCount = Math.max(1, Math.ceil(config.trialsCount / 4))
        const blockSizes = Array.from({ length: blockCount }, (_, index) => (
            Math.floor(config.trialsCount / blockCount) + (index < config.trialsCount % blockCount ? 1 : 0)
        ))
        // every block gets the floor share; the remainder is STRATIFIED — one
        // extra stop in a random block of each contiguous block group — so
        // counts stay exact at any rate AND the maximum stop-free gap stays
        // bounded (a purely random remainder can leave long learnable tails)
        const stopsPerBlock = blockSizes.map(() => Math.floor(stopTrialsCount / blockCount))
        const extras = stopTrialsCount % blockCount
        for (let stratum = 0; stratum < extras; stratum++) {
            const start = Math.floor((stratum * blockCount) / extras)
            const end = Math.floor(((stratum + 1) * blockCount) / extras)
            const candidates = []
            for (let blockIndex = start; blockIndex < end; blockIndex++) {
                if (stopsPerBlock[blockIndex] < blockSizes[blockIndex]) candidates.push(blockIndex)
            }
            const pick = candidates.length > 0 ? candidates[Math.floor(Math.random() * candidates.length)] : start
            stopsPerBlock[pick] += 1
        }
        const stopFlags = stopsPerBlock.flatMap((stops, blockIndex) => shuffle([
            ...Array.from({ length: stops }, () => true),
            ...Array.from({ length: blockSizes[blockIndex] - stops }, () => false)
        ]))

        const directions = shuffle(Array.from({ length: config.trialsCount }, (_, index) => (
            index % 2 === 0 ? "left" as const : "right" as const
        )))
        const generated = stopFlags.map((isStopTrial, index) => ({
            isStopTrial,
            targetDirection: directions[index],
            isPractice: false
        }))

        // Practice block: go trials plus one stop demonstration in the back
        // half (only when the block is long enough to absorb it); generated
        // separately so the stratified main deck above keeps its exact counts
        const practiceCount = clampPracticeTrials(config.practiceTrials, 0)
        const practiceStopIndex = practiceCount >= 4
            ? Math.floor(practiceCount / 2) + Math.floor(Math.random() * (practiceCount - Math.floor(practiceCount / 2)))
            : -1
        const practice = Array.from({ length: practiceCount }, (_, index) => ({
            isStopTrial: index === practiceStopIndex,
            targetDirection: Math.random() > 0.5 ? "left" as const : "right" as const,
            isPractice: true
        }))

        setStimuli([...practice, ...generated])
        setCurrentStopDelayMs(config.initialStopDelayMs)
    }, [config.initialStopDelayMs, config.practiceTrials, config.stopTrialPct, config.trialsCount])

    const totalTrials = stimuli.length

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const finalizedTrialRef = useRef(-1)

    const finalizeTrial = useCallback((trial: StopSignalTrial) => {
        if (finalizedTrialRef.current === trial.trialIndex) return
        finalizedTrialRef.current = trial.trialIndex

        setTrials((previous) => [...previous, trial])
        reportTaskProgress(trial.trialIndex + 1, totalTrials)

        // Staircase frozen during practice so the main block starts from the
        // configured initial SSD, exactly as in a run without practice
        if (!trial.isPractice && trial.isStopTrial && trial.stopSignalDelayMs !== null) {
            setCurrentStopDelayMs((previous) => clamp(previous + (trial.stopSuccess ? 50 : -50), 50, config.timeoutMs - 150))
        }

        if (currentTrialIdx >= totalTrials - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
            return
        }

        const nextStimulus = stimuli[currentTrialIdx + 1]
        setStopCueVisible(false)
        setPhase(trial.isPractice && nextStimulus && !nextStimulus.isPractice ? "PRACTICE_TRANSITION" : "ITI")
        setCurrentTrialIdx((previous) => previous + 1)
    }, [config.timeoutMs, currentTrialIdx, onComplete, stimuli, totalTrials, trials])

    const handleInput = useCallback((keyValue: string) => {
        if (phase !== "STIMULUS" || isPaused()) return

        const responseMap: Record<string, "left" | "right"> = { f: "left", j: "right" }
        const response = responseMap[keyValue]
        if (!response) return

        const rt = performance.now() - stimTime
        const stimulus = stimuli[currentTrialIdx]

        finalizeTrial({
            trialIndex: currentTrialIdx,
            isPractice: stimulus.isPractice,
            targetDirection: stimulus.targetDirection,
            isStopTrial: stimulus.isStopTrial,
            stopSignalDelayMs: stimulus.isStopTrial ? currentStopDelayMs : null,
            stopSignalPresented: stimulus.isStopTrial && rt >= currentStopDelayMs,
            response,
            correct: !stimulus.isStopTrial && response === stimulus.targetDirection,
            stopSuccess: false,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
            timestampIso: new Date().toISOString()
        })
    }, [currentStopDelayMs, currentTrialIdx, finalizeTrial, phase, isPaused, stimTime, stimuli])

    useEffect(() => {
        const keydown = (event: KeyboardEvent) => handleInput(keyToken(event) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    useEffect(() => {
        // covered: neither the stop cue nor the response window runs; both
        // start again in full with the repeated trial
        if (phase !== "STIMULUS" || paused) return

        const stimulus = stimuli[currentTrialIdx]
        let stopSignalTimer: ReturnType<typeof setTimeout> | undefined

        setStopCueVisible(false)

        if (stimulus.isStopTrial) {
            stopSignalTimer = setTimeout(() => setStopCueVisible(true), currentStopDelayMs)
        }

        const responseWindow = setTimeout(() => {
            if (isPaused()) return
            finalizeTrial({
                trialIndex: currentTrialIdx,
                isPractice: stimulus.isPractice,
                targetDirection: stimulus.targetDirection,
                isStopTrial: stimulus.isStopTrial,
                stopSignalDelayMs: stimulus.isStopTrial ? currentStopDelayMs : null,
                stopSignalPresented: stimulus.isStopTrial,
                response: null,
                correct: stimulus.isStopTrial,
                stopSuccess: stimulus.isStopTrial,
                rtMs: stimulus.isStopTrial ? 0 : config.timeoutMs,
                timeout: !stimulus.isStopTrial,
                suspectRT: false,
                timestampIso: new Date().toISOString()
            })
        }, config.timeoutMs)

        return () => {
            clearTimeout(responseWindow)
            if (stopSignalTimer) clearTimeout(stopSignalTimer)
        }
    }, [config.timeoutMs, currentStopDelayMs, currentTrialIdx, finalizeTrial, phase, paused, isPaused, stimuli])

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
            const timer = setTimeout(() => setPhase("FIXATION"), 300)
            return () => clearTimeout(timer)
        }
    }, [phase, paused])

    if (phase === "GET_READY") return <div className="text-2xl font-bold">Get Ready...</div>
    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />
    if (phase === "FIXATION") return <div className="text-6xl font-black">+</div>

    if (phase === "STIMULUS" && stimuli[currentTrialIdx]) {
        const stimulus = stimuli[currentTrialIdx]
        const arrow = stimulus.targetDirection === "left" ? "<" : ">"

        return (
            <div className={`flex items-center justify-center rounded-3xl border-8 px-12 ${stopCueVisible ? "border-destructive" : "border-transparent"}`}>
                {stimulus.isPractice && <PracticeBadge />}
                <div className={`text-[min(8rem,30vmin)] font-black font-mono ${stopCueVisible ? "text-destructive" : ""}`}>{arrow}</div>
            </div>
        )
    }

    return null
}

const SummaryComp = ({ summary }: { summary: StopSignalSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile label="Approx. SSRT" value={formatMetric(summary.approxSsrt)} unit="ms" emphasis />
            <SummaryTile
                label="Go RT / Accuracy"
                value={formatMetric(summary.goMedianRt)}
                unit="ms"
                sub={<>Accuracy: {summary.goAccuracy}%</>}
            />
            <SummaryTile
                label="Stop Success"
                value={formatMetric(summary.stopSuccessRate)}
                unit="%"
                sub={<>Mean SSD: {formatMetric(summary.meanStopDelay, "ms")}</>}
            />
            {/* two flags, no headline number: small lines in the value slot */}
            <SummaryTile
                label="Data Quality"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Suspect: {summary.suspectWarning ? "YES" : "NO"}</span>
                        <span className="block">Timeout: {summary.timeoutWarning ? "YES" : "NO"}</span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}

function computeStopSignalSummary(trials: StopSignalTrial[]): StopSignalSummary {
    const mainTrials = filterMainTrials(trials)
    const goTrials = mainTrials.filter((trial) => !trial.isStopTrial)
    const validGoTrials = goTrials.filter((trial) => trial.correct && !trial.timeout && !trial.suspectRT)
    const stopTrials = mainTrials.filter((trial) => trial.isStopTrial)
    const successfulStops = stopTrials.filter((trial) => trial.stopSuccess)
    // No stop trial means no mean delay, no correct go trial means no go RT:
    // both are null (not 0 ms), and the SSRT needs both.
    const meanStopDelay = roundOrNull(meanOrNull(stopTrials.map((trial) => trial.stopSignalDelayMs ?? 0)))
    const goMedianRt = roundOrNull(medianOrNull(validGoTrials.map((trial) => trial.rtMs)))
    const ssrtDifference = differenceOrNull(goMedianRt, meanStopDelay)

    return {
        goAccuracy: goTrials.length ? Math.round((goTrials.filter((trial) => trial.correct).length / goTrials.length) * 100) : 0,
        goMedianRt,
        stopSuccessRate: stopTrials.length ? Math.round((successfulStops.length / stopTrials.length) * 100) : 0,
        meanStopDelay,
        approxSsrt: ssrtDifference === null ? null : Math.max(0, ssrtDifference),
        suspectWarning: mainTrials.length > 0 && (mainTrials.filter((trial) => trial.suspectRT).length / mainTrials.length) > 0.1,
        timeoutWarning: goTrials.length > 0 && (goTrials.filter((trial) => trial.timeout).length / goTrials.length) > 0.1
    }
}

export const stopSignalTask: TaskNode<StopSignalConfig, StopSignalTrial, StopSignalSummary> = {
    taskName: "stop_signal",
    taskVersion: "1.0",
    displayName: "Stop Signal Task",
    defaultConfig: {
        initialStopDelayMs: 250,
        stopTrialPct: 25,
        timeoutMs: 1400,
        trialsCount: 48,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: computeStopSignalSummary,
    validateConfig: (config: any) => ({
        initialStopDelayMs: Number(config?.initialStopDelayMs) || 250,
        stopTrialPct: Number(config?.stopTrialPct) || 25,
        timeoutMs: Number(config?.timeoutMs) || 1400,
        trialsCount: Number(config?.trialsCount) || 48,
        practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
    })
}
