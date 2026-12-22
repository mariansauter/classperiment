"use client"
// SNARC effect: numbers and space in parity judgments, shown to students as
// "Even or Odd?" (v0.20.2). On a fixed 320 x 140 CSS px light field (#EEEEEE
// in both themes) one digit (1-9 without 5, 64 px IBM Plex Mono SemiBold,
// #111111) appears in every trial: 300 ms empty field, a 16-px cross in the
// middle for 400 ms, then on the frame that hides the cross the digit, which
// stays until the first answer, at most 1500 ms from its frame. Even or odd
// is answered with F (left) or J (right), or with the left or the right
// thumb on two 148 x 80 fields under the field (pointerdown counts); which
// side stands for even follows the part's assignment: part 1 the server's
// firstMapping (random on /try), part 2 the other one. Each part starts with
// 8 practice trials with feedback inside the digit field (one repeat round),
// then 80 trials with feedback only after a wrong, an early or a missing
// answer (500 ms in the reserved feedback line); between the parts a
// self-ended switch screen with the new assignment. One useResponseFields
// over both fields: held keys never answer, a contact begun before the
// digit's frame never answers, a double tap gives one answer, presses during
// the cross are counted only.
//
// Presentation: before every practice, every part and after every pause the
// digit field and both answer fields are scrolled fully into view
// (stageReveal.ts) and 60 frame intervals are measured; the fixation, the
// digit (one frame, so its first frame interval is logged) and the open hold
// run frame-locked (useFrameTiming.ts); the layers are rendered before the
// trial and shown and hidden inside the frame callbacks. From the fixation's
// onset to the trial's end a hidden page (h), a window change (w) or a
// change of the window width, zoom, pinch zoom, orientation or stage (z)
// voids the trial and pauses the run (Resume goes on with the next planned
// trial; in the practice the same trial comes again); an irregular frame
// right after the digit (u) voids it without a pause or feedback. Between
// trials a hidden page or a changed view only pauses. The stage, the field
// row and the fields are touch-action: none, so two resting thumbs never
// zoom. "End task" (EndTaskControl) from the first practice on, during a
// trial after its end; "Skip task" on the start screen. The first fixation
// of part 1 marks the device for the session run (repeatMarker.ts). Plan,
// records and scoring: snarcLogic.ts; numbers: taskMetadata.ts (SNARC_*).
import React, { useCallback, useEffect, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { fitStageLayout } from "@/lib/taskRoom"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { cn } from "@/lib/utils"
import { EndTaskControl, useEndTask } from "./EndTaskControl"
import { getPracticeFeedbackMs, PracticeBadge, PracticeFeedback, PracticeFeedbackAnnouncer, type PracticeFeedbackOutcome } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import { ResponseField } from "./ResponseField"
import type { TaskRunContext } from "./runContext"
import {
    buildSnarcPlan,
    buildSnarcTrialRecord,
    computeSnarcSummary,
    drawSnarcMapping,
    isSnarcEndRecord,
    isSnarcMapping,
    isSnarcPointer,
    isSnarcPointerRun,
    isPracticeSegment,
    mappingOfPart,
    parityOfSide,
    partOfSegment,
    snarcFittedAt,
    snarcPlanDigit,
    snarcPracticeCorrect,
    snarcToken,
    type SnarcAbortPhase,
    type SnarcDigit,
    type SnarcEndRecord,
    type SnarcInputMethod,
    type SnarcInterruption,
    type SnarcMapping,
    type SnarcMeasurement,
    type SnarcRecord,
    type SnarcSegment,
    type SnarcSequenceStep,
    type SnarcSide,
    type SnarcSummary,
    type SnarcTrial
} from "./snarcLogic"
import { waitForAreaVisible } from "./stageReveal"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import { NO_VALUE } from "./summaryFormat"
import {
    SNARC_DIGITS,
    SNARC_GEOMETRY,
    SNARC_MATERIAL_VERSION,
    SNARC_PERSONAL_PLOT,
    SNARC_STAGE,
    SNARC_STRUCTURE,
    SNARC_TASK_VERSION,
    SNARC_TIMING,
    type SnarcSettings
} from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useResponseFields } from "./useResponseFields"
import { fontsReadyFor } from "./useStageFit"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import { numberTag } from "../locale"
import { SNARC_MATERIAL_SPEC } from "./material/neutralSpecs"
import { resolveMaterial } from "./material/resolve"
import { keyLabel } from "@/lib/keys"

const G = SNARC_GEOMETRY
// the two answer fields: F / left, J / right (key names and physical keys)
// keys.ts tokens, matched with keyMode "physicalAlso" (the letter or the physical key)
const FIELD_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["j"]]
const KEY_HINTS = FIELD_KEYS.map(([token]) => keyLabel(token))
const SIDES: readonly SnarcSide[] = ["L", "R"]
// layers start hidden; the frame callbacks show and hide them (React never changes this again)
const HIDDEN: React.CSSProperties = { visibility: "hidden" }
// the digit's baseline: the visible digit centred on y = 70 of the field
const BASELINE_Y = G.CENTRE_Y + (G.CAP_HEIGHT_EM * G.DIGIT_FONT_PX) / 2
// keys that would scroll the page: never while a trial runs
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// a tab or app switch blurs the window just before the page is hidden: a
// trial voided by that blur takes the cause "hidden page" (h) when the page
// hides within this time (h before w at a simultaneous detection)
const BLUR_THEN_HIDDEN_MS = 1000
// the touch rule of the guarded area: no pinch zoom and no double-tap zoom
// from two thumbs resting there; the rest of the page keeps its zoom
const TOUCH_NONE = "touch-none"

type Phase = "START" | "PREPARE" | "TRIAL" | "PRACTICE_END" | "SWITCH" | "PAUSED" | "HOLD" | "THANKS" | "COMPLETE"
type Step = "blank" | "fixation" | "digit" | "feedback"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_END", "SWITCH", "PAUSED"])
// screens that check the room before their button
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_END", "SWITCH", "PAUSED"])

// the value of data-snarc-phase
function hookPhase(phase: Phase, step: Step | null): string {
    switch (phase) {
        case "START": return "start"
        case "PREPARE": return "measure"
        case "TRIAL": return step ?? "blank"
        case "PRACTICE_END": return "practiceEnd"
        case "SWITCH": return "switch"
        case "PAUSED": return "paused"
        case "HOLD": return "hold"
        default: return "done"
    }
}

// the view as the run compares it between trials: window width, pixel ratio, pinch zoom and orientation
function currentView(): StageSnapshot {
    return captureStage(window, { orientation: currentOrientation() })
}

function resolutionQuery(locked: StageSnapshot | null): MediaQueryList | null {
    return locked && typeof window.matchMedia === "function" ? window.matchMedia(`(resolution: ${locked.devicePixelRatio}dppx)`) : null
}

function showLayer(layer: Element | null, visible: boolean) {
    if (layer instanceof SVGElement || layer instanceof HTMLElement) layer.style.visibility = visible ? "visible" : "hidden"
}

function inputMethodOf(method: string): SnarcInputMethod {
    return method === "touch" || method === "pen" || method === "mouse" || method === "assistive" ? method : "key"
}

function blockOf(part: 1 | 2): SnarcSegment {
    return part === 1 ? "block1" : "block2"
}

function practiceOf(part: 1 | 2): SnarcSegment {
    return part === 1 ? "practice1" : "practice2"
}

// --- the stage pieces --------------------------------------------------------------

