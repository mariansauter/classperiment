"use client"

// Posner letter match, taskVersion 2.0: the classic name-identity task of
// Posner & Mitchell (1967). One instruction for every trial ("same name?"),
// both letters together until the response, four equal cells (AA/aa, Aa/aA,
// AB/ab, Ab/aB). Version 1.0 cued a physical or a name rule on each trial; a
// student who missed the cue scored 50 % on the name rule (QA round 3, 7.2).
// Trial plan and scoring: posnerLetterMatchLogic.ts (unit-tested).
// v0.25.0: a turned phone pauses the run (useCoverPause.ts).

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { TaskNode } from "./registry"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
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
    buildPosnerTrialPlan,
    computePosnerLetterMatchSummary,
    looksLikeAppearanceJudging,
    type PosnerLetterMatchAnySummary,
    type PosnerLetterMatchAnyTrial,
    type PosnerLetterMatchSummary,
    type PosnerLetterMatchTrial
} from "./posnerLetterMatchLogic"
import { useCoverPause } from "./useCoverPause"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export type {
    PosnerLetterMatchLegacySummary,
    PosnerLetterMatchLegacyTrial,
    PosnerLetterMatchSummary,
    PosnerLetterMatchTrial
} from "./posnerLetterMatchLogic"

export interface PosnerLetterMatchConfig {
    trialsCount: number
    timeoutMs: number
    // missing in sessions created before v0.12.5: those run without practice
    practiceTrials?: number
}

const GET_READY_MS = 1000
const FIXATION_MS = 500
const ITI_MS = 400

// keys.ts tokens
const RESPONSE_KEYS: Record<string, "same" | "different"> = { f: "different", j: "same" }

// Letter pairs are data, not JSX text: the German DOM rewrite never sees them
// as words, and the stimulus keeps its case
const INSTRUCTION_EXAMPLES = [
    { left: "A", right: "A", same: true },
    { left: "A", right: "a", same: true },
    { left: "A", right: "b", same: false }
] as const
const PREVIEW_PAIR = { left: "A", right: "a" } as const

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "Same name → Same, whether upper or lower case."

// outside the runner there is no size container (see .posner-pair)
const EXAMPLE_PAIR_STYLE = { "--posner-pair-size": "1.5rem" } as CSSProperties
const PREVIEW_PAIR_STYLE = { "--posner-pair-size": "3.5rem" } as CSSProperties

const InstructionsComp = ({ config }: { config: PosnerLetterMatchConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Posner Letter Match</h3>
            <p>Two letters appear side by side.</p>
            <p>Do they have the same name? Upper and lower case do not matter: A and a have the same name.</p>
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
                <div className="mb-3 border-b border-primary/20 pb-1 text-center font-bold">Examples</div>
                <div className="mx-auto flex w-fit flex-col gap-2">
                    {INSTRUCTION_EXAMPLES.map((example) => (
                        <div key={`${example.left}${example.right}`} className="flex items-center gap-3">
                            <span className="posner-pair font-sans font-black" translate="no" style={EXAMPLE_PAIR_STYLE}>
                                <span>{example.left}</span>
                                <span>{example.right}</span>
                            </span>
                            <span aria-hidden="true" className="text-muted-foreground">→</span>
                            <strong>{example.same ? "Same" : "Different"}</strong>
                        </div>
                    ))}
                </div>
            </div>
            <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
                <div className="space-y-2 text-center">
                    <div className="border-b border-primary/20 pb-1 font-bold">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="mt-2 flex flex-col gap-2 font-mono text-sm">
                        {/* w-36: room for the German "Verschieden" beside the key */}
                        <div className="flex w-36 justify-between gap-2">{!isTouchDevice && <span>[F]</span>}<span>Different</span></div>
                        <div className="flex w-36 justify-between gap-2">{!isTouchDevice && <span>[J]</span>}<span>Same</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
                </div>
            </div>
            <p>Answer as quickly as you can while making as few errors as possible.</p>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm italic text-muted-foreground">Total trials: {config.trialsCount}</p>
        </div>
    )
}

