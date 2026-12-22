"use client"
// Psychological refractory period: two tasks in quick succession, shown to
// students as "Shape and Arrow" (v0.19.4). On a fixed 320 x 136 CSS px light
// field (#F2F2F2 in both themes) two frames of 96 px stand at x = 80 and
// x = 240; in every trial 700 ms of empty frames, a fixation cross in the
// middle for 500 ms, then a shape in the left frame (a filled circle or
// square) and, 50, 350, 650 or 950 ms later in whole frames of the measured
// median, an arrow in the right frame; both stay until the arrow is answered,
// at most until the frame 3000 ms after the arrow. The shape is answered
// first with D (circle) or F (square), then the arrow with J (left) or K
// (right); on a phone with two thumbs on the four answer fields under the
// field (pointerdown counts). Two openings of the answer fields per trial
// (useResponseFields): A from the shape's frame, B from the arrow's frame,
// opened at once when the shape was answered after the arrow appeared. An
// arrow key before the shape answer ends the trial as an order error, one
// after the shape answer but before the arrow as too early; further shape
// presses after the first are counted only; presses during the fixation are
// counted only; held keys never answer. 8 practice trials with feedback after
// each (one repeat round), then 80 trials in two blocks of 40 with feedback
// only after errors, grouped and one-pointer answers, and a self-ended break.
//
// Presentation: before the practice, before each block and after every pause
// the guarded area (field, key row, feedback line and the four fields) is
// scrolled fully into view (stageReveal.ts) and 60 frame intervals are
// measured; the SOA is set in whole frames of the median (useFrameTiming.ts);
// the layers are rendered before the trial and shown and hidden inside the
// frame callbacks. From the fixation's onset to the trial's end a hidden
// page (h), a window change (w) or a change of the window width, zoom, pinch
// zoom, orientation or the area (z) voids the trial and pauses the run
// (Resume goes on with the next planned trial; in the practice the same
// trial comes again); irregular frames in the shape phase (u) void it
// without a pause. The area, the field row, the feedback line and the four
// fields are touch-action: none, so two resting thumbs never zoom. "End task"
// (EndTaskControl) from the practice on, during a trial after its end;
// "Skip task" on the start screen. The first main fixation marks the device
// for the session run (repeatMarker.ts). Plan, records and scoring:
// psychologicalRefractoryPeriodLogic.ts; numbers: taskMetadata.ts (PRP_*).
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
import { PracticeBadge } from "./practice"
import {
    buildPrpPlan,
    buildPrpTrialRecord,
    computePrpSummary,
    isPrpEndRecord,
    isPrpPointerRun,
    PRP_KEYS,
    prpInitialAnswerState,
    prpOnArrowFrame,
    prpOnPress,
    prpOnShapeFrame,
    prpPlanItem,
    prpPlannedSoaMs,
    prpPracticeCorrect,
    prpSoaFramesFor,
    prpToken,
    type PrpAnswerState,
    type PrpAnswerStep,
    type PrpEndRecord,
    type PrpInputMethod,
    type PrpInterruption,
    type PrpItem,
    type PrpMeasurement,
    type PrpRecord,
    type PrpSegment,
    type PrpSequenceStep,
    type PrpStatus,
    type PrpSummary,
    type PrpTrial
} from "./psychologicalRefractoryPeriodLogic"
import { PRP_GEOMETRY, PRP_MATERIAL_VERSION, prpArrowPoints, prpFrameRect, PRP_TOUCH_NONE_CLASS, PSYCHOLOGICAL_REFRACTORY_PERIOD_MATERIAL_SPEC, type PrpArrowDirection } from "./psychologicalRefractoryPeriodMaterials"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import { ResponseField } from "./ResponseField"
import type { TaskRunContext } from "./runContext"
import { waitForAreaVisible } from "./stageReveal"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import { PRP_STAGE, PRP_STRUCTURE, PRP_TIMING, PSYCHOLOGICAL_REFRACTORY_PERIOD_TASK_VERSION, type PsychologicalRefractoryPeriodSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useResponseFields } from "./useResponseFields"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import { resolveMaterial } from "./material/resolve"
import { keyLabel } from "@/lib/keys"

// assumed until a part's frames are measured
const FALLBACK_FRAME_MS = 1000 / 60
const G = PRP_GEOMETRY
// the four answer fields: D circle, F square, J arrow left, K arrow right (key names and physical keys)
// keys.ts tokens, matched with keyMode "physicalAlso" (the letter or the physical key)
const FIELD_KEYS: ReadonlyArray<readonly string[]> = [["d"], ["f"], ["j"], ["k"]]
const KEY_HINTS = FIELD_KEYS.map(([token]) => keyLabel(token))
// layers start hidden; the frame callbacks show and hide them (React never changes this again)
const HIDDEN: React.CSSProperties = { visibility: "hidden" }
// keys that would scroll the page: never while a trial runs
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// a tab or app switch blurs the window just before the page is hidden: a
// trial voided by that blur takes the cause "hidden page" (h) when the page
// hides within this time (h before w at a simultaneous detection)
const BLUR_THEN_HIDDEN_MS = 1000

type Phase = "START" | "PREPARE" | "TRIAL" | "PRACTICE_END" | "BLOCK_PAUSE" | "PAUSED" | "HOLD" | "THANKS" | "COMPLETE"
type Step = "iti" | "fixation" | "s1" | "s2" | "feedback"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_END", "BLOCK_PAUSE", "PAUSED"])
// screens that check the room before their button
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_END", "BLOCK_PAUSE", "PAUSED"])

