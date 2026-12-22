"use client"
// Oddball task: rare and frequent shapes, shown to students as "Square or
// Diamond?" (v0.20.3). On a fixed 320 x 300 CSS px light stage (#EEEEEE in
// both themes) one shape appears in the middle of every trial: a filled
// 56-px square (#111111) or the same square turned by 45 degrees (a
// diamond): 300 ms empty stage, a 12-px cross for 300, 400, 500 or 600 ms
// (the plan's cross duration), then on the frame that hides the cross the
// shape, which stays until the first answer, at most 1500 ms from its
// frame. F or the left field answers "square", J or the right field
// "diamond" (pointerdown counts); one useResponseFields over both fields:
// held keys never answer, a contact begun before the shape's frame never
// answers, a double tap gives one answer, presses during the cross are
// counted only. 8 practice trials with feedback after every trial (one
// optional repeat round), then two parts of 84 trials with feedback only
// after a wrong key, an early or a missing answer (500 ms, a dark pill over
// the stimulus centre), a self-ended break between the parts. In each part
// one shape is rare (16 of the 80 scored trials) and the other one frequent;
// part 2 swaps them; nothing on screen says so before the result.
//
// Presentation: before the practice, before each part and after every
// pause the stage with both answer fields is scrolled fully into view
// (stageReveal.ts) and 60 frame intervals are measured; after "Keep going"
// in the end dialog the stage is only scrolled back into view. The cross
// (its planned duration, switched at the nearest frame), the shape (one
// frame, so its first frame interval is logged) and the open hold run
// frame-locked (useFrameTiming.ts); the layers are rendered before the run
// and shown and hidden inside the frame callbacks. From the cross's onset to
// the answer a hidden page (h) or a change of the window width, zoom, pinch
// zoom, orientation or stage (z) voids the trial and pauses the run; a
// window blur voids it at once and is classified 100 ms later (h when the
// page was hidden meanwhile, else w), because browsers send blur before
// visibilitychange. Resume measures again and goes on with the next planned
// trial (in the practice the same trial again). An irregular first frame of
// the shape (u) voids the trial without a pause or feedback. Between trials
// a hidden page or a changed view only pauses; a blur is only counted. The
// first trial after any pause within a part carries the pause mark. The
// stage and the fields are touch-action: none, so two resting thumbs never
// zoom. "End task" (EndTaskControl) from the practice on, during a trial
// after its end; "Skip task" on the start screen. The first cross of part 1
// marks the device for the session run (repeatMarker.ts). Plan, records and
// scoring: oddballLogic.ts; numbers: taskMetadata.ts (ODD_*).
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
import {
    buildOddTrialRecord,
    buildOddballPlan,
    computeOddballSummary,
    drawOddRareFirst,
    fixationMsOf,
    isOddEndRecord,
    isOddShape,
    formatOddNumber,
    oddMainToken,
    oddNumberParts,
    oddPlanTrial,
    oddPracticeCorrect,
    oddPracticeToken,
    oddPracticeUsedPointer,
    oddStatusOf,
    shapeOfField,
    ODD_INPUT_CODES,
    type OddAbortPhase,
    type OddEndRecord,
    type OddFrameLog,
    type OddInput,
    type OddInterruption,
    type OddMeasurement,
    type OddPlannedTrial,
    type OddRecord,
    type OddSegment,
    type OddSequenceStep,
    type OddShape,
    type OddTrial,
    type OddballSummary
} from "./oddballLogic"
import { diamondPoints, ODDBALL_MATERIAL_SPEC, squareRect } from "./oddballMaterials"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import { ResponseField } from "./ResponseField"
import type { TaskRunContext } from "./runContext"
import { waitForAreaVisible } from "./stageReveal"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import {
    ODDBALL_TASK_VERSION,
    ODD_FALLBACK_FRAME_MS,
    ODD_GEOMETRY,
    ODD_MATERIAL_VERSION,
    ODD_STAGE,
    ODD_STRUCTURE,
    ODD_TIMING,
    type OddballSettings
} from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useResponseFields } from "./useResponseFields"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import { resolveMaterial } from "./material/resolve"
import { keyLabel } from "@/lib/keys"

const G = ODD_GEOMETRY
const STAGE_W = G.STAGE_WIDTH_PX
const STAGE_H = G.STAGE_HEIGHT_PX
// the two answer fields: F / left = square, J / right = diamond (key names and physical keys)
// keys.ts tokens, matched with keyMode "physicalAlso" (the letter or the physical key)
const FIELD_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["j"]]
const KEY_HINTS = FIELD_KEYS.map(([token]) => keyLabel(token))
const FIELD_SHAPES: readonly OddShape[] = ["square", "diamond"]
// layers start hidden; the frame callbacks show and hide them (React never changes this again)
const HIDDEN: React.CSSProperties = { visibility: "hidden" }
// keys that would scroll the page: never while a trial runs
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// the touch rule of the guarded area: no pinch zoom and no double-tap zoom
// from two thumbs resting there; the rest of the page keeps its zoom
const TOUCH_NONE = "touch-none"

type Phase = "START" | "PREPARE" | "TRIAL" | "PRACTICE_END" | "BREAK" | "PAUSED" | "HOLD" | "THANKS" | "COMPLETE"
type Step = "blank" | "fixation" | "shape" | "feedback"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_END", "BREAK", "PAUSED"])
// screens that check the room before their button
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_END", "BREAK", "PAUSED"])

