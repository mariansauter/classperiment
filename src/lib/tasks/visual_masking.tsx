"use client"
// Visual masking with a pattern mask, shown to students as "Recognising
// Brief Shapes" (v0.17.5): after a fixation dot (500 ms) a black T appears
// on a fixed 320 x 320 CSS px light field (#EEEEEE) for a nominal 33.3 ms
// (whole frames), its crossbar up, right, down or left; on the same spot a
// mask of 32 black lines follows 0, 50 or 150 ms after the T's end (the
// ISI) for 100 ms, or the spot stays empty (unmasked). 300 ms after the T's
// end, in every condition, four answer fields appear under the field (a 2 x
// 2 grid in the fixed order up, right, down, left with the rotated Ts and
// the digits 1-4) for at most 2 s; the first choice counts. 8 practice
// trials (each direction once unmasked and once with the 150 ms ISI) with
// 700 ms of feedback (the correct T and "A match" or "This T was shown"),
// then 64 trials in two blocks of 32 with a self-ended pause; no feedback
// in the main trials, a timeout shows "No answer recorded" during the
// 400 ms inter-trial interval. "Trial k of 64" stands above the field only
// between trials.
//
// Presentation: before the practice and before each block the runner
// measures 60 frame intervals; below 50 frames per second the part does not
// start (the display-check sentences, Try again or Skip today); many long
// intervals in the measurement, or at least a quarter of the previous
// part's trials technically invalid, show a notice with Continue before
// the next part. Every segment (the T, the ISI, the mask, the time to the
// answer) lasts its own nearest whole number of frames (useFrameTiming.ts);
// the layers (fixation dot, the trial's T, the trial's mask) are rendered
// before the trial and shown and hidden inside the frame callbacks. A trial
// is technically invalid, never repeated, when the page is hidden from the
// fixation to the end of the answer (the run pauses), when the stage, the
// window width, the zoom, the pinch zoom or the orientation changes from
// the T's onset to the answer's onset (the run pauses), or when a frame
// interval of that window exceeds 1.5 median frames or the T, the mask's
// onset, the mask or the answer's onset misses its plan by more than a
// median frame (no pause; the same window in all four conditions). A change
// of the view during the fixation starts the trial again after the pause;
// during the answer it pauses after the trial, the answer stays.
// Answers: only a new press of a digit 1-4 (top row or numeric keypad), or
// a press on an answer field, that begins in the answer phase; earlier
// presses are discarded and counted, a key held into the answer phase must
// be released first, one answer per trial.
// Material, order, records and scoring: visualMaskingLogic.ts; numbers:
// taskMetadata.ts (MSK_*).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { fitStageLayout } from "@/lib/taskRoom"
import { cn } from "@/lib/utils"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { MSK_GEOMETRY, MSK_STAGE, MSK_STRUCTURE, MSK_TIMING, VISUAL_MASKING_TASK_VERSION, type VisualMaskingSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed, seededRandom } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import {
    accuraciesOf,
    buildVisualMaskingPlan,
    buildVisualMaskingTrialRecord,
    computeVisualMaskingSummary,
    countLongIntervals,
    digitOf,
    directionForKey,
    drawMask,
    framePlanFor,
    irregularDisplay,
    isMskEndRecord,
    MSK_CONDITIONS,
    MSK_DIRECTIONS,
    mskParsePipe,
    mskTrialsByCondition,
    refreshTooSlow,
    rotationOf,
    showsEndedEarlyLine,
    strokeEnds,
    trialFramesFor,
    tStrokes,
    type MskCondition,
    type MskDirection,
    type MskEndRecord,
    type MskFramePlan,
    type MskInputMethod,
    type MskItem,
    type MskMask,
    type MskMeasurement,
    type MskRecord,
    type MskSegment,
    type MskSequenceStep,
    type MskStage,
    type MskSummary,
    type MskTechnical,
    type MskTrialEnd,
    type MskTrialFrames
} from "./visualMaskingLogic"

// assumed until a segment's frames are measured
const FALLBACK_FRAME_MS = 1000 / 60
const STAGE_PX = MSK_GEOMETRY.STAGE_PX
const CENTRE = STAGE_PX / 2
const STAGE_STYLE: React.CSSProperties = { width: STAGE_PX, height: STAGE_PX, background: MSK_GEOMETRY.BACKGROUND }
// layers start hidden; the frame callbacks show and hide them (React never changes this again)
const HIDDEN: React.CSSProperties = { visibility: "hidden" }

type Step = MskSequenceStep | "feedback" | "timeoutNote" | "iti"
type Phase = "START" | "MEASURE" | "SLOW" | "IRREGULAR" | "TRIAL" | "MAIN_INTRO" | "BLOCK_PAUSE" | "PAUSED" | "THANKS" | "COMPLETE"
type Layout = "portrait" | "landscape"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "MAIN_INTRO", "BLOCK_PAUSE", "PAUSED", "SLOW", "IRREGULAR"])
// screens that check the room before their button (the layout of the next part)
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "MAIN_INTRO", "BLOCK_PAUSE", "PAUSED", "SLOW", "IRREGULAR"])
// the critical window: from the T's onset to the answer's onset a change of the view voids the trial
const CRITICAL_STEPS: ReadonlySet<Step> = new Set<Step>(["target", "isi", "mask", "blank"])
// keys that would scroll the page: never while a trial is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// the interruptions that void a trial and pause the run
const PAUSING_TECHNICAL: ReadonlySet<MskTechnical> = new Set<MskTechnical>(["hidden", "width", "zoom", "pinch", "orientation", "stage"])

function inputMethodOf(pointerType: string): MskInputMethod {
    if (pointerType === "touch") return "touch"
    if (pointerType === "pen") return "pen"
    return "mouse"
}

// --- the shapes ---------------------------------------------------------------------

// the T around (0, 0): its two strokes, 4 px wide with butt ends, rotated so
// that the crossbar points in the direction
const TStrokes = ({ direction }: { direction: MskDirection }) => (
    <g transform={`rotate(${rotationOf(direction)})`}>
        {tStrokes().map((stroke, index) => (
            <line key={index} x1={stroke.x1} y1={stroke.y1} x2={stroke.x2} y2={stroke.y2} stroke={MSK_GEOMETRY.INK} strokeWidth={MSK_GEOMETRY.T_STROKE_PX} strokeLinecap="butt" />
        ))}
    </g>
)