// the 16-px cross in the middle of the field (two 2-px strokes)
const FixationCross = () => {
    const half = G.FIXATION_SIZE_PX / 2
    return (
        <svg className="absolute left-0 top-0 block" width={G.FIELD_WIDTH_PX} height={G.FIELD_HEIGHT_PX} viewBox={`0 0 ${G.FIELD_WIDTH_PX} ${G.FIELD_HEIGHT_PX}`} aria-hidden="true" focusable="false">
            <line x1={G.CENTRE_X - half} y1={G.CENTRE_Y} x2={G.CENTRE_X + half} y2={G.CENTRE_Y} stroke={G.INK} strokeWidth={G.FIXATION_STROKE_PX} />
            <line x1={G.CENTRE_X} y1={G.CENTRE_Y - half} x2={G.CENTRE_X} y2={G.CENTRE_Y + half} stroke={G.INK} strokeWidth={G.FIXATION_STROKE_PX} />
        </svg>
    )
}

// the digit, centred on x = 160 with its visible height centred on y = 70
const DigitGlyph = ({ digit }: { digit: SnarcDigit | null }) => (
    <svg className="absolute left-0 top-0 block" width={G.FIELD_WIDTH_PX} height={G.FIELD_HEIGHT_PX} viewBox={`0 0 ${G.FIELD_WIDTH_PX} ${G.FIELD_HEIGHT_PX}`} aria-hidden="true" focusable="false">
        <text x={G.CENTRE_X} y={BASELINE_Y} textAnchor="middle" fill={G.INK} className="font-mono" style={{ fontSize: G.DIGIT_FONT_PX, fontWeight: G.DIGIT_WEIGHT }} data-snarc-stimulus="">
            {digit ?? ""}
        </text>
    </svg>
)

// the word of a parity, lower case on purpose ("gerade", not the noun)
const ParityWord = ({ parity }: { parity: "even" | "odd" }) => (parity === "even" ? <span>even</span> : <span>odd</span>)

// the assignment in the device's wording, always left first
const MappingLine = ({ mapping, keyboard }: { mapping: SnarcMapping; keyboard: boolean }) => (
    <p className="text-base font-semibold" data-snarc-mapping-line={mapping}>
        {keyboard
            ? (mapping === "evenLeft"
                ? <span>Left side – key F: even · Right side – key J: odd</span>
                : <span>Left side – key F: odd · Right side – key J: even</span>)
            : (mapping === "evenLeft"
                ? <span>Left field – left thumb: even · Right field – right thumb: odd</span>
                : <span>Left field – left thumb: odd · Right field – right thumb: even</span>)}
    </p>
)

// the two answer fields as a static picture with their labels (screens only)
const FieldPicture = ({ mapping, keyboard }: { mapping: SnarcMapping; keyboard: boolean }) => (
    <div className="flex justify-center gap-4" aria-hidden="true" data-snarc-field-picture={mapping}>
        {SIDES.map((side, index) => (
            <span key={side} className="flex h-14 w-28 flex-col items-center justify-center rounded-xl border-2 border-[#404040] bg-white text-[18px] font-semibold leading-tight text-[#1a1a1a] [forced-color-adjust:none]">
                <ParityWord parity={parityOfSide(side, mapping)} />
                {keyboard && <kbd className="font-mono text-xs font-bold text-[#404040]">{KEY_HINTS[index]}</kbd>}
            </span>
        ))}
    </div>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Even or Odd?</h3>
        {/* the specification's introduction (German: verbatim) */}
        <p className="font-medium">In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.</p>
        <p>One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.</p>
        <p>On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.</p>
        <p>There are 160 trials in all. The whole task takes about 5 minutes.</p>
    </div>
)

