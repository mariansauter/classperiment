"use client"
// Habituation and sensitisation: distraction by a repeated shape, shown to
// students as "Which Way Does the Arrow Point?" (v0.19.5). On a fixed 320 x
// 320 CSS px light stage (#EEEEEE in both themes) a small cross stays in the
// middle for 400-700 ms, then 100 ms more; a small arrow then replaces it
// for 200 ms (always the full 200 ms) and the answer window stays open for
// 1.5 s from the arrow's first frame. In a third of the trials a dark shape
// appears at the edge on the first frame of the last 100 ms before the
// arrow and goes on the arrow's first frame (SOA 100 ms): the disc at the
// four corners or the plus at the four sides. F or the left field below the
// stage = left, J or the right field = right; the first fresh press after
// the arrow's first frame counts (useResponseFields), held keys and presses
// during the cross or the shape are ignored and counted, a double tap gives
// one answer. 8 practice trials without shapes with 500 ms feedback in the
// message box inside the stage (one repeat offer under 6 correct), then
// part 1 (96 trials: the same shape A), part 2 (36: six times the new shape
// B at new places) and part 3 (48: A again, in 8 windows of 6 trials after a
// large dark or a small pale square in the middle, ABBA), each after a
// self-paced screen; 400 ms of empty stage between trials (after a timeout
// in the main parts first 500 ms "No answer recorded"); a final question on
// prior experience. The intro names the shapes but not their timing.
//
// Presentation: before the practice and each part, and before every resumed
// sequence of trials, the stage and both answer fields are scrolled fully
// into view (stageReveal.ts); before the practice and each part 60 frame
// intervals are measured and every duration is the nearest whole number of
// frames of the median (useFrameTiming.ts). The layers are rendered before
// the trial and shown and hidden inside the frame callbacks. A trial is
// technically disturbed, never replaced, when the page is hidden or the
// window width, the zoom, the pinch zoom, the orientation or the stage
// changes from its first frame to the answer (the run pauses; Continue goes
// on with the next planned trial), or when a frame interval from the first
// frame before the arrow to the arrow's last frame exceeds 1.5 median
// frames or that period or the arrow misses its plan by more than a median
// frame (no pause). In part 3 an interruption, a frame fault of the square
// or any pause inside a window (an interruption, the visibility screen, the
// end dialog's Continue) takes the window's remaining trials out of the
// comparison of the squares (they are still shown); an interruption in the
// 300 ms of empty stage before a window's square voids nothing (the trial
// starts again with its square). A window blur is only counted. "End task"
// (EndTaskControl) from the practice on; during a trial its dialog opens
// after that trial; ended on the interruption page after a part's last
// trial, the run is recorded at the screen that follows the part (pause1,
// pause2, question). The first main trial sets the session run's repeat
// marker and the device's material marker (also on /try); both are read
// when the runner mounts. Plan, records and scoring:
// habituationSensitisationLogic.ts; numbers: taskMetadata.ts (HS_*).
import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { fitStageLayout } from "@/lib/taskRoom"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { ChoiceCards } from "./ChoiceCards"
import { EndTaskControl, useEndTask } from "./EndTaskControl"
import { framesForDuration } from "./frameTiming"
import {
    buildHabituationPlan,
    buildHabituationTrialRecord,
    computeHabituationSummary,
    hsCountLongIntervals,
    hsFramePlanFor,
    hsPartTrials,
    isEventOrder,
    isStandardShape,
    shapeOfKind,
    type HsAbortPhase,
    type HsDirection,
    type HsEndRecord,
    type HsEventOrder,
    type HsEventType,
    type HsFramePlan,
    type HsInputMethod,
    type HsMainPart,
    type HsMeasurement,
    type HsPart,
    type HsPlanTrial,
    type HsRecord,
    type HsSeenBefore,
    type HsSequenceStep,
    type HsShapeName,
    type HsStandardShape,
    type HsSummary,
    type HsTrialEnd,
    type HsTrialRecord
} from "./habituationSensitisationLogic"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, materialMarkerKey, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import { ResponseField } from "./ResponseField"
import type { TaskRunContext } from "./runContext"
import { revealArea, waitForAreaVisible } from "./stageReveal"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import { NO_VALUE } from "./summaryFormat"
import {
    HABITUATION_SENSITISATION_TASK_VERSION,
    HS_EVENT_ORDERS,
    HS_GEOMETRY,
    HS_MATERIAL_VERSION,
    HS_STAGE,
    HS_STANDARD_SHAPES,
    HS_STRUCTURE,
    HS_THRESHOLDS,
    HS_TIMING,
    type HabituationSensitisationSettings
} from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useResponseFields } from "./useResponseFields"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import { numberTag } from "../locale"
import { HABITUATION_SENSITISATION_MATERIAL_SPEC } from "./material/neutralSpecs"
import { resolveMaterial } from "./material/resolve"
import { keyLabel } from "@/lib/keys"

// assumed until a part's frames are measured
const FALLBACK_FRAME_MS = 1000 / 60
const STAGE = HS_GEOMETRY.STAGE_PX
const CENTRE = HS_GEOMETRY.CENTRE_PX
// the 1-px border drawn inside the 320 x 320 box, so the stage coordinates stay exact
const STAGE_STYLE: React.CSSProperties = { width: STAGE, height: STAGE, background: HS_GEOMETRY.BACKGROUND, boxShadow: `inset 0 0 0 1px ${HS_GEOMETRY.BORDER}` }
// layers start hidden; the frame callbacks show and hide them (React never changes this again)
const HIDDEN: React.CSSProperties = { visibility: "hidden" }
// F / the left field = left, J / the right field = right (key names and physical keys)
// keys.ts tokens, matched with keyMode "physicalAlso" (the letter or the physical key)
const FIELD_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["j"]]
const KEY_HINTS = FIELD_KEYS.map(([token]) => keyLabel(token))
const SIDES: readonly HsDirection[] = ["L", "R"]

type Step = HsSequenceStep | "feedback" | "timeoutNote" | "iti"
type Phase = "START" | "PREPARE" | "TRIAL" | "HOLD" | "GATE" | "PAUSE1" | "PAUSE2" | "PAUSED" | "QUESTION" | "THANKS" | "COMPLETE"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "GATE", "PAUSE1", "PAUSE2", "PAUSED", "QUESTION"])
// screens that check the room before their button
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "GATE", "PAUSE1", "PAUSE2", "PAUSED"])
// from the square's or the cross's first frame to the answer a change of the view voids the trial
const CRITICAL_STEPS: ReadonlySet<Step> = new Set<Step>(["evLead", "event", "evAfter", "fixation", "pre", "arrow", "blank"])
// part 3's square and the second after it: no trial yet, but the window has
// begun (an interruption voids it); the 300 ms before the square (evLead)
// count as the time before a trial's first frame
const EVENT_STEPS: ReadonlySet<Step> = new Set<Step>(["event", "evAfter"])
// presses here are ignored and counted
const EARLY_STEPS: ReadonlySet<Step> = new Set<Step>(["evLead", "event", "evAfter", "fixation", "pre"])
// keys that would scroll the page: never while the stage is on
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
const PART_TOTALS: Record<HsPart, number> = {
    practice: HS_STRUCTURE.PRACTICE_TRIALS,
    p1: HS_STRUCTURE.PART1_TRIALS,
    p2: HS_STRUCTURE.PART2_TRIALS,
    p3: HS_STRUCTURE.PART3_TRIALS
}
// the main trials before each part (the progress bar of the page)
const DONE_BEFORE: Record<HsMainPart, number> = { p1: 0, p2: HS_STRUCTURE.PART1_TRIALS, p3: HS_STRUCTURE.PART1_TRIALS + HS_STRUCTURE.PART2_TRIALS }

// the view as the stage guard records it: window width, pixel ratio, pinch zoom and orientation
function currentView(): StageSnapshot {
    return captureStage(window, { orientation: currentOrientation() })
}

function resolutionQuery(locked: StageSnapshot | null): MediaQueryList | null {
    return locked && typeof window.matchMedia === "function" ? window.matchMedia(`(resolution: ${locked.devicePixelRatio}dppx)`) : null
}

function showLayer(layer: HTMLElement | null, visible: boolean) {
    if (layer) layer.style.visibility = visible ? "visible" : "hidden"
}

function inputMethodOf(method: string): HsInputMethod {
    return method === "touch" || method === "pen" || method === "mouse" || method === "assistive" ? method : "key"
}

// the practice feedback: what the student did (too early under 150 ms, the side, or no answer)
function practiceFeedbackOf(end: HsTrialEnd, direction: HsDirection): Feedback {
    if (end.kind !== "answer") return "slow"
    if (end.rtMs < HS_THRESHOLDS.MIN_RT_MS) return "early"
    return end.side === direction ? "correct" : "wrong"
}

