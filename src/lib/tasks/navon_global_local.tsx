"use client"
import React, { useState, useEffect, useCallback, useRef } from "react"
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
    PracticeNotice,
    PracticeTransition,
    type PracticeFeedbackOutcome
} from "./practice"
import { buildNavonTrialPlan, computeNavonSummary, type NavonStimulus, type NavonSummary, type NavonTrial } from "./navonLogic"
import { useCoverPause } from "./useCoverPause"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export type { NavonSummary, NavonTrial } from "./navonLogic"

export interface NavonConfig {
    trialsCount: number
    timeoutMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "LARGE: answer the big letter. SMALL: answer the small letters."

// Generates the hierarchical letter string rendering
const NavonLetter = ({ globalLetter, localLetter }: { globalLetter: "H" | "S", localLetter: "H" | "S" }) => {
    // We use preformatted text blocks to draw the large letters
    const patternH = [
        "L   L",
        "L   L",
        "LLLLL",
        "L   L",
        "L   L"
    ]

    const patternS = [
        "LLLLL",
        "L    ",
        "LLLLL",
        "    L",
        "LLLLL"
    ]

    const pattern = globalLetter === "H" ? patternH : patternS

    return (
        <div className="font-mono text-xl md:text-2xl font-black leading-none tracking-widest text-center whitespace-pre select-none">
            {pattern.map((line, i) => (
                <div key={i}>{line.replace(/L/g, localLetter)}</div>
            ))}
        </div>
    )
}

const InstructionsComp = ({ config }: { config: NavonConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Global vs Local Processing (Navon Task)</h3>
            <p>You will see a large letter that is made up of smaller letters.</p>
            <p>Before each trial, an instruction will tell you to focus on either the <strong>LARGE</strong> letter or the <strong>SMALL</strong> letters.</p>
            <p>Identify whether the letter you are focusing on is an <strong>H</strong> or an <strong>S</strong>.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex flex-col items-center gap-4 mt-4 shadow-inner">
                <div className="font-bold border-b border-primary/20 pb-1 w-full text-center">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                <div className="flex justify-around w-full max-w-xs font-mono text-sm mt-2">
                    <div className="flex flex-col items-center gap-1">
                        {!isTouchDevice && <span className="text-xl font-black bg-background px-3 py-2 rounded border shadow-sm">F</span>}
                        <span className="font-bold">Letter H</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        {!isTouchDevice && <span className="text-xl font-black bg-background px-3 py-2 rounded border shadow-sm">J</span>}
                        <span className="font-bold">Letter S</span>
                    </div>
                </div>
                {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {config.trialsCount}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "INSTRUCTION" | "FIXATION" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again with its level cue
// (INSTRUCTION). FEEDBACK holds (its trial is recorded and the index moves on
// only when it ends; it is shown again in full), as do the practice-complete
// screen and the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "INSTRUCTION", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: NavonConfig, onComplete: (trials: NavonTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<NavonTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    // Practice first (both levels), then the scored deck (navonLogic.ts)
    const [stimuli, setStimuli] = useState<NavonStimulus[]>([])

    useEffect(() => {
        setStimuli(buildNavonTrialPlan(config.trialsCount, practiceCount))
    }, [config.trialsCount, practiceCount])

    const totalTrials = stimuli.length
    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    // after a recorded trial: the end, the practice feedback, or the pause
    // before the next trial
    const finishTrial = useCallback((trial: NavonTrial) => {
        setTrials(prev => [...prev, trial])
        reportTaskProgress(currentTrialIdx + 1, totalTrials)

        if (currentTrialIdx >= totalTrials - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
        } else if (trial.isPractice) {
            // the FEEDBACK timer moves on to the next trial
            setFeedback(trial.timeout ? "timeout" : trial.correct ? "correct" : "wrong")
            setPhase("FEEDBACK")
        } else {
            setPhase("ITI")
            setCurrentTrialIdx(prev => prev + 1)
        }
    }, [currentTrialIdx, totalTrials, trials, onComplete])

    const handleInput = useCallback((keyVal: string) => {
        if (phase !== "STIMULUS" || isPaused()) return

        const keyMap: Record<string, "H" | "S"> = { f: 'H', j: 'S' }
        const response = keyMap[keyVal]
        if (!response) return

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        const rt = performance.now() - stimTime
        const stim = stimuli[currentTrialIdx]

        const targetLetter = stim.targetLevel === "global" ? stim.globalLetter : stim.localLetter
        const correct = response === targetLetter
        const congruency = stim.globalLetter === stim.localLetter ? "congruent" : "incongruent"

        finishTrial({
            trialIndex: currentTrialIdx,
            isPractice: stim.isPractice,
            targetLevel: stim.targetLevel,
            congruency,
            globalLetter: stim.globalLetter,
            localLetter: stim.localLetter,
            response,
            correct,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
            timestampIso: new Date().toISOString()
        })
    }, [phase, isPaused, stimTime, stimuli, currentTrialIdx, finishTrial])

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
                const congruency = stim.globalLetter === stim.localLetter ? "congruent" : "incongruent"

                finishTrial({
                    trialIndex: currentTrialIdx,
                    isPractice: stim.isPractice,
                    targetLevel: stim.targetLevel,
                    congruency,
                    globalLetter: stim.globalLetter,
                    localLetter: stim.localLetter,
                    response: null,
                    correct: false,
                    rtMs: config.timeoutMs,
                    timeout: true,
                    suspectRT: false,
                    timestampIso: new Date().toISOString()
                })
            }, config.timeoutMs)
            return () => clearTimeout(timer)
        }
    }, [phase, paused, isPaused, currentTrialIdx, stimuli, config.timeoutMs, finishTrial])

    // Practice feedback, then the next practice trial, or the
    // "Start the real task" screen after the last one
    useEffect(() => {
        if (phase !== "FEEDBACK" || paused) return

        const timer = setTimeout(() => {
            const next = stimuli[currentTrialIdx + 1]
            // never empty: the scored deck follows the practice block, and
            // the last trial of a run ends it before any feedback
            if (!next) return
            setCurrentTrialIdx(currentTrialIdx + 1)
            setPhase(next.isPractice ? "ITI" : "PRACTICE_TRANSITION")
        }, getPracticeFeedbackMs(feedback))
        return () => clearTimeout(timer)
    }, [phase, paused, currentTrialIdx, feedback, stimuli])

    // Phase transitions
    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const t = setTimeout(() => setPhase("INSTRUCTION"), 1000)
            return () => clearTimeout(t)
        }
        if (phase === "INSTRUCTION") {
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
            const t = setTimeout(() => setPhase("INSTRUCTION"), 300)
            return () => clearTimeout(t)
        }
    }, [phase, paused])

    // the scored block starts with its first level cue, as every trial does
    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("INSTRUCTION")} />

    const currentStim = stimuli[currentTrialIdx]
    // Practice only: the badge (a frame label, draws nothing here) and the
    // feedback announcer, which stays mounted through every trial phase. A
    // run without practice renders exactly what it did before v0.25.0.
    const practiceMarks = (
        <>
            {currentStim?.isPractice && <PracticeBadge />}
            {practiceCount > 0 && <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={PRACTICE_REMINDER} />}
        </>
    )

    if (phase === "GET_READY") return <><div className="text-2xl font-bold">Get Ready...</div>{practiceMarks}</>

    if (phase === "INSTRUCTION" && currentStim) {
        return (
            <>
                <div className="text-4xl font-black uppercase tracking-widest text-primary">
                    {currentStim.targetLevel === "global" ? "LARGE" : "SMALL"}
                </div>
                {practiceMarks}
            </>
        )
    }

    if (phase === "FIXATION") return <><div className="text-6xl font-black">+</div>{practiceMarks}</>

    if (phase === "STIMULUS" && currentStim) {
        return <><NavonLetter globalLetter={currentStim.globalLetter} localLetter={currentStim.localLetter} />{practiceMarks}</>
    }

    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />{practiceMarks}</>

    if (phase === "COMPLETE") return null

    // ITI: an empty stage
    return <>{null}{practiceMarks}</>
}

