"use client"
import React, { useCallback, useEffect, useRef, useState } from "react"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { clampPracticeTrials, filterMainTrials, PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import { TaskNode } from "./registry"
import { MUELLER_LYER_FIGURE, muellerLyerFins, polylinePoints, type MuellerLyerVariant } from "./muellerLyerFigure"
import { medianOrNull, roundOrNull } from "./taskMath"
import { formatMetric } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { useCoverPause } from "./useCoverPause"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface MuellerLyerConfig {
    trialsPerOffset: number
    timeoutMs: number
    practiceTrials: number
}

export interface MuellerLyerTrial {
    trialIndex: number
    isPractice: boolean
    inwardSide: "left" | "right"
    offsetPx: number
    response: "left" | "right" | null
    choseInward: boolean
    illusionConsistent: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface MuellerLyerSummary {
    equalLengthBiasPct: number | null
    reversalRatePct: number | null
    // null = no valid (answered, not suspect) trial
    medRt: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

const OFFSETS = [-24, -12, 0, 12, 24]

function MuellerLyerFigure({ lengthPx, variant }: { lengthPx: number; variant: MuellerLyerVariant }) {
    const { startX, y } = MUELLER_LYER_FIGURE
    const endX = startX + lengthPx
    // each fin: upper wing end, the shaft's end, lower wing end (muellerLyerFigure.ts)
    const fins = muellerLyerFins(lengthPx, variant)

    return (
        <svg viewBox="0 0 220 80" className="w-full h-auto overflow-visible">
            <line x1={startX} y1={y} x2={endX} y2={y} stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <polyline
                points={polylinePoints(fins.left)}
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <polyline
                points={polylinePoints(fins.right)}
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

const InstructionsComp = ({ config }: { config: MuellerLyerConfig }) => {
    const totalTrials = config.trialsPerOffset * OFFSETS.length
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Mueller-Lyer Illusion</h3>
            <p>You will see two horizontal lines with different arrowhead patterns.</p>
            <p>Your task is to decide which <strong>central line looks longer</strong>, even when they are physically similar.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[F]</span>} <span className="font-bold">Left Longer</span></div>
                        <div className="flex justify-between items-center w-32">{!isTouchDevice && <span>[J]</span>} <span className="font-bold">Right Longer</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
                </div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {totalTrials}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again; the
// practice-complete screen and the end hold
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: MuellerLyerConfig; onComplete: (trials: MuellerLyerTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<MuellerLyerTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))
    const [stimuli, setStimuli] = useState<Array<{ inwardSide: "left" | "right"; offsetPx: number; isPractice: boolean }>>([])
    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    useEffect(() => {
        // Practice block: obvious physical length differences (never the
        // critical equal-length illusion condition) alternating which side is
        // longer; generated separately so the offset deck below is untouched
        const practiceCount = clampPracticeTrials(config.practiceTrials, 0)
        const practice: Array<{ inwardSide: "left" | "right"; offsetPx: number; isPractice: boolean }> = []
        for (let i = 0; i < practiceCount; i++) {
            practice.push({
                inwardSide: i % 2 === 0 ? "left" : "right",
                offsetPx: Math.floor(i / 2) % 2 === 0 ? -48 : 48,
                isPractice: true
            })
        }

        const generated: Array<{ inwardSide: "left" | "right"; offsetPx: number; isPractice: boolean }> = []
        for (let repetition = 0; repetition < config.trialsPerOffset; repetition++) {
            for (const offsetPx of OFFSETS) {
                generated.push({
                    offsetPx,
                    inwardSide: Math.random() > 0.5 ? "left" : "right",
                    isPractice: false
                })
            }
        }

        for (let index = generated.length - 1; index > 0; index--) {
            const swapIndex = Math.floor(Math.random() * (index + 1))
            ;[generated[index], generated[swapIndex]] = [generated[swapIndex], generated[index]]
        }

        setStimuli([...practice, ...generated])
    }, [config.practiceTrials, config.trialsPerOffset])

    const totalTrials = stimuli.length

    const finalizeTrial = useCallback((trial: MuellerLyerTrial) => {
        if (isPaused() || answeredTrialRef.current === trial.trialIndex) return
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
        if (phase !== "STIMULUS" || isPaused()) return

        const responseMap: Record<string, "left" | "right"> = { f: "left", j: "right" }
        const response = responseMap[keyValue]
        if (!response) return

        const rt = performance.now() - stimTime
        const stimulus = stimuli[currentTrialIdx]
        const choseInward = response === stimulus.inwardSide
        // The wings-out (outward-finned) line looks longer; positive offsetPx physically lengthens the inward line,
        // so choosing outward while offsetPx >= 0 means the illusion won over (or matched) physical length.
        const illusionConsistent = !choseInward && stimulus.offsetPx >= 0

        finalizeTrial({
            trialIndex: currentTrialIdx,
            isPractice: stimulus.isPractice,
            inwardSide: stimulus.inwardSide,
            offsetPx: stimulus.offsetPx,
            response,
            choseInward,
            illusionConsistent,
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
        if (phase !== "STIMULUS" || paused) return

        const timeout = setTimeout(() => {
            const stimulus = stimuli[currentTrialIdx]
            finalizeTrial({
                trialIndex: currentTrialIdx,
                isPractice: stimulus.isPractice,
                inwardSide: stimulus.inwardSide,
                offsetPx: stimulus.offsetPx,
                response: null,
                choseInward: false,
                illusionConsistent: false,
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
        const baselineLength = 140
        const inwardLength = baselineLength + stimulus.offsetPx
        const outwardLength = baselineLength

        const leftVariant = stimulus.inwardSide === "left" ? "inward" : "outward"
        const rightVariant = stimulus.inwardSide === "right" ? "inward" : "outward"
        const leftLength = stimulus.inwardSide === "left" ? inwardLength : outwardLength
        const rightLength = stimulus.inwardSide === "right" ? inwardLength : outwardLength

        return (
            <div className="w-full max-w-4xl grid grid-cols-2 gap-3 sm:gap-8 items-center">
                {stimulus.isPractice && <PracticeBadge />}
                <div className="rounded-2xl border bg-card/50 p-2 sm:p-6 text-center">
                    <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground font-bold mb-3">Left</div>
                    <MuellerLyerFigure lengthPx={leftLength} variant={leftVariant} />
                </div>
                <div className="rounded-2xl border bg-card/50 p-2 sm:p-6 text-center">
                    <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground font-bold mb-3">Right</div>
                    <MuellerLyerFigure lengthPx={rightLength} variant={rightVariant} />
                </div>
            </div>
        )
    }

    return null
}

const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center text-foreground">
        <div className="w-44">
            <MuellerLyerFigure lengthPx={140} variant="inward" />
        </div>
        <div className="w-44">
            <MuellerLyerFigure lengthPx={140} variant="outward" />
        </div>
    </div>
)

const SummaryComp = ({ summary }: { summary: MuellerLyerSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile
                label="Illusion Strength"
                value={formatMetric(summary.equalLengthBiasPct)}
                unit="%"
                sub="Chose the wings-out line as longer when both were equal"
                emphasis
            />
            <SummaryTile
                label="Illusion vs. Reality"
                value={formatMetric(summary.reversalRatePct)}
                unit="%"
                sub="Chose wings-out even when the wings-in line was truly longer"
            />
            <SummaryTile label="Median RT" value={formatMetric(summary.medRt)} unit="ms" />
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

function computeMuellerLyerSummary(trials: MuellerLyerTrial[]): MuellerLyerSummary {
    const mainTrials = filterMainTrials(trials)
    const valid = mainTrials.filter((trial) => !trial.timeout && !trial.suspectRT)
    const equalTrials = valid.filter((trial) => trial.offsetPx === 0)
    // Reversal candidates: the inward (wings-in) line is physically longer, so choosing outward means the illusion beat physics
    const reversalTrials = valid.filter((trial) => trial.offsetPx > 0)

    return {
        equalLengthBiasPct: equalTrials.length ? Math.round((equalTrials.filter((trial) => !trial.choseInward).length / equalTrials.length) * 100) : null,
        reversalRatePct: reversalTrials.length ? Math.round((reversalTrials.filter((trial) => !trial.choseInward).length / reversalTrials.length) * 100) : null,
        medRt: roundOrNull(medianOrNull(valid.map((trial) => trial.rtMs))),
        suspectWarning: mainTrials.length > 0 && (mainTrials.filter((trial) => trial.suspectRT).length / mainTrials.length) > 0.1,
        timeoutWarning: mainTrials.length > 0 && (mainTrials.filter((trial) => trial.timeout).length / mainTrials.length) > 0.1
    }
}

export const muellerLyerTask: TaskNode<MuellerLyerConfig, MuellerLyerTrial, MuellerLyerSummary> = {
    taskName: "mueller_lyer",
    taskVersion: "1.1",
    displayName: "Mueller-Lyer Illusion",
    defaultConfig: {
        trialsPerOffset: 4,
        timeoutMs: 3000,
        practiceTrials: 2
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: computeMuellerLyerSummary,
    validateConfig: (config: any) => ({
        trialsPerOffset: Number(config?.trialsPerOffset) || 4,
        timeoutMs: Number(config?.timeoutMs) || 3000,
        practiceTrials: clampPracticeTrials(config?.practiceTrials, 2)
    })
}