function drawStandardShape(): HsStandardShape {
    return HS_STANDARD_SHAPES[Math.random() < 0.5 ? 0 : 1]
}

function drawEventOrder(): HsEventOrder {
    return HS_EVENT_ORDERS[Math.random() < 0.5 ? 0 : 1]
}

// --- the stage pieces --------------------------------------------------------------

// the small cross in the middle: two 2-px bars in a 16 x 16 box
const FixationCross = () => {
    const size = HS_GEOMETRY.FIXATION_PX
    const stroke = HS_GEOMETRY.FIXATION_STROKE_PX
    return (
        <span className="absolute block" style={{ left: CENTRE - size / 2, top: CENTRE - size / 2, width: size, height: size }} data-hs-cross="">
            <svg className="block" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false">
                <rect x={0} y={(size - stroke) / 2} width={size} height={stroke} fill={HS_GEOMETRY.INK} />
                <rect x={(size - stroke) / 2} y={0} width={stroke} height={size} fill={HS_GEOMETRY.INK} />
            </svg>
        </span>
    )
}

// the arrow: a filled isosceles triangle, 20 px long in its direction, 24 px wide, centred in the middle
const Arrow = ({ direction }: { direction: HsDirection }) => {
    const length = HS_GEOMETRY.ARROW_LENGTH_PX
    const base = HS_GEOMETRY.ARROW_BASE_PX
    const points = direction === "L" ? `0,${base / 2} ${length},0 ${length},${base}` : `${length},${base / 2} 0,0 0,${base}`
    return (
        <span className="absolute block" style={{ left: CENTRE - length / 2, top: CENTRE - base / 2, width: length, height: base }} data-hs-arrow={direction}>
            <svg className="block" width={length} height={base} viewBox={`0 0 ${length} ${base}`} aria-hidden="true" focusable="false">
                <polygon points={points} fill={HS_GEOMETRY.INK} />
            </svg>
        </span>
    )
}

// a shape in its 36 x 36 box: the disc or the plus with 18-px bars
const HsShape = ({ shape, size = HS_GEOMETRY.SHAPE_PX }: { shape: HsShapeName; size?: number }) => {
    const bar = (HS_GEOMETRY.CROSS_BAR_PX / HS_GEOMETRY.SHAPE_PX) * size
    return (
        <svg className="block" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false">
            {shape === "disc"
                ? <circle cx={size / 2} cy={size / 2} r={size / 2} fill={HS_GEOMETRY.INK} />
                : <path d={`M${(size - bar) / 2} 0h${bar}v${(size - bar) / 2}h${(size - bar) / 2}v${bar}h${-(size - bar) / 2}v${(size - bar) / 2}h${-bar}v${-(size - bar) / 2}h${-(size - bar) / 2}v${-bar}h${(size - bar) / 2}z`} fill={HS_GEOMETRY.INK} />}
        </svg>
    )
}

// the stage coordinates of a shape's place: the disc at the corners, the plus at the sides
function placeOf(shape: HsShapeName, position: number): readonly [number, number] {
    const places = shape === "disc" ? HS_GEOMETRY.DIAGONAL_POSITIONS : HS_GEOMETRY.SIDE_POSITIONS
    return places[Math.min(places.length, Math.max(1, position)) - 1]
}

const ShapeAt = ({ shape, position }: { shape: HsShapeName; position: number }) => {
    const [x, y] = placeOf(shape, position)
    const size = HS_GEOMETRY.SHAPE_PX
    return (
        <span className="absolute block" style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }} data-hs-shape={shape} data-hs-position={position}>
            <HsShape shape={shape} />
        </span>
    )
}

// part 3's square in the middle: large and dark, or small and pale
const EventSquare = ({ type }: { type: HsEventType }) => {
    const size = type === "large" ? HS_GEOMETRY.LARGE_EVENT_PX : HS_GEOMETRY.SMALL_EVENT_PX
    return (
        <span
            className="absolute block"
            style={{ left: CENTRE - size / 2, top: CENTRE - size / 2, width: size, height: size, background: type === "large" ? HS_GEOMETRY.LARGE_EVENT_COLOUR : HS_GEOMETRY.SMALL_EVENT_COLOUR }}
            data-hs-event-square={type}
        />
    )
}

const SideLabel = ({ side }: { side: HsDirection }) => (side === "L"
    ? <><span aria-hidden="true">◀ </span><span>left</span></>
    : <><span>right</span><span aria-hidden="true"> ▶</span></>)

// the two answer fields (150 x 64, 20 px apart), as on the stage's row below it
const FieldsPreview = () => (
    <div className="flex justify-center" style={{ gap: HS_GEOMETRY.FIELD_GAP_PX, marginTop: HS_GEOMETRY.FIELD_TOP_GAP_PX, width: STAGE }}>
        {SIDES.map((side) => (
            <span key={side} className="flex items-center justify-center rounded-xl border-2 border-[#404040] bg-white text-base font-semibold text-[#1a1a1a]" style={{ width: HS_GEOMETRY.FIELD_WIDTH_PX, height: HS_GEOMETRY.FIELD_HEIGHT_PX }}>
                <span><SideLabel side={side} /></span>
            </span>
        ))}
    </div>
)

const IntroText = () => (
    // the specification's intro (German: verbatim); it names the shapes, not their timing
    <p>A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.</p>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Which Way Does the Arrow Point?</h3>
        <div className="font-medium"><IntroText /></div>
        <p>In a classroom session, the explanation and the results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">8 practice trials, then 3 parts with 180 trials in all</p>
    </div>
)

// a static example on the instructions page: the stage with the cross, then
// the arrow pointing left, with both answer fields; no shape and no square
// (any shape shown would be a first exposure of the repeated stimulus)
const PREVIEW_SCALE = 0.55
const PREVIEW_HEIGHT = STAGE + HS_GEOMETRY.FIELD_TOP_GAP_PX + HS_GEOMETRY.FIELD_HEIGHT_PX
const PreviewComp = () => (
    <div className="flex w-full max-w-md flex-wrap justify-center gap-3" aria-hidden="true">
        {(["cross", "arrow"] as const).map((kind) => (
            <div key={kind} className="flex flex-col items-center gap-1 text-center" style={{ width: STAGE * PREVIEW_SCALE }}>
                <div style={{ width: STAGE * PREVIEW_SCALE, height: PREVIEW_HEIGHT * PREVIEW_SCALE }}>
                    <div className="origin-top-left" style={{ width: STAGE, transform: `scale(${PREVIEW_SCALE})` }}>
                        <div className="relative [forced-color-adjust:none]" style={STAGE_STYLE}>
                            {kind === "cross" ? <FixationCross /> : <Arrow direction="L" />}
                        </div>
                        <div className="[forced-color-adjust:none]"><FieldsPreview /></div>
                    </div>
                </div>
                <span className="text-xs text-muted-foreground">{kind === "cross" ? <span>A cross in the middle</span> : <span>Then the arrow: here to the left (F)</span>}</span>
            </div>
        ))}
    </div>
)

// --- runner ------------------------------------------------------------------------

interface Presented {
    trial: HsPlanTrial
    practiceRound: number | null
    // part 3: the first trial of a window starts with its square
    withEvent: boolean
    // part 3: the window was interrupted before this trial
    windowVoided: boolean
}

// why the run paused, and whether that voided the trial on screen
interface Pause {
    reason: "hidden" | "geometry" | "notVisible"
    voided: boolean
}

type Feedback = "correct" | "wrong" | "slow" | "early"
type PrepareThen = "segment" | "next" | "same" | "held"