// the static example on the instructions page: the digit field with a 7 and
// the two answer fields "left (F)" and "right (J)"; deliberately without a
// parity assignment (half the class starts with the other one)
const PREVIEW_SCALE = 0.75
const PreviewComp = () => {
    const width = G.STAGE_WIDTH_PX
    const height = G.FIELD_HEIGHT_PX + G.GAP_PX + G.ANSWER_HEIGHT_PX
    return (
        <div className="flex w-full flex-col items-center gap-2" data-snarc-preview="">
            <div style={{ width: width * PREVIEW_SCALE, height: height * PREVIEW_SCALE }} aria-hidden="true">
                <div className="origin-top-left [forced-color-adjust:none]" style={{ width, height, transform: `scale(${PREVIEW_SCALE})` }}>
                    <div className="relative" style={{ width: G.FIELD_WIDTH_PX, height: G.FIELD_HEIGHT_PX, background: G.FIELD_BACKGROUND, borderRadius: G.FIELD_RADIUS_PX }}>
                        <DigitGlyph digit={7} />
                    </div>
                    <div className="relative" style={{ width, height: G.ANSWER_HEIGHT_PX, marginTop: G.GAP_PX }}>
                        {SIDES.map((side, index) => (
                            <span
                                key={side}
                                className="absolute top-0 flex items-center justify-center rounded-xl border-2 border-[#404040] bg-white text-[18px] font-semibold text-[#1a1a1a]"
                                style={{ left: G.ANSWER_LEFT_PX[index], width: G.ANSWER_WIDTH_PX, height: G.ANSWER_HEIGHT_PX }}
                            >
                                {side === "L" ? <span>left (F)</span> : <span>right (J)</span>}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
            <p className="text-center text-sm text-muted-foreground">Which side is even and which is odd is shown before each part.</p>
        </div>
    )
}

// --- runner ------------------------------------------------------------------------

interface Presented {
    segment: SnarcSegment
    // 1 or 2 in the practice (the repeat round), 0 in the main part
    round: number
    // 0-based within the segment
    index: number
    digit: SnarcDigit
    mapping: SnarcMapping
}

// the state of the trial on screen (a ref: the frame callbacks and the answer handlers read it)
interface TrialState {
    presentation: number
    // the fixation's first frame came: from here to the end the trial is guarded
    started: boolean
    ended: boolean
    // the digit's frame timestamp t0
    onset: number | null
    // presses during the fixation (ignored, counted)
    early: number
}

function freshTrial(presentation: number): TrialState {
    return { presentation, started: false, ended: false, onset: null, early: 0 }
}

// why the run paused, and whether that voided the trial on screen
interface Pause {
    reason: "hidden" | "geometry" | "notVisible"
    voided: boolean
}

// the feedback after a trial: the practice word (with the reminder after an
// error) inside the digit field, or the main part's line
type Feedback =
    | { kind: "practice"; outcome: PracticeFeedbackOutcome; reminder: "early" | "mapping" | null }
    | { kind: "main"; status: "e" | "a" | "s" }

type TrialEnd =
    | { kind: "answer"; side: SnarcSide; method: SnarcInputMethod; rtMs: number }
    | { kind: "timeout" }
    | { kind: "technical"; cause: SnarcInterruption }

const RunnerComp = ({ assignment, runContext, onComplete }: { config: SnarcSettings; assignment?: Record<string, string>; runContext?: TaskRunContext; onComplete: (records: SnarcRecord[]) => void }) => {
    const locale = useLocale()
    const keyboardLikely = useKeyboardLikely()
    // the whole plan of the run, from one seed drawn at its start; the first
    // assignment from the server (drawn on /try)
    const [plan] = useState(() => buildSnarcPlan(drawSeed()))
    const [firstMapping] = useState<SnarcMapping>(() => (isSnarcMapping(assignment?.firstMapping) ? assignment.firstMapping : drawSnarcMapping()))
    const [uiLanguage] = useState(() => resolveMaterial(SNARC_MATERIAL_SPEC, locale).materialLanguage as "de" | "en")
    const markerKey = repeatMarkerKey("snarc", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const keyGuard = useKeyPressGuard()
    // the end control's stable callbacks (its state object changes with every request)
    const { trialEnded: endTrialEnded, cancel: endCancel, request: endRequest, confirm: endConfirm, stateRef: endStateRef, state: endState } = useEndTask()
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))

    const [phase, setPhase] = useState<Phase>("START")
    const [step, setStep] = useState<Step | null>(null)
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    const [feedback, setFeedback] = useState<Feedback | null>(null)
    const [pause, setPause] = useState<Pause>({ reason: "hidden", voided: true })
    const [segment, setSegment] = useState<SnarcSegment>("practice1")
    const [round, setRound] = useState(1)
    const [practiceScore, setPracticeScore] = useState(0)
    const [practicePointer, setPracticePointer] = useState(false)
    // the key hints show where a keyboard is likely; from the practice on they
    // are frozen per segment (the fields keep their look during a part)
    const [frozenKeys, setFrozenKeys] = useState<boolean | null>(null)
    const keysShown = frozenKeys ?? keyboardLikely
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")

    const recordsRef = useRef<SnarcRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | SnarcSequenceStep | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const trialRef = useRef<TrialState>(freshTrial(0))
    const segmentRef = useRef<SnarcSegment>("practice1")
    const roundRef = useRef(1)
    // the practice rounds begun per assignment (part 1, part 2)
    const practiceRoundsRef = useRef<[number, number]>([0, 0])
    // a practice answer of this round by mouse or pen (the note on the practice-end screen)
    const practicePointerRef = useRef(false)
    const blursRef = useRef(0)
    const sequenceRef = useRef<FrameSequenceHandle<SnarcSequenceStep> | null>(null)
    // what the preparation does: measure the frames or not, then the action
    const prepareRef = useRef<{ measure: boolean; then: () => void }>({ measure: true, then: () => undefined })
    // what Resume on the pause screen does after the new measurement
    const pausedThenRef = useRef<() => void>(() => undefined)
    // what "Keep going" in the end dialog continues with, and whether that is a screen
    const holdThenRef = useRef<() => void>(() => undefined)
    const holdToScreenRef = useRef(false)
    // the view at the end of the last preparation (window width, zoom, pinch zoom, orientation)
    const layoutLockRef = useRef<StageSnapshot | null>(null)
    // the median frame of the last measurement (null: the fallback 1000/60)
    const frameMsRef = useRef<number | null>(null)
    const measurementsRef = useRef<SnarcMeasurement[]>([])
    const markerSetRef = useRef(false)
    const armedAtRef = useRef(0)
    const startedAtRef = useRef(0)
    const finishedRef = useRef(false)
    // the trial a window blur just voided (its cause may still turn into h)
    const blurVoidRef = useRef<{ record: SnarcTrial; at: number } | null>(null)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const wrapperRef = useRef<HTMLDivElement>(null)
    const fieldRef = useRef<HTMLDivElement>(null)
    const fixationRef = useRef<HTMLDivElement>(null)
    const digitRef = useRef<HTMLDivElement>(null)
    const leftFieldRef = useRef<HTMLDivElement>(null)
    const rightFieldRef = useRef<HTMLDivElement>(null)
    const probeBoxRef = useRef<HTMLDivElement>(null)
    // an empty span in the digits' font: the preparation waits for that font
    const fontProbeRef = useRef<HTMLSpanElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)
    const answerRef = useRef<(index: number, method: string, rtMs: number) => void>(() => undefined)
    const earlyPressRef = useRef<() => void>(() => undefined)
    const layoutChangedRef = useRef<() => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    useEffect(() => {
        startedAtRef.current = performance.now()
        armedAtRef.current = performance.now() + SNARC_TIMING.ARM_MS
        // the frame-stamped hooks are written only by the frame callbacks
        const wrapper = wrapperRef.current
        if (wrapper) {
            wrapper.dataset.snarcStatus = ""
            wrapper.dataset.snarcOnset = ""
        }
    }, [])
    useEffect(() => () => wakeLock.release(), [wakeLock])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))
    const onFieldAnswer = useCallback((index: number, method: string, _timeStamp: number, rtMs: number) => answerRef.current(index, method, rtMs), [])
    const onFieldEarly = useCallback(() => earlyPressRef.current(), [])
    const fields = useResponseFields({ keys: FIELD_KEYS, keyMode: "physicalAlso", keyGuard, onAnswer: onFieldAnswer, onEarly: onFieldEarly })

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + SNARC_TIMING.ARM_MS
        setPhase(next)
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    const hideLayers = useCallback(() => {
        for (const layer of [fixationRef.current, digitRef.current]) showLayer(layer, false)
    }, [])

    // the room before a button: the stage and its status line, else the hint
    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeBoxRef.current
            if (!box) return
            setFit(fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, SNARC_STAGE) ? "ok" : "tooSmall")
        }
        check()
        const viewport = window.visualViewport ?? null
        window.addEventListener("resize", check)
        viewport?.addEventListener("resize", check)
        return () => {
            window.removeEventListener("resize", check)
            viewport?.removeEventListener("resize", check)
        }
    }, [fitEnabled, phase])

    const screenButtonReady = fitEnabled && fit === "ok"
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, screenButtonReady])

    // the iOS fallback for two resting thumbs: no pinch gesture starts on the stage
    useEffect(() => {
        const wrapper = wrapperRef.current
        if (!wrapper) return
        const prevent = (event: Event) => event.preventDefault()
        wrapper.addEventListener("gesturestart", prevent, { passive: false })
        return () => wrapper.removeEventListener("gesturestart", prevent)
    }, [])

    const finish = useCallback((outcome: { skipped?: boolean; endedEarly?: boolean; abortPhase?: string | null }) => {
        if (finishedRef.current) return
        finishedRef.current = true
        sequenceRef.current?.stop()
        sequenceRef.current = null
        disarmGuard()
        fields.close()
        wakeLock.release()
        const end: SnarcEndRecord = {
            kind: "end",
            skipped: outcome.skipped === true,
            endedEarly: outcome.endedEarly === true,
            abortPhase: outcome.endedEarly ? ((outcome.abortPhase ?? null) as SnarcAbortPhase | null) : null,
            repeat,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            materialVersion: SNARC_MATERIAL_VERSION,
            firstMapping,
            uiLanguage,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            windowBlurs: blursRef.current,
            durationSec: Math.round((performance.now() - startedAtRef.current) / 1000),
            practiceRounds: [practiceRoundsRef.current[0], practiceRoundsRef.current[1]],
            measurements: measurementsRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [disarmGuard, fields, firstMapping, go, plan, repeat, uiLanguage, wakeLock])

    // a pause without a voided trial: a hidden page, a changed view or an area
    // that could not be shown whole; Resume measures again, then `then`
    const pauseBetween = useCallback((reason: Pause["reason"], then: () => void) => {
        sequenceRef.current?.stop()
        sequenceRef.current = null
        disarmGuard()
        fields.close()
        hideLayers()
        setFeedback(null)
        goStep(null)
        pausedThenRef.current = then
        setPause({ reason, voided: false })
        go("PAUSED")
        // a question to end the task that waited for this trial opens now
        endTrialEnded()
    }, [disarmGuard, endTrialEnded, fields, go, goStep, hideLayers])

    const startTrial = useCallback((trialSegment: SnarcSegment, index: number) => {
        const trialRound = isPracticeSegment(trialSegment) ? roundRef.current : 0
        const digit = snarcPlanDigit(plan, trialSegment, index, trialRound)
        if (digit === null) return
        presentationRef.current += 1
        const presented: Presented = { segment: trialSegment, round: trialRound, index, digit, mapping: mappingOfPart(firstMapping, partOfSegment(trialSegment)) }
        presentedRef.current = presented
        trialRef.current = freshTrial(presentationRef.current)
        sequenceRef.current?.stop()
        sequenceRef.current = null
        fields.close()
        hideLayers()
        setCurrent(presented)
        setFeedback(null)
        goStep("blank")
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [fields, firstMapping, go, goStep, hideLayers, plan])

    // where the next step would begin: never on a hidden page (the pause
    // screen first), and not while "End task" waits (its question opens now;
    // "Keep going" takes this step; a screen needs no new reveal)
    const proceed = useCallback((action: () => void, toScreen = false) => {
        if (document.hidden && !toScreen) {
            pauseBetween("hidden", action)
            return
        }
        if (endTrialEnded()) {
            holdThenRef.current = action
            holdToScreenRef.current = toScreen
            goStep(null)
            go("HOLD")
            return
        }
        action()
    }, [endTrialEnded, go, goStep, pauseBetween])

    // after a trial: the next one, the practice end, the switch screen or the end
    const advance = useCallback((presented: Presented) => {
        const next = presented.index + 1
        const part = partOfSegment(presented.segment)
        if (isPracticeSegment(presented.segment)) {
            if (next < SNARC_STRUCTURE.PRACTICE_TRIALS) {
                proceed(() => startTrial(presented.segment, next))
                return
            }
            const trials = recordsRef.current.filter((record): record is SnarcTrial => !isSnarcEndRecord(record))
            setPracticeScore(snarcPracticeCorrect(trials, part, presented.round))
            setPracticePointer(practicePointerRef.current)
            // the frame's practice label goes off now
            reportPracticeEnded()
            proceed(() => {
                goStep(null)
                go("PRACTICE_END")
            }, true)
            return
        }
        if (next < SNARC_STRUCTURE.TRIALS_PER_PART) {
            proceed(() => startTrial(presented.segment, next))
            return
        }
        if (part === 1) {
            proceed(() => {
                goStep(null)
                go("SWITCH")
            }, true)
            return
        }
        // the run ends here anyway: a waiting end request is moot
        endCancel()
        wakeLock.release()
        goStep(null)
        go("THANKS")
    }, [endCancel, go, goStep, proceed, startTrial, wakeLock])

    // one trial ends: an answer, the time limit, or an interruption from the fixation's onset on
    const finishTrial = useCallback((end: TrialEnd) => {
        const presented = presentedRef.current
        const trial = trialRef.current
        if (!presented || trial.ended || trial.presentation !== presentationRef.current) return
        trial.ended = true
        const sequence = sequenceRef.current
        sequence?.stop()
        sequenceRef.current = null
        disarmGuard()
        fields.close()
        hideLayers()
        const record = buildSnarcTrialRecord({
            segment: presented.segment,
            round: presented.round,
            index: presented.index,
            digit: presented.digit,
            mapping: presented.mapping,
            answer: end.kind === "answer" ? { side: end.side, method: end.method, rtMs: end.rtMs } : null,
            interruption: end.kind === "technical" ? end.cause : null,
            log: sequence?.log() ?? { onsets: {}, intervals: {} },
            frameMs: frameMsRef.current,
            earlyPresses: trial.early
        })
        recordsRef.current = [...recordsRef.current, record]
        const wrapper = wrapperRef.current
        if (wrapper) {
            wrapper.dataset.snarcStatus = record.status
            wrapper.dataset.snarcLastToken = snarcToken(record)
            wrapper.dataset.snarcLastRt = record.rtMs === null ? "" : String(record.rtMs)
            wrapper.dataset.snarcLastEarly = String(record.earlyPresses)
            wrapper.dataset.snarcLastInterval = record.digitIntervalMs === null ? "" : String(record.digitIntervalMs)
            // when the trial ended (the empty interval of the next one is measured from here)
            wrapper.dataset.snarcEndedAt = performance.now().toFixed(1)
        }
        const practice = isPracticeSegment(presented.segment)
        if (practice && end.kind === "answer" && isSnarcPointer(end.method)) practicePointerRef.current = true
        if (!practice) {
            const done = recordsRef.current.filter((entry) => !isSnarcEndRecord(entry) && !entry.isPractice).length
            reportTaskProgress(done, SNARC_STRUCTURE.MAIN_TRIALS)
        }
        if (end.kind === "technical") {
            blurVoidRef.current = end.cause === "w" ? { record, at: performance.now() } : null
            // the practice trial comes again; in the main part the next planned trial follows
            pausedThenRef.current = practice ? () => startTrial(presented.segment, presented.index) : () => advance(presented)
            setFeedback(null)
            goStep(null)
            setPause({ reason: end.cause === "z" ? "geometry" : "hidden", voided: true })
            go("PAUSED")
            // a question to end the task that waited for this trial opens now
            endTrialEnded()
            return
        }
        const status = record.status
        if (practice) {
            // an irregular frame: no feedback, the next trial
            if (status === "u") {
                advance(presented)
                return
            }
            const outcome: PracticeFeedbackOutcome = status === "v" ? "correct" : status === "s" ? "timeout" : "wrong"
            setFeedback({ kind: "practice", outcome, reminder: status === "a" ? "early" : status === "e" ? "mapping" : null })
            goStep("feedback")
            return
        }
        if (status === "e" || status === "a" || status === "s") {
            setFeedback({ kind: "main", status })
            goStep("feedback")
            return
        }
        advance(presented)
    }, [advance, disarmGuard, endTrialEnded, fields, go, goStep, hideLayers, startTrial])

    // the trial's frames, after the empty interval
    const runSequence = useCallback(() => {
        const presented = presentedRef.current
        const wrapper = wrapperRef.current
        if (!presented || !wrapper || phaseRef.current !== "TRIAL") return
        // a view that changed since the last preparation without an event: pause first
        const locked = layoutLockRef.current
        if (locked && compareStage(locked, currentView()) !== null) {
            layoutChangedRef.current()
            return
        }
        if (document.hidden) {
            pauseBetween("hidden", () => startTrial(presented.segment, presented.index))
            return
        }
        const presentation = trialRef.current.presentation
        const live = () => trialRef.current.presentation === presentation && !trialRef.current.ended
        const steps: FrameSequenceStep<SnarcSequenceStep>[] = [
            {
                id: "fixation",
                durationMs: SNARC_TIMING.FIXATION_MS,
                enter: (timestamp) => {
                    if (!live()) return
                    trialRef.current.started = true
                    wrapper.dataset.snarcStatus = ""
                    wrapper.dataset.snarcOnset = ""
                    wrapper.dataset.snarcFixationOnset = timestamp.toFixed(1)
                    wrapper.dataset.snarcPhase = "fixation"
                    showLayer(fixationRef.current, true)
                    // from here to the trial's end the page and the stage must not change
                    armGuard({ element: wrapper, orientation: true })
                    // the first fixation of part 1: later starts in this session run are repeats
                    if (presented.segment === "block1" && !markerSetRef.current) {
                        markerSetRef.current = true
                        setRepeatMarker(markerKey)
                    }
                }
            },
            {
                id: "digit",
                // one frame, so that the digit's first frame interval is logged
                frames: 1,
                enter: (timestamp) => {
                    if (!live()) return
                    // the cross goes on the frame that shows the digit
                    showLayer(fixationRef.current, false)
                    showLayer(digitRef.current, true)
                    trialRef.current.onset = timestamp
                    wrapper.dataset.snarcOnset = timestamp.toFixed(1)
                    wrapper.dataset.snarcPhase = "digit"
                    // an answer stamped before t0 + 1501 is reported; the rounded RT decides
                    fields.open(timestamp, { closesAt: timestamp + SNARC_TIMING.RESPONSE_LIMIT_MS + 1 })
                }
            },
            { id: "hold", enter: () => undefined }
        ]
        sequenceRef.current = startSequence(steps, frameMsRef.current ?? 1000 / 60, (id) => {
            if (!live()) return
            stepRef.current = id
            if (id === "fixation" || id === "digit") setStep(id)
        })
    }, [armGuard, fields, markerKey, pauseBetween, startSequence, startTrial])

    // the empty interval before every trial, then the frames
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "blank") return
        const timer = window.setTimeout(() => {
            if (phaseRef.current === "TRIAL" && stepRef.current === "blank") runSequence()
        }, SNARC_TIMING.BLANK_MS)
        return () => window.clearTimeout(timer)
    }, [phase, presentation, runSequence, step])

    // the time limit of the digit, from its frame-stamped onset
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "digit") return
        let timer = 0
        const onset = trialRef.current.onset ?? performance.now()
        const arm = () => {
            if (trialRef.current.ended) return
            const elapsed = performance.now() - onset
            if (elapsed >= SNARC_TIMING.RESPONSE_LIMIT_MS) {
                finishTrial(document.hidden ? { kind: "technical", cause: "h" } : { kind: "timeout" })
                return
            }
            timer = window.setTimeout(arm, SNARC_TIMING.RESPONSE_LIMIT_MS - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [finishTrial, phase, presentation, step])

    // the feedback, then the next trial
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "feedback" || feedback === null) return
        const presented = presentedRef.current
        if (!presented) return
        const duration = feedback.kind === "practice" ? getPracticeFeedbackMs(feedback.outcome) : SNARC_TIMING.MAIN_FEEDBACK_MS
        const timer = window.setTimeout(() => {
            if (phaseRef.current !== "TRIAL" || stepRef.current !== "feedback") return
            setFeedback(null)
            advance(presented)
        }, duration)
        return () => window.clearTimeout(timer)
    }, [advance, feedback, phase, presentation, step])

    // the closing line, then the result
    useEffect(() => {
        if (phase !== "THANKS") return
        const timer = window.setTimeout(() => finish({}), SNARC_TIMING.THANKS_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase])

    // the stage guard's report (from the fixation's onset to the trial's end)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        const trial = trialRef.current
        if (phaseRef.current !== "TRIAL" || !trial.started || trial.ended) return
        finishTrial({ kind: "technical", cause: reason === "hidden" ? "h" : "z" })
    }, [finishTrial])

    // The answers (useResponseFields: the first fresh press from the digit's
    // frame) and the presses before it: during the cross they are counted
    // only (also one stamped before t0 that arrives after the digit's frame);
    // presses in the empty interval, during the feedback and on the screens
    // are neither answers nor counted
    const answer = useCallback((index: number, method: string, rtMs: number) => {
        const trial = trialRef.current
        if (phaseRef.current !== "TRIAL" || !trial.started || trial.ended) return
        const now = stepRef.current
        if (now !== "digit" && now !== "hold") return
        finishTrial({ kind: "answer", side: SIDES[index] ?? "L", method: inputMethodOf(method), rtMs })
    }, [finishTrial])
    useEffect(() => {
        interruptRef.current = interrupt
        answerRef.current = answer
        earlyPressRef.current = () => {
            const trial = trialRef.current
            if (phaseRef.current !== "TRIAL" || !trial.started || trial.ended) return
            const now = stepRef.current
            if (now === "fixation" || now === "digit" || now === "hold") trial.early += 1
        }
    }, [answer, interrupt])

    // A hidden page: from the fixation's onset to the trial's end the stage
    // guard voids the trial (h); during the preparation, the empty interval or
    // the feedback the run only pauses (nothing voided); on the screens it
    // changes nothing. A blur just before (a tab or app switch) turns its
    // voided trial into h.
    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) {
                wakeLock.renew()
                return
            }
            const blurred = blurVoidRef.current
            blurVoidRef.current = null
            if (blurred && phaseRef.current === "PAUSED" && performance.now() - blurred.at <= BLUR_THEN_HIDDEN_MS) {
                const relabelled: SnarcTrial = { ...blurred.record, status: "h" }
                recordsRef.current = recordsRef.current.map((record) => (record === blurred.record ? relabelled : record))
                if (wrapperRef.current) {
                    wrapperRef.current.dataset.snarcStatus = "h"
                    wrapperRef.current.dataset.snarcLastToken = snarcToken(relabelled)
                }
                return
            }
            const now = phaseRef.current
            if (now === "PREPARE") {
                cancelMeasure()
                pauseBetween("hidden", prepareRef.current.then)
                return
            }
            if (now !== "TRIAL") return
            const trial = trialRef.current
            const presented = presentedRef.current
            if (!presented || (trial.started && !trial.ended)) return
            pauseBetween("hidden", trial.ended ? () => advance(presented) : () => startTrial(presented.segment, presented.index))
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [advance, cancelMeasure, pauseBetween, startTrial, wakeLock])

    // a window blur: during a trial it voids the trial (w); outside a trial it is only counted
    useEffect(() => {
        const onBlur = (event: FocusEvent) => {
            if (event.target !== window) return
            const now = phaseRef.current
            const trial = trialRef.current
            if (now === "TRIAL" && trial.started && !trial.ended) {
                finishTrial({ kind: "technical", cause: "w" })
                return
            }
            if (now === "PREPARE" || now === "TRIAL" || now === "PRACTICE_END" || now === "SWITCH" || now === "HOLD") blursRef.current += 1
        }
        window.addEventListener("blur", onBlur)
        return () => window.removeEventListener("blur", onBlur)
    }, [finishTrial])

    // Another window width, orientation, zoom or pinch zoom between trials
    // (the empty interval, the feedback, the preparation) pauses without
    // voiding anything; from the fixation's onset to the end the stage guard decides.
    const pauseForLayout = useCallback(() => {
        const now = phaseRef.current
        if (now === "PREPARE") {
            cancelMeasure()
            pauseBetween("geometry", prepareRef.current.then)
            return
        }
        if (now !== "TRIAL") return
        const trial = trialRef.current
        const presented = presentedRef.current
        if (!presented || (trial.started && !trial.ended)) return
        pauseBetween("geometry", trial.ended ? () => advance(presented) : () => startTrial(presented.segment, presented.index))
    }, [advance, cancelMeasure, pauseBetween, startTrial])
    useEffect(() => {
        layoutChangedRef.current = pauseForLayout
    }, [pauseForLayout])
    const watchLayout = phase === "TRIAL" || phase === "PREPARE"
    useEffect(() => {
        if (!watchLayout) return
        const check = () => {
            const locked = layoutLockRef.current
            if (locked && compareStage(locked, currentView()) !== null) layoutChangedRef.current()
        }
        const screenOrientation = typeof screen !== "undefined" ? screen.orientation ?? null : null
        const viewport = window.visualViewport ?? null
        const resolution = resolutionQuery(layoutLockRef.current)
        window.addEventListener("resize", check)
        window.addEventListener("orientationchange", check)
        screenOrientation?.addEventListener("change", check)
        viewport?.addEventListener("resize", check)
        resolution?.addEventListener("change", check)
        return () => {
            window.removeEventListener("resize", check)
            window.removeEventListener("orientationchange", check)
            screenOrientation?.removeEventListener("change", check)
            viewport?.removeEventListener("resize", check)
            resolution?.removeEventListener("change", check)
        }
    }, [watchLayout])

    // The preparation before every practice and every part, after every pause
    // and after "Keep going": the digits' font, the digit field and both
    // answer fields fully into view (stageReveal), then, where asked, the
    // frame measurement (60 intervals; once more without a plausible median,
    // then 1000/60 ms), then the action
    useEffect(() => {
        if (phase !== "PREPARE") return
        let cancelled = false
        const run = async () => {
            // the digits' font (IBM Plex Mono comes with display: swap): a fallback font would show other digit shapes
            if (fontProbeRef.current) await fontsReadyFor(fontProbeRef.current, [G.DIGIT_FONT_PX], G.DIGIT_WEIGHT)
            if (cancelled || phaseRef.current !== "PREPARE") return
            const field = fieldRef.current
            const visible = field ? await waitForAreaVisible(field, { also: [leftFieldRef.current, rightFieldRef.current] }) : false
            if (cancelled || phaseRef.current !== "PREPARE") return
            const pending = prepareRef.current
            if (!visible) {
                if (document.hidden) return
                pauseBetween("notVisible", pending.then)
                return
            }
            layoutLockRef.current = currentView()
            if (pending.measure) {
                let result = await measure()
                // a page hidden meanwhile gives no plausible median: once more
                if (!cancelled && result.frameMs === null) result = await measure()
                if (cancelled || phaseRef.current !== "PREPARE") return
                frameMsRef.current = result.frameMs
                measurementsRef.current = [...measurementsRef.current, {
                    segment: segmentRef.current,
                    frameMs: result.frameMs === null ? null : Number(result.frameMs.toFixed(3))
                }]
                if (rootRef.current) rootRef.current.dataset.snarcFrameMs = result.frameMs === null ? "x" : result.frameMs.toFixed(3)
                prepareRef.current = { ...pending, measure: false }
            }
            // a question to end the task opened meanwhile: it is answered first
            proceed(pending.then)
        }
        void run()
        return () => {
            cancelled = true
            cancelMeasure()
        }
    }, [cancelMeasure, measure, pauseBetween, phase, proceed])

    // every keydown goes through the answer fields (the single caller of the
    // key-press guard); F and J answer only while the digit is open
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (finishedRef.current) return
            fields.onKeyDown(event)
            if (phaseRef.current === "TRIAL" && SCROLL_KEYS.has(event.key)) event.preventDefault()
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [fields])

    // --- the buttons of the screens ---------------------------------------------

    const beginSegment = (next: SnarcSegment, nextRound = 1) => {
        if (!isArmed() || fit !== "ok" || endStateRef.current.open) return
        segmentRef.current = next
        roundRef.current = nextRound
        setSegment(next)
        setRound(nextRound)
        setFrozenKeys(keyboardLikely)
        if (isPracticeSegment(next)) {
            const part = partOfSegment(next)
            practiceRoundsRef.current[part - 1] = Math.max(practiceRoundsRef.current[part - 1], nextRound)
            practicePointerRef.current = false
        } else {
            reportTaskProgress(next === "block1" ? 0 : SNARC_STRUCTURE.TRIALS_PER_PART, SNARC_STRUCTURE.MAIN_TRIALS)
        }
        prepareRef.current = { measure: true, then: () => startTrial(next, 0) }
        go("PREPARE")
    }
    const onStartPractice = () => {
        if (!isArmed() || fit !== "ok") return
        wakeLock.request()
        beginSegment("practice1", 1)
    }
    const onSkip = () => {
        if (!isArmed()) return
        finish({ skipped: true })
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || fit !== "ok" || endStateRef.current.open) return
        wakeLock.renew()
        prepareRef.current = { measure: true, then: pausedThenRef.current }
        go("PREPARE")
    }
    // the part of the run "End task" belongs to
    const abortPhase = (): SnarcAbortPhase => {
        const now = phaseRef.current
        if (now === "SWITCH") return "switch"
        return segmentRef.current
    }
    const onEndRequest = () => {
        const now = phaseRef.current
        const trial = trialRef.current
        if (now === "TRIAL" && stepRef.current === "blank" && !trial.started) {
            // between two trials: the question opens now, the trial waits
            sequenceRef.current?.stop()
            sequenceRef.current = null
            const presented = presentedRef.current
            endRequest(false, abortPhase())
            if (presented) {
                holdThenRef.current = () => startTrial(presented.segment, presented.index)
                holdToScreenRef.current = false
                goStep(null)
                go("HOLD")
            }
            return
        }
        endRequest(now === "TRIAL", abortPhase())
    }
    const onEndCancel = () => {
        endCancel()
        if (phaseRef.current !== "HOLD") return
        if (holdToScreenRef.current) {
            holdToScreenRef.current = false
            holdThenRef.current()
            return
        }
        // the question may have scrolled the page: the stage comes back into view first
        prepareRef.current = { measure: false, then: holdThenRef.current }
        go("PREPARE")
    }
    const onEndConfirm = () => {
        endConfirm()
        finish({ endedEarly: true, abortPhase: endStateRef.current.phase })
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const part = partOfSegment(segment)
    const segmentMapping = mappingOfPart(firstMapping, part)
    const onStage = phase === "PREPARE" || phase === "TRIAL" || phase === "HOLD"
    const practicePart = isPracticeSegment(segment) && (phase === "PREPARE" || phase === "TRIAL" || phase === "PAUSED" || phase === "HOLD")
    // the trial on screen (or the one just ended, while the end question or a pause waits)
    const inRun = phase === "TRIAL" || phase === "HOLD" || (phase === "PAUSED" && current !== null)
    const buttonsDisabled = endState.open
    const endHidden = phase === "START" || phase === "THANKS"
    const practiceFeedback = phase === "TRIAL" && step === "feedback" && feedback?.kind === "practice" ? feedback : null
    const mainFeedback = phase === "TRIAL" && step === "feedback" && feedback?.kind === "main" ? feedback : null
    // the reminder after a wrong practice answer: the part's assignment, left first
    const reminder = practiceFeedback?.reminder === "early"
        ? "Too early – wait until the digit appears."
        : practiceFeedback?.reminder === "mapping"
            ? (segmentMapping === "evenLeft" ? "Left: even · Right: odd" : "Left: odd · Right: even")
            : undefined

    // the progress line: the trial on screen, or "Get ready" during the preparation
    const progress = phase === "PREPARE"
        ? <span>Get ready …</span>
        : inRun && current
            ? (isPracticeSegment(current.segment)
                // one inline run: a flex item would drop the spaces at its edges
                ? <span><span>Practice · trial </span>{current.index + 1}<span> of 8</span></span>
                : <span><span>Part </span>{partOfSegment(current.segment)}<span> of 2 · trial </span>{current.index + 1}<span> of 80</span></span>)
            : null

    const mainFeedbackText = mainFeedback
        ? (mainFeedback.status === "e" ? <span>Wrong</span> : mainFeedback.status === "a" ? <span>Too early</span> : <span>Too slow</span>)
        : null

    const endControl = (
        <EndTaskControl
            label={<span>End task</span>}
            question={<span>End the task? Your answers so far will then not count towards the class result.</span>}
            continueLabel={<span>Keep going</span>}
            confirmLabel={<span>End</span>}
            pendingNote={<span>The question about ending appears after this trial.</span>}
            state={endState}
            onRequest={onEndRequest}
            onCancel={onEndCancel}
            onConfirm={onEndConfirm}
            keyGuard={keyGuard}
            hidden={endHidden}
            className="mt-8"
        />
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px stage; a narrower one gets the
        // room notice (SNARC_STAGE). The texts keep a padding of their own
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center sm:mx-0 sm:w-full"
            data-snarc-root=""
            data-snarc-seed={plan.seed}
            data-snarc-first-mapping={firstMapping}
            data-snarc-round={round}
            data-snarc-repeat={repeat ? "yes" : "no"}
            data-snarc-fit={fitEnabled ? fit : undefined}
            data-snarc-ui-language={uiLanguage}
        >
            {practicePart && <PracticeBadge />}

            {/* the stage: the status line, the digit field, the feedback line
                and the two answer fields (288 px); touch-action none, so two
                resting thumbs never zoom; hidden on the screens between */}
            <div
                ref={wrapperRef}
                hidden={!onStage}
                className={cn("relative shrink-0 select-none [-webkit-touch-callout:none]", TOUCH_NONE)}
                style={{ width: G.STAGE_WIDTH_PX, height: SNARC_STAGE.height }}
                data-snarc-stage=""
                data-snarc-phase={hookPhase(phase, step)}
                data-snarc-segment={segment}
                data-snarc-mapping={segmentMapping}
                data-snarc-trial={inRun && current ? current.index + 1 : undefined}
                data-snarc-digit={inRun && current ? current.digit : undefined}
                data-snarc-paused={phase === "PAUSED" ? pause.reason : ""}
                data-snarc-voided={phase === "PAUSED" ? (pause.voided ? "yes" : "no") : undefined}
            >
                <div role="status" className="flex items-center justify-center text-sm font-medium text-muted-foreground" style={{ height: G.STATUS_HEIGHT_PX }} data-snarc-progress="">
                    {progress}
                </div>
                <div
                    ref={fieldRef}
                    className="relative overflow-hidden [forced-color-adjust:none]"
                    style={{ width: G.FIELD_WIDTH_PX, height: G.FIELD_HEIGHT_PX, marginTop: G.GAP_PX, background: G.FIELD_BACKGROUND, borderRadius: G.FIELD_RADIUS_PX }}
                    data-snarc-digit-field=""
                >
                    <span ref={fontProbeRef} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 font-mono" />
                    <div ref={fixationRef} style={HIDDEN} aria-hidden="true" data-snarc-layer="fixation"><FixationCross /></div>
                    <div ref={digitRef} style={HIDDEN} aria-hidden="true" data-snarc-layer="digit"><DigitGlyph digit={current?.digit ?? null} /></div>
                    {/* the practice feedback in place of the digit; the reminder takes the field's ink */}
                    {practiceFeedback && (
                        <div className="absolute inset-0 flex items-center justify-center px-2" style={{ color: G.INK }} data-snarc-practice-feedback={practiceFeedback.outcome}>
                            <PracticeFeedback outcome={practiceFeedback.outcome} reminder={reminder} />
                        </div>
                    )}
                </div>
                {/* the reserved feedback line of the main part (no layout shift) */}
                <div
                    className="flex items-center justify-center"
                    style={{ width: G.STAGE_WIDTH_PX, height: G.FEEDBACK_HEIGHT_PX, marginTop: G.GAP_PX }}
                    data-snarc-feedback-line=""
                    data-snarc-feedback={mainFeedback ? mainFeedback.status : ""}
                >
                    {mainFeedbackText && (
                        <span aria-hidden="true" className="flex h-6 items-center rounded-md border bg-white px-2.5 font-semibold [forced-color-adjust:none]" style={{ fontSize: G.FEEDBACK_FONT_PX, color: G.INK, borderColor: "#BDBDBD", borderRadius: 6 }}>
                            {mainFeedbackText}
                        </span>
                    )}
                </div>
                {/* the two answer fields: left and right, labelled with the part's assignment */}
                <div className={cn("relative", TOUCH_NONE)} style={{ width: G.STAGE_WIDTH_PX, height: G.ANSWER_HEIGHT_PX, marginTop: G.GAP_PX }} data-snarc-fields="">
                    {SIDES.map((side, index) => (
                        <div
                            key={side}
                            ref={index === 0 ? leftFieldRef : rightFieldRef}
                            className={cn("absolute top-0", TOUCH_NONE)}
                            style={{ left: G.ANSWER_LEFT_PX[index], width: G.ANSWER_WIDTH_PX, height: G.ANSWER_HEIGHT_PX }}
                            data-snarc-field={side === "L" ? "left" : "right"}
                        >
                            <ResponseField
                                {...fields.fieldProps(index)}
                                label={<ParityWord parity={parityOfSide(side, segmentMapping)} />}
                                keyHint={KEY_HINTS[index]}
                                showKeyHint={keysShown}
                                className={cn("h-full w-full text-[18px]", TOUCH_NONE)}
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* announced, not shown twice: the practice feedback and the main part's line */}
            <PracticeFeedbackAnnouncer outcome={practiceFeedback?.outcome ?? null} reminder={reminder} />
            <div role="status" aria-live="polite" className="sr-only" data-snarc-live="">
                {mainFeedbackText}
            </div>

            {phase === "START" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-snarc-start="">
                    <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Part 1 of 2</p>
                    <MappingLine mapping={firstMapping} keyboard={keyboardLikely} />
                    <FieldPicture mapping={firstMapping} keyboard={keyboardLikely} />
                    <p className="text-base">Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onStartPractice} data-snarc-start-practice="">Start practice</Button>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-snarc-skip="">Skip task</Button>
                    </div>
                </div>
            )}

            {phase === "PRACTICE_END" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-snarc-practice-end={round}>
                    <p className="text-base font-semibold">
                        <span>Practice is over: </span>{practiceScore}<span> of 8 correct. Part </span>{part}<span> of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.</span>
                    </p>
                    <FieldPicture mapping={segmentMapping} keyboard={keysShown} />
                    {practicePointer && <p className="text-sm text-foreground/85" data-snarc-mouse-note=""><span>Please answer with the keys F and J, not with the mouse.</span></p>}
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && (
                        <div className="flex flex-wrap justify-center gap-3">
                            <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment(blockOf(part))} data-snarc-start-part={part}>
                                {part === 1 ? <span>Start part 1</span> : <span>Start part 2</span>}
                            </Button>
                            {round === 1 && <Button size="lg" variant="outline" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment(practiceOf(part), 2)} data-snarc-repeat-practice="">Repeat practice</Button>}
                        </div>
                    )}
                </div>
            )}

            {phase === "SWITCH" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-snarc-switch="">
                    <p className="text-base font-semibold">Part 1 is done – take a short break. Now the assignment switches:</p>
                    <MappingLine mapping={mappingOfPart(firstMapping, 2)} keyboard={keyboardLikely} />
                    <FieldPicture mapping={mappingOfPart(firstMapping, 2)} keyboard={keyboardLikely} />
                    <p className="text-base">You first practise 8 trials with feedback again.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("practice2", 1)} data-snarc-start-practice="">Start practice</Button>}
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-3 px-2 text-center" data-snarc-pause="">
                    <p role="status" className="text-base font-semibold">
                        <span>The task is paused.</span>
                        {pause.voided && <>{" "}<span>The last trial does not count.</span></>}
                    </p>
                    {pause.reason === "notVisible" && <p className="text-sm text-foreground/85"><span>Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.</span></p>}
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={onResume} data-snarc-resume="">Resume</Button>}
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="mt-2 max-w-xl px-2 text-center text-lg font-semibold">Done – thank you!</p>
            )}

            {/* below the stage, never between or beside the fields */}
            {endControl}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeBoxRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-snarc-probe-box="" />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

