"use client"
// Emotional dot probe: a methods demonstration, shown to students as "Two
// Words and a Dot" (v0.18.9). On a fixed 320 x 300 CSS px light field
// (#EEEEEE in both themes) a small cross at (160, 110) for 400 ms, then two
// words of equal length at x = 80 and x = 240, y = 110 (22 px IBM Plex Mono,
// black, centred in 140 px wide areas, never wrapped) for 500 ms, the cross
// still there; on the frame that hides both words an 8 px dot appears at
// the former centre of one of them and stays until the answer, at most
// 1500 ms; 300 ms of empty field between trials. The two answer areas
// (140 x 64 CSS px, "left" and "right") stand at the bottom of the field for
// the whole block; F or the left area = the dot on the left, J or the right
// area = on the right; the first fresh press after the dot's frame counts
// (useResponseFields), held keys and presses during the words are ignored
// (counted), a double tap gives one answer. 8 practice trials with the
// neutral pairs (500 ms "Correct" or the dot's side), then two blocks of 48
// without feedback (a timeout shows only "No answer recorded" for 500 ms)
// with a self-ended pause; the material language follows the device locale
// at the start of the run (German pool on German devices, the English pool
// otherwise; emotionalDotProbeMaterials.ts).
//
// Presentation: before the practice and before each block the stage and
// both answer areas are scrolled fully into view (stageReveal.ts) and 60
// frame intervals are measured; fixation and word pair last the nearest
// whole number of frames of the median (useFrameTiming.ts); the layers are
// rendered before the trial and shown and hidden inside the frame
// callbacks. A trial is technically disturbed, never replaced, when the
// page is hidden or the window width, the zoom, the pinch zoom, the
// orientation or the stage changes from the fixation's onset to the answer
// (the run pauses; Continue goes on with the next planned trial), or when a
// frame interval from the fixation to the dot's first frame exceeds 1.5
// median frames or the word pair misses its plan by more than a median
// frame (no pause). A window blur is only counted. "End the task here" at
// the block pause and on the pause screens (EndTaskControl), "Skip task" on
// the start screen. The first main trial marks the device for the session
// run (repeatMarker.ts). Plan, records and scoring:
// emotionalDotProbeLogic.ts; numbers: taskMetadata.ts (EDP_*).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { fitStageLayout } from "@/lib/taskRoom"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { cn } from "@/lib/utils"
import {
    buildEmotionalDotProbePlan,
    buildEmotionalDotProbeTrialRecord,
    computeEmotionalDotProbeSummary,
    countLongIntervals,
    EDP_CELLS,
    edpBlockPipe,
    edpParsePipe,
    framePlanCode,
    framePlanFor,
    isEdpEndRecord,
    mainDisplay,
    materialOf,
    practiceDisplay,
    type EdpDisplay,
    type EdpEndRecord,
    type EdpFramePlan,
    type EdpInputMethod,
    type EdpInterruption,
    type EdpMeasurement,
    type EdpRecord,
    type EdpSegment,
    type EdpSequenceStep,
    type EdpSide,
    type EdpStage,
    type EdpSummary,
    type EdpTrial,
    type EdpTrialEnd
} from "./emotionalDotProbeLogic"
import { edpLanguage, getEdpMaterial } from "./emotionalDotProbeMaterials"
import { EndTaskControl, useEndTask } from "./EndTaskControl"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import { ResponseField } from "./ResponseField"
import type { TaskRunContext } from "./runContext"
import { waitForAreaVisible } from "./stageReveal"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { EDP_GEOMETRY, EDP_STAGE, EDP_STRUCTURE, EDP_THRESHOLDS, EDP_TIMING, EMOTIONAL_DOT_PROBE_TASK_VERSION, type EmotionalDotProbeSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { fontsReadyFor } from "./useStageFit"
import { useResponseFields, type ResponseFieldProps } from "./useResponseFields"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import { keyLabel } from "@/lib/keys"

// assumed until a part's frames are measured
const FALLBACK_FRAME_MS = 1000 / 60
const STAGE_W = EDP_GEOMETRY.STAGE_WIDTH_PX
const STAGE_H = EDP_GEOMETRY.STAGE_HEIGHT_PX
const STAGE_STYLE: React.CSSProperties = { width: STAGE_W, height: STAGE_H, background: EDP_GEOMETRY.BACKGROUND }
// the words' baseline: the visible capitals centred on y = 110
const BASELINE_Y = EDP_GEOMETRY.WORD_Y_PX + (EDP_GEOMETRY.FONT_PX * EDP_GEOMETRY.CAP_HEIGHT_EM) / 2
// layers start hidden; the frame callbacks show and hide them (React never changes this again)
const HIDDEN: React.CSSProperties = { visibility: "hidden" }
// the two answer areas: F / left, J / right (key names and physical keys)
// keys.ts tokens, matched with keyMode "physicalAlso" (the letter or the physical key)
const FIELD_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["j"]]
const KEY_HINTS = FIELD_KEYS.map(([token]) => keyLabel(token))
const SIDES: readonly EdpSide[] = ["L", "R"]

type Step = EdpSequenceStep | "feedback" | "timeoutNote" | "iti"
type Phase = "START" | "PREPARE" | "TRIAL" | "MAIN_INTRO" | "BLOCK_PAUSE" | "PAUSED" | "THANKS" | "COMPLETE"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "MAIN_INTRO", "BLOCK_PAUSE", "PAUSED"])
// screens that check the room before their button
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "MAIN_INTRO", "BLOCK_PAUSE", "PAUSED"])
// from the fixation's onset to the answer a change of the view voids the trial
const CRITICAL_STEPS: ReadonlySet<Step> = new Set<Step>(["fixation", "words", "probe", "hold"])
// keys that would scroll the page: never while a trial is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// the first main trial of each part (0-based)
const SEGMENT_START: Record<EdpSegment, number> = { practice: 0, block1: 0, block2: EDP_STRUCTURE.TRIALS_PER_BLOCK }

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

