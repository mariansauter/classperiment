"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { TaskNode } from "./registry"
import { formatMetric } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import {
    clampPracticeTrials,
    getPracticeFeedbackMs,
    PracticeBadge,
    PracticeFeedback,
    PracticeFeedbackAnnouncer,
    PracticeFeedbackNotice,
    PracticeTransition,
    type PracticeFeedbackOutcome
} from "./practice"
import {
    buildDondersTrialPlan,
    computeDondersSummary,
    type DondersCondition,
    type DondersResponse,
    type DondersSummary,
    type DondersTrial
} from "./dondersLogic"
import { useCoverPause } from "./useCoverPause"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export type { DondersSummary, DondersTrial } from "./dondersLogic"

export interface DondersConfig {
    simpleTrials: number
    goNoGoTrials: number
    choiceTrials: number
    timeoutMs: number
    // practice trials before EACH of the three blocks (v0.25.0); missing in
    // sessions created before it: those run without practice
    practiceTrials?: number
}

const InstructionsComp = ({ config }: { config: DondersConfig }) => {
    const totalTrials = config.simpleTrials + config.goNoGoTrials + config.choiceTrials
    const isTouchDevice = useTouchDevice()
    const hasPractice = Boolean(config.practiceTrials && config.practiceTrials > 0)

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Donders Response Types</h3>
            <p>You will complete three short blocks:</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li><strong>Simple RT:</strong>{isTouchDevice ? " tap the right (Go) button as soon as the blue circle appears. The left button does nothing." : " press J (or Space) as soon as the blue circle appears. Other keys do nothing."}</li>
                <li><strong>Go / No-Go:</strong>{isTouchDevice ? " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle." : " press J for the blue circle. Do not press anything for the orange circle."}</li>
                <li><strong>Choice RT:</strong>{isTouchDevice ? " tap the left button for a left arrow (<) and the right button for a right arrow (>)." : " press F for a left arrow (<) and J for a right arrow (>)."}</li>
            </ul>
            <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
                <div className="space-y-2 text-center">
                    <div className="border-b border-primary/20 pb-1 font-bold">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="mt-2 flex flex-col gap-2 font-mono text-sm">
                        <div className="flex w-36 justify-between">{!isTouchDevice && <span>[F]</span>}<span>Left</span></div>
                        <div className="flex w-36 justify-between">{!isTouchDevice && <span>[J]</span>}<span>Go / Right</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
                </div>
            </div>
            {/* v0.25.0: in place of the shared practice notice (a practice round before every block) */}
            {hasPractice && <p>Each block starts with a short practice round that is not scored.</p>}
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm italic text-muted-foreground">Total trials: {totalTrials}</p>
        </div>
    )
}

const CONDITION_LABELS: Record<DondersCondition, string> = {
    simple: "Simple Reaction Time",
    go_nogo: "Go / No-Go",
    choice: "Choice Reaction Time"
}

// shown and announced after a wrong practice answer (v0.25.0); the simple
// block has no wrong answer (only a missed one, "Too slow")
const PRACTICE_REMINDERS: Partial<Record<DondersCondition, string>> = {
    go_nogo: "Blue circle → Go. Orange circle → do nothing.",
    choice: "< → left, > → right."
}

const randomForeperiodMs = () => 400 + Math.random() * 800

type RunnerPhase = "GET_READY" | "BLOCK_CUE" | "FIXATION" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// FIXATION and the trial at currentTrialIdx starts again with the foreperiod
// it already had. GET_READY, the block cue and the ITI hold and run again in
// full: they lead to the block cue or draw the next foreperiod, which a jump
// to FIXATION would skip. FEEDBACK holds too (its trial is recorded and the
// index moves on only when it ends), as do the practice-complete screen and
// the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["FIXATION", "STIMULUS"]

