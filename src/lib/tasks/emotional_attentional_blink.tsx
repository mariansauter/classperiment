"use client"
// Emotional attentional blink: second word target, shown to students as "Two
// Highlighted Words" (v0.18.3): after a fixation cross (400 ms) 18 upper-case
// words appear one after another in the middle of a fixed 320 x 240 CSS px
// grey field (#808080) at a nominal SOA of 100 ms (each word about 80 ms,
// then the empty field until the next), 16 black distractors and two white
// targets; T1 (a neutral household noun) at position 5, 6 or 7, T2
// (negative-emotional or neutral) 3 or 8 positions later. 200 ms after the
// stream the first question appears in place of the field (four T1 options
// in a 2 x 2 grid, digits 1-4, and "Don't know" in a fifth place below, digit
// 5), at most 3 s; then the second question in the same layout (also after
// a missed first one), at most 3 s; the first choice counts. 8 neutral
// practice trials with 800 ms of feedback (both targets and both own
// choices), then 48 trials in two blocks of 24 with a self-ended pause; no
// solution in the main part, a missed second question shows "No answer
// recorded" during the 300 ms before the next trial. "Trial k of 48" stands
// above the field only between trials.
//
// Presentation: before the practice and before each block the runner
// measures 60 frame intervals; below 50 frames per second the part does not
// start (Try again or Skip today); before block 2 many long intervals in the
// measurement, or at least a quarter of block 1 technically invalid, show a
// notice with Continue. The SOA and the word's time are whole frames (at
// least one empty frame per position, emotionalAttentionalBlinkLogic.ts
// framePlanFor); the fixation, the 18 word layers and both question pages
// are rendered before the trial and shown and hidden inside the frame
// callbacks (useFrameTiming.ts). A trial is technically invalid, never
// replaced in the main part, when the page is hidden from the fixation to
// the end of the second question (the run pauses), when the stage, the
// window width, the zoom, the pinch zoom or the orientation changes during
// the stream (the run pauses), or when a frame interval of the stream
// exceeds 1.5 median frames or a word's time, an SOA or the T1-T2 distance
// misses its plan by more than a median frame (no pause). A change of the
// view during the fixation starts the trial again after the pause; during
// the questions it pauses after the trial, the answers stay. An interrupted
// practice trial is shown again. A window blur is recorded only.
// Answers: only a new press of a digit 1-5 (top row or numeric keypad), or a
// press on an option, that begins while the question is open; presses from
// the fixation to the first question (a digit or a press on the field) and
// within 200 ms of the second question are discarded and counted, a key
// held from the first question never answers the second. The first word
// of the first main stream that is shown marks the device for the session
// run (repeatMarker.ts); from the start of the practice to the end the screen
// stays on where the browser allows it (screenWakeLock.ts). The device's
// language at the start decides the word list (German devices the German
// list "Emotion-T2 DE 1", every other locale the English one), frozen for
// the run. Material: emotionalAttentionalBlinkMaterials.ts; plan, records
// and scoring: emotionalAttentionalBlinkLogic.ts; numbers: taskMetadata.ts
// (EAB_*).
//
// The field on screen (Lane C's stageReveal, v0.18.0): the measurement
// before a part scrolls the status line and the field below the page's
// header (revealArea); before the first stream of the practice and of each
// block, and before the first stream after a pause or the irregular-display
// notice, the same scroll and then waitForAreaVisible on the field, which
// checks its four corners (two frames, before the stage guard is armed at
// the first word). The answer
// pages stand in the field's own box, so the box is the stage and the
// answer pad at once. A field that is not fully on screen pauses the run
// with its own notice ("... the grey field was not fully visible ...") and
// the same trial starts again after Continue; nothing of it was shown.
// A part starts only at the page's normal size: while the page is
// pinch-zoomed the buttons that start one (Start, Continue at the block
// pause and after the irregular-display notice, Try again) wait with a
// line asking to zoom out (emotionalAttentionalBlinkLogic.ts pinchZoomedIn),
// so the zoom a part locks is always one the field fits in and the student
// can find again; a pause in a part keeps asking for that zoom.
// The answer pad stays task-local (the option grid with "Don't know" in a
// fifth place under it, two question pages swapped in one box, a 200 ms arm
// of the second question): only a new press of a digit (the keyPressGuard)
// or a primary-button pointerdown on an option answers, from the question's
// stamped onset; a click answers only as an activation by assistive
// technology, by Lane C's rule (responseFieldsLogic.ts isAssistiveClick:
// detail 0, no pointer type, no pointer press on the pad since the last
// click), so the click that ends a tap never answers the second question.
import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { cn } from "@/lib/utils"
import {
    blankStep,
    buildEabTrialRecord,
    buildEmotionalAttentionalBlinkPlan,
    computeEmotionalAttentionalBlinkSummary,
    countLongIntervals,
    EAB_CELLS,
    eabParsePipe,
    framePlanFor,
    irregularDisplay,
    isEabEndRecord,
    pinchZoomedIn,
    refreshTooSlow,
    showsEndedEarlyLine,
    t2OverallPctOf,
    wordsOfTrial,
    wordStep,
    type EabCell,
    type EabEndRecord,
    type EabFramePlan,
    type EabInputMethod,
    type EabMeasurement,
    type EabQuestionEnd,
    type EabRecord,
    type EabSegment,
    type EabStage,
    type EabSummary,
    type EabTechnical,
    type EabTrial,
    type EabTrialPlan
} from "./emotionalAttentionalBlinkLogic"
import { EAB_MATERIALS, eabAllWords, eabLanguageOf } from "./emotionalAttentionalBlinkMaterials"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { isAssistiveClick } from "./responseFieldsLogic"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import { revealArea, waitForAreaVisible } from "./stageReveal"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { EAB_GEOMETRY, EAB_STAGE, EAB_STRUCTURE, EAB_TIMING, EMOTIONAL_ATTENTIONAL_BLINK_TASK_VERSION, type EmotionalAttentionalBlinkSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useStageFit } from "./useStageFit"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import { keyToken, type KeyLike } from "@/lib/keys"

// assumed until a segment's frames are measured
const FALLBACK_FRAME_MS = 1000 / 60
const STAGE_W = EAB_GEOMETRY.STAGE_WIDTH_PX
const STAGE_H = EAB_GEOMETRY.STAGE_HEIGHT_PX
const BOX_STYLE: React.CSSProperties = { width: STAGE_W, height: STAGE_H }
const STAGE_STYLE: React.CSSProperties = { background: EAB_GEOMETRY.BACKGROUND }
// layers and question pages start hidden; the frame callbacks and the
// answer handlers show and hide them (React never changes this again)
const HIDDEN: React.CSSProperties = { visibility: "hidden" }
// one font, weight and size for every stream word; both targets identical
const WORD_CLASS = "whitespace-nowrap font-sans font-semibold uppercase leading-none tracking-normal"
const WORD_STYLE: React.CSSProperties = { fontSize: EAB_GEOMETRY.WORD_PX, fontWeight: EAB_GEOMETRY.WORD_WEIGHT }
// every word of both lists for the fit check (one line at 28 px inside the field)
const ALL_WORDS = [...eabAllWords(EAB_MATERIALS.de), ...eabAllWords(EAB_MATERIALS.en)]
const FIT_SIZES = [EAB_GEOMETRY.WORD_PX] as const
// a word must leave 8 px on each side of the field
const WORD_MARGIN_PX = 8

