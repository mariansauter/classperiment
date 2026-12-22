"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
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
    PracticeNotice,
    PracticeTransition,
    type PracticeFeedbackOutcome
} from "./practice"
import {
    buildSymbolDigitTrialPlan,
    computeSymbolDigitSubstitutionSummary,
    SYMBOL_MAP,
    type SymbolDigitSubstitutionSummary,
    type SymbolDigitSubstitutionTrial
} from "./symbolDigitSubstitutionLogic"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export type { SymbolDigitSubstitutionSummary, SymbolDigitSubstitutionTrial } from "./symbolDigitSubstitutionLogic"

export interface SymbolDigitSubstitutionConfig {
    trialsCount: number
    timeoutMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "Find the symbol in the code table and give the digit under it."

const InstructionsComp = ({ config }: { config: SymbolDigitSubstitutionConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Symbol Digit Substitution</h3>
            <p>Use the visible code table to decide which digit matches the current symbol.</p>
            <p>The code table stays the same for the entire task. The mapping never changes.</p>
            <p>{isTouchDevice ? "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol." : "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad."}</p>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm italic text-muted-foreground">Total trials: {config.trialsCount}</p>
        </div>
    )
}

const RunnerComp = ({ config, onComplete }: { config: SymbolDigitSubstitutionConfig; onComplete: (trials: SymbolDigitSubstitutionTrial[]) => void }) => {
    const [phase, setPhase] = useState<"GET_READY" | "FIXATION" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE">("GET_READY")
    const [trials, setTrials] = useState<SymbolDigitSubstitutionTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [stimTime, setStimTime] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    // Practice first, then the scored deck (symbolDigitSubstitutionLogic.ts)
    const trialPlan = useMemo(() => buildSymbolDigitTrialPlan(config.trialsCount, practiceCount), [config.trialsCount, practiceCount])

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns/pointer events (or an input racing the timeout) within
    // one event-loop task all see the stale phase === "STIMULUS". The ref is set
    // synchronously before any state update, making finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    const finalizeTrial = useCallback((trial: SymbolDigitSubstitutionTrial) => {
        if (answeredTrialRef.current === trial.trialIndex) return
        answeredTrialRef.current = trial.trialIndex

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
        if (phase !== "STIMULUS") return

        const response = Number(keyValue)
        if (![1, 2, 3, 4].includes(response)) return

        const current = trialPlan[currentTrialIdx]
        const rt = performance.now() - stimTime

        finalizeTrial({
            trialIndex: currentTrialIdx,
            // only practice trials carry the flag: a main trial is stored as before
            ...(current.isPractice ? { isPractice: true } : {}),
            symbol: current.symbol,
            correctDigit: current.digit,
            response,
            correct: response === current.digit,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 120,
            timestampIso: new Date().toISOString()
        })
    }, [currentTrialIdx, finalizeTrial, phase, stimTime, trialPlan])

    useEffect(() => {
        const keydown = (event: KeyboardEvent) => handleInput(keyToken(event) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    useEffect(() => {
        if (phase !== "STIMULUS") return

        const current = trialPlan[currentTrialIdx]
        const timer = setTimeout(() => {
            finalizeTrial({
                trialIndex: currentTrialIdx,
                ...(current.isPractice ? { isPractice: true } : {}),
                symbol: current.symbol,
                correctDigit: current.digit,
                response: null,
                correct: false,
                rtMs: config.timeoutMs,
                timeout: true,
                suspectRT: false,
                timestampIso: new Date().toISOString()
            })
        }, config.timeoutMs)

        return () => clearTimeout(timer)
    }, [config.timeoutMs, currentTrialIdx, finalizeTrial, phase, trialPlan])

    // Practice feedback, then the next practice trial, or the
    // "Start the real task" screen after the last one
    useEffect(() => {
        if (phase !== "FEEDBACK") return

        const timer = setTimeout(() => {
            const next = trialPlan[currentTrialIdx + 1]
            // never empty: the scored deck follows the practice block, and
            // the last trial of a run ends it before any feedback
            if (!next) return
            setCurrentTrialIdx(currentTrialIdx + 1)
            setPhase(next.isPractice ? "ITI" : "PRACTICE_TRANSITION")
        }, getPracticeFeedbackMs(feedback))
        return () => clearTimeout(timer)
    }, [phase, currentTrialIdx, feedback, trialPlan])

    useEffect(() => {
        if (phase === "GET_READY") {
            const timer = setTimeout(() => setPhase("FIXATION"), 1000)
            return () => clearTimeout(timer)
        }

        if (phase === "FIXATION") {
            const timer = setTimeout(() => {
                setStimTime(performance.now())
                setPhase("STIMULUS")
            }, 250)
            return () => clearTimeout(timer)
        }

        if (phase === "ITI") {
            const timer = setTimeout(() => setPhase("FIXATION"), 200)
            return () => clearTimeout(timer)
        }
    }, [phase])

    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />
    if (phase === "COMPLETE") return null

    const current = trialPlan[currentTrialIdx]
    // Practice only: the badge (a frame label, draws nothing here) and the
    // feedback announcer, which stays mounted through every trial phase. A
    // run without practice renders exactly what it did before v0.25.0.
    const practiceMarks = (
        <>
            {current?.isPractice && <PracticeBadge />}
            {practiceCount > 0 && <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={PRACTICE_REMINDER} />}
        </>
    )

    if (phase === "GET_READY") return <><div className="text-2xl font-bold">Get Ready...</div>{practiceMarks}</>
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />{practiceMarks}</>

    if (!current) return null

    return (
        <>
        <div className="w-full max-w-3xl space-y-3 sm:space-y-[min(1.5rem,3.5vh)]">
            <div className="grid grid-cols-4 gap-2 rounded-2xl border bg-muted/20 p-2 text-center sm:gap-3 sm:p-[min(1rem,2.2vh)]">
                {SYMBOL_MAP.map((entry) => (
                    <div key={entry.symbol} className="rounded-xl border bg-background px-2 py-1.5 sm:px-4 sm:py-[min(0.75rem,1.7vh)]">
                        <div className="text-xl font-black sm:text-[min(1.5rem,3.5vh)] sm:leading-[min(2rem,4.5vh)]">{entry.symbol}</div>
                        <div className="mt-0.5 font-mono text-sm text-muted-foreground sm:mt-[min(0.25rem,0.6vh)]">{entry.digit}</div>
                    </div>
                ))}
            </div>

            <div className="rounded-3xl border bg-background px-4 py-3 text-center shadow-inner sm:px-16 sm:py-[min(2.5rem,5.5vh)]">
                <div className="text-sm font-bold uppercase tracking-[0.25em] text-muted-foreground [@media(max-height:480px)]:hidden">Current Symbol</div>
                <div className="mt-2 text-[clamp(3rem,16vmin,6rem)] font-black sm:mt-[min(1rem,2.2vh)] [@media(max-height:480px)]:leading-none">
                    {phase === "STIMULUS" ? (
                        <span>{current.symbol}</span>
                    ) : phase === "FIXATION" ? (
                        <span>+</span>
                    ) : (
                        <span aria-hidden="true">&nbsp;</span>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {SYMBOL_MAP.map((entry) => (
                    <Button
                        key={entry.digit}
                        type="button"
                        variant="outline"
                        className="h-12 text-lg font-black sm:h-[max(2.75rem,min(3.5rem,7.3vh))]"
                        onPointerDown={(event) => {
                            event.preventDefault()
                            handleInput(String(entry.digit))
                        }}
                    >
                        {entry.digit}
                    </Button>
                ))}
            </div>
        </div>
        {practiceMarks}
        </>
    )
}

const SummaryComp = ({ summary }: { summary: SymbolDigitSubstitutionSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile label="Correct" value={formatMetric(summary.correctCount)} emphasis />
            <SummaryTile label="Accuracy" value={formatMetric(summary.accuracy)} unit="%" />
            <SummaryTile label="Median RT" value={formatMetric(summary.medianRt)} unit="ms" />
            <SummaryTile label="Late - Early RT" value={formatMetric(summary.fatigueCost)} unit="ms" />
        </SummaryGrid>
    )
}

export const symbolDigitSubstitutionTask: TaskNode<SymbolDigitSubstitutionConfig, SymbolDigitSubstitutionTrial, SymbolDigitSubstitutionSummary> = {
    taskName: "symbol_digit_substitution",
    taskVersion: "1.0",
    displayName: "Symbol Digit Substitution",
    defaultConfig: {
        trialsCount: 28,
        timeoutMs: 2500,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeSymbolDigitSubstitutionSummary,
    validateConfig: (config: any) => ({
        trialsCount: Number(config?.trialsCount) || 28,
        timeoutMs: Number(config?.timeoutMs) || 2500,
        practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
    })
}