const RunnerComp = ({ assignment, runContext, onComplete }: { config: HabituationSensitisationSettings; assignment?: Record<string, string>; runContext?: TaskRunContext; onComplete: (records: HsRecord[]) => void }) => {
    const locale = useLocale()
    const keyboardLikely = useKeyboardLikely()
    const questionId = useId()
    // the server's assignment (drawn on /try), the interface language and the
    // whole plan of the run, frozen at its start
    const [standardShape] = useState<HsStandardShape>(() => (isStandardShape(assignment?.standardShape) ? assignment.standardShape : drawStandardShape()))
    const [eventOrder] = useState<HsEventOrder>(() => (isEventOrder(assignment?.eventOrder) ? assignment.eventOrder : drawEventOrder()))
    const [plan] = useState(() => buildHabituationPlan(drawSeed(), standardShape, eventOrder))
    const [uiLanguage] = useState<"de" | "en">(() => resolveMaterial(HABITUATION_SENSITISATION_MATERIAL_SPEC, locale).materialLanguage as "de" | "en")
    // both markers are read before either is set: a repeat in this session
    // run, and the shapes shown on this device before (an earlier session or /try)
    const markerKey = repeatMarkerKey("habituation_sensitisation", runContext)
    const materialKey = materialMarkerKey("habituation_sensitisation", HS_MATERIAL_VERSION)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const [seenOnDevice] = useState(() => hasRepeatMarker(materialKey) || hasRepeatMarker(markerKey))
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const keyGuard = useKeyPressGuard()
    const endTask = useEndTask()
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))

    const [phase, setPhase] = useState<Phase>("START")
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    const [step, setStep] = useState<Step | null>(null)
    const [feedback, setFeedback] = useState<Feedback | null>(null)
    const [pause, setPause] = useState<Pause>({ reason: "hidden", voided: true })
    const [segment, setSegment] = useState<HsPart>("practice")
    const [gate, setGate] = useState<"pass" | "fail">("pass")
    const [progress, setProgress] = useState<{ part: HsPart; number: number }>({ part: "practice", number: 1 })
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")
    const [choice, setChoice] = useState<HsSeenBefore | null>(null)

    const recordsRef = useRef<HsRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    // the presentation whose record is written
    const finishedRef = useRef(0)
    // the answer of the running presentation, waiting for the arrow's end
    const responseRef = useRef<{ presentation: number; end: HsTrialEnd } | null>(null)
    const earlyRef = useRef(0)
    const blursRef = useRef(0)
    const sequenceRef = useRef<FrameSequenceHandle<HsSequenceStep> | null>(null)
    const segmentRef = useRef<HsPart>("practice")
    const practiceRoundRef = useRef(1)
    const practiceCorrectRef = useRef<number[]>([])
    // what the preparation does: measure the frames (start of a part, or a
    // pause during the measurement), then the part's first trial, the next
    // one, the same one again (without its square: withEvent false) or the
    // step that waited for the end dialog
    const prepareRef = useRef<{ measure: boolean; then: PrepareThen; withEvent?: boolean }>({ measure: true, then: "segment" })
    const holdActionRef = useRef<() => void>(() => undefined)
    // part 3: a window is running (from its square to its sixth trial) and was interrupted
    const unitActiveRef = useRef(false)
    const voidWindowRef = useRef(false)
    // the view the run compares with outside a trial: the window width, the
    // pixel ratio, the pinch zoom and the orientation at the last button
    const layoutLockRef = useRef<StageSnapshot | null>(null)
    const layoutChangedRef = useRef<() => void>(() => undefined)
    const frameMsRef = useRef<Record<HsPart, number | null>>({ practice: null, p1: null, p2: null, p3: null })
    const framePlanRef = useRef<HsFramePlan>(hsFramePlanFor(FALLBACK_FRAME_MS))
    const measurementsRef = useRef<HsMeasurement[]>([])
    const markedRef = useRef(false)
    const startedAtRef = useRef<number | null>(null)
    const viewportRef = useRef<string | null>(null)
    const seenBeforeRef = useRef<HsSeenBefore | null>(null)
    const armedAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const fixationRef = useRef<HTMLDivElement>(null)
    const shapeRef = useRef<HTMLDivElement>(null)
    const arrowRef = useRef<HTMLDivElement>(null)
    const eventRef = useRef<HTMLDivElement>(null)
    const leftFieldRef = useRef<HTMLDivElement>(null)
    const rightFieldRef = useRef<HTMLDivElement>(null)
    const probeBoxRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const questionRef = useRef<HTMLParagraphElement>(null)
    const questionBlockRef = useRef<HTMLDivElement>(null)
    const interruptRef = useRef<(reason: "hidden" | "geometry") => void>(() => undefined)
    const answerRef = useRef<(index: number, method: string, rtMs: number) => void>(() => undefined)
    const earlyPressRef = useRef<() => void>(() => undefined)
    const arrowEndRef = useRef<() => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason === "hidden" ? "hidden" : "geometry"), []))
    const onFieldAnswer = useCallback((index: number, method: string, _timeStamp: number, rtMs: number) => answerRef.current(index, method, rtMs), [])
    const onFieldEarly = useCallback(() => earlyPressRef.current(), [])
    const fields = useResponseFields({ keys: FIELD_KEYS, keyMode: "physicalAlso", keyGuard, onAnswer: onFieldAnswer, onEarly: onFieldEarly })

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + HS_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + HS_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    const hideLayers = useCallback(() => {
        for (const layer of [fixationRef.current, shapeRef.current, arrowRef.current, eventRef.current]) showLayer(layer, false)
        if (stageRef.current) stageRef.current.dataset.hsStep = ""
    }, [])

    // the room before a button: the runner's width and the window's height, else the hint
    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeBoxRef.current
            if (!box) return
            setFit(fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, HS_STAGE) ? "ok" : "tooSmall")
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
        if (screenButtonReady && !endTask.stateRef.current.open) screenButtonRef.current?.focus({ preventScroll: true })
    }, [endTask.stateRef, gate, phase, screenButtonReady])

    // the final question appears: into the room below the header, and the
    // question takes the focus (read first; Tab goes on to the first card),
    // unless the end dialog opened on this screen
    useEffect(() => {
        if (phase !== "QUESTION" || endTask.stateRef.current.open) return
        if (questionBlockRef.current) revealArea(questionBlockRef.current)
        questionRef.current?.focus({ preventScroll: true })
    }, [endTask.stateRef, phase])

    // a pause inside a window of part 3 takes its remaining trials out of the comparison of the squares
    const voidIfInWindow = useCallback(() => {
        if (unitActiveRef.current) voidWindowRef.current = true
    }, [])

    const pauseRun = useCallback((next: Pause) => {
        voidIfInWindow()
        setFeedback(null)
        hideLayers()
        setPause(next)
        goStep(null)
        go("PAUSED")
    }, [go, goStep, hideLayers, voidIfInWindow])

    const finish = useCallback((outcome: { skipped?: boolean; aborted?: boolean; abortPhase?: string | null }) => {
        sequenceRef.current?.stop()
        sequenceRef.current = null
        disarmGuard()
        fields.close()
        wakeLock.release()
        const startedAt = startedAtRef.current
        const end: HsEndRecord = {
            kind: "end",
            skipped: outcome.skipped === true,
            aborted: outcome.aborted === true,
            abortPhase: outcome.aborted ? ((outcome.abortPhase ?? null) as HsAbortPhase | null) : null,
            repeat,
            seenOnDevice,
            seenBefore: seenBeforeRef.current,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            materialVersion: HS_MATERIAL_VERSION,
            uiLanguage,
            standardShape,
            eventOrder,
            measurements: measurementsRef.current,
            viewport: viewportRef.current,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            windowBlurs: blursRef.current,
            durationSec: startedAt === null ? null : Number(((performance.now() - startedAt) / 1000).toFixed(1)),
            practiceCorrect: practiceCorrectRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [disarmGuard, eventOrder, fields, go, plan, repeat, seenOnDevice, standardShape, uiLanguage, wakeLock])

    const startTrial = useCallback((part: HsPart, at: number, options: { withEvent?: boolean; restart?: boolean } = {}) => {
        const trial = part === "practice" ? plan.practice[practiceRoundRef.current - 1]?.[at] : hsPartTrials(plan, part)[at]
        if (!trial) return
        // the first main trial: both markers from here on
        if (part === "p1" && at === 0 && !markedRef.current) {
            markedRef.current = true
            setRepeatMarker(markerKey)
            setRepeatMarker(materialKey)
        }
        // a new window of part 3 begins with its square (running from the
        // square's first frame, see the sequence)
        const firstOfWindow = part === "p3" && trial.windowPos === 1
        if (firstOfWindow && !options.restart) {
            voidWindowRef.current = false
            unitActiveRef.current = false
        }
        presentationRef.current += 1
        const presented: Presented = {
            trial,
            practiceRound: part === "practice" ? practiceRoundRef.current : null,
            withEvent: firstOfWindow && options.withEvent !== false,
            windowVoided: part === "p3" && voidWindowRef.current
        }
        presentedRef.current = presented
        responseRef.current = null
        earlyRef.current = 0
        fields.close()
        hideLayers()
        setCurrent(presented)
        setFeedback(null)
        goStep(null)
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [fields, go, goStep, hideLayers, markerKey, materialKey, plan])

    // where the next trial would start: not while "End task" waits (its
    // dialog opens now and the stage stays empty; Continue takes this step)
    const endTrialEnded = endTask.trialEnded
    const proceed = useCallback((action: () => void, startsTrial: boolean) => {
        if (!startsTrial) {
            action()
            // a waiting request opens its dialog on the screen that follows
            endTrialEnded()
            return
        }
        if (endTrialEnded()) {
            holdActionRef.current = action
            voidIfInWindow()
            hideLayers()
            goStep(null)
            go("HOLD")
            return
        }
        action()
    }, [endTrialEnded, go, goStep, hideLayers, voidIfInWindow])

    const endPractice = useCallback(() => {
        const round = practiceRoundRef.current
        const correct = recordsRef.current.filter((record): record is HsTrialRecord => record.kind === "trial" && record.part === "practice" && record.practiceRound === round && record.response === record.direction && record.status !== "p" && record.rtMs !== null).length
        practiceCorrectRef.current = [...practiceCorrectRef.current, correct]
        // the frame's practice label goes off now
        reportPracticeEnded()
        setGate(correct >= HS_STRUCTURE.PRACTICE_PASS || round >= HS_STRUCTURE.PRACTICE_ROUNDS ? "pass" : "fail")
        go("GATE")
    }, [go])

    // the next trial, screen or the end, after a trial or a pause
    const advance = useCallback(() => {
        const presented = presentedRef.current
        if (!presented) return
        const part = presented.trial.part
        const next = presented.trial.index + 1
        if (next < PART_TOTALS[part]) {
            proceed(() => startTrial(part, next), true)
            return
        }
        if (part === "practice") {
            proceed(endPractice, false)
            return
        }
        disarmGuard()
        if (part === "p1") proceed(() => go("PAUSE1"), false)
        else if (part === "p2") proceed(() => go("PAUSE2"), false)
        else {
            // the end of part 3: the screen may lock again
            wakeLock.release()
            proceed(() => go("QUESTION"), false)
        }
    }, [disarmGuard, endPractice, go, proceed, startTrial, wakeLock])

    // one presentation ends: an answer, the time limit, or an interruption
    const finishTrial = useCallback((end: HsTrialEnd) => {
        const presented = presentedRef.current
        if (!presented || finishedRef.current === presentationRef.current) return
        finishedRef.current = presentationRef.current
        const sequence = sequenceRef.current
        sequence?.stop()
        sequenceRef.current = null
        disarmGuard()
        fields.close()
        hideLayers()
        const part = presented.trial.part
        const record = buildHabituationTrialRecord({
            trial: presented.trial,
            practiceRound: presented.practiceRound,
            windowVoided: presented.windowVoided,
            end,
            frameMs: frameMsRef.current[part] ?? FALLBACK_FRAME_MS,
            frames: framePlanRef.current,
            log: sequence?.log() ?? { onsets: {}, intervals: {} },
            earlyPresses: earlyRef.current,
            timestampIso: new Date().toISOString()
        })
        recordsRef.current = [...recordsRef.current, record]
        // the last trial for checks in the browser
        const root = rootRef.current
        const log = sequence?.log()
        if (root) {
            root.dataset.hsLastPart = record.part
            root.dataset.hsLastIndex = String(record.index)
            root.dataset.hsLastStatus = record.status
            root.dataset.hsLastTechnical = record.technical ?? "none"
            root.dataset.hsLastResponse = record.response ?? "none"
            root.dataset.hsLastRt = record.rtMs === null ? "" : String(record.rtMs)
            root.dataset.hsLastInput = record.inputMethod ?? "none"
            root.dataset.hsLastEarly = String(record.earlyPresses)
            root.dataset.hsLastVoided = record.windowVoided ? "yes" : "no"
            root.dataset.hsLastEventFault = record.eventFault ? "yes" : "no"
            root.dataset.hsLastFixationMs = record.fixationMeasuredMs === null ? "" : String(record.fixationMeasuredMs)
            root.dataset.hsLastPreMs = record.preMeasuredMs === null ? "" : String(record.preMeasuredMs)
            root.dataset.hsLastArrowMs = record.arrowMeasuredMs === null ? "" : String(record.arrowMeasuredMs)
            root.dataset.hsLastEventMs = record.eventMeasuredMs === null ? "" : String(record.eventMeasuredMs)
            root.dataset.hsLastOnsets = (["evLead", "event", "evAfter", "fixation", "pre", "arrow", "blank"] as const)
                .map((id) => (typeof log?.onsets[id] === "number" ? `${id}:${(log.onsets[id] as number).toFixed(1)}` : ""))
                .filter(Boolean)
                .join(" ")
            root.dataset.hsLastFinishedAt = performance.now().toFixed(1)
        }
        if (part !== "practice") {
            const done = recordsRef.current.filter((item) => item.kind === "trial" && item.part !== "practice").length
            reportTaskProgress(done, HS_STRUCTURE.MAIN_TRIALS)
        }
        if (part === "p3") {
            // a frame fault of the square or an interruption voids the window's remaining trials
            if (record.eventFault || end.kind === "technical") voidWindowRef.current = true
            if (presented.trial.windowPos === HS_STRUCTURE.WINDOW_TRIALS) unitActiveRef.current = false
        }
        // the progress line follows between two trials
        setProgress({ part, number: Math.min(PART_TOTALS[part], presented.trial.index + 2) })
        if (end.kind === "technical") {
            // the interruption voided this trial; Continue goes on with the next one
            prepareRef.current = { measure: false, then: "next" }
            pauseRun({ reason: end.reason === "hidden" ? "hidden" : "geometry", voided: true })
            return
        }
        if (part === "practice") {
            // what the student did, whatever the frame check said
            setFeedback(practiceFeedbackOf(end, presented.trial.direction))
            goStep("feedback")
            return
        }
        // "No answer recorded" only after a timeout, then the empty interval
        goStep(record.status === "t" ? "timeoutNote" : "iti")
    }, [disarmGuard, fields, goStep, hideLayers, pauseRun])

    // the trial's frames: started once React has rendered its (hidden) layers
    useLayoutEffect(() => {
        if (presentation === 0) return
        const presented = presentedRef.current
        const stageElement = stageRef.current
        if (!presented || !stageElement) return
        // a view that changed since the last button without an event: pause first
        const locked = layoutLockRef.current
        if (locked && compareStage(locked, currentView()) !== null) {
            layoutChangedRef.current()
            return
        }
        const frames = framePlanRef.current
        const frameMs = frameMsRef.current[presented.trial.part] ?? FALLBACK_FRAME_MS
        const fixationFrames = frames.fixation[String(presented.trial.fixationMs)] ?? framesForDuration(presented.trial.fixationMs, frameMs)
        const markStep = (id: HsSequenceStep) => {
            stepRef.current = id
            stageElement.dataset.hsStep = id
        }
        const arm = () => armGuard({ element: stageElement, orientation: true })
        const steps: FrameSequenceStep<HsSequenceStep>[] = []
        if (presented.withEvent) {
            steps.push(
                {
                    id: "evLead",
                    durationMs: HS_TIMING.EVENT_LEAD_MS,
                    // from here to the answer the page and the stage must not change
                    enter: () => arm()
                },
                {
                    id: "event",
                    frames: frames.event,
                    enter: () => {
                        showLayer(eventRef.current, true)
                        // the window runs from its square's first frame to its sixth trial
                        unitActiveRef.current = true
                    }
                },
                { id: "evAfter", durationMs: HS_TIMING.EVENT_AFTER_MS, enter: () => showLayer(eventRef.current, false) }
            )
        }
        steps.push(
            {
                id: "fixation",
                frames: fixationFrames,
                enter: () => {
                    showLayer(fixationRef.current, true)
                    if (!presented.withEvent) arm()
                }
            },
            // the shape on the first frame of the last 100 ms before the arrow (none in trials without one)
            { id: "pre", frames: frames.pre, enter: () => showLayer(shapeRef.current, true) },
            {
                id: "arrow",
                frames: frames.arrow,
                enter: (timestamp) => {
                    // the shape and the cross go on the frame that shows the arrow
                    showLayer(shapeRef.current, false)
                    showLayer(fixationRef.current, false)
                    showLayer(arrowRef.current, true)
                    fields.open(timestamp, { closesAt: timestamp + HS_TIMING.RESPONSE_LIMIT_MS })
                }
            },
            // the arrow always runs its 200 ms; then the stage is empty until the answer
            { id: "blank", enter: () => showLayer(arrowRef.current, false) }
        )
        sequenceRef.current = startSequence(steps, frameMs, (id) => {
            markStep(id)
            if (id === "arrow") goStep("arrow")
            if (id === "blank") arrowEndRef.current()
        })
        // a page hidden before the first frame (no frame comes while it is hidden)
        if (document.hidden) {
            window.setTimeout(() => {
                if (document.hidden) interruptRef.current("hidden")
            }, 0)
        }
    }, [presentation, armGuard, fields, goStep, startSequence])

    // part 3's square interrupted: no trial was on screen; the window's
    // trials follow after the pause without their square, out of the comparison
    const interruptEvent = useCallback((reason: "hidden" | "geometry") => {
        const presented = presentedRef.current
        if (!presented) return
        sequenceRef.current?.stop()
        sequenceRef.current = null
        disarmGuard()
        fields.close()
        voidWindowRef.current = true
        presentedRef.current = { ...presented, withEvent: false, windowVoided: true }
        prepareRef.current = { measure: false, then: "same", withEvent: false }
        pauseRun({ reason, voided: false })
    }, [disarmGuard, fields, pauseRun])

    // an interruption: a hidden page, or the stage guard's report from the
    // square or the cross to the answer
    const interrupt = useCallback((reason: "hidden" | "geometry") => {
        if (phaseRef.current !== "TRIAL" || finishedRef.current === presentationRef.current) return
        const now = stepRef.current
        if (now === null || now === "evLead") {
            // nothing of the trial was shown yet (no frame, or only the empty
            // stage before a window's square): the same trial after the pause,
            // with its square; the window has not begun, nothing is voided
            const presented = presentedRef.current
            sequenceRef.current?.stop()
            sequenceRef.current = null
            disarmGuard()
            fields.close()
            prepareRef.current = { measure: false, then: "same", withEvent: presented?.withEvent }
            pauseRun({ reason, voided: false })
            return
        }
        if (!CRITICAL_STEPS.has(now)) return
        if (EVENT_STEPS.has(now)) {
            interruptEvent(reason)
            return
        }
        const pending = responseRef.current?.presentation === presentationRef.current ? responseRef.current.end : null
        if (pending) {
            // answered while the arrow was still running: the trial counts, the run pauses
            finishTrial(pending)
            prepareRef.current = { measure: false, then: "next" }
            pauseRun({ reason, voided: false })
            return
        }
        finishTrial({ kind: "technical", reason })
    }, [disarmGuard, fields, finishTrial, interruptEvent, pauseRun])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // the answers (useResponseFields: the first fresh press after the arrow's first frame)
    const answer = useCallback((index: number, method: string, rtMs: number) => {
        if (phaseRef.current !== "TRIAL" || finishedRef.current === presentationRef.current) return
        if (responseRef.current?.presentation === presentationRef.current) return
        const now = stepRef.current
        if (now !== "arrow" && now !== "blank") return
        const end: HsTrialEnd = { kind: "answer", side: SIDES[index] ?? "L", rtMs, method: inputMethodOf(method) }
        responseRef.current = { presentation: presentationRef.current, end }
        // the answer phase ends (also with a press under 150 ms); the arrow runs to its end
        fields.close()
        if (now === "blank") finishTrial(end)
    }, [fields, finishTrial])
    useEffect(() => {
        answerRef.current = answer
        earlyPressRef.current = () => {
            // presses during the square, the cross and the shape are ignored and counted
            if (phaseRef.current !== "TRIAL" || finishedRef.current === presentationRef.current) return
            const now = stepRef.current
            if (now !== null && EARLY_STEPS.has(now)) earlyRef.current += 1
        }
        arrowEndRef.current = () => {
            // the arrow's 200 ms are over: an answer given during it ends the trial now
            const pending = responseRef.current?.presentation === presentationRef.current ? responseRef.current.end : null
            if (pending) finishTrial(pending)
        }
    }, [answer, finishTrial])

    // A hidden page: during the preparation the run pauses (the frames are
    // measured again); during a trial the interruption rule; after the
    // answer it only pauses.
    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) {
                wakeLock.renew()
                return
            }
            const now = phaseRef.current
            if (now === "PREPARE") {
                cancelMeasure()
                pauseRun({ reason: "hidden", voided: false })
                return
            }
            if (now !== "TRIAL") return
            if (finishedRef.current !== presentationRef.current) {
                interruptRef.current("hidden")
                return
            }
            prepareRef.current = { measure: false, then: "next" }
            pauseRun({ reason: "hidden", voided: false })
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [cancelMeasure, pauseRun, wakeLock])

    // a window blur during a part is only counted
    useEffect(() => {
        const onBlur = () => {
            if (phaseRef.current === "TRIAL" && presentedRef.current?.trial.part !== "practice") blursRef.current += 1
        }
        window.addEventListener("blur", onBlur)
        return () => window.removeEventListener("blur", onBlur)
    }, [])

    // Another window width, orientation, zoom or pinch zoom outside the
    // critical steps pauses without voiding anything (during the
    // preparation the frames are measured again); from the square or the
    // cross to the answer the stage guard decides.
    const pauseForLayout = useCallback(() => {
        const now = phaseRef.current
        if (now === "PREPARE") {
            cancelMeasure()
        } else if (now === "TRIAL") {
            const finished = finishedRef.current === presentationRef.current
            const currentStep = stepRef.current
            if (!finished && currentStep !== null && CRITICAL_STEPS.has(currentStep)) return
            if (finished) {
                prepareRef.current = { measure: false, then: "next" }
            } else {
                // nothing of the trial was shown yet (no frame): the same
                // trial starts after the pause
                sequenceRef.current?.stop()
                sequenceRef.current = null
                disarmGuard()
                fields.close()
                prepareRef.current = { measure: false, then: "same", withEvent: presentedRef.current?.withEvent }
            }
        } else {
            return
        }
        pauseRun({ reason: "geometry", voided: false })
    }, [cancelMeasure, disarmGuard, fields, pauseRun])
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
        // a pinch zoom fires no window resize; browser zoom changes the pixel ratio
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

    // the start of a part's (or the practice's) trials
    const startSegment = useCallback(() => {
        const part = segmentRef.current
        startTrial(part, 0)
    }, [startTrial])

    // the preparation before the practice and each part and after a pause:
    // the stage and both answer fields fully into view (stageReveal), then,
    // at a part's start, the frame measurement (60 intervals)
    useEffect(() => {
        if (phase !== "PREPARE") return
        let cancelled = false
        const run = async () => {
            const stageElement = stageRef.current
            const visible = stageElement ? await waitForAreaVisible(stageElement, { also: [leftFieldRef.current, rightFieldRef.current] }) : false
            if (cancelled || phaseRef.current !== "PREPARE") return
            if (!visible) {
                if (document.hidden) return
                pauseRun({ reason: "notVisible", voided: false })
                return
            }
            const currentSegment = segmentRef.current
            if (prepareRef.current.measure) {
                let result = await measure()
                // a page hidden meanwhile gives no plausible median: once more
                if (!cancelled && result.frameMs === null) result = await measure()
                if (cancelled || phaseRef.current !== "PREPARE") return
                const frameMs = result.frameMs
                const framePlan = hsFramePlanFor(frameMs ?? FALLBACK_FRAME_MS)
                const longIntervals = hsCountLongIntervals(result.intervals, frameMs)
                measurementsRef.current = [...measurementsRef.current, {
                    segment: currentSegment,
                    frameMs: frameMs === null ? null : Number(frameMs.toFixed(3)),
                    refreshHz: frameMs === null ? null : Number((1000 / frameMs).toFixed(1)),
                    longIntervals
                }]
                framePlanRef.current = framePlan
                frameMsRef.current = { ...frameMsRef.current, [currentSegment]: frameMs }
                if (currentSegment === "p1" && viewportRef.current === null) viewportRef.current = `${Math.round(window.innerWidth)}x${Math.round(window.innerHeight)}`
                const root = rootRef.current
                if (root) {
                    root.dataset.hsFrameMs = frameMs === null ? "" : frameMs.toFixed(3)
                    root.dataset.hsFramePlan = `${Object.values(framePlan.fixation).join(",")}|${framePlan.pre}|${framePlan.arrow}|${framePlan.event}`
                    root.dataset.hsLongIntervals = String(longIntervals)
                }
                prepareRef.current = { ...prepareRef.current, measure: false }
            }
            const { then, withEvent } = prepareRef.current
            const presented = presentedRef.current
            if (then === "segment") proceed(startSegment, true)
            else if (then === "same" && presented) proceed(() => startTrial(presented.trial.part, presented.trial.index, { withEvent: withEvent ?? true, restart: true }), true)
            else if (then === "held") proceed(holdActionRef.current, true)
            else advance()
        }
        void run()
        return () => {
            cancelled = true
            cancelMeasure()
        }
    }, [advance, cancelMeasure, measure, pauseRun, phase, proceed, startSegment, startTrial])

    // the answer window: 1.5 s from the arrow's frame-stamped onset
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "arrow") return
        let timer = 0
        const onset = sequenceRef.current?.log().onsets.arrow ?? performance.now()
        const tick = () => {
            if (finishedRef.current === presentationRef.current) return
            const elapsed = performance.now() - onset
            if (elapsed >= HS_TIMING.RESPONSE_LIMIT_MS) {
                // an answer given during the arrow waits for its end
                if (responseRef.current?.presentation === presentationRef.current) return
                finishTrial(document.hidden ? { kind: "technical", reason: "hidden" } : { kind: "timeout" })
                return
            }
            timer = window.setTimeout(tick, HS_TIMING.RESPONSE_LIMIT_MS - elapsed)
        }
        tick()
        return () => window.clearTimeout(timer)
    }, [finishTrial, phase, step])

    // the timers after an answer
    useEffect(() => {
        if (phase === "TRIAL" && (step === "feedback" || step === "timeoutNote")) {
            const timer = window.setTimeout(() => {
                if (phaseRef.current !== "TRIAL") return
                setFeedback(null)
                goStep("iti")
            }, step === "feedback" ? HS_TIMING.FEEDBACK_MS : HS_TIMING.TIMEOUT_NOTE_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "TRIAL" && step === "iti") {
            if (rootRef.current) rootRef.current.dataset.hsItiAt = performance.now().toFixed(1)
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "TRIAL") advance()
            }, HS_TIMING.ITI_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = window.setTimeout(() => finish({}), HS_TIMING.THANKS_MS)
            return () => window.clearTimeout(timer)
        }
    }, [advance, finish, goStep, phase, step])

    // every keydown goes through the answer fields (the single caller of the
    // key-press guard); F and J answer only while the arrow's window is open
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            fields.onKeyDown(event)
            const now = phaseRef.current
            if ((now === "TRIAL" || now === "PREPARE" || now === "HOLD") && SCROLL_KEYS.has(event.key)) event.preventDefault()
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [fields])

    useEffect(() => () => wakeLock.release(), [wakeLock])

    // --- the buttons of the screens ---------------------------------------------

    const lockLayout = () => {
        layoutLockRef.current = currentView()
    }
    const beginSegment = (next: HsPart) => {
        if (!isArmed() || fit !== "ok" || endTask.stateRef.current.open) return
        lockLayout()
        if (next === "practice" && startedAtRef.current === null) startedAtRef.current = performance.now()
        // from "Start part 1" to the end of part 3 the screen should stay on
        if (next === "p1") wakeLock.request()
        segmentRef.current = next
        setSegment(next)
        setProgress({ part: next, number: 1 })
        if (next !== "practice") reportTaskProgress(DONE_BEFORE[next], HS_STRUCTURE.MAIN_TRIALS)
        prepareRef.current = { measure: true, then: "segment" }
        go("PREPARE")
    }
    const onSkip = () => {
        if (!isArmed()) return
        finish({ skipped: true })
    }
    const onPracticeAgain = () => {
        if (!isArmed() || fit !== "ok" || endTask.stateRef.current.open) return
        practiceRoundRef.current = 2
        beginSegment("practice")
    }
    const onContinueToPart1 = () => {
        if (!isArmed() || endTask.stateRef.current.open) return
        setGate("pass")
        armedAtRef.current = performance.now() + HS_TIMING.ARM_MS
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || fit !== "ok" || endTask.stateRef.current.open) return
        lockLayout()
        go("PREPARE")
    }
    const onAnswerQuestion = (value: HsSeenBefore | null) => {
        if (!isArmed() || endTask.stateRef.current.open) return
        seenBeforeRef.current = value
        go("THANKS")
    }
    // where the run ends when "End task" is confirmed
    const abortPhaseNow = (): HsAbortPhase => {
        const now = phaseRef.current
        if (now === "GATE") return "practice"
        if (now === "PAUSE1") return "pause1"
        if (now === "PAUSE2") return "pause2"
        if (now === "QUESTION") return "question"
        // the interruption page after a part's last trial (Continue would show
        // the screen after the part): the part is complete
        const presented = presentedRef.current
        if (now === "PAUSED" && prepareRef.current.then === "next" && presented && presented.trial.part !== "practice" && presented.trial.index + 1 >= PART_TOTALS[presented.trial.part]) {
            return presented.trial.part === "p1" ? "pause1" : presented.trial.part === "p2" ? "pause2" : "question"
        }
        const part = segmentRef.current
        return part === "practice" ? "practice" : part === "p1" ? "part1" : part === "p2" ? "part2" : "part3"
    }
    const onEndRequest = () => {
        const now = phaseRef.current
        if (now === "START" || now === "THANKS" || now === "COMPLETE") return
        endTask.request(now === "TRIAL" || now === "PREPARE", abortPhaseNow())
    }
    const onEndCancel = () => {
        endTask.cancel()
        // the stage into view again (the dialog may have scrolled), then the waiting step
        if (phaseRef.current === "HOLD") {
            prepareRef.current = { measure: false, then: "held" }
            go("PREPARE")
        }
    }
    const onEndConfirm = () => {
        endTask.confirm()
        // where the run ends now: a request during the last trial of a part
        // opens its dialog on the screen after that part (the part is complete)
        finish({ aborted: true, abortPhase: abortPhaseNow() })
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const trial = current?.trial ?? null
    const onStage = phase === "TRIAL" || phase === "PREPARE" || phase === "HOLD"
    const practiceStage = (onStage || phase === "PAUSED") && segment === "practice"
    const shapeName = trial ? shapeOfKind(trial.kind, standardShape) : null

    const statusLine = (
        <div role="status" className="flex h-6 items-center justify-center text-sm font-medium text-muted-foreground" style={{ width: STAGE }} data-hs-status="">
            {progress.part === "practice"
                // one inline run: a flex item would drop the spaces at its edges
                ? <span><span>Practice</span><span> · </span>{progress.number}<span> of 8</span></span>
                : progress.part === "p1"
                    ? <span><span>Part 1 of 3</span><span> · </span>{progress.number}<span> of 96</span></span>
                    : progress.part === "p2"
                        ? <span><span>Part 2 of 3</span><span> · </span>{progress.number}<span> of 36</span></span>
                        : <span><span>Part 3 of 3</span><span> · </span>{progress.number}<span> of 48</span></span>}
        </div>
    )

    const showFeedback = phase === "TRIAL" && step === "feedback" && feedback !== null
    const showTimeout = phase === "TRIAL" && step === "timeoutNote"
    const messageText = showFeedback
        ? (feedback === "correct" ? <span>Correct</span> : feedback === "wrong" ? <span>Wrong side</span> : feedback === "slow" ? <span>Too slow</span> : <span>Too early</span>)
        : showTimeout ? <span>No answer recorded</span> : null
    const overlay = messageText && (
        <div className="pointer-events-none absolute inset-x-0 flex justify-center" style={{ top: HS_GEOMETRY.MESSAGE_CENTRE_Y_PX - HS_GEOMETRY.MESSAGE_HEIGHT_PX / 2 }} aria-hidden="true" data-hs-overlay="">
            <div
                className="flex items-center whitespace-nowrap rounded-xl px-4 text-center text-sm font-semibold text-white"
                style={{ height: HS_GEOMETRY.MESSAGE_HEIGHT_PX, maxWidth: HS_GEOMETRY.MESSAGE_MAX_WIDTH_PX, background: HS_GEOMETRY.MESSAGE_BACKGROUND }}
                data-hs-message={showFeedback ? feedback ?? "" : "timeout"}
            >
                {messageText}
            </div>
        </div>
    )

    const stage = (
        <div
            ref={stageRef}
            className="relative shrink-0 select-none overflow-hidden [forced-color-adjust:none]"
            style={STAGE_STYLE}
            data-hs-stage-box=""
            data-hs-kind={trial?.kind}
            data-hs-direction={trial?.direction}
            data-hs-event={current?.withEvent ? trial?.event ?? undefined : undefined}
        >
            <div ref={eventRef} style={HIDDEN} aria-hidden="true" data-hs-layer="event">
                {current?.withEvent && trial?.event ? <EventSquare type={trial.event} /> : null}
            </div>
            <div ref={fixationRef} style={HIDDEN} aria-hidden="true" data-hs-layer="fixation"><FixationCross /></div>
            <div ref={shapeRef} style={HIDDEN} aria-hidden="true" data-hs-layer="shape">
                {trial && shapeName ? <ShapeAt shape={shapeName} position={trial.position} /> : null}
            </div>
            <div ref={arrowRef} style={HIDDEN} aria-hidden="true" data-hs-layer="arrow">
                {trial ? <Arrow direction={trial.direction} /> : null}
            </div>
            {overlay}
        </div>
    )

    // the two answer fields 12 px below the stage, 20 px apart; they never move during a part
    const fieldsRow = (
        <div className="flex shrink-0" style={{ gap: HS_GEOMETRY.FIELD_GAP_PX, marginTop: HS_GEOMETRY.FIELD_TOP_GAP_PX, width: STAGE }} data-hs-fields="">
            {SIDES.map((side, index) => (
                <div key={side} ref={index === 0 ? leftFieldRef : rightFieldRef} style={{ width: HS_GEOMETRY.FIELD_WIDTH_PX, height: HS_GEOMETRY.FIELD_HEIGHT_PX }} data-hs-field={side}>
                    <ResponseField {...fields.fieldProps(index)} label={<SideLabel side={side} />} keyHint={KEY_HINTS[index]} showKeyHint={keyboardLikely} className="h-full w-full" />
                </div>
            ))}
        </div>
    )

    const endHidden = phase === "START" || phase === "THANKS"
    const endControl = (
        <EndTaskControl
            label={<span>End task</span>}
            question={<span>End the task? Your answers so far are saved but only partly evaluated.</span>}
            // "Continue" on the pause screens is "Weiter", here "Weitermachen": its own English words
            continueLabel={<span>Continue the task</span>}
            confirmLabel={<span>End task</span>}
            pendingNote={<span>The dialog opens after this trial.</span>}
            state={endTask.state}
            onRequest={onEndRequest}
            onCancel={onEndCancel}
            onConfirm={onEndConfirm}
            keyGuard={keyGuard}
            hidden={endHidden}
            className="mt-1"
        />
    )
    const buttonsDisabled = endTask.state.open

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px stage; a narrower one gets the
        // room notice (HS_STAGE). The texts keep a padding of their own
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center gap-4 sm:mx-0 sm:w-full [@media(max-height:480px)]:gap-2"
            data-hs-phase={phase}
            data-hs-step={step ?? undefined}
            data-hs-part={trial?.part}
            data-hs-index={trial ? trial.index + 1 : undefined}
            data-hs-segment={segment}
            data-hs-fit={fitEnabled ? fit : undefined}
            data-hs-seed={plan.seed}
            data-hs-standard-shape={standardShape}
            data-hs-event-order={eventOrder}
            data-hs-language={uiLanguage}
            data-hs-repeat={repeat ? "yes" : "no"}
            data-hs-seen-on-device={seenOnDevice ? "yes" : "no"}
            data-hs-gate={phase === "GATE" ? gate : undefined}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <div className="text-base font-medium leading-relaxed [@media(max-height:480px)]:text-sm"><IntroText /></div>
                    {/* the specification's material note */}
                    <p className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm" data-hs-content-note="">In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("practice")} data-hs-start="">Start practice</Button>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-hs-skip="">Skip task</Button>
                    </div>
                </div>
            )}

            {onStage && (
                <div className="flex flex-col items-center" data-hs-area="">
                    {statusLine}
                    {stage}
                    {fieldsRow}
                </div>
            )}
            {/* announced, not shown twice: the practice feedback and the timeout note */}
            <div role="status" aria-live="polite" className="sr-only" data-hs-live="">{messageText}</div>

            {phase === "GATE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2" data-hs-gate-screen={gate}>
                    {gate === "pass"
                        ? <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.</p>
                        : <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).</p>}
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && (gate === "pass"
                        ? <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("p1")} data-hs-start-part="1">Start part 1</Button>
                        : (
                            <div className="flex flex-wrap justify-center gap-3">
                                <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={onPracticeAgain} data-hs-practice-again="">Practise again</Button>
                                <Button size="lg" variant="outline" className="min-h-[44px]" disabled={buttonsDisabled} onKeyDown={ignoreRepeat} onClick={onContinueToPart1} data-hs-continue-part1="">Continue to part 1</Button>
                            </div>
                        ))}
                </div>
            )}

            {phase === "PAUSE1" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2" data-hs-pause="1">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("p2")} data-hs-start-part="2">Start part 2</Button>}
                </div>
            )}

            {phase === "PAUSE2" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2" data-hs-pause="2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("p3")} data-hs-start-part="3">Start part 3</Button>}
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-hs-paused={pause.reason} data-hs-voided={pause.voided ? "yes" : "no"}>
                    {/* "does not count" only when the pause voided the trial on screen */}
                    <p role="status" className="text-lg font-semibold">
                        {pause.reason === "notVisible"
                            ? "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue."
                            : pause.voided
                                ? "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows."
                                : "The task was briefly interrupted (page in the background or window changed). The next trial follows."}
                    </p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={onResume} data-hs-continue="">Continue</Button>}
                </div>
            )}

            {phase === "QUESTION" && (
                <div ref={questionBlockRef} className="flex w-full max-w-xl flex-col items-stretch gap-4 px-2" data-hs-question="">
                    <p ref={questionRef} id={questionId} tabIndex={-1} className="text-center text-lg font-semibold outline-none">One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?</p>
                    <ChoiceCards<HsSeenBefore>
                        options={[
                            { value: "yes", label: <span>Yes</span> },
                            { value: "no", label: <span>No</span> },
                            { value: "unsure", label: <span>Not sure</span> }
                        ]}
                        value={choice}
                        onChange={setChoice}
                        labelledBy={questionId}
                        layout="responsive"
                    />
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button size="lg" className="min-h-[44px]" disabled={choice === null || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => onAnswerQuestion(choice)} data-hs-question-done="">Done</Button>
                        <Button size="lg" variant="outline" className="min-h-[44px]" disabled={buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => onAnswerQuestion(null)} data-hs-question-skip="">Skip question</Button>
                    </div>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl px-2 text-center text-lg font-semibold" data-hs-thanks="">Thank you! Your answers are saved.</p>
            )}

            {endControl}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeBoxRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-hs-probe-box="" />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