type Phase = "START" | "MEASURE" | "SLOW" | "IRREGULAR" | "TRIAL" | "MAIN_INTRO" | "BLOCK_PAUSE" | "PAUSED" | "THANKS" | "COMPLETE"
// the React-side step of a trial (the frame-level step is on the stage's data-eab-frame)
type Step = "stream" | "question1" | "question2" | "feedback" | "timeoutNote" | "iti"
type Choice = number | "dontKnow"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "MAIN_INTRO", "BLOCK_PAUSE", "PAUSED", "SLOW", "IRREGULAR"])
// screens that check the room before their button
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "MAIN_INTRO", "BLOCK_PAUSE", "PAUSED", "SLOW", "IRREGULAR"])
// keys that would scroll the page: never while a trial is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// the interruptions that void a trial and pause the run
const PAUSING_TECHNICAL: ReadonlySet<EabTechnical> = new Set<EabTechnical>(["hidden", "width", "zoom", "pinch", "orientation", "stage"])
// the first main trial of a segment (0-based)
const BLOCK_START: Record<EabSegment, number> = { practice: 0, block1: 0, block2: EAB_STRUCTURE.TRIALS_PER_BLOCK }

function inputMethodOf(pointerType: string): EabInputMethod {
    if (pointerType === "touch") return "touch"
    if (pointerType === "pen") return "pen"
    return "mouse"
}

// the digit keys of the top row and of the numeric keypad (the physical key
// where the browser names it, else the character: keys.ts mode codeFirst):
// 1-4 the options, 5 "Don't know"
export function choiceForKey(event: KeyLike): Choice | null {
    const token = keyToken(event, { mode: "codeFirst" })
    const digit = token !== null && /^[1-5]$/.test(token) ? token : null
    if (digit === null) return null
    return digit === "5" ? "dontKnow" : Number(digit) - 1
}

// the frame steps inside the stream (and the empty field after it): a change
// of the view voids the trial there
function isCriticalFrame(step: string | null): boolean {
    return step !== null && (/^[wb]\d+$/.test(step) || step === "post")
}

// the view as the stage guard records it: window width, pixel ratio, pinch zoom and orientation
function currentView(): StageSnapshot {
    return captureStage(window, { orientation: currentOrientation() })
}

// the pixel ratio (browser zoom, another screen) or the pinch zoom differs
// from the block's start: the words would have another size on the screen,
// so Continue waits until they are back
function zoomMoved(locked: StageSnapshot): boolean {
    const now = currentView()
    return compareStage(locked, { ...locked, devicePixelRatio: now.devicePixelRatio, scale: now.scale }) !== null
}

function resolutionQuery(locked: StageSnapshot | null): MediaQueryList | null {
    return locked && typeof window.matchMedia === "function" ? window.matchMedia(`(resolution: ${locked.devicePixelRatio}dppx)`) : null
}

// the page is pinch-zoomed now (the screens' buttons that start a part wait)
function pinchedNow(): boolean {
    return typeof window !== "undefined" && pinchZoomedIn(window.visualViewport?.scale)
}
// a pinch zoom resizes the visual viewport (no window resize)
function subscribePinch(onChange: () => void): () => void {
    const viewport = window.visualViewport ?? null
    viewport?.addEventListener("resize", onChange)
    window.addEventListener("resize", onChange)
    return () => {
        viewport?.removeEventListener("resize", onChange)
        window.removeEventListener("resize", onChange)
    }
}
const notPinchedOnServer = () => false

function showLayer(layer: HTMLElement | null | undefined, visible: boolean) {
    if (layer) layer.style.visibility = visible ? "visible" : "hidden"
}

// --- the shapes -----------------------------------------------------------------------

// the fixation cross in the middle of the field
const FixationCross = () => {
    const arm = EAB_GEOMETRY.FIXATION_ARM_PX
    const stroke = EAB_GEOMETRY.FIXATION_STROKE_PX
    return (
        <span className="absolute left-1/2 top-1/2 block" style={{ width: 2 * arm, height: 2 * arm, marginLeft: -arm, marginTop: -arm }} aria-hidden="true">
            <span className="absolute left-0 block" style={{ top: arm - stroke / 2, width: 2 * arm, height: stroke, background: EAB_GEOMETRY.DISTRACTOR_INK }} />
            <span className="absolute top-0 block" style={{ left: arm - stroke / 2, width: stroke, height: 2 * arm, background: EAB_GEOMETRY.DISTRACTOR_INK }} />
        </span>
    )
}

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Two Highlighted Words</h3>
        {/* the specification's instruction (German: verbatim) */}
        <p className="font-medium">Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.</p>
        <p>Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.</p>
        <p>First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">8 practice trials, then 48 trials in 2 blocks</p>
    </div>
)

