"use client"
// Gabor patches: contrast and detectability, shown to students as "Spot the
// Stripes" (v0.16.5): after a fixation dot (500 ms) a Gabor patch appears
// for a nominal 100 ms (a whole number of frames), the stripes tilted to the
// left ("\") or to the right ("/"); after 200 ms of grey two equal buttons
// ask which (F / J), for at most 1.8 s. 8 practice trials at 32 % with
// feedback ("Correct" / "Correct would be: ..."), then 60 trials at six
// nominal contrasts in two blocks of 30 with a self-ended pause; no feedback
// in the main trials, a timeout shows "No answer recorded." on the grey
// field during the 300 ms inter-trial interval. "Trial k of 60" stands
// above the field only between trials (empty, with its height, while a
// trial runs).
//
// Presentation: one canvas of 320 x 320 CSS px holds the whole field
// (background, fixation dot, pattern) with a backing store of round(320 x
// devicePixelRatio) device pixels, placed on whole device pixels; the
// pattern of the next trial is drawn into an offscreen canvas during the
// fixation and copied in with the pattern's frame. Before the practice and
// before each block the runner measures 60 frame intervals and sets the
// pattern to the nearest whole number of frames for 100 ms
// (useFrameTiming.ts). A trial is technically invalid, never repeated, when
// the page is hidden or the field, the window width, the zoom, the pinch
// zoom or the orientation changes between the pattern and the end of the
// blank (the run pauses), when the page is hidden while the answer is due
// (the run pauses), or when a pattern frame interval exceeds 1.5 median
// frames or the pattern's duration misses the plan by more than a frame (no
// pause). A change of the view at any other moment (fixation, after the
// answer, the frame measurement, the answer phase) pauses the run without
// voiding anything: a fixation starts again, a recorded answer stays. The
// zoom and the pinch zoom are compared with the start of the block: the
// pause screen keeps Continue off until they are back, so no later trial
// shows the pattern at another size.
// Answers: only a new press of F or J, or a press on a button, that begins
// in the answer phase; earlier presses are discarded and counted, a key held
// into the answer phase must be released first, one answer per trial.
// Sequence, records and scoring: gaborLogic.ts; numbers: taskMetadata.ts
// (GABOR_*).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { fitStageLayout } from "@/lib/taskRoom"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { framesForDuration } from "./frameTiming"
import {
    backingStoreSize,
    buildGaborPlan,
    buildGaborTrialRecord,
    computeGaborSummary,
    countLongIntervals,
    devicePixelShift,
    fillBackground,
    isGaborEndRecord,
    levelAccuracies,
    parsePipe,
    realisedContrastPercent,
    renderBlank,
    renderFixation,
    renderGabor,
    type GaborDirection,
    type GaborEndRecord,
    type GaborInputMethod,
    type GaborItem,
    type GaborRecord,
    type GaborSequenceStep,
    type GaborStage,
    type GaborSummary,
    type GaborTechnical,
    type GaborTrialEnd
} from "./gaborLogic"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { GABOR_CONTRAST_TASK_VERSION, GABOR_GEOMETRY, GABOR_STAGE, GABOR_STRUCTURE, GABOR_TIMING, type GaborContrastSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import { responseIndex, type KeyLike } from "@/lib/keys"

// assumed until a segment's frames are measured
const FALLBACK_FRAME_MS = 1000 / 60
const STAGE_PX = GABOR_GEOMETRY.STAGE_PX

type Step = GaborSequenceStep | "feedback" | "timeoutNote" | "iti"
type Phase = "START" | "MEASURE" | "TRIAL" | "MAIN_INTRO" | "BLOCK_PAUSE" | "PAUSED" | "THANKS" | "COMPLETE"
type Segment = "practice" | "block1" | "block2"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "MAIN_INTRO", "BLOCK_PAUSE", "PAUSED"])
// screens that check the room before their button
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "MAIN_INTRO", "BLOCK_PAUSE", "PAUSED"])
// keys that would scroll the page: never while a trial is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// the interruptions that void a trial and pause the run
const PAUSING_TECHNICAL: ReadonlySet<GaborTechnical> = new Set<GaborTechnical>(["hidden", "width", "zoom", "pinch", "orientation", "stage"])

// F answers "tilted left", J "tilted right" (the physical key first, else
// the letter: keys.ts mode physicalAlso with physicalFirst)
const SIDE_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["j"]]
function sideForKey(event: KeyLike): GaborDirection | null {
    const field = responseIndex(event, SIDE_KEYS, { mode: "physicalAlso", physicalFirst: true })
    return field === 0 ? "left" : field === 1 ? "right" : null
}

function inputMethodOf(pointerType: string): GaborInputMethod {
    if (pointerType === "touch") return "touch"
    if (pointerType === "pen") return "pen"
    return "mouse"
}

