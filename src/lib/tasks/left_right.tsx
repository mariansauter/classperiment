"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"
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
import { buildLeftRightTrialPlan, computeLeftRightSummary, type LeftRightSummary, type LeftRightTrial } from "./leftRightLogic"
import { useCoverPause } from "./useCoverPause"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"
import { leftRightWordFit, leftRightWords } from "./codeCopyWords"
import { materialLangTagFor } from "./material/resolve"

export type { LeftRightSummary, LeftRightTrial } from "./leftRightLogic"

export interface LeftRightConfig {
    trialsCount: number
    timeoutMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

// The interface copy (v0.23): English, translated by the runtime copy like
// every other task (German: runtimeCopy/de/left_right.ts; a further language
// supplies its own block). Until v0.22 the runner picked a German or English
// copy table by material language, so every other language stayed wholly
// English. The introduction names the stimulus words, so it comes in pieces
// around them: "You will see the word " LEFT " or " RIGHT "."
const LEFT_RIGHT_COPY = {
    title: "Left-Right Task",
    intro: ["You will see the word ", " or ", "."],
    body: "Respond to the meaning of the word, not where it appears on the screen.",
    responseKeys: "Response Keys",
    touchButtons: "Touch Buttons",
    touchHint: "Tap the matching button beside the task area.",
    totalTrials: "Total trials: ",
    getReady: "Get Ready...",
    // shown and announced after a wrong practice answer (v0.25.0)
    practiceReminder: "Answer what the word says, not where it appears.",
    spatialEffect: "Spatial Effect",
    correspondingRt: "Corresponding RT",
    nonCorrespondingRt: "Non-Corresponding RT",
    accuracy: "Acc: ",
    qualityFlags: "Quality Flags",
    suspect: "Suspect: ",
    timeouts: "Timeouts: ",
    high: "High",
    ok: "OK"
} as const

const InstructionsComp = ({ config }: { config: LeftRightConfig }) => {
    const words = leftRightWords(useMaterialLocale("left_right"))
    const copy = LEFT_RIGHT_COPY
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">{copy.title}</h3>
            <p>{copy.intro[0]}{words.left}{copy.intro[1]}{words.right}{copy.intro[2]}</p>
            <p>{copy.body}</p>
            <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
                <div className="space-y-2 text-center">
                    <div className="border-b border-primary/20 pb-1 font-bold">{isTouchDevice ? copy.touchButtons : copy.responseKeys}</div>
                    <div className="mt-2 flex flex-col gap-2 font-mono text-sm">
                        <div className="flex w-28 justify-between">{!isTouchDevice && <span>[F]</span>}<span>{words.left}</span></div>
                        <div className="flex w-28 justify-between">{!isTouchDevice && <span>[J]</span>}<span>{words.right}</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">{copy.touchHint}</div>}
                </div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm italic text-muted-foreground"><span>{copy.totalTrials}</span>{config.trialsCount}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again. FEEDBACK holds
// (its trial is recorded and the index moves on only when it ends; it is
// shown again in full), as do the practice-complete screen and the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: LeftRightConfig; onComplete: (trials: LeftRightTrial[]) => void }) => {
    const materialLocale = useMaterialLocale("left_right")
    const words = leftRightWords(materialLocale)
    // a language with longer words: the word scales with the stage (.stimulus-word-fit in globals.css)
    const fit = leftRightWordFit(words)
    const copy = LEFT_RIGHT_COPY
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<LeftRightTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [stimTime, setStimTime] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    // practice first, then the scored deck (leftRightLogic.ts)
    const stimuli = useMemo(() => buildLeftRightTrialPlan(config.trialsCount, practiceCount), [config.trialsCount, practiceCount])

    const finalizeTrial = useCallback((trial: LeftRightTrial) => {
        if (answeredTrialRef.current === trial.trialIndex) return
        answeredTrialRef.current = trial.trialIndex

        setTrials((previous) => [...previous, trial])
        reportTaskProgress(trial.trialIndex + 1, stimuli.length)

        if (currentTrialIdx >= stimuli.length - 1) {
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
    }, [currentTrialIdx, onComplete, stimuli.length, trials])

    const handleInput = useCallback((keyValue: string) => {
        if (phase !== "STIMULUS" || isPaused()) return

        const responseMap: Record<string, "left" | "right"> = { f: "left", j: "right" }
        const response = responseMap[keyValue]
        if (!response) return

        const stimulus = stimuli[currentTrialIdx]
        const rt = performance.now() - stimTime

        finalizeTrial({
            trialIndex: currentTrialIdx,
            isPractice: stimulus.isPractice,
            word: stimulus.word,
            position: stimulus.position,
            response,
            correct: response === stimulus.word,
            corresponding: stimulus.word === stimulus.position,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
            timestampIso: new Date().toISOString()
        })
    }, [currentTrialIdx, finalizeTrial, phase, isPaused, stimTime, stimuli])

    useEffect(() => {
        const keydown = (event: KeyboardEvent) => handleInput(keyToken(event) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    useEffect(() => {
        if (phase !== "STIMULUS" || paused) return

        const timer = setTimeout(() => {
            if (isPaused()) return
            const stimulus = stimuli[currentTrialIdx]
            finalizeTrial({
                trialIndex: currentTrialIdx,
                isPractice: stimulus.isPractice,
                word: stimulus.word,
                position: stimulus.position,
                response: null,
                correct: false,
                corresponding: stimulus.word === stimulus.position,
                rtMs: config.timeoutMs,
                timeout: true,
                suspectRT: false,
                timestampIso: new Date().toISOString()
            })
        }, config.timeoutMs)

        return () => clearTimeout(timer)
    }, [config.timeoutMs, currentTrialIdx, finalizeTrial, phase, paused, isPaused, stimuli])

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

    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const timer = setTimeout(() => setPhase("FIXATION"), 1000)
            return () => clearTimeout(timer)
        }

        if (phase === "FIXATION") {
            const timer = setTimeout(() => {
                setStimTime(performance.now())
                setPhase("STIMULUS")
            }, 350)
            return () => clearTimeout(timer)
        }

        if (phase === "ITI") {
            const timer = setTimeout(() => setPhase("FIXATION"), 300)
            return () => clearTimeout(timer)
        }
    }, [phase, paused])

    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />
    if (phase === "COMPLETE") return null

    const stimulus = stimuli[currentTrialIdx]
    // Practice only: the badge (a frame label, draws nothing here) and the
    // feedback announcer, which stays mounted through every trial phase. A
    // run without practice renders exactly what it did before v0.25.0.
    const practiceMarks = (
        <>
            {stimulus?.isPractice && <PracticeBadge />}
            {practiceCount > 0 && <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={copy.practiceReminder} />}
        </>
    )

    if (phase === "GET_READY") return <><div className="text-2xl font-bold">{copy.getReady}</div>{practiceMarks}</>
    if (phase === "FIXATION") return <><div className="text-6xl font-black">+</div>{practiceMarks}</>
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={copy.practiceReminder} />{practiceMarks}</>

    if (phase === "STIMULUS") {
        if (!stimulus) return <>{null}{practiceMarks}</> // defensive: never crash the runner on an out-of-bounds index
        return (
            <>
                <div className={`relative h-48 w-full max-w-3xl ${fit ? "[container-type:inline-size]" : ""}`}>
                    <div lang={materialLangTagFor("left_right", materialLocale)} className={`absolute top-1/2 -translate-y-1/2 text-[clamp(2.5rem,10vmin,3.75rem)] font-black uppercase leading-none tracking-[0.2em] ${stimulus.position === "left" ? "left-[4%]" : "right-[4%]"} ${fit ? "stimulus-word-fit" : ""}`} style={(fit ?? undefined) as CSSProperties | undefined}>
                        {words[stimulus.word]}
                    </div>
                </div>
                {practiceMarks}
            </>
        )
    }

    // ITI: an empty stage
    return <>{null}{practiceMarks}</>
}

const SummaryComp = ({ summary }: { summary: LeftRightSummary }) => {
    const copy = LEFT_RIGHT_COPY

    return (
        <SummaryGrid>
            <SummaryTile label={copy.spatialEffect} value={formatMetric(summary.spatialEffect)} unit="ms" emphasis />
            <SummaryTile
                label={copy.correspondingRt}
                value={formatMetric(summary.correspondingRt)}
                unit="ms"
                sub={<><span>{copy.accuracy}</span>{summary.correspondingAcc}%</>}
            />
            <SummaryTile
                label={copy.nonCorrespondingRt}
                value={formatMetric(summary.nonCorrespondingRt)}
                unit="ms"
                sub={<><span>{copy.accuracy}</span>{summary.nonCorrespondingAcc}%</>}
            />
            {/* two flags, no headline number: small lines in the value slot */}
            <SummaryTile
                label={copy.qualityFlags}
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block"><span>{copy.suspect}</span>{summary.suspectWarning ? copy.high : copy.ok}</span>
                        <span className="block"><span>{copy.timeouts}</span>{summary.timeoutWarning ? copy.high : copy.ok}</span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}

export const leftRightTask: TaskNode<LeftRightConfig, LeftRightTrial, LeftRightSummary> = {
    taskName: "left_right",
    taskVersion: "1.0",
    displayName: "Left-Right Task",
    defaultConfig: {
        trialsCount: 40,
        timeoutMs: 1500,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeLeftRightSummary,
    validateConfig: (config: any) => ({
        trialsCount: Number(config?.trialsCount) || 40,
        timeoutMs: Number(config?.timeoutMs) || 1500,
        practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
    })
}