// the value of data-odd-phase
function hookPhase(phase: Phase, step: Step | null): string {
    switch (phase) {
        case "START": return "start"
        case "PREPARE": return "measure"
        case "TRIAL": return step === "fixation" || step === "shape" || step === "feedback" ? step : "iti"
        case "PRACTICE_END": return "practiceEnd"
        case "BREAK": return "break"
        case "PAUSED": return "paused"
        // the end dialog waits between two trials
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

function inputMethodOf(method: string): OddInput {
    return method === "touch" || method === "pen" || method === "mouse" || method === "assistive" ? method : "key"
}

// --- the stage pieces --------------------------------------------------------------

// the cross in the middle of the stage (two 12-px strokes, 2 px wide)
const FixationCross = () => {
    const half = G.FIXATION_SIZE_PX / 2
    return (
        <svg className="absolute left-0 top-0 block" width={STAGE_W} height={STAGE_H} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} aria-hidden="true" focusable="false">
            <line x1={G.CENTRE_X - half} y1={G.CENTRE_Y} x2={G.CENTRE_X + half} y2={G.CENTRE_Y} stroke={G.INK} strokeWidth={G.FIXATION_STROKE_PX} />
            <line x1={G.CENTRE_X} y1={G.CENTRE_Y - half} x2={G.CENTRE_X} y2={G.CENTRE_Y + half} stroke={G.INK} strokeWidth={G.FIXATION_STROKE_PX} />
        </svg>
    )
}

// the filled square or the same square turned by 45 degrees, centred on (160, 110)
const StageShape = ({ shape }: { shape: OddShape }) => {
    const square = squareRect()
    return (
        <svg className="absolute left-0 top-0 block" width={STAGE_W} height={STAGE_H} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} aria-hidden="true" focusable="false">
            {shape === "square"
                ? <rect x={square.x} y={square.y} width={square.width} height={square.height} fill={G.INK} data-odd-stimulus="square" />
                : <polygon points={diamondPoints().map(([x, y]) => `${x},${y}`).join(" ")} fill={G.INK} data-odd-stimulus="diamond" />}
        </svg>
    )
}

// the small icon of a field: a 20-px square, or the same square turned (30-px box)
const FieldIcon = ({ shape, size = 30 }: { shape: OddShape; size?: number }) => {
    const edge = G.FIELD_ICON_PX
    const centre = 15
    const half = edge / 2
    const diagonal = edge / Math.SQRT2
    return (
        <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true" focusable="false" className="block shrink-0">
            {shape === "square"
                ? <rect x={centre - half} y={centre - half} width={edge} height={edge} fill="#1a1a1a" />
                : <polygon points={`${centre},${centre - diagonal} ${centre + diagonal},${centre} ${centre},${centre + diagonal} ${centre - diagonal},${centre}`} fill="#1a1a1a" />}
        </svg>
    )
}

// the word of a shape (the field labels)
const ShapeWord = ({ shape }: { shape: OddShape }) => (shape === "square" ? <span>Square</span> : <span>Diamond</span>)

// a field's content: the icon beside the word
const FieldLabel = ({ shape }: { shape: OddShape }) => (
    <span className="flex items-center justify-center gap-2 leading-tight" style={{ fontSize: G.FIELD_LABEL_PX }}>
        <FieldIcon shape={shape} />
        <ShapeWord shape={shape} />
    </span>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Square or Diamond?</h3>
        {/* the specification's introduction (German: verbatim) */}
        <p className="font-medium">A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.</p>
        <p>You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">8 practice trials, then 2 parts of 84 trials each</p>
    </div>
)

