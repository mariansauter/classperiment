"use client"
import React, { useState, useEffect, useCallback, useRef } from "react"
import { TaskNode } from "./registry"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { computeRotationLettersSummary, MR_ANGLES, rotationErrorsByAngle, type RotationLettersSummary, type RotationLettersTrial } from "./mentalRotationLogic"
import { reportTaskProgress } from "./taskProgress"
import { clampPracticeTrials, filterMainTrials, PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import { useCoverPause } from "./useCoverPause"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface RotationLettersConfig {
    trialsCount: number
    timeoutMs: number
    practiceTrials: number
}

// the trial record and the summary live in mentalRotationLogic.ts (shared with the tests)
export type { RotationLettersSummary, RotationLettersTrial }

const InstructionsComp = ({ config }: { config: RotationLettersConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Mental Rotation (Letters)</h3>
            <p>You will see a letter (e.g., R, F, G) that may be tilted at various angles.</p>
            <p>Your task is to mentally rotate the letter back to upright and decide if it is a <strong>Normal</strong> letter or a backward <strong>Mirror-image</strong> letter.</p>
            <p>Respond as accurately as you can, and quickly.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex flex-col items-center gap-4 mt-4 shadow-inner">
                <div className="font-bold border-b border-primary/20 pb-1 w-full text-center">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                <div className="flex justify-around w-full max-w-xs font-mono text-sm mt-2">
                    <div className="flex flex-col items-center gap-1">
                        {!isTouchDevice && <span className="text-xl font-black bg-background px-3 py-2 rounded border shadow-sm">F</span>}
                        <span className="font-bold">Normal</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        {!isTouchDevice && <span className="text-xl font-black bg-background px-3 py-2 rounded border shadow-sm">J</span>}
                        <span className="font-bold">Mirror</span>
                    </div>
                </div>
                {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {config.trialsCount}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again; the
// practice-complete screen and the end hold
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: RotationLettersConfig, onComplete: (trials: RotationLettersTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<RotationLettersTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    type StimulusDef = { letter: string, angle: 0 | 60 | 120 | 180, isMirrored: boolean, isPractice: boolean }
    const [stimuli, setStimuli] = useState<StimulusDef[]>([])

    useEffect(() => {
        const generated: StimulusDef[] = []
        const letters = ["R", "F", "G"]
        const angles: (0 | 60 | 120 | 180)[] = [0, 60, 120, 180]
        const mirrors = [false, true] // false = normal, true = mirror

        // Practice block: easy angles only, with one mirrored item at a random
        // slot so both response keys come up; generated separately so the
        // counterbalanced main deck below is untouched
        const practiceCount = clampPracticeTrials(config.practiceTrials, 0)
        const practice: StimulusDef[] = []
        const mirroredSlot = Math.floor(Math.random() * Math.max(practiceCount, 1))
        for (let i = 0; i < practiceCount; i++) {
            practice.push({
                letter: letters[Math.floor(Math.random() * letters.length)],
                angle: i % 2 === 0 ? 0 : 60,
                isMirrored: i === mirroredSlot,
                isPractice: true
            })
        }

        const baseTrials: StimulusDef[] = []
        letters.forEach(letter => {
            angles.forEach(angle => {
                mirrors.forEach(isMirrored => {
                    baseTrials.push({ letter, angle, isMirrored, isPractice: false })
                })
            })
        })

        const reps = Math.ceil(config.trialsCount / baseTrials.length)
        for (let i = 0; i < reps; i++) {
            generated.push(...baseTrials)
        }

        // Slice to exact count and Shuffle
        const sliced = generated.slice(0, config.trialsCount)
        for (let i = sliced.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [sliced[i], sliced[j]] = [sliced[j], sliced[i]]
        }

        setStimuli([...practice, ...sliced])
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

        const keyMap: Record<string, "normal" | "mirror"> = { f: 'normal', j: 'mirror' }
        const response = keyMap[keyVal]
        if (!response) return

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        const rt = performance.now() - stimTime
        const stim = stimuli[currentTrialIdx]

        const correct = (response === "normal" && !stim.isMirrored) || (response === "mirror" && stim.isMirrored)

        const trial: RotationLettersTrial = {
            trialIndex: currentTrialIdx,
            isPractice: stim.isPractice,
            letter: stim.letter,
            angle: stim.angle,
            isMirrored: stim.isMirrored,
            response,
            correct,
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
                const trial: RotationLettersTrial = {
                    trialIndex: currentTrialIdx,
                    isPractice: stim.isPractice,
                    letter: stim.letter,
                    angle: stim.angle,
                    isMirrored: stim.isMirrored,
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
            const t = setTimeout(() => setPhase("FIXATION"), 400)
            return () => clearTimeout(t)
        }
    }, [phase, paused])

    if (phase === "GET_READY") return <div className="text-2xl font-bold">Get Ready...</div>
    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />
    if (phase === "FIXATION") return <div className="text-6xl font-black">+</div>

    if (phase === "STIMULUS" && stimuli[currentTrialIdx]) {
        const stim = stimuli[currentTrialIdx]

        // Convert to inline style string handling the CSS transform
        // If it's a mirror image, we flip it horizontally scaleX(-1) THEN apply the rotation
        // The rotation angle must be applied accurately. For mirror images, we mirror first,
        // then rotate in the plane.

        let transformStr = ""
        if (stim.isMirrored) {
            transformStr += `scaleX(-1) `
        }
        transformStr += `rotate(${stim.angle}deg)`

        return (
            <div className="flex h-64 md:h-96 w-full max-w-2xl items-center justify-center">
                {stim.isPractice && <PracticeBadge />}
                <div
                    className="text-[clamp(6rem,28vmin,12rem)] font-sans font-black select-none leading-none"
                    style={{ transform: transformStr }}
                >
                    {stim.letter}
                </div>
            </div>
        )
    }

    return null
}

const PreviewComp = () => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-5">
            <div className="flex items-center justify-center gap-12">
                <div className="text-5xl font-sans font-black select-none leading-none">R</div>
                <div className="text-5xl font-sans font-black select-none leading-none" style={{ transform: "rotate(120deg)" }}>R</div>
            </div>
            <div className="flex items-center gap-6 font-mono text-xs">
                <div className="flex items-center gap-2">
                    {!isTouchDevice && <span className="rounded border bg-background px-2 py-1 font-black shadow-sm">F</span>}
                    <span className="font-bold">Normal</span>
                </div>
                <div className="flex items-center gap-2">
                    {!isTouchDevice && <span className="rounded border bg-background px-2 py-1 font-black shadow-sm">J</span>}
                    <span className="font-bold">Mirror</span>
                </div>
            </div>
        </div>
    )
}

const SummaryComp = ({ summary }: { summary: RotationLettersSummary }) => {
    // Generate a miniature graph for the rotation slope
    const validRts = [summary.medRt0, summary.medRt60, summary.medRt120, summary.medRt180].filter((rt): rt is number => rt !== null)
    const maxRt = Math.max(...validRts, 1)
    const errors = rotationErrorsByAngle(summary)
    const maxErr = Math.max(...errors.filter((value): value is number => value !== null), 1)

    // the RT-by-angle chart is not a tile: it sits below the grid, not in it
    return (
        <div className="space-y-3">
            <SummaryGrid>
                <SummaryTile
                    label="Rotation Slope"
                    value={formatMetric(summary.rotationSlopeMsPerDegree, "", { signed: true })}
                    unit="ms/deg"
                    title="Increase in RT per degree of rotation"
                    emphasis
                />
            </SummaryGrid>

            <div className="bg-muted/50 border rounded-lg p-4 text-center">
                <div className="text-xs text-muted-foreground font-bold uppercase mb-4 text-left">RT by Angle (ms)</div>
                <div className="flex h-16 items-end justify-between px-4">
                    {[
                        { angle: 0, rt: summary.medRt0 },
                        { angle: 60, rt: summary.medRt60 },
                        { angle: 120, rt: summary.medRt120 },
                        { angle: 180, rt: summary.medRt180 }
                    ].map(point => {
                        const rt = point.rt
                        const h = rt !== null ? Math.max(10, (rt / maxRt) * 100) + "%" : "2px"
                        // the bar's percentage height needs a parent with a definite height
                        // (full-height column, flex-1 bar area); without it every bar was 0px
                        return (
                            <div key={point.angle} className="flex h-full flex-col items-center gap-1 group w-1/4">
                                {rt !== null && (
                                    <span className="text-[10px] font-mono absolute -mt-4">{rt}</span>
                                )}
                                <div className="flex w-full flex-1 items-end justify-center">
                                    <div className={rt !== null ? "w-4 bg-primary rounded-t-sm" : "w-4 bg-muted-foreground/30 rounded-t-sm"} style={{ height: h }}></div>
                                </div>
                                <div className="text-[10px] font-bold mt-1 text-muted-foreground">{point.angle}°</div>
                            </div>
                        )
                    })}
                </div>
            </div>
            {/* v0.18.18: the errors per angle (a missing answer counts as an error) */}
            <div className="bg-muted/50 border rounded-lg p-4 text-center" data-mr-errors="">
                <div className="text-xs text-muted-foreground font-bold uppercase mb-4 text-left">Errors by Angle (%)</div>
                <div className="flex h-16 items-end justify-between px-4">
                    {MR_ANGLES.map((angle, index) => {
                        const err = errors[index]
                        const h = err !== null ? Math.max(4, (err / maxErr) * 100) + "%" : "2px"
                        return (
                            <div key={angle} className="flex h-full flex-col items-center gap-1 w-1/4">
                                <span className="text-[10px] font-mono text-muted-foreground">{err === null ? NO_VALUE : `${formatMetric(err)} %`}</span>
                                <div className="flex w-full flex-1 items-end justify-center">
                                    <div className={err !== null ? "w-4 bg-destructive/70 rounded-t-sm" : "w-4 bg-muted-foreground/30 rounded-t-sm"} style={{ height: h }}></div>
                                </div>
                                <div className="text-[10px] font-bold mt-1 text-muted-foreground">{angle}°</div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

export const mentalRotationLettersTask: TaskNode<RotationLettersConfig, RotationLettersTrial, RotationLettersSummary> = {
    taskName: "mental_rotation_letters",
    taskVersion: "1.0",
    displayName: "Mental Rotation (Letters)",
    defaultConfig: {
        trialsCount: 32,
        timeoutMs: 3000,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (trials) => computeRotationLettersSummary(trials),
    validateConfig: (cfg: any) => ({
        trialsCount: Number(cfg?.trialsCount) || 32,
        timeoutMs: Number(cfg?.timeoutMs) || 3000,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 4)
    })
}
