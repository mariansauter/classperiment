"use client"
// Response priming with arrows: visible and masked primes, shown to students
// as "Arrows and Patterns" (v0.20.7). On a fixed 320 x 304 CSS px light
// stage (#EEEEEE in both themes) every trial runs: 300 ms empty field, a
// 12-px cross for 400 ms, the small double arrow (the prime, 24 x 24) in the
// middle for P frames (2 at 60 Hz), then per condition: v the empty field for
// M frames (6 at 60 Hz) and the large double arrow (48 x 48) above or below
// the middle for M frames; k a line mask (one of the 24 of the material)
// together with the large arrow for M frames; l the mask for M frames, then
// the large arrow for M frames; then the empty field until the answer. F or
// the left field answers "left", J or the right field "right" (pointerdown
// counts; one useResponseFields from the prime's frame on, without a closing
// time: the runner's own frame loop ends the window at the first frame at
// least 1500 ms after the large arrow's frame). Held keys never answer, a
// double tap gives one answer, presses during the cross are counted only.
// 12 practice trials with feedback after every trial (one optional repeat),
// two blocks of 84 with feedback only after a wrong direction, an early or a
// late answer, a self-ended break between them, then 24 identification
// trials with the same pictures and the question about the small arrow
// (F/J, up to 4 s, no feedback). Nothing on screen names priming, masking or
// compatibility before the result.
//
// Presentation: before the practice, each block and the identification part
// and after every pause the stage with both answer fields is scrolled fully
// into view (stageReveal.ts) and 60 frame intervals are measured; the
// median snaps to a nominal rate (responsePrimingLogic.ts) and gives the
// frame plan. Below 50 frames per second the part does not start (the
// refusal screen: try again or skip today); three long intervals in the
// measurement or a quarter of technically invalid trials in the part before
// give the irregular-display notice first. The layers of a trial (cross,
// its prime, its mask, its target at its place) are rendered hidden before
// the trial and shown and hidden only inside the frame callbacks; from the
// cross to the target nothing else in the DOM changes but the layers and
// the data-rpr-* attributes (no React state). From the cross's onset to the
// end of the trial a hidden page (h), a window blur (w; h when the page was
// hidden within 100 ms) or a change of the window width, zoom, pinch zoom,
// orientation or stage (z) voids the trial and pauses the run (in the
// practice the same trial comes again); an irregular prime or mask / empty
// field (u) voids it without a pause or feedback. Between trials a hidden
// page or a changed view only pauses; Resume waits while the zoom differs
// from the part's start, then reveals, measures again and goes on. The
// stage and the fields are touch-action: none. "End task" from the practice
// on (during a trial after its end), "Skip task" on the start screen. The
// first cross of block 1 marks the device for the session run
// (repeatMarker.ts). Plan, records and scoring: responsePrimingLogic.ts;
// drawings: responsePrimingMaterials.ts; numbers: taskMetadata.ts (RPR_*).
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
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import { ResponseField } from "./ResponseField"
import {
    buildResponsePrimingPlan,
    buildRprTrialRecord,
    computeResponsePrimingSummary,
    directionOfField,
    formatRprNumber,
    isRprEndRecord,
    isRprTechnical,
    rprCountLongIntervals,
    rprFramePlan,
    rprFramePlanCode,
    rprIdMasked,
    rprIdVisible,
    rprIrregularDisplay,
    rprLargeCorrectPct,
    rprNumberParts,
    rprPlanTrial,
    rprPracticeCorrect,
    rprRefreshTooSlow,
    rprSegmentLength,
    RPR_INPUT_CODES,
    type ResponsePrimingSummary,
    type RprAbortPhase,
    type RprAnswer,
    type RprDirection,
    type RprFrameLog,
    type RprFramePlan,
    type RprInput,
    type RprInterruption,
    type RprMeasurement,
    type RprPlannedTrial,
    type RprRecord,
    type RprSegment,
    type RprSequenceStep,
    type RprTrial
} from "./responsePrimingLogic"
import { chevronAngles, fixationStrokes, pointsAttribute, primeAngles, RESPONSE_PRIMING_MATERIAL_SPEC, rprMasks, rprStrokeOnStage, targetAngles, type RprArrowDirection } from "./responsePrimingMaterials"
import type { TaskRunContext } from "./runContext"
import { isAreaFullyVisible, waitForAreaVisible } from "./stageReveal"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import {
    RESPONSE_PRIMING_TASK_VERSION,
    RPR_FALLBACK_FRAME_MS,
    RPR_GEOMETRY,
    RPR_MATERIAL_VERSION,
    RPR_STAGE,
    RPR_STRUCTURE,
    RPR_TIMING,
    type ResponsePrimingSettings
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

const G = RPR_GEOMETRY
const STAGE_W = G.STAGE_WIDTH_PX
const STAGE_H = G.STAGE_HEIGHT_PX
// the two answer fields: F / left, J / right (key names and physical keys)
// keys.ts tokens, matched with keyMode "physicalAlso" (the letter or the physical key)
const FIELD_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["j"]]
const KEY_HINTS = FIELD_KEYS.map(([token]) => keyLabel(token))
const FIELD_DIRECTIONS: readonly RprDirection[] = ["l", "r"]
// layers start hidden; the frame callbacks show and hide them (React never changes this again)
const HIDDEN: React.CSSProperties = { visibility: "hidden" }
// keys that would scroll the page: never while a trial runs
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// the touch rule of the guarded area: no pinch zoom and no double-tap zoom
// from two thumbs resting there; the rest of the page keeps its zoom
const TOUCH_NONE = "touch-none"
// the answers of the main part and the identification part over both (the progress)
const PROGRESS_TOTAL = RPR_STRUCTURE.MAIN_TRIALS + RPR_STRUCTURE.ID_TRIALS

type Phase = "START" | "PREPARE" | "SLOW" | "IRREGULAR" | "TRIAL" | "PRACTICE_END" | "BLOCK_PAUSE" | "ID_INTRO" | "PAUSED" | "HOLD" | "THANKS" | "COMPLETE"
// the React side of a trial: the empty interval, the trial itself (the
// frames run imperatively), the feedback line
type Step = "blank" | "trial" | "feedback"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "SLOW", "IRREGULAR", "PRACTICE_END", "BLOCK_PAUSE", "ID_INTRO", "PAUSED"])
// screens that check the room before their button
const FIT_PHASES: ReadonlySet<Phase> = ARMED_PHASES

// the value of data-rpr-phase (set by an effect; the cross's frame sets "trial")
function hookPhase(phase: Phase, step: Step | null): string {
    switch (phase) {
        case "START": return "start"
        case "PREPARE": return "measure"
        case "SLOW": return "slow"
        case "IRREGULAR": return "irregular"
        case "TRIAL": return step === "feedback" ? "feedback" : step === "trial" ? "trial" : "iti"
        case "PRACTICE_END": return "practiceEnd"
        case "BLOCK_PAUSE": return "pause"
        case "ID_INTRO": return "idIntro"
        case "PAUSED": return "paused"
        // the end dialog waits between two trials
        case "HOLD": return "paused"
        default: return "done"
    }
}

// the view as the run compares it between trials: window width, pixel ratio, pinch zoom and orientation
function currentView(): StageSnapshot {
    return captureStage(window, { orientation: currentOrientation() })
}

// the pixel ratio or the pinch zoom differs from the part's start
function zoomMoved(start: { devicePixelRatio: number; scale: number } | null): boolean {
    if (!start) return false
    const now = currentView()
    return compareStage({ ...now, devicePixelRatio: start.devicePixelRatio, scale: start.scale }, now) !== null
}

function resolutionQuery(locked: StageSnapshot | null): MediaQueryList | null {
    return locked && typeof window.matchMedia === "function" ? window.matchMedia(`(resolution: ${locked.devicePixelRatio}dppx)`) : null
}

function showLayer(layer: Element | null, visible: boolean) {
    if (layer instanceof SVGElement || layer instanceof HTMLElement) layer.style.visibility = visible ? "visible" : "hidden"
}