function isValue(value: number | null | undefined): value is number {
    return typeof value === "number" && Number.isFinite(value)
}

// a number in the page's language (German: decimal comma) with a fixed
// number of decimals, rounded as the class card rounds it (Intl.NumberFormat:
// half away from zero on the value's shortest decimal form, so a stored
// slope of -0.35 reads -0.4 on the tile, in the sentence and on the card);
// the sign apart: 0 when the shown digits are all zero
function snarcNumberParts(value: number, locale: string, decimals: number): { text: string; sign: -1 | 0 | 1 } {
    const text = new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: false }).format(Math.abs(value))
    const sign = Number(text.replace(",", ".")) === 0 ? 0 : value < 0 ? -1 : 1
    return { text, sign }
}

// signed: + or − (none on a value that rounds to zero)
function formatSnarcNumber(value: number, locale: string, decimals: number, signed = false): string {
    const { text, sign } = snarcNumberParts(value, locale, decimals)
    if (sign === 0) return text
    return `${sign < 0 ? "−" : signed ? "+" : ""}${text}`
}

// a missing value: the dash, read as "missing"
const MissingValue = () => (
    <><span aria-hidden="true">{NO_VALUE}</span><span className="sr-only">missing</span></>
)

const TileValue = ({ value, decimals, signed, locale }: { value: number | null | undefined; decimals: number; signed?: boolean; locale: string }) => (
    isValue(value) ? <>{formatSnarcNumber(value, locale, decimals, signed)}</> : <MissingValue />
)

