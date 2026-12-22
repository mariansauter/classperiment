"use client"
// One expectancy trial with a prepared outcome (v0.18.0, Batch 4 Lane C),
// shared by the classical expectancy task (entry 35) and the discrimination
// and generalization task (entry 42): a fixation, the cue alone, the cue
// with the question and the rating scale (eleven values 0-100 %, nothing
// preselected), the prepared outcome with the cue still visible (the star
// and its text, or the text for no star) and a blank. The plan, the
// reducer, the record and the star's geometry are pure in
// expectancyTrialLogic.ts; the scale is TimedRatingScale.tsx, unchanged.
//
// Start and end: the trial starts on mount (the runner gives every trial
// its own key) and reports once, with the frame after the blank's planned
// end (onDone). An interruption is the runner's: it unmounts the trial and
// nothing fires afterwards; onPhase / onChoice tell it what was on screen.
//
// Frames: the phases switch only at frames. The fixed kind is one
// useTrialPhases run (fixation, cue, rating, outcome, blank, done); the
// untilAnswer kind two (the first ends with the open rating, the second is
// the rest up to done), the rating ending at the frame after the first
// choice or when isPhaseDue(onset, now, frame, limitMs). Every onset is
// the timestamp of the frame that painted it (useTrialPhases re-stamps it;
// a frame callback registered after useTrialPhases' reads it), never a
// timer's time.
//
// Layout (nothing moves): a top row with the cue box (boxPx, light in both
// themes) and, for "beside", the outcome box (boxPx, 16 px to the right;
// its frame in every phase, its content only in the outcome phase); below
// it the rating area (the runner column's width, at most 40rem). The
// rating area keeps the scale's height from the first frame: a hidden,
// inert, aria-hidden copy of the scale with the same props holds its place
// in every phase but the rating, in which the live scale takes the same
// grid cell. "inRatingArea" (entry 42) shows the outcome in a light panel
// over that place.
//
// The rating: the live scale mounts at the rating's onset (its arm time
// and the group focus start there) and unmounts at its end. Fixed kind:
// changeable with selected = the first choice, so the mark stays and later
// presses are only counted, and the window runs to its planned end.
// untilAnswer: the first answer ends the rating. Presses before the arm
// time, and Enter/Space or a primary pointerdown during the fixation and
// the cue, are counted as early.
//
// Keys: while mounted the trial installs one window keydown listener that
// passes every keydown the scale's group does not record itself to the
// runner's key-press guard (so a key held from before is known when the
// next scale opens) and never answers or prevents anything; the runner
// calls keyGuard.keyDown for nothing while a trial is mounted.
//
// Playwright hooks on the root: data-expectancy-phase, -rating, -locked,
// -outcome, -early, -later, -onset-<phase> (frame time, one decimal); the
// boxes: data-expectancy-cue-box, -outcome-box, -rating-area; the live
// scale sits in [data-expectancy-scale], the measuring copy in
// [data-expectancy-scale-measure]. Every word comes from the task.
import React, { useCallback, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react"

import { cn } from "@/lib/utils"
import {
    EXPECTANCY_DEFAULT_ARM_MS,
    EXPECTANCY_DEFAULT_OUTCOME_MS,
    EXPECTANCY_DEFAULT_VALUES,
    expectancyInitialState,
    expectancyPhasePlan,
    expectancyPhaseRuns,
    expectancyRecord,
    expectancyReducer,
    formatOnset,
    isEarlyPhase,
    isScaleAnswerKey,
    scaleGroupRecordsKey,
    starPoints,
    type ExpectancyEvent,
    type ExpectancyOutcome,
    type ExpectancyPhase,
    type ExpectancyRating,
    type ExpectancyState,
    type ExpectancyTrialRecord
} from "./expectancyTrialLogic"
import type { KeyPressTracker } from "./keyPressGuard"
import { plausibleStamp } from "./responseFieldsLogic"
import { TimedRatingScale, type RatingInputMode } from "./TimedRatingScale"
import { DEFAULT_FRAME_MS, frameIntervalMs, isPhaseDue } from "./trialPhases"
import { useTrialPhases } from "./useTrialPhases"

export interface ExpectancyTrialProps {
    // the cue, drawn by the task in fixed CSS px, centred in the cue box
    stimulus: ReactNode
    // the cue box (and the beside outcome box): 35 → 96, 42 → ≥ 180
    boxPx: number
    // "beside" (default): a second box of boxPx, 16 px right of the cue box;
    // "inRatingArea": the outcome takes the scale's reserved place (42)
    outcomePlacement?: "beside" | "inRatingArea"
    // default: a 16-px black cross (two 2-px strokes) centred in the cue box
    fixation?: ReactNode
    // 0 = none (35's baseline)
    fixationMs: number
    // 0 = the rating starts with the cue (35's baseline)
    cueAloneMs: number
    rating: ExpectancyRating
    // the prepared outcome; null = no outcome phase
    outcome: ExpectancyOutcome | null
    // default 700
    outcomeMs?: number
    blankMs: number
    question: ReactNode
    lowLabel: ReactNode
    highLabel: ReactNode
    // default EXPECTANCY_DEFAULT_VALUES
    values?: readonly number[]
    // default `${value}\u00a0%` (no-break space)
    renderValue?: (value: number) => ReactNode
    outcomeTexts: { star: ReactNode; none: ReactNode }
    // the runner-wide tracker (useKeyPressGuard)
    keyGuard: KeyPressTracker
    // default 150: presses this soon after the rating onset only count as early
    armMs?: number
    // the scale's quiet bar over the window (fixed: ms; untilAnswer: limitMs)
    showTimeBar?: boolean
    // under the scale (35's practice reminder)
    ratingHint?: ReactNode
    // announced once (sr-only, polite) when the first choice locks (fixed kind)
    lockedNote?: ReactNode
    // the whole trial area (cue box, outcome box, rating area): arm the stage
    // guard on it. It is a new element in every trial (each trial has its own
    // key): a guard that watches it is re-armed per trial (in the first
    // onPhase), or the runner guards a stable wrapper of fixed size around
    // the trial instead; a guard armed once on the first trial's root reports
    // "stage" when that root leaves the page at the next trial
    rootRef?: Ref<HTMLDivElement>
    className?: string
    // the frame timestamp that painted the phase
    onPhase?: (phase: ExpectancyPhase, onsetTs: number) => void
    // the first choice only (at: the event's time, performance.now() base)
    onChoice?: (value: number, mode: RatingInputMode, at: number) => void
    // once, at the end of the blank
    onDone: (record: ExpectancyTrialRecord) => void
}

type ShownPhase = ExpectancyPhase | "done"

// the stimulus boxes: their own colours whatever the theme, a thin outline
// outside (the mere-exposure field), forced colours kept
const LIGHT_BOX = "relative flex shrink-0 items-center justify-center overflow-hidden bg-white text-[#1a1a1a] shadow-[0_0_0_1px_#d4d4d4] [forced-color-adjust:none]"
const OUTCOME_TEXT = "block max-w-full text-center font-semibold leading-tight text-[#1a1a1a] [overflow-wrap:break-word]"
// the outcome text in the 96-px box and in the rating area's panel
const OUTCOME_TEXT_PX = { beside: 14, inRatingArea: 16 } as const
const STAR_IN_RATING_AREA_PX = 64
const STAR_POINTS = starPoints(100)
    .map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`)
    .join(" ")

// the number and its % never break apart (a no-break space, U+00A0)
const defaultRenderValue = (value: number): ReactNode => `${value}\u00a0%`
const noAnswer = () => undefined

// The outcome's star (35 and 42 use exactly this one): gold with a dark
// outline that carries the contour on the light box; the text next to it
// carries the meaning, so the star is hidden from screen readers.
export function ExpectancyStar({ sizePx, className }: { sizePx: number; className?: string }) {
    return (
        <svg
            width={sizePx}
            height={sizePx}
            viewBox="0 0 100 100"
            aria-hidden="true"
            focusable="false"
            className={cn("block shrink-0 [forced-color-adjust:none]", className)}
            data-expectancy-star=""
        >
            <polygon points={STAR_POINTS} fill="#F2B400" stroke="#4A3500" strokeWidth={4} strokeLinejoin="round" />
        </svg>
    )
}

const FixationCross = () => (
    <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true" focusable="false" className="block shrink-0" data-expectancy-fixation="">
        <path d="M0 8H16M8 0V16" stroke="#000000" strokeWidth={2} fill="none" />
    </svg>
)

export function ExpectancyTrial({
    stimulus,
    boxPx,
    outcomePlacement = "beside",
    fixation,
    fixationMs,
    cueAloneMs,
    rating,
    outcome,
    outcomeMs = EXPECTANCY_DEFAULT_OUTCOME_MS,
    blankMs,
    question,
    lowLabel,
    highLabel,
    values = EXPECTANCY_DEFAULT_VALUES,
    renderValue = defaultRenderValue,
    outcomeTexts,
    keyGuard,
    armMs = EXPECTANCY_DEFAULT_ARM_MS,
    showTimeBar = false,
    ratingHint,
    lockedNote,
    rootRef,
    className,
    onPhase,
    onChoice,
    onDone
}: ExpectancyTrialProps) {
    // the trial as it was mounted (a trial never changes its plan)
    const [setup] = useState(() => {
        const plan = expectancyPhasePlan({ fixationMs, cueAloneMs, rating, outcome, outcomeMs, blankMs })
        const ratingStep = plan.find((step) => step.id === "rating")
        const limitMs = ratingStep && ratingStep.durationMs === null ? ratingStep.limitMs ?? 0 : null
        return {
            plan,
            runs: expectancyPhaseRuns(plan),
            outcome: plan.find((step) => step.id === "outcome")?.outcome ?? null,
            // untilAnswer: the limit; null for the fixed kind
            limitMs,
            // the scale's window (the time bar)
            windowMs: limitMs ?? ratingStep?.durationMs ?? 0
        }
    })
    const untilAnswer = setup.limitMs !== null

    const { phase: firstPhase, start: startFirst, stop: stopFirst, onsets: firstOnsets } = useTrialPhases<ShownPhase>(setup.runs.first)
    const { phase: secondPhase, start: startSecond, stop: stopSecond, onsets: secondOnsets } = useTrialPhases<ShownPhase>(setup.runs.second)
    const phase: ShownPhase | null = firstPhase ?? secondPhase

    // what happened (the reducer's state); the view only re-renders for the
    // choice and the counts
    const stateRef = useRef<ExpectancyState>(expectancyInitialState())
    const [view, setView] = useState<ExpectancyState>(expectancyInitialState)
    const aliveRef = useRef(false)
    const doneRef = useRef(false)
    // untilAnswer: the rating has ended (the first choice or the limit)
    const ratingEndedRef = useRef(false)
    // the phase in the DOM (for the early presses)
    const shownPhaseRef = useRef<ShownPhase | null>(null)
    const ownRootRef = useRef<HTMLDivElement | null>(null)
    const liveScaleRef = useRef<HTMLDivElement | null>(null)
    // the time of the event that is answering on the scale right now
    const stampRef = useRef<number | null>(null)
    const callbacksRef = useRef({ onPhase, onChoice, onDone })
    useLayoutEffect(() => {
        callbacksRef.current = { onPhase, onChoice, onDone }
    })
    // the runner's ref to the trial area (callback or object; React
    // re-attaches it when the ref itself changes)
    useImperativeHandle(rootRef, () => ownRootRef.current as HTMLDivElement, [])

    // the reducer without a render (phases, the limit)
    const reduce = useCallback((event: ExpectancyEvent): ExpectancyState => {
        const next = expectancyReducer(stateRef.current, event)
        stateRef.current = next
        return next
    }, [])
    // the reducer with a render when the view changes (choices, early presses)
    const dispatch = useCallback((event: ExpectancyEvent): ExpectancyState => {
        const before = stateRef.current
        const next = reduce(event)
        if (next.rating !== before.rating || next.locked !== before.locked || next.earlyPresses !== before.earlyPresses || next.laterPresses !== before.laterPresses) setView(next)
        return next
    }, [reduce])

    // the trial starts on mount; unmount cancels everything
    useLayoutEffect(() => {
        aliveRef.current = true
        doneRef.current = false
        ratingEndedRef.current = false
        stateRef.current = expectancyInitialState()
        startFirst()
        return () => {
            aliveRef.current = false
            stopFirst()
            stopSecond()
        }
    }, [startFirst, stopFirst, stopSecond])

    // untilAnswer: the rest of the trial after the rating
    const endRating = useCallback(() => {
        if (ratingEndedRef.current || !aliveRef.current) return
        ratingEndedRef.current = true
        stopFirst()
        startSecond()
    }, [startSecond, stopFirst])

    // Each phase: in the reducer at its DOM insertion, then re-stamped with
    // the frame that painted it (this frame callback runs after
    // useTrialPhases' in the same frame, which has re-stamped the onset);
    // "done" reports the trial; the untilAnswer rating watches its limit.
    useLayoutEffect(() => {
        shownPhaseRef.current = phase
        if (phase === null) return
        reduce({ type: "phase", phase, at: performance.now() })
        const limitMs = phase === "rating" ? setup.limitMs : null
        let frame = 0
        let stamped = false
        let previous: number | null = null
        const tick = (timestamp: number) => {
            if (!aliveRef.current) return
            if (!stamped) {
                stamped = true
                const onsets: Partial<Record<ShownPhase, number>> = { ...firstOnsets(), ...secondOnsets() }
                const at = onsets[phase] ?? timestamp
                reduce({ type: "phase", phase, at })
                ownRootRef.current?.setAttribute(`data-expectancy-onset-${phase}`, formatOnset(at))
                if (phase === "done") {
                    if (!doneRef.current) {
                        doneRef.current = true
                        callbacksRef.current.onDone(expectancyRecord(stateRef.current, setup.plan))
                    }
                    return
                }
                callbacksRef.current.onPhase?.(phase, at)
                if (limitMs === null) return
            }
            if (limitMs === null || ratingEndedRef.current) return
            const frameMs = previous === null ? DEFAULT_FRAME_MS : frameIntervalMs(previous, timestamp)
            previous = timestamp
            const onset = stateRef.current.onsets.rating ?? timestamp
            if (isPhaseDue(onset, performance.now(), frameMs, limitMs)) {
                reduce({ type: "limit", at: performance.now() })
                endRating()
                return
            }
            frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [endRating, firstOnsets, phase, reduce, secondOnsets, setup])

    // every keydown the scale's group does not record reaches the runner's
    // guard here; a fresh Enter/Space before the scale is an early press.
    // Installed in the commit that mounts the trial (a layout effect), so no
    // keydown falls between the runner's own handling and this listener.
    useLayoutEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (!aliveRef.current) return
            const group = liveScaleRef.current?.querySelector('[role="group"]') ?? null
            const inGroup = group !== null && event.target instanceof Node && group.contains(event.target)
            if (inGroup && scaleGroupRecordsKey(event)) return
            const fresh = keyGuard.keyDown(event)
            if (fresh && isEarlyPhase(shownPhaseRef.current) && isScaleAnswerKey(event)) dispatch({ type: "early" })
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [dispatch, keyGuard])

    // a primary press on the trial area before the scale is an early press
    const onRootPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.button === 0 && isEarlyPhase(shownPhaseRef.current)) dispatch({ type: "early" })
    }

    // The time of the click or key that may answer on the scale: its own
    // timeStamp, taken in the capture phase on the scale's wrapper (before
    // the scale's handlers), read by onAnswer and cleared in the bubble phase
    // on the same wrapper (after them), all in one React dispatch. Never
    // cleared in a microtask: for real input the browser runs a microtask
    // checkpoint between React's capture and bubble listeners, which would
    // drop the stamp before the scale answers. Every answer comes from a
    // click or a keydown on the scale, so its capture always sets a fresh
    // stamp first.
    const captureStamp = (event: React.SyntheticEvent) => {
        stampRef.current = plausibleStamp(event.nativeEvent.timeStamp, performance.now())
    }
    const clearStamp = () => {
        stampRef.current = null
    }

    const onAnswer = (value: number, mode: RatingInputMode) => {
        if (!aliveRef.current || ratingEndedRef.current) return
        const at = stampRef.current ?? performance.now()
        stampRef.current = null
        const before = stateRef.current
        const next = dispatch({ type: "choice", value, mode, at })
        if (before.locked || !next.locked) return
        callbacksRef.current.onChoice?.(value, mode, at)
        if (untilAnswer) endRating()
    }
    const onEarlyPress = () => {
        if (aliveRef.current) dispatch({ type: "early" })
    }

    const beside = outcomePlacement !== "inRatingArea"
    const showFixation = phase === "fixation"
    const showCue = phase === "cue" || phase === "rating" || phase === "outcome"
    const showScale = phase === "rating"
    const showOutcome = phase === "outcome" && setup.outcome !== null
    const boxStyle: CSSProperties = { width: boxPx, height: boxPx }
    const textStyle: CSSProperties = { fontSize: beside ? OUTCOME_TEXT_PX.beside : OUTCOME_TEXT_PX.inRatingArea }
    const starPx = beside ? Math.round(boxPx / 2) : STAR_IN_RATING_AREA_PX

    const scaleProps = {
        values,
        renderValue,
        question,
        lowLabel,
        highLabel,
        armMs,
        keyGuard,
        limitMs: showTimeBar && setup.windowMs > 0 ? setup.windowMs : undefined,
        hint: ratingHint,
        changeable: !untilAnswer,
        digitKeys: false
    }

    const outcomeContent = !showOutcome ? null : setup.outcome === "star" ? (
        <div className="flex max-w-full flex-col items-center gap-1 px-1">
            <ExpectancyStar sizePx={starPx} />
            <span className={OUTCOME_TEXT} style={textStyle}>{outcomeTexts.star}</span>
        </div>
    ) : (
        <span className={cn(OUTCOME_TEXT, "px-1")} style={textStyle}>{outcomeTexts.none}</span>
    )

    return (
        <div
            ref={ownRootRef}
            className={cn("flex w-full flex-col items-center gap-4", className)}
            onPointerDown={onRootPointerDown}
            data-expectancy-trial=""
            data-expectancy-kind={untilAnswer ? "untilAnswer" : "fixed"}
            data-expectancy-placement={beside ? "beside" : "inRatingArea"}
            data-expectancy-phase={phase ?? ""}
            data-expectancy-rating={view.locked && view.rating !== null ? String(view.rating) : ""}
            data-expectancy-locked={view.locked ? "true" : "false"}
            data-expectancy-outcome={showOutcome && setup.outcome ? setup.outcome : ""}
            data-expectancy-early={view.earlyPresses}
            data-expectancy-later={view.laterPresses}
        >
            <div className="flex items-start justify-center gap-4">
                <div className={LIGHT_BOX} style={boxStyle} data-expectancy-cue-box="">
                    {showFixation && (fixation ?? <FixationCross />)}
                    {showCue && stimulus}
                </div>
                {beside && (
                    <div className={cn(LIGHT_BOX, "flex-col")} style={boxStyle} data-expectancy-outcome-box="">
                        <div aria-live="polite" className="flex max-w-full flex-col items-center justify-center" data-expectancy-outcome-area="">
                            {outcomeContent}
                        </div>
                    </div>
                )}
            </div>
            <div className="relative grid w-full max-w-[40rem]" data-expectancy-rating-area="">
                {/* own keys: the live scale is a new instance at the rating's onset
                    (its arm time and the group focus start there), never the copy */}
                {showScale ? (
                    <div key="live" ref={liveScaleRef} className="col-start-1 row-start-1" onClickCapture={captureStamp} onKeyDownCapture={captureStamp} onClick={clearStamp} onKeyDown={clearStamp} data-expectancy-scale="">
                        <TimedRatingScale {...scaleProps} selected={!untilAnswer && view.locked ? view.rating : null} onAnswer={onAnswer} onEarlyPress={onEarlyPress} />
                    </div>
                ) : (
                    // the scale's place: the same scale, hidden and inert (its time
                    // bar without a transition)
                    <div key="measure" className="invisible col-start-1 row-start-1 [&_*]:![transition:none]" inert aria-hidden="true" data-expectancy-scale-measure="">
                        <TimedRatingScale {...scaleProps} selected={null} onAnswer={noAnswer} />
                    </div>
                )}
                {!beside && (
                    <div aria-live="polite" className="pointer-events-none absolute inset-0 flex items-stretch justify-center" data-expectancy-outcome-area="">
                        {showOutcome && (
                            <div className={cn(LIGHT_BOX, "max-w-full flex-col")} style={{ width: boxPx }} data-expectancy-outcome-panel="">
                                {outcomeContent}
                            </div>
                        )}
                    </div>
                )}
            </div>
            <span className="sr-only" aria-live="polite" data-expectancy-locked-note="">
                {!untilAnswer && view.locked ? lockedNote : null}
            </span>
        </div>
    )
}