// the static example on the instructions page: both shapes at the same size
// side by side (on narrow screens one above the other), each with its key
// and field, then the two answer fields as in the runner; nothing about how
// often a shape comes
const PREVIEW_TILE_PX = 120
const PREVIEW_SHAPE_SCALE = 0.75
const PREVIEW_FIELD_SCALE = 0.75
const PreviewComp = () => {
    const keyboardLikely = useKeyboardLikely()
    const square = squareRect()
    // the stage's geometry, scaled into a tile with the shape in its centre
    const tileShape = (shape: OddShape) => {
        const scale = PREVIEW_SHAPE_SCALE
        const offset = (value: number, centre: number) => PREVIEW_TILE_PX / 2 + (value - centre) * scale
        return shape === "square"
            ? <rect x={offset(square.x, G.CENTRE_X)} y={offset(square.y, G.CENTRE_Y)} width={square.width * scale} height={square.height * scale} fill={G.INK} />
            : <polygon points={diamondPoints().map(([x, y]) => `${offset(x, G.CENTRE_X)},${offset(y, G.CENTRE_Y)}`).join(" ")} fill={G.INK} />
    }
    const fieldsWidth = STAGE_W * PREVIEW_FIELD_SCALE
    const fieldsHeight = G.FIELD_HEIGHT_PX * PREVIEW_FIELD_SCALE
    return (
        <div className="flex w-full flex-col items-center gap-3" data-odd-preview="">
            <div className="flex flex-wrap justify-center gap-4">
                {FIELD_SHAPES.map((shape) => (
                    <div key={shape} className="flex w-[150px] flex-col items-center gap-1.5 text-center">
                        <svg width={PREVIEW_TILE_PX} height={PREVIEW_TILE_PX} viewBox={`0 0 ${PREVIEW_TILE_PX} ${PREVIEW_TILE_PX}`} className="block rounded-md [forced-color-adjust:none]" style={{ background: G.BACKGROUND }} aria-hidden="true" focusable="false" data-odd-preview-shape={shape}>
                            {tileShape(shape)}
                        </svg>
                        <p className="text-xs leading-snug text-foreground/85">{shape === "square" ? <span>Square: key F or left field</span> : <span>Diamond: key J or right field</span>}</p>
                    </div>
                ))}
            </div>
            <div style={{ width: fieldsWidth, height: fieldsHeight }} aria-hidden="true">
                <div className="relative origin-top-left [forced-color-adjust:none]" style={{ width: STAGE_W, height: G.FIELD_HEIGHT_PX, transform: `scale(${PREVIEW_FIELD_SCALE})` }}>
                    {FIELD_SHAPES.map((shape, index) => (
                        <span
                            key={shape}
                            className="absolute top-0 flex flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-[#404040] bg-white font-semibold text-[#1a1a1a]"
                            style={{ left: G.FIELD_LEFT_PX[index], width: G.FIELD_WIDTH_PX, height: G.FIELD_HEIGHT_PX }}
                        >
                            <FieldLabel shape={shape} />
                            {keyboardLikely && <kbd className="font-mono text-xs font-bold text-[#404040]">{KEY_HINTS[index]}</kbd>}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    )
}

// --- runner ------------------------------------------------------------------------

interface Presented {
    segment: OddSegment
    // 1 or 2 in the practice (the repeat round), 0 in the main part
    round: number
    // 0-based within the segment
    index: number
    planned: OddPlannedTrial
    // the first main trial after a pause within the part
    pauseMark: boolean
}

// the state of the trial on screen (a ref: the frame callbacks and the answer handlers read it)
interface TrialState {
    presentation: number
    // the cross's first frame came: from here to the end the trial is guarded
    started: boolean
    ended: boolean
    // performance.now() at the start of the empty interval, the cross's and the shape's frame timestamps
    blankStart: number | null
    fixationOnset: number | null
    onset: number | null
    // presses during the cross (ignored, counted)
    early: number
}

function freshTrial(presentation: number): TrialState {
    return { presentation, started: false, ended: false, blankStart: null, fixationOnset: null, onset: null, early: 0 }
}

// why the run paused, and whether that voided the trial on screen
interface Pause {
    reason: "hidden" | "geometry" | "notVisible"
    voided: boolean
}

// the feedback after a trial: every outcome in the practice, a wrong key, an
// early or a missing answer in the main part
interface Feedback {
    practice: boolean
    status: "v" | "e" | "s" | "a"
    shape: OddShape
}

type TrialEnd =
    | { kind: "answer"; shape: OddShape; method: OddInput; rtMs: number }
    | { kind: "timeout" }
    | { kind: "technical"; cause: OddInterruption }

// a trial a window blur voided: its cause waits ODD_TIMING.BLUR_CLASSIFY_MS
interface PendingBlur {
    hidden: boolean
    timer: number
}

// the feedback's sentence (the same words in the pill and in the live region)
const FeedbackText = ({ feedback }: { feedback: Feedback }) => {
    if (feedback.status === "v") return <span>Correct</span>
    if (feedback.status === "s") return <span>Too slow</span>
    if (feedback.status === "a") return <span>Too early</span>
    if (!feedback.practice) return <span>Wrong key</span>
    return feedback.shape === "square" ? <span>Wrong key – that was the square (F)</span> : <span>Wrong key – that was the diamond (J)</span>
}

const RunnerComp = ({ assignment, runContext, onComplete }: { config: OddballSettings; assignment?: Record<string, string>; runContext?: TaskRunContext; onComplete: (records: OddRecord[]) => void }) => {
    const locale = useLocale()
    const keyboardLikely = useKeyboardLikely()
    // the rare shape of part 1 from the server (drawn on /try), and the whole
    // plan of the run from one seed drawn at its start
    const [rareFirst] = useState<OddShape>(() => (isOddShape(assignment?.rareFirst) ? assignment.rareFirst : drawOddRareFirst()))
    const [plan] = useState(() => buildOddballPlan(drawSeed(), rareFirst))
    const [uiLanguage] = useState(() => resolveMaterial(ODDBALL_MATERIAL_SPEC, locale).materialLanguage as "de" | "en")
    const markerKey = repeatMarkerKey("oddball", runContext)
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
    const [segment, setSegment] = useState<OddSegment>("practice")
    const [round, setRound] = useState(1)
    const [practiceScore, setPracticeScore] = useState(0)
    const [practicePointer, setPracticePointer] = useState(false)
    // the key hints show where a keyboard is likely; from the practice on they
    // are frozen per segment (the fields keep their look during a part)
    const [frozenKeys, setFrozenKeys] = useState<boolean | null>(null)
    const keysShown = frozenKeys ?? keyboardLikely
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")

    const recordsRef = useRef<OddRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | OddSequenceStep | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const trialRef = useRef<TrialState>(freshTrial(0))
    const segmentRef = useRef<OddSegment>("practice")
    const roundRef = useRef(1)
    // the practice rounds begun (0-2)
    const practiceRoundsRef = useRef(0)
    // the next main trial is the first after a pause (the pause mark)
    const pauseMarkRef = useRef(false)
    const blursRef = useRef(0)
    const sequenceRef = useRef<FrameSequenceHandle<OddSequenceStep> | null>(null)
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
    const measurementsRef = useRef<OddMeasurement[]>([])
    const markerSetRef = useRef(false)
    const armedAtRef = useRef(0)
    const startedAtRef = useRef(0)
    const finishedRef = useRef(false)
    // a trial a window blur just voided, while its cause is still open
    const blurPendingRef = useRef<PendingBlur | null>(null)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const fixationRef = useRef<HTMLDivElement>(null)
    const squareRef = useRef<HTMLDivElement>(null)
    const diamondRef = useRef<HTMLDivElement>(null)
    const leftFieldRef = useRef<HTMLDivElement>(null)
    const rightFieldRef = useRef<HTMLDivElement>(null)
    const probeBoxRef = useRef<HTMLDivElement>(null)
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
        armedAtRef.current = performance.now() + ODD_TIMING.ARM_MS
        // the frame-stamped hooks are written only by the frame callbacks and the trial's end
        const stage = stageRef.current
        if (stage) {
            stage.dataset.oddStatus = ""
            stage.dataset.oddOnset = ""
            stage.dataset.oddInput = "-"
        }
    }, [])
    useEffect(() => () => wakeLock.release(), [wakeLock])
    // a pending blur classification never outlives the runner
    useEffect(() => () => {
        const pending = blurPendingRef.current
        if (pending) window.clearTimeout(pending.timer)
        blurPendingRef.current = null
    }, [])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))
    const onFieldAnswer = useCallback((index: number, method: string, _timeStamp: number, rtMs: number) => answerRef.current(index, method, rtMs), [])
    const onFieldEarly = useCallback(() => earlyPressRef.current(), [])
    const fields = useResponseFields({ keys: FIELD_KEYS, keyMode: "physicalAlso", keyGuard, onAnswer: onFieldAnswer, onEarly: onFieldEarly })

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + ODD_TIMING.ARM_MS
        setPhase(next)
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    const hideLayers = useCallback(() => {
        for (const layer of [fixationRef.current, squareRef.current, diamondRef.current]) showLayer(layer, false)
    }, [])

    // the room before a button: the stage and its status line, else the hint
    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeBoxRef.current
            if (!box) return
            setFit(fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, ODD_STAGE) ? "ok" : "tooSmall")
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
        const stage = stageRef.current
        if (!stage) return
        const prevent = (event: Event) => event.preventDefault()
        stage.addEventListener("gesturestart", prevent, { passive: false })
        return () => stage.removeEventListener("gesturestart", prevent)
    }, [])

    const finish = useCallback((outcome: { skipped?: boolean; endedEarly?: boolean; abortPhase?: string | null }) => {
        if (finishedRef.current) return
        finishedRef.current = true
        sequenceRef.current?.stop()
        sequenceRef.current = null
        const pending = blurPendingRef.current
        if (pending) window.clearTimeout(pending.timer)
        blurPendingRef.current = null
        disarmGuard()
        fields.close()
        wakeLock.release()
        const end: OddEndRecord = {
            kind: "end",
            skipped: outcome.skipped === true,
            endedEarly: outcome.endedEarly === true,
            abortPhase: outcome.endedEarly ? ((outcome.abortPhase ?? null) as OddAbortPhase | null) : null,
            repeat,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            materialVersion: ODD_MATERIAL_VERSION,
            rareFirst,
            uiLanguage,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            windowBlurs: blursRef.current,
            durationSec: Math.round((performance.now() - startedAtRef.current) / 1000),
            practiceRounds: practiceRoundsRef.current,
            measurements: measurementsRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [disarmGuard, fields, go, plan, rareFirst, repeat, uiLanguage, wakeLock])

    // a pause without a voided trial: a hidden page, a changed view or an area
    // that could not be shown whole; Resume measures again, then `then`; the
    // next main trial carries the pause mark
    const pauseBetween = useCallback((reason: Pause["reason"], then: () => void) => {
        sequenceRef.current?.stop()
        sequenceRef.current = null
        disarmGuard()
        fields.close()
        hideLayers()
        setFeedback(null)
        goStep(null)
        pausedThenRef.current = then
        pauseMarkRef.current = true
        setPause({ reason, voided: false })
        go("PAUSED")
        // a question to end the task that waited for this trial opens now
        endTrialEnded()
    }, [disarmGuard, endTrialEnded, fields, go, goStep, hideLayers])

    const startTrial = useCallback((trialSegment: OddSegment, index: number) => {
        const trialRound = trialSegment === "practice" ? roundRef.current : 0
        const planned = oddPlanTrial(plan, trialSegment, index, trialRound)
        if (planned === null) return
        presentationRef.current += 1
        // the pause mark: the first main trial after a pause within the part
        const pauseMark = trialSegment !== "practice" && pauseMarkRef.current
        pauseMarkRef.current = false
        const presented: Presented = { segment: trialSegment, round: trialRound, index, planned, pauseMark }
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
    }, [fields, go, goStep, hideLayers, plan])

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

    // after a trial: the next one, the practice end, the break or the end
    const advance = useCallback((presented: Presented) => {
        const next = presented.index + 1
        if (presented.segment === "practice") {
            if (next < ODD_STRUCTURE.PRACTICE_TRIALS) {
                proceed(() => startTrial("practice", next))
                return
            }
            const trials = recordsRef.current.filter((record): record is OddTrial => !isOddEndRecord(record))
            setPracticeScore(oddPracticeCorrect(trials, presented.round))
            setPracticePointer(oddPracticeUsedPointer(trials, presented.round))
            // the frame's practice label goes off now
            reportPracticeEnded()
            proceed(() => {
                goStep(null)
                go("PRACTICE_END")
            }, true)
            return
        }
        if (next < ODD_STRUCTURE.TRIALS_PER_PART) {
            proceed(() => startTrial(presented.segment, next))
            return
        }
        if (presented.segment === "part1") {
            proceed(() => {
                goStep(null)
                go("BREAK")
            }, true)
            return
        }
        // the run ends here anyway: a waiting end request is moot
        endCancel()
        wakeLock.release()
        goStep(null)
        go("THANKS")
    }, [endCancel, go, goStep, proceed, startTrial, wakeLock])

    // the trial on screen stops at once: no more frames, no guard, no answers,
    // the layers off; returns the frame log
    const stopTrial = useCallback((): OddFrameLog => {
        trialRef.current.ended = true
        const sequence = sequenceRef.current
        sequence?.stop()
        sequenceRef.current = null
        disarmGuard()
        fields.close()
        hideLayers()
        return sequence?.log() ?? { onsets: {}, intervals: {} }
    }, [disarmGuard, fields, hideLayers])

    // a stopped trial becomes its record; then the feedback, the pause page or the next trial
    const completeTrial = useCallback((presented: Presented, trial: TrialState, log: OddFrameLog, end: TrialEnd) => {
        const record = buildOddTrialRecord({
            segment: presented.segment,
            round: presented.round,
            index: presented.index,
            planned: presented.planned,
            pauseMark: presented.pauseMark,
            answer: end.kind === "answer" ? { shape: end.shape, method: end.method, rtMs: end.rtMs } : null,
            interruption: end.kind === "technical" ? end.cause : null,
            log,
            frameMs: frameMsRef.current,
            earlyPresses: trial.early
        })
        recordsRef.current = [...recordsRef.current, record]
        const stage = stageRef.current
        if (stage) {
            stage.dataset.oddStatus = record.status
            stage.dataset.oddInput = record.method ? ODD_INPUT_CODES[record.method] : "-"
            stage.dataset.oddLastToken = presented.segment === "practice" ? oddPracticeToken(record) : oddMainToken(record)
            stage.dataset.oddLastRt = record.rtMs === null ? "" : String(record.rtMs)
            stage.dataset.oddLastEarly = String(record.earlyPresses)
            stage.dataset.oddLastBlankMs = trial.blankStart !== null && trial.fixationOnset !== null ? (trial.fixationOnset - trial.blankStart).toFixed(1) : ""
            stage.dataset.oddLastFixationMs = trial.fixationOnset !== null && trial.onset !== null ? (trial.onset - trial.fixationOnset).toFixed(1) : ""
            stage.dataset.oddLastInterval = record.shapeIntervalMs === null ? "" : String(record.shapeIntervalMs)
            // when the trial ended (the empty interval of the next one starts after it)
            stage.dataset.oddEndedAt = performance.now().toFixed(1)
        }
        const practice = presented.segment === "practice"
        if (!practice) {
            const done = recordsRef.current.filter((entry) => !isOddEndRecord(entry) && !entry.isPractice).length
            reportTaskProgress(done, ODD_STRUCTURE.MAIN_TRIALS)
        }
        if (end.kind === "technical") {
            // the practice trial comes again; in the main part the next planned trial follows
            pausedThenRef.current = practice ? () => startTrial("practice", presented.index) : () => advance(presented)
            pauseMarkRef.current = true
            setFeedback(null)
            goStep(null)
            setPause({ reason: end.cause === "z" ? "geometry" : "hidden", voided: true })
            go("PAUSED")
            // a question to end the task that waited for this trial opens now
            endTrialEnded()
            return
        }
        const status = record.status
        // an irregular frame: no feedback, the next trial
        if (status === "u" || (!practice && status === "v")) {
            advance(presented)
            return
        }
        if (status === "v" || status === "e" || status === "s" || status === "a") {
            setFeedback({ practice, status, shape: presented.planned.shape })
            goStep("feedback")
            return
        }
        advance(presented)
    }, [advance, endTrialEnded, go, goStep, startTrial])

    // one trial ends: an answer, the time limit, or an interruption from the cross's onset on
    const finishTrial = useCallback((end: TrialEnd) => {
        const presented = presentedRef.current
        const trial = trialRef.current
        if (!presented || trial.ended || trial.presentation !== presentationRef.current) return
        const log = stopTrial()
        completeTrial(presented, trial, log, end)
    }, [completeTrial, stopTrial])

    // A window blur from the cross's onset to the answer: the trial ends at
    // once (no more answers, the shape off), its cause is decided 100 ms
    // later: h when the page was hidden meanwhile (a tab or app switch sends
    // blur first), else w; then the pause page
    const voidByBlur = useCallback(() => {
        const presented = presentedRef.current
        const trial = trialRef.current
        if (!presented || trial.ended || trial.presentation !== presentationRef.current) return
        const log = stopTrial()
        const pending: PendingBlur = { hidden: document.hidden, timer: 0 }
        blurPendingRef.current = pending
        pending.timer = window.setTimeout(() => {
            if (blurPendingRef.current !== pending) return
            blurPendingRef.current = null
            completeTrial(presented, trial, log, { kind: "technical", cause: pending.hidden || document.hidden ? "h" : "w" })
        }, ODD_TIMING.BLUR_CLASSIFY_MS)
    }, [completeTrial, stopTrial])

    // the trial's frames, after the empty interval
    const runSequence = useCallback(() => {
        const presented = presentedRef.current
        const stage = stageRef.current
        if (!presented || !stage || phaseRef.current !== "TRIAL") return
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
        const shapeLayer = presented.planned.shape === "square" ? squareRef.current : diamondRef.current
        const steps: FrameSequenceStep<OddSequenceStep>[] = [
            {
                id: "fixation",
                durationMs: fixationMsOf(presented.planned.fixIndex),
                enter: (timestamp) => {
                    if (!live()) return
                    trialRef.current.started = true
                    trialRef.current.fixationOnset = timestamp
                    stage.dataset.oddStatus = ""
                    stage.dataset.oddOnset = ""
                    stage.dataset.oddFixationOnset = timestamp.toFixed(1)
                    stage.dataset.oddPhase = "fixation"
                    showLayer(fixationRef.current, true)
                    // from here to the answer the page and the stage must not change
                    armGuard({ element: stage, orientation: true })
                    // the first cross of part 1: later starts in this session run are repeats
                    if (presented.segment === "part1" && !markerSetRef.current) {
                        markerSetRef.current = true
                        setRepeatMarker(markerKey)
                    }
                }
            },
            {
                id: "shape",
                // one frame, so that the shape's first frame interval is logged
                frames: 1,
                enter: (timestamp) => {
                    if (!live()) return
                    // the cross goes on the frame that shows the shape
                    showLayer(fixationRef.current, false)
                    showLayer(shapeLayer, true)
                    trialRef.current.onset = timestamp
                    stage.dataset.oddOnset = timestamp.toFixed(1)
                    stage.dataset.oddPhase = "shape"
                    // an answer stamped before t0 + 1501 is reported; the rounded RT decides
                    fields.open(timestamp, { closesAt: timestamp + ODD_TIMING.RESPONSE_LIMIT_MS + 1 })
                }
            },
            { id: "hold", enter: () => undefined }
        ]
        sequenceRef.current = startSequence(steps, frameMsRef.current ?? ODD_FALLBACK_FRAME_MS, (id) => {
            if (!live()) return
            stepRef.current = id
            if (id === "fixation" || id === "shape") setStep(id)
        })
    }, [armGuard, fields, markerKey, pauseBetween, startSequence, startTrial])

    // the empty interval before every trial: a 300 ms timer before the
    // frames (the cross takes the frame after it, as in snarc and the
    // emotional dot probe)
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "blank") return
        const startedAt = performance.now()
        trialRef.current.blankStart = startedAt
        const stage = stageRef.current
        if (stage) stage.dataset.oddBlankStart = startedAt.toFixed(1)
        const timer = window.setTimeout(() => {
            if (phaseRef.current === "TRIAL" && stepRef.current === "blank") runSequence()
        }, ODD_TIMING.BLANK_MS)
        return () => window.clearTimeout(timer)
    }, [phase, presentation, runSequence, step])

    // the time limit of the shape, from its frame-stamped onset
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "shape") return
        let timer = 0
        const onset = trialRef.current.onset ?? performance.now()
        const arm = () => {
            if (trialRef.current.ended) return
            const elapsed = performance.now() - onset
            if (elapsed >= ODD_TIMING.RESPONSE_LIMIT_MS) {
                finishTrial(document.hidden ? { kind: "technical", cause: "h" } : { kind: "timeout" })
                return
            }
            timer = window.setTimeout(arm, ODD_TIMING.RESPONSE_LIMIT_MS - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [finishTrial, phase, presentation, step])

    // the feedback, then the next trial
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "feedback" || feedback === null) return
        const presented = presentedRef.current
        if (!presented) return
        const duration = feedback.practice
            ? (feedback.status === "v" ? ODD_TIMING.PRACTICE_FEEDBACK_CORRECT_MS : ODD_TIMING.PRACTICE_FEEDBACK_ERROR_MS)
            : ODD_TIMING.MAIN_FEEDBACK_MS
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
        const timer = window.setTimeout(() => finish({}), ODD_TIMING.THANKS_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase])

    // the stage guard's report (from the cross's onset to the answer)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        const trial = trialRef.current
        if (phaseRef.current !== "TRIAL" || !trial.started || trial.ended) return
        finishTrial({ kind: "technical", cause: reason === "hidden" ? "h" : "z" })
    }, [finishTrial])

    // The answers (useResponseFields: the first fresh press from the shape's
    // frame) and the presses before it: during the cross they are counted
    // only (also one stamped before t0 that arrives after the shape's frame);
    // presses in the empty interval, during the feedback and on the screens
    // are neither answers nor counted
    const answer = useCallback((index: number, method: string, rtMs: number) => {
        const trial = trialRef.current
        if (phaseRef.current !== "TRIAL" || !trial.started || trial.ended) return
        const now = stepRef.current
        if (now !== "shape" && now !== "hold") return
        finishTrial({ kind: "answer", shape: shapeOfField(index), method: inputMethodOf(method), rtMs })
    }, [finishTrial])
    useEffect(() => {
        interruptRef.current = interrupt
        answerRef.current = answer
        earlyPressRef.current = () => {
            const trial = trialRef.current
            if (phaseRef.current !== "TRIAL" || !trial.started || trial.ended) return
            const now = stepRef.current
            if (now === "fixation" || now === "shape" || now === "hold") trial.early += 1
        }
    }, [answer, interrupt])

    // A hidden page: from the cross's onset to the answer the stage guard
    // voids the trial (h); a blur just before it (a tab or app switch) is
    // still being classified and becomes h; during the preparation, the
    // empty interval or the feedback the run only pauses (nothing voided); on
    // the screens it changes nothing
    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) {
                wakeLock.renew()
                return
            }
            const pending = blurPendingRef.current
            if (pending) {
                pending.hidden = true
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

    // a window blur: during a trial it voids the trial (h or w, decided
    // 100 ms later); between trials and on the screens (the pause page and
    // the visibility notice included) it is only counted
    useEffect(() => {
        const onBlur = (event: FocusEvent) => {
            if (event.target !== window) return
            const now = phaseRef.current
            const trial = trialRef.current
            if (now === "TRIAL" && trial.started && !trial.ended) {
                voidByBlur()
                return
            }
            if (now === "PREPARE" || now === "TRIAL" || now === "PRACTICE_END" || now === "BREAK" || now === "PAUSED" || now === "HOLD") blursRef.current += 1
        }
        window.addEventListener("blur", onBlur)
        return () => window.removeEventListener("blur", onBlur)
    }, [voidByBlur])

    // Another window width, orientation, zoom or pinch zoom between trials
    // (the empty interval, the feedback, the preparation) pauses without
    // voiding anything; from the cross's onset to the answer the stage guard
    // decides. In the empty interval the same trial follows, after the
    // feedback the next one; a measurement starts again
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

    // The preparation before the practice and every part, after every pause
    // and after "Keep going": the stage with both answer fields fully into
    // view (stageReveal; else the visibility notice, a pause screen), the
    // view locked, then, where asked, the frame measurement (60 intervals;
    // once more without a plausible median, then 1000/60 ms), then the action
    useEffect(() => {
        if (phase !== "PREPARE") return
        let cancelled = false
        const run = async () => {
            const stage = stageRef.current
            const visible = stage ? await waitForAreaVisible(stage, { also: [leftFieldRef.current, rightFieldRef.current] }) : false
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
                // a measurement after a pause replaces the earlier one of its section (the summary takes the last)
                measurementsRef.current = [...measurementsRef.current, {
                    segment: segmentRef.current,
                    frameMs: result.frameMs === null ? null : Number(result.frameMs.toFixed(3))
                }]
                if (rootRef.current) rootRef.current.dataset.oddFrameMs = result.frameMs === null ? "x" : result.frameMs.toFixed(3)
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
    // key-press guard); F and J answer only while the shape is open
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

    const beginSegment = (next: OddSegment, nextRound = 1) => {
        if (!isArmed() || fit !== "ok" || endStateRef.current.open) return
        segmentRef.current = next
        roundRef.current = nextRound
        setSegment(next)
        setRound(nextRound)
        setFrozenKeys(keyboardLikely)
        // a part starts without a pause mark (the screen before it is no pause)
        pauseMarkRef.current = false
        if (next === "practice") {
            practiceRoundsRef.current = Math.max(practiceRoundsRef.current, nextRound)
        } else {
            reportTaskProgress(next === "part1" ? 0 : ODD_STRUCTURE.TRIALS_PER_PART, ODD_STRUCTURE.MAIN_TRIALS)
        }
        prepareRef.current = { measure: true, then: () => startTrial(next, 0) }
        go("PREPARE")
    }
    const onStartPractice = () => {
        if (!isArmed() || fit !== "ok") return
        wakeLock.request()
        beginSegment("practice", 1)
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
    // the place of the run "End task" belongs to
    const abortPhase = (): OddAbortPhase => {
        const now = phaseRef.current
        if (now === "PRACTICE_END") return "practiceEnd"
        if (now === "BREAK") return "break"
        if (now === "PAUSED") return "paused"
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
        // "Keep going" is a pause: the next main trial carries the pause mark;
        // the question may have scrolled the page, so the stage comes back into view first
        pauseMarkRef.current = true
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

    const onStage = phase === "PREPARE" || phase === "TRIAL" || phase === "HOLD"
    const practicePart = segment === "practice" && (phase === "PREPARE" || phase === "TRIAL" || phase === "PAUSED" || phase === "HOLD")
    // the trial on screen (or the one just ended, while the end question or a pause waits)
    const inRun = phase === "TRIAL" || phase === "HOLD" || (phase === "PAUSED" && current !== null)
    const buttonsDisabled = endState.open
    const endHidden = phase === "START" || phase === "THANKS"
    const showFeedback = phase === "TRIAL" && step === "feedback" && feedback !== null

    // the progress line: only between trials (the empty interval and the
    // feedback, never while a shape stands), or "Get ready" during the preparation
    const betweenTrials = phase === "TRIAL" && (step === "blank" || step === "feedback")
    const progress = phase === "PREPARE"
        ? <span>Get ready …</span>
        : betweenTrials && current
            ? (current.segment === "practice"
                // one inline run: a flex item would drop the spaces at its edges
                ? <span><span>Practice · trial </span>{current.index + 1}<span> of 8</span></span>
                : <span><span>Part </span>{current.segment === "part2" ? 2 : 1}<span> of 2 · trial </span>{current.index + 1}<span> of 84</span></span>)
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
        // room notice (ODD_STAGE). The texts keep a padding of their own
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center sm:mx-0 sm:w-full"
            data-odd-root=""
            data-odd-seed={plan.seed}
            data-odd-rare-first={rareFirst}
            data-odd-round={round}
            data-odd-repeat={repeat ? "yes" : "no"}
            data-odd-fit={fitEnabled ? fit : undefined}
            data-odd-ui-language={uiLanguage}
        >
            {practicePart && <PracticeBadge />}

            {/* the status line and the stage (with both answer fields); hidden on the screens between (by class: a display class would override the hidden attribute) */}
            <div hidden={!onStage} className={cn("flex-col items-center", onStage ? "flex" : "hidden")} style={{ gap: G.STATUS_GAP_PX }} data-odd-area="">
                <div role="status" className="flex items-center justify-center text-sm font-medium text-muted-foreground" style={{ width: STAGE_W, height: G.STATUS_HEIGHT_PX }} data-odd-progress="">
                    {progress}
                </div>
                <div
                    ref={stageRef}
                    className={cn("relative shrink-0 select-none overflow-hidden [-webkit-touch-callout:none] [forced-color-adjust:none]", TOUCH_NONE)}
                    style={{ width: STAGE_W, height: STAGE_H, background: G.BACKGROUND }}
                    data-odd-stage=""
                    data-odd-phase={hookPhase(phase, step)}
                    data-odd-segment={segment}
                    data-odd-trial={inRun && current ? current.index + 1 : undefined}
                    data-odd-kind={inRun && current ? current.planned.kind : undefined}
                    data-odd-shape={inRun && current ? current.planned.shape : undefined}
                    data-odd-fixation-ms={inRun && current ? fixationMsOf(current.planned.fixIndex) : undefined}
                    data-odd-pause-mark={inRun && current ? (current.pauseMark ? "yes" : "no") : undefined}
                    data-odd-paused={phase === "PAUSED" ? pause.reason : ""}
                    data-odd-voided={phase === "PAUSED" ? (pause.voided ? "yes" : "no") : undefined}
                >
                    <div ref={fixationRef} style={HIDDEN} aria-hidden="true" data-odd-layer="fixation"><FixationCross /></div>
                    <div ref={squareRef} style={HIDDEN} aria-hidden="true" data-odd-layer="square"><StageShape shape="square" /></div>
                    <div ref={diamondRef} style={HIDDEN} aria-hidden="true" data-odd-layer="diamond"><StageShape shape="diamond" /></div>
                    {/* the feedback: a dark pill over the stimulus centre */}
                    {showFeedback && feedback && (
                        <div className="pointer-events-none absolute inset-x-0 flex justify-center px-5" style={{ top: G.CENTRE_Y, transform: "translateY(-50%)" }} data-odd-feedback-box="">
                            <div
                                aria-hidden="true"
                                className="rounded-xl px-4 py-2 text-center font-semibold leading-snug text-white"
                                style={{ background: G.FEEDBACK_BACKGROUND, fontSize: G.FEEDBACK_FONT_PX, maxWidth: G.FEEDBACK_MAX_WIDTH_PX }}
                                data-odd-feedback={feedback.status}
                            >
                                <FeedbackText feedback={feedback} />
                            </div>
                        </div>
                    )}
                    {/* the two answer fields: fixed in place for the whole run */}
                    {FIELD_SHAPES.map((shape, index) => (
                        <div
                            key={shape}
                            ref={index === 0 ? leftFieldRef : rightFieldRef}
                            className={cn("absolute", TOUCH_NONE)}
                            style={{ left: G.FIELD_LEFT_PX[index], top: G.FIELD_TOP_PX, width: G.FIELD_WIDTH_PX, height: G.FIELD_HEIGHT_PX }}
                            data-odd-field={shape}
                        >
                            <ResponseField
                                {...fields.fieldProps(index)}
                                label={<FieldLabel shape={shape} />}
                                keyHint={KEY_HINTS[index]}
                                showKeyHint={keysShown}
                                className={cn("h-full w-full", TOUCH_NONE)}
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* announced, not shown twice: the feedback in the pill */}
            <div role="status" aria-live="polite" className="sr-only" data-odd-live="">
                {showFeedback && feedback && <FeedbackText feedback={feedback} />}
            </div>

            {phase === "START" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-odd-start="">
                    {/* the specification's introduction (German: verbatim) */}
                    <p className="text-base">A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.</p>
                    <p className="text-base">You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onStartPractice} data-odd-start-practice="">Start practice</Button>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-odd-skip="">Skip task</Button>
                    </div>
                </div>
            )}

            {phase === "PRACTICE_END" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-odd-practice-end={round}>
                    <p className="text-base font-semibold">
                        <span>Practice is over: </span>{practiceScore}<span> of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.</span>
                    </p>
                    {practicePointer && (
                        <p className="text-sm text-foreground/85" data-odd-pointer-hint=""><span>Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.</span></p>
                    )}
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && (
                        <div className="flex flex-wrap justify-center gap-3">
                            <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("part1")} data-odd-start-part="1">Start part 1</Button>
                            {round === 1 && <Button size="lg" variant="outline" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("practice", 2)} data-odd-repeat-practice="">Repeat practice</Button>}
                        </div>
                    )}
                </div>
            )}

            {phase === "BREAK" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-odd-break="">
                    <p className="text-base font-semibold">Break. Part 1 of 2 is done. Continue when you are ready.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("part2")} data-odd-start-part="2">Start part 2</Button>}
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-odd-pause={pause.reason}>
                    {pause.reason === "notVisible" ? (
                        // the visibility notice: a pause screen whose button checks again
                        <p role="status" className="text-base font-semibold" data-odd-visibility-notice=""><span>Make sure the grey field with both answer fields is fully visible, then continue.</span></p>
                    ) : (
                        <p role="status" className="text-base font-semibold">
                            <span>The task is paused.</span>
                            {pause.voided && <>{" "}<span>The last trial does not count.</span></>}
                        </p>
                    )}
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && (pause.reason === "notVisible"
                        ? <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={onResume} data-odd-continue="">Continue</Button>
                        : <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={onResume} data-odd-resume="">Resume</Button>)}
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="mt-2 max-w-xl px-2 text-center text-lg font-semibold">Done – thank you!</p>
            )}

            {/* below the stage, never between or beside the fields (32 px or more) */}
            {endControl}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeBoxRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-odd-probe-box="" />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

