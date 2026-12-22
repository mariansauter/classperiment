"use client"
// Continuous colour report with two or six colours (or, as a session setting
// since v0.33.0, two or four), shown to students as
// "Colours in Memory" (v0.16.2): two or six coloured squares on a grey
// field for 200 ms (counted in the screen's frames), 900 ms of retention
// from the frame that hides them, then one position is marked and its
// colour is chosen on a colour wheel that is rotated at random on every
// trial (click, tap, drag, or the arrow keys) and confirmed with "Confirm
// colour" within 8 s. One untimed try-out with the target colour visible,
// 6 practice trials with 1 s of feedback, then 48 trials in two blocks of
// 24 with a self-ended pause. A first screen offers to skip the task (the
// task needs telling colours apart; nothing is asked or diagnosed).
//
// Presentation: before the practice and before each block the runner
// measures the median of 60 frame intervals and sets the array to the
// nearest whole number of frames (useFrameTiming.ts); the array is shown
// and hidden imperatively inside frame callbacks. A trial is technically
// invalid, never repeated, when the page is hidden (the run pauses), when
// the stimulus area, the window width, the zoom, the pinch zoom or the
// orientation changes between the array and the end of the answer (the
// run pauses), or when an array frame interval exceeds 1.5 median frames
// or its duration misses the plan by more than a frame (no pause). The
// field is a fixed 320 x 320 CSS px; the room check before each block
// chooses the upright layout (confirm row below) or, on short landscape
// windows, the controls beside the field, and keeps it for the block. A
// turned device or another window width outside that guarded part of a
// trial (fixation, feedback, omission note, inter-trial interval, frame
// measurement, try-out) pauses the run without voiding anything, and
// Continue fits the layout again. Sequence, trial records and scoring:
// colorReportLogic.ts; palette:
// colorReportMaterials.ts; wheel: ColorWheel.tsx; numbers: taskMetadata.ts
// (CCR_*).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { fitStageLayout } from "@/lib/taskRoom"
import { cn } from "@/lib/utils"
import { ColorWheelMarker, ColorWheelRing } from "./ColorWheel"
import {
    binsOf,
    buildCcrTrialRecord,
    buildColorReportPlan,
    ccrLargerLoadOf,
    isRingPress,
    paletteAngleFor,
    positionOffset,
    screenAngleOf,
    signedError,
    stepSelection,
    type CcrEndRecord,
    type CcrInputMethod,
    type CcrItem,
    type CcrRecord,
    type CcrSequenceStep,
    type CcrStage,
    type CcrSummary,
    type CcrTrialEnd,
    computeColorReportSummary,
    toLargerLoad,
    isCcrEndRecord
} from "./colorReportLogic"
import { paletteColor } from "./colorReportMaterials"
import { framesForDuration } from "./frameTiming"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { STAGE_TOLERANCE, type StageGeometryInterruption } from "./stageGuard"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { CCR_GEOMETRY, CCR_STAGE, CCR_STRUCTURE, CCR_TIMING, COLOR_REPORT_DEFAULT_CONFIG, COLOR_REPORT_TASK_VERSION, validateColorReportConfig, type ColorReportSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import { pickText } from "../locale"

// --- the field ----------------------------------------------------------------

const SIZE = CCR_GEOMETRY.STAGE_PX
const CENTRE = SIZE / 2
const HALF = CCR_GEOMETRY.SQUARE_PX / 2
const FIXATION_COLOR = "#1f1f1f"
const OUTLINE_COLOR = "#1a1a1a"
// assumed until a block's frames are measured (the try-out needs none)
const FALLBACK_FRAME_MS = 1000 / 60

type Layout = "portrait" | "landscape"
type SequenceStep = CcrSequenceStep
type Step = SequenceStep | "feedback" | "omission" | "iti"
type Phase = "START" | "TRIAL" | "PRACTICE_INTRO" | "MEASURE" | "PAUSED" | "MAIN_INTRO" | "BLOCK_PAUSE" | "THANKS" | "COMPLETE"
type Segment = "practice" | "block1" | "block2"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_INTRO", "MAIN_INTRO", "BLOCK_PAUSE", "PAUSED"])
// screens that check the room before their button (the layout of the next block)
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_INTRO", "MAIN_INTRO", "BLOCK_PAUSE", "PAUSED"])
// keys that would scroll the page: never while a trial is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])

function squareCentre(position: number): { x: number; y: number } {
    const offset = positionOffset(position)
    return { x: CENTRE + offset.x, y: CENTRE + offset.y }
}

function inputMethodOf(pointerType: string): CcrInputMethod {
    if (pointerType === "touch") return "touch"
    if (pointerType === "pen") return "pen"
    return "mouse"
}

// the memory array: filled squares, no outline
const ArraySquares = ({ item }: { item: CcrItem }) => (
    <>
        {item.positions.map((position, index) => {
            const { x, y } = squareCentre(position)
            return <rect key={position} x={x - HALF} y={y - HALF} width={CCR_GEOMETRY.SQUARE_PX} height={CCR_GEOMETRY.SQUARE_PX} fill={paletteColor(item.colors[index])} />
        })}
    </>
)

// The answer phase's places: an empty 1 px outline at every occupied
// position, the target with a 4 px black outline and a white outer seam
// (shape and stroke width, never colour alone); in the try-out the target
// keeps its colour
const AnswerOutlines = ({ item, showTarget }: { item: CcrItem; showTarget: boolean }) => (
    <>
        {item.positions.filter((position) => position !== item.targetPosition).map((position) => {
            const { x, y } = squareCentre(position)
            return <rect key={position} x={x - HALF + 0.5} y={y - HALF + 0.5} width={CCR_GEOMETRY.SQUARE_PX - 1} height={CCR_GEOMETRY.SQUARE_PX - 1} fill="none" stroke={OUTLINE_COLOR} strokeWidth={1} />
        })}
        {(() => {
            const { x, y } = squareCentre(item.targetPosition)
            return (
                <g data-ccr-target-outline={item.targetPosition}>
                    {showTarget && <rect x={x - HALF} y={y - HALF} width={CCR_GEOMETRY.SQUARE_PX} height={CCR_GEOMETRY.SQUARE_PX} fill={paletteColor(item.targetColor)} />}
                    <rect x={x - HALF - 5} y={y - HALF - 5} width={CCR_GEOMETRY.SQUARE_PX + 10} height={CCR_GEOMETRY.SQUARE_PX + 10} fill="none" stroke="#ffffff" strokeWidth={2} />
                    <rect x={x - HALF - 2} y={y - HALF - 2} width={CCR_GEOMETRY.SQUARE_PX + 4} height={CCR_GEOMETRY.SQUARE_PX + 4} fill="none" stroke="#000000" strokeWidth={4} />
                </g>
            )
        })()}
    </>
)

const Swatch = ({ color, size = 36, dashed = false, light = false }: { color: string | null; size?: number; dashed?: boolean; light?: boolean }) => (
    <span
        aria-hidden="true"
        className={cn("inline-block shrink-0 rounded-md border-2 [forced-color-adjust:none]", dashed ? "border-dashed border-muted-foreground/60" : light ? "border-white/80" : "border-foreground/70")}
        style={{ width: size, height: size, background: color ?? "transparent" }}
    />
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Colours in Memory</h3>
        <p>Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.</p>
        <p>First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">1 try-out, 6 practice trials, then 48 trials in 2 blocks</p>
    </div>
)

// a static picture of the answer phase in miniature (never a trial's colours)
const PreviewComp = () => {
    const scale = 0.62
    const example = { load: 2 as const, positions: [2, 6], colors: [40, 220], targetPosition: 2, targetColor: 40, rotation: 0 }
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-2" aria-hidden="true">
            <svg width={SIZE * scale} height={SIZE * scale} viewBox={`0 0 ${SIZE} ${SIZE}`} className="[forced-color-adjust:none]">
                <rect x={0} y={0} width={SIZE} height={SIZE} fill={CCR_GEOMETRY.BACKGROUND} />
                <g transform={`rotate(70 ${CENTRE} ${CENTRE})`}>
                    <ColorWheelRing centre={CENTRE} />
                </g>
                <AnswerOutlines item={example} showTarget={false} />
            </svg>
        </div>
    )
}

