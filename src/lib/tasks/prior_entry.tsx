"use client"
// Prior entry: temporal order vs simultaneity judgments, shown to students
// as "First or at the Same Time?" (v0.20.6). On a fixed 320 x 300 CSS px
// light stage (#EEEEEE in both themes) two 56-px boxes stand left and right
// of a cross; a question line above them names the part's question. Every
// trial: 400 ms boxes without the cross, the cross for 500-800 ms, then one
// box is marked (its outline 6 px thick for c frames, about 50 ms), the
// outline turns thin again for g frames, and 100 ms after the marking's
// onset a filled circle and a filled square appear in the two boxes, |k| x u
// frames apart (nine onset differences up to about 133 ms, relative to the
// shape in the marked box; at 0 both in the same frame). Both stay until the
// answer, at most 2.5 s from the frame of both shapes. Part "order" (toj):
// which shape came first, F or the left field = circle, J or the right field
// = square; part "simultaneity" (sj): F = same time, J = in sequence. The
// server decides which part comes first (blockOrder; /try draws it). Each
// part: 4 practice trials with feedback (one optional repeat), then 54 main
// trials without feedback (only "Too early …" and "No answer recorded").
//
// Presentation: before every practice and main part and after every pause
// the stage with both answer fields is scrolled fully into view
// (stageReveal.ts) and 60 frame intervals are measured; the median gives
// the part's frame plan (marking c, gap g, step unit u: priorEntryLogic.ts).
// A new measurement within a main part keeps the part's first plan when it
// is at most 10 % off the first one, else the plan switches from the next
// trial and the part has no value ("mixedStep"). The cross, the marking, the
// gap, the leading shape, both shapes and the open deadline run frame-locked
// (useFrameTiming.ts); every layer is rendered before the trial and shown or
// hidden in the frame callbacks (React never changes them during a trial).
// From the cross's onset to the answer a hidden page (h) or a change of the
// window width, zoom, pinch zoom, orientation or stage (z) voids the trial
// and pauses the run; an irregular frame (u, checkPriorEntryPresentation)
// voids it without a pause or feedback. A press from the marking's frame to
// before both shapes ends the trial as too early; presses during the cross
// are counted only; a held key never answers. A window blur is only counted.
// "End task" (EndTaskControl) from the first practice on, during a trial
// after its end; "Skip task" on the start screen. The first cross of the
// first main part marks the device for the session run (repeatMarker.ts).
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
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
    buildPenTrialRecord,
    buildPriorEntryPlan,
    computePriorEntrySummary,
    drawPenBlockOrder,
    formatPenNumber,
    isPenBlockOrder,
    isPenEndRecord,
    isPenPracticeSegment,
    penFirstShape,
    penFramePlan,
    penJudgmentOfPart,
    penJudgmentOfSegment,
    penKeepsPlan,
    penLayoutOf,
    penLevelK,
    penNumberParts,
    penParseCounts,
    penPartOfSegment,
    penPlannedSoaMs,
    penPlanText,
    penPlanTrial,
    penPracticeCorrect,
    penUsableFrameMs,
    PEN_INPUT_CODES,
    type PenAbortPhase,
    type PenBlockOrder,
    type PenEndRecord,
    type PenFramePlan,
    type PenInput,
    type PenInterruption,
    type PenJudgment,
    type PenMeasurement,
    type PenPlannedTrial,
    type PenRecord,
    type PenSegment,
    type PenSequenceStep,
    type PenShape,
    type PenTrial,
    type PenTrialEnd,
    type PriorEntrySummary
} from "./priorEntryLogic"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import { ResponseField } from "./ResponseField"
import type { TaskRunContext } from "./runContext"
import { waitForAreaVisible } from "./stageReveal"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import { NO_VALUE } from "./summaryFormat"
import {
    PEN_GEOMETRY,
    PEN_MATERIAL_VERSION,
    PEN_STAGE,
    PEN_STRUCTURE,
    PEN_TIMING,
    PRIOR_ENTRY_TASK_VERSION,
    type PriorEntrySettings
} from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useResponseFields } from "./useResponseFields"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import { PRIOR_ENTRY_MATERIAL_SPEC } from "./material/neutralSpecs"
import { resolveMaterial } from "./material/resolve"
import { keyLabel } from "@/lib/keys"

const G = PEN_GEOMETRY
const STAGE_W = G.STAGE_WIDTH_PX
const STAGE_H = G.STAGE_HEIGHT_PX
// the two answer fields: F / left, J / right (key names and physical keys)
// keys.ts tokens, matched with keyMode "physicalAlso" (the letter or the physical key)
const FIELD_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["j"]]
const KEY_HINTS = FIELD_KEYS.map(([token]) => keyLabel(token))
const SIDES = ["l", "r"] as const
const SHAPES: readonly PenShape[] = ["c", "q"]
// layers start hidden; the frame callbacks show and hide them (React never changes this again)
const HIDDEN: React.CSSProperties = { visibility: "hidden" }
// keys that would scroll the page: never while a trial runs
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// the touch rule of the guarded area: no pinch zoom and no double-tap zoom
const TOUCH_NONE = "touch-none"

type Phase = "START" | "PREPARE" | "TRIAL" | "PRACTICE_END" | "SWITCH" | "PAUSED" | "HOLD" | "THANKS" | "COMPLETE"
type Step = "blank" | "running" | "feedback"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_END", "SWITCH", "PAUSED"])
// screens that check the room before their button
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_END", "SWITCH", "PAUSED"])

