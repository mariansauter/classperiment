"use client"
import React, { useState, useEffect, useRef } from "react"
import { TaskNode } from "./registry"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { formatMetric } from "./summaryFormat"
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
import { buildCorsiTrialPlan, computeCorsiSummary, CORSI_GRID_SIZE, type CorsiStimulus, type CorsiSummary, type CorsiTrial } from "./spatialWorkingMemoryLogic"
import { useTouchDevice } from "@/lib/useTouchDevice"

export type { CorsiSummary, CorsiTrial } from "./spatialWorkingMemoryLogic"

export interface CorsiConfig {
    trialsCount: number
    timeoutMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "Pick the squares in the same order as they flashed."

const InstructionsComp = ({ config }: { config: CorsiConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Spatial Working Memory</h3>
            <p>You will see a grid of squares on the screen.</p>
            <p>On each trial, a sequence of squares will flash one by one.</p>
            <p>Your task is to memorize the sequence and then <strong>tap the squares in the exact same order</strong>.</p>
            <ul className="list-disc pl-5 mt-2 text-sm text-muted-foreground space-y-1">
                <li>{isTouchDevice ? "Wait until the GO signal before you start tapping." : "Wait until the GO signal before you start clicking."}</li>
                <li>The sequences will range from 3 to 7 items long.</li>
            </ul>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex flex-col justify-center mt-4 shadow-inner text-center">
                <div className="font-bold border-b border-primary/20 pb-1 mb-2">Response Input</div>
                <div className="text-sm mt-2 font-medium">{isTouchDevice ? "Tap the squares directly on the screen." : (<>Use your <strong>mouse or touchscreen</strong> to tap the squares.</>)}</div>
                {!isTouchDevice && <div className="text-sm mt-1 text-muted-foreground">You can also use the arrow keys and Enter to select squares.</div>}
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {config.trialsCount}</p>
        </div>
    )
}

const RunnerComp = ({ config, onComplete }: { config: CorsiConfig, onComplete: (trials: CorsiTrial[]) => void }) => {
    const [phase, setPhase] = useState<"GET_READY" | "PRESENTATION" | "RETENTION" | "RESPONSE" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE">("GET_READY")
    const [trials, setTrials] = useState<CorsiTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    // Practice sequences (shortest length) first, then the scored deck of
    // lengths 3 to 7 (spatialWorkingMemoryLogic.ts)
    const [stimuli, setStimuli] = useState<CorsiStimulus[]>([])

    const GRID_SIZE = CORSI_GRID_SIZE

    useEffect(() => {
        setStimuli(buildCorsiTrialPlan(config.trialsCount, practiceCount))
    }, [config.trialsCount, practiceCount])

    const totalTrials = stimuli.length

    // Presentation State
    const [presentIndex, setPresentIndex] = useState(-1)

    // Response State
    const [responseTime, setResponseTime] = useState(0)
    const [clicks, setClicks] = useState<number[]>([])

    // Re-entrancy guard: React batches state updates from pointer listeners, so
    // multiple pointerdowns (or a tap racing the timeout) within one event-loop
    // task all see the stale phase === "RESPONSE" and clicks array. The ref is set
    // synchronously before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    // Keyboard access (BITV pre-work): the recall grid is entered by the
    // participant at their own pace (only the 8s response timeout bounds it),
    // so it can support keyboard input without touching stimulus timing. One
    // roving tab stop; arrow keys move focus by row/column. The grid has 16
    // cells, so arrows + native Enter/Space activation suffice — number-row
    // shortcuts would need two-digit chords and are intentionally omitted.
    const [focusedCell, setFocusedCell] = useState(0)
    const cellRefs = useRef<Array<HTMLButtonElement | null>>([])

    // A pointer tap fires pointerdown (handled immediately for mobile speed)
    // and then a synthetic click: suppress that echo so handleBoxClick keeps
    // its single-fire-per-tap semantics, while keyboard (Enter/Space) and
    // switch-access clicks — which arrive without a preceding pointerdown —
    // pass through to the exact same handler.
    const lastPointerDownRef = useRef({ box: -1, at: 0 })

    // Presentation Loop
    useEffect(() => {
        if (phase === "PRESENTATION") {
            const stim = stimuli[currentTrialIdx]
            if (!stim) return // defensive: never crash the runner on an out-of-bounds index
            if (presentIndex >= stim.sequence.length) {
                setPhase("RETENTION")
                return
            }

            // Flash duration 500ms + empty interval 100ms
            const t = setTimeout(() => {
                setPresentIndex(prev => prev + 1)
            }, 600)

            return () => clearTimeout(t)
        }
    }, [phase, presentIndex, stimuli, currentTrialIdx])

    // Timeout logic for Response phase
    useEffect(() => {
        if (phase === "RESPONSE") {
            const timer = setTimeout(() => {
                if (answeredTrialRef.current === currentTrialIdx) return
                answeredTrialRef.current = currentTrialIdx

                const stim = stimuli[currentTrialIdx]
                const correct = false

                const trial: CorsiTrial = {
                    trialIndex: currentTrialIdx,
                    // only practice trials carry the flag: a main trial is stored as before
                    ...(stim.isPractice ? { isPractice: true } : {}),
                    sequenceLength: stim.length,
                    correctSequence: stim.sequence,
                    responseSequence: clicks,
                    correct,
                    rtMs: config.timeoutMs,
                    timeout: true,
                    timestampIso: new Date().toISOString()
                }

                setTrials(prev => [...prev, trial])
                if (currentTrialIdx >= totalTrials - 1) {
                    setPhase("COMPLETE")
                    onComplete([...trials, trial])
                } else if (trial.isPractice) {
                    // the FEEDBACK timer moves on to the next trial
                    setFeedback("timeout")
                    setPhase("FEEDBACK")
                } else {
                    setPhase("ITI")
                    setCurrentTrialIdx(prev => prev + 1)
                }
            }, config.timeoutMs)
            return () => clearTimeout(timer)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase, currentTrialIdx, stimuli, totalTrials, config.timeoutMs]) // Intentionally omitting `clicks` to avoid resetting timeout on every click

    const handleBoxClick = (boxIndex: number) => {
        if (phase !== "RESPONSE") return
        if (clicks.includes(boxIndex)) return // Ignore taps on already-selected boxes so duplicates don't waste a response slot

        const stim = stimuli[currentTrialIdx]
        const newClicks = [...clicks, boxIndex]
        setClicks(newClicks)

        if (newClicks.length === stim.length) {
            if (answeredTrialRef.current === currentTrialIdx) return
            answeredTrialRef.current = currentTrialIdx

            const rt = performance.now() - responseTime
            const correct = JSON.stringify(newClicks) === JSON.stringify(stim.sequence)

            const trial: CorsiTrial = {
                trialIndex: currentTrialIdx,
                ...(stim.isPractice ? { isPractice: true } : {}),
                sequenceLength: stim.length,
                correctSequence: stim.sequence,
                responseSequence: newClicks,
                correct,
                rtMs: Math.round(rt),
                timeout: false,
                timestampIso: new Date().toISOString()
            }

            setTrials(prev => [...prev, trial])

            if (currentTrialIdx >= totalTrials - 1) {
                setPhase("COMPLETE")
                onComplete([...trials, trial])
            } else if (trial.isPractice) {
                // the FEEDBACK timer moves on to the next trial
                setFeedback(correct ? "correct" : "wrong")
                setPhase("FEEDBACK")
            } else {
                setPhase("ITI")
                setCurrentTrialIdx(prev => prev + 1)
            }
        }
    }

    const handleCellKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, boxIndex: number) => {
        if (!event.key.startsWith("Arrow")) return // Enter/Space activate natively via click

        const column = boxIndex % GRID_SIZE
        let next = boxIndex

        if (event.key === "ArrowRight" && column < GRID_SIZE - 1) next = boxIndex + 1
        else if (event.key === "ArrowLeft" && column > 0) next = boxIndex - 1
        else if (event.key === "ArrowDown" && boxIndex + GRID_SIZE < GRID_SIZE * GRID_SIZE) next = boxIndex + GRID_SIZE
        else if (event.key === "ArrowUp" && boxIndex - GRID_SIZE >= 0) next = boxIndex - GRID_SIZE

        // Arrows must move the roving focus, never scroll the pinned viewport.
        event.preventDefault()
        setFocusedCell(next)
        cellRefs.current[next]?.focus()
    }

    // Practice feedback, then the next practice sequence, or the
    // "Start the real task" screen after the last one
    useEffect(() => {
        if (phase !== "FEEDBACK") return

        const timer = setTimeout(() => {
            const next = stimuli[currentTrialIdx + 1]
            // never empty: the scored deck follows the practice block, and
            // the last trial of a run ends it before any feedback
            if (!next) return
            setCurrentTrialIdx(currentTrialIdx + 1)
            setPhase(next.isPractice ? "ITI" : "PRACTICE_TRANSITION")
        }, getPracticeFeedbackMs(feedback))
        return () => clearTimeout(timer)
    }, [phase, currentTrialIdx, feedback, stimuli])

    // Phase transitions
    useEffect(() => {
        if (phase === "GET_READY") {
            const t = setTimeout(() => {
                setPhase("PRESENTATION")
                setPresentIndex(0) // Start showing first item
            }, 1000)
            return () => clearTimeout(t)
        }
        if (phase === "RETENTION") {
            const t = setTimeout(() => {
                setPhase("RESPONSE")
                setClicks([])
                setResponseTime(performance.now())
            }, 1000)
            return () => clearTimeout(t)
        }
        if (phase === "ITI") {
            const t = setTimeout(() => {
                setPhase("PRESENTATION")
                setPresentIndex(0)
            }, 500)
            return () => clearTimeout(t)
        }
    }, [phase])

    // after the practice block, the scored deck starts with the get-ready screen
    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("GET_READY")} />

