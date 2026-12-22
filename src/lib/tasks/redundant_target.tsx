"use client"

// Dot reaction task (redundant_target): simple reactions to one dot (left or
// right of fixation) or to two dots at once (both sides). Responses are a
// little faster with two dots: the redundant target effect (Schmid & Schenk,
// 2022). One response for every dot trial, none on catch trials (no dot).
// The fixation cross stays on between trials and the next wait starts right
// after a response. Trial plan and scoring: redundantTargetLogic.ts
// (unit-tested); settings and timing: taskMetadata.ts. v0.25.0: a turned
// phone pauses the run (useCoverPause.ts).

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { TaskNode } from "./registry"
import { formatMetric } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import {
    RTE_DEFAULT_CONFIG,
    RTE_TASK_VERSION,
    RTE_TIMING,
    validateRedundantTargetConfig,
    type RedundantTargetSettings
} from "./taskMetadata"
import {
    buildRedundantTargetPlan,
    computeRedundantTargetSummary,
    drawForeperiodMs,
    RTE_ANTICIPATION_MS,
    type RedundantTargetSummary,
    type RedundantTargetTrial
} from "./redundantTargetLogic"
import { useCoverPause } from "./useCoverPause"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export type { RedundantTargetSummary, RedundantTargetTrial } from "./redundantTargetLogic"

// J, the space bar or Enter (keys.ts tokens); the touch rails dispatch J
const RESPONSE_KEYS = new Set(["j", "space", "enter"])

// shown (and announced) after a response without a dot: before the dot
// appeared, or on a catch trial. Worded as a reminder of what to react to,
// not as a "do not press" rule (that would turn the task into go/no-go).
const NOTICE_TEXT = "Please press only when one or two dots appear."

const CENTERED = "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"

const InstructionsComp = ({ config }: { config: RedundantTargetSettings }) => {
    const isTouchDevice = useTouchDevice()
    const settings = validateRedundantTargetConfig(config)
    const totalTrials = settings.trialsPerSide * 4 + settings.catchTrials

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Dot Reaction Task</h3>
            <p>Keep your eyes on the cross in the center of the screen.</p>
            <p>After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.</p>
            {isTouchDevice
                ? <p>Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.</p>
                : <p>Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.</p>}
            {/* one fixed response for the whole task: nobody should answer on the side of the dot */}
            {isTouchDevice
                ? <p>Use your dominant hand: always the same thumb on the same side button.</p>
                : <p>Use your dominant hand, always with the same finger.</p>}
            {settings.catchTrials > 0 && <p>Sometimes no dot appears. Then do not respond.</p>}
            <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
                <div className="space-y-2 text-center">
                    <div className="border-b border-primary/20 pb-1 font-bold">{isTouchDevice ? "Touch Buttons" : "Response Key"}</div>
                    <div className="mt-2 font-mono text-sm">{isTouchDevice ? "Tap one side button" : "[J] or space bar"}</div>
                </div>
            </div>
            <PracticeNotice practiceTrials={settings.practiceTrials} />
            <p className="text-sm italic text-muted-foreground">Total trials: {totalTrials}</p>
        </div>
    )
}

// One frame of a trial with a dot on both sides. Rendered through the runner
// copy section.
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
        <div className="relative h-16 w-full" aria-hidden="true">
            <div className={`${CENTERED} text-2xl font-black`}>+</div>
            <div className="absolute left-[16%] top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" />
            <div className="absolute left-[84%] top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" />
        </div>
        <div className="text-sm text-muted-foreground">Respond as soon as a dot appears</div>
    </div>
)

// FOREPERIOD: cross only, the random wait. TARGET: the dot(s) are on.
// WINDOW: the dots are off again and the response window is still open (a
// catch trial enters it straight from the wait, with nothing shown). After
// the response (or the end of the window) the next wait begins at once.
// NOTICE: "Please press only when one or two dots appear."
type RunnerPhase = "GET_READY" | "FOREPERIOD" | "TARGET" | "WINDOW" | "NOTICE" | "PRACTICE_TRANSITION" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again with its wait.
// NOTICE holds (after a false alarm its trial is recorded and the index
// moves on only when it ends; after an early press the same trial waits
// again), as do the practice-complete screen and the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FOREPERIOD", "TARGET", "WINDOW"]