// a number in the page's language (German: decimal comma), at most one
// decimal; no sign on a value that rounds to zero
function formatHsNumber(value: number | null | undefined, locale: string, signed = false): string {
    if (typeof value !== "number" || !Number.isFinite(value)) return NO_VALUE
    const rounded = Math.round(value * 10) / 10
    const text = new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 1, useGrouping: false }).format(Math.abs(rounded))
    if (rounded === 0) return text
    return `${rounded < 0 ? "−" : signed ? "+" : ""}${text}`
}

const ABORT_ORDER: readonly HsAbortPhase[] = ["practice", "part1", "pause1", "part2", "pause2", "part3", "question"]
// the last phase in which a value of the part can still be missing because the run ended
const LAST_PHASE_OF: Record<HsMainPart, HsAbortPhase> = { p1: "part1", p2: "part2", p3: "part3" }

// why a tile has no value: the run ended before the end of its part, or too few valid answers
const MissingReason = ({ summary, part }: { summary: HsSummary; part: HsMainPart }) => {
    const phase = summary.aborted ? summary.abortPhase : null
    const ended = phase !== null && ABORT_ORDER.indexOf(phase) <= ABORT_ORDER.indexOf(LAST_PHASE_OF[part])
    return ended ? <span>not reached (task ended earlier)</span> : <span>not available (too few valid answers)</span>
}