// --- runner -----------------------------------------------------------------------

type TrialEnd = CcrTrialEnd

// why the run paused, and whether that voided the trial on screen (a pause
// between trials, after an answer or during the frame measurement voids nothing)
interface Pause {
    reason: "hidden" | "geometry"
    voided: boolean
}

interface Presented {
    item: CcrItem
    stage: CcrStage
    index: number
}

const RunnerComp = ({ config, onComplete }: { config: ColorReportSettings; onComplete: (records: CcrRecord[]) => void }) => {
    const locale = useLocale()
    // the whole sequence of the run, from one seed (summary and CSV carry it)
    const [seed] = useState(drawSeed)
    // v0.33.0: the larger load of the session (6, or 4 as a setting)
    const largerLoad = toLargerLoad(config?.largerLoad)
    const plan = useMemo(() => buildColorReportPlan(seed, largerLoad), [seed, largerLoad])
    const { startSequence, measure, cancelMeasure } = useFrameTiming()

    const [phase, setPhase] = useState<Phase>("START")
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    const [step, setStep] = useState<Step | null>(null)
    const [selection, setSelection] = useState<number | null>(null)
    const [feedback, setFeedback] = useState<{ target: number; response: number; error: number } | null>(null)
    const [pause, setPause] = useState<Pause>({ reason: "hidden", voided: true })
    const [layout, setLayout] = useState<Layout>("portrait")
    const [segment, setSegment] = useState<Segment>("practice")
    const [fit, setFit] = useState<{ status: "checking" | "ok" | "tooSmall"; layout: Layout | null }>({ status: "checking", layout: null })

    const recordsRef = useRef<CcrRecord[]>([])
    // the state as the handlers, timers and frame callbacks must see it, at once
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    const selectionRef = useRef<number | null>(null)
    const responseOnsetRef = useRef<number | null>(null)
    const inputRef = useRef<{ firstSelectMs: number | null; changes: number; method: CcrInputMethod | null }>({ firstSelectMs: null, changes: 0, method: null })
    const draggingRef = useRef<number | null>(null)
    const sequenceRef = useRef<FrameSequenceHandle<SequenceStep> | null>(null)
    const segmentRef = useRef<Segment>("practice")
    // what Continue resumes: the next trial (after an answered or voided
    // one), the frame measurement, or the same trial from its start (its
    // array was never shown, or the untimed try-out)
    const pausedFromRef = useRef<"trial" | "measure" | "restart">("trial")
    // the window width and the orientation when the layout was locked
    const layoutLockRef = useRef<{ width: number; orientation: string | null } | null>(null)
    const layoutChangedRef = useRef<() => void>(() => undefined)
    // the median frame per segment and the array's frames of the running one
    const frameMsRef = useRef<Record<Segment, number | null>>({ practice: null, block1: null, block2: null })
    const arrayFramesRef = useRef(12)
    const armedAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    // the field and its imperatively shown layers
    const stageRef = useRef<HTMLDivElement>(null)
    const fixationRef = useRef<SVGCircleElement>(null)
    const arrayRef = useRef<SVGGElement>(null)
    const outlineRef = useRef<SVGGElement>(null)
    const wheelRef = useRef<SVGGElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    // the field with its status line and controls: scrolled into view as a whole
    const areaRef = useRef<HTMLDivElement>(null)
    // the next trial brings the field into view (after a pause screen)
    const revealRef = useRef(false)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    // arm and disarm are stable (useCallback); the returned object is not
    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + CCR_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + CCR_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    // The field with its controls into view: at once and once more when the
    // page around it has settled (the practice label's slot and the
    // progress bar come a moment later). Before the array, so the stage
    // guard never sees it; it ignores vertical moves anyway.
    const revealArea = useCallback(() => {
        const reveal = () => (areaRef.current ?? stageRef.current)?.scrollIntoView({ block: "nearest" })
        reveal()
        window.setTimeout(reveal, 150)
    }, [])

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    // the layers of the field, shown and hidden without React (inside frame callbacks)
    const showLayer = (layer: Element | null, visible: boolean) => {
        layer?.setAttribute("visibility", visible ? "visible" : "hidden")
    }
    const hideLayers = useCallback(() => {
        for (const layer of [fixationRef.current, arrayRef.current, outlineRef.current, wheelRef.current]) layer?.setAttribute("visibility", "hidden")
        if (stageRef.current) stageRef.current.dataset.ccrStep = ""
    }, [])

    // the room before a button: the upright layout, else the landscape one, else the hint
    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeRef.current
            if (!box) return
            const fitted = fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, CCR_STAGE)
            setFit({ status: fitted ? "ok" : "tooSmall", layout: fitted })
        }
        check()
        window.addEventListener("resize", check)
        return () => window.removeEventListener("resize", check)
    }, [fitEnabled, phase])

    // the screen's button takes the focus once it can be used
    const screenButtonReady = fitEnabled && fit.status === "ok"
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, screenButtonReady])

    const finish = useCallback((skipped: boolean) => {
        const end: CcrEndRecord = {
            kind: "end",
            skipped,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            uiLanguage: locale,
            // the plan's larger load, so a skipped run's summary has the right keys too
            largerLoad: toLargerLoad(plan.main.find((item) => item.load !== 2)?.load),
            frameMsPractice: frameMsRef.current.practice,
            frameMsBlock1: frameMsRef.current.block1,
            frameMsBlock2: frameMsRef.current.block2
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, locale, plan])

    const startTrial = useCallback((trialStage: CcrStage, at: number) => {
        const item = trialStage === "demo" ? plan.demo : trialStage === "practice" ? plan.practice[at] : plan.main[at]
        if (!item) return
        presentationRef.current += 1
        const presented = { item, stage: trialStage, index: at }
        presentedRef.current = presented
        selectionRef.current = null
        responseOnsetRef.current = null
        draggingRef.current = null
        inputRef.current = { firstSelectMs: null, changes: 0, method: null }
        hideLayers()
        setCurrent(presented)
        setSelection(null)
        setFeedback(null)
        goStep(null)
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [go, goStep, hideLayers, plan])

    // the next trial, screen or the end, after a trial or a pause
    const advance = useCallback(() => {
        const presented = presentedRef.current
        if (!presented) return
        const next = presented.index + 1
        if (presented.stage === "demo") {
            go("PRACTICE_INTRO")
            return
        }
        if (presented.stage === "practice") {
            if (next < CCR_STRUCTURE.PRACTICE_TRIALS) {
                startTrial("practice", next)
                return
            }
            // the frame's practice label goes off now
            reportPracticeEnded()
            go("MAIN_INTRO")
            return
        }
        if (next >= CCR_STRUCTURE.MAIN_TRIALS) {
            go("THANKS")
            return
        }
        if (next === CCR_STRUCTURE.TRIALS_PER_BLOCK) {
            go("BLOCK_PAUSE")
            return
        }
        startTrial("main", next)
    }, [go, startTrial])

    // one presentation ends: a confirmed colour, the time limit, or an
    // interruption (technically invalid; the run pauses)
    const finishTrial = useCallback((end: TrialEnd) => {
        const presented = presentedRef.current
        if (!presented || answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current
        const now = performance.now()
        const sequence = sequenceRef.current
        sequence?.stop()
        sequenceRef.current = null
        disarmGuard()
        draggingRef.current = null
        const { item, stage: trialStage, index: at } = presented
        const isDemo = trialStage === "demo"
        // the record and its acceptance rules: colorReportLogic.ts (pure, tested)
        const trial = buildCcrTrialRecord({
            item,
            stage: trialStage,
            index: at,
            end,
            selection: selectionRef.current,
            responseOnsetMs: responseOnsetRef.current,
            endMs: now,
            input: { ...inputRef.current },
            frameMs: isDemo ? null : (frameMsRef.current[segmentRef.current] ?? FALLBACK_FRAME_MS),
            arrayFrames: isDemo ? null : arrayFramesRef.current,
            log: sequence?.log() ?? { onsets: {}, intervals: {} },
            timestampIso: new Date().toISOString()
        })
        recordsRef.current = [...recordsRef.current, trial]
        if (trialStage === "main") {
            const done = recordsRef.current.filter((record) => !isCcrEndRecord(record) && record.stage === "main").length
            reportTaskProgress(done, CCR_STRUCTURE.MAIN_TRIALS)
        }
        hideLayers()

        if (end.kind === "technical") {
            // the interruption voided this trial
            pausedFromRef.current = "trial"
            setPause({ reason: end.reason === "hidden" ? "hidden" : "geometry", voided: true })
            goStep(null)
            go("PAUSED")
            return
        }
        const response = trial.response
        if (response !== null && trialStage !== "main") {
            setFeedback({ target: item.targetColor, response, error: Math.abs(signedError(item.targetColor, response)) })
            goStep("feedback")
            return
        }
        goStep(response === null ? "omission" : "iti")
    }, [disarmGuard, go, goStep, hideLayers])

    // the trial's frames: started once React has put the trial's squares
    // and outlines (hidden) into the field
    useLayoutEffect(() => {
        if (presentation === 0) return
        const presented = presentedRef.current
        const stageElement = stageRef.current
        if (!presented || !stageElement) return
        const isDemo = presented.stage === "demo"
        const frameMs = frameMsRef.current[segmentRef.current] ?? FALLBACK_FRAME_MS
        const markStep = (id: SequenceStep) => {
            stepRef.current = id
            stageElement.dataset.ccrStep = id
        }
        const showAnswer = () => {
            showLayer(fixationRef.current, false)
            showLayer(outlineRef.current, true)
            showLayer(wheelRef.current, true)
        }
        const steps: FrameSequenceStep<SequenceStep>[] = isDemo
            ? [{ id: "response", enter: showAnswer }]
            : [
                { id: "fixation", durationMs: CCR_TIMING.FIXATION_MS, enter: () => showLayer(fixationRef.current, true) },
                {
                    id: "array",
                    frames: arrayFramesRef.current,
                    enter: () => {
                        showLayer(arrayRef.current, true)
                        // from here to the end of the answer the field must not change
                        armGuard({ element: stageElement, orientation: true })
                    }
                },
                { id: "retention", durationMs: CCR_TIMING.RETENTION_MS, enter: () => showLayer(arrayRef.current, false) },
                { id: "response", enter: showAnswer }
            ]
        if (presented.index === 0 || isDemo || revealRef.current) {
            revealRef.current = false
            revealArea()
        }
        sequenceRef.current = startSequence(steps, frameMs, (id, timestamp) => {
            markStep(id)
            if (id !== "response") return
            responseOnsetRef.current = timestamp
            goStep("response")
            stageElement.focus({ preventScroll: true })
        })
        // a page hidden before the first frame: the trial is void
        if (document.hidden && !isDemo) finishTrial({ kind: "technical", reason: "hidden" })
    }, [presentation, armGuard, finishTrial, goStep, revealArea, startSequence])

    // the stage guard's report (array to the end of the answer)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        if (phaseRef.current !== "TRIAL" || presentedRef.current?.stage === "demo") return
        finishTrial({ kind: "technical", reason })
    }, [finishTrial])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // a hidden page: the trial on screen is void and the run pauses; between
    // trials (an answer already recorded) and during a frame measurement it
    // only pauses, and the pause says nothing about a lost trial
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
            if (now !== "TRIAL" || presentedRef.current?.stage === "demo") return
            if (answeredRef.current !== presentationRef.current) {
                finishTrial({ kind: "technical", reason: "hidden" })
                return
            }
            pausedFromRef.current = "trial"
            setFeedback(null)
            setPause({ reason: "hidden", voided: false })
            goStep(null)
            go("PAUSED")
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [cancelMeasure, finishTrial, go, goStep])

    // The layout is locked on a screen's button and kept for the block. A
    // turned device or another window width (a resize, the zoom) outside
    // the guarded part of a trial pauses the run without voiding anything:
    // during the frame measurement, the fixation (the array not yet shown:
    // the same trial starts again after the pause), the try-out (shown
    // again), the feedback, the omission note and the inter-trial interval
    // (the recorded answer stays). Continue fits the layout again. From the
    // array to the end of the answer the stage guard voids the trial.
    const pauseForLayout = useCallback(() => {
        const now = phaseRef.current
        if (now === "MEASURE") {
            cancelMeasure()
            pausedFromRef.current = "measure"
        } else if (now === "TRIAL") {
            const presented = presentedRef.current
            if (!presented) return
            const answered = answeredRef.current === presentationRef.current
            const step = stepRef.current
            if (!answered && presented.stage !== "demo" && (step === "array" || step === "retention" || step === "response")) return
            if (answered) {
                pausedFromRef.current = "trial"
            } else {
                sequenceRef.current?.stop()
                sequenceRef.current = null
                draggingRef.current = null
                pausedFromRef.current = "restart"
            }
            hideLayers()
        } else {
            return
        }
        setFeedback(null)
        setPause({ reason: "geometry", voided: false })
        goStep(null)
        go("PAUSED")
    }, [cancelMeasure, go, goStep, hideLayers])
    useEffect(() => {
        layoutChangedRef.current = pauseForLayout
    }, [pauseForLayout])
    const watchLayout = phase === "TRIAL" || phase === "MEASURE"
    useEffect(() => {
        if (!watchLayout) return
        const check = () => {
            const locked = layoutLockRef.current
            if (!locked) return
            const orientation = currentOrientation()
            const turned = locked.orientation !== null && orientation !== null && orientation !== locked.orientation
            const resized = Math.abs(window.innerWidth - locked.width) > STAGE_TOLERANCE.width
            if (turned || resized) layoutChangedRef.current()
        }
        const screenOrientation = typeof screen !== "undefined" ? screen.orientation ?? null : null
        window.addEventListener("resize", check)
        window.addEventListener("orientationchange", check)
        screenOrientation?.addEventListener("change", check)
        return () => {
            window.removeEventListener("resize", check)
            window.removeEventListener("orientationchange", check)
            screenOrientation?.removeEventListener("change", check)
        }
    }, [watchLayout])

    // the frame measurement before the practice and before each block
    useEffect(() => {
        if (phase !== "MEASURE") return
        let cancelled = false
        revealArea()
        const begin = (frameMs: number | null) => {
            const current = segmentRef.current
            frameMsRef.current = { ...frameMsRef.current, [current]: frameMs }
            arrayFramesRef.current = framesForDuration(CCR_TIMING.ARRAY_MS, frameMs ?? FALLBACK_FRAME_MS)
            if (current === "practice") startTrial("practice", 0)
            else if (current === "block1") startTrial("main", 0)
            else startTrial("main", CCR_STRUCTURE.TRIALS_PER_BLOCK)
        }
        const run = async () => {
            for (let attempt = 0; attempt < 5; attempt++) {
                const result = await measure()
                if (cancelled) return
                if (result.frameMs !== null) {
                    begin(result.frameMs)
                    return
                }
            }
            if (!cancelled) begin(null)
        }
        void run()
        return () => {
            cancelled = true
            cancelMeasure()
        }
    }, [cancelMeasure, measure, phase, revealArea, startTrial])

    // the time limit of the answer, from its frame-stamped onset (the
    // try-out has none); selecting does not extend it
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "response" || current?.stage === "demo") return
        let timer = 0
        const arm = () => {
            const onset = responseOnsetRef.current ?? performance.now()
            const elapsed = performance.now() - onset
            if (elapsed >= CCR_TIMING.RESPONSE_LIMIT_MS) {
                finishTrial(document.hidden ? { kind: "technical", reason: "hidden" } : { kind: "timeout" })
                return
            }
            timer = window.setTimeout(arm, CCR_TIMING.RESPONSE_LIMIT_MS - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [current, finishTrial, phase, step])

    // the timers after an answer
    useEffect(() => {
        if (phase === "TRIAL" && (step === "feedback" || step === "omission")) {
            const timer = window.setTimeout(() => {
                if (phaseRef.current !== "TRIAL") return
                setFeedback(null)
                goStep("iti")
            }, step === "feedback" ? CCR_TIMING.FEEDBACK_MS : CCR_TIMING.OMISSION_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "TRIAL" && step === "iti") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "TRIAL") advance()
            }, CCR_TIMING.ITI_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = window.setTimeout(() => finish(false), CCR_TIMING.THANKS_MS)
            return () => window.clearTimeout(timer)
        }
    }, [advance, finish, goStep, phase, step])

    // --- selecting and confirming ---------------------------------------------

    const select = useCallback((paletteAngle: number, method: CcrInputMethod) => {
        if (stepRef.current !== "response" || answeredRef.current === presentationRef.current) return
        const onset = responseOnsetRef.current
        const input = inputRef.current
        if (input.firstSelectMs === null && onset !== null) input.firstSelectMs = Math.round(performance.now() - onset)
        if (selectionRef.current !== paletteAngle) {
            input.changes += 1
            selectionRef.current = paletteAngle
            setSelection(paletteAngle)
        }
        input.method = method
    }, [])

    const confirm = useCallback(() => {
        if (stepRef.current !== "response" || selectionRef.current === null) return
        finishTrial({ kind: "confirm" })
    }, [finishTrial])

    const pointerOffset = (event: React.PointerEvent<HTMLDivElement>) => {
        const rect = event.currentTarget.getBoundingClientRect()
        return { dx: event.clientX - (rect.left + rect.width / 2), dy: event.clientY - (rect.top + rect.height / 2) }
    }
    const rotationNow = () => presentedRef.current?.item.rotation ?? 0
    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (stepRef.current !== "response") return
        const { dx, dy } = pointerOffset(event)
        // on the ring or just outside it; a press elsewhere selects nothing
        if (!isRingPress(dx, dy)) return
        event.preventDefault()
        try {
            event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
            // no capture (an old browser): the drag still works over the field
        }
        draggingRef.current = event.pointerId
        select(paletteAngleFor(screenAngleOf(dx, dy), rotationNow()), inputMethodOf(event.pointerType))
    }
    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (draggingRef.current !== event.pointerId) return
        const { dx, dy } = pointerOffset(event)
        // a started drag keeps working anywhere, except right at the centre
        if (Math.hypot(dx, dy) < 4) return
        select(paletteAngleFor(screenAngleOf(dx, dy), rotationNow()), inputMethodOf(event.pointerType))
    }
    const onPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
        if (draggingRef.current === event.pointerId) draggingRef.current = null
    }
    // arrows move the selection 2 degrees (10 with Shift), the first press
    // from the segment nearest the top; Enter or Space confirms. While a
    // trial is on screen no key scrolls the page (an early arrow, a Space
    // before the answer phase)
    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (phaseRef.current === "TRIAL" && SCROLL_KEYS.has(event.key)) event.preventDefault()
        if (stepRef.current !== "response") return
        if (event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "ArrowLeft" || event.key === "ArrowDown") {
            const direction = event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : -1
            select(stepSelection(selectionRef.current, rotationNow(), direction, event.shiftKey), "keyboard")
        } else if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
            event.preventDefault()
            if (!event.repeat) confirm()
        }
    }

    // --- the buttons of the screens ---------------------------------------------

    // the layout of the room check, kept until the next screen's button;
    // the window width and the orientation it was chosen for are watched
    const lockLayout = () => {
        if (fit.layout) setLayout(fit.layout)
        layoutLockRef.current = { width: window.innerWidth, orientation: currentOrientation() }
    }
    const onStart = () => {
        if (!isArmed() || fit.status !== "ok") return
        lockLayout()
        startTrial("demo", 0)
    }
    const onSkip = () => {
        if (!isArmed()) return
        finish(true)
    }
    const beginSegment = (next: Segment) => {
        if (!isArmed() || fit.status !== "ok") return
        lockLayout()
        segmentRef.current = next
        setSegment(next)
        if (next !== "practice") reportTaskProgress(next === "block1" ? 0 : CCR_STRUCTURE.TRIALS_PER_BLOCK, CCR_STRUCTURE.MAIN_TRIALS)
        go("MEASURE")
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || fit.status !== "ok") return
        lockLayout()
        // the field comes back after the pause screen: into view again
        revealRef.current = true
        if (pausedFromRef.current === "measure") {
            go("MEASURE")
            return
        }
        const presented = presentedRef.current
        if (pausedFromRef.current === "restart" && presented) {
            // the array was never shown (or the try-out): the same trial from its start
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
    const onStage = phase === "TRIAL" || phase === "MEASURE"
    const practiceStage = (phase === "TRIAL" && current?.stage !== "main") || ((phase === "MEASURE" || phase === "PAUSED") && segment === "practice" && current?.stage !== "main")
    const answering = phase === "TRIAL" && step === "response"
    const landscape = layout === "landscape"

    const statusLine = (
        <div role="status" className="flex h-5 items-center text-sm font-medium text-muted-foreground" data-ccr-status="">
            {phase === "MEASURE"
                ? <span>Get ready …</span>
                : current?.stage === "demo"
                    ? <span>Try-out</span>
                    : current?.stage === "practice"
                        ? <span>Practice</span>
                        // one inline run: a flex item would drop the spaces at its edges
                        : <span><span>Block </span>{segment === "block2" ? 2 : 1}<span> of 2</span></span>}
        </div>
    )

    // the preview of the selection and the confirm button: their place is
    // kept for the whole block, so the field never moves
    const controls = (
        <div className={cn("flex min-h-[48px] gap-3", landscape ? "w-[144px] flex-col items-stretch" : "w-[320px] items-center justify-between")} data-ccr-controls="">
            <span className={cn("inline-flex items-center gap-2", !answering && "invisible")}>
                <Swatch color={selection === null ? null : paletteColor(selection)} size={44} dashed={selection === null} />
            </span>
            <Button
                size="lg"
                // no transition: the button must vanish with the answer, not 150 ms later
                className={cn("h-11 min-w-[44px] transition-none", !answering && "invisible")}
                disabled={!answering || selection === null}
                onClick={confirm}
                data-ccr-confirm=""
            >
                Confirm colour
            </Button>
        </div>
    )
    // after an answer, in the middle of the field (where the eyes are): the
    // practice feedback, or the omission note
    const showFeedback = phase === "TRIAL" && step === "feedback" && feedback !== null
    const showOmission = phase === "TRIAL" && step === "omission"
    const overlay = (showFeedback || showOmission) && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" data-ccr-overlay="">
            <div className="flex w-[200px] flex-col items-center gap-2 rounded-xl bg-[#1f1f1f] px-3 py-3 text-center text-sm font-medium leading-snug text-white" data-ccr-message="">
                {showFeedback && feedback && (
                    <>
                        <div className="flex items-start justify-center gap-4" data-ccr-feedback={feedback.error}>
                            <span className="flex flex-col items-center gap-1"><Swatch color={paletteColor(feedback.target)} light /><span>Target</span></span>
                            <span className="flex flex-col items-center gap-1"><Swatch color={paletteColor(feedback.response)} light /><span>Your colour</span></span>
                        </div>
                        <span><span>Deviation: </span>{feedback.error}<span>° on the colour wheel</span></span>
                    </>
                )}
                {showOmission && (
                    <>
                        <span>No confirmed colour recorded</span>
                        {current?.stage !== "main" && <span className="text-xs font-normal text-white/80">Choose a colour on the wheel and confirm it within 8 seconds.</span>}
                    </>
                )}
            </div>
        </div>
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px field; a narrower one gets the
        // room notice (CCR_STAGE). The texts keep a padding of their own
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center gap-4 sm:mx-0 sm:w-full [@media(max-height:480px)]:gap-2"
            data-ccr-phase={phase}
            data-ccr-stage={current?.stage}
            data-ccr-index={current ? current.index + 1 : undefined}
            data-ccr-layout={layout}
            data-ccr-fit={fitEnabled ? (fit.status === "ok" ? fit.layout ?? undefined : fit.status) : undefined}
            data-ccr-seed={plan.seed}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">For this task you need to be able to tell colours apart. You can skip the task.</p>
                    {/* only Start needs the room; skipping is always possible */}
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={onStart}>Start</Button>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-ccr-skip="">Skip task</Button>
                    </div>
                </div>
            )}

            {phase === "TRIAL" && current?.stage === "demo" && (
                <div className="max-w-xl space-y-1 px-2 text-center text-sm leading-relaxed text-foreground/85" data-ccr-demo-text="">
                    <p className="font-semibold text-foreground">Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.</p>
                    <p>You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.</p>
                </div>
            )}

            {onStage && (
                <div ref={areaRef} className={cn("flex", landscape ? "flex-row items-start gap-4" : "flex-col items-center gap-1.5")} data-ccr-area="">
                    {!landscape && statusLine}
                    {/* the field: fixed CSS pixels, the palette never follows the theme */}
                    <div
                        ref={stageRef}
                        role="slider"
                        tabIndex={0}
                        aria-label="Colour wheel"
                        aria-describedby="ccr-wheel-hint"
                        aria-valuemin={0}
                        aria-valuemax={358}
                        aria-valuenow={selection ?? undefined}
                        aria-valuetext={selection === null ? pickText({ en: "No colour chosen yet", de: "Noch keine Farbe gewählt", fr: "Aucune couleur choisie pour l’instant", es: "Aún no has elegido un color", it: "Non hai ancora scelto un colore", "pt-BR": "Nenhuma cor escolhida ainda" }, locale) : pickText({ en: "Colour chosen", de: "Farbe gewählt", fr: "Couleur choisie", es: "Color elegido", it: "Colore scelto", "pt-BR": "Cor escolhida" }, locale)}
                        className="relative h-[320px] w-[320px] shrink-0 cursor-pointer touch-none select-none outline-none [forced-color-adjust:none] focus-visible:ring-4 focus-visible:ring-primary/70 focus-visible:ring-offset-2"
                        style={{ background: CCR_GEOMETRY.BACKGROUND }}
                        onPointerDown={onPointerDown}
                        onPointerMove={onPointerMove}
                        onPointerUp={onPointerEnd}
                        onPointerCancel={onPointerEnd}
                        onLostPointerCapture={onPointerEnd}
                        onKeyDown={onKeyDown}
                        data-ccr-field=""
                        data-ccr-load={item?.load}
                        data-ccr-rotation={item?.rotation}
                        data-ccr-target-position={item?.targetPosition}
                        data-ccr-target-color={item?.targetColor}
                        data-ccr-selection={selection ?? undefined}
                    >
                        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="block" aria-hidden="true" focusable="false">
                            <g ref={wheelRef} visibility="hidden" data-ccr-layer="wheel">
                                <g transform={`rotate(${item?.rotation ?? 0} ${CENTRE} ${CENTRE})`}>
                                    <ColorWheelRing centre={CENTRE} />
                                    {selection !== null && <ColorWheelMarker centre={CENTRE} paletteAngle={selection} />}
                                </g>
                            </g>
                            <g ref={arrayRef} visibility="hidden" data-ccr-layer="array">
                                {item && <ArraySquares item={item} />}
                            </g>
                            <g ref={outlineRef} visibility="hidden" data-ccr-layer="outline">
                                {item && <AnswerOutlines item={item} showTarget={current?.stage === "demo"} />}
                            </g>
                            <circle ref={fixationRef} visibility="hidden" cx={CENTRE} cy={CENTRE} r={3.5} fill={FIXATION_COLOR} data-ccr-layer="fixation" />
                        </svg>
                        {overlay}
                    </div>
                    <span id="ccr-wheel-hint" className="sr-only">Arrow keys choose a colour, Enter or the space bar confirms.</span>
                    <div className={cn("flex flex-col", landscape ? "gap-2" : "")}>
                        {landscape && statusLine}
                        {controls}
                    </div>
                </div>
            )}
            {/* announced, not shown twice: the feedback and the omission */}
            <div role="status" aria-live="polite" className="sr-only">
                {phase === "TRIAL" && step === "feedback" && feedback && <span><span>Deviation: </span>{feedback.error}<span>° on the colour wheel</span></span>}
                {phase === "TRIAL" && step === "omission" && <span>No confirmed colour recorded</span>}
            </div>

            {phase === "PRACTICE_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.</p>
                    {fit.status === "tooSmall"
                        ? <StageFitNotice />
                        : <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("practice")}>Start practice</Button>}
                </div>
            )}

            {phase === "MAIN_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Now 48 trials follow. You will get a summary only at the end.</p>
                    {fit.status === "tooSmall"
                        ? <StageFitNotice />
                        : <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block1")}>Start</Button>}
                </div>
            )}

            {phase === "BLOCK_PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Short break. Continue when you are ready.</p>
                    {fit.status === "tooSmall"
                        ? <StageFitNotice />
                        : <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block2")}>Continue</Button>}
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-ccr-paused={pause.reason} data-ccr-voided={pause.voided ? "yes" : "no"}>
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
                    {fit.status === "tooSmall"
                        ? <StageFitNotice />
                        : <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={onResume}>Continue</Button>}
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl px-2 text-center text-lg font-semibold">Done. Thank you.</p>
            )}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-ccr-probe="" />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

