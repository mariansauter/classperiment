"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { useLocale } from "next-intl"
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
    buildHeartsAndFlowersTrialPlan,
    computeHeartsAndFlowersSummary,
    type HeartsAndFlowersSummary,
    type HeartsAndFlowersTrial,
    type HeartsSide
} from "./heartsAndFlowersLogic"
import { useCoverPause } from "./useCoverPause"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"
import { heartsWordFit, heartsWords } from "./codeCopyWords"
import { materialLangTagFor } from "./material/resolve"

export type { HeartsAndFlowersSummary, HeartsAndFlowersTrial } from "./heartsAndFlowersLogic"

export interface HeartsAndFlowersConfig {
    congruentTrials: number
    incongruentTrials: number
    mixedTrials: number
    timeoutMs: number
    // practice trials before EACH of the three blocks (v0.25.0); missing in
    // sessions created before it: those run without practice
    practiceTrials?: number
}

// The interface copy (v0.23): English, translated by the runtime copy like
// every other task (German: runtimeCopy/de/hearts_and_flowers.ts; a further
// language supplies its own block). Until v0.22 the runner picked a German or
// English copy table by material language, so every other language stayed
// wholly English. The two rules name the stimulus words, so they come as the
// word and the rest: "HEART" ": press the same side."
const HEARTS_COPY = {
    blocks: {
        congruent: "Heart Block",
        incongruent: "Flower Block",
        mixed: "Mixed Block"
    },
    title: "Hearts and Flowers",
    intro: "Respond to the side where the stimulus appears.",
    sameSide: ": press the same side.",
    oppositeSide: ": press the opposite side.",
    sameSideTouch: ": tap the button on the same side.",
    oppositeSideTouch: ": tap the button on the opposite side.",
    responseKeys: "Response Keys",
    touchButtons: "Touch Buttons",
    touchHint: "Tap the matching button beside the task area.",
    left: "Left",
    right: "Right",
    // v0.25.0: in place of the shared practice notice (a practice round
    // before every block, not only at the start)
    practiceNotice: "Each block starts with a short practice round that is not scored.",
    totalTrials: "Total trials: ",
    getReady: "Get Ready...",
    nextBlock: "Next Block",
    // shown and announced after a wrong practice answer (v0.25.0)
    practiceReminder: "Heart: same side. Flower: opposite side.",
    mixedCost: "Mixed Cost",
    heartBlock: "Heart Block",
    flowerBlock: "Flower Block",
    mixedBlock: "Mixed Block",
    accuracy: "Acc: "
} as const