// the eight personal slowings in the class figure's grouping, with the zero line
const FIGURE_SLOTS: ReadonlyArray<{ key: keyof HsSummary; group: number }> = [
    { key: "costS1", group: 0 },
    { key: "costS2", group: 0 },
    { key: "costS3", group: 0 },
    { key: "costS4", group: 0 },
    { key: "costT2Same", group: 1 },
    { key: "costT2New", group: 1 },
    { key: "costT3Small", group: 2 },
    { key: "costT3Large", group: 2 }
]
const FIGURE_W = 440
const FIGURE_H = 208
// the unit "ms" stands above the tick labels
const PLOT = { left: 52, right: 428, top: 28, bottom: 146 }
// the width of a slot per group: part 3's labels ("after small", "nach
// klein") need the most room, the section numbers the least
const GROUP_SLOT_W = [26, 44, 70] as const
const GROUP_GAP = 20
// the centre of each slot: the three groups side by side, centred in the plot
const SLOT_X: readonly number[] = (() => {
    const total = FIGURE_SLOTS.reduce((sum, slot) => sum + GROUP_SLOT_W[slot.group], 0) + 2 * GROUP_GAP
    let x = PLOT.left + (PLOT.right - PLOT.left - total) / 2
    let group = FIGURE_SLOTS[0].group
    return FIGURE_SLOTS.map((slot) => {
        if (slot.group !== group) {
            x += GROUP_GAP
            group = slot.group
        }
        const centre = x + GROUP_SLOT_W[slot.group] / 2
        x += GROUP_SLOT_W[slot.group]
        return centre
    })
})()