const BIN_LABELS = ["0–29°", "30–59°", "60–89°", "90–119°", "120–149°", "150–180°"]

function degrees(value: number | null, signed = false): string {
    return value === null ? NO_VALUE : formatMetric(value, "", signed ? { signed: true } : undefined)
}

const SummaryComp = ({ summary }: { summary: CcrSummary }) => {
    const valid = typeof summary.loadEffect === "number"
    const bins2 = binsOf(summary as unknown as Record<string, unknown>, 2)
    // v0.33.0: the run's larger load, 6 or (as a session setting) 4; its values
    // stand under keys with that number, and every text names it
    const larger = ccrLargerLoadOf(summary as unknown as Record<string, unknown>)
    const four = larger === 4
    const largerValue = (key: "err" | "valid" | "omit" | "tech"): number | null => {
        const value = (summary as unknown as Record<string, unknown>)[`${key}${larger}`]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    }
    const bins6 = binsOf(summary as unknown as Record<string, unknown>, larger)
    const reason = summary.effectReason === "skipped"
        ? "task skipped"
        : summary.effectReason === "tooFewValid2" || summary.effectReason === "tooFewValid4" || summary.effectReason === "tooFewValid6" || summary.effectReason === "tooFewValidBoth"
            ? (four ? "fewer than 16 valid answers with 2 or 4 colours" : "fewer than 16 valid answers with 2 or 6 colours")
            : four ? "4 minus 2 colours" : "6 minus 2 colours"

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{four ? "Continuous colour report: two or four colours" : "Continuous colour report: two or six colours"}</p>
            {summary.skipped ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-ccr-personal="skipped">You skipped the task. Your participation is counted.</p>
            ) : valid ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-ccr-personal="valid">
                    <span>{four ? "Your additional deviation with 4 colours is" : "Your additional deviation with 6 colours is"}</span>{" "}<strong className="tabular-nums">{degrees(summary.loadEffect, true)}°</strong><span>{four ? ": the mean deviation on the colour wheel with four colours minus that with two." : ": the mean deviation on the colour wheel with six colours minus that with two."}</span>{" "}
                    <span>This describes this run; a short run does not show a fixed number of memory slots.</span>
                </p>
            ) : (
                <p className="text-sm leading-relaxed text-foreground/85" data-ccr-personal="missing">{four ? "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed." : "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed."}</p>
            )}
            {!summary.skipped && (
                <>
                    <SummaryGrid>
                        <SummaryTile label={four ? "Additional deviation with 4 colours" : "Additional deviation with 6 colours"} value={summary.loadEffect === null ? NO_VALUE : degrees(summary.loadEffect, true)} unit="°" emphasis sub={reason} />
                        <SummaryTile label="2 colours" value={degrees(summary.err2)} unit="°" sub={<><span>mean deviation; valid</span> {summary.valid2 ?? NO_VALUE} <span>of 24</span></>} />
                        <SummaryTile label={four ? "4 colours" : "6 colours"} value={degrees(largerValue("err"))} unit="°" sub={<><span>mean deviation; valid</span> {largerValue("valid") ?? NO_VALUE} <span>of 24</span></>} />
                    </SummaryGrid>
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm" data-ccr-bins="">
                            <caption className="pb-1 text-left text-xs text-muted-foreground">Your answers by the size of the deviation (share of your valid answers)</caption>
                            <thead>
                                <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                    <th scope="col" className="py-1.5 pr-3 font-medium">Deviation</th>
                                    <th scope="col" className="py-1.5 pr-3 font-medium">2 colours</th>
                                    <th scope="col" className="py-1.5 font-medium">{four ? "4 colours" : "6 colours"}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {BIN_LABELS.map((label, index) => (
                                    <tr key={label} className="border-b border-border/50">
                                        <th scope="row" className="py-1 pr-3 text-left font-medium tabular-nums">{label}</th>
                                        <td className="py-1 pr-3 tabular-nums">{bins2[index] === null ? NO_VALUE : `${formatMetric(bins2[index])} %`}</td>
                                        <td className="py-1 tabular-nums">{bins6[index] === null ? NO_VALUE : `${formatMetric(bins6[index])} %`}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                        <span>Omissions:</span> {summary.omit2 ?? NO_VALUE} <span>(2 colours),</span> {largerValue("omit") ?? NO_VALUE} <span>{four ? "(4 colours); technically invalid:" : "(6 colours); technically invalid:"}</span> {summary.tech2 ?? NO_VALUE} <span>(2 colours),</span> {largerValue("tech") ?? NO_VALUE} <span>{four ? "(4 colours)." : "(6 colours)."}</span>{" "}
                        <span>Degrees refer to the colour wheel, not to visual angle.</span>
                    </p>
                </>
            )}
        </div>
    )
}

export const colorReportTask: TaskNode<ColorReportSettings, CcrRecord, CcrSummary> = {
    taskName: "color_report",
    taskVersion: COLOR_REPORT_TASK_VERSION,
    displayName: "Colours in Memory",
    defaultConfig: { ...COLOR_REPORT_DEFAULT_CONFIG } as ColorReportSettings,
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeColorReportSummary(records),
    validateConfig: validateColorReportConfig
}