// The direction as a line at exactly 45 degrees (a font's slash is steeper):
// "\" from top left to bottom right, "/" from bottom left to top right
export const TiltSymbol = ({ direction, size = 22, className }: { direction: GaborDirection; size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={cn("shrink-0", className)} data-tilt={direction}>
        {direction === "left"
            ? <line x1={4} y1={4} x2={20} y2={20} stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
            : <line x1={4} y1={20} x2={20} y2={4} stroke="currentColor" strokeWidth={3} strokeLinecap="round" />}
    </svg>
)

const DirectionLabel = ({ direction }: { direction: GaborDirection }) => (
    direction === "left" ? <span>Tilted left</span> : <span>Tilted right</span>
)

// one of the two equal answer buttons: symbol, words and the key
const AnswerFace = ({ direction, showKey }: { direction: GaborDirection; showKey: boolean }) => (
    <>
        <TiltSymbol direction={direction} />
        <DirectionLabel direction={direction} />
        {/* the key where a keyboard is likely (v0.16.7: the primary pointer
            or a key press, useKeyboardLikely, so touchscreen laptops show it);
            phones and tablets answer with the buttons */}
        {showKey && <kbd className="ml-1 rounded border border-current/40 px-1.5 py-0.5 font-mono text-xs opacity-80" data-gabor-key="">{direction === "left" ? "F" : "J"}</kbd>}
    </>
)

// the view as the stage guard records it: window width, pixel ratio, pinch
// zoom and orientation
function currentView(): StageSnapshot {
    return captureStage(window, { orientation: currentOrientation() })
}

// the pixel ratio (browser zoom, another screen) or the pinch zoom differs
// from the block's start: they change the size of the pattern on the
// screen, so Continue waits until they are back (the window width and the
// orientation are locked again on Continue)
function zoomMoved(locked: StageSnapshot): boolean {
    const now = currentView()
    return compareStage(locked, { ...locked, devicePixelRatio: now.devicePixelRatio, scale: now.scale }) !== null
}

// the media query that stops matching when the pixel ratio changes
function resolutionQuery(locked: StageSnapshot | null): MediaQueryList | null {
    return locked && typeof window.matchMedia === "function" ? window.matchMedia(`(resolution: ${locked.devicePixelRatio}dppx)`) : null
}

// draws a whole-field image into a canvas of its size
function canvasOf(size: number, data: Uint8ClampedArray): HTMLCanvasElement {
    const canvas = document.createElement("canvas")
    canvas.width = size
    canvas.height = size
    const context = canvas.getContext("2d")
    if (context) {
        const image = context.createImageData(size, size)
        image.data.set(data)
        context.putImageData(image, 0, 0)
    }
    return canvas
}

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Spot the Stripes</h3>
        <p className="font-medium">Decide which way the stripes were tilted.</p>
        <p>Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.</p>
        <p>Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.</p>
        <p>First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">8 practice trials, then 60 trials in 2 blocks</p>
    </div>
)

// a static example: a pattern at 32 % on the grey field (in miniature) and
// the two answer buttons
const PREVIEW_PX = 200
const PreviewComp = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const dpr = (window.devicePixelRatio || 1) * (PREVIEW_PX / STAGE_PX)
        const image = renderGabor({ contrast: GABOR_STRUCTURE.PRACTICE_CONTRAST, direction: "right", phase: 0.6, dpr })
        canvas.width = image.size
        canvas.height = image.size
        const context = canvas.getContext("2d")
        if (!context) return
        const data = context.createImageData(image.size, image.size)
        data.data.set(image.data)
        context.putImageData(data, 0, 0)
    }, [])
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-2" aria-hidden="true">
            <canvas ref={canvasRef} className="block bg-[rgb(128,128,128)] [forced-color-adjust:none]" style={{ width: PREVIEW_PX, height: PREVIEW_PX }} />
            <div className="grid w-[200px] grid-cols-2 gap-2 text-xs">
                {(["left", "right"] as const).map((direction) => (
                    <span key={direction} className="flex items-center justify-center gap-1 rounded-lg border border-border bg-card px-1 py-1.5 font-medium">
                        <TiltSymbol direction={direction} size={16} />
                        <DirectionLabel direction={direction} />
                    </span>
                ))}
            </div>
        </div>
    )
}

// --- runner -----------------------------------------------------------------------

interface Presented {
    item: GaborItem
    stage: GaborStage
    index: number
}

// why the run paused, and whether that voided the trial on screen
interface Pause {
    reason: "hidden" | "geometry"
    voided: boolean
}

// the offscreen images of the field at one pixel density
interface Surfaces {
    dpr: number
    size: number
    blank: HTMLCanvasElement
    fixation: HTMLCanvasElement
    pattern: HTMLCanvasElement
    // the pattern's pixels, drawn into for every trial (background outside the field)
    patternData: ImageData | null
    // the presentation the pattern canvas holds, and its realised contrast
    preparedFor: number
    realised: number | null
}