const SummaryComp = ({ summary }: { summary: NavonSummary }) => {
    // two grids: the effects always side by side, the four condition RTs as their own row(s) below
    return (
        <div className="space-y-3">
            <SummaryGrid>
                <SummaryTile
                    label="Global Precedence"
                    value={formatMetric(summary.globalPrecedenceEffect, "", { signed: true })}
                    unit="ms"
                    sub="Local RT - Global RT"
                    title="Time difference identifying Local vs Global targets"
                    emphasis
                />
                <SummaryTile
                    label="Interference Effect"
                    value={formatMetric(summary.interferenceEffect, "", { signed: true })}
                    unit="ms"
                    sub="Incongruent RT - Congruent RT"
                    title="Interference from the distractor level"
                    emphasis
                />
            </SummaryGrid>
            <SummaryGrid>
                <SummaryTile label="Global RT" value={formatMetric(summary.medRtGlobal)} unit="ms" />
                <SummaryTile label="Local RT" value={formatMetric(summary.medRtLocal)} unit="ms" />
                <SummaryTile label="Congruent RT" value={formatMetric(summary.medRtCongruent)} unit="ms" />
                <SummaryTile label="Incong. RT" value={formatMetric(summary.medRtIncongruent)} unit="ms" />
            </SummaryGrid>
        </div>
    )
}

export const navonTask: TaskNode<NavonConfig, NavonTrial, NavonSummary> = {
    taskName: "navon_global_local",
    taskVersion: "1.0",
    displayName: "Global vs Local (Navon)",
    defaultConfig: {
        trialsCount: 48,
        timeoutMs: 2000,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeNavonSummary,
    validateConfig: (cfg: any) => ({
        trialsCount: Number(cfg?.trialsCount) || 48,
        timeoutMs: Number(cfg?.timeoutMs) || 2000,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 4)
    })
}