function inputMethodOf(method: string): RprInput {
    return method === "touch" || method === "pen" || method === "mouse" || method === "assistive" ? method : "key"
}

// --- the stage pieces --------------------------------------------------------------

const LINE_STYLE = { fill: "none", strokeLinejoin: "miter", strokeLinecap: "butt" } as const

// one double chevron as two polylines
const Chevron = ({ angles, stroke, ink = G.INK }: { angles: ReturnType<typeof chevronAngles>; stroke: number; ink?: string }) => (
    <>
        {angles.map((points, index) => (
            <polyline key={index} points={pointsAttribute(points)} stroke={ink} strokeWidth={stroke} {...LINE_STYLE} />
        ))}
    </>
)

const StageSvg = ({ children, layer }: { children: React.ReactNode; layer: string }) => (
    <svg className="absolute left-0 top-0 block" width={STAGE_W} height={STAGE_H} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} aria-hidden="true" focusable="false" data-rpr-svg={layer}>
        {children}
    </svg>
)

// the cross in the middle (two 12-px strokes, 2 px wide)
export const RprFixation = () => (
    <>
        {fixationStrokes().map((line, index) => (
            <line key={index} {...line} stroke={G.INK} strokeWidth={G.FIXATION_STROKE_PX} strokeLinecap="butt" />
        ))}
    </>
)

// the small arrow, 24 x 24 around the middle
export const RprPrime = ({ direction }: { direction: RprArrowDirection }) => <Chevron angles={primeAngles(direction)} stroke={G.PRIME_STROKE_PX} />

// the large arrow, 48 x 48 above or below the middle
export const RprTarget = ({ direction, position }: { direction: RprArrowDirection; position: "a" | "b" }) => <Chevron angles={targetAngles(direction, position)} stroke={G.TARGET_STROKE_PX} />

// one of the 24 line masks
export const RprMaskLines = ({ index }: { index: number }) => {
    const mask = rprMasks()[index]
    if (!mask) return null
    return (
        <>
            {mask.strokes.map((stroke, strokeIndex) => (
                <line key={strokeIndex} {...rprStrokeOnStage(stroke)} stroke={G.INK} strokeWidth={G.MASK_STROKE_PX} strokeLinecap="butt" />
            ))}
        </>
    )
}

// the small chevron of a field (W = h = 8, 2.5 px), pointing its way
const FieldIcon = ({ direction }: { direction: RprArrowDirection }) => (
    <svg width={22} height={20} viewBox="0 0 22 20" aria-hidden="true" focusable="false" className="block shrink-0">
        <Chevron angles={chevronAngles(11, 10, G.FIELD_ICON_HALF_PX, direction)} stroke={G.FIELD_ICON_STROKE_PX} ink="#1a1a1a" />
    </svg>
)

// the word of a field (lower case, as the specification writes it)
const DirectionWord = ({ direction }: { direction: RprDirection }) => (direction === "l" ? <span>left</span> : <span>right</span>)

// a field's content: the icon beside the word
const FieldLabel = ({ direction }: { direction: RprDirection }) => (
    <span className="flex items-center justify-center gap-2 leading-tight" style={{ fontSize: G.FIELD_LABEL_PX }}>
        <FieldIcon direction={direction} />
        <DirectionWord direction={direction} />
    </span>
)

// a screen button: the shared focus target of every screen between the parts
function ScreenButton({ buttonRef, disabled, onKeyDown, onClick, hook, children }: { buttonRef: React.RefObject<HTMLButtonElement | null>; disabled: boolean; onKeyDown: (event: React.KeyboardEvent) => void; onClick: () => void; hook: string; children: React.ReactNode }) {
    return <Button ref={buttonRef} size="lg" className="min-h-[44px]" disabled={disabled} onKeyDown={onKeyDown} onClick={onClick} {...{ [hook]: "" }}>{children}</Button>
}

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Arrows and Patterns</h3>
        {/* the specification's introduction (German: verbatim) */}
        <p className="font-medium">In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.</p>
        <p>Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.</p>
        <p>You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow</p>
    </div>
)