// the value of data-prp-phase
function hookPhase(phase: Phase, step: Step | null): string {
    switch (phase) {
        case "START": return "start"
        case "PREPARE": return "measure"
        case "TRIAL": return step ?? "iti"
        case "PRACTICE_END": return "practiceEnd"
        case "BLOCK_PAUSE": return "pause"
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

function inputMethodOf(method: string): PrpInputMethod {
    return method === "touch" || method === "pen" || method === "mouse" || method === "assistive" ? method : "key"
}

// --- the stage pieces --------------------------------------------------------------

const FrameBox = ({ centreX }: { centreX: number }) => {
    const rect = prpFrameRect(centreX, G.CENTRE_Y)
    return <rect x={rect.x} y={rect.y} width={rect.size} height={rect.size} fill={G.FRAME_FILL} stroke={G.FRAME_BORDER} strokeWidth={G.FRAME_BORDER_PX} />
}

const FixationCross = () => {
    const half = G.FIXATION_SIZE_PX / 2
    return (
        <>
            <line x1={G.FIXATION_X - half} y1={G.CENTRE_Y} x2={G.FIXATION_X + half} y2={G.CENTRE_Y} stroke={G.INK} strokeWidth={G.FIXATION_STROKE_PX} />
            <line x1={G.FIXATION_X} y1={G.CENTRE_Y - half} x2={G.FIXATION_X} y2={G.CENTRE_Y + half} stroke={G.INK} strokeWidth={G.FIXATION_STROKE_PX} />
        </>
    )
}

// stimulus 1 in the left frame: a filled circle of 56 px or a filled square of 50 px
const ShapeStimulus = ({ shape }: { shape: "c" | "s" }) => {
    const centreX = G.FRAME_CENTRES_X[0]
    return shape === "c"
        ? <circle cx={centreX} cy={G.CENTRE_Y} r={G.CIRCLE_DIAMETER_PX / 2} fill={G.INK} data-prp-shape="c" />
        : <rect x={centreX - G.SQUARE_SIDE_PX / 2} y={G.CENTRE_Y - G.SQUARE_SIDE_PX / 2} width={G.SQUARE_SIDE_PX} height={G.SQUARE_SIDE_PX} fill={G.INK} data-prp-shape="s" />
}

// stimulus 2 in the right frame: the 56 x 40 arrow polygon
const ArrowStimulus = ({ arrow }: { arrow: PrpArrowDirection }) => (
    <polygon points={prpArrowPoints(arrow, G.FRAME_CENTRES_X[1], G.CENTRE_Y)} fill={G.INK} data-prp-arrow={arrow} />
)

// the icons of the key row and the answer fields (SVG, so they look the same on every device)
const ShapeIcon = ({ shape, size }: { shape: "c" | "s"; size: number }) => (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false" className="block shrink-0 [forced-color-adjust:none]">
        {shape === "c" ? <circle cx={size / 2} cy={size / 2} r={size / 2} fill={G.INK} /> : <rect x={0} y={0} width={size} height={size} fill={G.INK} />}
    </svg>
)

const ArrowIcon = ({ arrow, width, height }: { arrow: PrpArrowDirection; width: number; height: number }) => (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false" className="block shrink-0 [forced-color-adjust:none]">
        <polygon points={prpArrowPoints(arrow, width / 2, height / 2, width, height)} fill={G.INK} />
    </svg>
)

// the field's icon by field index (D circle, F square, J left, K right)
const FieldIcon = ({ index }: { index: number }) => (
    index === 0
        ? <ShapeIcon shape="c" size={G.FIELD_CIRCLE_PX} />
        : index === 1
            ? <ShapeIcon shape="s" size={G.FIELD_SQUARE_PX} />
            : <ArrowIcon arrow={index === 2 ? "l" : "r"} width={G.FIELD_ARROW_WIDTH_PX} height={G.FIELD_ARROW_HEIGHT_PX} />
)

const KeyIcon = ({ index }: { index: number }) => (
    index < 2
        ? <ShapeIcon shape={index === 0 ? "c" : "s"} size={G.KEY_ICON_PX} />
        : <ArrowIcon arrow={index === 2 ? "l" : "r"} width={20} height={G.KEY_ICON_PX} />
)

// the key row under the field: "D ● F ■" under the left frame, "J ← K →" under the right one
const KeyRow = () => (
    <div aria-hidden="true" className="relative shrink-0 select-none text-[#333333] dark:text-foreground/85" style={{ width: G.STAGE_WIDTH_PX, height: G.KEY_ROW_HEIGHT_PX, fontSize: G.KEY_ROW_FONT_PX }} data-prp-key-row="">
        {[0, 1].map((pair) => (
            <div key={pair} className="absolute top-0 flex h-full -translate-x-1/2 items-center gap-3 font-semibold" style={{ left: G.FRAME_CENTRES_X[pair] }}>
                {[pair * 2, pair * 2 + 1].map((index) => (
                    <span key={index} className="flex items-center gap-1">
                        <span className="font-mono">{KEY_HINTS[index]}</span>
                        <span className="rounded-sm bg-white p-px [forced-color-adjust:none]"><KeyIcon index={index} /></span>
                    </span>
                ))}
            </div>
        ))}
    </div>
)

// the field itself: background and both frames; the layers (cross, shape,
// arrow) come as children (the runner's hidden layers, the preview's example)
const StageField = ({ children }: { children?: React.ReactNode }) => (
    <svg width={G.STAGE_WIDTH_PX} height={G.STAGE_HEIGHT_PX} viewBox={`0 0 ${G.STAGE_WIDTH_PX} ${G.STAGE_HEIGHT_PX}`} aria-hidden="true" focusable="false" className="block shrink-0 [forced-color-adjust:none]" data-prp-field-svg="">
        <rect x={0} y={0} width={G.STAGE_WIDTH_PX} height={G.STAGE_HEIGHT_PX} rx={G.STAGE_RADIUS_PX} fill={G.STAGE_BACKGROUND} />
        <FrameBox centreX={G.FRAME_CENTRES_X[0]} />
        <FrameBox centreX={G.FRAME_CENTRES_X[1]} />
        {children}
    </svg>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Shape and Arrow</h3>
        {/* the specification's introduction (German: verbatim) */}
        <p className="font-medium">Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.</p>
        <p>Shape with your left hand: D for a circle, F for a square.</p>
        <p>Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.</p>
        <p>On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.</p>
        <p>Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.</p>
        <p>You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.</p>
    </div>
)

// the static example on the instructions page: the field with a circle on
// the left and an arrow pointing right, and the four answer fields with their
// key hints; no interval is shown
const PREVIEW_SCALE = 0.8
const PreviewComp = () => {
    const width = G.STAGE_WIDTH_PX
    const height = G.STAGE_HEIGHT_PX + G.GAP_PX + G.FIELD_HEIGHT_PX
    return (
        <div className="flex w-full justify-center" aria-hidden="true" data-prp-preview="">
            <div style={{ width: width * PREVIEW_SCALE, height: height * PREVIEW_SCALE }}>
                <div className="origin-top-left [forced-color-adjust:none]" style={{ width, height, transform: `scale(${PREVIEW_SCALE})` }}>
                    {/* the cross, a circle on the left and an arrow pointing right */}
                    <StageField>
                        <FixationCross />
                        <ShapeStimulus shape="c" />
                        <ArrowStimulus arrow="r" />
                    </StageField>
                    <div className="relative" style={{ width, height: G.FIELD_HEIGHT_PX, marginTop: G.GAP_PX }}>
                        {KEY_HINTS.map((hint, index) => (
                            <span
                                key={hint}
                                className="absolute top-0 flex flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-[#404040] bg-white text-[#1a1a1a]"
                                style={{ left: G.FIELD_LEFT_PX[index], width: G.FIELD_WIDTH_PX, height: G.FIELD_HEIGHT_PX }}
                            >
                                <FieldIcon index={index} />
                                <kbd className="font-mono text-xs font-bold text-[#404040]">{hint}</kbd>
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

// --- runner ------------------------------------------------------------------------

interface Presented {
    segment: PrpSegment
    // 1 or 2 in the practice, 0 in the main part
    round: number
    // 0-based within the segment
    index: number
    item: PrpItem
    frameMs: number
    soaFrames: number
    plannedSoaMs: number
}

// the state of the trial on screen (a ref: the frame callbacks and the answer
// handlers read it); the answers follow prpOnShapeFrame / prpOnArrowFrame /
// prpOnPress (psychologicalRefractoryPeriodLogic.ts)
interface TrialState {
    presentation: number
    // the fixation's first frame came: from here to the end the trial is guarded
    started: boolean
    ended: boolean
    answers: PrpAnswerState
}

function freshTrial(presentation: number): TrialState {
    return { presentation, started: false, ended: false, answers: prpInitialAnswerState() }
}

// why the run paused: a voided trial (h, w, z), a hidden page or a changed
// view between trials, or an area that could not be shown whole
interface Pause {
    reason: "trial" | "between" | "notVisible"
}

type TrialEnd = { kind: "answer" } | { kind: "order" } | { kind: "early" } | { kind: "deadline" } | { kind: "technical"; cause: PrpInterruption }

const RunnerComp = ({ runContext, onComplete }: { config: PsychologicalRefractoryPeriodSettings; runContext?: TaskRunContext; onComplete: (records: PrpRecord[]) => void }) => {
    const locale = useLocale()
    const keyboardLikely = useKeyboardLikely()
    // the whole plan of the run, from one seed drawn at its start
    const [plan] = useState(() => buildPrpPlan(drawSeed()))
    const [uiLanguage] = useState(() => resolveMaterial(PSYCHOLOGICAL_REFRACTORY_PERIOD_MATERIAL_SPEC, locale).materialLanguage as "de" | "en")
    const markerKey = repeatMarkerKey("psychological_refractory_period", runContext)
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
    const [feedback, setFeedback] = useState<PrpStatus | null>(null)
    const [pause, setPause] = useState<Pause>({ reason: "trial" })
    const [segment, setSegment] = useState<PrpSegment>("practice")
    const [round, setRound] = useState(1)
    const [practiceScore, setPracticeScore] = useState(0)
    // the key row shows where a keyboard is likely; from the practice on it is
    // frozen per part (the guarded area keeps its size during a block)
    const [frozenKeys, setFrozenKeys] = useState<boolean | null>(null)
    const keysShown = frozenKeys ?? keyboardLikely
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")

    const recordsRef = useRef<PrpRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const trialRef = useRef<TrialState>(freshTrial(0))
    const segmentRef = useRef<PrpSegment>("practice")
    const roundRef = useRef(1)
    const blursRef = useRef(0)
    const sequenceRef = useRef<FrameSequenceHandle<PrpSequenceStep> | null>(null)
    // what the preparation does: measure the frames or not, then the action
    const prepareRef = useRef<{ measure: boolean; then: () => void }>({ measure: true, then: () => undefined })
    // what Resume on the pause screen does after the new measurement
    const pausedThenRef = useRef<() => void>(() => undefined)
    // what "Keep going" in the end dialog continues with
    const holdThenRef = useRef<() => void>(() => undefined)
    // the view at the end of the last preparation (window width, zoom, pinch zoom, orientation)
    const layoutLockRef = useRef<StageSnapshot | null>(null)
    const frameMsRef = useRef<number>(FALLBACK_FRAME_MS)
    const soaFramesRef = useRef<number[]>(prpSoaFramesFor(FALLBACK_FRAME_MS))
    const measurementsRef = useRef<PrpMeasurement[]>([])
    const markerSetRef = useRef(false)
    const armedAtRef = useRef(0)
    const startedAtRef = useRef(0)
    const finishedRef = useRef(false)
    // the trial a window blur just voided (its cause may still turn into h)
    const blurVoidRef = useRef<{ record: PrpTrial; at: number } | null>(null)
    const onCompleteRef = useRef(onComplete)
    const wrapperRef = useRef<HTMLDivElement>(null)
    const crossRef = useRef<SVGGElement>(null)
    const shapeRef = useRef<SVGGElement>(null)
    const arrowRef = useRef<SVGGElement>(null)
    const probeBoxRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)
    const answerRef = useRef<(index: number, method: string, stamp: number) => void>(() => undefined)
    const earlyPressRef = useRef<(index: number, method: string) => void>(() => undefined)
    const extraPressRef = useRef<(index: number, method: string) => void>(() => undefined)
    const layoutChangedRef = useRef<() => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    useEffect(() => {
        startedAtRef.current = performance.now()
        armedAtRef.current = performance.now() + PRP_TIMING.ARM_MS
        // the frame-stamped hooks are written only by the frame callbacks
        const wrapper = wrapperRef.current
        if (wrapper) {
            wrapper.dataset.prpStatus = ""
            wrapper.dataset.prpOnsetS1 = ""
            wrapper.dataset.prpOnsetS2 = ""
        }
    }, [])
    useEffect(() => () => wakeLock.release(), [wakeLock])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))
    const onFieldAnswer = useCallback((index: number, method: string, timeStamp: number) => answerRef.current(index, method, timeStamp), [])
    const onFieldEarly = useCallback((index: number, method: string) => earlyPressRef.current(index, method), [])
    const onFieldExtra = useCallback((index: number, method: string) => extraPressRef.current(index, method), [])
    const fields = useResponseFields({ keys: FIELD_KEYS, keyMode: "physicalAlso", keyGuard, onAnswer: onFieldAnswer, onEarly: onFieldEarly, onExtra: onFieldExtra })

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + PRP_TIMING.ARM_MS
        setPhase(next)
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    const hideLayers = useCallback(() => {
        for (const layer of [crossRef.current, shapeRef.current, arrowRef.current]) showLayer(layer, false)
    }, [])

    // the room before a button: the guarded area and its progress line, else the hint
    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeBoxRef.current
            if (!box) return
            setFit(fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, PRP_STAGE) ? "ok" : "tooSmall")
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

    // the iOS fallback for two resting thumbs: no pinch gesture starts on the guarded area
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
        const end: PrpEndRecord = {
            kind: "end",
            skipped: outcome.skipped === true,
            endedEarly: outcome.endedEarly === true,
            abortPhase: outcome.endedEarly ? outcome.abortPhase ?? null : null,
            repeat,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            materialVersion: PRP_MATERIAL_VERSION,
            uiLanguage,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            windowBlurs: blursRef.current,
            durationSec: Math.round((performance.now() - startedAtRef.current) / 1000),
            measurements: measurementsRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [disarmGuard, fields, go, plan, repeat, uiLanguage, wakeLock])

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
        setPause({ reason })
        go("PAUSED")
        // a question to end the task that waited for this trial opens now
        endTrialEnded()
    }, [disarmGuard, endTrialEnded, fields, go, goStep, hideLayers])

    const startTrial = useCallback((trialSegment: PrpSegment, index: number) => {
        const trialRound = trialSegment === "practice" ? roundRef.current : 0
        const item = prpPlanItem(plan, trialSegment, index, trialRound)
        if (!item) return
        const frameMs = frameMsRef.current
        const soaFrames = soaFramesRef.current[item.soaIndex] ?? 1
        presentationRef.current += 1
        const presented: Presented = { segment: trialSegment, round: trialRound, index, item, frameMs, soaFrames, plannedSoaMs: prpPlannedSoaMs(soaFrames, frameMs) }
        presentedRef.current = presented
        trialRef.current = freshTrial(presentationRef.current)
        sequenceRef.current?.stop()
        sequenceRef.current = null
        fields.close()
        hideLayers()
        setCurrent(presented)
        setFeedback(null)
        goStep("iti")
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [fields, go, goStep, hideLayers, plan])

    // where the next step would begin: never on a hidden page (the pause
    // screen first), and not while "End task" waits (its question opens now;
    // "Keep going" takes this step)
    const proceed = useCallback((action: () => void) => {
        if (document.hidden) {
            pauseBetween("between", action)
            return
        }
        if (endTrialEnded()) {
            holdThenRef.current = action
            goStep(null)
            go("HOLD")
            return
        }
        action()
    }, [endTrialEnded, go, goStep, pauseBetween])

    // after a trial: the next one, the practice end, the block pause or the end
    const advance = useCallback((presented: Presented) => {
        const next = presented.index + 1
        if (presented.segment === "practice") {
            if (next < PRP_STRUCTURE.PRACTICE_TRIALS) {
                proceed(() => startTrial("practice", next))
                return
            }
            const trials = recordsRef.current.filter((record): record is PrpTrial => !isPrpEndRecord(record))
            setPracticeScore(prpPracticeCorrect(trials, presented.round))
            // the frame's practice label goes off now
            reportPracticeEnded()
            proceed(() => {
                goStep(null)
                go("PRACTICE_END")
            })
            return
        }
        if (next < PRP_STRUCTURE.TRIALS_PER_BLOCK) {
            proceed(() => startTrial(presented.segment, next))
            return
        }
        if (presented.segment === "block1") {
            proceed(() => {
                goStep(null)
                go("BLOCK_PAUSE")
            })
            return
        }
        // the run ends here anyway: a waiting end request is moot
        endCancel()
        wakeLock.release()
        goStep(null)
        go("THANKS")
    }, [endCancel, go, goStep, proceed, startTrial, wakeLock])

    // one trial ends: the arrow's answer, an order error, an early arrow, the
    // deadline frame, or an interruption from the fixation's onset on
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
        const record = buildPrpTrialRecord({
            item: presented.item,
            segment: presented.segment,
            round: presented.round,
            index: presented.index,
            observation: {
                t1: trial.answers.t1,
                t2: trial.answers.t2,
                r1: trial.answers.r1,
                arrow: trial.answers.arrow,
                arrowRole: trial.answers.arrowRole,
                interruption: end.kind === "technical" ? end.cause : null,
                log: sequence?.log() ?? { onsets: {}, intervals: {} }
            },
            frameMs: presented.frameMs,
            soaFrames: presented.soaFrames,
            earlyPresses: trial.answers.early,
            extraPresses: trial.answers.extra
        })
        recordsRef.current = [...recordsRef.current, record]
        const wrapper = wrapperRef.current
        if (wrapper) {
            wrapper.dataset.prpStatus = record.status
            wrapper.dataset.prpLastToken = prpToken(record)
        }
        if (presented.segment !== "practice") {
            const done = recordsRef.current.filter((entry) => !isPrpEndRecord(entry) && entry.segment !== "practice").length
            reportTaskProgress(done, PRP_STRUCTURE.MAIN_TRIALS)
        }
        if (end.kind === "technical") {
            blurVoidRef.current = end.cause === "w" ? { record, at: performance.now() } : null
            // the practice trial comes again; in the main part the next planned trial follows
            const then = presented.segment === "practice" ? () => startTrial("practice", presented.index) : () => advance(presented)
            pausedThenRef.current = then
            setFeedback(null)
            goStep(null)
            setPause({ reason: "trial" })
            go("PAUSED")
            // a question to end the task that waited for this trial opens now
            endTrialEnded()
            return
        }
        // feedback: after every practice trial (u excepted), in the main part
        // after errors, grouped and one-pointer answers
        const status = record.status
        const showFeedback = presented.segment === "practice" ? status !== "u" : status !== "v" && status !== "u"
        if (showFeedback) {
            setFeedback(status)
            goStep("feedback")
            return
        }
        advance(presented)
    }, [advance, disarmGuard, endTrialEnded, fields, go, goStep, hideLayers, startTrial])

    // one step of the answer logic: the new state, the arrow's window
    // (opened from its frame, closing 3000 ms later) and the trial's end
    const applyAnswerStep = useCallback((answerStep: PrpAnswerStep) => {
        trialRef.current.answers = answerStep.state
        if (answerStep.openArrowWindow !== null) fields.open(answerStep.openArrowWindow, { closesAt: answerStep.openArrowWindow + PRP_TIMING.DEADLINE_AFTER_S2_MS })
        if (answerStep.end !== null) finishTrial({ kind: answerStep.end })
    }, [fields, finishTrial])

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
            pauseBetween("between", () => startTrial(presented.segment, presented.index))
            return
        }
        const presentation = trialRef.current.presentation
        const live = () => trialRef.current.presentation === presentation && !trialRef.current.ended
        const steps: FrameSequenceStep<PrpSequenceStep>[] = [
            {
                id: "fixation",
                durationMs: PRP_TIMING.FIXATION_MS,
                enter: () => {
                    if (!live()) return
                    trialRef.current.started = true
                    wrapper.dataset.prpStatus = ""
                    wrapper.dataset.prpOnsetS1 = ""
                    wrapper.dataset.prpOnsetS2 = ""
                    showLayer(crossRef.current, true)
                    // from here to the trial's end the page and the area must not change
                    armGuard({ element: wrapper, orientation: true })
                    // the first main fixation: later starts in this session run are repeats
                    if (presented.segment !== "practice" && !markerSetRef.current) {
                        markerSetRef.current = true
                        setRepeatMarker(markerKey)
                    }
                }
            },
            {
                id: "s1",
                frames: presented.soaFrames,
                enter: (timestamp) => {
                    if (!live()) return
                    showLayer(shapeRef.current, true)
                    wrapper.dataset.prpOnsetS1 = timestamp.toFixed(1)
                    fields.open(timestamp, { closesAt: timestamp + presented.plannedSoaMs + PRP_TIMING.DEADLINE_AFTER_S2_MS })
                    applyAnswerStep(prpOnShapeFrame(trialRef.current.answers, timestamp))
                }
            },
            {
                id: "s2",
                durationMs: PRP_TIMING.DEADLINE_AFTER_S2_MS,
                enter: (timestamp) => {
                    if (!live()) return
                    showLayer(arrowRef.current, true)
                    wrapper.dataset.prpOnsetS2 = timestamp.toFixed(1)
                    // the shape was answered before the arrow: its window opens with this frame
                    applyAnswerStep(prpOnArrowFrame(trialRef.current.answers, timestamp))
                }
            },
            // the frame 3000 ms after the arrow: a trial still running ends here
            { id: "deadline", enter: () => finishTrial({ kind: "deadline" }) }
        ]
        sequenceRef.current = startSequence(steps, presented.frameMs, (id) => {
            if (!live() || id === "deadline") return
            goStep(id)
        })
    }, [applyAnswerStep, armGuard, fields, finishTrial, goStep, markerKey, pauseBetween, startSequence, startTrial])

    // the empty interval before every trial, then the frames
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "iti") return
        const timer = window.setTimeout(() => {
            if (phaseRef.current === "TRIAL" && stepRef.current === "iti") runSequence()
        }, PRP_TIMING.ITI_MS)
        return () => window.clearTimeout(timer)
    }, [phase, presentation, runSequence, step])

    // the feedback line, then the next trial
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "feedback" || feedback === null) return
        const presented = presentedRef.current
        if (!presented) return
        const duration = presented.segment === "practice"
            ? (feedback === "v" ? PRP_TIMING.PRACTICE_FEEDBACK_CORRECT_MS : PRP_TIMING.PRACTICE_FEEDBACK_ERROR_MS)
            : PRP_TIMING.MAIN_FEEDBACK_MS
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
        const timer = window.setTimeout(() => finish({}), PRP_TIMING.THANKS_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase])

    // the stage guard's report (from the fixation's onset to the trial's end)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        const trial = trialRef.current
        if (phaseRef.current !== "TRIAL" || !trial.started || trial.ended) return
        finishTrial({ kind: "technical", cause: reason === "hidden" ? "h" : "z" })
    }, [finishTrial])

    // Every press the answer fields pass on (the first press of an opening,
    // a later one, or one before its onset) goes through the trial's answer
    // logic (prpOnPress: opening A from the shape's frame, B from the
    // arrow's); presses in the empty interval, during the feedback and on the
    // screens are neither answers nor counted, late ones are ignored
    const press = useCallback((outcome: "answer" | "extra" | "early", index: number, method: string, stamp: number) => {
        const trial = trialRef.current
        if (phaseRef.current !== "TRIAL" || !trial.started || trial.ended) return
        const key = PRP_KEYS[index]
        if (!key) return
        applyAnswerStep(prpOnPress(trial.answers, outcome, key, inputMethodOf(method), stamp))
    }, [applyAnswerStep])

    useEffect(() => {
        interruptRef.current = interrupt
        answerRef.current = (index, method, stamp) => press("answer", index, method, stamp)
        extraPressRef.current = (index, method) => press("extra", index, method, Number.NaN)
        earlyPressRef.current = (index, method) => press("early", index, method, Number.NaN)
    }, [interrupt, press])

    // A hidden page: from the fixation's onset to the trial's end the stage
    // guard voids the trial (h); during the preparation, the empty interval or
    // the feedback the run only pauses (nothing voided). A blur just before
    // (a tab or app switch) turns its voided trial into h.
    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) {
                wakeLock.renew()
                return
            }
            const blurred = blurVoidRef.current
            blurVoidRef.current = null
            if (blurred && phaseRef.current === "PAUSED" && performance.now() - blurred.at <= BLUR_THEN_HIDDEN_MS) {
                const relabelled: PrpTrial = { ...blurred.record, status: "h" }
                recordsRef.current = recordsRef.current.map((record) => (record === blurred.record ? relabelled : record))
                if (wrapperRef.current) {
                    wrapperRef.current.dataset.prpStatus = "h"
                    wrapperRef.current.dataset.prpLastToken = prpToken(relabelled)
                }
                return
            }
            const now = phaseRef.current
            if (now === "PREPARE") {
                cancelMeasure()
                const pending = prepareRef.current
                pauseBetween("between", pending.then)
                return
            }
            if (now !== "TRIAL") return
            const trial = trialRef.current
            const presented = presentedRef.current
            if (!presented || (trial.started && !trial.ended)) return
            pauseBetween("between", trial.ended ? () => advance(presented) : () => startTrial(presented.segment, presented.index))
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
            if (now === "PREPARE" || now === "TRIAL" || now === "PRACTICE_END" || now === "BLOCK_PAUSE" || now === "HOLD") blursRef.current += 1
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
            pauseBetween("between", prepareRef.current.then)
            return
        }
        if (now !== "TRIAL") return
        const trial = trialRef.current
        const presented = presentedRef.current
        if (!presented || (trial.started && !trial.ended)) return
        pauseBetween("between", trial.ended ? () => advance(presented) : () => startTrial(presented.segment, presented.index))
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

    // The preparation before the practice, before each block, after every
    // pause and after "Keep going": the guarded area fully into view
    // (stageReveal), then, where asked, the frame measurement (60 intervals;
    // a measurement replaces the part's earlier one), then the action
    useEffect(() => {
        if (phase !== "PREPARE") return
        let cancelled = false
        const run = async () => {
            const wrapper = wrapperRef.current
            const visible = wrapper ? await waitForAreaVisible(wrapper) : false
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
                const frameMs = result.frameMs ?? FALLBACK_FRAME_MS
                const soaFrames = prpSoaFramesFor(frameMs)
                frameMsRef.current = frameMs
                soaFramesRef.current = soaFrames
                measurementsRef.current = [...measurementsRef.current, {
                    segment: segmentRef.current,
                    frameMs: result.frameMs === null ? null : Number(result.frameMs.toFixed(3)),
                    refreshHz: result.frameMs === null ? null : Number((1000 / result.frameMs).toFixed(1)),
                    soaFrames
                }]
                if (wrapperRef.current) {
                    wrapperRef.current.dataset.prpFrameMs = frameMs.toFixed(3)
                    wrapperRef.current.dataset.prpSoaFrames = soaFrames.join(",")
                }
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
    // key-press guard); D F J K answer only while an opening is live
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

    const beginSegment = (next: PrpSegment, nextRound = roundRef.current) => {
        if (!isArmed() || fit !== "ok" || endStateRef.current.open) return
        segmentRef.current = next
        roundRef.current = nextRound
        setSegment(next)
        setRound(nextRound)
        setFrozenKeys(keyboardLikely)
        if (next !== "practice") reportTaskProgress(next === "block1" ? 0 : PRP_STRUCTURE.TRIALS_PER_BLOCK, PRP_STRUCTURE.MAIN_TRIALS)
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
    // the part of the run "End task" belongs to
    const abortPhase = () => {
        const now = phaseRef.current
        if (now === "BLOCK_PAUSE") return "pause"
        return segmentRef.current
    }
    const onEndRequest = () => {
        const now = phaseRef.current
        const trial = trialRef.current
        if (now === "TRIAL" && stepRef.current === "iti" && !trial.started) {
            // between two trials: the question opens now, the trial waits
            sequenceRef.current?.stop()
            sequenceRef.current = null
            const presented = presentedRef.current
            endRequest(false, abortPhase())
            if (presented) {
                holdThenRef.current = () => startTrial(presented.segment, presented.index)
                goStep(null)
                go("HOLD")
            }
            return
        }
        endRequest(now === "TRIAL", abortPhase())
    }
    const onEndCancel = () => {
        endCancel()
        // the question may have scrolled the page: the area comes back into view first
        if (phaseRef.current === "HOLD") {
            prepareRef.current = { measure: false, then: holdThenRef.current }
            go("PREPARE")
        }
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

    const item = current?.item ?? null
    const practicePart = segment === "practice" && (phase === "PREPARE" || phase === "TRIAL" || phase === "PAUSED" || phase === "HOLD")
    // the trial on screen (or the one just ended, while the end question or a pause waits)
    const inRun = phase === "TRIAL" || phase === "HOLD" || (phase === "PAUSED" && current !== null)
    const buttonsDisabled = endState.open
    const endHidden = phase === "START" || phase === "THANKS"
    const showFeedbackLine = phase === "TRIAL" && step === "feedback" && feedback !== null

    // the progress line: the trial on screen (or the next one during the preparation)
    const progress = inRun && current
        ? (current.segment === "practice"
            // one inline run: a flex item would drop the spaces at its edges
            ? <span><span>Practice · trial </span>{current.index + 1}<span> of 8</span></span>
            : <span><span>Block </span>{current.segment === "block1" ? 1 : 2}<span> of 2 · trial </span>{current.index + 1}<span> of 40</span></span>)
        : null

    const feedbackText = (status: PrpStatus | null, practice: boolean) => {
        switch (status) {
            case "v": return practice ? <span>Correct</span> : null
            case "1": return <span>Shape: wrong key</span>
            case "2": return <span>Arrow: wrong key</span>
            case "b": return <><span className="block">Shape: wrong key</span><span className="block">Arrow: wrong key</span></>
            case "o": return <span>Shape first, then the arrow</span>
            case "s": return <span>Too slow</span>
            case "a": return <span>Too early</span>
            case "g": return <span>Almost at the same time – answer the shape right away, without waiting for the arrow</span>
            case "e": return <span>One pointer for both answers does not count – use the keys D, F, J, K or two fingers</span>
            default: return null
        }
    }
    const feedbackContent = showFeedbackLine ? feedbackText(feedback, current?.segment === "practice") : null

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
        // 352 px window offers the 320 px field; a narrower one gets the
        // room notice (PRP_STAGE). The texts keep a padding of their own
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center sm:mx-0 sm:w-full"
            data-prp-root=""
            data-prp-seed={plan.seed}
            data-prp-round={round}
            data-prp-repeat={repeat ? "yes" : "no"}
            data-prp-fit={fitEnabled ? fit : undefined}
            data-prp-ui-language={uiLanguage}
        >
            {practicePart && <PracticeBadge />}

            {/* the progress line above the guarded area */}
            <div role="status" className="flex h-5 items-center text-sm font-medium text-muted-foreground" data-prp-progress="">
                {progress}
            </div>

            {/* the guarded area: field, key row, feedback line and the four
                fields; touch-action none, so two resting thumbs never zoom */}
            <div
                ref={wrapperRef}
                className={cn("mt-1 flex shrink-0 select-none flex-col items-center [-webkit-touch-callout:none]", PRP_TOUCH_NONE_CLASS, fit === "tooSmall" && "invisible")}
                style={{ width: G.STAGE_WIDTH_PX, gap: G.GAP_PX }}
                data-prp-stage=""
                data-prp-phase={hookPhase(phase, step)}
                data-prp-segment={segment}
                data-prp-trial={inRun && current ? current.index + 1 : undefined}
                data-prp-soa-index={inRun && current ? current.item.soaIndex : undefined}
                data-prp-soa-ms={inRun && current ? current.plannedSoaMs : undefined}
            >
                <StageField>
                    <g ref={crossRef} style={HIDDEN} data-prp-layer="cross"><FixationCross /></g>
                    <g ref={shapeRef} style={HIDDEN} data-prp-layer="shape">{item && <ShapeStimulus shape={item.shape} />}</g>
                    <g ref={arrowRef} style={HIDDEN} data-prp-layer="arrow">{item && <ArrowStimulus arrow={item.arrow} />}</g>
                </StageField>
                {keysShown && <KeyRow />}
                {/* the reserved feedback line (no layout shift) */}
                <div
                    className={cn("flex shrink-0 items-start justify-center px-1 text-center font-semibold leading-5 text-[#111111] dark:text-foreground", PRP_TOUCH_NONE_CLASS)}
                    style={{ width: G.STAGE_WIDTH_PX, height: G.FEEDBACK_HEIGHT_PX, fontSize: G.FEEDBACK_FONT_PX }}
                    data-prp-feedback={showFeedbackLine && feedbackContent ? feedback ?? "" : ""}
                >
                    {feedbackContent && <span className="block" aria-hidden="true">{feedbackContent}</span>}
                </div>
                {/* the four answer fields: two pairs under their frames */}
                <div className={cn("relative shrink-0", PRP_TOUCH_NONE_CLASS)} style={{ width: G.STAGE_WIDTH_PX, height: G.FIELD_HEIGHT_PX }} data-prp-fields="">
                    {KEY_HINTS.map((hint, index) => (
                        <div key={hint} className={cn("absolute top-0", PRP_TOUCH_NONE_CLASS)} style={{ left: G.FIELD_LEFT_PX[index], width: G.FIELD_WIDTH_PX, height: G.FIELD_HEIGHT_PX }}>
                            <ResponseField
                                {...fields.fieldProps(index)}
                                label={<FieldIcon index={index} />}
                                keyHint={hint}
                                showKeyHint={keysShown}
                                className={cn("h-full w-full gap-0.5 px-0 py-0.5", PRP_TOUCH_NONE_CLASS)}
                                aria-label={index === 0 ? "Circle (D)" : index === 1 ? "Square (F)" : index === 2 ? "Arrow pointing left (J)" : "Arrow pointing right (K)"}
                                data-prp-field={PRP_KEYS[index]}
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* the feedback, announced (shown once above) */}
            <div role="status" aria-live="polite" className="sr-only" data-prp-live="">
                {feedbackContent}
            </div>

            {phase === "START" && (
                <div className="mt-6 flex max-w-xl flex-col items-center gap-4 px-2 text-center">
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onStartPractice} data-prp-start="">Start practice</Button>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-prp-skip="">Skip task</Button>
                    </div>
                </div>
            )}

            {phase === "PRACTICE_END" && (
                <div className="mt-6 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-prp-practice-end={round}>
                    <p className="text-base font-semibold">
                        <span>Practice is over: </span>{practiceScore}<span> of 8 trials were fully correct.</span>{" "}
                        <span>The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.</span>
                    </p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && (
                        <div className="flex flex-wrap justify-center gap-3">
                            <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block1")} data-prp-start-main="">Start the main part</Button>
                            {round === 1 && <Button size="lg" variant="outline" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("practice", 2)} data-prp-repeat-practice="">Repeat practice</Button>}
                        </div>
                    )}
                </div>
            )}

            {phase === "BLOCK_PAUSE" && (
                <div className="mt-6 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-prp-block-pause="">
                    <p className="text-base font-semibold">Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block2")} data-prp-continue="">Continue</Button>}
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="mt-6 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-prp-paused={pause.reason}>
                    <p role="status" className="text-base font-semibold">
                        {pause.reason === "trial"
                            ? <span>The task is paused. The last trial does not count.</span>
                            : pause.reason === "notVisible"
                                ? <span>The task is paused. Make sure the grey field and the four answer fields are fully visible.</span>
                                : <span>The task is paused.</span>}
                    </p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={onResume} data-prp-resume="">Resume</Button>}
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="mt-6 max-w-xl px-2 text-center text-lg font-semibold">Done – thank you!</p>
            )}

            {/* below the guarded area, never between or beside the fields */}
            {endControl}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeBoxRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-prp-probe-box="" />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

// a missing value: a dash, read as "missing"
const MissingValue = () => (
    <><span aria-hidden="true">–</span><span className="sr-only">missing</span></>
)

function isValue(value: number | null | undefined): value is number {
    return typeof value === "number" && Number.isFinite(value)
}

// whole ms or %, a sign only on a value that is not zero
function wholeText(value: number, signed = false): string {
    const rounded = Math.round(value)
    if (rounded === 0) return "0"
    return `${rounded < 0 ? "-" : signed ? "+" : ""}${Math.abs(rounded)}`
}

const ValueText = ({ value, signed }: { value: number | null | undefined; signed?: boolean }) => (isValue(value) ? <>{wholeText(value, signed)}</> : <MissingValue />)

// the personal figure: the median response times over the four intervals,
// each counted from its own sign; the shape solid with filled circles, the
// arrow dashed with open squares; a missing point stays empty
const SOA_LABELS = ["50\u00a0ms", "350\u00a0ms", "650\u00a0ms", "950\u00a0ms"]
const PersonalChart = ({ summary }: { summary: PrpSummary }) => {
    const shape = [summary.rt1Soa50, summary.rt1Soa350, summary.rt1Soa650, summary.rt1Soa950]
    const arrow = [summary.rt2Soa50, summary.rt2Soa350, summary.rt2Soa650, summary.rt2Soa950]
    const values = [...shape, ...arrow].filter(isValue)
    if (values.length === 0) return null
    const width = 330
    const height = 212
    const left = 46
    const right = 14
    // room above the highest tick for the unit "ms" (never over a tick label)
    const top = 26
    const bottom = 30
    const step = 100
    const low = Math.floor((Math.min(...values) - 40) / step) * step
    const high = Math.ceil((Math.max(...values) + 40) / step) * step
    const span = Math.max(step, high - low)
    const ticks = Array.from({ length: Math.floor(span / step) + 1 }, (_, index) => low + index * step).filter((_, index, all) => all.length <= 6 || index % 2 === 0)
    const inset = 18
    const x = (slot: number) => left + inset + ((width - left - right - 2 * inset) * slot) / 3
    const y = (value: number) => top + ((height - top - bottom) * (high - value)) / span
    const path = (line: Array<number | null>) => line.map((value, slot) => {
        const previous = slot > 0 ? line[slot - 1] : null
        return isValue(value) && isValue(previous) ? `M${x(slot - 1)},${y(previous)}L${x(slot)},${y(value)}` : ""
    }).join("")
    return (
        <figure className="space-y-2" data-prp-own-chart="">
            <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full max-w-[340px] text-foreground" role="img" aria-labelledby="prp-own-chart-title">
                <title id="prp-own-chart-title">Your median response times at the four intervals, each counted from its own sign</title>
                {ticks.map((tick) => (
                    <g key={tick}>
                        <line x1={left} x2={width - right} y1={y(tick)} y2={y(tick)} stroke="currentColor" strokeOpacity={0.15} />
                        <text x={left - 6} y={y(tick) + 4} textAnchor="end" fontSize="11" fill="currentColor" fillOpacity="0.7">{tick}</text>
                    </g>
                ))}
                <text x={left - 6} y={12} textAnchor="end" fontSize="10" fill="currentColor" fillOpacity="0.7">ms</text>
                <path d={path(shape)} fill="none" stroke="currentColor" strokeWidth="2.2" />
                <path d={path(arrow)} fill="none" stroke="currentColor" strokeWidth="2.2" strokeDasharray="6 4" />
                {[0, 1, 2, 3].map((slot) => (
                    <g key={slot} data-prp-own-point={slot}>
                        {isValue(shape[slot]) && <circle cx={x(slot)} cy={y(shape[slot] as number)} r="4.5" fill="currentColor" />}
                        {isValue(arrow[slot]) && <rect x={x(slot) - 4.5} y={y(arrow[slot] as number) - 4.5} width="9" height="9" fill="hsl(var(--card))" stroke="currentColor" strokeWidth="2" />}
                        <text x={x(slot)} y={height - 10} textAnchor="middle" fontSize="11" fill="currentColor" fillOpacity="0.85">{SOA_LABELS[slot]}</text>
                    </g>
                ))}
            </svg>
            <figcaption className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground" data-prp-own-legend="">
                <span className="flex items-center gap-1.5">
                    <svg width="34" height="12" viewBox="0 0 34 12" aria-hidden="true" className="text-foreground"><line x1="2" y1="6" x2="32" y2="6" stroke="currentColor" strokeWidth="2.2" /><circle cx="17" cy="6" r="4" fill="currentColor" /></svg>
                    <span>Shape (first)</span>
                </span>
                <span className="flex items-center gap-1.5">
                    <svg width="34" height="12" viewBox="0 0 34 12" aria-hidden="true" className="text-foreground"><line x1="2" y1="6" x2="32" y2="6" stroke="currentColor" strokeWidth="2.2" strokeDasharray="6 4" /><rect x="13" y="2" width="8" height="8" fill="hsl(var(--card))" stroke="currentColor" strokeWidth="2" /></svg>
                    <span>Arrow (second)</span>
                </span>
            </figcaption>
        </figure>
    )
}

const SummaryComp = ({ summary, shared }: { summary: PrpSummary; shared?: boolean }) => {
    const effect = summary.prpEffect
    const pointerRun = isPrpPointerRun(summary as unknown as Record<string, unknown>)
    const amount = isValue(effect) ? Math.abs(Math.round(effect)) : 0
    // a shape median of 1000 ms or more: the shape tile's pair on two lines
    const shapeStacked = [summary.rt1Soa50, summary.rt1Soa950].some((value) => isValue(value) && Math.round(value) >= 1000)
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Psychological refractory period (PRP): two tasks in quick succession</p>
            {summary.skipped ? (
                // "counted" only where the run is shared with a class (not on /try)
                <p className="text-sm leading-relaxed text-foreground/85" data-prp-personal="skipped"><span>You skipped the task.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : summary.endedEarly ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-prp-personal="endedEarly"><span>You ended the task early. This round gives no PRP effect.</span>{shared && <>{" "}<span>It does not count towards the class result.</span></>}</p>
            ) : (
                <>
                    <SummaryGrid>
                        <SummaryTile label={"Arrow at a 50\u00a0ms interval"} value={<ValueText value={summary.rt2Soa50} />} unit={isValue(summary.rt2Soa50) ? "ms" : undefined} />
                        <SummaryTile label={"Arrow at a 950\u00a0ms interval"} value={<ValueText value={summary.rt2Soa950} />} unit={isValue(summary.rt2Soa950) ? "ms" : undefined} />
                        <SummaryTile label="Your PRP effect" value={<ValueText value={effect} signed />} unit={isValue(effect) ? "ms" : undefined} emphasis />
                        {/* two medians on one line, as "1023 / 1001" with a four-digit
                            median, are wider than the tile on a phone and in the desktop
                            column: then the 950-ms median takes a second line with the unit
                            after it (one block span per line, SummaryTiles.tsx) */}
                        <SummaryTile
                            label={"Shape at 50 / 950\u00a0ms"}
                            value={shapeStacked
                                ? (
                                    <span className="block whitespace-normal" data-prp-shape-tile="stacked">
                                        <span className="block"><ValueText value={summary.rt1Soa50} />{" /"}</span>
                                        <span className="block"><ValueText value={summary.rt1Soa950} />{"\u00a0"}<span className="summary-tile-unit">ms</span></span>
                                    </span>
                                )
                                : <><ValueText value={summary.rt1Soa50} />{" / "}<ValueText value={summary.rt1Soa950} /></>}
                            unit={!shapeStacked && (isValue(summary.rt1Soa50) || isValue(summary.rt1Soa950)) ? "ms" : undefined}
                        />
                        {/* one percent sign after both shares, as the shape tile has one ms: two signs would not fit a phone's tile */}
                        <SummaryTile label="Correct: shape / arrow" value={<><ValueText value={summary.accT1Pct} />{" / "}<ValueText value={summary.accT2Pct} /></>} unit={isValue(summary.accT1Pct) || isValue(summary.accT2Pct) ? "%" : undefined} />
                        <SummaryTile label="Answered almost at the same time" value={<ValueText value={summary.groupedPct} />} unit={isValue(summary.groupedPct) ? "%" : undefined} />
                    </SummaryGrid>
                    <PersonalChart summary={summary} />
                    <p className="text-sm leading-relaxed text-foreground/85" data-prp-personal={isValue(effect) ? "valid" : "tooFew"}>
                        {!isValue(effect)
                            ? <span>Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.</span>
                            : effect === 0
                                ? <span>{"At a 50\u00a0ms interval you needed just as long (median, counted from the arrow's appearance) as at 950\u00a0ms."}</span>
                                : <>
                                    <span>{"At a 50\u00a0ms interval you needed "}</span>
                                    {amount}
                                    <span>{effect > 0 ? "\u00a0ms longer (median, counted from the arrow's appearance) than at 950\u00a0ms." : "\u00a0ms less (median, counted from the arrow's appearance) than at 950\u00a0ms."}</span>
                                </>}
                    </p>
                    {shared && summary.repeat && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-prp-personal-note="repeat"><span>This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.</span></p>
                    )}
                    {pointerRun && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-prp-personal-note="pointer"><span>You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.</span>{shared && <>{" "}<span>That is why this round does not count towards the class result.</span></>}</p>
                    )}
                </>
            )}
        </div>
    )
}

export const psychologicalRefractoryPeriodTask: TaskNode<PsychologicalRefractoryPeriodSettings, PrpRecord, PrpSummary> = {
    taskName: "psychological_refractory_period",
    taskVersion: PSYCHOLOGICAL_REFRACTORY_PERIOD_TASK_VERSION,
    displayName: "Shape and Arrow",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    resultHintFor: (summary) => summary.skipped !== true,
    computeSummary: (records) => computePrpSummary(records),
    validateConfig: () => ({})
}