// One name-identity pair with its correct answer highlighted (border and
// weight, not colour alone). Rendered through the runner copy section.
const PreviewComp = () => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <div className="posner-pair font-sans font-black" translate="no" style={PREVIEW_PAIR_STYLE}>
                <span>{PREVIEW_PAIR.left}</span>
                <span>{PREVIEW_PAIR.right}</span>
            </div>
            <div className="text-sm text-muted-foreground">Same name</div>
            <div className="flex gap-3 font-mono text-xs">
                <div className="flex items-center gap-2 rounded border bg-background px-2 py-1">
                    {!isTouchDevice && <span>[F]</span>}
                    <span>Different</span>
                </div>
                <div className="flex items-center gap-2 rounded border-2 border-primary bg-background px-2 py-1 font-bold">
                    {!isTouchDevice && <span>[J]</span>}
                    <span>Same</span>
                </div>
            </div>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again. FEEDBACK holds
// (its trial is recorded and the index moves on only when it ends; it is
// shown again in full), as do the practice-complete screen and the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: PosnerLetterMatchConfig; onComplete: (trials: PosnerLetterMatchTrial[]) => void }) => {
    // useState, not useMemo: the random plan stays fixed for the whole run.
    // A config without practiceTrials (old session) gets no practice.
    const [plan] = useState(() => buildPosnerTrialPlan(config.trialsCount, clampPracticeTrials(config.practiceTrials, 0)))
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))
    const trialsRef = useRef<PosnerLetterMatchTrial[]>([])
    const stimTimeRef = useRef(0)
    const onCompleteRef = useRef(onComplete)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const finishRun = useCallback(() => {
        setPhase("COMPLETE")
        onCompleteRef.current(trialsRef.current)
    }, [])

    const finalizeTrial = useCallback((response: "same" | "different" | null) => {
        // covered: nothing is recorded (the trial starts again after the cover)
        if (isPaused()) return
        const index = currentTrialIdx
        const planned = plan[index]
        if (!planned || answeredTrialRef.current === index) return
        answeredTrialRef.current = index

        const timeout = response === null
        const rt = timeout ? config.timeoutMs : performance.now() - stimTimeRef.current
        const trial: PosnerLetterMatchTrial = {
            trialIndex: index,
            ...planned,
            response,
            correct: !timeout && (response === "same") === planned.isSame,
            rtMs: Math.round(rt),
            timeout,
            suspectRT: !timeout && rt < 150,
            timestampIso: new Date().toISOString()
        }
        trialsRef.current = [...trialsRef.current, trial]
        reportTaskProgress(index + 1, plan.length)

        // practice: feedback first, then the next trial (see the FEEDBACK timer)
        if (planned.isPractice) {
            setFeedback(timeout ? "timeout" : trial.correct ? "correct" : "wrong")
            setPhase("FEEDBACK")
            return
        }

        if (index >= plan.length - 1) {
            finishRun()
            return
        }

        setCurrentTrialIdx(index + 1)
        setPhase("ITI")
    }, [config.timeoutMs, currentTrialIdx, finishRun, isPaused, plan])

    // F = Different, J = Same; the touch rails dispatch the same keys. Keys
    // count only while the pair is on screen, and a held key (auto-repeat)
    // never answers the next trial.
    useEffect(() => {
        if (phase !== "STIMULUS") return

        const keydown = (event: KeyboardEvent) => {
            if (event.repeat) return
            const response = RESPONSE_KEYS[keyToken(event) ?? ""]
            if (response) finalizeTrial(response)
        }
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [finalizeTrial, phase])

    useEffect(() => {
        if (phase !== "STIMULUS" || paused) return

        const timer = setTimeout(() => finalizeTrial(null), config.timeoutMs)
        return () => clearTimeout(timer)
    }, [config.timeoutMs, finalizeTrial, paused, phase])

    // after the last practice trial, the "Start the real task" screen takes
    // the place of the pause
    useEffect(() => {
        if (phase !== "FEEDBACK" || paused) return

        const timer = setTimeout(() => {
            const next = plan[currentTrialIdx + 1]
            if (!next) {
                finishRun()
                return
            }
            setCurrentTrialIdx(currentTrialIdx + 1)
            setPhase(next.isPractice ? "ITI" : "PRACTICE_TRANSITION")
        }, getPracticeFeedbackMs(feedback))
        return () => clearTimeout(timer)
    }, [currentTrialIdx, feedback, finishRun, paused, phase, plan])

    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const timer = setTimeout(() => setPhase("FIXATION"), GET_READY_MS)
            return () => clearTimeout(timer)
        }

        if (phase === "FIXATION") {
            const timer = setTimeout(() => {
                stimTimeRef.current = performance.now()
                setPhase("STIMULUS")
            }, FIXATION_MS)
            return () => clearTimeout(timer)
        }

        if (phase === "ITI") {
            const timer = setTimeout(() => setPhase("FIXATION"), ITI_MS)
            return () => clearTimeout(timer)
        }
    }, [paused, phase])

    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />
    if (phase === "COMPLETE") return null

    const current = plan[currentTrialIdx]

    // Size container: the pair scales with the stage (.posner-pair in
    // globals.css). The badge stays mounted through fixation, feedback and
    // pause of a practice trial, so the frame label does not flicker; the
    // feedback announcer stays mounted in every phase of this layout.
    return (
        <div className="relative flex w-full items-center justify-center self-stretch [container-type:inline-size]">
            {current?.isPractice && <PracticeBadge />}
            {phase === "GET_READY" && <div className="text-2xl font-bold">Get Ready...</div>}
            {phase === "FIXATION" && <div className="text-6xl font-black" aria-hidden="true">+</div>}
            {/* never uppercase the pair: "Aa" must stay "Aa"; data-posner-pair is for scripted responders */}
            {phase === "STIMULUS" && current && (
                <div className="posner-pair font-sans font-black" translate="no" data-posner-pair="">
                    <span>{current.leftLetter}</span>
                    <span>{current.rightLetter}</span>
                </div>
            )}
            {phase === "FEEDBACK" && <PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />}
            <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={PRACTICE_REMINDER} />
        </div>
    )
}