// The static example on the instructions page: three small pictures side by
// side in real size on the light field (the small arrow pointing right, the
// pattern no. 0 of the material, the large arrow pointing left), each with
// its caption, then the two answer fields with their key hints; no timing,
// no motion
const PREVIEW_TILE_PX = 64
const PREVIEW_FIELD_SCALE = 0.75
const PreviewComp = () => {
    const keyboardLikely = useKeyboardLikely()
    const half = PREVIEW_TILE_PX / 2
    // the stage's drawings, moved so that their centre sits in the tile's
    const tile = (content: React.ReactNode, centreY: number, key: string) => (
        <svg width={PREVIEW_TILE_PX} height={PREVIEW_TILE_PX} viewBox={`${G.CENTRE_X - half} ${centreY - half} ${PREVIEW_TILE_PX} ${PREVIEW_TILE_PX}`} className="block rounded-md [forced-color-adjust:none]" style={{ background: G.BACKGROUND }} aria-hidden="true" focusable="false" data-rpr-preview-tile={key}>
            {content}
        </svg>
    )
    const fieldsWidth = STAGE_W * PREVIEW_FIELD_SCALE
    const fieldsHeight = G.FIELD_HEIGHT_PX * PREVIEW_FIELD_SCALE
    return (
        <div className="flex w-full flex-col items-center gap-3" data-rpr-preview="">
            <div className="flex flex-wrap items-start justify-center gap-4">
                <div className="flex w-[96px] flex-col items-center gap-1.5 text-center">
                    {tile(<RprPrime direction="r" />, G.CENTRE_Y, "prime")}
                    <p className="text-xs leading-snug text-foreground/85"><span>small arrow</span></p>
                </div>
                <div className="flex w-[96px] flex-col items-center gap-1.5 text-center">
                    {tile(<RprMaskLines index={0} />, G.CENTRE_Y, "mask")}
                    <p className="text-xs leading-snug text-foreground/85"><span>pattern</span></p>
                </div>
                <div className="flex w-[96px] flex-col items-center gap-1.5 text-center">
                    {tile(<RprTarget direction="l" position="a" />, G.TARGET_Y.a, "target")}
                    <p className="text-xs leading-snug text-foreground/85"><span>large arrow (above or below)</span></p>
                </div>
            </div>
            <div style={{ width: fieldsWidth, height: fieldsHeight }} aria-hidden="true">
                <div className="relative origin-top-left [forced-color-adjust:none]" style={{ width: STAGE_W, height: G.FIELD_HEIGHT_PX, transform: `scale(${PREVIEW_FIELD_SCALE})` }}>
                    {FIELD_DIRECTIONS.map((direction, index) => (
                        <span
                            key={direction}
                            className="absolute top-0 flex flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-[#404040] bg-white font-semibold text-[#1a1a1a]"
                            style={{ left: G.FIELD_LEFT_PX[index], width: G.FIELD_WIDTH_PX, height: G.FIELD_HEIGHT_PX }}
                        >
                            <FieldLabel direction={direction} />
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
    segment: RprSegment
    // 1 or 2 in the practice (the repeat round), 0 elsewhere
    round: number
    // 0-based within the segment
    index: number
    planned: RprPlannedTrial
}

// the state of the trial on screen (a ref: the frame callbacks and the answer handlers read it)
interface TrialState {
    presentation: number
    // the cross's first frame came: from here to the end the trial is guarded
    started: boolean
    ended: boolean
    primeOnset: number | null
    targetOnset: number | null
    questionOnset: number | null
    // presses during the cross (identification: before the question; ignored, counted)
    early: number
}

function freshTrial(presentation: number): TrialState {
    return { presentation, started: false, ended: false, primeOnset: null, targetOnset: null, questionOnset: null, early: 0 }
}

// why the run paused, and whether that voided the trial on screen
interface Pause {
    voided: boolean
}

type FeedbackKind = "correct" | "wrong" | "early" | "slow" | "noAnswer"

type TrialEnd =
    | { kind: "answer"; direction: RprDirection; method: RprInput; timeMs: number | null }
    | { kind: "timeout" }
    | { kind: "technical"; cause: RprInterruption }

// a trial a window blur voided: its cause waits RPR_TIMING.BLUR_CLASSIFY_MS
interface PendingBlur {
    hidden: boolean
    timer: number
}

// the feedback line (the same words in the stage and in the live region)
const FeedbackText = ({ kind }: { kind: FeedbackKind }) => {
    if (kind === "correct") return <span>Correct</span>
    if (kind === "wrong") return <span>Wrong direction</span>
    if (kind === "early") return <span>Too early</span>
    if (kind === "slow") return <span>Too slow</span>
    return <span>No answer recorded</span>
}

const RunnerComp = ({ runContext, onComplete }: { config: ResponsePrimingSettings; assignment?: Record<string, string>; runContext?: TaskRunContext; onComplete: (records: RprRecord[]) => void }) => {
    const locale = useLocale()
    const keyboardLikely = useKeyboardLikely()
    // the whole plan of the run from one seed drawn at its start
    const [plan] = useState(() => buildResponsePrimingPlan(drawSeed()))
    const [uiLanguage] = useState(() => resolveMaterial(RESPONSE_PRIMING_MATERIAL_SPEC, locale).materialLanguage as "de" | "en")
    const markerKey = repeatMarkerKey("response_priming", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const keyGuard = useKeyPressGuard()
    const { trialEnded: endTrialEnded, cancel: endCancel, request: endRequest, confirm: endConfirm, stateRef: endStateRef, state: endState } = useEndTask()
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))

    const [phase, setPhase] = useState<Phase>("START")
    const [step, setStep] = useState<Step | null>(null)
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    const [feedback, setFeedback] = useState<FeedbackKind | null>(null)
    const [pause, setPause] = useState<Pause>({ voided: false })
    const [segment, setSegment] = useState<RprSegment>("practice")
    const [round, setRound] = useState(1)
    const [practiceScore, setPracticeScore] = useState(0)
    const [zoomOff, setZoomOff] = useState(false)
    // the key hints show where a keyboard is likely; from the practice on they
    // are frozen per segment (the fields keep their look during a part)
    const [frozenKeys, setFrozenKeys] = useState<boolean | null>(null)
    const keysShown = frozenKeys ?? keyboardLikely
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")

    const recordsRef = useRef<RprRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<RprSequenceStep | Step | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const trialRef = useRef<TrialState>(freshTrial(0))
    const segmentRef = useRef<RprSegment>("practice")
    const roundRef = useRef(1)
    const practiceRoundsRef = useRef(0)
    const sequenceRef = useRef<FrameSequenceHandle<RprSequenceStep> | null>(null)
    // the runner's own frame loop that ends an answer window
    const deadlineRef = useRef(0)
    // what the preparation does: measure the frames or not, then the action
    const prepareRef = useRef<{ measure: boolean; sectionStart: boolean; then: () => void }>({ measure: true, sectionStart: true, then: () => undefined })
    // what Resume on the pause screen does after the new measurement
    const pausedThenRef = useRef<() => void>(() => undefined)
    // whether the pause interrupted a part's opening measurement: Resume then
    // still checks the technically invalid trials of the part before
    const pausedSectionStartRef = useRef(false)
    // what "Keep going" in the end dialog continues with, and whether that is a screen
    const holdThenRef = useRef<() => void>(() => undefined)
    const holdToScreenRef = useRef(false)
    // the view at the end of the last preparation (window width, zoom, pinch zoom, orientation)
    const layoutLockRef = useRef<StageSnapshot | null>(null)
    // the pixel ratio and the pinch zoom at the start of the part
    const sectionZoomRef = useRef<{ devicePixelRatio: number; scale: number } | null>(null)
    // the median frame of the last measurement and the frame plan in use
    const frameMsRef = useRef<number | null>(null)
    const framePlanRef = useRef<RprFramePlan>(rprFramePlan(null))
    const measurementsRef = useRef<RprMeasurement[]>([])
    const markerSetRef = useRef(false)
    const armedAtRef = useRef(0)
    const startedAtRef = useRef(0)
    const finishedRef = useRef(false)
    const blurPendingRef = useRef<PendingBlur | null>(null)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const fixationRef = useRef<HTMLDivElement>(null)
    const primeRef = useRef<HTMLDivElement>(null)
    const maskRef = useRef<HTMLDivElement>(null)
    const targetRef = useRef<HTMLDivElement>(null)
    const questionRef = useRef<HTMLSpanElement>(null)
    const leftFieldRef = useRef<HTMLDivElement>(null)
    const rightFieldRef = useRef<HTMLDivElement>(null)
    const probeBoxRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)
    const answerRef = useRef<(index: number, method: string, stamp: number) => void>(() => undefined)
    const earlyPressRef = useRef<() => void>(() => undefined)
    const layoutChangedRef = useRef<() => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    useEffect(() => {
        startedAtRef.current = performance.now()
        armedAtRef.current = performance.now() + RPR_TIMING.ARM_MS
        const stage = stageRef.current
        if (stage) {
            for (const key of ["rprStep", "rprOnsetPrime", "rprOnsetMask", "rprOnsetTarget", "rprStatus", "rprFrameMs", "rprFramePlan"]) stage.dataset[key] = ""
        }
    }, [])
    useEffect(() => () => wakeLock.release(), [wakeLock])
    // a pending blur classification and the deadline loop never outlive the runner
    useEffect(() => () => {
        const pending = blurPendingRef.current
        if (pending) window.clearTimeout(pending.timer)
        blurPendingRef.current = null
        cancelAnimationFrame(deadlineRef.current)
    }, [])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))
    const onFieldAnswer = useCallback((index: number, method: string, timeStamp: number) => answerRef.current(index, method, timeStamp), [])
    const onFieldEarly = useCallback(() => earlyPressRef.current(), [])
    const fields = useResponseFields({ keys: FIELD_KEYS, keyMode: "physicalAlso", keyGuard, onAnswer: onFieldAnswer, onEarly: onFieldEarly })

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + RPR_TIMING.ARM_MS
        setPhase(next)
    }, [])
    const isArmed = useCallback(() => performance.now() >= armedAtRef.current, [])

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    // data-rpr-phase follows the React phase; the cross's frame sets "trial" itself
    useEffect(() => {
        const stage = stageRef.current
        if (stage) stage.dataset.rprPhase = hookPhase(phase, step)
    }, [phase, step])

    const hideLayers = useCallback(() => {
        for (const layer of [fixationRef.current, primeRef.current, maskRef.current, targetRef.current, questionRef.current]) showLayer(layer, false)
    }, [])

    // the room before a button: the stage and its status line, else the hint;
    // on the pause screen also whether the zoom is back to the part's start
    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const paused = phase === "PAUSED"
        const check = () => {
            setZoomOff(paused && zoomMoved(sectionZoomRef.current))
            const box = probeBoxRef.current
            if (!box) return
            setFit(fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, RPR_STAGE) ? "ok" : "tooSmall")
        }
        check()
        const viewport = window.visualViewport ?? null
        const resolution = paused ? resolutionQuery(layoutLockRef.current) : null
        window.addEventListener("resize", check)
        viewport?.addEventListener("resize", check)
        resolution?.addEventListener("change", check)
        return () => {
            window.removeEventListener("resize", check)
            viewport?.removeEventListener("resize", check)
            resolution?.removeEventListener("change", check)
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

    const stopDeadline = useCallback(() => {
        cancelAnimationFrame(deadlineRef.current)
        deadlineRef.current = 0
    }, [])

    const finish = useCallback((outcome: { skipped?: boolean; displayTooSlow?: boolean; endedEarly?: boolean; abortPhase?: RprAbortPhase | null }) => {
        if (finishedRef.current) return
        finishedRef.current = true
        sequenceRef.current?.stop()
        sequenceRef.current = null
        stopDeadline()
        const pending = blurPendingRef.current
        if (pending) window.clearTimeout(pending.timer)
        blurPendingRef.current = null
        disarmGuard()
        fields.close()
        wakeLock.release()
        const end: RprRecord = {
            kind: "end",
            skipped: outcome.skipped === true,
            displayTooSlow: outcome.displayTooSlow === true,
            endedEarly: outcome.endedEarly === true,
            abortPhase: outcome.abortPhase ?? null,
            repeat,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            materialVersion: RPR_MATERIAL_VERSION,
            uiLanguage,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            durationSec: Math.round((performance.now() - startedAtRef.current) / 1000),
            practiceRounds: practiceRoundsRef.current,
            measurements: measurementsRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [disarmGuard, fields, go, plan, repeat, stopDeadline, uiLanguage, wakeLock])

    // a pause without a voided trial: a hidden page, a changed view or an area
    // that could not be shown whole; Resume measures again, then `then`
    const pauseBetween = useCallback((then: () => void) => {
        sequenceRef.current?.stop()
        sequenceRef.current = null
        stopDeadline()
        disarmGuard()
        fields.close()
        hideLayers()
        setFeedback(null)
        goStep(null)
        const preparing = phaseRef.current === "PREPARE" ? prepareRef.current : null
        pausedSectionStartRef.current = preparing !== null && preparing.measure && preparing.sectionStart
        pausedThenRef.current = then
        setPause({ voided: false })
        go("PAUSED")
        // a question to end the task that waited for this trial opens now
        endTrialEnded()
    }, [disarmGuard, endTrialEnded, fields, go, goStep, hideLayers, stopDeadline])

    const startTrial = useCallback((trialSegment: RprSegment, index: number) => {
        const trialRound = trialSegment === "practice" ? roundRef.current : 0
        const planned = rprPlanTrial(plan, trialSegment, index, trialRound)
        if (planned === null) return
        presentationRef.current += 1
        const presented: Presented = { segment: trialSegment, round: trialRound, index, planned }
        presentedRef.current = presented
        trialRef.current = freshTrial(presentationRef.current)
        sequenceRef.current?.stop()
        sequenceRef.current = null
        stopDeadline()
        fields.close()
        hideLayers()
        const stage = stageRef.current
        if (stage) {
            stage.dataset.rprSegment = trialSegment
            stage.dataset.rprTrial = String(index + 1)
            stage.dataset.rprCondition = planned.condition
            stage.dataset.rprCompat = planned.compat
            stage.dataset.rprPosition = planned.position
            stage.dataset.rprMask = planned.mask === null ? "" : String(planned.mask)
            stage.dataset.rprStep = ""
            // the hook effect does not run again when phase and step stay the same
            stage.dataset.rprPhase = "iti"
            stage.dataset.rprOnsetPrime = ""
            stage.dataset.rprOnsetMask = ""
            stage.dataset.rprOnsetTarget = ""
        }
        setCurrent(presented)
        setFeedback(null)
        goStep("blank")
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [fields, go, goStep, hideLayers, plan, stopDeadline])

    // where the next step would begin: never on a hidden page (the pause
    // screen first), and not while "End task" waits (its question opens now;
    // "Keep going" takes this step; a screen needs no new reveal)
    const proceed = useCallback((action: () => void, toScreen = false) => {
        if (document.hidden && !toScreen) {
            pauseBetween(action)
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

    // after a trial: the next one, the practice end, the break, the
    // identification screen or the end
    const advance = useCallback((presented: Presented) => {
        const next = presented.index + 1
        if (next < rprSegmentLength(presented.segment)) {
            proceed(() => startTrial(presented.segment, next))
            return
        }
        if (presented.segment === "practice") {
            const trials = recordsRef.current.filter((record): record is RprTrial => !isRprEndRecord(record))
            setPracticeScore(rprPracticeCorrect(trials, presented.round))
            // the frame's practice label goes off now
            reportPracticeEnded()
            proceed(() => {
                goStep(null)
                go("PRACTICE_END")
            }, true)
            return
        }
        if (presented.segment === "block1") {
            proceed(() => {
                goStep(null)
                go("BLOCK_PAUSE")
            }, true)
            return
        }
        if (presented.segment === "block2") {
            proceed(() => {
                goStep(null)
                go("ID_INTRO")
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
    const stopTrial = useCallback((): RprFrameLog => {
        trialRef.current.ended = true
        const sequence = sequenceRef.current
        sequence?.stop()
        sequenceRef.current = null
        stopDeadline()
        disarmGuard()
        fields.close()
        hideLayers()
        return sequence?.log() ?? { onsets: {}, intervals: {} }
    }, [disarmGuard, fields, hideLayers, stopDeadline])

    // a stopped trial becomes its record; then the feedback, the pause page or the next trial
    const completeTrial = useCallback((presented: Presented, trial: TrialState, log: RprFrameLog, end: TrialEnd) => {
        const answer: RprAnswer | null = end.kind === "answer" ? { direction: end.direction, method: end.method, timeMs: end.timeMs } : null
        const record = buildRprTrialRecord({
            segment: presented.segment,
            round: presented.round,
            index: presented.index,
            planned: presented.planned,
            answer,
            interruption: end.kind === "technical" ? end.cause : null,
            log,
            frameMs: frameMsRef.current,
            plan: framePlanRef.current,
            earlyPresses: trial.early
        })
        recordsRef.current = [...recordsRef.current, record]
        const stage = stageRef.current
        if (stage) {
            stage.dataset.rprStatus = record.status
            stage.dataset.rprInput = record.method ? RPR_INPUT_CODES[record.method] : "-"
            stage.dataset.rprLastRt = record.rtMs === null ? "" : String(record.rtMs)
            stage.dataset.rprLastEarly = String(record.earlyPresses)
            stage.dataset.rprLastPrimeMs = record.primeMs === null ? "" : String(record.primeMs)
            stage.dataset.rprLastMaskMs = record.maskMs === null ? "" : String(record.maskMs)
            stage.dataset.rprLastSoa = record.soaMs === null ? "" : String(record.soaMs)
            stage.dataset.rprEndedAt = performance.now().toFixed(1)
        }
        const practice = presented.segment === "practice"
        if (!practice) {
            const done = recordsRef.current.filter((entry) => !isRprEndRecord(entry) && !entry.isPractice).length
            reportTaskProgress(done, PROGRESS_TOTAL)
        }
        if (end.kind === "technical") {
            // the practice trial comes again; elsewhere the next planned trial follows
            pausedThenRef.current = practice ? () => startTrial("practice", presented.index) : () => advance(presented)
            pausedSectionStartRef.current = false
            setFeedback(null)
            goStep(null)
            setPause({ voided: true })
            go("PAUSED")
            endTrialEnded()
            return
        }
        const status = record.status
        // an irregular presentation: no feedback, no pause, no replacement
        if (status === "u") {
            advance(presented)
            return
        }
        let kind: FeedbackKind | null = null
        if (presented.segment === "id") kind = status === "s" ? "noAnswer" : null
        else if (status === "f") kind = "wrong"
        else if (status === "a") kind = "early"
        else if (status === "s") kind = "slow"
        else if (practice && status === "v") kind = "correct"
        if (kind === null) {
            advance(presented)
            return
        }
        setFeedback(kind)
        goStep("feedback")
    }, [advance, endTrialEnded, go, goStep, startTrial])

    // one trial ends: an answer, the time limit, or an interruption from the cross's onset on
    const finishTrial = useCallback((end: TrialEnd) => {
        const presented = presentedRef.current
        const trial = trialRef.current
        if (!presented || trial.ended || trial.presentation !== presentationRef.current) return
        const log = stopTrial()
        completeTrial(presented, trial, log, end)
    }, [completeTrial, stopTrial])

    // A window blur from the cross's onset to the end: the trial ends at once,
    // its cause is decided 100 ms later (h when the page was hidden
    // meanwhile, else w); then the pause page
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
        }, RPR_TIMING.BLUR_CLASSIFY_MS)
    }, [completeTrial, stopTrial])

    // the runner's own deadline: a frame loop from the onset that ends the
    // window at the first frame at least `limit` after it (never earlier)
    const startDeadline = useCallback((onset: number, limit: number, presentationId: number) => {
        cancelAnimationFrame(deadlineRef.current)
        const tick = (timestamp: number) => {
            const trial = trialRef.current
            if (trial.ended || trial.presentation !== presentationId) return
            if (timestamp - onset >= limit) {
                deadlineRef.current = 0
                finishTrial({ kind: "timeout" })
                return
            }
            deadlineRef.current = requestAnimationFrame(tick)
        }
        deadlineRef.current = requestAnimationFrame(tick)
    }, [finishTrial])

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
            pauseBetween(() => startTrial(presented.segment, presented.index))
            return
        }
        const presentationId = trialRef.current.presentation
        const live = () => trialRef.current.presentation === presentationId && !trialRef.current.ended
        const identification = presented.segment === "id"
        const { condition } = presented.planned
        const framePlan = framePlanRef.current
        const setStep = (id: RprSequenceStep) => {
            stepRef.current = id
            stage.dataset.rprStep = id
        }
        const showTarget = (timestamp: number) => {
            showLayer(targetRef.current, true)
            trialRef.current.targetOnset = timestamp
            stage.dataset.rprOnsetTarget = timestamp.toFixed(1)
            // the main part: the answer window ends 1500 ms after the target's frame
            if (!identification) startDeadline(timestamp, RPR_TIMING.RESPONSE_LIMIT_MS, presentationId)
        }
        const steps: FrameSequenceStep<RprSequenceStep>[] = [
            {
                id: "fixation",
                durationMs: RPR_TIMING.FIXATION_MS,
                enter: () => {
                    if (!live()) return
                    trialRef.current.started = true
                    stage.dataset.rprPhase = "trial"
                    setStep("fixation")
                    showLayer(fixationRef.current, true)
                    // from here to the end the page and the stage must not change
                    armGuard({ element: stage, orientation: true })
                    // the first cross of block 1: later starts in this session run are repeats
                    if (presented.segment === "block1" && !markerSetRef.current) {
                        markerSetRef.current = true
                        setRepeatMarker(markerKey)
                    }
                }
            },
            {
                id: "prime",
                frames: framePlan.prime,
                enter: (timestamp) => {
                    if (!live()) return
                    setStep("prime")
                    showLayer(fixationRef.current, false)
                    showLayer(primeRef.current, true)
                    trialRef.current.primeOnset = timestamp
                    stage.dataset.rprOnsetPrime = timestamp.toFixed(1)
                    // the main part answers from the prime's frame on (too early decided by the runner)
                    if (!identification) fields.open(timestamp)
                }
            }
        ]
        if (condition === "k") {
            steps.push({
                id: "maskTarget",
                frames: framePlan.mask,
                enter: (timestamp) => {
                    if (!live()) return
                    setStep("maskTarget")
                    showLayer(primeRef.current, false)
                    showLayer(maskRef.current, true)
                    stage.dataset.rprOnsetMask = timestamp.toFixed(1)
                    showTarget(timestamp)
                }
            })
        } else {
            const second: RprSequenceStep = condition === "v" ? "blank" : "mask"
            steps.push({
                id: second,
                frames: framePlan.mask,
                enter: (timestamp) => {
                    if (!live()) return
                    setStep(second)
                    showLayer(primeRef.current, false)
                    if (condition === "l") showLayer(maskRef.current, true)
                    stage.dataset.rprOnsetMask = timestamp.toFixed(1)
                }
            })
            steps.push({
                id: "target",
                frames: framePlan.mask,
                enter: (timestamp) => {
                    if (!live()) return
                    setStep("target")
                    showLayer(maskRef.current, false)
                    showTarget(timestamp)
                }
            })
        }
        if (identification) {
            steps.push({
                id: "blankAfter",
                durationMs: RPR_TIMING.ID_BLANK_MS,
                enter: () => {
                    if (!live()) return
                    setStep("blankAfter")
                    showLayer(maskRef.current, false)
                    showLayer(targetRef.current, false)
                }
            })
            steps.push({
                id: "question",
                enter: (timestamp) => {
                    if (!live()) return
                    setStep("question")
                    showLayer(questionRef.current, true)
                    trialRef.current.questionOnset = timestamp
                    fields.open(timestamp)
                    startDeadline(timestamp, RPR_TIMING.ID_LIMIT_MS, presentationId)
                }
            })
        } else {
            steps.push({
                id: "after",
                enter: () => {
                    if (!live()) return
                    setStep("after")
                    showLayer(maskRef.current, false)
                    showLayer(targetRef.current, false)
                }
            })
        }
        sequenceRef.current = startSequence(steps, frameMsRef.current ?? RPR_FALLBACK_FRAME_MS)
    }, [armGuard, fields, markerKey, pauseBetween, startDeadline, startSequence, startTrial])

    // the empty interval before every trial: a 300 ms timer before the
    // frames; the stage and the fields must be wholly in view first (else
    // the reveal, which lengthens the interval; an area that cannot be shown
    // whole pauses without a voided trial)
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "blank") return
        let cancelled = false
        const timer = window.setTimeout(() => {
            if (phaseRef.current !== "TRIAL" || stepRef.current !== "blank") return
            const stage = stageRef.current
            const also = [leftFieldRef.current, rightFieldRef.current]
            if (stage && !isAreaFullyVisible(stage, { also })) {
                void waitForAreaVisible(stage, { also }).then((visible) => {
                    if (cancelled || phaseRef.current !== "TRIAL" || stepRef.current !== "blank") return
                    const presented = presentedRef.current
                    if (!visible) {
                        if (presented) pauseBetween(() => startTrial(presented.segment, presented.index))
                        return
                    }
                    runSequence()
                })
                return
            }
            runSequence()
        }, RPR_TIMING.ITI_MS)
        return () => {
            cancelled = true
            window.clearTimeout(timer)
        }
    }, [pauseBetween, phase, presentation, runSequence, startTrial, step])

    // the feedback, then the next trial
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "feedback" || feedback === null) return
        const presented = presentedRef.current
        if (!presented) return
        const duration = feedback === "noAnswer"
            ? RPR_TIMING.ID_TIMEOUT_NOTE_MS
            : presented.segment === "practice"
                ? (feedback === "correct" ? RPR_TIMING.FEEDBACK_PRACTICE_CORRECT_MS : RPR_TIMING.FEEDBACK_PRACTICE_ERROR_MS)
                : RPR_TIMING.FEEDBACK_MAIN_MS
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
        const timer = window.setTimeout(() => finish({}), RPR_TIMING.THANKS_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase])

    // the stage guard's report (from the cross's onset to the end of the trial)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        const trial = trialRef.current
        if (phaseRef.current !== "TRIAL" || !trial.started || trial.ended) return
        finishTrial({ kind: "technical", cause: reason === "hidden" ? "h" : "z" })
    }, [finishTrial])

    // The answers (useResponseFields: the first fresh press from the prime's
    // frame, in the identification part from the question's) and the presses
    // before: during the cross (identification: until the question) they are
    // counted only; presses in the empty interval, during the feedback and on
    // the screens are neither answers nor counted
    const answer = useCallback((index: number, method: string, stamp: number) => {
        const trial = trialRef.current
        const presented = presentedRef.current
        if (phaseRef.current !== "TRIAL" || !presented || !trial.started || trial.ended) return
        const direction = directionOfField(index)
        if (presented.segment === "id") {
            if (trial.questionOnset === null) return
            finishTrial({ kind: "answer", direction, method: inputMethodOf(method), timeMs: stamp - trial.questionOnset })
            return
        }
        // before the target's frame: too early, without a time
        const timeMs = trial.targetOnset === null || stamp < trial.targetOnset ? null : stamp - trial.targetOnset
        finishTrial({ kind: "answer", direction, method: inputMethodOf(method), timeMs })
    }, [finishTrial])
    useEffect(() => {
        interruptRef.current = interrupt
        answerRef.current = answer
        earlyPressRef.current = () => {
            const trial = trialRef.current
            if (phaseRef.current !== "TRIAL" || !trial.started || trial.ended) return
            const now = stepRef.current
            if (presentedRef.current?.segment === "id") {
                if (now !== "question") trial.early += 1
                return
            }
            if (now === "fixation") trial.early += 1
        }
    }, [answer, interrupt])

    // A hidden page: from the cross's onset to the end the stage guard voids
    // the trial (h); a blur just before it is still being classified and
    // becomes h; during the preparation, the empty interval or the feedback
    // the run only pauses (nothing voided); on the screens it changes nothing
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
                pauseBetween(prepareRef.current.then)
                return
            }
            if (now !== "TRIAL") return
            const trial = trialRef.current
            const presented = presentedRef.current
            if (!presented || (trial.started && !trial.ended)) return
            pauseBetween(trial.ended ? () => advance(presented) : () => startTrial(presented.segment, presented.index))
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [advance, cancelMeasure, pauseBetween, startTrial, wakeLock])

    // a window blur: during a trial it voids the trial (h or w); elsewhere it
    // has no consequence and is not stored
    useEffect(() => {
        const onBlur = (event: FocusEvent) => {
            if (event.target !== window) return
            const trial = trialRef.current
            if (phaseRef.current === "TRIAL" && trial.started && !trial.ended) voidByBlur()
        }
        window.addEventListener("blur", onBlur)
        return () => window.removeEventListener("blur", onBlur)
    }, [voidByBlur])

    // Another window width, orientation, zoom or pinch zoom between trials
    // (the empty interval, the feedback, the measurement) pauses without
    // voiding anything; from the cross's onset to the end the stage guard
    // decides. In the empty interval the same trial follows, after the
    // feedback the next one; a measurement starts again
    const pauseForLayout = useCallback(() => {
        const now = phaseRef.current
        if (now === "PREPARE") {
            cancelMeasure()
            pauseBetween(prepareRef.current.then)
            return
        }
        if (now !== "TRIAL") return
        const trial = trialRef.current
        const presented = presentedRef.current
        if (!presented || (trial.started && !trial.ended)) return
        pauseBetween(trial.ended ? () => advance(presented) : () => startTrial(presented.segment, presented.index))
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

    // The preparation before the practice, each block and the identification
    // part, after every pause and after "Keep going": the stage with both
    // answer fields wholly into view (else the pause page), the view locked
    // (the width and orientation now, the pixel ratio and pinch zoom of the
    // part's start), then, where asked, the frame measurement (60 intervals;
    // once more without a plausible median) with the display check and the
    // irregular-display rule, then the action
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
                pauseBetween(pending.then)
                return
            }
            const now = currentView()
            const zoom = sectionZoomRef.current
            layoutLockRef.current = zoom ? { ...now, devicePixelRatio: zoom.devicePixelRatio, scale: zoom.scale } : now
            if (pending.measure) {
                let result = await measure()
                // a page hidden meanwhile gives no plausible median: once more
                if (!cancelled && result.frameMs === null) result = await measure()
                if (cancelled || phaseRef.current !== "PREPARE") return
                const frameMs = result.frameMs
                const refused = rprRefreshTooSlow(frameMs)
                const framePlan = rprFramePlan(frameMs)
                const longIntervals = rprCountLongIntervals(result.intervals, frameMs)
                // the part before a part's start: the practice round before
                // (or before block 1), block 1 before block 2, block 2 before
                // the identification part; after a pause only the intervals count
                // (unless the pause interrupted this opening measurement)
                let previousTrials = 0
                let previousTechnical = 0
                if (pending.sectionStart) {
                    const currentSegment = segmentRef.current
                    const before = recordsRef.current.filter((record): record is RprTrial => !isRprEndRecord(record) && (
                        currentSegment === "practice" ? record.segment === "practice" && record.round === roundRef.current - 1
                            : currentSegment === "block1" ? record.segment === "practice" && record.round === Math.max(1, practiceRoundsRef.current)
                                : currentSegment === "block2" ? record.segment === "block1"
                                    : record.segment === "block2"))
                    previousTrials = before.length
                    previousTechnical = before.filter((record) => isRprTechnical(record.status)).length
                }
                const irregular = !refused && rprIrregularDisplay(longIntervals, previousTrials, previousTechnical)
                measurementsRef.current = [...measurementsRef.current, {
                    segment: segmentRef.current,
                    frameMs: frameMs === null ? null : Number(frameMs.toFixed(3)),
                    plan: rprFramePlanCode(framePlan),
                    longIntervals,
                    refused,
                    irregular
                }]
                const root = rootRef.current
                if (root) root.dataset.rprLongIntervals = String(longIntervals)
                if (stage) {
                    stage.dataset.rprFrameMs = frameMs === null ? "x" : frameMs.toFixed(3)
                    stage.dataset.rprFramePlan = rprFramePlanCode(framePlan)
                }
                if (refused) {
                    go("SLOW")
                    return
                }
                frameMsRef.current = frameMs
                framePlanRef.current = framePlan
                prepareRef.current = { ...pending, measure: false }
                if (irregular) {
                    go("IRREGULAR")
                    return
                }
            }
            // a question to end the task opened meanwhile: it is answered first
            proceed(pending.then)
        }
        void run()
        return () => {
            cancelled = true
            cancelMeasure()
        }
    }, [cancelMeasure, go, measure, pauseBetween, phase, proceed])

    // every keydown goes through the answer fields (the single caller of the
    // key-press guard); F and J answer only while a window is open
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

    const beginSegment = (next: RprSegment, nextRound = 1) => {
        if (!isArmed() || fit !== "ok" || endStateRef.current.open) return
        segmentRef.current = next
        roundRef.current = nextRound
        setSegment(next)
        setRound(nextRound)
        setFrozenKeys(keyboardLikely)
        // the part's start holds the pixel ratio and the pinch zoom
        const view = currentView()
        sectionZoomRef.current = { devicePixelRatio: view.devicePixelRatio, scale: view.scale }
        if (next === "practice") {
            practiceRoundsRef.current = Math.max(practiceRoundsRef.current, nextRound)
        } else {
            const done = recordsRef.current.filter((entry) => !isRprEndRecord(entry) && !entry.isPractice).length
            reportTaskProgress(done, PROGRESS_TOTAL)
        }
        prepareRef.current = { measure: true, sectionStart: true, then: () => startTrial(next, 0) }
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
    // "Try again" on the refusal screen: the same preparation, measured again
    const onRetry = () => {
        if (!isArmed() || fit !== "ok" || endStateRef.current.open) return
        prepareRef.current = { ...prepareRef.current, measure: true }
        go("PREPARE")
    }
    // "Skip today": before the practice or a block a skip of the task, before
    // the identification part the end of that part only
    const onSkipToday = () => {
        if (!isArmed() || endStateRef.current.open) return
        const now = segmentRef.current
        if (now === "id") {
            finish({ endedEarly: true, abortPhase: "id" })
            return
        }
        finish({ skipped: true, displayTooSlow: true, abortPhase: now })
    }
    // "Continue" on the irregular-display notice: the measurement stands
    const onIrregularContinue = () => {
        if (!isArmed() || fit !== "ok" || endStateRef.current.open) return
        layoutLockRef.current = { ...currentView(), ...(sectionZoomRef.current ?? {}) }
        proceed(prepareRef.current.then)
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || fit !== "ok" || endStateRef.current.open) return
        if (zoomMoved(sectionZoomRef.current)) {
            // the arrows would appear at another size than in this part so far
            setZoomOff(true)
            return
        }
        wakeLock.renew()
        prepareRef.current = { measure: true, sectionStart: pausedSectionStartRef.current, then: pausedThenRef.current }
        go("PREPARE")
    }
    // the place of the run "End task" belongs to
    const abortPhase = (): RprAbortPhase => {
        const now = phaseRef.current
        if (now === "PRACTICE_END") return "practice"
        if (now === "BLOCK_PAUSE") return "pause"
        if (now === "ID_INTRO") return "id"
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
        prepareRef.current = { measure: false, sectionStart: false, then: holdThenRef.current }
        go("PREPARE")
    }
    const onEndConfirm = () => {
        endConfirm()
        finish({ endedEarly: true, abortPhase: (endStateRef.current.phase as RprAbortPhase | null) ?? abortPhase() })
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const onStage = phase === "PREPARE" || phase === "TRIAL" || phase === "HOLD"
    const practicePart = segment === "practice" && (phase === "PREPARE" || phase === "TRIAL" || phase === "PAUSED" || phase === "HOLD" || phase === "SLOW" || phase === "IRREGULAR")
    const buttonsDisabled = endState.open
    const endHidden = phase === "START" || phase === "THANKS"
    const showFeedback = phase === "TRIAL" && step === "feedback" && feedback !== null
    const inIdentification = phase === "ID_INTRO" || segment === "id"
    const trial = current
    const blockOf = (value: RprSegment) => (value === "block2" ? 2 : 1)

    // the progress line: only between trials (it never changes during one),
    // or "Get ready" during the measurement
    const progress = phase === "PREPARE"
        ? <span>Get ready …</span>
        : (phase === "TRIAL" || phase === "HOLD") && trial
            ? (trial.segment === "practice"
                ? <span><span>Practice · trial </span>{trial.index + 1}<span> of 12</span></span>
                : trial.segment === "id"
                    ? <span><span>Identification · trial </span>{trial.index + 1}<span> of 24</span></span>
                    : <span><span>Block </span>{blockOf(trial.segment)}<span> of 2 · trial </span>{trial.index + 1}<span> of 84</span></span>)
            : null

    const endControl = (
        <EndTaskControl
            label={<span>End task</span>}
            question={inIdentification
                ? <span>End the identification part? Your answers from the main part stay saved.</span>
                : <span>End the task? Your answers so far will then not count towards the class result.</span>}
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

    const screenDisabled = fit !== "ok" || buttonsDisabled

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px stage; a narrower one gets the
        // room notice (RPR_STAGE). The texts keep a padding of their own
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center sm:mx-0 sm:w-full"
            data-rpr-root=""
            data-rpr-seed={plan.seed}
            data-rpr-round={round}
            data-rpr-repeat={repeat ? "yes" : "no"}
            data-rpr-fit={fitEnabled ? fit : undefined}
            data-rpr-ui-language={uiLanguage}
        >
            {practicePart && <PracticeBadge />}

            {/* the status line and the stage (with both answer fields); hidden on the screens between (by class: a display class would override the hidden attribute) */}
            <div hidden={!onStage} className={cn("flex-col items-center", onStage ? "flex" : "hidden")} style={{ gap: G.STATUS_GAP_PX }} data-rpr-area="">
                <div role="status" className="flex items-center justify-center font-medium text-muted-foreground" style={{ width: STAGE_W, height: G.STATUS_HEIGHT_PX, fontSize: G.STATUS_FONT_PX }} data-rpr-progress="">
                    {progress}
                </div>
                <div
                    ref={stageRef}
                    className={cn("relative shrink-0 select-none overflow-hidden [-webkit-touch-callout:none] [forced-color-adjust:none]", TOUCH_NONE)}
                    style={{ width: STAGE_W, height: STAGE_H, background: G.BACKGROUND, borderRadius: G.RADIUS_PX }}
                    data-rpr-stage=""
                    data-rpr-paused={phase === "PAUSED" ? (pause.voided ? "voided" : "between") : ""}
                >
                    {/* the trial's layers, rendered hidden before its cross (the frame callbacks show and hide them) */}
                    <div ref={fixationRef} style={HIDDEN} aria-hidden="true" data-rpr-layer="fixation"><StageSvg layer="fixation"><RprFixation /></StageSvg></div>
                    <div ref={primeRef} style={HIDDEN} aria-hidden="true" data-rpr-layer="prime">
                        {trial && <StageSvg layer="prime"><RprPrime direction={trial.planned.prime} /></StageSvg>}
                    </div>
                    <div ref={maskRef} style={HIDDEN} aria-hidden="true" data-rpr-layer="mask">
                        {trial && trial.planned.mask !== null && <StageSvg layer="mask"><RprMaskLines index={trial.planned.mask} /></StageSvg>}
                    </div>
                    <div ref={targetRef} style={HIDDEN} aria-hidden="true" data-rpr-layer="target" data-rpr-target-position={trial ? trial.planned.position : undefined}>
                        {trial && <StageSvg layer="target"><RprTarget direction={trial.planned.target} position={trial.planned.position} /></StageSvg>}
                    </div>
                    {/* the feedback and question line between the stimuli and the fields (its height reserved) */}
                    <div
                        aria-live="polite"
                        className={cn("absolute inset-x-0 flex items-center justify-center px-2 text-center font-semibold", TOUCH_NONE)}
                        style={{ top: G.LINE_TOP_PX, height: G.LINE_HEIGHT_PX, fontSize: G.LINE_FONT_PX, color: G.LINE_INK }}
                        data-rpr-line=""
                    >
                        {showFeedback && feedback && <span data-rpr-feedback={feedback}><FeedbackText kind={feedback} /></span>}
                        <span ref={questionRef} style={HIDDEN} className="absolute inset-0 flex items-center justify-center" data-rpr-question=""><span>Which way did the small arrow point?</span></span>
                    </div>
                    {/* the two answer fields: fixed in place for the whole run */}
                    {FIELD_DIRECTIONS.map((direction, index) => (
                        <div
                            key={direction}
                            ref={index === 0 ? leftFieldRef : rightFieldRef}
                            className={cn("absolute", TOUCH_NONE)}
                            style={{ left: G.FIELD_LEFT_PX[index], top: G.FIELD_TOP_PX, width: G.FIELD_WIDTH_PX, height: G.FIELD_HEIGHT_PX }}
                            data-rpr-field={direction}
                        >
                            <ResponseField
                                {...fields.fieldProps(index)}
                                aria-label={direction === "l" ? "Left (F)" : "Right (J)"}
                                label={<FieldLabel direction={direction} />}
                                keyHint={KEY_HINTS[index]}
                                showKeyHint={keysShown}
                                className={cn("h-full w-full", TOUCH_NONE)}
                            />
                        </div>
                    ))}
                </div>
            </div>

            {phase === "START" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-rpr-start="">
                    <p className="text-base">Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onStartPractice} data-rpr-start-practice="">Start practice</Button>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-rpr-skip="">Skip task</Button>
                    </div>
                </div>
            )}

            {phase === "SLOW" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-rpr-slow="">
                    <p role="status" className="text-base font-semibold">The brief display could not be shown reliably just now. Close other active windows or try the task on another device.</p>
                    <p className="text-base text-foreground/85">Turn off power-saving mode.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <ScreenButton buttonRef={screenButtonRef} disabled={screenDisabled} onKeyDown={ignoreRepeat} onClick={onRetry} hook="data-rpr-retry">{"Try again"}</ScreenButton>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" disabled={buttonsDisabled} onKeyDown={ignoreRepeat} onClick={onSkipToday} data-rpr-skip-today="">Skip today</Button>
                    </div>
                </div>
            )}

            {phase === "IRREGULAR" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-rpr-irregular="">
                    <p role="status" className="text-base font-semibold">The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.</p>
                    <p className="text-base text-foreground/85">Continue when you are ready.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <ScreenButton buttonRef={screenButtonRef} disabled={screenDisabled} onKeyDown={ignoreRepeat} onClick={onIrregularContinue} hook="data-rpr-continue">{"Continue"}</ScreenButton>}
                </div>
            )}

            {phase === "PRACTICE_END" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-rpr-practice-end={round}>
                    <p className="text-base font-semibold">
                        <span>Practice is over: </span>{practiceScore}<span> of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.</span>
                    </p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && (
                        <div className="flex flex-wrap justify-center gap-3">
                            <ScreenButton buttonRef={screenButtonRef} disabled={screenDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block1")} hook="data-rpr-start-main">{"Start the main part"}</ScreenButton>
                            {round === 1 && <Button size="lg" variant="outline" className="min-h-[44px]" disabled={fit !== "ok" || buttonsDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("practice", 2)} data-rpr-repeat-practice="">Repeat practice</Button>}
                        </div>
                    )}
                </div>
            )}

            {phase === "BLOCK_PAUSE" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-rpr-block-pause="">
                    <p className="text-base font-semibold">Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <ScreenButton buttonRef={screenButtonRef} disabled={screenDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block2")} hook="data-rpr-start-block2">{"Continue"}</ScreenButton>}
                </div>
            )}

            {phase === "ID_INTRO" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-rpr-id-intro="">
                    <p className="text-base font-semibold">Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <ScreenButton buttonRef={screenButtonRef} disabled={screenDisabled} onKeyDown={ignoreRepeat} onClick={() => beginSegment("id")} hook="data-rpr-start-id">{"Start the identification part"}</ScreenButton>}
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-rpr-pause={pause.voided ? "voided" : "between"}>
                    <p role="status" className="text-base font-semibold">
                        <span>The task is paused.</span>
                        {pause.voided && <>{" "}<span>The last trial does not count.</span></>}
                    </p>
                    {zoomOff && <p className="text-base text-foreground/85" data-rpr-zoom-off=""><span>To continue, set the zoom back to how it was when this block began.</span></p>}
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <ScreenButton buttonRef={screenButtonRef} disabled={screenDisabled || zoomOff} onKeyDown={ignoreRepeat} onClick={onResume} hook="data-rpr-resume">{"Resume"}</ScreenButton>}
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="mt-2 max-w-xl px-2 text-center text-lg font-semibold">Done – thank you!</p>
            )}

            {/* below the stage, never between or beside the fields (32 px or more) */}
            {endControl}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeBoxRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-rpr-probe-box="" />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

