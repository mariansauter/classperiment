"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { TaskNode } from "./registry"
import { formatMetric } from "./summaryFormat"
import {
    getPracticeFeedbackMs,
    PracticeBadge,
    PracticeFeedback,
    PracticeFeedbackAnnouncer,
    PracticeFeedbackNotice,
    PracticeNotice,
    PracticeTransition,
    type PracticeFeedbackOutcome
} from "./practice"
import {
    buildTrailMakingPlan,
    clampTrailPracticeCircles,
    computeTrailMakingSummary,
    type TrailBoard,
    type TrailMakingSummary,
    type TrailMakingTrial
} from "./trailMakingLogic"
import { useTouchDevice } from "@/lib/useTouchDevice"

export type { TrailMakingSummary, TrailMakingTrial } from "./trailMakingLogic"

export interface TrailMakingConfig {
    timeoutMs: number
    // v0.25.0: circles on the practice board before each part (0, 4, 6 or
    // 8); missing in sessions created before it: those run without practice
    practiceTrials?: number
}

// shown and announced after a practice board with a wrong tap
const PRACTICE_REMINDER = "Tap the circles in order; the next one is always shown above the board."

// the rule on the screen before a board; a practice board of 4 or 6 circles
// names its own last circle
function boardRule(board: TrailBoard): string {
    const count = board.nodes.length
    if (board.part === "A") {
        if (count === 4) return "Click 1 to 4 in order."
        if (count === 6) return "Click 1 to 6 in order."
        return "Click 1 to 8 in order."
    }
    if (count === 4) return "Alternate 1-A-2-B."
    if (count === 6) return "Alternate 1-A-2-B-3-C."
    return "Alternate 1-A-2-B-3-C-4-D."
}

const InstructionsComp = ({ config }: { config: TrailMakingConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Trail Making</h3>
            <p>You will complete two short boards by tapping or clicking items in order.</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li><strong>Part A:</strong>{isTouchDevice ? " tap the numbers in ascending order." : " click the numbers in ascending order."}</li>
                <li><strong>Part B:</strong> alternate between numbers and letters.</li>
            </ul>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm italic text-muted-foreground">Each part times out after {Math.round(config.timeoutMs / 1000)} seconds.</p>
        </div>
    )
}