// a static example on the instructions page: the grey field in miniature
// with a black and a white word (the words of the device's list)
const PREVIEW_SCALE = 0.5
const PreviewComp = () => {
    const locale = useMaterialLocale("emotional_attentional_blink")
    const material = EAB_MATERIALS[eabLanguageOf(locale)]
    const language = material.language
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3" aria-hidden="true">
            <div className="flex flex-wrap justify-center gap-3">
                {([{ word: material.distractors[7], ink: EAB_GEOMETRY.DISTRACTOR_INK, kind: "black" }, { word: material.t1[0], ink: EAB_GEOMETRY.TARGET_INK, kind: "white" }] as const).map((entry) => (
                    <div key={entry.kind} className="flex flex-col items-center gap-1 text-center" style={{ width: STAGE_W * PREVIEW_SCALE }}>
                        <div style={{ width: STAGE_W * PREVIEW_SCALE, height: STAGE_H * PREVIEW_SCALE }}>
                            <div className="relative flex origin-top-left items-center justify-center [forced-color-adjust:none]" style={{ ...BOX_STYLE, ...STAGE_STYLE, transform: `scale(${PREVIEW_SCALE})` }}>
                                <span lang={language} className={WORD_CLASS} style={{ ...WORD_STYLE, color: entry.ink }}>{entry.word}</span>
                            </div>
                        </div>
                        <span className="text-xs text-muted-foreground">{entry.kind === "black" ? <span>Most words: black</span> : <span>The two words to remember: bright</span>}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

// --- runner -----------------------------------------------------------------------

interface Presented {
    plan: EabTrialPlan
    stage: EabStage
    index: number
}

// why the run paused, and what the pause did to the trial on screen
interface Pause {
    // "view": the field was not fully on screen before a stream (stageReveal)
    reason: "hidden" | "geometry" | "view"
    // "voided": a main trial is not counted; "again": a practice trial is shown again
    effect: "none" | "voided" | "again"
}

// the practice feedback: both targets and both own choices
interface Feedback {
    t1: string
    t2: string
    t1Choice: string | null
    t2Choice: string | null
}

const RunnerComp = ({ runContext, onComplete }: { config: EmotionalAttentionalBlinkSettings; runContext?: TaskRunContext; onComplete: (records: EabRecord[]) => void }) => {
    const locale = useMaterialLocale("emotional_attentional_blink")
    const keyboardLikely = useKeyboardLikely()
    const idPrefix = useId()
    // the word list of the run: the session's material language, else the
    // device's language, at the start, frozen (v0.25)
    const [language] = useState(() => eabLanguageOf(locale))
    const material = EAB_MATERIALS[language]
    // the whole plan of the run, from one seed (summary and CSV carry it)
    const [seed] = useState(drawSeed)
    const plan = useMemo(() => buildEmotionalAttentionalBlinkPlan(seed, language), [seed, language])
    const markerKey = repeatMarkerKey("emotional_attentional_blink", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const keyGuard = useKeyPressGuard()

    const [phase, setPhase] = useState<Phase>("START")
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    const [step, setStep] = useState<Step | null>(null)
    const [feedback, setFeedback] = useState<Feedback | null>(null)
    const [pause, setPause] = useState<Pause>({ reason: "hidden", effect: "none" })
    const [segment, setSegment] = useState<EabSegment>("practice")
    // the pause screen: the zoom or the pinch zoom is not back at the block's start
    const [zoomOff, setZoomOff] = useState(false)
    // the screens before a part: the page is pinch-zoomed (their button waits)
    const pinched = useSyncExternalStore(subscribePinch, pinchedNow, notPinchedOnServer)

    const recordsRef = useRef<EabRecord[]>([])
    // the state as the handlers, timers and frame callbacks must see it, at once
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | null>(null)
    const frameStepRef = useRef<string | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const finishedRef = useRef(0)
    // the open question (0 none, 1 the first, 2 the second), its accepted
    // presses from this time on, both onsets and both ends
    const questionRef = useRef<0 | 1 | 2>(0)
    const acceptFromRef = useRef(0)
    const firstOnsetRef = useRef<number | null>(null)
    const secondOnsetRef = useRef<number | null>(null)
    const firstEndRef = useRef<EabQuestionEnd>({ kind: "notAsked" })
    const secondEndRef = useRef<EabQuestionEnd>({ kind: "notAsked" })
    const earlyRef = useRef(0)
    // the device is marked once, at the first word of the first main stream
    // that is shown (a main trial voided before its first word marks nothing)
    const markedRef = useRef(false)
    const blurRef = useRef(0)
    // a change of the view during the questions: the run pauses after the trial
    const pendingPauseRef = useRef(false)
    const sequenceRef = useRef<FrameSequenceHandle<string> | null>(null)
    const segmentRef = useRef<EabSegment>("practice")
    // what Continue resumes: the next trial, the frame measurement, or the
    // same trial again (nothing of its stream was shown, or a practice trial)
    const pausedFromRef = useRef<"trial" | "measure" | "restart">("trial")
    const layoutLockRef = useRef<StageSnapshot | null>(null)
    const layoutChangedRef = useRef<() => void>(() => undefined)
    const frameMsRef = useRef<Record<EabSegment, number | null>>({ practice: null, block1: null, block2: null })
    const framePlanRef = useRef<EabFramePlan>(framePlanFor(FALLBACK_FRAME_MS))
    const measurementsRef = useRef<EabMeasurement[]>([])
    const armedAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const fixationRef = useRef<HTMLDivElement>(null)
    const layerRefs = useRef<Array<HTMLSpanElement | null>>([])
    const firstPageRef = useRef<HTMLDivElement>(null)
    const secondPageRef = useRef<HTMLDivElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    // the box of the field and of both question pages: revealed and checked
    // (stageReveal) before the first stream of a part and after a screen;
    // the area (the status line above it and the box) is scrolled in first
    const boxRef = useRef<HTMLDivElement>(null)
    const areaRef = useRef<HTMLDivElement>(null)
    const revealRef = useRef(false)
    // a primary pointer press on the pad (an option or the field) since the
    // last click inside the box: the click that ends it is not an answer
    const pointerPressedRef = useRef(false)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + EAB_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + EAB_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    const hideAll = useCallback(() => {
        showLayer(fixationRef.current, false)
        for (const layer of layerRefs.current) showLayer(layer, false)
        showLayer(firstPageRef.current, false)
        showLayer(secondPageRef.current, false)
        frameStepRef.current = null
        if (stageRef.current) stageRef.current.dataset.eabFrame = ""
    }, [])

    // the room before a button (the status line and the box fit, every word
    // of both lists on one line at 28 px in the loaded font)
    const fitEnabled = FIT_PHASES.has(phase)
    const stageFit = useStageFit(probeRef, { enabled: fitEnabled, texts: ALL_WORDS, sizesPx: FIT_SIZES, minStage: EAB_STAGE, paddingPx: 0, textClassName: WORD_CLASS })
    const fitStatus: "checking" | "ok" | "tooSmall" = stageFit.status === "checking"
        ? "checking"
        : stageFit.status === "fits" && (stageFit.measure?.widestPx ?? 0) <= STAGE_W - 2 * WORD_MARGIN_PX ? "ok" : "tooSmall"
    useEffect(() => {
        if (phase !== "PAUSED") return
        const check = () => {
            const locked = layoutLockRef.current
            setZoomOff(locked !== null && zoomMoved(locked))
        }
        check()
        const viewport = window.visualViewport ?? null
        const resolution = resolutionQuery(layoutLockRef.current)
        window.addEventListener("resize", check)
        viewport?.addEventListener("resize", check)
        resolution?.addEventListener("change", check)
        return () => {
            window.removeEventListener("resize", check)
            viewport?.removeEventListener("resize", check)
            resolution?.removeEventListener("change", check)
        }
    }, [phase])

    const screenButtonReady = fitEnabled && fitStatus === "ok" && !(phase === "PAUSED" ? zoomOff : pinched)
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, screenButtonReady])

    // the screen stays on from the practice to the end; asked again when the page comes back
    useEffect(() => {
        const onVisible = () => {
            if (!document.hidden) wakeLock.renew()
        }
        document.addEventListener("visibilitychange", onVisible)
        return () => document.removeEventListener("visibilitychange", onVisible)
    }, [wakeLock])
    useEffect(() => () => wakeLock.release(), [wakeLock])

    // window blurs while a trial runs: recorded only
    useEffect(() => {
        const onBlur = () => {
            if (phaseRef.current === "TRIAL") blurRef.current += 1
        }
        window.addEventListener("blur", onBlur)
        return () => window.removeEventListener("blur", onBlur)
    }, [])

    const finish = useCallback((skipped: boolean, slowDisplay = false) => {
        wakeLock.release()
        const end: EabEndRecord = {
            kind: "end",
            skipped,
            slowDisplay,
            repeat,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            language: plan.language,
            materialVersion: plan.materialVersion,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            blurCount: blurRef.current,
            measurements: measurementsRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, plan, repeat, wakeLock])

    const startTrial = useCallback((trialStage: EabStage, at: number) => {
        const trialPlan = trialStage === "practice" ? plan.practice[at] : plan.main[at]
        if (!trialPlan) return
        presentationRef.current += 1
        const presented = { plan: trialPlan, stage: trialStage, index: at }
        presentedRef.current = presented
        questionRef.current = 0
        acceptFromRef.current = Number.POSITIVE_INFINITY
        firstOnsetRef.current = null
        secondOnsetRef.current = null
        firstEndRef.current = { kind: "notAsked" }
        secondEndRef.current = { kind: "notAsked" }
        earlyRef.current = 0
        pendingPauseRef.current = false
        hideAll()
        setCurrent(presented)
        setFeedback(null)
        goStep("stream")
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [go, goStep, hideAll, plan])

    // the first trial of the measured part (its stream after the field's check)
    const startSegment = useCallback(() => {
        revealRef.current = true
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
            if (next < EAB_STRUCTURE.PRACTICE_TRIALS) {
                startTrial("practice", next)
                return
            }
            // the frame's practice label goes off now
            reportPracticeEnded()
            go("MAIN_INTRO")
            return
        }
        if (next >= EAB_STRUCTURE.MAIN_TRIALS) {
            go("THANKS")
            return
        }
        if (next === EAB_STRUCTURE.TRIALS_PER_BLOCK) {
            go("BLOCK_PAUSE")
            return
        }
        startTrial("main", next)
    }, [go, startTrial])

    // one trial ends: both questions answered (or missed), or an interruption
    const finishTrial = useCallback((end: { kind: "answered" } | { kind: "technical"; reason: Exclude<EabTechnical, "frameStall" | "wordDuration" | "soa" | "lagDistance"> }) => {
        const presented = presentedRef.current
        if (!presented || finishedRef.current === presentationRef.current) return
        finishedRef.current = presentationRef.current
        const sequence = sequenceRef.current
        sequence?.stop()
        sequenceRef.current = null
        disarmGuard()
        questionRef.current = 0
        hideAll()
        const { plan: trialPlan, stage: trialStage } = presented
        // the record and its rules: emotionalAttentionalBlinkLogic.ts (pure, tested)
        const trial: EabTrial = buildEabTrialRecord({
            plan: trialPlan,
            first: firstEndRef.current,
            second: secondEndRef.current,
            firstOnsetMs: firstOnsetRef.current,
            secondOnsetMs: secondOnsetRef.current,
            interruption: end.kind === "technical" ? end.reason : null,
            frameMs: frameMsRef.current[segmentRef.current] ?? FALLBACK_FRAME_MS,
            framePlan: framePlanRef.current,
            log: sequence?.log() ?? { onsets: {}, intervals: {} },
            earlyPresses: earlyRef.current,
            timestampIso: new Date().toISOString()
        })
        recordsRef.current = [...recordsRef.current, trial]
        // the last trial's facts for checks in the browser
        const root = rootRef.current
        if (root) {
            root.dataset.eabLastTechnical = trial.technical ?? "none"
            root.dataset.eabLastAnswers = `${trial.t1Answer}${trial.t2Answer}`
            root.dataset.eabLastSlots = `${trial.t1Slot + 1}${trial.t2Slot + 1}`
            root.dataset.eabLastCorrect = `${trial.t1Correct === null ? "x" : trial.t1Correct ? "1" : "0"}${trial.t2Correct === null ? "x" : trial.t2Correct ? "1" : "0"}`
            root.dataset.eabLastFrames = [trial.soaFrames, trial.wordFrames, trial.blankFrames].map((value) => (value === null ? "x" : String(value))).join(",")
            root.dataset.eabLastLagMs = String(trial.lagMs ?? "")
            root.dataset.eabLastPlannedLagMs = String(trial.plannedLagMs ?? "")
            root.dataset.eabLastStreamMs = String(trial.streamMs ?? "")
            root.dataset.eabLastLongest = String(trial.longestIntervalMs ?? "")
            root.dataset.eabLastEarly = String(trial.earlyPresses)
            root.dataset.eabLastInput = trial.inputMethod ?? "none"
            root.dataset.eabLastCategory = trial.category
            root.dataset.eabLastLag = String(trial.lag)
        }
        if (trialStage === "main") {
            const done = recordsRef.current.filter((record) => !isEabEndRecord(record) && record.stage === "main").length
            reportTaskProgress(done, EAB_STRUCTURE.MAIN_TRIALS)
        }
        if (end.kind === "technical" && PAUSING_TECHNICAL.has(end.reason)) {
            // the interruption voided this trial; a practice trial is shown again
            pausedFromRef.current = trialStage === "practice" ? "restart" : "trial"
            setPause({ reason: end.reason === "hidden" ? "hidden" : "geometry", effect: trialStage === "practice" ? "again" : "voided" })
            goStep(null)
            go("PAUSED")
            return
        }
        if (pendingPauseRef.current) {
            // the view changed during the questions: the answers stay
            pausedFromRef.current = "trial"
            setPause({ reason: "geometry", effect: "none" })
            goStep(null)
            go("PAUSED")
            return
        }
        if (trialStage === "practice") {
            // what the student chose, whatever the frame check said
            const words = wordsOfTrial(material, trialPlan)
            const chosen = (answer: EabQuestionEnd, options: string[]) => (answer.kind === "choice" ? options[answer.slot] : answer.kind === "dontKnow" ? "dontKnow" : null)
            setFeedback({ t1: words.t1, t2: words.t2, t1Choice: chosen(firstEndRef.current, words.t1Options), t2Choice: chosen(secondEndRef.current, words.t2Options) })
            goStep("feedback")
            return
        }
        // "No answer recorded" when the second question timed out
        goStep(trial.t2Answer === "t" ? "timeoutNote" : "iti")
    }, [disarmGuard, go, goStep, hideAll, material])

    // the second question opens (in the handler that closed the first, or at its limit)
    const openSecond = useCallback(() => {
        questionRef.current = 2
        showLayer(firstPageRef.current, false)
        showLayer(secondPageRef.current, true)
        const onset = performance.now()
        secondOnsetRef.current = onset
        acceptFromRef.current = onset + EAB_TIMING.SECOND_QUESTION_ARM_MS
        goStep("question2")
    }, [goStep])

    // the first question opens inside the frame callback of its first frame:
    // from here a change of the view only pauses after the trial
    const openFirst = useCallback((timestamp: number) => {
        disarmGuard()
        questionRef.current = 1
        firstOnsetRef.current = timestamp
        acceptFromRef.current = timestamp
        showLayer(firstPageRef.current, true)
        goStep("question1")
    }, [disarmGuard, goStep])

    // one answer per question, only while it is open; a press that began
    // before the question accepted it (even if it arrives later) is discarded
    const respond = useCallback((choice: Choice, method: EabInputMethod, timeStamp: number) => {
        if (phaseRef.current !== "TRIAL" || finishedRef.current === presentationRef.current) return
        const question = questionRef.current
        if (question === 0 || timeStamp < acceptFromRef.current) {
            earlyRef.current += 1
            return
        }
        const end: EabQuestionEnd = choice === "dontKnow" ? { kind: "dontKnow", atMs: timeStamp, method } : { kind: "choice", slot: choice, atMs: timeStamp, method }
        if (question === 1) {
            firstEndRef.current = end
            openSecond()
            return
        }
        secondEndRef.current = end
        finishTrial({ kind: "answered" })
    }, [finishTrial, openSecond])

    // the trial's frames: started once React has rendered its (hidden) layers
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
        const frameMs = frameMsRef.current[segmentRef.current] ?? FALLBACK_FRAME_MS
        const framePlan = framePlanRef.current
        const steps: FrameSequenceStep<string>[] = [
            { id: "fixation", durationMs: EAB_TIMING.FIXATION_MS, enter: () => showLayer(fixationRef.current, true) }
        ]
        for (let position = 1; position <= EAB_STRUCTURE.POSITIONS; position++) {
            const layerIndex = position - 1
            steps.push({
                id: wordStep(position),
                frames: framePlan.word,
                enter: () => {
                    if (position === 1) {
                        showLayer(fixationRef.current, false)
                        // from here to the first question the stage must not change
                        armGuard({ element: stageElement, orientation: true })
                    } else {
                        showLayer(layerRefs.current[layerIndex - 1], false)
                    }
                    showLayer(layerRefs.current[layerIndex], true)
                }
            })
            steps.push({ id: blankStep(position), frames: framePlan.blank, enter: () => showLayer(layerRefs.current[layerIndex], false) })
        }
        steps.push({ id: "post", durationMs: EAB_TIMING.POST_STREAM_MS, enter: () => showLayer(layerRefs.current[EAB_STRUCTURE.POSITIONS - 1], false) })
        steps.push({ id: "response", enter: () => undefined })
        const begin = () => {
            sequenceRef.current = startSequence(steps, frameMs, (id, timestamp) => {
                frameStepRef.current = id
                stageElement.dataset.eabFrame = id
                // the first exposure to the main words marks the device for the session run
                if (id === "w1" && presented.stage === "main" && !markedRef.current) {
                    markedRef.current = true
                    setRepeatMarker(markerKey)
                }
                if (id === "response") openFirst(timestamp)
            })
            // a page hidden before the first frame: the trial is void (no frame
            // comes while it is hidden, so the sequence would only wait)
            if (document.hidden) {
                window.setTimeout(() => {
                    if (document.hidden) finishTrial({ kind: "technical", reason: "hidden" })
                }, 0)
            }
        }
        if (!revealRef.current) {
            begin()
            return
        }
        // the first stream of a part or after a screen: the field (stage and
        // answer pages in one box) below the header and fully on screen,
        // checked at its four corners after two frames (Lane C's stageReveal),
        // before the fixation and before the stage guard is armed
        revealRef.current = false
        const box = boxRef.current
        if (areaRef.current) revealArea(areaRef.current, { prefer: box })
        let cancelled = false
        void (box ? waitForAreaVisible(box, { prefer: box }) : Promise.resolve(false)).then((visible) => {
            // unmounted, paused, interrupted or replaced meanwhile: nothing to start
            if (cancelled || phaseRef.current !== "TRIAL" || presentationRef.current !== presentation || finishedRef.current === presentation) return
            const root = rootRef.current
            if (root) {
                root.dataset.eabReveal = visible ? "visible" : document.hidden ? "hidden" : "notVisible"
                root.dataset.eabRevealAt = [root.dataset.eabRevealAt, `${presented.stage}:${presented.index + 1}:${visible ? "v" : "n"}`].filter(Boolean).join(",")
            }
            if (visible) {
                begin()
                return
            }
            if (document.hidden) {
                finishTrial({ kind: "technical", reason: "hidden" })
                return
            }
            // nothing of this trial was shown: the same trial again after the pause
            pausedFromRef.current = "restart"
            setPause({ reason: "view", effect: "none" })
            goStep(null)
            go("PAUSED")
        })
        return () => {
            cancelled = true
        }
    }, [presentation, armGuard, finishTrial, go, goStep, markerKey, openFirst, startSequence])

    // the stage guard's report (during the stream)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        if (phaseRef.current !== "TRIAL" || finishedRef.current === presentationRef.current) return
        if (isCriticalFrame(frameStepRef.current)) finishTrial({ kind: "technical", reason })
    }, [finishTrial])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // A hidden page: during the frame measurement the run pauses (the
    // measurement runs again); from the fixation to the end of the second
    // question the trial is void and the run pauses; after it only pauses.
    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) return
            const now = phaseRef.current
            if (now === "MEASURE") {
                cancelMeasure()
                pausedFromRef.current = "measure"
                setPause({ reason: "hidden", effect: "none" })
                go("PAUSED")
                return
            }
            if (now !== "TRIAL") return
            if (finishedRef.current !== presentationRef.current) {
                finishTrial({ kind: "technical", reason: "hidden" })
                return
            }
            pausedFromRef.current = "trial"
            setFeedback(null)
            hideAll()
            setPause({ reason: "hidden", effect: "none" })
            goStep(null)
            go("PAUSED")
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [cancelMeasure, finishTrial, go, goStep, hideAll])

    // Another window width, orientation, zoom or pinch zoom outside the
    // stream pauses without voiding anything (the frame measurement runs
    // again, a fixation starts again, the answers stay); during the stream
    // the stage guard decides.
    const pauseForLayout = useCallback(() => {
        const now = phaseRef.current
        if (now === "MEASURE") {
            cancelMeasure()
            pausedFromRef.current = "measure"
        } else if (now === "TRIAL") {
            const finished = finishedRef.current === presentationRef.current
            const frameStep = frameStepRef.current
            if (!finished && isCriticalFrame(frameStep)) return
            if (!finished && questionRef.current !== 0) {
                pendingPauseRef.current = true
                return
            }
            if (finished) {
                pausedFromRef.current = "trial"
            } else {
                // nothing of the trial's stream was shown: it starts again
                sequenceRef.current?.stop()
                sequenceRef.current = null
                disarmGuard()
                pausedFromRef.current = "restart"
            }
        } else {
            return
        }
        setFeedback(null)
        hideAll()
        setPause({ reason: "geometry", effect: "none" })
        goStep(null)
        go("PAUSED")
    }, [cancelMeasure, disarmGuard, go, goStep, hideAll])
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
    // below 50 frames per second the part does not start; before block 2 an
    // irregular display gets a notice first
    useEffect(() => {
        if (phase !== "MEASURE") return
        let cancelled = false
        // the status line ("Get ready ...") and the field below the header;
        // the check follows before the part's first stream
        const area = areaRef.current
        if (area) revealArea(area, { prefer: boxRef.current })
        const run = async () => {
            let result = await measure()
            // a page hidden meanwhile gives no plausible median: once more
            if (!cancelled && result.frameMs === null) result = await measure()
            if (cancelled) return
            const frameMs = result.frameMs
            const refused = refreshTooSlow(frameMs)
            const framePlan = framePlanFor(frameMs ?? FALLBACK_FRAME_MS)
            const longIntervals = countLongIntervals(result.intervals, frameMs)
            const currentSegment = segmentRef.current
            const blockOne = recordsRef.current.filter((record): record is EabTrial => !isEabEndRecord(record) && record.stage === "main" && record.block === 1)
            const irregular = !refused && currentSegment === "block2" && irregularDisplay(longIntervals, blockOne.length, blockOne.filter((record) => record.technical !== null).length)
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
                root.dataset.eabFrameMs = frameMs === null ? "" : frameMs.toFixed(3)
                root.dataset.eabFramePlan = [framePlan.soa, framePlan.word, framePlan.blank].join(",")
                root.dataset.eabLongIntervals = String(longIntervals)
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
    }, [cancelMeasure, go, measure, phase, startSegment])

    // the time limits of the two questions, from their onsets
    useEffect(() => {
        if (phase !== "TRIAL" || (step !== "question1" && step !== "question2")) return
        let timer = 0
        const arm = () => {
            const onset = (step === "question1" ? firstOnsetRef.current : secondOnsetRef.current) ?? performance.now()
            const elapsed = performance.now() - onset
            if (elapsed >= EAB_TIMING.RESPONSE_LIMIT_MS) {
                if (document.hidden) {
                    finishTrial({ kind: "technical", reason: "hidden" })
                    return
                }
                if (step === "question1") {
                    firstEndRef.current = { kind: "timeout" }
                    openSecond()
                } else {
                    secondEndRef.current = { kind: "timeout" }
                    finishTrial({ kind: "answered" })
                }
                return
            }
            timer = window.setTimeout(arm, EAB_TIMING.RESPONSE_LIMIT_MS - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [finishTrial, openSecond, phase, step])

    // the timers after the questions
    useEffect(() => {
        if (phase === "TRIAL" && step === "feedback") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current !== "TRIAL") return
                setFeedback(null)
                goStep("iti")
            }, EAB_TIMING.FEEDBACK_MS)
            return () => window.clearTimeout(timer)
        }
        // after a missed second question "No answer recorded" stands on the
        // field during the interval itself, then the next trial
        if (phase === "TRIAL" && (step === "iti" || step === "timeoutNote")) {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "TRIAL") advance()
            }, EAB_TIMING.ITI_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = window.setTimeout(() => finish(false), EAB_TIMING.THANKS_MS)
            return () => window.clearTimeout(timer)
        }
    }, [advance, finish, goStep, phase, step])

    // --- answers -------------------------------------------------------------------

    // the digits 1-5 (top row and numeric keypad): only a new press (a key
    // held from before must be released first)
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            const fresh = keyGuard.keyDown(event)
            if (phaseRef.current !== "TRIAL") return
            if (SCROLL_KEYS.has(event.key)) event.preventDefault()
            const choice = choiceForKey(event)
            if (choice === null) return
            event.preventDefault()
            if (!fresh) return
            respond(choice, "key", event.timeStamp)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [keyGuard, respond])

    // touch, pen and mouse answer on the press itself (no click delay); the
    // primary button only
    const onOptionPointerDown = (choice: Choice) => (event: React.PointerEvent<HTMLButtonElement>) => {
        if (event.button !== 0) return
        pointerPressedRef.current = true
        event.preventDefault()
        respond(choice, inputMethodOf(event.pointerType), event.timeStamp)
    }
    // a press on the field from the fixation to the first question (no
    // option is on screen) answers nothing; it is counted with the early
    // digits, as the touch user's early press
    const onStagePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0) return
        pointerPressedRef.current = true
        if (phaseRef.current !== "TRIAL" || finishedRef.current === presentationRef.current || questionRef.current !== 0) return
        earlyRef.current += 1
    }
    // a click answers only as an activation by assistive technology (Lane
    // C's rule): detail 0 alone is not enough, since Chromium gives a tap's
    // click detail 0 once its pointerdown was prevented, and that click lands
    // on the second question's option in the same place; the box's own click
    // handler (after this one) clears the press
    const onOptionClick = (choice: Choice) => (event: React.MouseEvent<HTMLButtonElement>) => {
        if (!isAssistiveClick(event.nativeEvent as MouseEvent & { pointerType?: unknown }, pointerPressedRef.current)) return
        // recorded as a key press, never as its own method (privacy audit 2026-11, the owner's decision)
        respond(choice, "key", performance.now())
    }
    const onBoxClick = () => {
        pointerPressedRef.current = false
    }
    // a long press opens no menu; a focused option never answers by Enter or Space
    const onOptionContextMenu = (event: React.MouseEvent<HTMLButtonElement>) => event.preventDefault()
    const onOptionKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === "Enter" || event.key === " ") event.preventDefault()
    }

    // --- the buttons of the screens ---------------------------------------------

    // the view the run compares with: the window width and the orientation
    // when a screen's button was pressed; keepZoom (Continue after a pause):
    // the pixel ratio and the pinch zoom of the block's start (the normal
    // size: the buttons that take a new lock wait while the page is pinch-zoomed)
    const lockLayout = (keepZoom: boolean) => {
        const now = currentView()
        const locked = layoutLockRef.current
        layoutLockRef.current = keepZoom && locked ? { ...now, devicePixelRatio: locked.devicePixelRatio, scale: locked.scale } : now
    }
    const beginSegment = (next: EabSegment) => {
        if (!isArmed() || fitStatus !== "ok" || pinchedNow()) return
        lockLayout(false)
        if (next === "practice") wakeLock.request()
        segmentRef.current = next
        setSegment(next)
        if (next !== "practice") reportTaskProgress(BLOCK_START[next], EAB_STRUCTURE.MAIN_TRIALS)
        go("MEASURE")
    }
    const onRetryMeasure = () => {
        if (!isArmed() || fitStatus !== "ok" || pinchedNow()) return
        lockLayout(false)
        go("MEASURE")
    }
    const onIrregularContinue = () => {
        if (!isArmed() || fitStatus !== "ok" || pinchedNow()) return
        lockLayout(false)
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
        if (!isArmed() || document.hidden || fitStatus !== "ok") return
        const locked = layoutLockRef.current
        if (locked && zoomMoved(locked)) {
            // the words would appear at another size than in this block so far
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
            // nothing of the stream was shown, or a practice trial: the same trial again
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

    const trialPlan = current?.plan ?? null
    const words = trialPlan ? wordsOfTrial(material, trialPlan) : null
    const onStage = phase === "TRIAL" || phase === "MEASURE"
    const practiceStage = (phase === "TRIAL" && current?.stage === "practice")
        || ((phase === "MEASURE" || phase === "PAUSED" || phase === "SLOW") && segment === "practice" && current?.stage !== "main")
    // progress only between trials: during the frame measurement and after a
    // trial's questions (feedback, the timeout note, the interval); while a
    // trial runs the line stays empty and keeps its height
    const betweenTrials = phase === "MEASURE" || (phase === "TRIAL" && (step === "feedback" || step === "timeoutNote" || step === "iti"))
    const statusLine = (
        <div role="status" className="flex h-5 items-center text-sm font-medium text-muted-foreground" data-eab-status="">
            {!betweenTrials
                ? null
                : phase === "MEASURE" || !current
                    ? <span>Get ready …</span>
                    : current.stage === "practice"
                        // one inline run: a flex item would drop the spaces at its edges
                        ? <span><span>Practice trial </span>{current.index + 1}<span> of 8</span></span>
                        : <span><span>Trial </span>{current.index + 1}<span> of 48</span></span>}
        </div>
    )

    const showFeedback = phase === "TRIAL" && step === "feedback" && feedback !== null
    const showTimeout = phase === "TRIAL" && step === "timeoutNote"
    const choiceText = (choice: string | null) => (choice === null ? <span>no answer</span> : choice === "dontKnow" ? <span>Don’t know</span> : <span lang={language}>{choice}</span>)

    // one question page: the prompt, four options in a 2 x 2 grid (1 top
    // left, 2 top right, 3 bottom left, 4 bottom right) and "Don't know"
    // below them in a fixed fifth place
    const questionPage = (which: 1 | 2, options: string[]) => (
        <div
            key={`q${which}-${presentation}`}
            ref={which === 1 ? firstPageRef : secondPageRef}
            role="group"
            aria-labelledby={`${idPrefix}-q${which}`}
            className="absolute inset-0 flex flex-col justify-center gap-2 bg-[#f4f4f4] px-2 py-2 text-[#1a1a1a]"
            style={HIDDEN}
            data-eab-question={which}
        >
            <p id={`${idPrefix}-q${which}`} className="text-center text-sm font-semibold leading-tight" data-eab-prompt={which}>
                {which === 1 ? <span>Which was the first bright word?</span> : <span>Which was the second bright word?</span>}
            </p>
            <div className="grid grid-cols-2 gap-2">
                {options.map((word, slot) => (
                    <button
                        key={slot}
                        type="button"
                        tabIndex={-1}
                        aria-keyshortcuts={String(slot + 1)}
                        className="relative flex h-[56px] touch-manipulation select-none items-center justify-center rounded-xl border-2 border-[#404040] bg-white px-2 text-[#1a1a1a] shadow-sm [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] active:bg-[#e8e8e8]"
                        onPointerDown={onOptionPointerDown(slot)}
                        onClick={onOptionClick(slot)}
                        onContextMenu={onOptionContextMenu}
                        onKeyDown={onOptionKeyDown}
                        data-eab-option={slot + 1}
                    >
                        <span lang={language} className="whitespace-nowrap font-sans font-semibold uppercase leading-none" style={{ fontSize: EAB_GEOMETRY.OPTION_PX }}>{word}</span>
                        {keyboardLikely && <kbd aria-hidden="true" className="absolute right-1.5 top-1 font-mono text-[11px] leading-none text-[#555555]">{slot + 1}</kbd>}
                    </button>
                ))}
            </div>
            <button
                type="button"
                tabIndex={-1}
                aria-keyshortcuts="5"
                className="relative flex h-[44px] w-full touch-manipulation select-none items-center justify-center rounded-xl border-2 border-[#404040] bg-white px-2 text-sm font-semibold text-[#1a1a1a] shadow-sm [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] active:bg-[#e8e8e8]"
                onPointerDown={onOptionPointerDown("dontKnow")}
                onClick={onOptionClick("dontKnow")}
                onContextMenu={onOptionContextMenu}
                onKeyDown={onOptionKeyDown}
                data-eab-dont-know=""
            >
                <span>Don’t know</span>
                {keyboardLikely && <kbd aria-hidden="true" className="absolute right-1.5 top-1 font-mono text-[11px] leading-none text-[#555555]">5</kbd>}
            </button>
        </div>
    )

    const box = (
        <div ref={boxRef} className="relative shrink-0 select-none overflow-hidden rounded-sm [forced-color-adjust:none]" style={BOX_STYLE} onClick={onBoxClick} data-eab-box="">
            <div
                ref={stageRef}
                className="absolute inset-0 overflow-hidden"
                style={STAGE_STYLE}
                onPointerDown={onStagePointerDown}
                data-eab-stage-box=""
                data-eab-category={trialPlan?.category}
                data-eab-lag={trialPlan?.lag}
                data-eab-t1-position={trialPlan?.t1Position}
            >
                {/* the glyphs of the list, invisible on the field (the first words never wait for a font) */}
                <span aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-0 block whitespace-normal break-all", WORD_CLASS)} style={{ ...WORD_STYLE, color: EAB_GEOMETRY.BACKGROUND }} data-eab-warmup="">{eabAllWords(material).join(" ")}</span>
                <div ref={fixationRef} className="absolute inset-0" style={HIDDEN} aria-hidden="true" data-eab-layer="fixation">
                    <FixationCross />
                </div>
                {words?.stream.map((entry, index) => (
                    <span
                        key={`${presentation}-${index}`}
                        ref={(element) => {
                            layerRefs.current[index] = element
                        }}
                        lang={language}
                        aria-hidden="true"
                        className={cn("absolute inset-0 flex items-center justify-center", WORD_CLASS)}
                        style={{ ...HIDDEN, ...WORD_STYLE, color: entry.kind === "D" ? EAB_GEOMETRY.DISTRACTOR_INK : EAB_GEOMETRY.TARGET_INK }}
                        data-eab-layer={index + 1}
                        data-eab-kind={entry.kind}
                    >
                        {entry.word}
                    </span>
                ))}
                {showTimeout && (
                    <div className="pointer-events-none absolute inset-x-0 top-[96px] flex justify-center" data-eab-overlay="">
                        <div className="rounded-xl bg-[#1f1f1f] px-4 py-2 text-center text-sm font-semibold text-white" data-eab-timeout="">No answer recorded</div>
                    </div>
                )}
            </div>
            {words && questionPage(1, words.t1Options)}
            {words && questionPage(2, words.t2Options)}
            {showFeedback && feedback && (
                <div className="absolute inset-0 flex flex-col items-stretch justify-center gap-3 bg-[#f4f4f4] px-4 py-3 text-[#1a1a1a]" data-eab-feedback="">
                    <div className="flex flex-col gap-0.5" data-eab-feedback-row="1">
                        <span className="text-xs font-semibold uppercase tracking-wide text-[#555555]">First bright word</span>
                        <span lang={language} className="font-sans text-xl font-semibold uppercase leading-tight">{feedback.t1}</span>
                        <span className="text-sm"><span>Your choice: </span>{choiceText(feedback.t1Choice)}</span>
                    </div>
                    <div className="flex flex-col gap-0.5" data-eab-feedback-row="2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-[#555555]">Second bright word</span>
                        <span lang={language} className="font-sans text-xl font-semibold uppercase leading-tight">{feedback.t2}</span>
                        <span className="text-sm"><span>Your choice: </span>{choiceText(feedback.t2Choice)}</span>
                    </div>
                </div>
            )}
        </div>
    )

    const skipButton = (
        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={() => onSkip(false)} data-eab-skip="">Skip task</Button>
    )
    const fitNotice = fitStatus === "tooSmall" && <StageFitNotice />
    // a part starts at the normal page size only (the pause screen asks for the block's zoom instead)
    const pinchNotice = pinched && fitStatus !== "tooSmall" && (
        <p className="text-base font-medium text-foreground/85" data-eab-pinch="">First zoom out to the normal page size, so that the whole grey field fits on the screen.</p>
    )
    const contentNote = (
        <p className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm" data-eab-content-note="">The task contains words about fear, conflicts and pain. You can skip it.</p>
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px field; a narrower one gets the
        // room notice (EAB_STAGE). The texts keep a padding of their own.
        // The room at the bottom keeps the task page's focus note (shown
        // for the rest of a session run after a hidden page; up to two
        // lines on a phone) below the field, its answer buttons and the
        // screens' buttons instead of over them
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center gap-4 pb-16 sm:mx-0 sm:w-full sm:pb-6 [@media(max-height:480px)]:gap-2"
            data-eab-phase={phase}
            data-eab-step={step ?? undefined}
            data-eab-stage={current?.stage}
            data-eab-index={current ? current.index + 1 : undefined}
            data-eab-segment={segment}
            data-eab-language={language}
            data-eab-material={plan.materialVersion}
            data-eab-fit={fitEnabled ? fitStatus : undefined}
            data-eab-seed={plan.seed}
            data-eab-repeat={repeat ? "yes" : "no"}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.</p>
                    {contentNote}
                    {/* only the start needs the room; skipping is always possible */}
                    {fitNotice}
                    {pinchNotice}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fitStatus !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fitStatus !== "ok" || pinched} onKeyDown={ignoreRepeat} onClick={() => beginSegment("practice")} data-eab-start="">Start 8 practice trials</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {onStage && (
                <div ref={areaRef} className="flex flex-col items-center gap-1.5" data-eab-area="">
                    {statusLine}
                    {box}
                </div>
            )}
            {/* announced, not shown twice: the feedback and the timeout note */}
            <div role="status" aria-live="polite" className="sr-only" data-eab-live="">
                {showFeedback && feedback && (
                    <span>
                        <span>First bright word: </span><span lang={language}>{feedback.t1}</span><span>. Your choice: </span>{choiceText(feedback.t1Choice)}<span>. </span>
                        <span>Second bright word: </span><span lang={language}>{feedback.t2}</span><span>. Your choice: </span>{choiceText(feedback.t2Choice)}<span>.</span>
                    </span>
                )}
                {showTimeout && <span>No answer recorded</span>}
            </div>

            {phase === "MAIN_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">The practice is over. 48 trials follow, with a short break after 24, now without the solution.</p>
                    {fitNotice}
                    {pinchNotice}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fitStatus !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fitStatus !== "ok" || pinched} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block1")} data-eab-start="">Start 48 trials</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "BLOCK_PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Short break. Continue when you are ready.</p>
                    {fitNotice}
                    {pinchNotice}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fitStatus !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fitStatus !== "ok" || pinched} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block2")} data-eab-continue="">Continue</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "SLOW" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2" data-eab-slow="">
                    <p role="status" className="text-lg font-semibold [@media(max-height:480px)]:text-base">The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.</p>
                    <p className="text-base font-medium text-foreground/85">Turn off power-saving mode.</p>
                    {fitNotice}
                    {pinchNotice}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fitStatus !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fitStatus !== "ok" || pinched} onKeyDown={ignoreRepeat} onClick={onRetryMeasure} data-eab-retry="">Try again</Button>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={() => onSkip(true)} data-eab-skip-today="">Skip today</Button>
                    </div>
                </div>
            )}

            {phase === "IRREGULAR" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2" data-eab-irregular="">
                    <p role="status" className="text-lg font-semibold [@media(max-height:480px)]:text-base">The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.</p>
                    <p className="text-base font-medium text-foreground/85">Continue when you are ready.</p>
                    {fitNotice}
                    {pinchNotice}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fitStatus !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fitStatus !== "ok" || pinched} onKeyDown={ignoreRepeat} onClick={onIrregularContinue} data-eab-continue="">Continue</Button>}
                    </div>
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-eab-paused={pause.reason} data-eab-effect={pause.effect}>
                    <p role="status" className="text-lg font-semibold">
                        {pause.reason === "view"
                            ? "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready."
                            : pause.reason === "geometry"
                                ? (pause.effect === "voided"
                                    ? "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready."
                                    : pause.effect === "again"
                                        ? "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready."
                                        : "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.")
                                : (pause.effect === "voided"
                                    ? "The task paused because the page was in the background. This trial is not counted. Continue when you are ready."
                                    : pause.effect === "again"
                                        ? "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready."
                                        : "The task paused because the page was in the background. Continue when you are ready.")}
                    </p>
                    {zoomOff && <p className="text-base font-medium text-foreground/85" data-eab-zoom-off="">To continue, set the zoom back to how it was when this block began.</p>}
                    {fitNotice}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fitStatus !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fitStatus !== "ok" || zoomOff} onKeyDown={ignoreRepeat} onClick={onResume} data-eab-continue="">Continue</Button>}
                    </div>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl px-2 text-center text-lg font-semibold">Done. Thank you.</p>
            )}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeRef} aria-hidden="true" className={cn("invisible h-0 w-full overflow-hidden", WORD_CLASS)} data-eab-probe="" />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