// the T in the middle of the 320 x 320 field
const StageT = ({ direction }: { direction: MskDirection }) => (
    <svg className="absolute left-0 top-0 block" width={STAGE_PX} height={STAGE_PX} viewBox={`0 0 ${STAGE_PX} ${STAGE_PX}`} aria-hidden="true" focusable="false" data-msk-t={direction}>
        <g transform={`translate(${CENTRE} ${CENTRE})`}>
            <TStrokes direction={direction} />
        </g>
    </svg>
)

// the 32 strokes of a mask on the same spot
const StageMask = ({ mask }: { mask: MskMask }) => (
    <svg className="absolute left-0 top-0 block" width={STAGE_PX} height={STAGE_PX} viewBox={`0 0 ${STAGE_PX} ${STAGE_PX}`} aria-hidden="true" focusable="false" data-msk-strokes={mask.strokes.length}>
        <g transform={`translate(${CENTRE} ${CENTRE})`}>
            {mask.strokes.map((stroke, index) => {
                const { x1, y1, x2, y2 } = strokeEnds(stroke)
                return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MSK_GEOMETRY.INK} strokeWidth={MSK_GEOMETRY.MASK_STROKE_WIDTH_PX} strokeLinecap="butt" />
            })}
        </g>
    </svg>
)

// the rotated T of an answer field at its real size on a light square
const AnswerIcon = ({ direction }: { direction: MskDirection }) => {
    const size = MSK_GEOMETRY.ANSWER_ICON_PX
    return (
        <svg className="shrink-0 rounded-[4px] [forced-color-adjust:none]" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false" data-msk-icon={direction}>
            <rect width={size} height={size} fill={MSK_GEOMETRY.BACKGROUND} />
            <g transform={`translate(${size / 2} ${size / 2})`}>
                <TStrokes direction={direction} />
            </g>
        </svg>
    )
}

const DirectionLabel = ({ direction }: { direction: MskDirection }) => (
    direction === "up" ? <span>up</span> : direction === "right" ? <span>right</span> : direction === "down" ? <span>down</span> : <span>left</span>
)

// one of the four answer fields: the rotated T, the word and the digit
// (stacked: the word and the digit under the T, for the narrow fields of the
// landscape layout)
const AnswerFace = ({ direction, stacked = false }: { direction: MskDirection; stacked?: boolean }) => {
    const words = (
        <>
            <DirectionLabel direction={direction} />
            <kbd className="rounded border border-current/40 px-1.5 py-0.5 font-mono text-xs leading-none opacity-80" data-msk-digit={digitOf(direction)}>{digitOf(direction)}</kbd>
        </>
    )
    return (
        <>
            <AnswerIcon direction={direction} />
            {stacked ? <span className="flex items-center gap-1.5">{words}</span> : words}
        </>
    )
}

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Recognising Brief Shapes</h3>
        <p className="font-medium">Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.</p>
        <p>Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.</p>
        <p>First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">8 practice trials, then 64 trials in 2 blocks</p>
    </div>
)

// a static example on the instructions page: a T and lines that may follow
// (in miniature) and the four answer fields. It fits the example box of a
// 390 px phone side by side (two 128 px tiles); on narrower phones the two
// tiles wrap one above the other, so the page never scrolls sideways.
const PREVIEW_SCALE = 0.4
const PREVIEW_TILE_PX = STAGE_PX * PREVIEW_SCALE
const PREVIEW_MASK: MskMask = drawMask(seededRandom(20261020))
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-3" aria-hidden="true">
        <div className="flex flex-wrap justify-center gap-3">
            {(["t", "mask"] as const).map((kind) => (
                <div key={kind} className="flex flex-col items-center gap-1 text-center" style={{ width: PREVIEW_TILE_PX }}>
                    <div style={{ width: PREVIEW_TILE_PX, height: PREVIEW_TILE_PX }}>
                        <div className="relative origin-top-left [forced-color-adjust:none]" style={{ ...STAGE_STYLE, transform: `scale(${PREVIEW_SCALE})` }}>
                            {kind === "t" ? <StageT direction="up" /> : <StageMask mask={PREVIEW_MASK} />}
                        </div>
                    </div>
                    <span className="text-xs text-muted-foreground">{kind === "t" ? "A T (crossbar up)" : "Lines that may follow"}</span>
                </div>
            ))}
        </div>
        <div className="grid w-full max-w-[280px] grid-cols-2 gap-2 text-xs">
            {MSK_DIRECTIONS.map((direction) => (
                <span key={direction} className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-1 py-1 font-medium">
                    <AnswerFace direction={direction} />
                </span>
            ))}
        </div>
    </div>
)

// --- runner -----------------------------------------------------------------------

interface Presented {
    item: MskItem
    stage: MskStage
    index: number
}

// why the run paused, and whether that voided the trial on screen
interface Pause {
    reason: "hidden" | "geometry"
    voided: boolean
}

// after a practice choice: the correct T and "A match" / "This T was shown"
// ("No answer recorded" first after the 2 s)
interface Feedback {
    kind: "match" | "shown" | "timeout"
    direction: MskDirection
}

// the view as the stage guard records it: window width, pixel ratio, pinch zoom and orientation
function currentView(): StageSnapshot {
    return captureStage(window, { orientation: currentOrientation() })
}

// the pixel ratio (browser zoom, another screen) or the pinch zoom differs
// from the block's start: the T and the mask would have another size on
// the screen, so Continue waits until they are back
function zoomMoved(locked: StageSnapshot): boolean {
    const now = currentView()
    return compareStage(locked, { ...locked, devicePixelRatio: now.devicePixelRatio, scale: now.scale }) !== null
}

function resolutionQuery(locked: StageSnapshot | null): MediaQueryList | null {
    return locked && typeof window.matchMedia === "function" ? window.matchMedia(`(resolution: ${locked.devicePixelRatio}dppx)`) : null
}

function showLayer(layer: HTMLElement | null, visible: boolean) {
    if (layer) layer.style.visibility = visible ? "visible" : "hidden"
}