    const stim = stimuli[currentTrialIdx]
    // Practice only: the badge (a frame label, draws nothing here) and the
    // feedback announcer, which stays mounted through every trial phase. A
    // run without practice renders exactly what it did before v0.25.0.
    const practiceMarks = (
        <>
            {phase !== "COMPLETE" && stim?.isPractice && <PracticeBadge />}
            {practiceCount > 0 && <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={PRACTICE_REMINDER} />}
        </>
    )

    if (phase === "GET_READY") return <><div>Get Ready...</div>{practiceMarks}</>
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />{practiceMarks}</>

    const activeBox = phase === "PRESENTATION" ? stim?.sequence[presentIndex] : -1

    return (
        <>
        <div className="flex flex-col items-center justify-center gap-8 w-full select-none">
            {phase === "PRESENTATION" && <div className="text-xl font-bold opacity-0">GO!</div>}
            {phase === "RETENTION" && <div className="text-xl font-bold opacity-0">GO!</div>}
            {phase === "RESPONSE" && <div className="text-xl font-black text-primary animate-pulse">GO!</div>}
            {phase === "ITI" && <div className="text-xl font-bold opacity-0">GO!</div>}

            <div className="grid w-full max-w-[min(420px,90vw,60vh)] grid-cols-4 gap-2.5 rounded-2xl border bg-muted/20 p-3 shadow-inner aspect-square touch-none sm:gap-4 sm:p-4">
                {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                    const isFlashed = activeBox === i
                    const isClicked = phase === "RESPONSE" && clicks.includes(i)

                    // Add a tiny visual pop active state when clicked
                    const clickOrder = clicks.indexOf(i)
                    const label = clickOrder > -1 ? clickOrder + 1 : ""

                    return (
                        <button
                            key={i}
                            type="button"
                            ref={(el) => { cellRefs.current[i] = el }}
                            tabIndex={i === focusedCell ? 0 : -1}
                            // Dynamic label on purpose: runtimeLocalization rewrites
                            // aria-label via substring replacement ("Row " / ", column ").
                            aria-label={`Row ${Math.floor(i / GRID_SIZE) + 1}, column ${(i % GRID_SIZE) + 1}`}
                            aria-pressed={isClicked}
                            onKeyDown={(e) => handleCellKeyDown(e, i)}
                            onPointerDown={(e) => { e.preventDefault(); lastPointerDownRef.current = { box: i, at: performance.now() }; handleBoxClick(i) }} // pointerDown for faster mobile response
                            // long presses fire click on RELEASE (possibly across a phase
                            // boundary): refresh the guard on pointerup so the echo never counts
                            onPointerUp={() => { if (lastPointerDownRef.current.box === i) lastPointerDownRef.current = { box: i, at: performance.now() } }}
                            onClick={() => {
                                // Keyboard / switch-access path only: a click echoing our own
                                // pointerdown on this cell within 500ms already responded.
                                if (lastPointerDownRef.current.box === i && performance.now() - lastPointerDownRef.current.at < 500) return
                                handleBoxClick(i)
                            }}
                            // cursor-default outside RESPONSE mirrors the old div (Tailwind
                            // preflight gives buttons cursor:pointer); otherwise identical classes.
                            className={`
                                flex h-full w-full items-center justify-center rounded-2xl font-bold text-primary-foreground transition-all duration-75
                                ${phase === "RESPONSE" ? "cursor-pointer active:scale-95 hover:bg-muted-foreground/20" : "cursor-default"}
                                ${isFlashed ? "bg-primary scale-105 shadow-lg relative z-10" :
                                    isClicked ? "bg-primary/60 scale-95" : "bg-muted shadow-sm"}
                            `}
                        >
                            {isClicked ? label : ""}
                        </button>
                    )
                })}
            </div>
        </div>
        {practiceMarks}
        </>
    )
}

