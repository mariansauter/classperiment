"use client"
import React, { useCallback, useEffect, useRef, useState } from "react"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { TaskNode } from "./registry"
import { differenceOrNull, medianOrNull, roundOrNull } from "./taskMath"
import { formatMetric } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { clampPracticeTrials, filterMainTrials, PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import { useCoverPause } from "./useCoverPause"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface AntConfig {
    timeoutMs: number
    trialsPerCell: number
    practiceTrials: number
}

export interface AntTrial {
    trialIndex: number
    isPractice: boolean
    cueType: "none" | "center" | "double" | "spatial"
    congruency: "congruent" | "incongruent"
    targetDirection: "left" | "right"
    targetLocation: "top" | "bottom"
    response: "left" | "right" | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface AntSummary {
    accOverall: number
    // null = one of the two conditions has no correct trial (no median, no difference)
    alertingBenefit: number | null
    orientingBenefit: number | null
    conflictCost: number | null
    // null = no correct trial at all
    medRt: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

const InstructionsComp = ({ config }: { config: AntConfig }) => {
    const totalTrials = config.trialsPerCell * 32
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Attentional Network Task</h3>
            <p>You will respond to the direction of the <strong>center arrow</strong> in a row of five arrows.</p>
            <p>Before the arrow row appears, different cues may briefly signal when or where the target will appear.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[F]</span>} <span className="font-bold">Left</span></div>
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[J]</span>} <span className="font-bold">Right</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
                </div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {totalTrials}</p>
        </div>
    )
}

const PreviewComp = () => (
    <div className="w-full max-w-sm rounded-2xl border bg-card/30 flex flex-col items-center justify-center px-6 py-3">
        <div className="h-6 shrink-0 flex items-center justify-center">
            <span className="text-primary text-lg leading-none font-black">*</span>
        </div>
        <div className="h-9 shrink-0 flex items-center justify-center text-3xl leading-none font-black font-mono tracking-widest">{"<<><<"}</div>
        <div className="h-8 shrink-0 flex items-center justify-center text-2xl leading-none font-black">+</div>
        <div className="h-9 shrink-0" />
        <div className="h-6 shrink-0" />
    </div>
)