const SummaryComp = ({ summary }: { summary: PosnerLetterMatchAnySummary }) => {
    // every field goes through formatMetric: v1 summaries (no acc* fields,
    // no differentRt) and class aggregates can lack any of them. The labels
    // keep their case (preserveCase): capitals would turn "(Aa)" into
    // "(AA)"; all four tiles use it so they look alike.
    const values = summary as Partial<PosnerLetterMatchSummary>

    return (
        <div className="space-y-4">
            <SummaryGrid>
                <SummaryTile
                    label="Name Cost"
                    value={formatMetric(values.nameCost, "", { signed: true })}
                    unit="ms"
                    sub="Aa minus AA"
                    emphasis
                    preserveCase
                />
                <SummaryTile
                    label="Physical Identity (AA)"
                    value={formatMetric(values.physicalRt)}
                    unit="ms"
                    sub={<><span>Accuracy:</span> {formatMetric(values.accPhysical, "%")}</>}
                    preserveCase
                />
                <SummaryTile
                    label="Name Identity (Aa)"
                    value={formatMetric(values.nameRt)}
                    unit="ms"
                    sub={<><span>Accuracy:</span> {formatMetric(values.accName, "%")}</>}
                    preserveCase
                />
                <SummaryTile
                    label="Different Names (AB)"
                    value={formatMetric(values.differentRt)}
                    unit="ms"
                    sub={<><span>Accuracy:</span> {formatMetric(values.accDifferent, "%")}</>}
                    preserveCase
                />
            </SummaryGrid>
            {looksLikeAppearanceJudging(summary as unknown as Record<string, unknown>) && (
                <p className="rounded-lg border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-sm text-amber-900">Most Aa pairs were answered Different. The task asks about names: A and a have the same name.</p>
            )}
        </div>
    )
}

export const posnerLetterMatchTask: TaskNode<PosnerLetterMatchConfig, PosnerLetterMatchAnyTrial, PosnerLetterMatchAnySummary> = {
    taskName: "posner_letter_match",
    taskVersion: "2.0",
    displayName: "Posner Letter Match",
    defaultConfig: {
        trialsCount: 48,
        timeoutMs: 2000,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: computePosnerLetterMatchSummary,
    validateConfig: (config: any) => ({
        trialsCount: Number(config?.trialsCount) || 48,
        timeoutMs: Number(config?.timeoutMs) || 2000,
        practiceTrials: clampPracticeTrials(config?.practiceTrials, 4)
    })
}