const SummaryComp = ({ summary }: { summary: CorsiSummary }) => {
    // the bar chart is not a tile: it sits below the grid, not in it
    return (
        <div className="space-y-3">
            <SummaryGrid>
                <SummaryTile
                    label="Memory Span Threshold"
                    value={formatMetric(summary.meanSpanEstimate)}
                    sub="Items Capacity"
                    title="Average highest sequence length recalled successfully"
                    emphasis
                />
            </SummaryGrid>

            <div className="bg-muted/50 border rounded-lg p-3 text-center flex flex-col justify-center">
                <div className="text-xs text-muted-foreground font-bold uppercase mb-2">Accuracy by Sequence Length</div>
                <div className="flex justify-around items-end w-full h-12 gap-2 px-2">
                    {[3, 4, 5, 6, 7].map(len => {
                        const acc = (summary as any)[`accLength${len}`] as number
                        const height = Math.max(acc, 5) + "%"
                        return (
                            <div key={len} className="flex flex-col items-center flex-1 h-full justify-end group">
                                <span className="text-[10px] font-mono absolute -mt-4">{acc}%</span>
                                <div className="w-full bg-primary/80 rounded-t-sm" style={{ height }}></div>
                                <span className="text-xs font-bold mt-1">{len}</span>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

export const spatialWorkingMemoryTask: TaskNode<CorsiConfig, CorsiTrial, CorsiSummary> = {
    taskName: "spatial_working_memory",
    taskVersion: "1.0",
    displayName: "Spatial Working Memory (Corsi)",
    defaultConfig: {
        trialsCount: 20,
        timeoutMs: 8000, // Needs longer timeout for multiple clicks
        practiceTrials: 2
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeCorsiSummary,
    validateConfig: (cfg: any) => ({
        trialsCount: Number(cfg?.trialsCount) || 20,
        timeoutMs: Number(cfg?.timeoutMs) || 8000,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 2)
    })
}