type RunnerPhase = "GET_READY" | "FIXATION" | "CUE" | "GAP" | "TARGET" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause, v0.25.0): in these phases the run goes back
// to GET_READY and the trial at currentTrialIdx starts again from its
// fixation (a new foreperiod, then cue and target again); the
// practice-complete screen and the end hold
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "CUE", "GAP", "TARGET", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: AntConfig; onComplete: (trials: AntTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<AntTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))
    const [stimuli, setStimuli] = useState<Array<{
        cueType: AntTrial["cueType"]
        congruency: AntTrial["congruency"]
        targetDirection: AntTrial["targetDirection"]
        targetLocation: AntTrial["targetLocation"]
        flankers: string
        isPractice: boolean
    }>>([])
    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "TARGET". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    useEffect(() => {
        const generated: Array<{
            cueType: AntTrial["cueType"]
            congruency: AntTrial["congruency"]
            targetDirection: AntTrial["targetDirection"]
            targetLocation: AntTrial["targetLocation"]
            flankers: string
            isPractice: boolean
        }> = []
        const cueTypes: AntTrial["cueType"][] = ["none", "center", "double", "spatial"]
        const congruencies: AntTrial["congruency"][] = ["congruent", "incongruent"]
        const directions: AntTrial["targetDirection"][] = ["left", "right"]
        const locations: AntTrial["targetLocation"][] = ["top", "bottom"]

        // Practice block: cycle the four cue types with alternating
        // congruency so every network is previewed; generated separately so
        // the factorial main deck below is untouched
        const practiceCount = clampPracticeTrials(config.practiceTrials, 0)
        const practice: typeof generated = []
        for (let index = 0; index < practiceCount; index++) {
            const congruency = congruencies[index % congruencies.length]
            const targetDirection = directions[Math.floor(Math.random() * directions.length)]
            const targetArrow = targetDirection === "left" ? "<" : ">"
            const flankerArrow = congruency === "congruent"
                ? targetArrow
                : (targetDirection === "left" ? ">" : "<")

            practice.push({
                cueType: cueTypes[index % cueTypes.length],
                congruency,
                targetDirection,
                targetLocation: locations[Math.floor(Math.random() * locations.length)],
                flankers: `${flankerArrow}${flankerArrow}${targetArrow}${flankerArrow}${flankerArrow}`,
                isPractice: true
            })
        }

        for (let repetition = 0; repetition < config.trialsPerCell; repetition++) {
            for (const cueType of cueTypes) {
                for (const congruency of congruencies) {
                    for (const targetDirection of directions) {
                        for (const targetLocation of locations) {
                            const targetArrow = targetDirection === "left" ? "<" : ">"
                            const flankerArrow = congruency === "congruent"
                                ? targetArrow
                                : (targetDirection === "left" ? ">" : "<")

                            generated.push({
                                cueType,
                                congruency,
                                targetDirection,
                                targetLocation,
                                flankers: `${flankerArrow}${flankerArrow}${targetArrow}${flankerArrow}${flankerArrow}`,
                                isPractice: false
                            })
                        }
                    }
                }
            }
        }

        for (let index = generated.length - 1; index > 0; index--) {
            const swapIndex = Math.floor(Math.random() * (index + 1))
            ;[generated[index], generated[swapIndex]] = [generated[swapIndex], generated[index]]
        }

        setStimuli([...practice, ...generated])
    }, [config.practiceTrials, config.trialsPerCell])

    const totalTrials = stimuli.length

    const finalizeTrial = useCallback((trial: AntTrial) => {
        // covered: nothing is recorded (the trial starts again after the cover)
        if (isPaused()) return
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
    }, [currentTrialIdx, isPaused, onComplete, stimuli, totalTrials, trials])

    const handleInput = useCallback((keyValue: string) => {
        if (phase !== "TARGET" || isPaused()) return

        const responseMap: Record<string, "left" | "right"> = { f: "left", j: "right" }
        const response = responseMap[keyValue]
        if (!response) return

        const rt = performance.now() - stimTime
        const stimulus = stimuli[currentTrialIdx]

        finalizeTrial({
            trialIndex: currentTrialIdx,
            isPractice: stimulus.isPractice,
            cueType: stimulus.cueType,
            congruency: stimulus.congruency,
            targetDirection: stimulus.targetDirection,
            targetLocation: stimulus.targetLocation,
            response,
            correct: response === stimulus.targetDirection,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
            timestampIso: new Date().toISOString()
        })
    }, [currentTrialIdx, finalizeTrial, isPaused, phase, stimTime, stimuli])

    useEffect(() => {
        const keydown = (event: KeyboardEvent) => handleInput(keyToken(event) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    useEffect(() => {
        if (phase !== "TARGET" || paused) return

        const timeout = setTimeout(() => {
            const stimulus = stimuli[currentTrialIdx]
            finalizeTrial({
                trialIndex: currentTrialIdx,
                isPractice: stimulus.isPractice,
                cueType: stimulus.cueType,
                congruency: stimulus.congruency,
                targetDirection: stimulus.targetDirection,
                targetLocation: stimulus.targetLocation,
                response: null,
                correct: false,
                rtMs: config.timeoutMs,
                timeout: true,
                suspectRT: false,
                timestampIso: new Date().toISOString()
            })
        }, config.timeoutMs)

        return () => clearTimeout(timeout)
    }, [config.timeoutMs, currentTrialIdx, finalizeTrial, paused, phase, stimuli])

    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const timer = setTimeout(() => setPhase("FIXATION"), 1000)
            return () => clearTimeout(timer)
        }

        if (phase === "FIXATION") {
            const foreperiodMs = 400 + Math.random() * 1200
            const timer = setTimeout(() => setPhase("CUE"), foreperiodMs)
            return () => clearTimeout(timer)
        }

        if (phase === "CUE") {
            const timer = setTimeout(() => setPhase("GAP"), 100)
            return () => clearTimeout(timer)
        }

        if (phase === "GAP") {
            const timer = setTimeout(() => {
                setPhase("TARGET")
                setStimTime(performance.now())
            }, 300)
            return () => clearTimeout(timer)
        }

        if (phase === "ITI") {
            const timer = setTimeout(() => setPhase("FIXATION"), 300)
            return () => clearTimeout(timer)
        }
    }, [paused, phase])

    if (phase === "GET_READY") return <div className="text-2xl font-bold">Get Ready...</div>
    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />

    const stimulus = stimuli[currentTrialIdx]
    const cueVisible = phase === "CUE" && stimulus
    const targetVisible = phase === "TARGET" && stimulus

    const renderCueRow = (location: "top" | "bottom") => (
        <div className="h-[min(40px,7vh)] sm:h-[min(56px,7vh)] shrink-0 flex items-center justify-center">
            {cueVisible && (stimulus?.cueType === "double" || (stimulus?.cueType === "spatial" && stimulus.targetLocation === location)) && (
                <span className="text-primary text-[min(30px,5vh)] sm:text-[min(44px,5vh)] leading-none font-black">*</span>
            )}
        </div>
    )

    const renderTarget = (location: "top" | "bottom") => (
        <div className="h-[min(64px,10vh)] sm:h-[min(96px,10vh)] shrink-0 flex items-center justify-center text-[min(60px,10vh)] sm:text-[min(90px,10vh)] leading-none font-black font-mono tracking-widest">
            {targetVisible && stimulus?.targetLocation === location ? stimulus.flankers : null}
        </div>
    )

    return (
        <div className="relative w-full max-w-xl h-[min(320px,52vh)] sm:h-[min(440px,52vh)] border rounded-2xl bg-card/30 flex flex-col items-center justify-center px-8 py-[min(24px,4vh)]">
            {stimulus?.isPractice && <PracticeBadge />}
            {phase !== "COMPLETE" && stimulus && (
                <div className="w-full h-full flex flex-col items-center justify-center">
                    {renderCueRow("top")}
                    {renderTarget("top")}
                    <div className="relative h-[min(48px,8vh)] sm:h-[min(72px,8vh)] shrink-0 flex items-center justify-center">
                        <div className="text-[min(48px,8vh)] sm:text-[min(72px,8vh)] leading-none font-black">+</div>
                        {cueVisible && stimulus.cueType === "center" && (
                            <div className="absolute inset-0 flex items-center justify-center text-[min(48px,8vh)] sm:text-[min(72px,8vh)] leading-none font-black text-primary">+</div>
                        )}
                    </div>
                    {renderTarget("bottom")}
                    {renderCueRow("bottom")}
                </div>
            )}
        </div>
    )
}