const RunnerComp = ({ config, onComplete }: { config: TrailMakingConfig; onComplete: (trials: TrailMakingTrial[]) => void }) => {
    const [phase, setPhase] = useState<"GET_READY" | "INSTRUCTION" | "ACTIVE" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE">("GET_READY")
    const [trials, setTrials] = useState<TrailMakingTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [responseStartTime, setResponseStartTime] = useState(0)
    const [nextExpectedOrder, setNextExpectedOrder] = useState(0)
    const [errors, setErrors] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice board: the run of that session stays what it was
    const practiceCircles = clampTrailPracticeCircles(config.practiceTrials, 0)

    // part A, then part B; with practice, a short practice board before each
    // part (trailMakingLogic.ts)
    const trialPlan = useMemo(() => buildTrailMakingPlan(practiceCircles), [practiceCircles])

    const current = trialPlan[currentTrialIdx]

    // Re-entrancy guard: React batches state updates from pointer events, so
    // multiple pointerdowns (or a pointerdown racing the timeout) within one
    // event-loop task all see stale closure state. The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    const finalizeTrial = useCallback((timeout: boolean, completedNodes = nextExpectedOrder) => {
        if (!current) return

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        const completionTimeMs = timeout ? config.timeoutMs : Math.round(performance.now() - responseStartTime)
        const nodeCount = current.nodes.length
        const trial: TrailMakingTrial = {
            trialIndex: currentTrialIdx,
            // only practice boards carry the flag: a scored board is stored as before
            ...(current.isPractice ? { isPractice: true } : {}),
            part: current.part,
            completionTimeMs,
            meanSegmentMs: nodeCount > 1 ? Math.round(completionTimeMs / (nodeCount - 1)) : completionTimeMs,
            errors,
            completed: !timeout && completedNodes >= nodeCount,
            timeout,
            timestampIso: new Date().toISOString()
        }

        setTrials((previous) => [...previous, trial])

        if (currentTrialIdx >= trialPlan.length - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
            return
        }

        if (trial.isPractice) {
            // the FEEDBACK timer moves on to the scored board of the part
            setFeedback(timeout ? "timeout" : errors > 0 ? "wrong" : "correct")
            setPhase("FEEDBACK")
            return
        }

        setPhase("ITI")
        setCurrentTrialIdx((previous) => previous + 1)
    }, [config.timeoutMs, current, currentTrialIdx, errors, nextExpectedOrder, onComplete, responseStartTime, trialPlan.length, trials])

    const finalizeTrialRef = useRef(finalizeTrial)

    useEffect(() => {
        finalizeTrialRef.current = finalizeTrial
    }, [finalizeTrial])

    useEffect(() => {
        if (phase === "GET_READY") {
            const timer = setTimeout(() => setPhase("INSTRUCTION"), 1000)
            return () => clearTimeout(timer)
        }

        if (phase === "INSTRUCTION") {
            const timer = setTimeout(() => {
                setNextExpectedOrder(0)
                setErrors(0)
                setResponseStartTime(performance.now())
                setPhase("ACTIVE")
            }, current.part === "B" ? 3500 : 2500)
            return () => clearTimeout(timer)
        }

        if (phase === "ITI") {
            const timer = setTimeout(() => setPhase("INSTRUCTION"), 500)
            return () => clearTimeout(timer)
        }
    }, [current, phase])

    useEffect(() => {
        if (phase !== "ACTIVE") return

        const timer = setTimeout(() => finalizeTrialRef.current(true), config.timeoutMs)
        return () => clearTimeout(timer)
    }, [config.timeoutMs, currentTrialIdx, phase])

    // Practice feedback, then the "Start the real task" screen before the
    // scored board of the part
    useEffect(() => {
        if (phase !== "FEEDBACK") return

        const timer = setTimeout(() => {
            const next = trialPlan[currentTrialIdx + 1]
            // never empty: a scored board follows every practice board
            if (!next) return
            setCurrentTrialIdx(currentTrialIdx + 1)
            setPhase(next.isPractice ? "ITI" : "PRACTICE_TRANSITION")
        }, getPracticeFeedbackMs(feedback))
        return () => clearTimeout(timer)
    }, [phase, currentTrialIdx, feedback, trialPlan])

    const handleNodeClick = (order: number) => {
        if (phase !== "ACTIVE" || !current) return

        if (order === nextExpectedOrder) {
            const nextOrder = nextExpectedOrder + 1
            setNextExpectedOrder(nextOrder)
            if (nextOrder >= current.nodes.length) {
                finalizeTrial(false, nextOrder)
            }
            return
        }

        setErrors((previous) => previous + 1)
    }

    // after a practice board, the part's scored board starts with its rule screen
    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("INSTRUCTION")} />
    if (!current) return null

    // Practice only: the badge (a frame label, draws nothing here) and the
    // feedback announcer, which stays mounted through every board phase. A
    // run without practice renders exactly what it did before v0.25.0.
    const practiceMarks = (
        <>
            {phase !== "COMPLETE" && current.isPractice && <PracticeBadge />}
            {practiceCircles > 0 && <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={PRACTICE_REMINDER} />}
        </>
    )

    if (phase === "GET_READY") return <><div className="text-2xl font-bold">Get Ready...</div>{practiceMarks}</>
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />{practiceMarks}</>

    if (phase === "INSTRUCTION") {
        return (
            <>
                <div className="space-y-4 text-center">
                    <div className="text-sm font-bold uppercase tracking-[0.25em] text-muted-foreground">Next Board</div>
                    <div className="text-4xl font-black">{current.part === "A" ? "Part A" : "Part B"}</div>
                    <div className="text-muted-foreground">
                        {boardRule(current)}
                    </div>
                </div>
                {practiceMarks}
            </>
        )
    }

    if (phase === "ACTIVE") {
        return (
            <>
            <div className="space-y-5">
                <div className="text-center text-sm font-semibold text-muted-foreground">
                    {/* the finished board has a text of its own (v0.23): "Next: " + "Done"
                        could not be translated as one sentence */}
                    {current.nodes[nextExpectedOrder]
                        ? <>Next: <span className="font-black text-foreground">{current.nodes[nextExpectedOrder].label}</span></>
                        : <span className="font-black text-foreground">Board complete</span>}
                </div>
                {/* never wider than the visible page (v0.21.0): below 400 px, 92vw
                    reached past the task page's overflow clip (1.6 px a side at
                    360 px, 3.2 px at 320 px) */}
                <div className="relative mx-auto w-full max-w-[min(540px,92vw,calc(100vw_-_2rem),80vh)] rounded-3xl border bg-muted/15 shadow-inner aspect-[4/3] min-h-[min(260px,60vh)] sm:min-h-[min(320px,60vh)]">
                    {current.nodes.map((node) => {
                        const completed = node.order < nextExpectedOrder

                        return (
                            <button
                                key={`${current.part}_${node.label}`}
                                type="button"
                                onPointerDown={(event) => {
                                    event.preventDefault()
                                    handleNodeClick(node.order)
                                }}
                                className={`absolute flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 touch-none items-center justify-center rounded-full border text-lg font-black transition-all ${completed ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"}`}
                                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                            >
                                {node.label}
                            </button>
                        )
                    })}
                </div>
                <div className="text-center text-sm text-muted-foreground">Errors: {errors}</div>
            </div>
            {practiceMarks}
            </>
        )
    }

    return <>{null}{practiceMarks}</>
}

const SummaryComp = ({ summary }: { summary: TrailMakingSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile label="Switch Cost" value={formatMetric(summary.switchCost)} unit="ms" emphasis />
            <SummaryTile
                label="Part A"
                value={formatMetric(summary.completionA)}
                unit="ms"
                sub={<>Errors: {formatMetric(summary.errorsA)}</>}
            />
            <SummaryTile
                label="Part B"
                value={formatMetric(summary.completionB)}
                unit="ms"
                sub={<>Errors: {formatMetric(summary.errorsB)}</>}
            />
            {/* two values of equal rank: small stacked lines instead of one big value */}
            <SummaryTile
                label="Mean Segment"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">A: {formatMetric(summary.meanSegmentA, "ms")}</span>
                        <span className="block">B: {formatMetric(summary.meanSegmentB, "ms")}</span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}

export const trailMakingTask: TaskNode<TrailMakingConfig, TrailMakingTrial, TrailMakingSummary> = {
    taskName: "trail_making",
    taskVersion: "1.0",
    displayName: "Trail Making",
    defaultConfig: {
        timeoutMs: 18000,
        practiceTrials: 6
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeTrailMakingSummary,
    validateConfig: (config: any) => ({
        timeoutMs: Number(config?.timeoutMs) || 18000,
        practiceTrials: clampTrailPracticeCircles(config?.practiceTrials, 6)
    })
}