function inputMethodOf(method: string): EdpInputMethod {
    return method === "touch" || method === "pen" || method === "mouse" || method === "assistive" ? method : "key"
}

// --- the stage pieces --------------------------------------------------------------

// the small cross in the middle (two 12 px strokes)
const FixationCross = () => {
    const x = EDP_GEOMETRY.FIXATION_X_PX
    const y = EDP_GEOMETRY.WORD_Y_PX
    const arm = EDP_GEOMETRY.FIXATION_ARM_PX
    return (
        <svg className="absolute left-0 top-0 block" width={STAGE_W} height={STAGE_H} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} aria-hidden="true" focusable="false">
            <line x1={x - arm} y1={y} x2={x + arm} y2={y} stroke={EDP_GEOMETRY.INK} strokeWidth={EDP_GEOMETRY.FIXATION_STROKE_PX} />
            <line x1={x} y1={y - arm} x2={x} y2={y + arm} stroke={EDP_GEOMETRY.INK} strokeWidth={EDP_GEOMETRY.FIXATION_STROKE_PX} />
        </svg>
    )
}

// the two words, centred on x = 80 and x = 240 with their capitals centred on y = 110
const WordPair = ({ left, right, lang }: { left: string; right: string; lang: string }) => (
    <svg className="absolute left-0 top-0 block" width={STAGE_W} height={STAGE_H} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} aria-hidden="true" focusable="false">
        {[left, right].map((word, index) => (
            <text
                key={index}
                x={EDP_GEOMETRY.WORD_X_PX[index]}
                y={BASELINE_Y}
                textAnchor="middle"
                fill={EDP_GEOMETRY.INK}
                className="font-mono"
                style={{ fontSize: EDP_GEOMETRY.FONT_PX, fontWeight: 400 }}
                lang={lang}
                data-edp-word={index === 0 ? "left" : "right"}
            >
                {word}
            </text>
        ))}
    </svg>
)

// the 8 px dot at a former word centre
const ProbeDot = ({ side }: { side: EdpSide }) => {
    const radius = EDP_GEOMETRY.DOT_DIAMETER_PX / 2
    const x = EDP_GEOMETRY.WORD_X_PX[side === "L" ? 0 : 1]
    return (
        <span
            className="absolute block rounded-full"
            style={{ left: x - radius, top: EDP_GEOMETRY.WORD_Y_PX - radius, width: EDP_GEOMETRY.DOT_DIAMETER_PX, height: EDP_GEOMETRY.DOT_DIAMETER_PX, background: EDP_GEOMETRY.INK }}
            data-edp-dot={side}
        />
    )
}

const SideWord = ({ side }: { side: EdpSide }) => (side === "L" ? <span>left</span> : <span>right</span>)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Two Words and a Dot</h3>
        {/* the specification's instruction (German: verbatim) */}
        <p className="font-medium">Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.</p>
        <p>Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.</p>
        <p>First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">8 practice trials, then 96 trials in 2 blocks</p>
    </div>
)

// a static example on the instructions page: the practice pair with the
// cross, then the dot at the left word's place (two tiles that wrap one
// above the other on narrow phones)
const PREVIEW_SCALE = 0.6
const PreviewComp = () => {
    const locale = useMaterialLocale("emotional_dot_probe")
    const material = getEdpMaterial(locale)
    const words = material.practice[0]
    const fieldStyle = (index: number): React.CSSProperties => ({ left: EDP_GEOMETRY.FIELD_LEFT_PX[index], top: EDP_GEOMETRY.FIELD_TOP_PX, width: EDP_GEOMETRY.FIELD_WIDTH_PX, height: EDP_GEOMETRY.FIELD_HEIGHT_PX })
    return (
        <div className="flex w-full max-w-md flex-wrap justify-center gap-3" aria-hidden="true">
            {(["words", "dot"] as const).map((kind) => (
                <div key={kind} className="flex flex-col items-center gap-1 text-center" style={{ width: STAGE_W * PREVIEW_SCALE }}>
                    <div style={{ width: STAGE_W * PREVIEW_SCALE, height: STAGE_H * PREVIEW_SCALE }}>
                        <div className="relative origin-top-left [forced-color-adjust:none]" style={{ ...STAGE_STYLE, transform: `scale(${PREVIEW_SCALE})` }}>
                            {kind === "words" ? <><FixationCross /><WordPair left={words.first} right={words.second} lang={material.language} /></> : <ProbeDot side="L" />}
                            {SIDES.map((side, index) => (
                                <span key={side} className="absolute flex items-center justify-center rounded-xl border-2 border-[#404040] bg-white text-base font-semibold text-[#1a1a1a]" style={fieldStyle(index)}><SideWord side={side} /></span>
                            ))}
                        </div>
                    </div>
                    <span className="text-xs text-muted-foreground">{kind === "words" ? "Two words" : "Then a dot: here on the left"}</span>
                </div>
            ))}
        </div>
    )
}

// --- runner ------------------------------------------------------------------------

interface Presented {
    display: EdpDisplay
    stage: EdpStage
    segment: EdpSegment
    // 0-based within the stage (main 0-95)
    index: number
}

// why the run paused, and whether that voided the trial on screen
interface Pause {
    reason: "hidden" | "geometry" | "notVisible"
    voided: boolean
}

// the practice feedback after a trial: "Correct" or the dot's side
interface Feedback {
    correct: boolean
    side: EdpSide
}