const InstructionsComp = ({ config }: { config: HeartsAndFlowersConfig }) => {
    const words = heartsWords(useLocale())
    const copy = HEARTS_COPY
    const totalTrials = config.congruentTrials + config.incongruentTrials + config.mixedTrials
    const isTouchDevice = useTouchDevice()
    const hasPractice = Boolean(config.practiceTrials && config.practiceTrials > 0)

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">{copy.title}</h3>
            <p>{copy.intro}</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li>{words.ruleHeart}{isTouchDevice ? copy.sameSideTouch : copy.sameSide}</li>
                <li>{words.ruleFlower}{isTouchDevice ? copy.oppositeSideTouch : copy.oppositeSide}</li>
            </ul>
            <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
                <div className="space-y-2 text-center">
                    <div className="border-b border-primary/20 pb-1 font-bold">{isTouchDevice ? copy.touchButtons : copy.responseKeys}</div>
                    <div className="mt-2 flex flex-col gap-2 font-mono text-sm">
                        <div className="flex w-24 justify-between">{!isTouchDevice && <span>[F]</span>}<span>{copy.left}</span></div>
                        <div className="flex w-24 justify-between">{!isTouchDevice && <span>[J]</span>}<span>{copy.right}</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">{copy.touchHint}</div>}
                </div>
            </div>
            {hasPractice && <p>{copy.practiceNotice}</p>}
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm italic text-muted-foreground"><span>{copy.totalTrials}</span>{totalTrials}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "BLOCK_CUE" | "FIXATION" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY (which leads to the cue of the current block) and the trial at
// currentTrialIdx starts again. FEEDBACK holds (its trial is recorded and the
// index moves on only when it ends; it is shown again in full), as do the
// practice-complete screen and the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "BLOCK_CUE", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: HeartsAndFlowersConfig; onComplete: (trials: HeartsAndFlowersTrial[]) => void }) => {
    const locale = useLocale()
    const words = heartsWords(locale)
    // a language with longer words: the word scales with the stage (.stimulus-word-fit in globals.css)
    const fit = heartsWordFit(words)
    const copy = HEARTS_COPY
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<HeartsAndFlowersTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [stimTime, setStimTime] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // practice trials per block. A config without practiceTrials (session
    // created before v0.25.0) gets no practice: its run stays what it was
    const practicePerBlock = clampPracticeTrials(config.practiceTrials, 0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    // each block's practice round, then the block (heartsAndFlowersLogic.ts)
    const trialPlan = useMemo(() => buildHeartsAndFlowersTrialPlan({
        congruentTrials: config.congruentTrials,
        incongruentTrials: config.incongruentTrials,
        mixedTrials: config.mixedTrials
    }, practicePerBlock), [config.congruentTrials, config.incongruentTrials, config.mixedTrials, practicePerBlock])

    const current = trialPlan[currentTrialIdx]
    const previousBlock = currentTrialIdx > 0 ? trialPlan[currentTrialIdx - 1]?.block : null

    const finalizeTrial = useCallback((trial: HeartsAndFlowersTrial) => {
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
        if (phase !== "STIMULUS" || !current || isPaused()) return

        const responseMap: Record<string, HeartsSide> = { f: "left", j: "right" }
        const response = responseMap[keyValue]
        if (!response) return

        const rt = performance.now() - stimTime

        finalizeTrial({
            trialIndex: currentTrialIdx,
            isPractice: current.isPractice,
            block: current.block,
            stimulus: current.stimulus,
            position: current.position,
            correctResponse: current.correctResponse,
            response,
            correct: response === current.correctResponse,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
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
            finalizeTrial({
                trialIndex: currentTrialIdx,
                isPractice: current.isPractice,
                block: current.block,
                stimulus: current.stimulus,
                position: current.position,
                correctResponse: current.correctResponse,
                response: null,
                correct: false,
                rtMs: config.timeoutMs,
                timeout: true,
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
            const timer = setTimeout(() => setPhase("FIXATION"), 1200)
            return () => clearTimeout(timer)
        }

        if (phase === "FIXATION") {
            const timer = setTimeout(() => {
                setStimTime(performance.now())
                setPhase("STIMULUS")
            }, 300)
            return () => clearTimeout(timer)
        }

        if (phase === "ITI") {
            const nextBlock = trialPlan[currentTrialIdx]?.block
            const timer = setTimeout(() => {
                setPhase(nextBlock && nextBlock !== previousBlock ? "BLOCK_CUE" : "FIXATION")
            }, 250)
            return () => clearTimeout(timer)
        }
    }, [currentTrialIdx, phase, paused, previousBlock, trialPlan])

    if (!current) return null
    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />

    // Practice only: the badge (a frame label, draws nothing here) and the
    // feedback announcer, which stays mounted through every trial phase. A
    // run without practice renders exactly what it did before v0.25.0.
    const practiceMarks = (
        <>
            {current.isPractice && <PracticeBadge />}
            {practicePerBlock > 0 && <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={copy.practiceReminder} />}
        </>
    )

    if (phase === "GET_READY") return <><div className="text-2xl font-bold">{copy.getReady}</div>{practiceMarks}</>

    if (phase === "BLOCK_CUE") {
        return (
            <>
                <div className="space-y-4 text-center">
                    <div className="text-sm font-bold uppercase tracking-[0.25em] text-muted-foreground">{copy.nextBlock}</div>
                    <div className="text-4xl font-black">{copy.blocks[current.block]}</div>
                </div>
                {practiceMarks}
            </>
        )
    }

    if (phase === "FIXATION") return <><div className="text-6xl font-black">+</div>{practiceMarks}</>
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={copy.practiceReminder} />{practiceMarks}</>

    if (phase === "STIMULUS") {
        return (
            <>
                <div className={`relative h-48 w-full max-w-3xl ${fit ? "[container-type:inline-size]" : ""}`}>
                    {/* the lang also takes the letter-spacing off an Arabic or Persian word (globals.css): it would tear the joined letters apart */}
                    <div lang={materialLangTagFor("hearts_and_flowers", locale)} className={`absolute top-1/2 -translate-y-1/2 rounded-3xl border px-8 py-6 text-4xl font-black uppercase tracking-[0.15em] ${current.position === "left" ? "left-8" : "right-8"} ${current.stimulus === "heart" ? "border-rose-300 bg-rose-100 text-rose-700" : "border-emerald-300 bg-emerald-100 text-emerald-700"} ${fit ? "stimulus-word-fit" : ""}`} style={(fit ?? undefined) as CSSProperties | undefined}>
                        {words[current.stimulus]}
                    </div>
                </div>
                {practiceMarks}
            </>
        )
    }

    // ITI: an empty stage; the end draws nothing
    if (phase === "COMPLETE") return null
    return <>{null}{practiceMarks}</>
}

const SummaryComp = ({ summary }: { summary: HeartsAndFlowersSummary }) => {
    const copy = HEARTS_COPY

    return (
        <SummaryGrid>
            <SummaryTile label={copy.mixedCost} value={formatMetric(summary.mixedCost)} unit="ms" emphasis />
            <SummaryTile
                label={copy.heartBlock}
                value={formatMetric(summary.congruentRt)}
                unit="ms"
                sub={<><span>{copy.accuracy}</span>{summary.congruentAcc}%</>}
            />
            <SummaryTile
                label={copy.flowerBlock}
                value={formatMetric(summary.incongruentRt)}
                unit="ms"
                sub={<><span>{copy.accuracy}</span>{summary.incongruentAcc}%</>}
            />
            <SummaryTile
                label={copy.mixedBlock}
                value={formatMetric(summary.mixedRt)}
                unit="ms"
                sub={<><span>{copy.accuracy}</span>{summary.mixedAcc}%</>}
            />
        </SummaryGrid>
    )
}

export const heartsAndFlowersTask: TaskNode<HeartsAndFlowersConfig, HeartsAndFlowersTrial, HeartsAndFlowersSummary> = {
    taskName: "hearts_and_flowers",
    taskVersion: "1.0",
    displayName: "Hearts and Flowers",
    defaultConfig: {
        congruentTrials: 12,
        incongruentTrials: 12,
        mixedTrials: 16,
        timeoutMs: 1800,
        practiceTrials: 2
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: computeHeartsAndFlowersSummary,
    validateConfig: (config: any) => ({
        congruentTrials: Number(config?.congruentTrials) || 12,
        incongruentTrials: Number(config?.incongruentTrials) || 12,
        mixedTrials: Number(config?.mixedTrials) || 16,
        timeoutMs: Number(config?.timeoutMs) || 1800,
        practiceTrials: clampPracticeTrials(config?.practiceTrials, 2)
    })
}