function isValue(value: number | null | undefined): value is number {
    return typeof value === "number" && Number.isFinite(value)
}

const RowLabel = ({ index }: { index: number }) => (index === 0 ? <span>no pattern</span> : index === 1 ? <span>pattern with the large arrow</span> : <span>pattern before the large arrow</span>)

const SummaryComp = ({ summary, shared }: { summary: ResponsePrimingSummary; shared?: boolean }) => {
    const locale = useLocale()
    const record = summary as unknown as Record<string, unknown>
    const signed = (value: number | null) => (isValue(value) ? formatRprNumber(value, locale, 0, true) : null)
    const whole = (value: number | null) => (isValue(value) ? formatRprNumber(value, locale, 0) : null)
    const endedInId = summary.endedEarly && summary.abortPhase === "id"
    const endedBefore = summary.endedEarly && !endedInId
    const idMasked = rprIdMasked(record)
    const idVisible = rprIdVisible(record)
    const visiblePct = idVisible && idVisible.answered > 0 ? Math.round((idVisible.correct / idVisible.answered) * 100) : null
    const largeCorrect = rprLargeCorrectPct(record)
    const short = isValue(summary.effectMaskedShort) ? rprNumberParts(summary.effectMaskedShort, locale, 0) : null
    const rows: Array<[number | null, number | null, number | null]> = [
        [summary.rtVisC, summary.rtVisI, summary.effectVisible],
        [summary.rtShortC, summary.rtShortI, summary.effectMaskedShort],
        [summary.rtLongC, summary.rtLongI, summary.effectMaskedLong]
    ]
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Response priming with arrows: visible and masked primes</p>
            {summary.skipped ? (
                summary.effectReason === "displayTooSlow"
                    ? <p className="text-sm leading-relaxed text-foreground/85" data-rpr-personal="displayTooSlow"><span>The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.</span></p>
                    // "counted" only where the run is shared with a class (not on /try)
                    : <p className="text-sm leading-relaxed text-foreground/85" data-rpr-personal="skipped"><span>You skipped the task.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : endedBefore ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-rpr-personal="endedEarly"><span>You ended the task early. This round gives no priming effect.</span>{shared && <>{" "}<span>It does not count towards the class result.</span></>}</p>
            ) : (
                <>
                    <SummaryGrid>
                        <SummaryTile label="No pattern" value={signed(summary.effectVisible)} unit="ms" sub="opposite minus same direction" />
                        <SummaryTile label="Pattern with the large arrow" value={signed(summary.effectMaskedShort)} unit="ms" sub="opposite minus same direction" emphasis />
                        <SummaryTile label="Pattern before the large arrow" value={signed(summary.effectMaskedLong)} unit="ms" sub="opposite minus same direction" />
                        <SummaryTile
                            label="Small arrow identified – with pattern"
                            value={whole(summary.idMaskedPct)}
                            unit="%"
                            sub={isValue(summary.idMaskedPct) && idMasked ? <><span>{idMasked.correct}</span><span> of </span><span>{idMasked.answered}</span></> : undefined}
                        />
                        <SummaryTile
                            label="Small arrow identified – without pattern"
                            value={whole(visiblePct)}
                            unit="%"
                            sub={visiblePct !== null && idVisible ? <><span>{idVisible.correct}</span><span> of </span><span>{idVisible.answered}</span></> : undefined}
                        />
                        <SummaryTile label="Large arrow correct" value={whole(largeCorrect)} unit="%" />
                    </SummaryGrid>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[300px] border-collapse text-sm" data-rpr-table="">
                            <caption className="pb-2 text-left font-semibold">Your response times (median, ms)</caption>
                            <thead>
                                <tr className="border-b text-left text-muted-foreground">
                                    <th scope="col" className="py-1 pr-2 font-medium"><span className="sr-only">Condition</span></th>
                                    <th scope="col" className="py-1 pr-2 text-right font-medium">same direction</th>
                                    <th scope="col" className="py-1 pr-2 text-right font-medium">opposite direction</th>
                                    <th scope="col" className="py-1 text-right font-medium">difference</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map(([compatible, incompatible, difference], index) => (
                                    <tr key={index} className="border-b last:border-b-0">
                                        <th scope="row" className="py-1 pr-2 text-left font-normal"><RowLabel index={index} /></th>
                                        <td className="py-1 pr-2 text-right tabular-nums">{whole(compatible) ?? "—"}</td>
                                        <td className="py-1 pr-2 text-right tabular-nums">{whole(incompatible) ?? "—"}</td>
                                        <td className="py-1 text-right tabular-nums">{signed(difference) ?? "—"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {short === null ? (
                        <p className="text-sm leading-relaxed text-foreground/85" data-rpr-personal="tooFew"><span>{"Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each."}</span></p>
                    ) : (
                        <p className="text-sm leading-relaxed text-foreground/85" data-rpr-personal={short.sign > 0 ? "slower" : short.sign < 0 ? "faster" : "same"}>
                            {short.sign > 0
                                ? <><span>{"When the pattern came together with the large arrow, your median answer was "}</span>{short.text}<span>{" ms slower when the small arrow pointed the other way than when it pointed the same way."}</span></>
                                : short.sign < 0
                                    ? <><span>{"When the pattern came together with the large arrow, your median answer was "}</span>{short.text}<span>{" ms faster when the small arrow pointed the other way than when it pointed the same way."}</span></>
                                    : <span>When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.</span>}
                        </p>
                    )}
                    {short !== null && !isValue(summary.effectVisible) && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-rpr-personal-note="noVisible"><span>Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).</span></p>
                    )}
                    {isValue(summary.idMaskedPct) && idMasked && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-rpr-personal-note="identification">
                            <span>{"You identified the small arrow with the pattern correctly in "}</span>{idMasked.correct}<span>{" of "}</span>{idMasked.answered}<span>{" trials ("}</span>{whole(summary.idMaskedPct)}<span>{" %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – "}</span>{idMasked.answered}<span>{" trials are too few for that."}</span>
                        </p>
                    )}
                    {shared && summary.repeat && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-rpr-personal-note="repeat"><span>This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.</span></p>
                    )}
                    {endedInId && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-rpr-personal-note="idEnded"><span>You ended the part about the small arrow; there are no values for it.</span></p>
                    )}
                </>
            )}
        </div>
    )
}

export const responsePrimingTask: TaskNode<ResponsePrimingSettings, RprRecord, ResponsePrimingSummary> = {
    taskName: "response_priming",
    taskVersion: RESPONSE_PRIMING_TASK_VERSION,
    displayName: "Arrows and Patterns",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    // a skipped run gets no result hint; an ended or a complete one keeps it (Lane G, piece A)
    resultHintFor: (summary) => summary.skipped !== true,
    computeSummary: (records) => computeResponsePrimingSummary(records),
    validateConfig: () => ({})
}