const RunnerComp = ({ onComplete }: { config: GaborContrastSettings; onComplete: (records: GaborRecord[]) => void }) => {
    const locale = useLocale()
    // the whole sequence of the run, from one seed (summary and CSV carry it)
    const [seed] = useState(drawSeed)
    const plan = useMemo(() => buildGaborPlan(seed), [seed])
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const keyGuard = useKeyPressGuard()
    const keyboardLikely = useKeyboardLikely()

    const [phase, setPhase] = useState<Phase>("START")
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    const [step, setStep] = useState<Step | null>(null)
    const [feedback, setFeedback] = useState<{ correct: boolean | null; direction: GaborDirection } | null>(null)
    const [pause, setPause] = useState<Pause>({ reason: "hidden", voided: true })
    const [segment, setSegment] = useState<Segment>("practice")
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")
    // the pause screen: the zoom or the pinch zoom is not back at the block's start
    const [zoomOff, setZoomOff] = useState(false)

    const recordsRef = useRef<GaborRecord[]>([])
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
    const sequenceRef = useRef<FrameSequenceHandle<GaborSequenceStep> | null>(null)
    const segmentRef = useRef<Segment>("practice")
    // what Continue resumes: the next trial, the frame measurement, or the
    // same trial from its fixation (its pattern was never shown)
    const pausedFromRef = useRef<"trial" | "measure" | "restart">("trial")
    // the view the run compares with: the window width and the orientation
    // when a screen's button was pressed, the pixel ratio and the pinch zoom
    // at the start of the block (Continue keeps these two)
    const layoutLockRef = useRef<StageSnapshot | null>(null)
    const layoutChangedRef = useRef<() => void>(() => undefined)
    // the median frame and the pattern's frames per segment
    const frameMsRef = useRef<Record<Segment, number | null>>({ practice: null, block1: null, block2: null })
    const patternFramesRef = useRef(6)
    const measurementsRef = useRef<GaborEndRecord["measurements"]>([])
    const surfacesRef = useRef<Surfaces | null>(null)
    const armedAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const buttonsRef = useRef<HTMLDivElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    // the field with its status line and buttons: scrolled into view as a whole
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
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + GABOR_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + GABOR_TIMING.ARM_MS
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

    // the answer buttons, shown and hidden without waiting for React
    const showButtons = useCallback((visible: boolean) => {
        if (buttonsRef.current) buttonsRef.current.style.visibility = visible ? "visible" : "hidden"
    }, [])

    // --- the canvas ------------------------------------------------------------

    // the offscreen images for the current pixel density, and the visible
    // canvas sized to its backing store and moved onto whole device pixels
    const setupCanvas = useCallback(() => {
        const dpr = window.devicePixelRatio || 1
        const size = backingStoreSize(dpr)
        let surfaces = surfacesRef.current
        if (!surfaces || surfaces.size !== size || Math.abs(surfaces.dpr - dpr) > 1e-6) {
            const pattern = document.createElement("canvas")
            pattern.width = size
            pattern.height = size
            const patternContext = pattern.getContext("2d")
            const patternData = patternContext ? patternContext.createImageData(size, size) : null
            if (patternData) fillBackground(size, patternData.data)
            surfaces = {
                dpr,
                size,
                blank: canvasOf(size, renderBlank(dpr).data),
                fixation: canvasOf(size, renderFixation(dpr).data),
                pattern,
                patternData,
                preparedFor: 0,
                realised: null
            }
            surfacesRef.current = surfaces
        }
        const canvas = canvasRef.current
        const stage = stageRef.current
        if (canvas && (canvas.width !== size || canvas.height !== size)) {
            canvas.width = size
            canvas.height = size
        }
        const css = `${size / dpr}px`
        for (const element of [canvas, stage]) {
            if (!element) continue
            element.style.width = css
            element.style.height = css
        }
        if (stage) {
            // the canvas edge on a whole device pixel, measured without any
            // shift (a field that came back after a pause carries none, a
            // kept one the last trial's)
            stage.style.transform = ""
            const rect = stage.getBoundingClientRect()
            const x = devicePixelShift(rect.left, dpr)
            const y = devicePixelShift(rect.top, dpr)
            if (x > 0 || y > 0) stage.style.transform = `translate(${-x}px, ${-y}px)`
            stage.dataset.gaborSize = String(size)
            stage.dataset.gaborShift = `${x.toFixed(4)},${y.toFixed(4)}`
        }
        return surfaces
    }, [])

    const draw = useCallback((source: HTMLCanvasElement | null | undefined) => {
        const canvas = canvasRef.current
        const context = canvas?.getContext("2d")
        if (!canvas || !context || !source) return
        context.imageSmoothingEnabled = false
        context.drawImage(source, 0, 0)
    }, [])

    // the pattern of a presentation into the offscreen canvas (during the fixation)
    const preparePattern = useCallback((id: number) => {
        const surfaces = surfacesRef.current
        const presented = presentedRef.current
        if (!surfaces || !presented || surfaces.preparedFor === id || presentationRef.current !== id) return
        const context = surfaces.pattern.getContext("2d")
        if (!context || !surfaces.patternData) return
        const image = renderGabor({ contrast: presented.item.contrast, direction: presented.item.direction, phase: presented.item.phase, dpr: surfaces.dpr }, surfaces.patternData.data)
        context.putImageData(surfaces.patternData, 0, 0)
        surfaces.preparedFor = id
        surfaces.realised = realisedContrastPercent(image)
    }, [])

    // the room before a button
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
            setFit(fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, GABOR_STAGE) ? "ok" : "tooSmall")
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

    const screenButtonReady = fitEnabled && fit === "ok" && !(phase === "PAUSED" && zoomOff)
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, screenButtonReady])

    const finish = useCallback((skipped: boolean) => {
        const surfaces = surfacesRef.current
        const end: GaborEndRecord = {
            kind: "end",
            skipped,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            uiLanguage: locale,
            devicePixelRatio: surfaces ? Number(surfaces.dpr.toFixed(3)) : (typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null),
            canvasPx: surfaces ? surfaces.size : null,
            measurements: measurementsRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, locale, plan])

    const startTrial = useCallback((trialStage: GaborStage, at: number) => {
        const item = trialStage === "practice" ? plan.practice[at] : plan.main[at]
        if (!item) return
        presentationRef.current += 1
        const presented = { item, stage: trialStage, index: at }
        presentedRef.current = presented
        responseOnsetRef.current = null
        earlyRef.current = 0
        pendingPauseRef.current = false
        showButtons(false)
        setCurrent(presented)
        setFeedback(null)
        goStep(null)
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [go, goStep, plan, showButtons])

    // the next trial, screen or the end, after a trial or a pause
    const advance = useCallback(() => {
        const presented = presentedRef.current
        if (!presented) return
        const next = presented.index + 1
        if (presented.stage === "practice") {
            if (next < GABOR_STRUCTURE.PRACTICE_TRIALS) {
                startTrial("practice", next)
                return
            }
            // the frame's practice label goes off now
            reportPracticeEnded()
            go("MAIN_INTRO")
            return
        }
        if (next >= GABOR_STRUCTURE.MAIN_TRIALS) {
            go("THANKS")
            return
        }
        if (next === GABOR_STRUCTURE.TRIALS_PER_BLOCK) {
            go("BLOCK_PAUSE")
            return
        }
        startTrial("main", next)
    }, [go, startTrial])

    // one presentation ends: an answer, the time limit, or an interruption
    const finishTrial = useCallback((end: GaborTrialEnd) => {
        const presented = presentedRef.current
        if (!presented || answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current
        const sequence = sequenceRef.current
        sequence?.stop()
        sequenceRef.current = null
        disarmGuard()
        showButtons(false)
        const { item, stage: trialStage, index: at } = presented
        const surfaces = surfacesRef.current
        // the record and its rules: gaborLogic.ts (pure, tested)
        const trial = buildGaborTrialRecord({
            item,
            stage: trialStage,
            index: at,
            end,
            responseOnsetMs: responseOnsetRef.current,
            frameMs: frameMsRef.current[segmentRef.current] ?? FALLBACK_FRAME_MS,
            frames: patternFramesRef.current,
            log: sequence?.log() ?? { onsets: {}, intervals: {} },
            earlyPresses: earlyRef.current,
            realisedContrast: surfaces && surfaces.preparedFor === presentationRef.current ? surfaces.realised : null,
            timestampIso: new Date().toISOString()
        })
        recordsRef.current = [...recordsRef.current, trial]
        if (trialStage === "main") {
            const done = recordsRef.current.filter((record) => !isGaborEndRecord(record) && record.stage === "main").length
            reportTaskProgress(done, GABOR_STRUCTURE.MAIN_TRIALS)
        }
        draw(surfaces?.blank)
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
            setFeedback({ correct: trial.response === null ? null : trial.correct, direction: item.direction })
            goStep("feedback")
            return
        }
        // "No answer recorded." follows what the student did (no answer in
        // time), whatever the frame check said about the pattern
        goStep(end.kind !== "technical" && trial.response === null ? "timeoutNote" : "iti")
    }, [disarmGuard, draw, go, goStep, showButtons])

    // the trial's frames: started once React has rendered the trial
    useLayoutEffect(() => {
        if (presentation === 0) return
        const presented = presentedRef.current
        const stageElement = stageRef.current
        if (!presented || !stageElement) return
        // a view that changed since the lock without an event: this trial
        // starts again after the pause, never at another size
        const locked = layoutLockRef.current
        if (locked && compareStage(locked, currentView()) !== null) {
            layoutChangedRef.current()
            return
        }
        const surfaces = setupCanvas()
        const id = presentation
        const frameMs = frameMsRef.current[segmentRef.current] ?? FALLBACK_FRAME_MS
        const markStep = (stepId: GaborSequenceStep) => {
            stepRef.current = stepId
            stageElement.dataset.gaborStep = stepId
        }
        draw(surfaces.blank)
        const steps: FrameSequenceStep<GaborSequenceStep>[] = [
            {
                id: "fixation",
                durationMs: GABOR_TIMING.FIXATION_MS,
                enter: () => {
                    draw(surfaces.fixation)
                    // the pattern is drawn offscreen after this frame, never in the critical frames
                    window.setTimeout(() => preparePattern(id), 0)
                }
            },
            {
                id: "pattern",
                frames: patternFramesRef.current,
                enter: () => {
                    // a very slow device that has not drawn it yet draws it now
                    if (surfaces.preparedFor !== id) preparePattern(id)
                    draw(surfaces.pattern)
                    // from here to the end of the trial the field must not change
                    armGuard({ element: stageElement, orientation: true })
                }
            },
            { id: "blank", durationMs: GABOR_TIMING.BLANK_MS, enter: () => draw(surfaces.blank) },
            { id: "response", enter: () => showButtons(true) }
        ]
        if (presented.index === 0 || revealRef.current) {
            revealRef.current = false
            revealArea()
        }
        sequenceRef.current = startSequence(steps, frameMs, (stepId, timestamp) => {
            markStep(stepId)
            if (stepId !== "response") return
            responseOnsetRef.current = timestamp
            goStep("response")
        })
    }, [presentation, armGuard, draw, goStep, preparePattern, revealArea, setupCanvas, showButtons, startSequence])

    // the stage guard's report (from the pattern to the end of the trial)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        if (phaseRef.current !== "TRIAL" || answeredRef.current === presentationRef.current) return
        const now = stepRef.current
        if (now === "pattern" || now === "blank") {
            finishTrial({ kind: "technical", reason })
            return
        }
        if (now === "response") {
            // a hidden page leaves no way to answer; another view pauses after the answer
            if (reason === "hidden") finishTrial({ kind: "technical", reason })
            else pendingPauseRef.current = true
        }
    }, [finishTrial])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // A hidden page: during the frame measurement or the fixation the run
    // pauses (the measurement runs again, the trial starts again from its
    // fixation); from the pattern to the end of the answer phase the trial
    // is void and the run pauses; after an answer it only pauses.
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
            const answered = answeredRef.current === presentationRef.current
            const currentStep = stepRef.current
            if (!answered && (currentStep === "pattern" || currentStep === "blank" || currentStep === "response")) {
                finishTrial({ kind: "technical", reason: "hidden" })
                return
            }
            if (!answered) {
                sequenceRef.current?.stop()
                sequenceRef.current = null
                disarmGuard()
                pausedFromRef.current = "restart"
            } else {
                pausedFromRef.current = "trial"
            }
            setFeedback(null)
            setPause({ reason: "hidden", voided: false })
            goStep(null)
            go("PAUSED")
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [cancelMeasure, disarmGuard, finishTrial, go, goStep])

    // Another window width, orientation, zoom or pinch zoom outside the
    // guarded part of a trial pauses without voiding anything (the frame
    // measurement runs again, a fixation starts again, a recorded answer
    // stays); from the pattern on the stage guard decides.
    const pauseForLayout = useCallback(() => {
        const now = phaseRef.current
        if (now === "MEASURE") {
            cancelMeasure()
            pausedFromRef.current = "measure"
        } else if (now === "TRIAL") {
            const answered = answeredRef.current === presentationRef.current
            const currentStep = stepRef.current
            if (!answered && (currentStep === "pattern" || currentStep === "blank" || currentStep === "response")) return
            if (answered) {
                pausedFromRef.current = "trial"
            } else {
                sequenceRef.current?.stop()
                sequenceRef.current = null
                pausedFromRef.current = "restart"
            }
        } else {
            return
        }
        setFeedback(null)
        setPause({ reason: "geometry", voided: false })
        goStep(null)
        go("PAUSED")
    }, [cancelMeasure, go, goStep])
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

    // the frame measurement before the practice and before each block
    useEffect(() => {
        if (phase !== "MEASURE") return
        let cancelled = false
        revealArea()
        const surfaces = setupCanvas()
        draw(surfaces.fixation)
        const begin = (frameMs: number | null, intervals: number[]) => {
            const currentSegment = segmentRef.current
            const frames = framesForDuration(GABOR_TIMING.PATTERN_MS, frameMs ?? FALLBACK_FRAME_MS)
            frameMsRef.current = { ...frameMsRef.current, [currentSegment]: frameMs }
            patternFramesRef.current = frames
            measurementsRef.current = [
                ...measurementsRef.current.filter((entry) => entry.segment !== currentSegment),
                { segment: currentSegment, frameMs: frameMs === null ? null : Number(frameMs.toFixed(3)), frames, longIntervals: countLongIntervals(intervals, frameMs) }
            ]
            if (currentSegment === "practice") startTrial("practice", 0)
            else if (currentSegment === "block1") startTrial("main", 0)
            else startTrial("main", GABOR_STRUCTURE.TRIALS_PER_BLOCK)
        }
        const run = async () => {
            let last: number[] = []
            for (let attempt = 0; attempt < 5; attempt++) {
                const result = await measure()
                if (cancelled) return
                last = result.intervals
                if (result.frameMs !== null) {
                    begin(result.frameMs, result.intervals)
                    return
                }
            }
            if (!cancelled) begin(null, last)
        }
        void run()
        return () => {
            cancelled = true
            cancelMeasure()
        }
    }, [cancelMeasure, draw, measure, phase, revealArea, setupCanvas, startTrial])

    // the time limit of the answer, from its frame-stamped onset
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "response") return
        let timer = 0
        const arm = () => {
            const onset = responseOnsetRef.current ?? performance.now()
            const elapsed = performance.now() - onset
            if (elapsed >= GABOR_TIMING.RESPONSE_LIMIT_MS) {
                finishTrial(document.hidden ? { kind: "technical", reason: "hidden" } : { kind: "timeout" })
                return
            }
            timer = window.setTimeout(arm, GABOR_TIMING.RESPONSE_LIMIT_MS - elapsed)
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
            }, GABOR_TIMING.FEEDBACK_MS)
            return () => window.clearTimeout(timer)
        }
        // after a main-phase timeout "No answer recorded." stands on the grey
        // field during the inter-trial interval itself, then the next trial
        if (phase === "TRIAL" && (step === "iti" || step === "timeoutNote")) {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "TRIAL") advance()
            }, step === "timeoutNote" ? GABOR_TIMING.TIMEOUT_NOTE_MS : GABOR_TIMING.ITI_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = window.setTimeout(() => finish(false), GABOR_TIMING.THANKS_MS)
            return () => window.clearTimeout(timer)
        }
    }, [advance, finish, goStep, phase, step])

    // --- answers -------------------------------------------------------------------

    // one answer per trial, only in the answer phase; a press that began
    // before the phase's frame (even if it arrives later) is discarded
    const respond = useCallback((side: GaborDirection, method: GaborInputMethod, timeStamp: number) => {
        if (phaseRef.current !== "TRIAL" || answeredRef.current === presentationRef.current) return
        const onset = responseOnsetRef.current
        if (stepRef.current !== "response" || onset === null || timeStamp < onset) {
            earlyRef.current += 1
            return
        }
        finishTrial({ kind: "answer", response: side, atMs: timeStamp, method })
    }, [finishTrial])

    // F and J: only a new press (a key held from before must be released first)
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            const fresh = keyGuard.keyDown(event)
            if (phaseRef.current !== "TRIAL") return
            if (SCROLL_KEYS.has(event.key)) event.preventDefault()
            const side = sideForKey(event)
            if (!side) return
            event.preventDefault()
            if (!fresh || answeredRef.current === presentationRef.current) return
            respond(side, "key", event.timeStamp)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [keyGuard, respond])

    // touch, pen and mouse answer on the press itself (no click delay)
    const onAnswerPointerDown = (side: GaborDirection) => (event: React.PointerEvent<HTMLButtonElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return
        event.preventDefault()
        respond(side, inputMethodOf(event.pointerType), event.timeStamp)
    }
    // a click without a pointer press before it (assistive technology)
    const onAnswerClick = (side: GaborDirection) => (event: React.MouseEvent<HTMLButtonElement>) => {
        if (event.detail !== 0) return
        respond(side, "key", event.timeStamp)
    }

    // --- the buttons of the screens ---------------------------------------------

    // keepZoom (Continue after a pause): the width and the orientation as
    // they are now, the pixel ratio and the pinch zoom of the block's start
    const lockLayout = (keepZoom: boolean) => {
        const now = currentView()
        const locked = layoutLockRef.current
        layoutLockRef.current = keepZoom && locked ? { ...now, devicePixelRatio: locked.devicePixelRatio, scale: locked.scale } : now
    }
    const beginSegment = (next: Segment) => {
        if (!isArmed() || fit !== "ok") return
        lockLayout(false)
        segmentRef.current = next
        setSegment(next)
        if (next !== "practice") reportTaskProgress(next === "block1" ? 0 : GABOR_STRUCTURE.TRIALS_PER_BLOCK, GABOR_STRUCTURE.MAIN_TRIALS)
        go("MEASURE")
    }
    const onSkip = () => {
        if (!isArmed()) return
        sequenceRef.current?.stop()
        sequenceRef.current = null
        disarmGuard()
        finish(true)
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || fit !== "ok") return
        const locked = layoutLockRef.current
        if (locked && zoomMoved(locked)) {
            // the pattern would appear at another size than in this block so far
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
            // the pattern was never shown: the same trial from its fixation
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

    const onStage = phase === "TRIAL" || phase === "MEASURE"
    const practiceStage = (phase === "TRIAL" && current?.stage === "practice") || ((phase === "MEASURE" || phase === "PAUSED") && segment === "practice" && current?.stage !== "main")
    const answering = phase === "TRIAL" && step === "response"

    // progress only between trials: during the frame measurement and after
    // a trial's answer phase (feedback, the timeout note, the interval);
    // while a trial runs (fixation, pattern, blank, answer) the line stays
    // empty and keeps its height, so the field never moves
    const betweenTrials = phase === "MEASURE" || (phase === "TRIAL" && (step === "feedback" || step === "timeoutNote" || step === "iti"))
    const statusLine = (
        <div role="status" className="flex h-5 items-center text-sm font-medium text-muted-foreground" data-gabor-status="">
            {!betweenTrials
                ? null
                : phase === "MEASURE" || !current
                    ? <span>Get ready …</span>
                    : current.stage === "practice"
                        // one inline run: a flex item would drop the spaces at its edges
                        ? <span><span>Practice trial </span>{current.index + 1}<span> of 8</span></span>
                        : <span><span>Trial </span>{current.index + 1}<span> of 60</span></span>}
        </div>
    )

    // after an answer, in the middle of the field: the practice feedback, or the timeout note
    const showFeedback = phase === "TRIAL" && step === "feedback" && feedback !== null
    const showTimeout = phase === "TRIAL" && step === "timeoutNote"
    const feedbackContent = showFeedback && feedback ? (
        feedback.correct === true
            ? <span data-gabor-feedback="correct">Correct</span>
            : (
                <span className="flex flex-col items-center gap-1" data-gabor-feedback={feedback.correct === null ? "timeout" : "wrong"}>
                    {feedback.correct === null && <span>No answer recorded.</span>}
                    <span className="inline-flex items-center gap-1.5">
                        <span>Correct answer:</span>
                        <TiltSymbol direction={feedback.direction} size={20} />
                        <DirectionLabel direction={feedback.direction} />
                    </span>
                </span>
            )
    ) : null
    const overlay = (showFeedback || showTimeout) && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" data-gabor-overlay="">
            <div className="flex max-w-[260px] flex-col items-center gap-1 rounded-xl bg-[#1f1f1f] px-4 py-3 text-center text-sm font-medium leading-snug text-white" data-gabor-message="">
                {feedbackContent}
                {showTimeout && <span data-gabor-timeout="">No answer recorded.</span>}
            </div>
        </div>
    )

    const skipButton = (
        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-gabor-skip="">Skip task</Button>
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px field; a narrower one gets the
        // room notice (GABOR_STAGE). The texts keep a padding of their own
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center gap-4 sm:mx-0 sm:w-full"
            data-gabor-phase={phase}
            data-gabor-stage={current?.stage}
            data-gabor-index={current ? current.index + 1 : undefined}
            data-gabor-fit={fitEnabled ? fit : undefined}
            data-gabor-seed={plan.seed}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center">
                    <p className="text-lg font-semibold">Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.</p>
                    {/* only the start needs the room; skipping is always possible */}
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("practice")} data-gabor-start="">Start 8 practice trials</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {onStage && (
                <div ref={areaRef} className="flex flex-col items-center gap-1.5" data-gabor-area="">
                    {statusLine}
                    {/* the field: one canvas, fixed CSS pixels, never following the theme */}
                    <div
                        ref={stageRef}
                        className="relative h-[320px] w-[320px] shrink-0 bg-[rgb(128,128,128)] [forced-color-adjust:none]"
                        data-gabor-field=""
                        data-gabor-direction={current?.item.direction}
                        data-gabor-level={current ? current.item.level + 1 : undefined}
                    >
                        <canvas ref={canvasRef} width={STAGE_PX} height={STAGE_PX} className="block h-[320px] w-[320px]" aria-hidden="true" data-gabor-canvas="" />
                        {overlay}
                    </div>
                    {/* the answer buttons keep their place for the whole block, so nothing moves */}
                    <div
                        ref={buttonsRef}
                        className="mt-1.5 grid w-[320px] grid-cols-2 gap-3"
                        style={{ visibility: answering ? "visible" : "hidden" }}
                        data-gabor-buttons=""
                    >
                        {(["left", "right"] as const).map((direction) => (
                            <button
                                key={direction}
                                type="button"
                                tabIndex={-1}
                                className="flex min-h-[52px] touch-manipulation select-none items-center justify-center gap-1.5 rounded-xl border-2 border-foreground/25 bg-card px-2 text-sm font-semibold text-foreground shadow-sm active:bg-muted"
                                onPointerDown={onAnswerPointerDown(direction)}
                                onClick={onAnswerClick(direction)}
                                data-gabor-answer={direction}
                            >
                                <AnswerFace direction={direction} showKey={keyboardLikely} />
                            </button>
                        ))}
                    </div>
                </div>
            )}
            {/* announced, not shown twice: the feedback and the timeout note */}
            <div role="status" aria-live="polite" className="sr-only">
                {showFeedback && feedback && (feedback.correct === true
                    ? <span>Correct</span>
                    : <span><span>Correct answer:</span> <DirectionLabel direction={feedback.direction} /></span>)}
                {showTimeout && <span>No answer recorded.</span>}
            </div>

            {phase === "MAIN_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center">
                    <p className="text-lg font-semibold">The practice is over. Next come 60 trials without feedback, with a short break after 30.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block1")} data-gabor-start="">Start 60 trials</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "BLOCK_PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center">
                    <p className="text-lg font-semibold">Short break. Continue when you are ready.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block2")} data-gabor-continue="">Continue</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-gabor-paused={pause.reason} data-gabor-voided={pause.voided ? "yes" : "no"}>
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
                    {zoomOff && <p className="text-base font-medium text-foreground/85" data-gabor-zoom-off="">To continue, set the zoom back to how it was when this block began.</p>}
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || zoomOff} onKeyDown={ignoreRepeat} onClick={onResume} data-gabor-continue="">Continue</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl px-2 text-center text-lg font-semibold">Done. Thank you.</p>
            )}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-gabor-probe="" />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