// the first main trial of a block (0-based)
const BLOCK_START: Record<MskSegment, number> = { practice: 0, block1: 0, block2: MSK_STRUCTURE.TRIALS_PER_BLOCK }

const RunnerComp = ({ onComplete }: { config: VisualMaskingSettings; onComplete: (records: MskRecord[]) => void }) => {
    const locale = useLocale()
    // the whole material and order of the run, from one seed (summary and CSV carry it)
    const [seed] = useState(drawSeed)
    const plan = useMemo(() => buildVisualMaskingPlan(seed), [seed])
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const keyGuard = useKeyPressGuard()

    const [phase, setPhase] = useState<Phase>("START")
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    const [step, setStep] = useState<Step | null>(null)
    const [feedback, setFeedback] = useState<Feedback | null>(null)
    const [pause, setPause] = useState<Pause>({ reason: "hidden", voided: true })
    const [segment, setSegment] = useState<MskSegment>("practice")
    const [layout, setLayout] = useState<Layout>("portrait")
    const [fit, setFit] = useState<{ status: "checking" | "ok" | "tooSmall"; layout: Layout | null }>({ status: "checking", layout: null })
    // the pause screen: the zoom or the pinch zoom is not back at the block's start
    const [zoomOff, setZoomOff] = useState(false)

    const recordsRef = useRef<MskRecord[]>([])
    // the state as the handlers, timers and frame callbacks must see it, at once
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    const responseOnsetRef = useRef<number | null>(null)
    const earlyRef = useRef(0)
    // a change of the view while the answer was due: the run pauses after the trial
    const pendingPauseRef = useRef(false)
    const sequenceRef = useRef<FrameSequenceHandle<MskSequenceStep> | null>(null)
    const segmentRef = useRef<MskSegment>("practice")
    // what Continue resumes: the next trial, the frame measurement, or the
    // same trial from its fixation (nothing of its T was shown)
    const pausedFromRef = useRef<"trial" | "measure" | "restart">("trial")
    // the view the run compares with: the window width and the orientation
    // when a screen's button was pressed, the pixel ratio and the pinch zoom
    // at the start of the block (Continue keeps these two)
    const layoutLockRef = useRef<StageSnapshot | null>(null)
    const layoutChangedRef = useRef<() => void>(() => undefined)
    // the median frame per segment, the planned frames of the running one and of the trial
    const frameMsRef = useRef<Record<MskSegment, number | null>>({ practice: null, block1: null, block2: null })
    const framePlanRef = useRef<MskFramePlan>(framePlanFor(FALLBACK_FRAME_MS))
    const trialFramesRef = useRef<MskTrialFrames | null>(null)
    const measurementsRef = useRef<MskMeasurement[]>([])
    const armedAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const fixationRef = useRef<HTMLDivElement>(null)
    const targetRef = useRef<HTMLDivElement>(null)
    const maskRef = useRef<HTMLDivElement>(null)
    const padRef = useRef<HTMLDivElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    // the field with its status line and the answer fields: scrolled into view as a whole
    const areaRef = useRef<HTMLDivElement>(null)
    const revealRef = useRef(false)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + MSK_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + MSK_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    const revealArea = useCallback(() => {
        const reveal = () => (areaRef.current ?? stageRef.current)?.scrollIntoView({ block: "nearest" })
        reveal()
        window.setTimeout(reveal, 150)
    }, [])

    // the answer fields and the stage's layers, shown and hidden without waiting for React
    const showPad = useCallback((visible: boolean) => showLayer(padRef.current, visible), [])
    const hideLayers = useCallback(() => {
        for (const layer of [fixationRef.current, targetRef.current, maskRef.current]) showLayer(layer, false)
        if (stageRef.current) stageRef.current.dataset.mskStep = ""
    }, [])

    // the room before a button: the upright layout, else the landscape one, else the hint
    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const paused = phase === "PAUSED"
        const check = () => {
            // the pause screen: Continue waits for the block's zoom
            const locked = paused ? layoutLockRef.current : null
            setZoomOff(locked !== null && zoomMoved(locked))
            const box = probeRef.current
            if (!box) return
            const fitted = fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, MSK_STAGE)
            setFit({ status: fitted ? "ok" : "tooSmall", layout: fitted })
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

    const screenButtonReady = fitEnabled && fit.status === "ok" && !(phase === "PAUSED" && zoomOff)
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, screenButtonReady])

    const finish = useCallback((skipped: boolean, slowDisplay = false) => {
        const end: MskEndRecord = {
            kind: "end",
            skipped,
            slowDisplay,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            materialVersion: plan.materialVersion,
            uiLanguage: locale,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            measurements: measurementsRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, locale, plan])

    const startTrial = useCallback((trialStage: MskStage, at: number) => {
        const item = trialStage === "practice" ? plan.practice[at] : plan.main[at]
        if (!item) return
        presentationRef.current += 1
        const presented = { item, stage: trialStage, index: at }
        presentedRef.current = presented
        responseOnsetRef.current = null
        earlyRef.current = 0
        pendingPauseRef.current = false
        trialFramesRef.current = trialFramesFor(item.condition, framePlanRef.current)
        showPad(false)
        hideLayers()
        setCurrent(presented)
        setFeedback(null)
        goStep(null)
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [go, goStep, hideLayers, plan, showPad])

    // the first trial of the measured part
    const startSegment = useCallback(() => {
        const currentSegment = segmentRef.current
        if (currentSegment === "practice") startTrial("practice", 0)
        else startTrial("main", BLOCK_START[currentSegment])
    }, [startTrial])

    // the next trial, screen or the end, after a trial or a pause
    const advance = useCallback(() => {
        const presented = presentedRef.current
        if (!presented) return
        const next = presented.index + 1
        if (presented.stage === "practice") {
            if (next < MSK_STRUCTURE.PRACTICE_TRIALS) {
                startTrial("practice", next)
                return
            }
            // the frame's practice label goes off now
            reportPracticeEnded()
            go("MAIN_INTRO")
            return
        }
        if (next >= MSK_STRUCTURE.MAIN_TRIALS) {
            go("THANKS")
            return
        }
        if (next === MSK_STRUCTURE.TRIALS_PER_BLOCK) {
            go("BLOCK_PAUSE")
            return
        }
        startTrial("main", next)
    }, [go, startTrial])

    // one presentation ends: a choice, the time limit, or an interruption
    const finishTrial = useCallback((end: MskTrialEnd) => {
        const presented = presentedRef.current
        if (!presented || answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current
        const sequence = sequenceRef.current
        sequence?.stop()
        sequenceRef.current = null
        disarmGuard()
        showPad(false)
        hideLayers()
        const { item, stage: trialStage, index: at } = presented
        // the record and its rules: visualMaskingLogic.ts (pure, tested)
        const trial = buildVisualMaskingTrialRecord({
            item,
            stage: trialStage,
            index: at,
            end,
            responseOnsetMs: responseOnsetRef.current,
            frameMs: frameMsRef.current[segmentRef.current] ?? FALLBACK_FRAME_MS,
            frames: trialFramesRef.current,
            log: sequence?.log() ?? { onsets: {}, intervals: {} },
            earlyPresses: earlyRef.current,
            timestampIso: new Date().toISOString()
        })
        recordsRef.current = [...recordsRef.current, trial]
        // the last trial's timing for checks in the browser
        const root = rootRef.current
        if (root) {
            root.dataset.mskLastTechnical = trial.technical ?? "none"
            root.dataset.mskLastResponse = trial.response ?? "none"
            root.dataset.mskLastCorrect = trial.correct === null ? "none" : trial.correct ? "yes" : "no"
            root.dataset.mskLastFrames = [trial.targetFrames, trial.isiFrames, trial.maskFrames, trial.blankFrames, trial.answerFrames].map((value) => (value === null ? "x" : String(value))).join(",")
            root.dataset.mskLastTargetMs = String(trial.targetMs ?? "")
            root.dataset.mskLastIsiMs = String(trial.isiMs ?? "")
            root.dataset.mskLastSoaMs = String(trial.soaMs ?? "")
            root.dataset.mskLastMaskMs = String(trial.maskMs ?? "")
            root.dataset.mskLastAnswerOnsetMs = String(trial.answerOnsetMs ?? "")
            root.dataset.mskLastEarly = String(trial.earlyPresses)
            root.dataset.mskLastInput = trial.inputMethod ?? "none"
        }
        if (trialStage === "main") {
            const done = recordsRef.current.filter((record) => !isMskEndRecord(record) && record.stage === "main").length
            reportTaskProgress(done, MSK_STRUCTURE.MAIN_TRIALS)
        }
        if (end.kind === "technical" && PAUSING_TECHNICAL.has(end.reason)) {
            // the interruption voided this trial
            pausedFromRef.current = "trial"
            setPause({ reason: end.reason === "hidden" ? "hidden" : "geometry", voided: true })
            goStep(null)
            go("PAUSED")
            return
        }
        if (pendingPauseRef.current) {
            // the view changed while the answer was due: the answer stays
            pausedFromRef.current = "trial"
            setPause({ reason: "geometry", voided: false })
            goStep(null)
            go("PAUSED")
            return
        }
        if (trialStage === "practice") {
            // what the student did, whatever the frame check said
            const chosen = end.kind === "answer" && trial.response !== null ? trial.response : null
            setFeedback({ kind: chosen === null ? "timeout" : chosen === item.direction ? "match" : "shown", direction: item.direction })
            goStep("feedback")
            return
        }
        // "No answer recorded" when the student gave no choice in time
        goStep(trial.response === null && end.kind !== "technical" ? "timeoutNote" : "iti")
    }, [disarmGuard, go, goStep, hideLayers, showPad])

    // the answer begins (inside the frame callback of its first frame): from
    // here a change of the view only pauses after the trial
    const beginResponse = useCallback((timestamp: number) => {
        disarmGuard()
        responseOnsetRef.current = timestamp
        showPad(true)
        goStep("response")
    }, [disarmGuard, goStep, showPad])

    // the trial's frames: started once React has rendered its (hidden) layers
    useLayoutEffect(() => {
        if (presentation === 0) return
        const presented = presentedRef.current
        const stageElement = stageRef.current
        const frames = trialFramesRef.current
        if (!presented || !stageElement || !frames) return
        // a view that changed since the lock without an event: this trial
        // starts again after the pause, never at another size
        const locked = layoutLockRef.current
        if (locked && compareStage(locked, currentView()) !== null) {
            layoutChangedRef.current()
            return
        }
        const frameMs = frameMsRef.current[segmentRef.current] ?? FALLBACK_FRAME_MS
        const markStep = (id: MskSequenceStep) => {
            stepRef.current = id
            stageElement.dataset.mskStep = id
        }
        const steps: FrameSequenceStep<MskSequenceStep>[] = [
            { id: "fixation", durationMs: MSK_TIMING.FIXATION_MS, enter: () => showLayer(fixationRef.current, true) },
            {
                id: "target",
                frames: frames.target,
                enter: () => {
                    showLayer(fixationRef.current, false)
                    showLayer(targetRef.current, true)
                    // from here to the answer's onset the stage must not change
                    armGuard({ element: stageElement, orientation: true })
                }
            },
            ...(frames.isi > 0 ? [{ id: "isi" as const, frames: frames.isi, enter: () => showLayer(targetRef.current, false) }] : []),
            ...(frames.mask > 0
                ? [{
                    id: "mask" as const,
                    frames: frames.mask,
                    enter: () => {
                        // ISI 0: on the frame that hides the T
                        showLayer(targetRef.current, false)
                        showLayer(maskRef.current, true)
                    }
                }]
                : []),
            ...(frames.blank > 0
                ? [{
                    id: "blank" as const,
                    frames: frames.blank,
                    enter: () => {
                        showLayer(targetRef.current, false)
                        showLayer(maskRef.current, false)
                    }
                }]
                : []),
            {
                id: "response",
                enter: () => {
                    showLayer(targetRef.current, false)
                    showLayer(maskRef.current, false)
                }
            }
        ]
        if (presented.index === 0 || revealRef.current) {
            revealRef.current = false
            revealArea()
        }
        sequenceRef.current = startSequence(steps, frameMs, (id, timestamp) => {
            markStep(id)
            if (id === "response") beginResponse(timestamp)
        })
        // a page hidden before the first frame: the trial is void (no frame
        // comes while it is hidden, so the sequence would only wait)
        if (document.hidden) {
            window.setTimeout(() => {
                if (document.hidden) finishTrial({ kind: "technical", reason: "hidden" })
            }, 0)
        }
    }, [presentation, armGuard, beginResponse, finishTrial, revealArea, startSequence])

    // the stage guard's report (from the T's onset to the answer's onset)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        if (phaseRef.current !== "TRIAL" || answeredRef.current === presentationRef.current) return
        const now = stepRef.current
        if (now !== null && CRITICAL_STEPS.has(now)) finishTrial({ kind: "technical", reason })
    }, [finishTrial])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // A hidden page: during the frame measurement the run pauses (the
    // measurement runs again); from the fixation to the end of the answer
    // the trial is void and the run pauses; after the answer it only pauses.
    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) return
            const now = phaseRef.current
            if (now === "MEASURE") {
                cancelMeasure()
                pausedFromRef.current = "measure"
                setPause({ reason: "hidden", voided: false })
                go("PAUSED")
                return
            }
            if (now !== "TRIAL") return
            if (answeredRef.current !== presentationRef.current) {
                finishTrial({ kind: "technical", reason: "hidden" })
                return
            }
            pausedFromRef.current = "trial"
            setFeedback(null)
            hideLayers()
            setPause({ reason: "hidden", voided: false })
            goStep(null)
            go("PAUSED")
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [cancelMeasure, finishTrial, go, goStep, hideLayers])

    // Another window width, orientation, zoom or pinch zoom outside the
    // critical window pauses without voiding anything (the frame measurement
    // runs again, a fixation starts again, an answer stays); from the T's
    // onset to the answer's onset the stage guard decides.
    const pauseForLayout = useCallback(() => {
        const now = phaseRef.current
        if (now === "MEASURE") {
            cancelMeasure()
            pausedFromRef.current = "measure"
        } else if (now === "TRIAL") {
            const answered = answeredRef.current === presentationRef.current
            const currentStep = stepRef.current
            if (!answered && currentStep !== null && CRITICAL_STEPS.has(currentStep)) return
            if (!answered && currentStep === "response") {
                pendingPauseRef.current = true
                return
            }
            if (answered) {
                pausedFromRef.current = "trial"
            } else {
                // nothing of the trial's T was shown: it starts again
                sequenceRef.current?.stop()
                sequenceRef.current = null
                disarmGuard()
                pausedFromRef.current = "restart"
            }
        } else {
            return
        }
        setFeedback(null)
        hideLayers()
        showPad(false)
        setPause({ reason: "geometry", voided: false })
        goStep(null)
        go("PAUSED")
    }, [cancelMeasure, disarmGuard, go, goStep, hideLayers, showPad])
    useEffect(() => {
        layoutChangedRef.current = pauseForLayout
    }, [pauseForLayout])
    const watchLayout = phase === "TRIAL" || phase === "MEASURE"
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

    // the frame measurement before the practice and before each block;
    // below 50 frames per second the part does not start, an irregular
    // display gets a notice first
    useEffect(() => {
        if (phase !== "MEASURE") return
        let cancelled = false
        revealArea()
        const run = async () => {
            let result = await measure()
            // a page hidden meanwhile gives no plausible median: once more
            if (!cancelled && result.frameMs === null) result = await measure()
            if (cancelled) return
            const frameMs = result.frameMs
            const refused = refreshTooSlow(frameMs)
            const framePlan = framePlanFor(frameMs ?? FALLBACK_FRAME_MS)
            const longIntervals = countLongIntervals(result.intervals, frameMs)
            // the part before: the practice before block 1, block 1 before block 2
            const currentSegment = segmentRef.current
            const before = recordsRef.current.filter((record) => !isMskEndRecord(record) && (currentSegment === "block1"
                ? record.stage === "practice"
                : currentSegment === "block2" && record.stage === "main" && record.block === 1))
            const technicalBefore = before.filter((record) => !isMskEndRecord(record) && record.technical !== null).length
            const irregular = !refused && irregularDisplay(longIntervals, before.length, technicalBefore)
            measurementsRef.current = [...measurementsRef.current, {
                segment: currentSegment,
                frameMs: frameMs === null ? null : Number(frameMs.toFixed(3)),
                refreshHz: frameMs === null ? null : Number((1000 / frameMs).toFixed(1)),
                plan: framePlan,
                longIntervals,
                refused,
                irregular
            }]
            const root = rootRef.current
            if (root) {
                root.dataset.mskFrameMs = frameMs === null ? "" : frameMs.toFixed(3)
                root.dataset.mskFramePlan = [framePlan.target, framePlan.isi50, framePlan.isi150, framePlan.mask, framePlan.toAnswer].join(",")
                root.dataset.mskLongIntervals = String(longIntervals)
            }
            if (refused || frameMs === null) {
                go("SLOW")
                return
            }
            framePlanRef.current = framePlan
            frameMsRef.current = { ...frameMsRef.current, [currentSegment]: frameMs }
            if (irregular) {
                go("IRREGULAR")
                return
            }
            startSegment()
        }
        void run()
        return () => {
            cancelled = true
            cancelMeasure()
        }
    }, [cancelMeasure, go, measure, phase, revealArea, startSegment])

    // the time limit of the answer, from its frame-stamped onset
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "response") return
        let timer = 0
        const arm = () => {
            const onset = responseOnsetRef.current ?? performance.now()
            const elapsed = performance.now() - onset
            if (elapsed >= MSK_TIMING.RESPONSE_LIMIT_MS) {
                finishTrial(document.hidden ? { kind: "technical", reason: "hidden" } : { kind: "timeout" })
                return
            }
            timer = window.setTimeout(arm, MSK_TIMING.RESPONSE_LIMIT_MS - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [finishTrial, phase, step])

    // the timers after an answer
    useEffect(() => {
        if (phase === "TRIAL" && step === "feedback") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current !== "TRIAL") return
                setFeedback(null)
                goStep("iti")
            }, MSK_TIMING.FEEDBACK_MS)
            return () => window.clearTimeout(timer)
        }
        // after a main-phase timeout "No answer recorded" stands on the
        // field during the inter-trial interval itself, then the next trial
        if (phase === "TRIAL" && (step === "iti" || step === "timeoutNote")) {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "TRIAL") advance()
            }, MSK_TIMING.ITI_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = window.setTimeout(() => finish(false), MSK_TIMING.THANKS_MS)
            return () => window.clearTimeout(timer)
        }
    }, [advance, finish, goStep, phase, step])

    // --- answers -------------------------------------------------------------------

    // one answer per trial, only in the answer phase; a press that began
    // before the phase's frame (even if it arrives later) is discarded
    const respond = useCallback((direction: MskDirection, method: MskInputMethod, timeStamp: number) => {
        if (phaseRef.current !== "TRIAL" || answeredRef.current === presentationRef.current) return
        const onset = responseOnsetRef.current
        if (stepRef.current !== "response" || onset === null || timeStamp < onset) {
            earlyRef.current += 1
            return
        }
        finishTrial({ kind: "answer", response: direction, atMs: timeStamp, method })
    }, [finishTrial])

    // the digits 1-4 (top row and numeric keypad): only a new press (a key
    // held from before must be released first)
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            const fresh = keyGuard.keyDown(event)
            if (phaseRef.current !== "TRIAL") return
            if (SCROLL_KEYS.has(event.key)) event.preventDefault()
            const direction = directionForKey(event)
            if (!direction) return
            event.preventDefault()
            if (!fresh || answeredRef.current === presentationRef.current) return
            respond(direction, "key", event.timeStamp)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [keyGuard, respond])

    // touch, pen and mouse answer on the press itself (no click delay)
    const onAnswerPointerDown = (direction: MskDirection) => (event: React.PointerEvent<HTMLButtonElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return
        event.preventDefault()
        respond(direction, inputMethodOf(event.pointerType), event.timeStamp)
    }
    // a click without a pointer press before it (assistive technology)
    const onAnswerClick = (direction: MskDirection) => (event: React.MouseEvent<HTMLButtonElement>) => {
        if (event.detail !== 0) return
        respond(direction, "key", event.timeStamp)
    }

    // --- the buttons of the screens ---------------------------------------------

    // the layout of the room check, kept until the next screen's button;
    // keepZoom (Continue after a pause): the width and the orientation as
    // they are now, the pixel ratio and the pinch zoom of the block's start
    const lockLayout = (keepZoom: boolean) => {
        if (fit.layout) setLayout(fit.layout)
        const now = currentView()
        const locked = layoutLockRef.current
        layoutLockRef.current = keepZoom && locked ? { ...now, devicePixelRatio: locked.devicePixelRatio, scale: locked.scale } : now
    }
    const beginSegment = (next: MskSegment) => {
        if (!isArmed() || fit.status !== "ok") return
        lockLayout(false)
        segmentRef.current = next
        setSegment(next)
        if (next !== "practice") reportTaskProgress(BLOCK_START[next], MSK_STRUCTURE.MAIN_TRIALS)
        go("MEASURE")
    }
    const onRetryMeasure = () => {
        if (!isArmed() || fit.status !== "ok") return
        lockLayout(false)
        go("MEASURE")
    }
    const onIrregularContinue = () => {
        if (!isArmed() || fit.status !== "ok") return
        lockLayout(false)
        revealRef.current = true
        startSegment()
    }
    const onSkip = (slowDisplay = false) => {
        if (!isArmed()) return
        sequenceRef.current?.stop()
        sequenceRef.current = null
        disarmGuard()
        finish(true, slowDisplay)
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || fit.status !== "ok") return
        const locked = layoutLockRef.current
        if (locked && zoomMoved(locked)) {
            // the T would appear at another size than in this block so far
            setZoomOff(true)
            return
        }
        lockLayout(true)
        // the field comes back after the pause screen: into view again
        revealRef.current = true
        if (pausedFromRef.current === "measure") {
            go("MEASURE")
            return
        }
        const presented = presentedRef.current
        if (pausedFromRef.current === "restart" && presented) {
            // the T was never shown: the same trial from its fixation
            startTrial(presented.stage, presented.index)
            return
        }
        advance()
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const item = current?.item ?? null
    // the trial's mask (the practice has its own four); none for an unmasked trial
    const mask = item && item.condition !== "unmasked"
        ? (current?.stage === "practice" ? plan.practiceMasks[item.maskIndex] : plan.masks[item.maskIndex]) ?? null
        : null
    const onStage = phase === "TRIAL" || phase === "MEASURE"
    const practiceStage = (phase === "TRIAL" && current?.stage === "practice")
        || ((phase === "MEASURE" || phase === "PAUSED" || phase === "SLOW" || phase === "IRREGULAR") && segment === "practice" && current?.stage !== "main")
    const answering = phase === "TRIAL" && step === "response"
    const landscape = layout === "landscape"

    // progress only between trials: during the frame measurement and after
    // a trial's answer phase (feedback, the timeout note, the interval);
    // while a trial runs the line stays empty and keeps its height
    const betweenTrials = phase === "MEASURE" || (phase === "TRIAL" && (step === "feedback" || step === "timeoutNote" || step === "iti"))
    const statusLine = (
        <div role="status" className="flex h-5 items-center text-sm font-medium text-muted-foreground" data-msk-status="">
            {!betweenTrials
                ? null
                : phase === "MEASURE" || !current
                    ? <span>Get ready …</span>
                    : current.stage === "practice"
                        // one inline run: a flex item would drop the spaces at its edges
                        ? <span><span>Practice trial </span>{current.index + 1}<span> of 8</span></span>
                        : <span><span>Trial </span>{current.index + 1}<span> of 64</span></span>}
        </div>
    )

    // after a choice, on the field: the practice feedback with the correct
    // T, or the main phase's timeout note
    const showFeedback = phase === "TRIAL" && step === "feedback" && feedback !== null
    const showTimeout = phase === "TRIAL" && step === "timeoutNote"
    const overlay = (showFeedback || showTimeout) && (
        <div className="pointer-events-none absolute inset-0" data-msk-overlay="">
            {showFeedback && feedback && <StageT direction={feedback.direction} />}
            <div className={cn("absolute inset-x-0 flex justify-center", showFeedback ? "top-[206px]" : "top-[142px]")}>
                <div className="flex max-w-[260px] flex-col items-center gap-0.5 rounded-xl bg-[#1f1f1f] px-4 py-2 text-center text-sm font-semibold leading-snug text-white" data-msk-message="">
                    {showFeedback && feedback && (
                        feedback.kind === "match"
                            ? <span data-msk-feedback="match">A match</span>
                            : (
                                <span className="flex flex-col items-center gap-0.5" data-msk-feedback={feedback.kind}>
                                    {feedback.kind === "timeout" && <span>No answer recorded</span>}
                                    <span>This T was shown</span>
                                </span>
                            )
                    )}
                    {showTimeout && <span data-msk-timeout="">No answer recorded</span>}
                </div>
            </div>
        </div>
    )

    const stage = (
        <div
            ref={stageRef}
            className="relative shrink-0 select-none overflow-hidden [forced-color-adjust:none]"
            style={STAGE_STYLE}
            data-msk-stage-box=""
            data-msk-condition={item?.condition}
            data-msk-direction={item?.direction}
            data-msk-mask={item?.maskIndex}
        >
            <div ref={fixationRef} style={HIDDEN} aria-hidden="true" data-msk-layer="fixation">
                <span
                    className="absolute block rounded-full"
                    style={{ left: CENTRE - MSK_GEOMETRY.FIXATION_RADIUS_PX, top: CENTRE - MSK_GEOMETRY.FIXATION_RADIUS_PX, width: 2 * MSK_GEOMETRY.FIXATION_RADIUS_PX, height: 2 * MSK_GEOMETRY.FIXATION_RADIUS_PX, background: MSK_GEOMETRY.INK }}
                />
            </div>
            <div ref={targetRef} style={HIDDEN} aria-hidden="true" data-msk-layer="target">
                {item && <StageT direction={item.direction} />}
            </div>
            <div ref={maskRef} style={HIDDEN} aria-hidden="true" data-msk-layer="mask">
                {mask && <StageMask mask={mask} />}
            </div>
            {overlay}
        </div>
    )

    // the four answer fields in the fixed order up, right / down, left; they
    // keep their place for the whole block and appear at the answer's onset
    const pad = (
        <div
            ref={padRef}
            role="group"
            aria-label="Answer fields"
            className={cn("grid grid-cols-2 gap-2", landscape ? "w-[180px]" : "w-[320px]")}
            style={{ visibility: answering ? "visible" : "hidden" }}
            data-msk-pad=""
        >
            {MSK_DIRECTIONS.map((direction) => (
                <button
                    key={direction}
                    type="button"
                    tabIndex={-1}
                    className={cn(
                        "flex touch-manipulation select-none items-center justify-center rounded-xl border-2 border-foreground/25 bg-card px-2 text-sm font-semibold text-foreground shadow-sm active:bg-muted",
                        landscape ? "h-[72px] flex-col gap-1" : "h-[56px] flex-row gap-2"
                    )}
                    onPointerDown={onAnswerPointerDown(direction)}
                    onClick={onAnswerClick(direction)}
                    data-msk-answer={direction}
                >
                    <AnswerFace direction={direction} stacked={landscape} />
                </button>
            ))}
        </div>
    )

    const skipButton = (
        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={() => onSkip(false)} data-msk-skip="">Skip task</Button>
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px field; a narrower one gets the
        // room notice (MSK_STAGE). The texts keep a padding of their own
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center gap-4 sm:mx-0 sm:w-full [@media(max-height:480px)]:gap-2"
            data-msk-phase={phase}
            data-msk-step={step ?? undefined}
            data-msk-stage={current?.stage}
            data-msk-index={current ? current.index + 1 : undefined}
            data-msk-segment={segment}
            data-msk-layout={layout}
            data-msk-fit={fitEnabled ? (fit.status === "ok" ? fit.layout ?? undefined : fit.status) : undefined}
            data-msk-seed={plan.seed}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.</p>
                    {/* only the start needs the room; skipping is always possible */}
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("practice")} data-msk-start="">Start 8 practice trials</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {onStage && (
                <div ref={areaRef} className={cn("flex", landscape ? "flex-row items-start gap-4" : "flex-col items-center gap-2")} data-msk-area="">
                    <div className="flex flex-col items-center gap-1.5">
                        {statusLine}
                        {stage}
                    </div>
                    <div className={cn(landscape && "pt-[26px]")}>{pad}</div>
                </div>
            )}
            {/* announced, not shown twice: the feedback and the timeout note */}
            <div role="status" aria-live="polite" className="sr-only" data-msk-live="">
                {showFeedback && feedback && (feedback.kind === "match"
                    ? <span>A match</span>
                    : <span>{feedback.kind === "timeout" && <><span>No answer recorded</span>{" "}</>}<span>This T was shown:</span> <DirectionLabel direction={feedback.direction} /></span>)}
                {showTimeout && <span>No answer recorded</span>}
            </div>

            {phase === "MAIN_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">The practice is over. 64 trials follow, with a short break after 32, now without feedback.</p>
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block1")} data-msk-start="">Start 64 trials</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "BLOCK_PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Short break. Continue when you are ready.</p>
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block2")} data-msk-continue="">Continue</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "SLOW" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2" data-msk-slow="">
                    <p role="status" className="text-lg font-semibold [@media(max-height:480px)]:text-base">The brief display could not be shown reliably just now. Close other active windows or try the task on another device.</p>
                    <p className="text-base font-medium text-foreground/85">Turn off power-saving mode.</p>
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={onRetryMeasure} data-msk-retry="">Try again</Button>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={() => onSkip(true)} data-msk-skip-today="">Skip today</Button>
                    </div>
                </div>
            )}

            {phase === "IRREGULAR" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2" data-msk-irregular="">
                    <p role="status" className="text-lg font-semibold [@media(max-height:480px)]:text-base">The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.</p>
                    <p className="text-base font-medium text-foreground/85">Continue when you are ready.</p>
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={onIrregularContinue} data-msk-continue="">Continue</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-msk-paused={pause.reason} data-msk-voided={pause.voided ? "yes" : "no"}>
                    {/* "not counted" only when the pause voided the trial on screen */}
                    <p role="status" className="text-lg font-semibold">
                        {pause.reason === "geometry"
                            ? (pause.voided
                                ? "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready."
                                : "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.")
                            : (pause.voided
                                ? "The task paused because the page was in the background. This trial is not counted. Continue when you are ready."
                                : "The task paused because the page was in the background. Continue when you are ready.")}
                    </p>
                    {zoomOff && <p className="text-base font-medium text-foreground/85" data-msk-zoom-off="">To continue, set the zoom back to how it was when this block began.</p>}
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok" || zoomOff} onKeyDown={ignoreRepeat} onClick={onResume} data-msk-continue="">Continue</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl px-2 text-center text-lg font-semibold">Done. Thank you.</p>
            )}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-msk-probe="" />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