// A focused control keeps the keys that operate it: every key in a text
// field, the space bar on a button, Enter on a button or link (e.g. "Exit
// run"). J operates nothing, so it always answers, wherever the focus is.
function targetOwnsKey(key: string, target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false
    if (target.closest("input, select, textarea, [contenteditable='true']")) return true
    if (key === "space") return target.closest("button, summary, [role='button']") !== null
    if (key === "enter") return target.closest("button, a, summary, [role='button'], [role='link']") !== null
    return false
}

const RunnerComp = ({ config, onComplete }: { config: RedundantTargetSettings; onComplete: (trials: RedundantTargetTrial[]) => void }) => {
    // the runner receives the session's raw config; the random plan stays
    // fixed for the whole run (useState, not useMemo)
    const [settings] = useState(() => validateRedundantTargetConfig(config))
    const [plan] = useState(() => buildRedundantTargetPlan(settings))
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const trialsRef = useRef<RedundantTargetTrial[]>([])
    const stimTimeRef = useRef(0)
    // the wait of the current attempt: the planned one, or a new draw after
    // an early response
    const foreperiodRef = useRef(plan[0]?.foreperiodMs ?? 0)
    // when the current wait began (presses in its first moments are ignored)
    const foreperiodStartRef = useRef(0)
    const anticipationsRef = useRef(0)
    const restartsRef = useRef(0)
    const afterNoticeRef = useRef<"restart" | "advance">("advance")
    const onCompleteRef = useRef(onComplete)
    // Only the lead-in starts again. The trial keeps its early-press counts
    // (each counted press before the cover already showed its notice and
    // belongs to the trial; advance() resets them per trial) and its wait
    // (foreperiodRef: the planned one, or the new draw after an early
    // press), so it runs again as it would have. Safe to call twice.
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => {
        setPhase("GET_READY")
    })

    // Re-entrancy guard: a keydown racing the timeout (or two keydowns in one
    // event-loop task) all see the stale phase. The ref is set synchronously
    // before any state update, so a trial is finalized once.
    const answeredTrialRef = useRef(-1)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const current = plan[currentTrialIdx]
    const isCatch = current?.condition === "catch"

    const advance = useCallback((index: number) => {
        const next = plan[index + 1]
        if (!next) {
            setPhase("COMPLETE")
            onCompleteRef.current(trialsRef.current)
            return
        }

        anticipationsRef.current = 0
        restartsRef.current = 0
        foreperiodRef.current = next.foreperiodMs
        setCurrentTrialIdx(index + 1)
        // After the last practice trial "Start the real task" follows (its
        // button waits a moment before it reacts, see PRACTICE_TRANSITION);
        // otherwise the next wait begins right away.
        setPhase(plan[index]?.isPractice && !next.isPractice ? "PRACTICE_TRANSITION" : "FOREPERIOD")
    }, [plan])

    // responseRtMs: the time from dot onset to the response; null without a
    // response in the window
    const finalizeTrial = useCallback((responseRtMs: number | null) => {
        // covered: nothing is recorded (the trial starts again after the cover)
        if (isPaused()) return
        const index = currentTrialIdx
        const planned = plan[index]
        if (!planned || answeredTrialRef.current === index) return
        answeredTrialRef.current = index

        const catchTrial = planned.condition === "catch"
        const responded = responseRtMs !== null
        const rt = responseRtMs ?? settings.timeoutMs
        const trial: RedundantTargetTrial = {
            trialIndex: index,
            condition: planned.condition,
            foreperiodMs: foreperiodRef.current,
            isPractice: planned.isPractice,
            responded,
            rtMs: Math.round(rt),
            timeout: !catchTrial && !responded,
            falseAlarm: catchTrial && responded,
            suspectRT: !catchTrial && responded && rt < RTE_ANTICIPATION_MS,
            anticipations: anticipationsRef.current,
            timestampIso: new Date().toISOString()
        }
        trialsRef.current = [...trialsRef.current, trial]
        reportTaskProgress(index + 1, plan.length)

        if (trial.falseAlarm) {
            afterNoticeRef.current = "advance"
            setPhase("NOTICE")
            return
        }
        advance(index)
    }, [advance, currentTrialIdx, isPaused, plan, settings.timeoutMs])

    // A response before the dot: the notice, then the same trial waits again
    // with a new delay. After MAX_RESTARTS further early presses are only
    // counted.
    const handleEarlyResponse = useCallback(() => {
        if (isPaused()) return
        anticipationsRef.current += 1
        if (restartsRef.current >= RTE_TIMING.MAX_RESTARTS) return
        restartsRef.current += 1
        foreperiodRef.current = drawForeperiodMs(settings)
        afterNoticeRef.current = "restart"
        setPhase("NOTICE")
    }, [isPaused, settings])

    useEffect(() => {
        if (phase === "PRACTICE_TRANSITION" || phase === "COMPLETE") return

        const keydown = (event: KeyboardEvent) => {
            // some browser extensions dispatch key events without a key
            if (typeof event.key !== "string") return
            const key = keyToken(event)
            if (key === null || !RESPONSE_KEYS.has(key)) return
            // Ctrl+J and the like are browser shortcuts, not responses
            if (event.ctrlKey || event.metaKey || event.altKey) return
            if (targetOwnsKey(key, event.target)) return
            // the space bar would scroll the page (also during "Get Ready...")
            event.preventDefault()
            // a held key never answers the next trial
            if (event.repeat) return

            if (phase === "FOREPERIOD") {
                // the tail of a double tap on the previous dot is no anticipation
                if (performance.now() - foreperiodStartRef.current < RTE_TIMING.EARLY_IGNORE_MS) return
                handleEarlyResponse()
            } else if (phase === "TARGET" || phase === "WINDOW") {
                // Timed when the page handles the key, like every task here.
                // The timer that closes the window can be late on a busy
                // page, so the measured time decides: a response after the
                // window is a miss, never a long reaction time.
                const rt = performance.now() - stimTimeRef.current
                finalizeTrial(rt <= settings.timeoutMs ? rt : null)
            }
        }
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [finalizeTrial, handleEarlyResponse, phase, settings.timeoutMs])

    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const timer = setTimeout(() => setPhase("FOREPERIOD"), RTE_TIMING.GET_READY_MS)
            return () => clearTimeout(timer)
        }

        if (phase === "FOREPERIOD") {
            foreperiodStartRef.current = performance.now()
            const timer = setTimeout(() => setPhase(isCatch ? "WINDOW" : "TARGET"), foreperiodRef.current)
            return () => clearTimeout(timer)
        }

        if (phase === "TARGET") {
            const timer = setTimeout(() => setPhase("WINDOW"), RTE_TIMING.STIMULUS_MS)
            return () => clearTimeout(timer)
        }

        if (phase === "WINDOW") {
            // the window runs from dot onset (stimTimeRef; on a catch trial
            // from the start of this phase), not from the end of the dot phase
            const remaining = settings.timeoutMs - (performance.now() - stimTimeRef.current)
            const timer = setTimeout(() => finalizeTrial(null), Math.max(0, remaining))
            return () => clearTimeout(timer)
        }

        if (phase === "NOTICE") {
            const timer = setTimeout(() => {
                if (afterNoticeRef.current === "restart") setPhase("FOREPERIOD")
                else advance(currentTrialIdx)
            }, RTE_TIMING.NOTICE_MS)
            return () => clearTimeout(timer)
        }
    }, [advance, currentTrialIdx, finalizeTrial, isCatch, paused, phase, settings.timeoutMs])

    // Onset time: stamped when the dots are committed to the page and again
    // at the start of the frame that paints them (the fallback stays if the
    // frame callback does not run, e.g. in a background tab). The same path
    // for one and for two dots.
    useLayoutEffect(() => {
        // covered: no onset (the cleanup cancelled the frame callback)
        if (paused) return
        if (phase !== "TARGET" && !(phase === "WINDOW" && isCatch)) return

        stimTimeRef.current = performance.now()
        const frame = requestAnimationFrame(() => {
            stimTimeRef.current = performance.now()
        })
        return () => cancelAnimationFrame(frame)
    }, [isCatch, paused, phase])

    if (phase === "PRACTICE_TRANSITION") {
        // The space bar and Enter are response keys here and would press the
        // focused button: a key that is still held down (auto-repeat) is
        // stopped, and the button waits before it reacts to a new press.
        return (
            <div onKeyDownCapture={(event) => { if (event.repeat) event.preventDefault() }}>
                <PracticeTransition onContinue={() => setPhase("FOREPERIOD")} armDelayMs={RTE_TIMING.TRANSITION_ARM_MS} />
            </div>
        )
    }
    if (phase === "COMPLETE" || !current) return null

    const showCross = phase === "FOREPERIOD" || phase === "TARGET" || phase === "WINDOW"
    const showLeft = phase === "TARGET" && (current.condition === "left" || current.condition === "both")
    const showRight = phase === "TARGET" && (current.condition === "right" || current.condition === "both")

    // Cross and both dots stay mounted and only change their opacity, so one
    // dot and two dots cost the page the same work. The light frame marks the
    // display, so the cross does not float on the page. data-rte-* are for
    // scripted responders.
    return (
        <div
            className="relative h-56 w-full max-w-3xl rounded-2xl border border-border/80 bg-muted/30 [@media(max-height:480px)]:h-40"
            data-rte-phase={phase}
            data-rte-target={phase === "TARGET" ? current.condition : undefined}
        >
            {current.isPractice && <PracticeBadge />}
            {phase === "GET_READY" && <div className={`${CENTERED} text-2xl font-bold`}>Get Ready...</div>}
            {phase === "NOTICE" && (
                <div aria-hidden="true" className={`${CENTERED} w-full text-center text-xl font-semibold text-foreground`}>{NOTICE_TEXT}</div>
            )}
            {/* mounted in every phase: a live region that appears together with its text is often not announced */}
            <div role="status" className="sr-only">{phase === "NOTICE" ? NOTICE_TEXT : ""}</div>
            <div aria-hidden="true" className={`${CENTERED} text-4xl font-black ${showCross ? "opacity-100" : "opacity-0"}`}>+</div>
            {/* the dots are about twice as wide as the cross, as in the colleague's lab */}
            <div aria-hidden="true" className={`absolute left-[16%] top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground ${showLeft ? "opacity-100" : "opacity-0"}`} />
            <div aria-hidden="true" className={`absolute left-[84%] top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground ${showRight ? "opacity-100" : "opacity-0"}`} />
        </div>
    )
}