const RunnerComp = ({ runContext, onComplete }: { config: EmotionalDotProbeSettings; runContext?: TaskRunContext; onComplete: (records: EdpRecord[]) => void }) => {
    const locale = useMaterialLocale("emotional_dot_probe")
    const keyboardLikely = useKeyboardLikely()
    // the material language and the whole order of the run, frozen at its start
    const [plan] = useState(() => buildEmotionalDotProbePlan(drawSeed(), edpLanguage(locale)))
    const material = useMemo(() => materialOf(plan.language), [plan.language])
    const markerKey = repeatMarkerKey("emotional_dot_probe", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const keyGuard = useKeyPressGuard()
    const endTask = useEndTask()

    const [phase, setPhase] = useState<Phase>("START")
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    const [step, setStep] = useState<Step | null>(null)
    const [feedback, setFeedback] = useState<Feedback | null>(null)
    const [pause, setPause] = useState<Pause>({ reason: "hidden", voided: true })
    const [segment, setSegment] = useState<EdpSegment>("practice")
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")

    const recordsRef = useRef<EdpRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    const earlyRef = useRef(0)
    const blursRef = useRef(0)
    const sequenceRef = useRef<FrameSequenceHandle<EdpSequenceStep> | null>(null)
    const segmentRef = useRef<EdpSegment>("practice")
    // what the preparation does: measure the frames (start of a part, or a
    // pause during the measurement), then the part's first trial or the next one
    const prepareRef = useRef<{ measure: boolean; then: "segment" | "next" | "same" }>({ measure: true, then: "segment" })
    // the view the run compares with outside a trial: the window width, the
    // pixel ratio, the pinch zoom and the orientation at the last button
    const layoutLockRef = useRef<StageSnapshot | null>(null)
    const layoutChangedRef = useRef<() => void>(() => undefined)
    const frameMsRef = useRef<Record<EdpSegment, number | null>>({ practice: null, block1: null, block2: null })
    const framePlanRef = useRef<EdpFramePlan>(framePlanFor(FALLBACK_FRAME_MS))
    const measurementsRef = useRef<EdpMeasurement[]>([])
    const armedAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const fixationRef = useRef<HTMLDivElement>(null)
    const wordsRef = useRef<HTMLDivElement>(null)
    const dotRef = useRef<HTMLDivElement>(null)
    const leftFieldRef = useRef<HTMLDivElement>(null)
    const rightFieldRef = useRef<HTMLDivElement>(null)
    const probeBoxRef = useRef<HTMLDivElement>(null)
    // an empty span in the words' font: the preparation waits for that font
    const fontProbeRef = useRef<HTMLSpanElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)
    const answerRef = useRef<(index: number, method: string, rtMs: number) => void>(() => undefined)
    const earlyPressRef = useRef<() => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))
    const onFieldAnswer = useCallback((index: number, method: string, _timeStamp: number, rtMs: number) => answerRef.current(index, method, rtMs), [])
    const onFieldEarly = useCallback(() => earlyPressRef.current(), [])
    const fields = useResponseFields({ keys: FIELD_KEYS, keyMode: "physicalAlso", keyGuard, onAnswer: onFieldAnswer, onEarly: onFieldEarly })

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + EDP_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + EDP_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    const hideLayers = useCallback(() => {
        for (const layer of [fixationRef.current, wordsRef.current, dotRef.current]) showLayer(layer, false)
        if (stageRef.current) stageRef.current.dataset.edpStep = ""
    }, [])

    // the room before a button: the stage with its status line, else the hint
    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeBoxRef.current
            if (!box) return
            setFit(fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, EDP_STAGE) ? "ok" : "tooSmall")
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

    const finish = useCallback((outcome: { skipped?: boolean; endedEarly?: boolean; abortPhase?: string | null }) => {
        sequenceRef.current?.stop()
        sequenceRef.current = null
        disarmGuard()
        fields.close()
        const end: EdpEndRecord = {
            kind: "end",
            skipped: outcome.skipped === true,
            endedEarly: outcome.endedEarly === true,
            abortPhase: outcome.endedEarly ? outcome.abortPhase ?? null : null,
            repeat,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            materialVersion: plan.materialVersion,
            language: plan.language,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            windowBlurs: blursRef.current,
            measurements: measurementsRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [disarmGuard, fields, go, plan, repeat])

    const startTrial = useCallback((trialStage: EdpStage, at: number) => {
        let display: EdpDisplay | null = null
        let trialSegment: EdpSegment = "practice"
        if (trialStage === "practice") {
            const item = plan.practice[at]
            if (item) display = practiceDisplay(item, material)
        } else {
            const block = at < EDP_STRUCTURE.TRIALS_PER_BLOCK ? 0 : 1
            const item = plan.blocks[block][at - block * EDP_STRUCTURE.TRIALS_PER_BLOCK]
            trialSegment = block === 0 ? "block1" : "block2"
            if (item) display = mainDisplay(item, material)
        }
        if (!display) return
        // the first main trial: the main words are shown from here on
        if (trialStage === "main" && at === 0) setRepeatMarker(markerKey)
        presentationRef.current += 1
        const presented: Presented = { display, stage: trialStage, segment: trialSegment, index: at }
        presentedRef.current = presented
        earlyRef.current = 0
        fields.close()
        hideLayers()
        setCurrent(presented)
        setFeedback(null)
        goStep(null)
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [fields, go, goStep, hideLayers, markerKey, material, plan])

    const startSegment = useCallback(() => {
        const currentSegment = segmentRef.current
        if (currentSegment === "practice") startTrial("practice", 0)
        else startTrial("main", SEGMENT_START[currentSegment])
    }, [startTrial])

    // the next trial, screen or the end, after a trial or a pause
    const advance = useCallback(() => {
        const presented = presentedRef.current
        if (!presented) return
        const next = presented.index + 1
        if (presented.stage === "practice") {
            if (next < EDP_STRUCTURE.PRACTICE_TRIALS) {
                startTrial("practice", next)
                return
            }
            // the frame's practice label goes off now
            reportPracticeEnded()
            go("MAIN_INTRO")
            return
        }
        if (next >= EDP_STRUCTURE.MAIN_TRIALS) {
            go("THANKS")
            return
        }
        if (next === EDP_STRUCTURE.TRIALS_PER_BLOCK) {
            go("BLOCK_PAUSE")
            return
        }
        startTrial("main", next)
    }, [go, startTrial])

    // one presentation ends: an answer, the time limit, or an interruption
    const finishTrial = useCallback((end: EdpTrialEnd) => {
        const presented = presentedRef.current
        if (!presented || answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current
        const sequence = sequenceRef.current
        sequence?.stop()
        sequenceRef.current = null
        disarmGuard()
        fields.close()
        hideLayers()
        const trial: EdpTrial = buildEmotionalDotProbeTrialRecord({
            display: presented.display,
            stage: presented.stage,
            segment: presented.segment,
            index: presented.index,
            end,
            frameMs: frameMsRef.current[presented.segment] ?? FALLBACK_FRAME_MS,
            frames: framePlanRef.current,
            log: sequence?.log() ?? { onsets: {}, intervals: {} },
            earlyPresses: earlyRef.current,
            timestampIso: new Date().toISOString()
        })
        recordsRef.current = [...recordsRef.current, trial]
        // the last trial for checks in the browser
        const root = rootRef.current
        if (root) {
            root.dataset.edpLastStatus = trial.status
            root.dataset.edpLastTechnical = trial.technical ?? "none"
            root.dataset.edpLastResponse = trial.response ?? "none"
            root.dataset.edpLastRt = trial.rtMs === null ? "" : String(trial.rtMs)
            root.dataset.edpLastWordMs = trial.wordMs === null ? "" : String(trial.wordMs)
            root.dataset.edpLastFixationMs = trial.fixationMs === null ? "" : String(trial.fixationMs)
            root.dataset.edpLastFrames = `${trial.fixationFrames ?? "x"},${trial.wordFrames ?? "x"}`
            root.dataset.edpLastEarly = String(trial.earlyPresses)
            root.dataset.edpLastInput = trial.inputMethod ?? "none"
            root.dataset.edpLastProbeInterval = trial.probeIntervalMs === null ? "" : String(trial.probeIntervalMs)
        }
        if (presented.stage === "main") {
            const done = recordsRef.current.filter((record) => !isEdpEndRecord(record) && record.stage === "main").length
            reportTaskProgress(done, EDP_STRUCTURE.MAIN_TRIALS)
        }
        if (end.kind === "technical") {
            // the interruption voided this trial; Continue goes on with the next one
            setPause({ reason: end.reason === "hidden" ? "hidden" : "geometry", voided: true })
            prepareRef.current = { measure: false, then: "next" }
            goStep(null)
            go("PAUSED")
            return
        }
        if (presented.stage === "practice") {
            // what the student did, whatever the frame check said
            const correct = end.kind === "answer" && Math.round(end.rtMs) >= EDP_THRESHOLDS.MIN_RT_MS && Math.round(end.rtMs) <= EDP_THRESHOLDS.MAX_RT_MS && end.side === presented.display.probeSide
            setFeedback({ correct, side: presented.display.probeSide })
            goStep("feedback")
            return
        }
        // "No answer recorded" only after a timeout, then the empty interval
        goStep(trial.status === "timeout" ? "timeoutNote" : "iti")
    }, [disarmGuard, fields, go, goStep, hideLayers])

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
        const frameMs = frameMsRef.current[presented.segment] ?? FALLBACK_FRAME_MS
        const markStep = (id: EdpSequenceStep) => {
            stepRef.current = id
            stageElement.dataset.edpStep = id
        }
        const steps: FrameSequenceStep<EdpSequenceStep>[] = [
            {
                id: "fixation",
                frames: frames.fixation,
                enter: () => {
                    showLayer(fixationRef.current, true)
                    // from here to the answer the page and the stage must not change
                    armGuard({ element: stageElement, orientation: true })
                }
            },
            { id: "words", frames: frames.words, enter: () => showLayer(wordsRef.current, true) },
            {
                id: "probe",
                // one frame, so that the dot's first frame interval is logged
                frames: 1,
                enter: (timestamp) => {
                    // the words and the cross go on the frame that shows the dot
                    showLayer(wordsRef.current, false)
                    showLayer(fixationRef.current, false)
                    showLayer(dotRef.current, true)
                    fields.open(timestamp, { closesAt: timestamp + EDP_TIMING.RESPONSE_LIMIT_MS + 1 })
                }
            },
            { id: "hold", enter: () => undefined }
        ]
        sequenceRef.current = startSequence(steps, frameMs, (id) => {
            markStep(id)
            if (id === "probe") goStep("probe")
        })
        // a page hidden before the first frame: the trial is void (no frame
        // comes while it is hidden, so the sequence would only wait)
        if (document.hidden) {
            window.setTimeout(() => {
                if (document.hidden) finishTrial({ kind: "technical", reason: "hidden" })
            }, 0)
        }
    }, [presentation, armGuard, fields, finishTrial, goStep, startSequence])

    // the stage guard's report (from the fixation's onset to the answer)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        if (phaseRef.current !== "TRIAL" || answeredRef.current === presentationRef.current) return
        const now = stepRef.current
        if (now !== null && CRITICAL_STEPS.has(now)) finishTrial({ kind: "technical", reason: reason as EdpInterruption })
    }, [finishTrial])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // the answers (useResponseFields: the first fresh press after the dot's frame)
    const answer = useCallback((index: number, method: string, rtMs: number) => {
        if (phaseRef.current !== "TRIAL" || answeredRef.current === presentationRef.current) return
        const now = stepRef.current
        if (now !== "probe" && now !== "hold") return
        finishTrial({ kind: "answer", side: SIDES[index] ?? "L", rtMs, method: inputMethodOf(method) })
    }, [finishTrial])
    useEffect(() => {
        answerRef.current = answer
        earlyPressRef.current = () => {
            // presses during the cross and the words are ignored and counted
            if (phaseRef.current !== "TRIAL" || answeredRef.current === presentationRef.current) return
            const now = stepRef.current
            if (now === "fixation" || now === "words") earlyRef.current += 1
        }
    }, [answer])

    // A hidden page: during the preparation the run pauses (the frames are
    // measured again); from the fixation to the answer the trial is void
    // and the run pauses; after the answer it only pauses.
    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) return
            const now = phaseRef.current
            if (now === "PREPARE") {
                cancelMeasure()
                setPause({ reason: "hidden", voided: false })
                go("PAUSED")
                return
            }
            if (now !== "TRIAL") return
            if (answeredRef.current !== presentationRef.current) {
                finishTrial({ kind: "technical", reason: "hidden" })
                return
            }
            prepareRef.current = { measure: false, then: "next" }
            setFeedback(null)
            hideLayers()
            setPause({ reason: "hidden", voided: false })
            goStep(null)
            go("PAUSED")
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [cancelMeasure, finishTrial, go, goStep, hideLayers])

    // a window blur during a block is only counted
    useEffect(() => {
        const onBlur = () => {
            if (phaseRef.current === "TRIAL" && presentedRef.current?.stage === "main") blursRef.current += 1
        }
        window.addEventListener("blur", onBlur)
        return () => window.removeEventListener("blur", onBlur)
    }, [])

    // Another window width, orientation, zoom or pinch zoom outside the
    // critical window pauses without voiding anything (during the
    // preparation the frames are measured again); from the fixation's onset
    // to the answer the stage guard decides.
    const pauseForLayout = useCallback(() => {
        const now = phaseRef.current
        if (now === "PREPARE") {
            cancelMeasure()
        } else if (now === "TRIAL") {
            const answered = answeredRef.current === presentationRef.current
            const currentStep = stepRef.current
            if (!answered && currentStep !== null && CRITICAL_STEPS.has(currentStep)) return
            if (answered) {
                prepareRef.current = { measure: false, then: "next" }
            } else {
                // nothing of the trial was shown yet (no frame): the same
                // trial starts after the pause
                sequenceRef.current?.stop()
                sequenceRef.current = null
                disarmGuard()
                fields.close()
                prepareRef.current = { measure: false, then: "same" }
            }
        } else {
            return
        }
        setFeedback(null)
        hideLayers()
        setPause({ reason: "geometry", voided: false })
        goStep(null)
        go("PAUSED")
    }, [cancelMeasure, disarmGuard, fields, go, goStep, hideLayers])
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

    // the preparation before the practice, before each block and after a
    // pause: the stage and both answer areas fully into view (stageReveal),
    // then, at a part's start, the frame measurement (60 intervals)
    useEffect(() => {
        if (phase !== "PREPARE") return
        let cancelled = false
        const run = async () => {
            // the words' font (IBM Plex Mono comes with display: swap): a
            // fallback font would give other widths and cap heights
            if (fontProbeRef.current) await fontsReadyFor(fontProbeRef.current, [EDP_GEOMETRY.FONT_PX], 400)
            if (cancelled || phaseRef.current !== "PREPARE") return
            const stageElement = stageRef.current
            const visible = stageElement ? await waitForAreaVisible(stageElement, { also: [leftFieldRef.current, rightFieldRef.current] }) : false
            if (cancelled || phaseRef.current !== "PREPARE") return
            if (!visible) {
                if (document.hidden) return
                setPause({ reason: "notVisible", voided: false })
                go("PAUSED")
                return
            }
            const currentSegment = segmentRef.current
            if (prepareRef.current.measure) {
                let result = await measure()
                // a page hidden meanwhile gives no plausible median: once more
                if (!cancelled && result.frameMs === null) result = await measure()
                if (cancelled || phaseRef.current !== "PREPARE") return
                const frameMs = result.frameMs
                const framePlan = framePlanFor(frameMs ?? FALLBACK_FRAME_MS)
                const longIntervals = countLongIntervals(result.intervals, frameMs)
                measurementsRef.current = [...measurementsRef.current, {
                    segment: currentSegment,
                    frameMs: frameMs === null ? null : Number(frameMs.toFixed(3)),
                    refreshHz: frameMs === null ? null : Number((1000 / frameMs).toFixed(1)),
                    plan: framePlan,
                    longIntervals
                }]
                framePlanRef.current = framePlan
                frameMsRef.current = { ...frameMsRef.current, [currentSegment]: frameMs }
                const root = rootRef.current
                if (root) {
                    root.dataset.edpFrameMs = frameMs === null ? "" : frameMs.toFixed(3)
                    root.dataset.edpFramePlan = framePlanCode(framePlan)
                    root.dataset.edpLongIntervals = String(longIntervals)
                }
                prepareRef.current = { ...prepareRef.current, measure: false }
            }
            const then = prepareRef.current.then
            const presented = presentedRef.current
            if (then === "segment") startSegment()
            else if (then === "same" && presented) startTrial(presented.stage, presented.index)
            else advance()
        }
        void run()
        return () => {
            cancelled = true
            cancelMeasure()
        }
    }, [advance, cancelMeasure, go, measure, phase, startSegment, startTrial])

    // the time limit of the dot, from its frame-stamped onset
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "probe") return
        let timer = 0
        const onset = sequenceRef.current?.log().onsets.probe ?? performance.now()
        const arm = () => {
            const elapsed = performance.now() - onset
            if (elapsed >= EDP_TIMING.RESPONSE_LIMIT_MS) {
                finishTrial(document.hidden ? { kind: "technical", reason: "hidden" } : { kind: "timeout" })
                return
            }
            timer = window.setTimeout(arm, EDP_TIMING.RESPONSE_LIMIT_MS - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [finishTrial, phase, step])

    // the timers after an answer
    useEffect(() => {
        if (phase === "TRIAL" && (step === "feedback" || step === "timeoutNote")) {
            const timer = window.setTimeout(() => {
                if (phaseRef.current !== "TRIAL") return
                setFeedback(null)
                goStep("iti")
            }, step === "feedback" ? EDP_TIMING.FEEDBACK_MS : EDP_TIMING.TIMEOUT_NOTE_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "TRIAL" && step === "iti") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "TRIAL") advance()
            }, EDP_TIMING.ITI_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = window.setTimeout(() => finish({}), EDP_TIMING.THANKS_MS)
            return () => window.clearTimeout(timer)
        }
    }, [advance, finish, goStep, phase, step])

    // every keydown goes through the answer fields (the single caller of the
    // key-press guard); F and J answer only while the dot is open
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            fields.onKeyDown(event)
            if (phaseRef.current === "TRIAL" && SCROLL_KEYS.has(event.key)) event.preventDefault()
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [fields])

    // --- the buttons of the screens ---------------------------------------------

    const lockLayout = () => {
        layoutLockRef.current = currentView()
    }
    const beginSegment = (next: EdpSegment) => {
        if (!isArmed() || fit !== "ok" || endTask.state.open) return
        lockLayout()
        segmentRef.current = next
        setSegment(next)
        if (next !== "practice") reportTaskProgress(SEGMENT_START[next], EDP_STRUCTURE.MAIN_TRIALS)
        prepareRef.current = { measure: true, then: "segment" }
        go("PREPARE")
    }
    const onSkip = () => {
        if (!isArmed()) return
        finish({ skipped: true })
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || fit !== "ok" || endTask.state.open) return
        lockLayout()
        go("PREPARE")
    }
    // where the run ends when "End the task here" is confirmed
    const abortPhase = () => (phaseRef.current === "BLOCK_PAUSE" ? "blockPause" : `pause-${segmentRef.current}`)
    const onEndConfirm = () => {
        endTask.confirm()
        finish({ endedEarly: true, abortPhase: endTask.stateRef.current.phase })
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const display = current?.display ?? null
    const onStage = phase === "TRIAL" || phase === "PREPARE"
    const practiceStage = (phase === "TRIAL" && current?.stage === "practice")
        || ((phase === "PREPARE" || phase === "PAUSED") && segment === "practice")
    const fieldStyle = (index: number): React.CSSProperties => ({ left: EDP_GEOMETRY.FIELD_LEFT_PX[index], top: EDP_GEOMETRY.FIELD_TOP_PX, width: EDP_GEOMETRY.FIELD_WIDTH_PX, height: EDP_GEOMETRY.FIELD_HEIGHT_PX })
    const fieldPropsOf = (index: number): ResponseFieldProps => fields.fieldProps(index)

    // progress only between trials: during the preparation and after a
    // trial's answer (feedback, the timeout note, the interval)
    const betweenTrials = phase === "PREPARE" || (phase === "TRIAL" && (step === "feedback" || step === "timeoutNote" || step === "iti"))
    const statusLine = (
        <div role="status" className="flex h-5 items-center text-sm font-medium text-muted-foreground" data-edp-status="">
            {!betweenTrials
                ? null
                : phase === "PREPARE" || !current
                    ? <span>Get ready …</span>
                    : current.stage === "practice"
                        // one inline run: a flex item would drop the spaces at its edges
                        ? <span><span>Practice trial </span>{current.index + 1}<span> of 8</span></span>
                        : <span><span>Trial </span>{current.index + 1}<span> of 96</span></span>}
        </div>
    )

    const showFeedback = phase === "TRIAL" && step === "feedback" && feedback !== null
    const showTimeout = phase === "TRIAL" && step === "timeoutNote"
    const overlay = (showFeedback || showTimeout) && (
        <div className="pointer-events-none absolute inset-x-0 flex justify-center" style={{ top: EDP_GEOMETRY.WORD_Y_PX - 20 }} data-edp-overlay="">
            <div className="flex max-w-[280px] items-center rounded-xl bg-[#1f1f1f] px-4 py-2 text-center text-sm font-semibold leading-snug text-white" data-edp-message="">
                {showFeedback && feedback && (feedback.correct
                    ? <span data-edp-feedback="correct">Correct</span>
                    : feedback.side === "L"
                        ? <span data-edp-feedback="L">The dot was on the left.</span>
                        : <span data-edp-feedback="R">The dot was on the right.</span>)}
                {showTimeout && <span data-edp-timeout="">No answer recorded</span>}
            </div>
        </div>
    )

    const stage = (
        <div
            ref={stageRef}
            className="relative shrink-0 select-none overflow-hidden [forced-color-adjust:none]"
            style={STAGE_STYLE}
            data-edp-stage-box=""
            data-edp-probe={display?.probeSide}
            data-edp-congruent={display?.congruent === null || display === null ? undefined : display.congruent ? "yes" : "no"}
        >
            <span ref={fontProbeRef} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 font-mono" />
            <div ref={fixationRef} style={HIDDEN} aria-hidden="true" data-edp-layer="fixation"><FixationCross /></div>
            <div ref={wordsRef} style={HIDDEN} aria-hidden="true" data-edp-layer="words">
                {display && <WordPair left={display.leftWord} right={display.rightWord} lang={plan.language} />}
            </div>
            <div ref={dotRef} style={HIDDEN} aria-hidden="true" data-edp-layer="dot">
                {display && <ProbeDot side={display.probeSide} />}
            </div>
            {overlay}
            {/* the two answer areas: fixed in place for the whole run */}
            {SIDES.map((side, index) => (
                <div key={side} ref={index === 0 ? leftFieldRef : rightFieldRef} className="absolute" style={fieldStyle(index)} data-edp-field={side}>
                    <ResponseField {...fieldPropsOf(index)} label={<SideWord side={side} />} keyHint={KEY_HINTS[index]} showKeyHint={keyboardLikely} className="h-full w-full" />
                </div>
            ))}
        </div>
    )

    const endControl = (
        <EndTaskControl
            label={<span>End the task here</span>}
            question={<span>End the task here? Your answers so far are saved, but this round then gives no difference value.</span>}
            continueLabel={<span>Continue the task</span>}
            confirmLabel={<span>End the task</span>}
            state={endTask.state}
            onRequest={() => endTask.request(false, abortPhase())}
            onCancel={endTask.cancel}
            onConfirm={onEndConfirm}
            keyGuard={keyGuard}
            className="mt-2"
        />
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px field; a narrower one gets the
        // room notice (EDP_STAGE). The texts keep a padding of their own
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center gap-4 sm:mx-0 sm:w-full [@media(max-height:480px)]:gap-2"
            data-edp-phase={phase}
            data-edp-step={step ?? undefined}
            data-edp-stage={current?.stage}
            data-edp-index={current ? current.index + 1 : undefined}
            data-edp-segment={segment}
            data-edp-fit={fitEnabled ? fit : undefined}
            data-edp-seed={plan.seed}
            data-edp-language={plan.language}
            data-edp-repeat={repeat ? "yes" : "no"}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    {/* the specification's instruction and material note (German: verbatim) */}
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.</p>
                    <p className="text-base text-foreground/85">Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.</p>
                    <p className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm" data-edp-content-note="">Some words relate to fear, conflict and pain. You can skip the task.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("practice")} data-edp-start="">Start practice</Button>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-edp-skip="">Skip task</Button>
                    </div>
                </div>
            )}

            {onStage && (
                <div className="flex flex-col items-center gap-1.5" data-edp-area="">
                    {statusLine}
                    {stage}
                </div>
            )}
            {/* announced, not shown twice: the feedback and the timeout note */}
            <div role="status" aria-live="polite" className="sr-only" data-edp-live="">
                {showFeedback && feedback && (feedback.correct
                    ? <span>Correct</span>
                    : feedback.side === "L" ? <span>The dot was on the left.</span> : <span>The dot was on the right.</span>)}
                {showTimeout && <span>No answer recorded</span>}
            </div>

            {phase === "MAIN_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block1")} data-edp-start="">Start 96 trials</Button>}
                </div>
            )}

            {phase === "BLOCK_PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Short break. Continue when you are ready.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || endTask.state.open} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block2")} data-edp-continue="">Continue</Button>}
                    {endControl}
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-edp-paused={pause.reason} data-edp-voided={pause.voided ? "yes" : "no"}>
                    {/* "not counted" only when the pause voided the trial on screen */}
                    <p role="status" className="text-lg font-semibold">
                        {pause.reason === "notVisible"
                            ? "Make sure the grey field with both answer areas is fully visible, then continue."
                            : pause.reason === "geometry"
                                ? (pause.voided
                                    ? "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready."
                                    : "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.")
                                : (pause.voided
                                    ? "The task paused because the page was in the background. This trial is not counted. Continue when you are ready."
                                    : "The task paused because the page was in the background. Continue when you are ready.")}
                    </p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok" || endTask.state.open} onKeyDown={ignoreRepeat} onClick={onResume} data-edp-continue="">Continue</Button>}
                    {endControl}
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl px-2 text-center text-lg font-semibold">Done. Thank you.</p>
            )}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeBoxRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-edp-probe-box="" />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