function niceHalfRange(values: number[]): number {
    const largest = Math.max(20, ...values.map((value) => Math.abs(value)))
    for (const step of [20, 25, 50, 75, 100, 150, 200, 300, 500, 1000]) if (largest <= step) return step
    return Math.ceil(largest / 500) * 500
}

const CategoryLabel = ({ index }: { index: number }) => {
    if (index < 4) return <>{String(index + 1)}</>
    if (index === 4) return <tspan>familiar</tspan>
    if (index === 5) return <tspan>new</tspan>
    if (index === 6) return <tspan>after small</tspan>
    return <tspan>after large</tspan>
}

const GroupLabel = ({ group }: { group: number }) => (group === 0 ? <tspan>Part 1</tspan> : group === 1 ? <tspan>Part 2</tspan> : <tspan>Part 3</tspan>)

// the figure's eight values for screen readers (the figure is an image):
// one text per label, so the runtime copy translates it
const OwnValueLabel = ({ index }: { index: number }) => {
    if (index === 0) return <span>Part 1, section 1</span>
    if (index === 1) return <span>Part 1, section 2</span>
    if (index === 2) return <span>Part 1, section 3</span>
    if (index === 3) return <span>Part 1, section 4</span>
    if (index === 4) return <span>Part 2, familiar shape</span>
    if (index === 5) return <span>Part 2, new shape</span>
    if (index === 6) return <span>Part 3, after the small patch</span>
    return <span>Part 3, after the large patch</span>
}