const SummaryComp = ({ summary }: { summary: RedundantTargetSummary }) => {
    // class aggregates can lack any field: everything goes through formatMetric
    const values = summary as Partial<RedundantTargetSummary>
    // before the dot (anticipations) or sooner after it than a reaction can be (suspectCount)
    const tooEarly = typeof values.anticipations === "number"
        ? Math.round((values.anticipations + (typeof values.suspectCount === "number" ? values.suspectCount : 0)) * 100) / 100
        : values.anticipations

    return (
        <SummaryGrid>
            <SummaryTile
                label="Redundancy Gain"
                value={formatMetric(values.redundancyGain, "", { signed: true })}
                unit="ms"
                sub="One dot minus two dots"
                emphasis
            />
            <SummaryTile
                label="One Dot"
                value={formatMetric(values.rtSingle)}
                unit="ms"
                sub={<><span>Left:</span> {formatMetric(values.rtLeft, "ms")} · <span>Right:</span> {formatMetric(values.rtRight, "ms")} (<span>mean</span>)</>}
            />
            <SummaryTile label="Two Dots" value={formatMetric(values.rtRedundant)} unit="ms" sub="Both sides at once" />
            {/* three counts of equal rank: small stacked lines instead of one big value */}
            <SummaryTile
                label="Data Quality"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Missed: {formatMetric(values.timeoutRate, "%")}</span>
                        <span className="block">False alarms: {formatMetric(values.falseAlarmRate, "%")}</span>
                        <span className="block">Too early: {formatMetric(tooEarly)}</span>
                    </span>
                }
                sub={values.qualityExclude === true ? (
                    <span className="text-destructive">Too many responses without a dot or too many missed dots for a reliable result</span>
                ) : undefined}
            />
        </SummaryGrid>
    )
}

export const redundantTargetTask: TaskNode<RedundantTargetSettings, RedundantTargetTrial, RedundantTargetSummary> = {
    taskName: "redundant_target",
    taskVersion: RTE_TASK_VERSION,
    displayName: "Dot Reaction Task",
    defaultConfig: { ...RTE_DEFAULT_CONFIG },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (trials: RedundantTargetTrial[]) => computeRedundantTargetSummary(trials),
    validateConfig: validateRedundantTargetConfig
}