const RunnerComp = ({ config, onComplete }: { config: DondersConfig; onComplete: (trials: DondersTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<DondersTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [stimTime, setStimTime] = useState(0)
    const [foreperiodMs, setForeperiodMs] = useState(randomForeperiodMs)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("FIXATION"))

    // practice trials per block. A config without practiceTrials (session
    // created before v0.25.0) gets no practice: its run stays what it was
    const practicePerBlock = clampPracticeTrials(config.practiceTrials, 0)

    // each block's practice round, then the block (dondersLogic.ts)
    const trialPlan = useMemo(() => buildDondersTrialPlan({
        simpleTrials: config.simpleTrials,
        goNoGoTrials: config.goNoGoTrials,
        choiceTrials: config.choiceTrials
    }, practicePerBlock), [config.choiceTrials, config.goNoGoTrials, config.simpleTrials, practicePerBlock])

    const current = trialPlan[currentTrialIdx]
    const currentCondition = current?.condition
    const previousCondition = currentTrialIdx > 0 ? trialPlan[currentTrialIdx - 1]?.condition : null

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const finalizedTrialRef = useRef(-1)

    const finalizeTrial = useCallback((trial: DondersTrial) => {
        if (finalizedTrialRef.current === trial.trialIndex) return
        finalizedTrialRef.current = trial.trialIndex

        setTrials((previous) => [...previous, trial])
        reportTaskProgress(trial.trialIndex + 1, trialPlan.length)

        if (currentTrialIdx >= trialPlan.length - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
            return
        }

        if (trial.isPractice) {
            // the FEEDBACK timer moves on to the next trial
            setFeedback(trial.timeout ? "timeout" : trial.correct ? "correct" : "wrong")
            setPhase("FEEDBACK")
            return
        }

        setPhase("ITI")
        setCurrentTrialIdx((previous) => previous + 1)
    }, [currentTrialIdx, onComplete, trialPlan.length, trials])

    const handleInput = useCallback((keyValue: string) => {
        if (!current || isPaused()) return

        const key = keyValue

        if (phase === "FIXATION") {
            if (["f", "j", "space", "enter"].includes(key)) {
                setForeperiodMs(randomForeperiodMs())
            }
            return
        }

        if (phase !== "STIMULUS") return

        let response: DondersResponse = null

        if (current.condition === "choice") {
            if (key === "f") response = "left"
            if (key === "j") response = "right"
        } else if (["j", "space", "enter"].includes(key)) {
            response = "go"
        }

        if (!response) return

        const rt = performance.now() - stimTime
        const correct = (
            (current.condition === "simple" && response === "go") ||
            (current.condition === "go_nogo" && current.stimulus === "go" && response === "go") ||
            (current.condition === "choice" && response === current.stimulus)
        )

        finalizeTrial({
            trialIndex: currentTrialIdx,
            isPractice: current.isPractice,
            condition: current.condition,
            stimulus: current.stimulus,
            response,
            correct,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 120,
            timestampIso: new Date().toISOString()
        })
    }, [current, currentTrialIdx, finalizeTrial, phase, isPaused, stimTime])

    useEffect(() => {
        const keydown = (event: KeyboardEvent) => handleInput(keyToken(event) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    useEffect(() => {
        if (phase !== "STIMULUS" || !current || paused) return

        const timer = setTimeout(() => {
            if (isPaused()) return
            const correctNoGo = current.condition === "go_nogo" && current.stimulus === "nogo"
            finalizeTrial({
                trialIndex: currentTrialIdx,
                isPractice: current.isPractice,
                condition: current.condition,
                stimulus: current.stimulus,
                response: null,
                correct: correctNoGo,
                rtMs: config.timeoutMs,
                timeout: !correctNoGo,
                suspectRT: false,
                timestampIso: new Date().toISOString()
            })
        }, config.timeoutMs)

        return () => clearTimeout(timer)
    }, [config.timeoutMs, current, currentTrialIdx, finalizeTrial, phase, paused, isPaused])

    // Practice feedback, then the next practice trial of the block, or the
    // "Start the real task" screen after the block's last one
    useEffect(() => {
        if (phase !== "FEEDBACK" || paused) return

        const timer = setTimeout(() => {
            const next = trialPlan[currentTrialIdx + 1]
            // never empty: the block's scored trials follow its practice
            // round, and the last trial of a run ends it before any feedback
            if (!next) return
            setCurrentTrialIdx(currentTrialIdx + 1)
            setPhase(next.isPractice ? "ITI" : "PRACTICE_TRANSITION")
        }, getPracticeFeedbackMs(feedback))
        return () => clearTimeout(timer)
    }, [phase, paused, currentTrialIdx, feedback, trialPlan])

    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const timer = setTimeout(() => setPhase("BLOCK_CUE"), 1000)
            return () => clearTimeout(timer)
        }

        if (phase === "BLOCK_CUE") {
            const timer = setTimeout(() => {
                setForeperiodMs(randomForeperiodMs())
                setPhase("FIXATION")
            }, 1200)
            return () => clearTimeout(timer)
        }

        if (phase === "FIXATION") {
            const timer = setTimeout(() => {
                setStimTime(performance.now())
                setPhase("STIMULUS")
            }, foreperiodMs)
            return () => clearTimeout(timer)
        }

        if (phase === "ITI") {
            const nextCondition = trialPlan[currentTrialIdx]?.condition
            const timer = setTimeout(() => {
                setForeperiodMs(randomForeperiodMs())
                setPhase(nextCondition && nextCondition !== previousCondition ? "BLOCK_CUE" : "FIXATION")
            }, 300)
            return () => clearTimeout(timer)
        }
    }, [currentTrialIdx, foreperiodMs, phase, paused, previousCondition, trialPlan])

    if (!current) return null
    // Space and Enter answer in this task: the button arms after 600 ms, so a
    // late practice press cannot start the scored block unread. The first
    // scored trial gets a fresh foreperiod, as every trial after an ITI does.
    if (phase === "PRACTICE_TRANSITION") {
        return (
            <PracticeTransition
                armDelayMs={600}
                onContinue={() => {
                    setForeperiodMs(randomForeperiodMs())
                    setPhase("FIXATION")
                }}
            />
        )
    }

    // Practice only: the badge (a frame label, draws nothing here) and the
    // feedback announcer, which stays mounted through every trial phase. A
    // run without practice renders exactly what it did before v0.25.0.
    const reminder = PRACTICE_REMINDERS[current.condition]
    const practiceMarks = (
        <>
            {current.isPractice && <PracticeBadge />}
            {practicePerBlock > 0 && <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={reminder} />}
        </>
    )

    if (phase === "GET_READY") return <><div className="text-2xl font-bold">Get Ready...</div>{practiceMarks}</>

    if (phase === "BLOCK_CUE") {
        return (
            <>
                <div className="space-y-4 text-center">
                    <div className="text-sm font-bold uppercase tracking-[0.25em] text-muted-foreground">Next Block</div>
                    <div className="text-4xl font-black">{CONDITION_LABELS[currentCondition]}</div>
                </div>
                {practiceMarks}
            </>
        )
    }

    if (phase === "FIXATION") return <><div className="text-6xl font-black">+</div>{practiceMarks}</>
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={reminder} />{practiceMarks}</>

    if (phase === "STIMULUS") {
        if (current.condition === "simple") {
            return <><div className="h-28 w-28 rounded-full bg-primary shadow-[0_0_40px_rgba(59,130,246,0.35)]" />{practiceMarks}</>
        }

        if (current.condition === "go_nogo") {
            const goSignal = current.stimulus === "go"
            // CVD-safe go/no-go mapping: blue-600 (go) vs orange-500 (no-go) stays
            // discriminable under red-green color-vision deficiency, with the
            // solid-vs-hollow fill preserved as a redundant luminance cue
            return (
                <>
                    <div className={`h-28 w-28 rounded-full border-4 ${goSignal ? "border-blue-600 bg-blue-600/80" : "border-orange-500 bg-orange-500/30"}`} />
                    {practiceMarks}
                </>
            )
        }

        return <><div className="text-[7rem] font-black">{current.stimulus === "left" ? "<" : ">"}</div>{practiceMarks}</>
    }

    // ITI: an empty stage; the end draws nothing
    if (phase === "COMPLETE") return null
    return <>{null}{practiceMarks}</>
}

const SummaryComp = ({ summary }: { summary: DondersSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile label="Simple RT" value={formatMetric(summary.simpleRt)} unit="ms" emphasis />
            <SummaryTile
                label="Go / No-Go"
                value={formatMetric(summary.goNoGoRt)}
                unit="ms"
                sub={<>Cost: {formatMetric(summary.goNoGoCost, "ms")}</>}
            />
            <SummaryTile
                label="Choice RT"
                value={formatMetric(summary.choiceRt)}
                unit="ms"
                sub={<>Cost: {formatMetric(summary.choiceCost, "ms")}</>}
            />
            {/* two accuracies, no headline number: small lines in the value slot */}
            <SummaryTile
                label="Accuracy"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">No-Go: {summary.noGoAccuracy}%</span>
                        <span className="block">Choice: {summary.choiceAccuracy}%</span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}

export const dondersResponseTypesTask: TaskNode<DondersConfig, DondersTrial, DondersSummary> = {
    taskName: "donders_response_types",
    taskVersion: "1.0",
    displayName: "Donders Response Types",
    defaultConfig: {
        simpleTrials: 10,
        goNoGoTrials: 16,
        choiceTrials: 16,
        timeoutMs: 1400,
        practiceTrials: 2
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeDondersSummary,
    validateConfig: (config: any) => ({
        simpleTrials: Number(config?.simpleTrials) || 10,
        goNoGoTrials: Number(config?.goNoGoTrials) || 16,
        choiceTrials: Number(config?.choiceTrials) || 16,
        timeoutMs: Number(config?.timeoutMs) || 1400,
        practiceTrials: clampPracticeTrials(config?.practiceTrials, 2)
    })
}