function percent(value: number | null | undefined): string {
    return typeof value === "number" && Number.isFinite(value) ? formatMetric(value) : NO_VALUE
}

const ConditionName = ({ condition }: { condition: MskCondition }) => (
    condition === "unmasked"
        ? <span>No mask</span>
        : condition === "isi0"
            ? <span>ISI 0&nbsp;ms</span>
            : condition === "isi50"
                ? <span>ISI 50&nbsp;ms</span>
                : <span>ISI 150&nbsp;ms</span>
)

const SummaryComp = ({ summary, shared }: { summary: MskSummary; shared?: boolean }) => {
    const raw = summary as unknown as Record<string, unknown>
    const accuracies = accuraciesOf(raw)
    const valid = mskParsePipe(summary.validByCondition, 4)
    const omissions = mskParsePipe(summary.omissionsByCondition, 4)
    const technical = mskParsePipe(summary.technicalByCondition, 4)
    // the denominators: the main trials this run showed per condition (fewer after an early end)
    const shown = mskTrialsByCondition(raw)
    const hasEffect = typeof summary.maskingEffectPp === "number" && Number.isFinite(summary.maskingEffectPp)
    const reason = summary.effectReason
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Visual masking: backward pattern mask</p>
            {summary.skipped && reason !== "displayTooSlow" ? (
                // "counted" only where the run is shared with a class (not on /try)
                <p className="text-sm leading-relaxed text-foreground/85" data-msk-personal="skipped"><span>You skipped the task.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : (
                <>
                    <p className="text-sm leading-relaxed text-foreground/85" data-msk-personal={hasEffect ? "valid" : reason ?? "missing"}>
                        {hasEffect
                            ? <><span>Correct identifications without a mask:</span>{" "}<strong className="tabular-nums">{percent(summary.accUnmaskedPct)}&nbsp;%</strong><span>, with the mask right after the T (ISI 0):</span>{" "}<strong className="tabular-nums">{percent(summary.accIsi0Pct)}&nbsp;%</strong><span>. Your difference:</span>{" "}<strong className="tabular-nums">{formatMetric(summary.maskingEffectPp as number, "", { signed: true })}</strong>{" "}<span>points. The values describe this run only.</span></>
                            : reason === "displayTooSlow"
                                ? <span>The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.</span>
                                : <span>For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.</span>}
                        {/* the display check's sentence already says the task ended early */}
                        {showsEndedEarlyLine(summary) && <>{" "}<span>The task was ended early.</span></>}
                        {summary.skipped && shared && <>{" "}<span>Your participation is counted.</span></>}
                    </p>
                    {!summary.skipped && summary.mainTrials > 0 && (
                        <>
                            <SummaryGrid>
                                <SummaryTile label="Difference" value={hasEffect ? formatMetric(summary.maskingEffectPp as number, "", { signed: true }) : NO_VALUE} unit="points" emphasis sub="without a mask minus ISI 0" />
                                <SummaryTile label="Valid answers" value={String(summary.validCount)} sub={<><span>of</span> {summary.mainTrials}</>} />
                                <SummaryTile label="No answer in time" value={String(summary.omissionCount)} sub={<><span>of</span> {summary.mainTrials}</>} />
                                <SummaryTile label="Technical failures" value={String(summary.technicalCount)} sub={<><span>of</span> {summary.mainTrials}</>} />
                            </SummaryGrid>
                            {/* compact on a phone: short headers, the caption outside the table */}
                            <p className="text-xs leading-relaxed text-muted-foreground" data-msk-table-caption="">
                                <span>Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).</span>
                            </p>
                            <div className="-mt-2 overflow-x-auto">
                                <table className="w-full border-collapse text-sm" data-msk-conditions="">
                                    <thead>
                                        <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                            <th scope="col" className="py-1.5 pr-2 font-medium">Condition</th>
                                            <th scope="col" className="py-1.5 pr-2 font-medium">Correct</th>
                                            <th scope="col" className="py-1.5 pr-2 font-medium">Valid</th>
                                            <th scope="col" className="py-1.5 pr-2 font-medium">No answer</th>
                                            <th scope="col" className="py-1.5 font-medium">Technical</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {MSK_CONDITIONS.map((condition, index) => (
                                            <tr key={condition} className="border-b border-border/50" data-msk-condition-row={condition}>
                                                <th scope="row" className="whitespace-nowrap py-1 pr-2 text-left font-medium"><ConditionName condition={condition} /></th>
                                                <td className="whitespace-nowrap py-1 pr-2 tabular-nums">{accuracies[index] === null ? NO_VALUE : `${percent(accuracies[index])}\u00a0%`}</td>
                                                <td className="whitespace-nowrap py-1 pr-2 tabular-nums">{`${valid[index] ?? NO_VALUE}/${shown[index] ?? NO_VALUE}`}</td>
                                                <td className="py-1 pr-2 tabular-nums">{omissions[index] ?? NO_VALUE}</td>
                                                <td className="py-1 tabular-nums">{technical[index] ?? NO_VALUE}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <p className="text-xs leading-relaxed text-muted-foreground" data-msk-note="">
                                <span>With four answer options, guessing alone gives about 25&nbsp;% correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.</span>
                            </p>
                        </>
                    )}
                </>
            )}
        </div>
    )
}

export const visualMaskingTask: TaskNode<VisualMaskingSettings, MskRecord, MskSummary> = {
    taskName: "visual_masking",
    taskVersion: VISUAL_MASKING_TASK_VERSION,
    displayName: "Recognising Brief Shapes",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeVisualMaskingSummary(records),
    validateConfig: () => ({})
}