function percent(value: number | null | undefined): string {
    return typeof value === "number" && Number.isFinite(value) ? formatMetric(value) : NO_VALUE
}

function points(value: number | null | undefined): string {
    if (typeof value !== "number" || !Number.isFinite(value)) return NO_VALUE
    // unsigned zero: a value that rounds to zero shows no sign
    return Number(value.toFixed(1)) === 0 ? "0" : formatMetric(value, "", { signed: true })
}

const CellName = ({ cell }: { cell: EabCell }) => (
    cell === "E3"
        ? <span>Negative, Lag 3</span>
        : cell === "E8"
            ? <span>Negative, Lag 8</span>
            : cell === "N3"
                ? <span>Neutral, Lag 3</span>
                : <span>Neutral, Lag 8</span>
)

const T2G_OF: Record<EabCell, keyof EabSummary> = { E3: "t2gE3Pct", E8: "t2gE8Pct", N3: "t2gN3Pct", N8: "t2gN8Pct" }
const T1_OF: Record<EabCell, keyof EabSummary> = { E3: "t1E3Pct", E8: "t1E8Pct", N3: "t1N3Pct", N8: "t1N8Pct" }

const SummaryComp = ({ summary, shared }: { summary: EabSummary; shared?: boolean }) => {
    const raw = summary as unknown as Record<string, unknown>
    const t1Correct = eabParsePipe(summary.t1CorrectByCell, 4)
    const t2GivenT1 = eabParsePipe(summary.t2GivenT1ByCell, 4)
    const total = (key: keyof EabSummary) => eabParsePipe(summary[key], 4).reduce<number>((sum, value) => sum + (value ?? 0), 0)
    const evaluable = summary.evaluable === true && typeof summary.contrastLag3Pp === "number"
    const reason = summary.effectReason
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Emotional attentional blink: second word target</p>
            {summary.skipped && reason !== "displayTooSlow" ? (
                // "counted" only where the run is shared with a class (not on /try)
                <p className="text-sm leading-relaxed text-foreground/85" data-eab-personal="skipped"><span>You skipped the task.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : (
                <>
                    <p className="text-sm leading-relaxed text-foreground/85" data-eab-personal={evaluable ? "valid" : reason ?? "missing"}>
                        {evaluable
                            ? <><span>Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3</span>{" "}<strong className="tabular-nums">{points(summary.contrastLag3Pp)}</strong>{" "}<span>points, at Lag 8</span>{" "}<strong className="tabular-nums">{points(summary.contrastLag8Pp)}</strong>{" "}<span>points. The values describe this run only.</span></>
                            : reason === "displayTooSlow"
                                ? <span>The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.</span>
                                : <span>No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.</span>}
                        {showsEndedEarlyLine(summary) && <>{" "}<span>The task was ended early.</span></>}
                        {summary.skipped && shared && <>{" "}<span>Your participation is counted.</span></>}
                    </p>
                    {summary.mainTrials > 0 && (
                        <>
                            <SummaryGrid>
                                <SummaryTile label="Lag 3: negative − neutral" value={evaluable ? points(summary.contrastLag3Pp) : NO_VALUE} unit="points" emphasis sub="second word given a correct first word" />
                                <SummaryTile label="Lag 8: negative − neutral" value={evaluable ? points(summary.contrastLag8Pp) : NO_VALUE} unit="points" sub="second word given a correct first word" />
                                <SummaryTile label="Difference of the two" value={evaluable ? points(summary.interactionPp) : NO_VALUE} unit="points" sub="Lag 3 minus Lag 8" />
                                <SummaryTile label="Technical failures" value={String(summary.technicalCount)} sub={<><span>of</span> {summary.mainTrials}</>} />
                            </SummaryGrid>
                            {/* compact on a phone: short headers, the caption outside the table */}
                            <p className="text-xs leading-relaxed text-muted-foreground" data-eab-table-caption="">
                                <span>Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.</span>
                            </p>
                            <div className="-mt-2 overflow-x-auto">
                                <table className="w-full border-collapse text-xs sm:text-sm" data-eab-conditions="">
                                    <thead>
                                        <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                            <th scope="col" className="py-1.5 pr-2 font-medium">Condition</th>
                                            <th scope="col" className="py-1.5 pr-2 font-medium">2nd | 1st correct</th>
                                            <th scope="col" className="py-1.5 pr-2 font-medium">1st word</th>
                                            <th scope="col" className="py-1.5 font-medium">2nd word</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {EAB_CELLS.map((cell, index) => {
                                            const conditional = summary[T2G_OF[cell]] as number | null
                                            const firstWord = summary[T1_OF[cell]] as number | null
                                            const overall = t2OverallPctOf(raw, cell)
                                            return (
                                                <tr key={cell} className="border-b border-border/50" data-eab-condition-row={cell}>
                                                    <th scope="row" className="whitespace-nowrap py-1 pr-2 text-left font-medium"><CellName cell={cell} /></th>
                                                    {/* the count may break onto its own line at 390 px (v0.18.13) */}
                                                    <td className="py-1 pr-2 tabular-nums">
                                                        <span className="whitespace-nowrap">{conditional === null ? NO_VALUE : `${percent(conditional)} %`}</span>{" "}
                                                        <span className="whitespace-nowrap text-xs text-muted-foreground">({t2GivenT1[index] ?? NO_VALUE}/{t1Correct[index] ?? NO_VALUE})</span>
                                                    </td>
                                                    <td className="whitespace-nowrap py-1 pr-2 tabular-nums">{firstWord === null ? NO_VALUE : `${percent(firstWord)} %`}</td>
                                                    <td className="whitespace-nowrap py-1 tabular-nums">{overall === null ? NO_VALUE : `${percent(overall)} %`}</td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>
                            <p className="text-xs leading-relaxed text-muted-foreground" data-eab-counts="">
                                <span>“Don’t know”: first word</span>{" "}<span className="tabular-nums">{total("dontKnowT1ByCell")}</span><span>, second word</span>{" "}<span className="tabular-nums">{total("dontKnowT2ByCell")}</span><span>. No answer within 3&nbsp;s: first word</span>{" "}<span className="tabular-nums">{total("timeoutT1ByCell")}</span><span>, second word</span>{" "}<span className="tabular-nums">{total("timeoutT2ByCell")}</span><span>.</span>
                            </p>
                            <p className="text-xs leading-relaxed text-muted-foreground" data-eab-note="">
                                <span>With four options, guessing alone gives about 25&nbsp;% correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.</span>
                            </p>
                        </>
                    )}
                </>
            )}
        </div>
    )
}

export const emotionalAttentionalBlinkTask: TaskNode<EmotionalAttentionalBlinkSettings, EabRecord, EabSummary> = {
    taskName: "emotional_attentional_blink",
    taskVersion: EMOTIONAL_ATTENTIONAL_BLINK_TASK_VERSION,
    displayName: "Two Highlighted Words",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeEmotionalAttentionalBlinkSummary(records),
    validateConfig: () => ({})
}