const OwnValues = ({ summary, locale }: { summary: HsSummary; locale: string }) => (
    <ul className="sr-only" data-hs-own-values="">
        {FIGURE_SLOTS.map((slot, index) => {
            const value = summary[slot.key]
            return (
                <li key={String(slot.key)}>
                    <OwnValueLabel index={index} />{": "}
                    {typeof value === "number" && Number.isFinite(value)
                        ? <>{formatHsNumber(value, locale, true)}{"\u00a0"}<span>ms</span></>
                        : <MissingReason summary={summary} part={slot.group === 0 ? "p1" : slot.group === 1 ? "p2" : "p3"} />}
                </li>
            )
        })}
    </ul>
)

const OwnFigure = ({ summary, locale }: { summary: HsSummary; locale: string }) => {
    const values = FIGURE_SLOTS.map((slot) => {
        const value = summary[slot.key]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    })
    const half = niceHalfRange(values.filter((value): value is number => value !== null))
    const xOf = (index: number) => SLOT_X[index]
    const yOf = (value: number) => PLOT.top + ((half - value) / (2 * half)) * (PLOT.bottom - PLOT.top)
    const groups = [0, 1, 2].map((group) => FIGURE_SLOTS.map((slot, index) => ({ slot, index })).filter(({ slot }) => slot.group === group).map(({ index }) => index))
    const ticks = [half, half / 2, 0, -half / 2, -half]
    return (
        <svg className="block h-auto w-full max-w-[480px]" viewBox={`0 0 ${FIGURE_W} ${FIGURE_H}`} role="img" aria-label="Your slowing by the shape per part (ms)" data-hs-own-figure="">
            {ticks.map((tick) => (
                <g key={tick}>
                    <line x1={PLOT.left} x2={PLOT.right} y1={yOf(tick)} y2={yOf(tick)} stroke="currentColor" strokeOpacity={tick === 0 ? 0.7 : 0.12} strokeWidth={tick === 0 ? 1.5 : 1} strokeDasharray={tick === 0 ? "5 4" : undefined} data-hs-zero-line={tick === 0 ? "" : undefined} />
                    <text x={PLOT.left - 6} y={yOf(tick) + 4} textAnchor="end" fontSize={11} fill="currentColor" opacity={0.75}>{formatHsNumber(tick, locale, true)}</text>
                </g>
            ))}
            {groups.map((members, group) => {
                const points = members.filter((index) => values[index] !== null)
                return (
                    <g key={group}>
                        {points.length > 1 && (
                            <polyline points={points.map((index) => `${xOf(index)},${yOf(values[index] as number)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={1.5} strokeOpacity={0.6} />
                        )}
                        {points.map((index) => (
                            <circle key={index} cx={xOf(index)} cy={yOf(values[index] as number)} r={4.5} fill="currentColor" data-hs-own-point={String(FIGURE_SLOTS[index].key)} />
                        ))}
                        <text x={(xOf(members[0]) + xOf(members[members.length - 1])) / 2} y={FIGURE_H - 8} textAnchor="middle" fontSize={12} fontWeight={600} fill="currentColor"><GroupLabel group={group} /></text>
                    </g>
                )
            })}
            {FIGURE_SLOTS.map((slot, index) => (
                <text key={String(slot.key)} x={xOf(index)} y={PLOT.bottom + 18} textAnchor="middle" fontSize={11} fill="currentColor" opacity={0.85}><CategoryLabel index={index} /></text>
            ))}
            <text x={PLOT.left - 6} y={13} textAnchor="end" fontSize={11} fill="currentColor" opacity={0.75}>ms</text>
        </svg>
    )
}

const SummaryComp = ({ summary, shared }: { summary: HsSummary; shared?: boolean }) => {
    const locale = useLocale()
    // a signed slowing in ms, or the dash with the reason why it is missing
    const cost = (value: number | null | undefined, part: HsMainPart) => {
        const missing = typeof value !== "number" || !Number.isFinite(value)
        return { value: missing ? NO_VALUE : formatHsNumber(value, locale, true), sub: missing ? <MissingReason summary={summary} part={part} /> : undefined }
    }
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Habituation and sensitisation: distraction by a repeated shape</p>
            {summary.skipped ? (
                // "counted" only where the run is shared with a class (not on /try)
                <p className="text-sm leading-relaxed text-foreground/85" data-hs-personal="skipped"><span>You skipped the task.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : (
                <>
                    {summary.seenOnDevice && (
                        <p className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm leading-relaxed" data-hs-seen-note=""><span>This device has shown this task before. Such runs are counted separately and are not part of the class result.</span></p>
                    )}
                    {summary.aborted && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-hs-personal="aborted"><span>You ended the task early.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
                    )}
                    <SummaryGrid>
                        <SummaryTile label="Slowing by the shape at the start (section 1)" unit="ms" {...cost(summary.costS1, "p1")} />
                        <SummaryTile label="Slowing at the end of part 1 (section 4)" unit="ms" {...cost(summary.costS4, "p1")} />
                        <SummaryTile label="Decrease in slowing (section 1 minus 4)" unit="ms" emphasis {...cost(summary.habituationDecrement, "p1")} />
                        <SummaryTile label="New minus familiar shape (part 2)" unit="ms" {...cost(summary.changeEffect, "p2")} />
                        <SummaryTile label="After the large minus after the small patch (part 3)" unit="ms" {...cost(summary.eventEffect, "p3")} />
                        <SummaryTile
                            label="Correct answers"
                            value={typeof summary.accuracyPct === "number" ? formatHsNumber(summary.accuracyPct, locale) : NO_VALUE}
                            unit="%"
                            sub={typeof summary.accuracyPct === "number" ? undefined : <MissingReason summary={summary} part="p1" />}
                        />
                        <SummaryTile
                            label="Typical response time without a shape (median)"
                            value={typeof summary.medianRtNone === "number" ? formatHsNumber(summary.medianRtNone, locale) : NO_VALUE}
                            unit="ms"
                            sub={typeof summary.medianRtNone === "number" ? undefined : <MissingReason summary={summary} part="p1" />}
                        />
                    </SummaryGrid>
                    {/* no figure for a run without any slowing value (ended early or too few answers) */}
                    {FIGURE_SLOTS.some((slot) => typeof summary[slot.key] === "number" && Number.isFinite(summary[slot.key] as number)) && (
                        <div className="space-y-2" data-hs-own="">
                            <p className="text-xs leading-relaxed text-muted-foreground"><span>Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.</span></p>
                            <OwnFigure summary={summary} locale={locale} />
                            <OwnValues summary={summary} locale={locale} />
                            <p className="text-sm leading-relaxed text-foreground/85" data-hs-noise=""><span>Your own values rest on few trials and vary a lot; a negative value is not an error.</span></p>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

export const habituationSensitisationTask: TaskNode<HabituationSensitisationSettings, HsRecord, HsSummary> = {
    taskName: "habituation_sensitisation",
    taskVersion: HABITUATION_SENSITISATION_TASK_VERSION,
    displayName: "Which Way Does the Arrow Point?",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeHabituationSummary(records),
    validateConfig: () => ({})
}