// the value of data-pen-phase outside a trial's frames (the frame callbacks write the rest)
function hookPhase(phase: Phase, step: Step | null): string {
    switch (phase) {
        case "START": return "start"
        case "PREPARE": return "measure"
        case "TRIAL": return step === "feedback" ? "feedback" : "iti"
        case "PRACTICE_END": return "practiceEnd"
        case "SWITCH": return "switch"
        case "PAUSED": return "paused"
        // the end dialog waits between two trials
        case "HOLD": return "iti"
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

function inputMethodOf(method: string): PenInput {
    return method === "touch" || method === "pen" || method === "mouse" || method === "assistive" ? method : "key"
}

function segmentsOf(part: 1 | 2): { practice: PenSegment; block: PenSegment } {
    return part === 1 ? { practice: "practice1", block: "block1" } : { practice: "practice2", block: "block2" }
}

// --- the stage pieces --------------------------------------------------------------

const boxLeft = (side: "l" | "r") => G.BOX_CENTRES_X[side === "l" ? 0 : 1] - G.BOX_PX / 2
const boxTop = G.CENTRE_Y - G.BOX_PX / 2

const StageSvg = ({ children }: { children: React.ReactNode }) => (
    <svg className="absolute left-0 top-0 block" width={STAGE_W} height={STAGE_H} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} aria-hidden="true" focusable="false">
        {children}
    </svg>
)

// a box outline of the given stroke, drawn inward (the outside stays 56 px)
const BoxOutline = ({ side, stroke, color }: { side: "l" | "r"; stroke: number; color: string }) => (
    <rect x={boxLeft(side) + stroke / 2} y={boxTop + stroke / 2} width={G.BOX_PX - stroke} height={G.BOX_PX - stroke} fill="none" stroke={color} strokeWidth={stroke} />
)

// the cross in the middle (two 12-px strokes, 2 px wide)
const FixationCross = () => {
    const half = G.FIXATION_SIZE_PX / 2
    return (
        <StageSvg>
            <line x1={G.CROSS_X - half} y1={G.CENTRE_Y} x2={G.CROSS_X + half} y2={G.CENTRE_Y} stroke={G.INK} strokeWidth={G.FIXATION_STROKE_PX} />
            <line x1={G.CROSS_X} y1={G.CENTRE_Y - half} x2={G.CROSS_X} y2={G.CENTRE_Y + half} stroke={G.INK} strokeWidth={G.FIXATION_STROKE_PX} />
        </StageSvg>
    )
}

// a filled circle (28 px) or square (25 px) in the middle of a box
const ShapeMark = ({ shape, cx, cy, scale = 1 }: { shape: PenShape; cx: number; cy: number; scale?: number }) => {
    if (shape === "c") return <circle cx={cx} cy={cy} r={(G.CIRCLE_DIAMETER_PX / 2) * scale} fill={G.INK} />
    const edge = G.SQUARE_EDGE_PX * scale
    return <rect x={cx - edge / 2} y={cy - edge / 2} width={edge} height={edge} fill={G.INK} />
}

const StageShape = ({ side, shape }: { side: "l" | "r"; shape: PenShape }) => (
    <StageSvg>
        <g data-pen-stimulus={shape === "c" ? "circle" : "square"}>
            <ShapeMark shape={shape} cx={G.BOX_CENTRES_X[side === "l" ? 0 : 1]} cy={G.CENTRE_Y} />
        </g>
    </StageSvg>
)

// the 16-px shape icon beside the word in an order field
const FieldIcon = ({ shape }: { shape: PenShape }) => (
    <svg width={G.FIELD_ICON_PX} height={G.FIELD_ICON_PX} viewBox="0 0 16 16" aria-hidden="true" focusable="false" className="block shrink-0">
        {shape === "c" ? <circle cx={8} cy={8} r={7} fill="#1a1a1a" /> : <rect x={1.5} y={1.5} width={13} height={13} fill="#1a1a1a" />}
    </svg>
)

// the content of a field: the order fields with their shape icon in the same line
const FieldLabel = ({ judgment, index }: { judgment: PenJudgment; index: 0 | 1 }) => {
    if (judgment === "sj") return index === 0 ? <span className="whitespace-nowrap">Same time</span> : <span className="whitespace-nowrap">In sequence</span>
    return (
        <span className="inline-flex items-center whitespace-nowrap" style={{ gap: G.FIELD_ICON_GAP_PX }}>
            <FieldIcon shape={index === 0 ? "c" : "q"} />
            {index === 0 ? <span>Circle</span> : <span>Square</span>}
        </span>
    )
}

// the question of a part (the question line above the boxes)
const QuestionText = ({ judgment }: { judgment: PenJudgment }) => (judgment === "toj" ? <span>Which shape came first?</span> : <span>Did both come at the same time?</span>)

// the instruction of a part (start screen and switch screen), the part's number in its own text node
const PartInstruction = ({ judgment, part }: { judgment: PenJudgment; part: 1 | 2 }) => (
    judgment === "toj"
        ? <p className="text-base"><span>Part </span>{part}<span> of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.</span></p>
        : <p className="text-base"><span>Part </span>{part}<span> of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.</span></p>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">First or at the Same Time?</h3>
        {/* the specification's introduction (German: verbatim) */}
        <p className="font-medium">In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.</p>
        <p>Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.</p>
        <p>Keep your eyes on the cross in the middle during a trial.</p>
        <p>The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.</p>
        <p>{"Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression."}</p>
        <p>{"Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes."}</p>
    </div>
)

// the instructions page's picture: the stage in the moment both shapes are
// visible (circle left, square right, the cross, no marking), below it the
// two order fields as in the runner; no onset difference, no time
const PREVIEW_SCALE = 0.75
const PreviewComp = () => {
    const keyboardLikely = useKeyboardLikely()
    const width = STAGE_W * PREVIEW_SCALE
    const height = (G.FIELD_TOP_PX + G.FIELD_HEIGHT_PX + 8) * PREVIEW_SCALE
    const half = G.FIXATION_SIZE_PX / 2
    return (
        <figure className="flex w-full flex-col items-center gap-2" data-pen-preview="">
            <div style={{ width, height }} aria-hidden="true">
                <div className="relative origin-top-left overflow-hidden rounded-lg [forced-color-adjust:none]" style={{ width: STAGE_W, height: G.FIELD_TOP_PX + G.FIELD_HEIGHT_PX + 8, background: G.BACKGROUND, transform: `scale(${PREVIEW_SCALE})` }}>
                    <StageSvg>
                        {SIDES.map((side) => <BoxOutline key={side} side={side} stroke={G.BOX_STROKE_PX} color={G.BOX_INK} />)}
                        <line x1={G.CROSS_X - half} y1={G.CENTRE_Y} x2={G.CROSS_X + half} y2={G.CENTRE_Y} stroke={G.INK} strokeWidth={G.FIXATION_STROKE_PX} />
                        <line x1={G.CROSS_X} y1={G.CENTRE_Y - half} x2={G.CROSS_X} y2={G.CENTRE_Y + half} stroke={G.INK} strokeWidth={G.FIXATION_STROKE_PX} />
                        <ShapeMark shape="c" cx={G.BOX_CENTRES_X[0]} cy={G.CENTRE_Y} />
                        <ShapeMark shape="q" cx={G.BOX_CENTRES_X[1]} cy={G.CENTRE_Y} />
                    </StageSvg>
                    {([0, 1] as const).map((index) => (
                        <span
                            key={index}
                            className="absolute flex flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-[#404040] bg-white px-3 py-1.5 text-base font-semibold leading-tight text-[#1a1a1a]"
                            style={{ left: G.FIELD_LEFT_PX[index], top: G.FIELD_TOP_PX, width: G.FIELD_WIDTH_PX, height: G.FIELD_HEIGHT_PX }}
                        >
                            <FieldLabel judgment="toj" index={index} />
                            {keyboardLikely && <kbd className="font-mono text-xs font-bold text-[#404040]">{KEY_HINTS[index]}</kbd>}
                        </span>
                    ))}
                </div>
            </div>
            <figcaption className="text-center text-xs text-muted-foreground"><span>A circle and a square appear – one after the other or at the same time.</span></figcaption>
        </figure>
    )
}

// --- runner ------------------------------------------------------------------------

interface Presented {
    segment: PenSegment
    judgment: PenJudgment
    // 1 or 2 in the practice (the repeat round), 0 in a main part
    round: number
    // 0-based within the segment
    index: number
    planned: PenPlannedTrial
    plan: PenFramePlan
    checkFrameMs: number
}

// the state of the trial on screen (a ref: the frame callbacks and the answer handlers read it)
interface TrialState {
    presentation: number
    // the cross's first frame came: from here to the end the trial is guarded
    started: boolean
    ended: boolean
    // frame timestamps
    bothOnset: number | null
    // presses during the cross (ignored, counted)
    early: number
}

function freshTrial(presentation: number): TrialState {
    return { presentation, started: false, ended: false, bothOnset: null, early: 0 }
}

// why the run paused, and whether that voided the trial on screen
interface Pause {
    reason: "hidden" | "geometry" | "notVisible"
    voided: boolean
}

// the feedback line after a trial
type FeedbackKind = "correct" | "circleFirst" | "squareFirst" | "sameTime" | "inSequence" | "noAnswer" | "early"

const FeedbackText = ({ kind }: { kind: FeedbackKind }) => {
    switch (kind) {
        case "correct": return <span>Correct</span>
        case "circleFirst": return <span>The circle came first.</span>
        case "squareFirst": return <span>The square came first.</span>
        case "sameTime": return <span>Both came at the same time.</span>
        case "inSequence": return <span>They came one after the other.</span>
        case "noAnswer": return <span>No answer recorded</span>
        default: return <span>Too early – wait for both shapes</span>
    }
}

// the pause screen's text: voided (the trial does not count) or not, by cause
const PauseText = ({ pause }: { pause: Pause }) => {
    if (pause.reason === "notVisible") return <span>Make sure the grey field with both answer fields is fully visible, then continue.</span>
    if (pause.reason === "geometry") {
        return pause.voided
            ? <span>The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.</span>
            : <span>The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.</span>
    }
    return pause.voided
        ? <span>The task paused because the page was in the background. This trial is not counted. Continue when you are ready.</span>
        : <span>The task paused because the page was in the background. Continue when you are ready.</span>
}

function feedbackFor(record: PenTrial, practice: boolean): { kind: FeedbackKind; ms: number } | null {
    if (record.status === "a") return { kind: "early", ms: PEN_TIMING.EARLY_FEEDBACK_MS }
    if (record.status === "s") return practice ? { kind: "noAnswer", ms: PEN_TIMING.PRACTICE_FEEDBACK_ERROR_MS } : { kind: "noAnswer", ms: PEN_TIMING.MAIN_TIMEOUT_FEEDBACK_MS }
    if (!practice || record.status !== "v") return null
    if (record.correct) return { kind: "correct", ms: PEN_TIMING.PRACTICE_FEEDBACK_CORRECT_MS }
    if (record.judgment === "toj") return { kind: penFirstShape(record) === "q" ? "squareFirst" : "circleFirst", ms: PEN_TIMING.PRACTICE_FEEDBACK_ERROR_MS }
    return { kind: penLevelK(record.level) === 0 ? "sameTime" : "inSequence", ms: PEN_TIMING.PRACTICE_FEEDBACK_ERROR_MS }
}

const RunnerComp = ({ assignment, runContext, onComplete }: { config: PriorEntrySettings; assignment?: Record<string, string>; runContext?: TaskRunContext; onComplete: (records: PenRecord[]) => void }) => {
    const locale = useLocale()
    const keyboardLikely = useKeyboardLikely()
    // the order of the parts from the server (drawn on /try), and the whole
    // plan of the run from one seed drawn at its start
    const [blockOrder] = useState<PenBlockOrder>(() => (isPenBlockOrder(assignment?.blockOrder) ? assignment.blockOrder : drawPenBlockOrder()))
    const [plan] = useState(() => buildPriorEntryPlan(drawSeed(), blockOrder))
    const [uiLanguage] = useState(() => resolveMaterial(PRIOR_ENTRY_MATERIAL_SPEC, locale).materialLanguage as "de" | "en")
    const markerKey = repeatMarkerKey("prior_entry", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const keyGuard = useKeyPressGuard()
    const { trialEnded: endTrialEnded, cancel: endCancel, request: endRequest, confirm: endConfirm, stateRef: endStateRef, state: endState } = useEndTask()
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))

    const [phase, setPhase] = useState<Phase>("START")
    const [step, setStep] = useState<Step | null>(null)
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    const [feedback, setFeedback] = useState<{ kind: FeedbackKind; ms: number } | null>(null)
    const [pause, setPause] = useState<Pause>({ reason: "hidden", voided: true })
    const [segment, setSegment] = useState<PenSegment>("practice1")
    const [round, setRound] = useState(1)
    const [practiceScore, setPracticeScore] = useState(0)
    // the frame hooks of the last measurement
    const [frameHook, setFrameHook] = useState<{ frameMs: string; plan: string }>({ frameMs: "", plan: "" })
    // the key hints show where a keyboard is likely; from the practice on they
    // are frozen per segment (the fields keep their look during a part)
    const [frozenKeys, setFrozenKeys] = useState<boolean | null>(null)
    const keysShown = frozenKeys ?? keyboardLikely
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")

    const recordsRef = useRef<PenRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<PenSequenceStep | Step | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const trialRef = useRef<TrialState>(freshTrial(0))
    const segmentRef = useRef<PenSegment>("practice1")
    const roundRef = useRef(1)
    const blursRef = useRef(0)
    const sequenceRef = useRef<FrameSequenceHandle<PenSequenceStep> | null>(null)
    // what the preparation does: measure the frames or not, then the action
    const prepareRef = useRef<{ measure: boolean; then: () => void }>({ measure: true, then: () => undefined })
    // what "Continue" on the pause screen does after the new measurement
    const pausedThenRef = useRef<() => void>(() => undefined)
    // what "Keep going" in the end dialog continues with, and whether that is a screen
    const holdThenRef = useRef<() => void>(() => undefined)
    const holdToScreenRef = useRef(false)
    // the view at the end of the last preparation (window width, zoom, pinch zoom, orientation)
    const layoutLockRef = useRef<StageSnapshot | null>(null)
    // the frame plan in force, the check's median (the last plausible
    // measurement, else 1000/60) and the first median of the main part on screen
    const framePlanRef = useRef<PenFramePlan>(penFramePlan(null))
    const checkFrameMsRef = useRef<number>(penUsableFrameMs(null))
    const blockFirstFrameRef = useRef<Partial<Record<PenSegment, number>>>({})
    const measurementsRef = useRef<PenMeasurement[]>([])
    const markerSetRef = useRef(false)
    const armedAtRef = useRef(0)
    const startedAtRef = useRef(0)
    const finishedRef = useRef(false)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const progressRef = useRef<HTMLDivElement>(null)
    const fixationRef = useRef<HTMLDivElement>(null)
    const cueRefs = useRef<Record<"l" | "r", HTMLDivElement | null>>({ l: null, r: null })
    const shapeRefs = useRef<Record<string, HTMLDivElement | null>>({})
    const leftFieldRef = useRef<HTMLDivElement>(null)
    const rightFieldRef = useRef<HTMLDivElement>(null)
    const probeBoxRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)
    const answerRef = useRef<(index: number, method: string, rtMs: number) => void>(() => undefined)
    const earlyPressRef = useRef<(method: string) => void>(() => undefined)
    const layoutChangedRef = useRef<() => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    useEffect(() => {
        startedAtRef.current = performance.now()
        armedAtRef.current = performance.now() + PEN_TIMING.ARM_MS
        const stage = stageRef.current
        if (stage) stage.dataset.penStatus = ""
    }, [])
    useEffect(() => () => wakeLock.release(), [wakeLock])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))
    const onFieldAnswer = useCallback((index: number, method: string, _timeStamp: number, rtMs: number) => answerRef.current(index, method, rtMs), [])
    const onFieldEarly = useCallback((_index: number, method: string) => earlyPressRef.current(method), [])
    const fields = useResponseFields({ keys: FIELD_KEYS, keyMode: "physicalAlso", keyGuard, onAnswer: onFieldAnswer, onEarly: onFieldEarly })

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + PEN_TIMING.ARM_MS
        setPhase(next)
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    const allLayers = useCallback(() => [fixationRef.current, cueRefs.current.l, cueRefs.current.r, ...Object.values(shapeRefs.current)], [])
    const hideLayers = useCallback(() => {
        for (const layer of allLayers()) showLayer(layer, false)
    }, [allLayers])

    // data-pen-phase outside the frames (the frame callbacks write cue, gap, first, both)
    useLayoutEffect(() => {
        const stage = stageRef.current
        if (stage) stage.dataset.penPhase = hookPhase(phase, step)
    }, [phase, step, presentation])

    // the room before a button: the stage and its status line, else the hint
    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeBoxRef.current
            if (!box) return
            setFit(fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, PEN_STAGE) ? "ok" : "tooSmall")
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
        disarmGuard()
        fields.close()
        wakeLock.release()
        const end: PenEndRecord = {
            kind: "end",
            skipped: outcome.skipped === true,
            endedEarly: outcome.endedEarly === true,
            abortPhase: outcome.endedEarly ? ((outcome.abortPhase ?? null) as PenAbortPhase | null) : null,
            repeat,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            materialVersion: PEN_MATERIAL_VERSION,
            blockOrder,
            uiLanguage,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            windowBlurs: blursRef.current,
            durationSec: Math.round((performance.now() - startedAtRef.current) / 1000),
            measurements: measurementsRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [blockOrder, disarmGuard, fields, go, plan, repeat, uiLanguage, wakeLock])

    // a pause without a voided trial: a hidden page, a changed view or an
    // area that could not be shown whole; "Continue" measures again, then `then`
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

    const startTrial = useCallback((trialSegment: PenSegment, index: number) => {
        const trialRound = isPenPracticeSegment(trialSegment) ? roundRef.current : 0
        const planned = penPlanTrial(plan, trialSegment, index, trialRound)
        if (planned === null) return
        presentationRef.current += 1
        const presented: Presented = {
            segment: trialSegment,
            judgment: penJudgmentOfSegment(blockOrder, trialSegment),
            round: trialRound,
            index,
            planned,
            plan: framePlanRef.current,
            checkFrameMs: checkFrameMsRef.current
        }
        presentedRef.current = presented
        trialRef.current = freshTrial(presentationRef.current)
        sequenceRef.current?.stop()
        sequenceRef.current = null
        fields.close()
        hideLayers()
        const stage = stageRef.current
        if (stage) {
            for (const key of ["penOnsetCue", "penOnsetGap", "penOnsetFirst", "penOnsetBoth"]) stage.dataset[key] = ""
        }
        if (progressRef.current) progressRef.current.style.visibility = "visible"
        setCurrent(presented)
        setFeedback(null)
        goStep("blank")
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [blockOrder, fields, go, goStep, hideLayers, plan])

    // where the next step would begin: never on a hidden page (the pause
    // screen first), and not while "End task" waits (its question opens now)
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
        const part = penPartOfSegment(presented.segment)
        if (isPenPracticeSegment(presented.segment)) {
            if (next < PEN_STRUCTURE.PRACTICE_TRIALS) {
                proceed(() => startTrial(presented.segment, next))
                return
            }
            const trials = recordsRef.current.filter((record): record is PenTrial => !isPenEndRecord(record))
            setPracticeScore(penPracticeCorrect(trials, presented.judgment, presented.round))
            // the frame's practice label goes off now
            reportPracticeEnded()
            proceed(() => {
                goStep(null)
                go("PRACTICE_END")
            }, true)
            return
        }
        if (next < PEN_STRUCTURE.TRIALS_PER_PART) {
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

    // one trial ends: an answer, too early, the deadline, or an interruption from the cross's onset on
    const finishTrial = useCallback((end: PenTrialEnd) => {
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
        if (progressRef.current) progressRef.current.style.visibility = "visible"
        const log = sequence?.log() ?? { onsets: {}, intervals: {} }
        const record = buildPenTrialRecord({
            segment: presented.segment,
            judgment: presented.judgment,
            round: presented.round,
            index: presented.index,
            planned: presented.planned,
            plan: presented.plan,
            checkFrameMs: presented.checkFrameMs,
            end,
            log,
            earlyPresses: trial.early
        })
        recordsRef.current = [...recordsRef.current, record]
        const stage = stageRef.current
        if (stage) {
            stage.dataset.penStatus = record.status
            stage.dataset.penInput = record.method ? PEN_INPUT_CODES[record.method] : "-"
            stage.dataset.penLastRt = record.rtMs === null ? "" : String(record.rtMs)
            stage.dataset.penLastSoa = record.soaMs === null ? "" : String(record.soaMs)
            stage.dataset.penLastEarly = String(record.earlyPresses)
            stage.dataset.penLastFault = record.timingFault ?? ""
            stage.dataset.penEndedAt = performance.now().toFixed(1)
        }
        const practice = isPenPracticeSegment(presented.segment)
        if (!practice) {
            const done = recordsRef.current.filter((entry) => !isPenEndRecord(entry) && !entry.isPractice).length
            reportTaskProgress(done, PEN_STRUCTURE.MAIN_TRIALS)
        }
        if (record.status === "h" || record.status === "z") {
            // the practice trial comes again; in a main part the next planned trial follows
            pausedThenRef.current = practice ? () => startTrial(presented.segment, presented.index) : () => advance(presented)
            setFeedback(null)
            goStep(null)
            setPause({ reason: record.status === "z" ? "geometry" : "hidden", voided: true })
            go("PAUSED")
            // a question to end the task that waited for this trial opens now
            endTrialEnded()
            return
        }
        const shown = record.status === "u" ? null : feedbackFor(record, practice)
        if (shown === null) {
            goStep(null)
            advance(presented)
            return
        }
        setFeedback(shown)
        goStep("feedback")
    }, [advance, disarmGuard, endTrialEnded, fields, go, goStep, hideLayers, startTrial])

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
        const layout = penLayoutOf(presented.planned)
        const shapeLayer = (side: "l" | "r") => shapeRefs.current[`${side}${side === "l" ? layout.left : layout.right}`] ?? null
        const lead = Math.abs(penLevelK(presented.planned.level)) * presented.plan.u
        const stamp = (key: string, timestamp: number) => {
            stage.dataset[key] = timestamp.toFixed(1)
        }
        const steps: FrameSequenceStep<PenSequenceStep>[] = [
            {
                id: "fixation",
                durationMs: presented.planned.fixationMs,
                enter: () => {
                    if (!live()) return
                    trialRef.current.started = true
                    stage.dataset.penStatus = ""
                    stage.dataset.penPhase = "fixation"
                    // the status line is empty during a trial (its height stays)
                    if (progressRef.current) progressRef.current.style.visibility = "hidden"
                    showLayer(fixationRef.current, true)
                    // from here to the answer the page and the stage must not change
                    armGuard({ element: stage, orientation: true })
                    // the first cross of the first main part: later starts in this session run are repeats
                    if (presented.segment === "block1" && !markerSetRef.current) {
                        markerSetRef.current = true
                        setRepeatMarker(markerKey)
                    }
                }
            },
            {
                id: "cue",
                frames: presented.plan.c,
                enter: (timestamp) => {
                    if (!live()) return
                    stamp("penOnsetCue", timestamp)
                    stage.dataset.penPhase = "cue"
                    // the practice trials without a marking: nothing changes
                    if (layout.markedSide) showLayer(cueRefs.current[layout.markedSide], true)
                }
            },
            {
                id: "gap",
                frames: presented.plan.g,
                enter: (timestamp) => {
                    if (!live()) return
                    stamp("penOnsetGap", timestamp)
                    stage.dataset.penPhase = "gap"
                    showLayer(cueRefs.current.l, false)
                    showLayer(cueRefs.current.r, false)
                }
            },
            ...(lead > 0 && layout.leadingSide
                ? [{
                    id: "first" as const,
                    frames: lead,
                    enter: (timestamp: number) => {
                        if (!live() || !layout.leadingSide) return
                        stamp("penOnsetFirst", timestamp)
                        stage.dataset.penPhase = "first"
                        showLayer(shapeLayer(layout.leadingSide), true)
                    }
                }]
                : []),
            {
                id: "both",
                // the answer window; the frames go on, so the first interval after this frame is logged
                durationMs: PEN_TIMING.RESPONSE_WINDOW_MS,
                enter: (timestamp) => {
                    if (!live()) return
                    stamp("penOnsetBoth", timestamp)
                    stage.dataset.penPhase = "both"
                    showLayer(shapeLayer("l"), true)
                    showLayer(shapeLayer("r"), true)
                    trialRef.current.bothOnset = timestamp
                    fields.open(timestamp, { closesAt: timestamp + PEN_TIMING.RESPONSE_WINDOW_MS })
                }
            },
            // reached only without an answer: the trial ends as "no answer" (an open step requests no more frames)
            { id: "deadline", enter: () => finishTrial({ kind: "timeout" }) }
        ]
        sequenceRef.current = startSequence(steps, presented.checkFrameMs, (id) => {
            if (!live()) return
            stepRef.current = id
        })
    }, [armGuard, fields, finishTrial, markerKey, pauseBetween, startSequence, startTrial])

    // the empty interval before every trial: a 400 ms timer before the frames
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "blank") return
        const timer = window.setTimeout(() => {
            if (phaseRef.current === "TRIAL" && stepRef.current === "blank") {
                stepRef.current = "running"
                runSequence()
            }
        }, PEN_TIMING.BLANK_MS)
        return () => window.clearTimeout(timer)
    }, [phase, presentation, runSequence, step])

    // the feedback, then the next trial
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "feedback" || feedback === null) return
        const presented = presentedRef.current
        if (!presented) return
        const timer = window.setTimeout(() => {
            if (phaseRef.current !== "TRIAL" || stepRef.current !== "feedback") return
            setFeedback(null)
            advance(presented)
        }, feedback.ms)
        return () => window.clearTimeout(timer)
    }, [advance, feedback, phase, presentation, step])

    // the closing line, then the result
    useEffect(() => {
        if (phase !== "THANKS") return
        const timer = window.setTimeout(() => finish({}), PEN_TIMING.THANKS_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase])

    // the stage guard's report (from the cross's onset to the end of the trial)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        const trial = trialRef.current
        if (phaseRef.current !== "TRIAL" || !trial.started || trial.ended) return
        finishTrial({ kind: "technical", cause: (reason === "hidden" ? "h" : "z") as PenInterruption })
    }, [finishTrial])

    // The answers (useResponseFields: the first fresh press from the frame of
    // both shapes) and the presses before it: during the cross counted only,
    // from the marking's frame on the end of the trial as too early; presses
    // in the empty interval, during the feedback and on the screens are
    // neither answers nor counted
    const answer = useCallback((index: number, method: string, rtMs: number) => {
        const trial = trialRef.current
        if (phaseRef.current !== "TRIAL" || !trial.started || trial.ended || trial.bothOnset === null) return
        finishTrial({ kind: "answer", field: index === 0 ? 0 : 1, method: inputMethodOf(method), rtMs })
    }, [finishTrial])
    useEffect(() => {
        interruptRef.current = interrupt
        answerRef.current = answer
        earlyPressRef.current = (method: string) => {
            const trial = trialRef.current
            if (phaseRef.current !== "TRIAL" || !trial.started || trial.ended) return
            const now = stepRef.current
            if (now === "fixation") {
                trial.early += 1
                return
            }
            if (now === "cue" || now === "gap" || now === "first" || now === "both") finishTrial({ kind: "early", method: inputMethodOf(method) })
        }
    }, [answer, finishTrial, interrupt])

    // A hidden page: from the cross's onset to the answer the stage guard
    // voids the trial (h); during the preparation, the empty interval or the
    // feedback the run only pauses (nothing voided); on the screens it
    // changes nothing
    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) {
                wakeLock.renew()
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

    // a window blur is only counted (the trial goes on), from the first
    // preparation to the last trial, the screens between included
    useEffect(() => {
        const onBlur = (event: FocusEvent) => {
            if (event.target !== window) return
            const now = phaseRef.current
            if (now === "PREPARE" || now === "TRIAL" || now === "PRACTICE_END" || now === "SWITCH" || now === "PAUSED" || now === "HOLD") blursRef.current += 1
        }
        window.addEventListener("blur", onBlur)
        return () => window.removeEventListener("blur", onBlur)
    }, [])

    // Another window width, orientation, zoom or pinch zoom between trials
    // pauses without voiding anything; from the cross's onset to the answer
    // the stage guard decides. In the empty interval the same trial follows,
    // after the feedback the next one; a measurement starts again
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

    // The frame plan after a measurement: in a practice the new median
    // replaces the earlier one; in a main part the first measurement sets the
    // part's plan, a later one keeps it within 10 % (the check uses the new
    // median), else the plan switches from the next trial and the part has
    // no value. Without a plausible median (twice) the 60-Hz plan applies; a
    // main part that already has a plan keeps it and its check median.
    const applyMeasurement = useCallback((frameMs: number | null) => {
        const section = segmentRef.current
        const usable = frameMs === null ? null : Number(frameMs.toFixed(3))
        if (isPenPracticeSegment(section)) {
            framePlanRef.current = penFramePlan(usable)
            checkFrameMsRef.current = penUsableFrameMs(usable)
            measurementsRef.current = [...measurementsRef.current, { segment: section, frameMs: usable, switched: false }]
            return
        }
        // no trial of this main part follows (a voided last trial, then
        // "Continue"): nothing to plan, so no switch for the part
        const done = recordsRef.current.filter((record) => !isPenEndRecord(record) && record.segment === section).length
        if (done >= PEN_STRUCTURE.TRIALS_PER_PART) return
        const first = blockFirstFrameRef.current[section]
        if (first === undefined) {
            framePlanRef.current = penFramePlan(usable)
            checkFrameMsRef.current = penUsableFrameMs(usable)
            blockFirstFrameRef.current = { ...blockFirstFrameRef.current, [section]: penUsableFrameMs(usable) }
            measurementsRef.current = [...measurementsRef.current, { segment: section, frameMs: usable, switched: false }]
            return
        }
        if (usable === null) return
        checkFrameMsRef.current = usable
        if (penKeepsPlan(first, usable)) {
            measurementsRef.current = [...measurementsRef.current, { segment: section, frameMs: usable, switched: false }]
            return
        }
        framePlanRef.current = penFramePlan(usable)
        measurementsRef.current = [...measurementsRef.current, { segment: section, frameMs: usable, switched: true }]
    }, [])

    // The preparation before every practice and main part, after every pause
    // and after "Keep going": the stage with both answer fields fully into
    // view (stageReveal; else the visibility notice, a pause screen), the view
    // locked, then, where asked, the frame measurement (60 intervals; once
    // more without a plausible median), then the action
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
                applyMeasurement(result.frameMs)
                setFrameHook({ frameMs: result.frameMs === null ? "" : result.frameMs.toFixed(2), plan: penPlanText(framePlanRef.current) })
                if (rootRef.current) rootRef.current.dataset.penFrameMsRaw = result.frameMs === null ? "x" : result.frameMs.toFixed(3)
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
    }, [applyMeasurement, cancelMeasure, measure, pauseBetween, phase, proceed])

    // every keydown goes through the answer fields (the single caller of the
    // key-press guard); F and J answer only from the frame of both shapes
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

    const beginSegment = (next: PenSegment, nextRound = 1) => {
        if (!isArmed() || fit !== "ok" || endStateRef.current.open) return
        segmentRef.current = next
        roundRef.current = nextRound
        setSegment(next)
        setRound(nextRound)
        setFrozenKeys(keyboardLikely)
        if (!isPenPracticeSegment(next)) reportTaskProgress(next === "block1" ? 0 : PEN_STRUCTURE.TRIALS_PER_PART, PEN_STRUCTURE.MAIN_TRIALS)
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
    // the place of the run "End task" belongs to
    const abortPhase = (): PenAbortPhase => {
        if (phaseRef.current === "SWITCH") return "switch"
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

    const part = penPartOfSegment(segment)
    // from the switch screen on, the fields and the question line show the second part
    const shownJudgment: PenJudgment = phase === "SWITCH" ? penJudgmentOfPart(blockOrder, 2) : penJudgmentOfSegment(blockOrder, segment)
    const onStage = phase === "PREPARE" || phase === "TRIAL" || phase === "HOLD"
    const practicePart = isPenPracticeSegment(segment) && (phase === "PREPARE" || phase === "TRIAL" || phase === "PAUSED" || phase === "HOLD")
    // the trial on screen (or the one just ended, while the end question or a pause waits)
    const inRun = phase === "TRIAL" || phase === "HOLD" || (phase === "PAUSED" && current !== null)
    const buttonsDisabled = endState.open
    const endHidden = phase === "START" || phase === "THANKS"
    const showFeedback = phase === "TRIAL" && step === "feedback" && feedback !== null

    // the progress line: between trials (the empty interval and the
    // feedback; the frame callbacks hide it during a trial), or "Get ready"
    // during the preparation
    const betweenTrials = phase === "TRIAL" && (step === "blank" || step === "feedback")
    const progress = phase === "PREPARE"
        ? <span>Get ready …</span>
        : betweenTrials && current
            ? (isPenPracticeSegment(current.segment)
                // one inline run: a flex item would drop the spaces at its edges
                ? <span><span>Part </span>{penPartOfSegment(current.segment)}<span> of 2 · practice · trial </span>{current.index + 1}<span> of 4</span></span>
                : <span><span>Part </span>{penPartOfSegment(current.segment)}<span> of 2 · trial </span>{current.index + 1}<span> of 54</span></span>)
            : null
    const layout = current ? penLayoutOf(current.planned) : null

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
        // room notice (PEN_STAGE). The texts keep a padding of their own
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center sm:mx-0 sm:w-full"
            data-pen-root=""
            data-pen-seed={plan.seed}
            data-pen-block-order={blockOrder}
            data-pen-round={round}
            data-pen-repeat={repeat ? "yes" : "no"}
            data-pen-fit={fitEnabled ? fit : undefined}
            data-pen-ui-language={uiLanguage}
            data-pen-version={PRIOR_ENTRY_TASK_VERSION}
        >
            {practicePart && <PracticeBadge />}

            {/* the status line and the stage (with both answer fields); hidden on the screens between (by class: a display class would override the hidden attribute) */}
            <div hidden={!onStage} className={cn("flex-col items-center", onStage ? "flex" : "hidden")} style={{ gap: G.STATUS_GAP_PX }} data-pen-area="">
                <div ref={progressRef} role="status" className="flex items-center justify-center text-sm font-medium text-muted-foreground" style={{ width: STAGE_W, height: G.STATUS_HEIGHT_PX }} data-pen-progress="">
                    {progress}
                </div>
                <div
                    ref={stageRef}
                    className={cn("relative shrink-0 select-none overflow-hidden rounded-lg [-webkit-touch-callout:none] [forced-color-adjust:none]", TOUCH_NONE)}
                    style={{ width: STAGE_W, height: STAGE_H, background: G.BACKGROUND }}
                    data-pen-stage=""
                    data-pen-part={shownJudgment}
                    data-pen-segment={segment}
                    data-pen-trial={inRun && current ? current.index + 1 : undefined}
                    data-pen-level={inRun && current ? current.planned.level : undefined}
                    data-pen-cue={inRun && current ? current.planned.cue : undefined}
                    data-pen-cued-shape={inRun && current ? current.planned.cuedShape : undefined}
                    data-pen-soa-ms={inRun && current ? Math.round(penPlannedSoaMs(current.planned.level, current.plan)) : undefined}
                    data-pen-frame-ms={frameHook.frameMs}
                    data-pen-frame-plan={frameHook.plan}
                    data-pen-paused={phase === "PAUSED" ? pause.reason : undefined}
                    data-pen-voided={phase === "PAUSED" ? (pause.voided ? "yes" : "no") : undefined}
                >
                    {/* the question of the part, the whole part long: centred on
                        QUESTION_Y, a longer translation wraps to a second line above
                        the boxes instead of being cut */}
                    <div className="pointer-events-none absolute inset-x-0 flex items-center justify-center" style={{ top: 0, height: G.QUESTION_Y * 2 }} data-pen-question="">
                        <p className="m-0 text-balance text-center leading-6" style={{ fontSize: G.QUESTION_PX, color: G.QUESTION_INK, maxWidth: G.QUESTION_MAX_WIDTH_PX }}>
                            <QuestionText judgment={shownJudgment} />
                        </p>
                    </div>
                    {/* the two thin box outlines, always visible during a part */}
                    <StageSvg>
                        {SIDES.map((side) => <BoxOutline key={side} side={side} stroke={G.BOX_STROKE_PX} color={G.BOX_INK} />)}
                    </StageSvg>
                    {/* the marking: the thick outline of one box */}
                    {SIDES.map((side) => (
                        <div key={side} ref={(element) => { cueRefs.current[side] = element }} style={HIDDEN} aria-hidden="true" data-pen-layer={`cue-${side}`}>
                            <StageSvg><BoxOutline side={side} stroke={G.CUE_STROKE_PX} color={G.INK} /></StageSvg>
                        </div>
                    ))}
                    <div ref={fixationRef} style={HIDDEN} aria-hidden="true" data-pen-layer="fixation"><FixationCross /></div>
                    {/* the four shape layers: each shape in each box */}
                    {SIDES.flatMap((side) => SHAPES.map((shape) => (
                        <div key={`${side}${shape}`} ref={(element) => { shapeRefs.current[`${side}${shape}`] = element }} style={HIDDEN} aria-hidden="true" data-pen-layer={`${side}${shape}`}>
                            <StageShape side={side} shape={shape} />
                        </div>
                    )))}
                    {/* the feedback line: one line centred on FEEDBACK_Y, its height
                        reserved; a longer translation wraps to a second line between
                        the boxes and the answer fields */}
                    <div className="pointer-events-none absolute inset-x-0 flex items-center justify-center" style={{ top: G.FEEDBACK_Y - G.FEEDBACK_HEIGHT_PX / 2 - G.FEEDBACK_HEIGHT_PX, height: G.FEEDBACK_HEIGHT_PX * 3 }} data-pen-feedback-line="">
                        {showFeedback && feedback && (
                            <p aria-hidden="true" className="m-0 text-balance text-center leading-6" style={{ fontSize: G.FEEDBACK_PX, color: G.FEEDBACK_INK, maxWidth: G.FEEDBACK_MAX_WIDTH_PX }} data-pen-feedback={feedback.kind}>
                                <FeedbackText kind={feedback.kind} />
                            </p>
                        )}
                    </div>
                    {/* the two answer fields: fixed in place for the whole run */}
                    {([0, 1] as const).map((index) => (
                        <div
                            key={index}
                            ref={index === 0 ? leftFieldRef : rightFieldRef}
                            className={cn("absolute", TOUCH_NONE)}
                            style={{ left: G.FIELD_LEFT_PX[index], top: G.FIELD_TOP_PX, width: G.FIELD_WIDTH_PX, height: G.FIELD_HEIGHT_PX }}
                            data-pen-field={index === 0 ? "f" : "j"}
                        >
                            <ResponseField
                                {...fields.fieldProps(index)}
                                label={<FieldLabel judgment={shownJudgment} index={index} />}
                                keyHint={KEY_HINTS[index]}
                                showKeyHint={keysShown}
                                className={cn("h-full w-full", TOUCH_NONE)}
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* announced, not shown twice: the feedback line */}
            <div role="status" aria-live="polite" className="sr-only" data-pen-live="">
                {showFeedback && feedback && <FeedbackText kind={feedback.kind} />}
            </div>

            {phase === "START" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-pen-start="">
                    <PartInstruction judgment={penJudgmentOfPart(blockOrder, 1)} part={1} />
                    <p className="text-base">Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onStartPractice} data-pen-start-practice="">Start practice</Button>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-pen-skip="">Skip task</Button>
                    </div>
                </div>
            )}

            {phase === "PRACTICE_END" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-pen-practice-end={round}>
                    <p className="text-base font-semibold">
                        <span>Practice is over: </span>{practiceScore}<span> of 4 correct. Now 54 trials follow without feedback.</span>
                    </p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && (
                        <div className="flex flex-wrap justify-center gap-3">
                            <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment(segmentsOf(part).block)} data-pen-start-part={part}>
                                {part === 1 ? <span>Start part 1</span> : <span>Start part 2</span>}
                            </Button>
                            {round === 1 && <Button size="lg" variant="outline" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment(segmentsOf(part).practice, 2)} data-pen-repeat-practice="">Repeat practice</Button>}
                        </div>
                    )}
                </div>
            )}

            {phase === "SWITCH" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-pen-switch="">
                    <p className="text-base font-semibold">Part 1 is done. Now the question changes.</p>
                    <PartInstruction judgment={penJudgmentOfPart(blockOrder, 2)} part={2} />
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("practice2", 1)} data-pen-start-practice="2">Start practice</Button>}
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-pen-pause={pause.reason}>
                    <p role="status" className="text-base font-semibold" data-pen-pause-text=""><PauseText pause={pause} /></p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={onResume} data-pen-continue="">Continue</Button>}
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="mt-2 max-w-xl px-2 text-center text-lg font-semibold">Done – thank you!</p>
            )}

            {/* below the stage, never between or beside the fields (32 px or more) */}
            {endControl}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeBoxRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-pen-probe-box="" />}
            {layout && <span hidden data-pen-layout={`${layout.left}${layout.right}`} />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

function isValue(value: number | null | undefined): value is number {
    return typeof value === "number" && Number.isFinite(value)
}

// a missing value: the platform dash, read as "missing"
const MissingValue = () => (
    <><span aria-hidden="true">{NO_VALUE}</span><span className="sr-only">missing</span></>
)

const TileValue = ({ value, signed, locale }: { value: number | null | undefined; signed?: boolean; locale: string }) => (
    isValue(value) ? <>{formatPenNumber(value, locale, 0, signed)}</> : <MissingValue />
)

// the nine nominal onset differences of the figures (a real minus sign)
const LEVEL_LABELS = ["−133", "−100", "−67", "−33", "0", "+33", "+67", "+100", "+133"] as const

const FIG = {
    WIDTH: 320,
    HEIGHT: 250,
    LEFT: 40,
    // room for the half label "+133" at the right edge
    RIGHT: 300,
    TOP: 14,
    BOTTOM: 174,
    TICK_Y: 190,
    AXIS_Y1: 212,
    AXIS_Y2: 228,
    LEGEND_Y: 244
} as const

// The personal figure: the share "marked shape first" (order, solid line,
// filled circles) and "same time" (simultaneity, dashed line, open squares)
// per onset difference, a dashed line at 50 %; a level without valid answers
// stays empty, a part not run is missing from the figure and the legend
const PersonalFigure = ({ summary }: { summary: PriorEntrySummary }) => {
    const toj = summary.tojStatus === "notRun" ? null : penParseCounts(summary.tojCuedFirst)
    const sj = summary.sjStatus === "notRun" ? null : penParseCounts(summary.sjSimultaneous)
    if (!toj && !sj) return null
    const x = (level: number) => FIG.LEFT + ((FIG.RIGHT - FIG.LEFT) * level) / (PEN_STRUCTURE.LEVELS - 1)
    const y = (percent: number) => FIG.BOTTOM - ((FIG.BOTTOM - FIG.TOP) * percent) / 100
    const points = (counts: ReturnType<typeof penParseCounts>) => (counts ? counts.n.map((n, level) => (n > 0 ? { level, value: (100 * counts.k[level]) / n } : null)) : [])
    // a line through neighbouring points only (a gap stays open)
    const segments = (list: ReturnType<typeof points>) => {
        const parts: string[] = []
        list.forEach((point, index) => {
            const next = list[index + 1]
            if (point && next) parts.push(`M${x(point.level)},${y(point.value)}L${x(next.level)},${y(next.value)}`)
        })
        return parts.join("")
    }
    const tojPoints = points(toj)
    const sjPoints = points(sj)
    return (
        <figure className="space-y-1.5" data-pen-own-figure="">
            <figcaption className="text-sm font-medium text-foreground"><span>Your answers by onset difference</span></figcaption>
            <svg viewBox={`0 0 ${FIG.WIDTH} ${FIG.HEIGHT}`} className="h-auto w-full max-w-[360px] text-foreground" role="img" aria-label="Your answers by onset difference">
                <line x1={FIG.LEFT} x2={FIG.LEFT} y1={FIG.TOP} y2={FIG.BOTTOM} stroke="currentColor" strokeOpacity={0.35} />
                <line x1={FIG.LEFT} x2={FIG.RIGHT} y1={FIG.BOTTOM} y2={FIG.BOTTOM} stroke="currentColor" strokeOpacity={0.35} />
                {[0, 50, 100].map((tick) => (
                    <g key={tick}>
                        <line x1={FIG.LEFT - 3} x2={FIG.LEFT} y1={y(tick)} y2={y(tick)} stroke="currentColor" strokeOpacity={0.35} />
                        <text x={FIG.LEFT - 6} y={y(tick) + 4} textAnchor="end" fontSize="11" fill="currentColor" fillOpacity="0.75">{`${tick} %`}</text>
                    </g>
                ))}
                <line x1={FIG.LEFT} x2={FIG.RIGHT} y1={y(50)} y2={y(50)} stroke="currentColor" strokeOpacity={0.5} strokeDasharray="2 3" data-pen-own-fifty="" />
                {LEVEL_LABELS.map((label, level) => (
                    <text key={label} x={x(level)} y={FIG.TICK_Y} textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.75">{label}</text>
                ))}
                <text x={(FIG.LEFT + FIG.RIGHT) / 2} y={FIG.AXIS_Y1} textAnchor="middle" fontSize="11" fill="currentColor" fillOpacity="0.75">Onset difference:</text>
                <text x={(FIG.LEFT + FIG.RIGHT) / 2} y={FIG.AXIS_Y2} textAnchor="middle" fontSize="11" fill="currentColor" fillOpacity="0.75">marked shape first (+) or later (−) (ms)</text>
                {toj && (
                    <g data-pen-own-line="toj">
                        <path d={segments(tojPoints)} fill="none" stroke="currentColor" strokeWidth={2} />
                        {tojPoints.map((point) => point && <circle key={point.level} cx={x(point.level)} cy={y(point.value)} r={3.5} fill="currentColor" />)}
                    </g>
                )}
                {sj && (
                    <g data-pen-own-line="sj">
                        <path d={segments(sjPoints)} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="5 4" />
                        {sjPoints.map((point) => point && <rect key={point.level} x={x(point.level) - 3.5} y={y(point.value) - 3.5} width={7} height={7} fill="hsl(var(--card))" stroke="currentColor" strokeWidth={1.5} />)}
                    </g>
                )}
            </svg>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" data-pen-own-legend="">
                {toj && (
                    <span className="inline-flex items-center gap-1.5">
                        <svg width="22" height="10" aria-hidden="true"><line x1="0" x2="22" y1="5" y2="5" stroke="currentColor" strokeWidth="2" /><circle cx="11" cy="5" r="3" fill="currentColor" /></svg>
                        <span>Marked shape first</span>
                    </span>
                )}
                {sj && (
                    <span className="inline-flex items-center gap-1.5">
                        <svg width="22" height="10" aria-hidden="true"><line x1="0" x2="22" y1="5" y2="5" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" /><rect x="8" y="2" width="6" height="6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                        <span>Answer ‘same time’</span>
                    </span>
                )}
            </div>
        </figure>
    )
}

const SENTENCE = "text-sm leading-relaxed text-foreground/85"

// the order value's sentences: the share at 0 ms, then the value or why it is missing
const OrderSentences = ({ summary, locale }: { summary: PriorEntrySummary; locale: string }) => {
    const lines: React.ReactNode[] = []
    if (isValue(summary.tojAt0Pct)) {
        lines.push(<p key="at0" className={SENTENCE} data-pen-personal="tojAt0"><span>When both appeared at the same time, you chose the shape in the marked box first in </span>{formatPenNumber(summary.tojAt0Pct, locale, 0)}<span>{" % of the trials."}</span></p>)
    }
    if (isValue(summary.peToj)) {
        const shown = penNumberParts(summary.peToj, locale, 0)
        lines.push(
            <p key="value" className={SENTENCE} data-pen-personal={shown.sign > 0 ? "tojEarlier" : shown.sign < 0 ? "tojLater" : "tojZero"}>
                {shown.sign > 0
                    ? <><span>Across all onset differences, you chose the marked shape as if it had come </span>{shown.text}<span>{" ms earlier."}</span></>
                    : shown.sign < 0
                        ? <><span>Across all onset differences, you chose the marked shape as if it had come </span>{shown.text}<span>{" ms later."}</span></>
                        : <span>Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.</span>}
            </p>
        )
    } else if (summary.tojStatus === "tooFew") {
        lines.push(<p key="reason" className={SENTENCE} data-pen-personal="tojTooFew"><span>Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.</span></p>)
    } else if (summary.tojStatus === "noOrder") {
        lines.push(<p key="reason" className={SENTENCE} data-pen-personal="tojNoOrder"><span>{"For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped."}</span></p>)
    } else if (summary.tojStatus === "mixedStep") {
        lines.push(<p key="reason" className={SENTENCE} data-pen-personal="tojMixedStep"><span>For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.</span></p>)
    }
    return <>{lines}</>
}

// the simultaneity value's sentence, or why it is missing (the number in its
// own text node; the closing period apart, so its words differ from the
// order sentence's)
const SimultaneitySentences = ({ summary, locale }: { summary: PriorEntrySummary; locale: string }) => {
    if (isValue(summary.peSj)) {
        const shown = penNumberParts(summary.peSj, locale, 0)
        return (
            <p className={SENTENCE} data-pen-personal={shown.sign > 0 ? "sjLater" : shown.sign < 0 ? "sjEarlier" : "sjZero"}>
                {shown.sign > 0
                    ? <><span>On average, your ‘same time’ answers centred on about the point where the marked shape came </span>{shown.text}<span>{" ms later"}</span>{"."}</>
                    : shown.sign < 0
                        ? <><span>On average, your ‘same time’ answers centred on about the point where the marked shape came </span>{shown.text}<span>{" ms earlier"}</span>{"."}</>
                        : <span>On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.</span>}
            </p>
        )
    }
    if (summary.sjStatus === "tooFew") return <p className={SENTENCE} data-pen-personal="sjTooFew"><span>Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.</span></p>
    if (summary.sjStatus === "flat") return <p className={SENTENCE} data-pen-personal="sjFlat"><span>For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.</span></p>
    if (summary.sjStatus === "mixedStep") return <p className={SENTENCE} data-pen-personal="sjMixedStep"><span>For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.</span></p>
    return null
}

const SummaryComp = ({ summary, shared }: { summary: PriorEntrySummary; shared?: boolean }) => {
    const locale = useLocale()
    const partDone = summary.tojStatus !== "notRun" || summary.sjStatus !== "notRun"
    const values = !summary.skipped && (!summary.endedEarly || partDone)
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Prior entry: temporal order vs simultaneity judgments</p>
            {summary.skipped ? (
                // "counted" only where the run is shared with a class (not on /try)
                <p className={SENTENCE} data-pen-personal="skipped"><span>You skipped the task.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : summary.endedEarly ? (
                <p className={SENTENCE} data-pen-personal="endedEarly"><span>You ended the task early.</span>{shared && <>{" "}<span>This round does not count towards the class result.</span></>}</p>
            ) : null}
            {values && (
                <>
                    {/* tiles only for a part that ran to its end (an ended run may lack one) */}
                    <SummaryGrid>
                        {summary.tojStatus !== "notRun" && <SummaryTile label="Order: shift towards the marked shape" value={<TileValue value={summary.peToj} signed locale={locale} />} unit={isValue(summary.peToj) ? "ms" : undefined} emphasis />}
                        {summary.sjStatus !== "notRun" && <SummaryTile label="Simultaneity: shift towards the marked shape" value={<TileValue value={summary.peSj} signed locale={locale} />} unit={isValue(summary.peSj) ? "ms" : undefined} />}
                        {summary.tojStatus !== "notRun" && <SummaryTile label={"At 0 ms: marked shape chosen first"} value={<TileValue value={summary.tojAt0Pct} locale={locale} />} unit={isValue(summary.tojAt0Pct) ? "%" : undefined} />}
                        {summary.tojStatus !== "notRun" && <SummaryTile label={"Order correct at 100 and 133 ms"} value={<TileValue value={summary.tojOrderCorrectPct} locale={locale} />} unit={isValue(summary.tojOrderCorrectPct) ? "%" : undefined} />}
                    </SummaryGrid>
                    <PersonalFigure summary={summary} />
                    <OrderSentences summary={summary} locale={locale} />
                    <SimultaneitySentences summary={summary} locale={locale} />
                    {shared && summary.repeat && !summary.endedEarly && (
                        <p className={SENTENCE} data-pen-personal-note="repeat"><span>This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.</span></p>
                    )}
                </>
            )}
        </div>
    )
}

export const priorEntryTask: TaskNode<PriorEntrySettings, PenRecord, PriorEntrySummary> = {
    taskName: "prior_entry",
    taskVersion: PRIOR_ENTRY_TASK_VERSION,
    displayName: "First or at the Same Time?",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    // a skipped run gets no result hint; an ended or a complete one keeps it (Lane G, piece A)
    resultHintFor: (summary) => summary.skipped !== true,
    computeSummary: (records) => computePriorEntrySummary(records),
    validateConfig: () => ({})
}