// The personal figure (320 x 220): the eight right-minus-left differences
// as dots at their digit (1 at x = 44 ... 9 at x = 308, no dot at 5), the
// fitted line from 1 to 9 and the dashed zero line; the value axis symmetric
// around 0 (y = 98) up to R = 20 * ceil(max(40, |dRT|, |line ends|) / 20)
const PersonalFigure = ({ summary, locale }: { summary: SnarcSummary; locale: string }) => {
    const P = SNARC_PERSONAL_PLOT
    const drt = [summary.drt1, summary.drt2, summary.drt3, summary.drt4, summary.drt6, summary.drt7, summary.drt8, summary.drt9]
    if (!drt.every(isValue) || !isValue(summary.snarcSlope)) return null
    const values = drt as number[]
    const ends = [snarcFittedAt(values, 1), snarcFittedAt(values, 9)]
    const largest = Math.max(P.MIN_RANGE_MS, ...values.map(Math.abs), ...ends.map(Math.abs))
    const range = P.RANGE_STEP_MS * Math.ceil(largest / P.RANGE_STEP_MS)
    const half = (P.BOTTOM - P.TOP) / 2
    const x = (digit: number) => P.LEFT + P.STEP_X * (digit - 1)
    const y = (value: number) => P.ZERO_Y - (value / range) * half
    const ticks = [-range, -range / 2, 0, range / 2, range]
    const slopeText = formatSnarcNumber(summary.snarcSlope, locale, 1, true)
    return (
        <figure className="space-y-1.5" data-snarc-own-figure="">
            <svg
                viewBox={`0 0 ${P.WIDTH} ${P.HEIGHT}`}
                className="h-auto w-full max-w-[320px] text-foreground"
                role="img"
                aria-label={`Right-minus-left difference by digit with the fitted line, slope ${slopeText}\u00a0ms per number step`}
                data-snarc-range={range}
            >
                <text x={0} y={P.Y_TITLE_Y} fontSize="12" fill="currentColor" fillOpacity="0.75">right minus left (ms)</text>
                <line x1={P.LEFT} x2={P.LEFT} y1={P.TOP} y2={P.BOTTOM} stroke="currentColor" strokeOpacity={0.35} />
                {ticks.map((tick) => (
                    <g key={tick}>
                        <line x1={P.LEFT - 3} x2={P.LEFT} y1={y(tick)} y2={y(tick)} stroke="currentColor" strokeOpacity={0.35} />
                        <text x={P.Y_LABEL_X} y={y(tick) + 4} textAnchor="end" fontSize="12" fill="currentColor" fillOpacity="0.75">{formatSnarcNumber(tick, locale, 0)}</text>
                    </g>
                ))}
                <line x1={P.LEFT} x2={P.RIGHT} y1={P.ZERO_Y} y2={P.ZERO_Y} stroke="currentColor" strokeOpacity={0.55} strokeWidth={1} strokeDasharray="4 3" data-snarc-zero-line="" />
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                    <g key={digit}>
                        <line x1={x(digit)} x2={x(digit)} y1={P.BOTTOM} y2={P.BOTTOM + 4} stroke="currentColor" strokeOpacity={0.35} />
                        <text x={x(digit)} y={P.TICK_Y} textAnchor="middle" fontSize="12" fill="currentColor" fillOpacity="0.75">{digit}</text>
                    </g>
                ))}
                <line x1={x(1)} y1={y(ends[0])} x2={x(9)} y2={y(ends[1])} stroke="currentColor" strokeWidth={P.LINE_WIDTH} data-snarc-fit-line="" />
                {SNARC_DIGITS.map((digit, index) => (
                    <circle key={digit} cx={x(digit)} cy={y(values[index])} r={P.DOT_RADIUS} fill="currentColor" data-snarc-own-point={digit} />
                ))}
                <text x={(P.LEFT + P.RIGHT) / 2} y={P.AXIS_TITLE_Y} textAnchor="middle" fontSize="12" fill="currentColor" fillOpacity="0.75">Digit</text>
            </svg>
            <figcaption className="text-xs text-muted-foreground"><span>Above 0: faster on the left · below 0: faster on the right</span></figcaption>
        </figure>
    )
}