const SummaryComp = ({ summary }: { summary: AntSummary }) => {
    return (
        <SummaryGrid>
            {/* the three network scores are the headline values */}
            <SummaryTile label="Alerting" value={formatMetric(summary.alertingBenefit)} unit="ms" emphasis />
            <SummaryTile label="Orienting" value={formatMetric(summary.orientingBenefit)} unit="ms" emphasis />
            <SummaryTile label="Conflict" value={formatMetric(summary.conflictCost)} unit="ms" emphasis />
            {/* two numbers, no headline number: small lines in the value slot */}
            <SummaryTile
                label="Accuracy / Median RT"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Accuracy: {summary.accOverall}%</span>
                        <span className="block">Median RT: {formatMetric(summary.medRt, "ms")}</span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}

function computeAntSummary(trials: AntTrial[]): AntSummary {
    const mainTrials = filterMainTrials(trials)
    const valid = mainTrials.filter((trial) => trial.correct && !trial.timeout && !trial.suspectRT)
    // a cell without a single correct trial has no median (null, not 0 ms)
    const medianFor = (subset: AntTrial[]) => roundOrNull(medianOrNull(subset.map((trial) => trial.rtMs)))

    const noCueRt = medianFor(valid.filter((trial) => trial.cueType === "none"))
    const doubleCueRt = medianFor(valid.filter((trial) => trial.cueType === "double"))
    const centerCueRt = medianFor(valid.filter((trial) => trial.cueType === "center"))
    const spatialCueRt = medianFor(valid.filter((trial) => trial.cueType === "spatial"))
    const congruentRt = medianFor(valid.filter((trial) => trial.congruency === "congruent"))
    const incongruentRt = medianFor(valid.filter((trial) => trial.congruency === "incongruent"))

    return {
        accOverall: mainTrials.length ? Math.round((mainTrials.filter((trial) => trial.correct).length / mainTrials.length) * 100) : 0,
        alertingBenefit: differenceOrNull(noCueRt, doubleCueRt),
        orientingBenefit: differenceOrNull(centerCueRt, spatialCueRt),
        conflictCost: differenceOrNull(incongruentRt, congruentRt),
        medRt: medianFor(valid),
        suspectWarning: mainTrials.length > 0 && (mainTrials.filter((trial) => trial.suspectRT).length / mainTrials.length) > 0.1,
        timeoutWarning: mainTrials.length > 0 && (mainTrials.filter((trial) => trial.timeout).length / mainTrials.length) > 0.1
    }
}

export const attentionalNetworkTask: TaskNode<AntConfig, AntTrial, AntSummary> = {
    taskName: "attentional_network",
    taskVersion: "1.0",
    displayName: "Attentional Network Task",
    defaultConfig: {
        timeoutMs: 1700,
        trialsPerCell: 2,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: computeAntSummary,
    validateConfig: (config: any) => ({
        timeoutMs: Number(config?.timeoutMs) || 1700,
        trialsPerCell: Number(config?.trialsPerCell) || 2,
        practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
    })
}