function isValue(value: number | null | undefined): value is number {
    return typeof value === "number" && Number.isFinite(value)
}

// a missing value: a dash, read as "missing"
const MissingValue = () => (
    <><span aria-hidden="true">–</span><span className="sr-only">missing</span></>
)

const TileValue = ({ value, decimals = 0, signed, locale }: { value: number | null | undefined; decimals?: number; signed?: boolean; locale: string }) => (
    isValue(value) ? <>{formatOddNumber(value, locale, decimals, signed)}</> : <MissingValue />
)

const SummaryComp = ({ summary, shared }: { summary: OddballSummary; shared?: boolean }) => {
    const locale = useLocale()
    const effect = summary.oddballEffect
    // the shown difference (whole ms, rounded as on the tile and the class card) picks the sentence
    const shown = isValue(effect) ? oddNumberParts(effect, locale, 0) : null
    const record = summary as unknown as Record<string, unknown>
    const frequent = oddStatusOf(record, "frequent")
    const rare = oddStatusOf(record, "rare")
    const slow = frequent && rare ? frequent.s + rare.s : null
    const early = frequent && rare ? frequent.a + rare.a : null
    const pointerRun = summary.inputMain === "pointer"
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Oddball task: rare and frequent shapes</p>
            {summary.skipped ? (
                // "counted" only where the run is shared with a class (not on /try)
                <p className="text-sm leading-relaxed text-foreground/85" data-odd-personal="skipped"><span>You skipped the task.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : summary.endedEarly ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-odd-personal="endedEarly"><span>You ended the task early. This round gives no difference value.</span>{shared && <>{" "}<span>It does not count towards the class result.</span></>}</p>
            ) : (
                <>
                    <SummaryGrid>
                        <SummaryTile label="Frequent shape" value={<TileValue value={summary.rtFrequent} locale={locale} />} unit={isValue(summary.rtFrequent) ? "ms" : undefined} />
                        <SummaryTile label="Rare shape" value={<TileValue value={summary.rtRare} locale={locale} />} unit={isValue(summary.rtRare) ? "ms" : undefined} />
                        <SummaryTile label="Your difference" value={<TileValue value={effect} signed locale={locale} />} unit={isValue(effect) ? "ms" : undefined} emphasis />
                        <SummaryTile label="Right after a change of shape" value={<TileValue value={summary.switchEffect} signed locale={locale} />} unit={isValue(summary.switchEffect) ? "ms" : undefined} sub="varies a lot: fewer trials" />
                        {/* one percent sign after both shares */}
                        <SummaryTile label="Wrong key: frequent / rare" value={<><TileValue value={summary.errFrequentPct} decimals={1} locale={locale} />{" / "}<TileValue value={summary.errRarePct} decimals={1} locale={locale} /></>} unit={isValue(summary.errFrequentPct) || isValue(summary.errRarePct) ? "%" : undefined} />
                        <SummaryTile label="Too slow / too early" value={<><TileValue value={slow} locale={locale} />{" / "}<TileValue value={early} locale={locale} /></>} />
                    </SummaryGrid>
                    {shown === null ? (
                        <p className="text-sm leading-relaxed text-foreground/85" data-odd-personal="tooFew"><span>{"Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s."}</span></p>
                    ) : (
                        <p className="text-sm leading-relaxed text-foreground/85" data-odd-personal={shown.sign > 0 ? "slower" : shown.sign < 0 ? "faster" : "same"}>
                            {shown.sign > 0
                                ? <><span>{"Averaged over both parts, you answered the same shape "}</span>{shown.text}<span>{" ms more slowly when it was rare than when it was frequent."}</span></>
                                : shown.sign < 0
                                    ? <><span>{"Averaged over both parts, you answered the same shape "}</span>{shown.text}<span>{" ms faster when it was rare than when it was frequent."}</span></>
                                    : <span>You answered the same shape just as fast whether it was rare or frequent.</span>}
                        </p>
                    )}
                    {shown !== null && pointerRun && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-odd-personal-note="pointer"><span>More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.</span>{shared && <>{" "}<span>That is why it does not count towards the class result.</span></>}</p>
                    )}
                    {/* the resolution: which shape was rare in which part */}
                    <p className="text-sm leading-relaxed text-foreground/85" data-odd-personal-note="rareShape">
                        {summary.rareFirst === "diamond"
                            ? <span>In part 1 the diamond was rare, in part 2 the square.</span>
                            : <span>In part 1 the square was rare, in part 2 the diamond.</span>}
                    </p>
                    {shared && summary.repeat && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-odd-personal-note="repeat"><span>This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.</span></p>
                    )}
                </>
            )}
        </div>
    )
}

export const oddballTask: TaskNode<OddballSettings, OddRecord, OddballSummary> = {
    taskName: "oddball",
    taskVersion: ODDBALL_TASK_VERSION,
    displayName: "Square or Diamond?",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    // a skipped run gets no result hint; an ended or a complete one keeps it (Lane G, piece A)
    resultHintFor: (summary) => summary.skipped !== true,
    computeSummary: (records) => computeOddballSummary(records),
    validateConfig: () => ({})
}