function percent(value: number | null): string {
    return value === null ? NO_VALUE : formatMetric(value)
}

const SummaryComp = ({ summary, shared }: { summary: GaborSummary; shared?: boolean }) => {
    const raw = summary as unknown as Record<string, unknown>
    const accuracies = levelAccuracies(raw)
    const valid = parsePipe(summary.validByLevel)
    const timeouts = parsePipe(summary.timeoutsByLevel)
    const technical = parsePipe(summary.technicalByLevel)
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Gabor patches: contrast and detectability</p>
            {summary.skipped ? (
                // "counted" only where the run is shared with a class (not on /try)
                <p className="text-sm leading-relaxed text-foreground/85" data-gabor-personal="skipped"><span>You skipped the task.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : (
                <>
                    <p className="text-sm leading-relaxed text-foreground/85" data-gabor-personal={summary.evaluable ? "evaluable" : "missing"}>
                        <span>Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.</span>
                        {!summary.evaluable && <>{" "}<span>For the class curve, at least 8 valid answers are needed at every contrast level.</span></>}
                        {summary.endedEarly && <>{" "}<span>The task was ended early.</span></>}
                    </p>
                    <SummaryGrid>
                        <SummaryTile label="Correct answers, mean of the six levels" value={summary.accuracy === null ? NO_VALUE : formatMetric(summary.accuracy)} unit="%" emphasis sub="chance level: 50 %" />
                        <SummaryTile label="Valid answers" value={String(summary.validTotal)} sub="of 60" />
                        {/* the omission share (omissionPct: per main trial) beside the count */}
                        <SummaryTile
                            label="No answer in time"
                            value={String(summary.timeoutCount)}
                            sub={<><span>of 60</span>{typeof summary.omissionPct === "number" && <span data-gabor-omission="">{` · ${formatMetric(summary.omissionPct)} %`}</span>}</>}
                        />
                        <SummaryTile label="Technical failures" value={String(summary.technicalCount)} sub="of 60" />
                    </SummaryGrid>
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm" data-gabor-levels="">
                            <caption className="pb-1 text-left text-xs text-muted-foreground">Your answers per nominal image contrast</caption>
                            <thead>
                                <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                    <th scope="col" className="py-1.5 pr-3 font-medium">Contrast</th>
                                    <th scope="col" className="py-1.5 pr-3 font-medium">Correct</th>
                                    <th scope="col" className="py-1.5 pr-3 font-medium">Valid answers</th>
                                    <th scope="col" className="py-1.5 pr-3 font-medium">No answer in time</th>
                                    <th scope="col" className="py-1.5 font-medium">Technical failures</th>
                                </tr>
                            </thead>
                            <tbody>
                                {GABOR_STRUCTURE.LEVEL_PERCENTS.map((level, index) => (
                                    <tr key={level} className="border-b border-border/50">
                                        <th scope="row" className="py-1 pr-3 text-left font-medium tabular-nums">{level} %</th>
                                        <td className="py-1 pr-3 tabular-nums">{accuracies[index] === null ? NO_VALUE : `${percent(accuracies[index])} %`}</td>
                                        <td className="py-1 pr-3 tabular-nums">{valid[index] ?? NO_VALUE}</td>
                                        <td className="py-1 pr-3 tabular-nums">{timeouts[index] ?? NO_VALUE}</td>
                                        <td className="py-1 tabular-nums">{technical[index] ?? NO_VALUE}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                        <span>The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.</span>
                    </p>
                </>
            )}
        </div>
    )
}

export const gaborContrastTask: TaskNode<GaborContrastSettings, GaborRecord, GaborSummary> = {
    taskName: "gabor_contrast",
    taskVersion: GABOR_CONTRAST_TASK_VERSION,
    displayName: "Spot the Stripes",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeGaborSummary(records),
    validateConfig: () => ({})
}