const SummaryComp = ({ summary, shared }: { summary: SnarcSummary; shared?: boolean }) => {
    const locale = useLocale()
    const pointerRun = isSnarcPointerRun(summary as unknown as Record<string, unknown>)
    const slope = summary.snarcSlope
    // the shown slope (one decimal, rounded as on the tile and the class card) picks the sentence
    const shown = isValue(slope) ? snarcNumberParts(slope, locale, 1) : null
    const amount = shown !== null ? shown.text : ""
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">SNARC effect: numbers and space in parity judgments</p>
            {summary.skipped ? (
                // "counted" only where the run is shared with a class (not on /try)
                <p className="text-sm leading-relaxed text-foreground/85" data-snarc-personal="skipped"><span>You skipped the task.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : summary.endedEarly ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-snarc-personal="endedEarly"><span>You ended the task early. This round gives no slope.</span>{shared && <>{" "}<span>It does not count towards the class result.</span></>}</p>
            ) : (
                <>
                    <SummaryGrid>
                        <SummaryTile label="Your slope" value={<TileValue value={slope} decimals={1} signed locale={locale} />} unit={isValue(slope) ? "ms" : undefined} sub="per number step" emphasis />
                        <SummaryTile label="Large minus small digits" value={<TileValue value={summary.snarcContrast} decimals={0} signed locale={locale} />} unit={isValue(summary.snarcContrast) ? "ms" : undefined} />
                        <SummaryTile label="Correct" value={<TileValue value={summary.accuracyPct} decimals={0} locale={locale} />} unit={isValue(summary.accuracyPct) ? "%" : undefined} />
                        <SummaryTile label="Response time (median)" value={<TileValue value={summary.medianRt} decimals={0} locale={locale} />} unit={isValue(summary.medianRt) ? "ms" : undefined} />
                    </SummaryGrid>
                    <PersonalFigure summary={summary} locale={locale} />
                    {shown === null ? (
                        <p className="text-sm leading-relaxed text-foreground/85" data-snarc-personal="tooFew"><span>{"Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500\u00a0ms on each side."}</span></p>
                    ) : (
                        <p className="text-sm leading-relaxed text-foreground/85" data-snarc-personal={shown.sign < 0 ? "negative" : shown.sign > 0 ? "positive" : "zero"}>
                            {shown.sign < 0
                                ? <><span>{"With every number one step larger, the right side gained "}</span>{amount}<span>{"\u00a0ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right."}</span></>
                                : shown.sign > 0
                                    ? <><span>{"With every number one step larger, the left side gained "}</span>{amount}<span>{"\u00a0ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right."}</span></>
                                    : <span>For you, the difference between right and left did not depend on the size of the number (slope 0.0).</span>}
                            {" "}
                            <span>A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.</span>
                        </p>
                    )}
                    {shared && summary.repeat && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-snarc-personal-note="repeat"><span>This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.</span></p>
                    )}
                    {pointerRun && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-snarc-personal-note="pointer"><span>You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.</span>{shared && <>{" "}<span>That is why this round does not count towards the class result.</span></>}</p>
                    )}
                </>
            )}
        </div>
    )
}

export const snarcTask: TaskNode<SnarcSettings, SnarcRecord, SnarcSummary> = {
    taskName: "snarc",
    taskVersion: SNARC_TASK_VERSION,
    displayName: "Even or Odd?",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    resultHintFor: (summary) => summary.skipped !== true,
    computeSummary: (records) => computeSnarcSummary(records),
    validateConfig: () => ({})
}