function ms(value: number | null | undefined, signed = false): string {
    return typeof value === "number" && Number.isFinite(value) ? formatMetric(value, "", { signed }) : NO_VALUE
}

function percent(value: number | null | undefined): string {
    return typeof value === "number" && Number.isFinite(value) ? `${formatMetric(value)} %` : NO_VALUE
}

// the four combinations of the table, in the order of the summary strings
const CellName = ({ index }: { index: number }) => (
    index === 0
        ? <span>Emotional left, dot left</span>
        : index === 1
            ? <span>Emotional right, dot right</span>
            : index === 2
                ? <span>Emotional left, dot right</span>
                : <span>Emotional right, dot left</span>
)

const SummaryComp = ({ summary, shared }: { summary: EdpSummary; shared?: boolean }) => {
    const raw = summary as unknown as Record<string, unknown>
    const medians = edpParsePipe(summary.cellMedians, 4)
    const counts = edpParsePipe(summary.cellCounts, 4)
    const blockMedians = [edpBlockPipe(summary.cellMediansByBlock, 1, 4), edpBlockPipe(summary.cellMediansByBlock, 2, 4)]
    const hasD = typeof summary.dotProbeD === "number" && Number.isFinite(summary.dotProbeD)
    const hasBlocks = typeof summary.d1 === "number" && typeof summary.d2 === "number"
    const shownPerCell = EDP_CELLS.map(() => 0)
    for (const block of [1, 2] as const) {
        const plan = typeof raw[`trialPlan${block}`] === "string" ? (raw[`trialPlan${block}`] as string) : ""
        for (let index = 0; index * 3 + 3 <= plan.length; index++) {
            const code = plan.slice(index * 3, index * 3 + 3)
            const emoSide = code[1] === "R" ? "R" : "L"
            const probeSide = code[2] === "E" ? emoSide : emoSide === "L" ? "R" : "L"
            const cell = EDP_CELLS.indexOf(`e${emoSide}p${probeSide}` as (typeof EDP_CELLS)[number])
            if (cell >= 0) shownPerCell[cell] += 1
        }
    }
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Emotional dot probe: a methods demonstration</p>
            {summary.skipped ? (
                // "counted" only where the run is shared with a class (not on /try)
                <p className="text-sm leading-relaxed text-foreground/85" data-edp-personal="skipped"><span>You skipped the task.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : (
                <>
                    <p className="text-sm leading-relaxed text-foreground/85" data-edp-personal={summary.endedEarly ? "endedEarly" : hasD ? "valid" : "tooFew"}>
                        {summary.endedEarly
                            ? <span>You ended the task early. This round gives no difference value.</span>
                            : hasD
                                ? <><span>Your difference in this round:</span>{" "}<strong className="tabular-nums">{ms(summary.dotProbeD, true)}{" "}<span>ms</span></strong>{" "}<span>(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.</span></>
                                : <span>For the comparison, at least 16 valid correct answers are missing in one of the four combinations.</span>}
                    </p>
                    {/* the explanation of the two trial types, given only now */}
                    <p className="text-sm leading-relaxed text-foreground/85" data-edp-explanation="">
                        <span>One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.</span>
                    </p>
                    {!summary.endedEarly && summary.mainTrials > 0 && (
                        <>
                            <SummaryGrid>
                                <SummaryTile label="Difference" value={ms(summary.dotProbeD, true)} unit="ms" emphasis sub="incongruent minus congruent" />
                                <SummaryTile label="Block 1" value={ms(summary.d1, true)} unit="ms" sub="difference in block 1" />
                                <SummaryTile label="Block 2" value={ms(summary.d2, true)} unit="ms" sub="difference in block 2" />
                                <SummaryTile label="Correct answers" value={String(summary.correctCount)} sub={<><span>of</span> {summary.mainTrials}</>} />
                            </SummaryGrid>
                            {!hasBlocks && (
                                <p className="text-xs leading-relaxed text-muted-foreground" data-edp-block-empty=""><span>For both block values, at least 8 valid correct answers per combination and block are needed.</span></p>
                            )}
                            <p className="text-xs leading-relaxed text-muted-foreground" data-edp-table-caption="">
                                <span>Your median response time per combination (correct answers of 150 to 1500&nbsp;ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.</span>
                            </p>
                            <div className="-mt-2 overflow-x-auto">
                                <table className="w-full border-collapse text-sm" data-edp-cells="">
                                    <thead>
                                        <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                            <th scope="col" className="py-1.5 pr-2 font-medium">Combination</th>
                                            <th scope="col" className="py-1.5 pr-2 font-medium">Median</th>
                                            <th scope="col" className="py-1.5 pr-2 font-medium">Valid</th>
                                            <th scope="col" className="py-1.5 pr-2 font-medium">Block 1 (ms)</th>
                                            <th scope="col" className="py-1.5 font-medium">Block 2 (ms)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {EDP_CELLS.map((cell, index) => (
                                            <tr key={cell} className="border-b border-border/50" data-edp-cell-row={cell}>
                                                <th scope="row" className="py-1 pr-2 text-left font-medium">
                                                    <CellName index={index} />
                                                    <span className="block text-xs font-normal text-muted-foreground">{index < 2 ? <span>congruent</span> : <span>incongruent</span>}</span>
                                                </th>
                                                <td className="whitespace-nowrap py-1 pr-2 tabular-nums">{medians[index] === null ? NO_VALUE : `${ms(medians[index])} ms`}</td>
                                                <td className="whitespace-nowrap py-1 pr-2 tabular-nums">{`${counts[index] ?? NO_VALUE}/${shownPerCell[index]}`}</td>
                                                <td className="whitespace-nowrap py-1 pr-2 tabular-nums">{ms(blockMedians[0][index])}</td>
                                                <td className="whitespace-nowrap py-1 tabular-nums">{ms(blockMedians[1][index])}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <p className="text-xs leading-relaxed text-muted-foreground" data-edp-accuracy="">
                                <span>Correct answers when the dot was at the emotional word:</span>{" "}<strong className="tabular-nums">{percent(summary.accCongruentPct)}</strong><span>, at the neutral word:</span>{" "}<strong className="tabular-nums">{percent(summary.accIncongruentPct)}</strong><span>. Errors:</span>{" "}{summary.errorCount}<span>, no answer within 1.5 seconds:</span>{" "}{summary.timeoutCount}<span>, too early (under 150&nbsp;ms):</span>{" "}{summary.prematureCount}<span>, technically disturbed:</span>{" "}{summary.technicalCount}<span>.</span>
                            </p>
                        </>
                    )}
                    {shared && summary.endedEarly && <p className="text-sm text-foreground/85"><span>Your participation is counted.</span></p>}
                </>
            )}
        </div>
    )
}

export const emotionalDotProbeTask: TaskNode<EmotionalDotProbeSettings, EdpRecord, EdpSummary> = {
    taskName: "emotional_dot_probe",
    taskVersion: EMOTIONAL_DOT_PROBE_TASK_VERSION,
    displayName: "Two Words and a Dot",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeEmotionalDotProbeSummary(records),
    validateConfig: () => ({})
}
