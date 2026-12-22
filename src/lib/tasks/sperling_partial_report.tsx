"use client"
// Sperling partial report: cue delay, shown to students as "Letters at a
// Glance" (v0.16.8): after a fixation dot (500 ms) a 3 x 4 field of capital
// letters appears for a nominal 50 ms (a whole number of frames); a black
// arrow left of one row follows on the frame that hides the field
// (immediate cue) or 1,000 ms later (delayed cue) and stays for 200 ms; then
// the four answer positions stand in the field with the row named above
// them, and the student enters the row's letters left to right on the letter
// pad under the field (or the keyboard: the 18 letters in either case, ? for
// "Don't know", Backspace, Enter) and confirms within 8 s; at the limit the
// positions set so far count. 3 untimed examples (the field and the arrow
// stay visible while the row is entered, one per row), 6 practice trials
// with 1 s of feedback (the correct row, the answer under it, every position
// marked), then 36 trials in 3 blocks of 12 with self-ended pauses after 12
// and 24, no feedback.
//
// Presentation: before the practice and before each block the runner
// measures 60 frame intervals; below 50 frames per second the block does
// not start (the specification's sentence, "Turn off power-saving mode.",
// Try again or Skip today). The field lasts the nearest whole number of
// frames to 50 ms, the long blank and the cue their whole frames
// (useFrameTiming.ts); the layers (fixation dot, letters, arrow, answer
// positions) are rendered before the trial and shown and hidden inside the
// frame callbacks. A trial is technically invalid, never repeated, when the
// page is hidden from the fixation to the end of the answer, when the stage,
// the window width, the zoom, the pinch zoom or the orientation changes
// between the fixation and the end of the cue, or when a frame interval of
// the field or at the cue switch exceeds 1.5 median frames, the field's
// duration or the cue's onset misses its plan by more than a median frame
// (checked when the cue ends: the answer phase is then skipped). A hidden
// page shows the platform's pause text; every other invalid trial shows the
// specification's instability sentence before the run continues. A change
// of the view while the answer is due keeps the trial valid and marks it
// (validity r, R with the 8 s passed; the run pauses after the trial);
// between trials it pauses without voiding anything. The zoom
// and the pinch zoom are compared with the start of the block, so no later
// trial shows the letters at another size.
// v0.20.9 (a lecturer's report): three settings, the defaults the protocol above: the
// field's duration (50, 100, 150 or 200 ms, in whole frames), the time to
// answer (8, 12 or 16 s) and the letters per row (4, or 3: a 3 x 3 field,
// three answer positions, the same pad of 18 letters).
// Material, order, records and scoring: sperlingLogic.ts; the pad:
// LetterSlotPad.tsx and letterSlots.ts; numbers: taskMetadata.ts (SPR_*).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { fitStageLayout } from "@/lib/taskRoom"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { framesForDuration } from "./frameTiming"
import { LetterKeypad, LetterSlotRow } from "./LetterSlotPad"
import { backspaceSlot, DONT_KNOW, emptySlotState, enterSlotValue, selectSlot, slotsComplete, slotValueForKey, type SlotEntryState } from "./letterSlots"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import {
    buildSperlingPlan,
    buildSperlingTrialRecord,
    checkSperlingPresentation,
    columnsOf,
    computeSperlingSummary,
    isDefaultSperlingSettings,
    isSprEndRecord,
    refreshTooSlow,
    sperlingSettingsOf,
    rowRatesOf,
    showsEndedEarlyLine,
    sprParsePipe,
    sprTrialsByDelay,
    SPR_POOL,
    targetsOf,
    type SprEndRecord,
    type SprInputMethod,
    type SprItem,
    type SprMeasurement,
    type SprRecord,
    type SprRow,
    type SprSegment,
    type SprSequenceStep,
    type SprStage,
    type SprSummary,
    type SprTechnical,
    type SprTrialEnd
} from "./sperlingLogic"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { SPERLING_TASK_VERSION, SPR_DEFAULT_CONFIG, SPR_GEOMETRY, SPR_STAGE, SPR_STRUCTURE, SPR_TIMING, validateSperlingConfig, type SperlingSettings } from "./taskMetadata"
import { sperlingPreviewModel } from "./previewModels"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { fontsReadyFor } from "./useStageFit"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { currentOrientation, useStageGuard } from "./useStageGuard"

// assumed until a segment's frames are measured (the examples need none)
const FALLBACK_FRAME_MS = 1000 / 60

// --- the stage ---------------------------------------------------------------------

const STAGE_W = SPR_GEOMETRY.STAGE_WIDTH_PX
const STAGE_H = SPR_GEOMETRY.STAGE_HEIGHT_PX
const SPACING = SPR_GEOMETRY.SPACING_PX
const CENTRE_X = STAGE_W / 2
const CENTRE_Y = STAGE_H / 2
// the letter field's left edge (the first column's centre minus half a
// spacing) and the arrow's tip at least ARROW_GAP_PX left of it (v0.20.9:
// per row length, so the arrow of a 3 x 3 field keeps its gap)
const fieldLeft = (columns: number) => CENTRE_X - (columns / 2) * SPACING
const arrowTip = (columns: number) => fieldLeft(columns) - SPR_GEOMETRY.ARROW_GAP_PX
const STAGE_STYLE: React.CSSProperties = { width: STAGE_W, height: STAGE_H, background: SPR_GEOMETRY.BACKGROUND, color: SPR_GEOMETRY.INK }
// layers start hidden; the frame callbacks show and hide them (React never changes this again)
const HIDDEN: React.CSSProperties = { visibility: "hidden" }

export function cellCentre(position: number, columns: number = SPR_STRUCTURE.COLUMNS): { x: number; y: number } {
    const row = Math.floor(position / columns)
    const column = position % columns
    return {
        x: CENTRE_X + (column - (columns - 1) / 2) * SPACING,
        y: CENTRE_Y + (row - (SPR_STRUCTURE.ROWS - 1) / 2) * SPACING
    }
}

// the 12 (or 9) letters, each centred on its grid point (32 px, 40 px apart)
const LetterField = ({ letters }: { letters: string }) => (
    <>
        {letters.split("").map((letter, position) => {
            const { x, y } = cellCentre(position, columnsOf(letters))
            return (
                <span
                    key={position}
                    className="absolute block text-center font-mono font-semibold"
                    style={{ left: x - SPACING / 2, top: y - SPACING / 2, width: SPACING, height: SPACING, lineHeight: `${SPACING}px`, fontSize: SPR_GEOMETRY.FONT_PX }}
                >
                    {letter}
                </span>
            )
        })}
    </>
)

// the black arrow pointing right, left of the queried row, its tip
// ARROW_GAP_PX before the field's left edge (it covers no letter)
const CueArrow = ({ row, columns = SPR_STRUCTURE.COLUMNS }: { row: SprRow; columns?: number }) => {
    const y = cellCentre(row * columns, columns).y
    const length = SPR_GEOMETRY.ARROW_LENGTH_PX
    const height = SPR_GEOMETRY.ARROW_HEIGHT_PX
    return (
        <svg
            className="absolute block"
            style={{ left: arrowTip(columns) - length, top: y - height / 2 }}
            width={length}
            height={height}
            viewBox={`0 0 ${length} ${height}`}
            aria-hidden="true"
            focusable="false"
            data-spr-arrow-row={row}
        >
            <path d={`M0 ${height / 2 - 3} H${length - 11} V1 L${length} ${height / 2} L${length - 11} ${height - 1} V${height / 2 + 3} H0 Z`} fill={SPR_GEOMETRY.INK} />
        </svg>
    )
}

const RowName = ({ row }: { row: SprRow }) => (
    row === 0 ? <span>Top row</span> : row === 1 ? <span>Middle row</span> : <span>Bottom row</span>
)

// v0.20.9: "four" or "three" letters, as whole words in both languages
const RowLetters = ({ count }: { count: number }) => (count === 3 ? <span>three letters</span> : <span>four letters</span>)

const InstructionsComp = ({ config }: { config: SperlingSettings }) => {
    const settings = validateSperlingConfig(config)
    return (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Letters at a Glance</h3>
        <p><span>Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its</span> <RowLetters count={settings.rowLength} /> <span>from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to</span> {settings.answerSeconds} <span>seconds for this.</span></p>
        <p>Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.</p>
        <p>First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">3 examples, 6 practice trials, then 36 trials in 3 blocks</p>
    </div>
    )
}

// a static picture of a field with the arrow at the middle row (in
// miniature); v0.21.0: with the session's settings (Letters per Row 3: the
// 3 x 3 field, else 3 x 4), the same box either way
const PREVIEW_SCALE = 0.75
export const SPR_PREVIEW_SIZE = { width: Math.round(STAGE_W * PREVIEW_SCALE), height: Math.round(STAGE_H * PREVIEW_SCALE) }
const PreviewComp = ({ config }: { config?: SperlingSettings }) => {
    const { letters, columns } = sperlingPreviewModel(config)
    return (
        <div className="flex w-full max-w-sm justify-center" aria-hidden="true" data-spr-preview={columns}>
            <div style={{ width: STAGE_W * PREVIEW_SCALE, height: STAGE_H * PREVIEW_SCALE }}>
                <div className="relative origin-top-left [forced-color-adjust:none]" style={{ ...STAGE_STYLE, transform: `scale(${PREVIEW_SCALE})` }}>
                    <LetterField letters={letters} />
                    <CueArrow row={1} columns={columns} />
                </div>
            </div>
        </div>
    )
}

// --- runner -------------------------------------------------------------------------

type Step = SprSequenceStep | "feedback" | "iti" | "exampleFeedback"
type Phase = "START" | "EXAMPLE" | "PRACTICE_INTRO" | "MEASURE" | "SLOW" | "TRIAL" | "MAIN_INTRO" | "BLOCK_PAUSE" | "PAUSED" | "THANKS" | "COMPLETE"
type Layout = "portrait" | "landscape"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_INTRO", "MAIN_INTRO", "BLOCK_PAUSE", "PAUSED", "SLOW"])
// screens that check the room before their button (the layout of the next block)
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_INTRO", "MAIN_INTRO", "BLOCK_PAUSE", "PAUSED", "SLOW"])
// from the fixation to the end of the cue a change of the view voids the trial
const GUARDED_STEPS: ReadonlySet<Step> = new Set<Step>(["fixation", "field", "blank", "cue"])
// keys that would scroll the page: never while a trial is on screen (a
// focused button keeps its Space)
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
const GEOMETRY_CAUSES: ReadonlySet<SprTechnical> = new Set<SprTechnical>(["width", "zoom", "pinch", "orientation", "stage"])

// the block of a segment (0-based; the practice counts as before block 1)
const SPR_SEGMENTS_INDEX: Record<SprSegment, number> = { practice: 0, block1: 0, block2: 1, block3: 2 }

interface Presented {
    item: SprItem
    stage: SprStage
    index: number
}

// why the run paused: the page in the background (the platform's text), the
// specification's instability sentence after a trial voided by the view or
// the timing, or a change of the view that voided nothing
interface Pause {
    reason: "hidden" | "unstable" | "geometry"
    voided: boolean
}

type Announcement =
    | { kind: "row"; row: SprRow }
    | { kind: "slot"; index: number; value: string }
    | { kind: "score"; score: number }
    | null

// the view as the stage guard records it: window width, pixel ratio, pinch zoom and orientation
function currentView(): StageSnapshot {
    return captureStage(window, { orientation: currentOrientation() })
}

// the pixel ratio (browser zoom, another screen) or the pinch zoom differs
// from the block's start: the letters would have another size on the
// screen, so Continue waits until they are back
function zoomMoved(locked: StageSnapshot): boolean {
    const now = currentView()
    return compareStage(locked, { ...locked, devicePixelRatio: now.devicePixelRatio, scale: now.scale }) !== null
}

// the layers of the stage and the pad, shown and hidden without React
function showLayer(layer: HTMLElement | null, visible: boolean) {
    if (layer) layer.style.visibility = visible ? "visible" : "hidden"
}

function resolutionQuery(locked: StageSnapshot | null): MediaQueryList | null {
    return locked && typeof window.matchMedia === "function" ? window.matchMedia(`(resolution: ${locked.devicePixelRatio}dppx)`) : null
}

const RunnerComp = ({ config, onComplete }: { config: SperlingSettings; onComplete: (records: SprRecord[]) => void }) => {
    const locale = useLocale()
    // v0.20.9: the session's settings (the stored config is clamped here)
    const fieldMsSetting = validateSperlingConfig(config).fieldMs
    const answerSeconds = validateSperlingConfig(config).answerSeconds
    const columns = validateSperlingConfig(config).rowLength
    const responseLimitMs = answerSeconds * 1000
    // the whole material and order of the run, from one seed (summary and CSV carry it)
    const [seed] = useState(drawSeed)
    const plan = useMemo(() => buildSperlingPlan(seed, columns), [seed, columns])
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const keyGuard = useKeyPressGuard()
    const keyboardLikely = useKeyboardLikely()

    const [phase, setPhase] = useState<Phase>("START")
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    const [step, setStep] = useState<Step | null>(null)
    const [entry, setEntry] = useState<SlotEntryState>(() => emptySlotState(columns))
    // after a practice trial: the correct row and the answer, position by position
    const [feedback, setFeedback] = useState<{ targets: string; answers: string[]; marks: number[] } | null>(null)
    // after an example: the marks under the positions
    const [exampleMarks, setExampleMarks] = useState<number[] | null>(null)
    const [announcement, setAnnouncement] = useState<Announcement>(null)
    const [pause, setPause] = useState<Pause>({ reason: "hidden", voided: true })
    const [segment, setSegment] = useState<SprSegment>("practice")
    const [layout, setLayout] = useState<Layout>("portrait")
    const [fit, setFit] = useState<{ status: "checking" | "ok" | "tooSmall"; layout: Layout | null }>({ status: "checking", layout: null })
    // the pause screen: the zoom or the pinch zoom is not back at the block's start
    const [zoomOff, setZoomOff] = useState(false)

    const recordsRef = useRef<SprRecord[]>([])
    // the state as the handlers, timers and frame callbacks must see it, at once
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    const entryRef = useRef<SlotEntryState>(emptySlotState(columns))
    const responseOnsetRef = useRef<number | null>(null)
    const respondedRef = useRef(false)
    const inputRef = useRef<{ key: boolean; pointer: boolean }>({ key: false, pointer: false })
    // the view changed while the answer was due: marked (validity r), and the run pauses after the trial
    const layoutInResponseRef = useRef(false)
    const sequenceRef = useRef<FrameSequenceHandle<SprSequenceStep> | null>(null)
    const segmentRef = useRef<SprSegment>("practice")
    // what Continue resumes: the next trial, the frame measurement, or the
    // same trial from its fixation (nothing of it was shown)
    const pausedFromRef = useRef<"trial" | "measure" | "restart">("trial")
    // the view of the block: the window width and the orientation at the
    // last button, the pixel ratio and the pinch zoom at the block's start
    const layoutLockRef = useRef<StageSnapshot | null>(null)
    const layoutChangedRef = useRef<() => void>(() => undefined)
    // the median frame per segment and the planned frames of the running one
    const frameMsRef = useRef<Record<SprSegment, number | null>>({ practice: null, block1: null, block2: null, block3: null })
    const framesRef = useRef({ field: 3, delay: 60, cue: 12 })
    const measurementsRef = useRef<SprMeasurement[]>([])
    const armedAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const fixationRef = useRef<HTMLDivElement>(null)
    const fieldRef = useRef<HTMLDivElement>(null)
    const arrowRef = useRef<HTMLDivElement>(null)
    const answerRef = useRef<HTMLDivElement>(null)
    const padRef = useRef<HTMLDivElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    // the stage with its status line and the pad: scrolled into view as a whole
    const areaRef = useRef<HTMLDivElement>(null)
    const revealRef = useRef(false)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const nextButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + SPR_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + SPR_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    const updateEntry = useCallback((next: SlotEntryState) => {
        entryRef.current = next
        setEntry(next)
    }, [])

    const revealArea = useCallback(() => {
        const reveal = () => (areaRef.current ?? stageRef.current)?.scrollIntoView({ block: "nearest" })
        reveal()
        window.setTimeout(reveal, 150)
    }, [])

    const hideLayers = useCallback(() => {
        for (const layer of [fixationRef.current, fieldRef.current, arrowRef.current, answerRef.current, padRef.current]) {
            if (layer) layer.style.visibility = "hidden"
        }
        if (stageRef.current) stageRef.current.dataset.sprStep = ""
    }, [])

    // the room before a button: the upright layout, else the landscape one, else the hint
    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const paused = phase === "PAUSED"
        const check = () => {
            const locked = paused ? layoutLockRef.current : null
            setZoomOff(locked !== null && zoomMoved(locked))
            const box = probeRef.current
            if (!box) return
            const fitted = fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, SPR_STAGE)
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
        const end: SprEndRecord = {
            kind: "end",
            skipped,
            slowDisplay,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            baseOrderImmediate: plan.baseOrders.immediate,
            baseOrderDelayed: plan.baseOrders.delayed,
            uiLanguage: locale,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            settings: { fieldMs: fieldMsSetting, answerSeconds, rowLength: columns },
            measurements: measurementsRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [answerSeconds, columns, fieldMsSetting, go, locale, plan])

    const startTrial = useCallback((trialStage: SprStage, at: number) => {
        const item = trialStage === "example" ? plan.examples[at] : trialStage === "practice" ? plan.practice[at] : plan.main[at]
        if (!item) return
        presentationRef.current += 1
        const presented = { item, stage: trialStage, index: at }
        presentedRef.current = presented
        responseOnsetRef.current = null
        respondedRef.current = false
        inputRef.current = { key: false, pointer: false }
        layoutInResponseRef.current = false
        hideLayers()
        updateEntry(emptySlotState(columns))
        setCurrent(presented)
        setFeedback(null)
        setExampleMarks(null)
        setAnnouncement(null)
        goStep(null)
        go(trialStage === "example" ? "EXAMPLE" : "TRIAL")
        setPresentation(presentationRef.current)
    }, [columns, go, goStep, hideLayers, plan, updateEntry])

    // the next trial, screen or the end, after a trial or a pause
    const advance = useCallback(() => {
        const presented = presentedRef.current
        if (!presented) return
        const next = presented.index + 1
        if (presented.stage === "example") {
            if (next < SPR_STRUCTURE.EXAMPLES) startTrial("example", next)
            else go("PRACTICE_INTRO")
            return
        }
        if (presented.stage === "practice") {
            if (next < SPR_STRUCTURE.PRACTICE_TRIALS) {
                startTrial("practice", next)
                return
            }
            // the frame's practice label goes off now
            reportPracticeEnded()
            go("MAIN_INTRO")
            return
        }
        if (next >= SPR_STRUCTURE.MAIN_TRIALS) {
            go("THANKS")
            return
        }
        if (next % SPR_STRUCTURE.TRIALS_PER_BLOCK === 0) {
            go("BLOCK_PAUSE")
            return
        }
        startTrial("main", next)
    }, [go, startTrial])

    // one trial ends: a confirmed row, the 8 s, or an interruption or timing fault
    const finishTrial = useCallback((end: SprTrialEnd) => {
        const presented = presentedRef.current
        if (!presented || answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current
        const now = performance.now()
        const sequence = sequenceRef.current
        sequence?.stop()
        sequenceRef.current = null
        disarmGuard()
        const { item, stage: trialStage, index: at } = presented
        const isExample = trialStage === "example"
        const frameMs = isExample ? null : (frameMsRef.current[segmentRef.current] ?? FALLBACK_FRAME_MS)
        const input = inputRef.current
        const inputMethod: SprInputMethod | null = input.key && input.pointer ? "mixed" : input.key ? "key" : input.pointer ? "pointer" : null
        // the record and its rules: sperlingLogic.ts (pure, tested)
        const trial = buildSperlingTrialRecord({
            item,
            stage: trialStage,
            index: at,
            end,
            answers: entryRef.current.slots,
            responded: respondedRef.current,
            responseOnsetMs: responseOnsetRef.current,
            endMs: now,
            frameMs,
            fieldFrames: isExample ? null : framesRef.current.field,
            delayFrames: isExample ? null : framesRef.current.delay,
            cueFrames: isExample ? null : framesRef.current.cue,
            log: sequence?.log() ?? { onsets: {}, intervals: {} },
            layoutChangedInResponse: layoutInResponseRef.current,
            inputMethod,
            timestampIso: new Date().toISOString(),
            responseLimitMs
        })
        recordsRef.current = [...recordsRef.current, trial]
        // the last trial's timing for checks in the browser
        const root = rootRef.current
        if (root && !isExample) {
            root.dataset.sprLastFieldFrames = String(trial.fieldFrames ?? "")
            root.dataset.sprLastFieldMs = String(trial.fieldMs ?? "")
            root.dataset.sprLastCueOnsetMs = String(trial.cueOnsetMs ?? "")
            root.dataset.sprLastFrameMs = String(trial.frameMs ?? "")
            root.dataset.sprLastTechnical = trial.technical ?? "none"
            root.dataset.sprLastAnswers = trial.answers.map((value) => (value === "" ? "_" : value)).join("")
        }
        if (trialStage === "main") {
            const done = recordsRef.current.filter((record) => !isSprEndRecord(record) && record.stage === "main").length
            reportTaskProgress(done, SPR_STRUCTURE.MAIN_TRIALS)
        }
        hideLayers()
        if (end.kind === "technical") {
            // the trial is void and never repeated: the platform's pause text
            // for a hidden page, the instability sentence otherwise
            pausedFromRef.current = "trial"
            setPause({ reason: end.reason === "hidden" ? "hidden" : "unstable", voided: true })
            setAnnouncement(null)
            goStep(null)
            go("PAUSED")
            return
        }
        if (isExample) {
            // the field stays for the comparison with the marks
            showLayer(fieldRef.current, true)
            showLayer(arrowRef.current, true)
            setExampleMarks(trial.slotScores)
            setAnnouncement({ kind: "score", score: trial.score })
            goStep("exampleFeedback")
            return
        }
        if (layoutInResponseRef.current) {
            // the view changed while the answer was due: the answer stays, the run pauses
            pausedFromRef.current = "trial"
            setPause({ reason: "geometry", voided: false })
            setAnnouncement(null)
            goStep(null)
            go("PAUSED")
            return
        }
        if (trialStage === "practice") {
            setFeedback({ targets: trial.targets, answers: trial.answers, marks: trial.slotScores })
            setAnnouncement({ kind: "score", score: trial.score })
            showLayer(answerRef.current, false)
            goStep("feedback")
            return
        }
        setAnnouncement(null)
        goStep("iti")
    }, [disarmGuard, go, goStep, hideLayers, responseLimitMs])

    // the answer phase begins (inside the frame callback of its first
    // frame): unless the field or the cue broke a timing rule, the answer
    // positions and the pad appear; from here a change of the view only marks the trial
    const beginResponse = useCallback((timestamp: number) => {
        const presented = presentedRef.current
        if (!presented) return
        if (presented.stage !== "example") {
            const frameMs = frameMsRef.current[segmentRef.current] ?? FALLBACK_FRAME_MS
            const check = checkSperlingPresentation({
                delay: presented.item.delay,
                frameMs,
                fieldFrames: framesRef.current.field,
                delayFrames: framesRef.current.delay,
                log: sequenceRef.current?.log() ?? { onsets: {}, intervals: {} }
            })
            if (check.fault) {
                finishTrial({ kind: "technical", reason: check.fault })
                return
            }
        }
        disarmGuard()
        respondedRef.current = true
        responseOnsetRef.current = timestamp
        showLayer(answerRef.current, true)
        showLayer(padRef.current, true)
        goStep("response")
        setAnnouncement({ kind: "row", row: presented.item.row })
    }, [disarmGuard, finishTrial, goStep])

    // the trial: the example at once, a timed trial at the screen's frames,
    // started once React has rendered its (hidden) layers
    useLayoutEffect(() => {
        if (presentation === 0) return
        const presented = presentedRef.current
        const stageElement = stageRef.current
        if (!presented || !stageElement) return
        if (presented.stage === "example") {
            // the field and the arrow stay visible while the row is entered
            showLayer(fieldRef.current, true)
            showLayer(arrowRef.current, true)
            stageElement.dataset.sprStep = "example"
            revealArea()
            beginResponse(performance.now())
            return
        }
        // a view that changed since the lock without an event: this trial
        // starts again after the pause, never at another size
        const locked = layoutLockRef.current
        if (locked && compareStage(locked, currentView()) !== null) {
            layoutChangedRef.current()
            return
        }
        const frameMs = frameMsRef.current[segmentRef.current] ?? FALLBACK_FRAME_MS
        const frames = framesRef.current
        const delayed = presented.item.delay === "delayed"
        const markStep = (id: SprSequenceStep) => {
            stepRef.current = id
            stageElement.dataset.sprStep = id
        }
        const steps: FrameSequenceStep<SprSequenceStep>[] = [
            {
                id: "fixation",
                durationMs: SPR_TIMING.FIXATION_MS,
                enter: () => {
                    showLayer(fixationRef.current, true)
                    // from here to the end of the cue the stage must not change
                    armGuard({ element: stageElement, orientation: true })
                }
            },
            {
                id: "field",
                frames: frames.field,
                enter: () => {
                    showLayer(fixationRef.current, false)
                    showLayer(fieldRef.current, true)
                }
            },
            ...(delayed
                ? [{ id: "blank" as const, durationMs: frames.delay * frameMs, enter: () => showLayer(fieldRef.current, false) }]
                : []),
            {
                id: "cue",
                durationMs: frames.cue * frameMs,
                enter: () => {
                    // the immediate cue: on the frame that hides the field
                    showLayer(fieldRef.current, false)
                    showLayer(arrowRef.current, true)
                }
            },
            { id: "response", enter: () => showLayer(arrowRef.current, false) }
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

    // the stage guard's report (from the fixation to the end of the cue)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        if (phaseRef.current !== "TRIAL" || answeredRef.current === presentationRef.current) return
        const now = stepRef.current
        if (now !== null && GUARDED_STEPS.has(now)) finishTrial({ kind: "technical", reason })
    }, [finishTrial])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // A hidden page: during the frame measurement the run pauses (the
    // measurement runs again); from the fixation to the end of the answer the
    // trial is void and the run pauses; after the answer it only pauses.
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
            setAnnouncement(null)
            hideLayers()
            setPause({ reason: "hidden", voided: false })
            goStep(null)
            go("PAUSED")
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [cancelMeasure, finishTrial, go, goStep, hideLayers])

    // Another window width, orientation, zoom or pinch zoom: from the
    // fixation to the end of the cue the stage guard voids the trial; while
    // the answer is due it marks the trial (validity r; the run pauses after
    // the answer);
    // after the answer and during the frame measurement the run pauses
    // without voiding anything.
    const pauseForLayout = useCallback(() => {
        const now = phaseRef.current
        if (now === "MEASURE") {
            cancelMeasure()
            pausedFromRef.current = "measure"
        } else if (now === "TRIAL") {
            const answered = answeredRef.current === presentationRef.current
            const currentStep = stepRef.current
            if (!answered && currentStep === "response") {
                layoutInResponseRef.current = true
                return
            }
            if (!answered && currentStep !== null && GUARDED_STEPS.has(currentStep)) return
            if (answered) {
                pausedFromRef.current = "trial"
            } else {
                // nothing of the trial was shown yet: it starts again
                sequenceRef.current?.stop()
                sequenceRef.current = null
                disarmGuard()
                pausedFromRef.current = "restart"
            }
        } else {
            return
        }
        setFeedback(null)
        setAnnouncement(null)
        hideLayers()
        setPause({ reason: "geometry", voided: false })
        goStep(null)
        go("PAUSED")
    }, [cancelMeasure, disarmGuard, go, goStep, hideLayers])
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

    // the frame measurement before the practice and before each block; below
    // 50 frames per second the block does not start
    useEffect(() => {
        if (phase !== "MEASURE") return
        let cancelled = false
        revealArea()
        const begin = (frameMs: number) => {
            const currentSegment = segmentRef.current
            frameMsRef.current = { ...frameMsRef.current, [currentSegment]: frameMs }
            if (currentSegment === "practice") startTrial("practice", 0)
            else startTrial("main", SPR_SEGMENTS_INDEX[currentSegment] * SPR_STRUCTURE.TRIALS_PER_BLOCK)
        }
        const run = async () => {
            // the letters' font is loaded before the first field (display: swap)
            if (fieldRef.current) await fontsReadyFor(fieldRef.current, [SPR_GEOMETRY.FONT_PX], 600)
            if (cancelled) return
            let result = await measure()
            // a page hidden meanwhile gives no plausible median: once more
            if (!cancelled && result.frameMs === null) result = await measure()
            if (cancelled) return
            const frameMs = result.frameMs
            const usable = frameMs ?? FALLBACK_FRAME_MS
            const refused = refreshTooSlow(frameMs)
            const frames = {
                field: framesForDuration(fieldMsSetting, usable),
                delay: framesForDuration(SPR_TIMING.LONG_DELAY_MS, usable),
                cue: framesForDuration(SPR_TIMING.CUE_MS, usable)
            }
            measurementsRef.current = [...measurementsRef.current, {
                segment: segmentRef.current,
                frameMs: frameMs === null ? null : Number(frameMs.toFixed(3)),
                refreshHz: frameMs === null ? null : Number((1000 / frameMs).toFixed(1)),
                fieldFrames: frames.field,
                delayFrames: frames.delay,
                cueFrames: frames.cue,
                longIntervals: frameMs === null ? 0 : result.intervals.filter((value) => value > 1.5 * frameMs).length,
                refused
            }]
            const root = rootRef.current
            if (root) {
                root.dataset.sprFrameMs = frameMs === null ? "" : frameMs.toFixed(3)
                root.dataset.sprFieldFrames = String(frames.field)
            }
            if (refused || frameMs === null) {
                go("SLOW")
                return
            }
            framesRef.current = frames
            begin(frameMs)
        }
        void run()
        return () => {
            cancelled = true
            cancelMeasure()
        }
    }, [cancelMeasure, fieldMsSetting, go, measure, phase, revealArea, startTrial])

    // the 8 s (v0.20.9: the session's 8, 12 or 16 s) of the answer, from
    // its frame-stamped onset (the examples have none)
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "response") return
        let timer = 0
        const arm = () => {
            const onset = responseOnsetRef.current ?? performance.now()
            const elapsed = performance.now() - onset
            if (elapsed >= responseLimitMs) {
                finishTrial(document.hidden ? { kind: "technical", reason: "hidden" } : { kind: "deadline" })
                return
            }
            timer = window.setTimeout(arm, responseLimitMs - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [finishTrial, phase, responseLimitMs, step])

    // the timers after an answer
    useEffect(() => {
        if (phase === "TRIAL" && step === "feedback") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current !== "TRIAL") return
                setFeedback(null)
                goStep("iti")
            }, SPR_TIMING.FEEDBACK_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "TRIAL" && step === "iti") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "TRIAL") advance()
            }, SPR_TIMING.ITI_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = window.setTimeout(() => finish(false), SPR_TIMING.THANKS_MS)
            return () => window.clearTimeout(timer)
        }
    }, [advance, finish, goStep, phase, step])

    // the example's Next button takes the focus
    useEffect(() => {
        if (phase === "EXAMPLE" && step === "exampleFeedback") nextButtonRef.current?.focus({ preventScroll: true })
    }, [phase, step])

    // --- the answer ---------------------------------------------------------------

    const answering = useCallback(() => (phaseRef.current === "TRIAL" || phaseRef.current === "EXAMPLE") && stepRef.current === "response" && answeredRef.current !== presentationRef.current, [])

    const input = useCallback((value: string, method: "key" | "pointer") => {
        if (!answering()) return
        const state = entryRef.current
        const index = state.current
        inputRef.current = { ...inputRef.current, [method]: true }
        updateEntry(enterSlotValue(state, value))
        setAnnouncement({ kind: "slot", index, value })
    }, [answering, updateEntry])

    const backspace = useCallback(() => {
        if (!answering()) return
        const next = backspaceSlot(entryRef.current)
        updateEntry(next)
        setAnnouncement({ kind: "slot", index: next.current, value: "" })
    }, [answering, updateEntry])

    const select = useCallback((index: number) => {
        if (!answering()) return
        const next = selectSlot(entryRef.current, index)
        updateEntry(next)
        setAnnouncement({ kind: "slot", index: next.current, value: next.slots[next.current] })
    }, [answering, updateEntry])

    const confirm = useCallback(() => {
        if (!answering() || !slotsComplete(entryRef.current)) return
        finishTrial({ kind: "confirm" })
    }, [answering, finishTrial])

    // the physical keyboard: the 18 letters in either case, ? for Don't
    // know, Backspace, Enter (a button reached with Tab keeps its Enter);
    // only a new press counts, so a held key never enters twice
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            const fresh = keyGuard.keyDown(event)
            const now = phaseRef.current
            if (now !== "TRIAL" && now !== "EXAMPLE") return
            // a key of the pad or a screen button reached with Tab keeps its
            // Enter and Space; the answer positions do not (Enter confirms there)
            const onButton = event.target instanceof Element && event.target.closest("button") !== null && event.target.closest("[data-spr-slots]") === null
            if (SCROLL_KEYS.has(event.key) && !onButton) event.preventDefault()
            if (!answering()) return
            if (event.key === "Backspace") {
                event.preventDefault()
                if (fresh) backspace()
                return
            }
            if (event.key === "Enter") {
                if (onButton) return
                event.preventDefault()
                if (fresh) confirm()
                return
            }
            const value = slotValueForKey(event, SPR_POOL)
            if (value === null) return
            event.preventDefault()
            if (fresh) input(value, "key")
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [answering, backspace, confirm, input, keyGuard])

    // --- the buttons of the screens ---------------------------------------------

    // the layout of the room check, kept until the next screen's button;
    // keepZoom (Continue after a pause): the width and the orientation as they
    // are now, the pixel ratio and the pinch zoom of the block's start
    const lockLayout = (keepZoom: boolean) => {
        if (fit.layout) setLayout(fit.layout)
        const now = currentView()
        const locked = layoutLockRef.current
        layoutLockRef.current = keepZoom && locked ? { ...now, devicePixelRatio: locked.devicePixelRatio, scale: locked.scale } : now
    }
    const onStart = () => {
        if (!isArmed() || fit.status !== "ok") return
        lockLayout(false)
        startTrial("example", 0)
    }
    const onSkip = (slowDisplay = false) => {
        if (!isArmed()) return
        sequenceRef.current?.stop()
        sequenceRef.current = null
        disarmGuard()
        finish(true, slowDisplay)
    }
    const beginSegment = (next: SprSegment) => {
        if (!isArmed() || fit.status !== "ok") return
        lockLayout(false)
        segmentRef.current = next
        setSegment(next)
        if (next !== "practice") reportTaskProgress(SPR_SEGMENTS_INDEX[next] * SPR_STRUCTURE.TRIALS_PER_BLOCK, SPR_STRUCTURE.MAIN_TRIALS)
        go("MEASURE")
    }
    const onRetryMeasure = () => {
        if (!isArmed() || fit.status !== "ok") return
        lockLayout(false)
        go("MEASURE")
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || fit.status !== "ok") return
        const locked = layoutLockRef.current
        if (locked && zoomMoved(locked)) {
            // the letters would appear at another size than in this block so far
            setZoomOff(true)
            return
        }
        lockLayout(true)
        // the stage comes back after the pause screen: into view again
        revealRef.current = true
        if (pausedFromRef.current === "measure") {
            go("MEASURE")
            return
        }
        const presented = presentedRef.current
        if (pausedFromRef.current === "restart" && presented) {
            // nothing of the trial was shown: the same trial from its fixation
            startTrial(presented.stage, presented.index)
            return
        }
        advance()
    }
    const onExampleNext = () => {
        if (phaseRef.current !== "EXAMPLE" || stepRef.current !== "exampleFeedback") return
        advance()
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const item = current?.item ?? null
    const isExample = phase === "EXAMPLE"
    const onStage = phase === "TRIAL" || phase === "MEASURE" || isExample
    const practiceStage = isExample
        || (phase === "TRIAL" && current?.stage === "practice")
        || ((phase === "MEASURE" || phase === "PAUSED" || phase === "SLOW") && segment === "practice" && current?.stage !== "main")
    const responding = (phase === "TRIAL" || isExample) && step === "response"
    const landscape = layout === "landscape"
    const blockNumber = current && current.stage === "main" ? Math.floor(current.index / SPR_STRUCTURE.TRIALS_PER_BLOCK) + 1 : SPR_SEGMENTS_INDEX[segment] + 1

    const statusLine = (
        <div role="status" className="flex h-5 items-center text-sm font-medium text-muted-foreground" data-spr-status="">
            {phase === "MEASURE" || !current
                ? <span>Get ready …</span>
                : current.stage === "example"
                    // one inline run: a flex item would drop the spaces at its edges
                    ? <span><span>Example </span>{current.index + 1}<span> of 3</span></span>
                    : current.stage === "practice"
                        ? <span><span>Practice </span>{current.index + 1}<span> of 6</span></span>
                        : <span><span>Block </span>{blockNumber}<span> of 3</span><span> · </span><span>Trial </span>{current.index + 1}<span> of 36</span></span>}
        </div>
    )

    const slotRow = (marks: number[] | null, interactive: boolean, className?: string) => (
        <LetterSlotRow
            slots={entry.slots}
            current={entry.current}
            marks={marks}
            interactive={interactive}
            onSelect={select}
            groupLabel="Answer positions"
            positionLabel="Position "
            emptyText="empty"
            dontKnowText="Don’t know"
            correctText="right position"
            wrongText="not right"
            className={className}
        />
    )

    // the practice feedback inside the stage: the correct row, the answer under it, every position marked
    const feedbackOverlay = phase === "TRIAL" && step === "feedback" && feedback && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-[#EEEEEE] text-black" data-spr-feedback={feedback.marks.join("")}>
            <span className="text-xs font-semibold uppercase tracking-wide text-neutral-700">Correct row</span>
            <div className="flex gap-2">
                {feedback.targets.split("").map((letter, index) => (
                    <span key={index} className="flex h-9 w-[52px] items-center justify-center font-mono text-2xl font-semibold" data-spr-feedback-target={index}>{letter}</span>
                ))}
            </div>
            <span className="text-xs font-semibold uppercase tracking-wide text-neutral-700">Your answer</span>
            <div className="flex gap-2">
                {feedback.answers.map((value, index) => (
                    <span
                        key={index}
                        className={cn("relative flex h-9 w-[52px] items-center justify-center rounded-md border-2 bg-white font-mono text-2xl font-semibold", feedback.marks[index] === 1 ? "border-emerald-700" : "border-rose-700")}
                        data-spr-feedback-answer={index}
                    >
                        {value === "" ? <span aria-hidden="true" className="text-neutral-400">–</span> : value}
                        <span className={cn("absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white", feedback.marks[index] === 1 ? "bg-emerald-700" : "bg-rose-700")} aria-hidden="true">
                            {feedback.marks[index] === 1 ? "✓" : "✗"}
                        </span>
                    </span>
                ))}
            </div>
        </div>
    )

    const stage = (
        <div
            ref={stageRef}
            className="relative shrink-0 select-none overflow-hidden [forced-color-adjust:none]"
            style={STAGE_STYLE}
            data-spr-stage-box=""
            data-spr-row={item?.row}
            data-spr-delay={item?.delay}
            data-spr-targets={item ? targetsOf(item) : undefined}
            data-spr-letters={item?.letters}
        >
            {/* the 18 letters painted in the background colour: their glyphs
                are ready before the first brief field */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 block break-all font-mono font-semibold leading-none" style={{ fontSize: SPR_GEOMETRY.FONT_PX, color: SPR_GEOMETRY.BACKGROUND }} data-spr-warmup="">{SPR_POOL.join("")}</span>
            <div ref={fixationRef} style={HIDDEN} aria-hidden="true" data-spr-layer="fixation">
                <span
                    className="absolute block rounded-full"
                    style={{ left: CENTRE_X - SPR_GEOMETRY.FIXATION_RADIUS_PX, top: CENTRE_Y - SPR_GEOMETRY.FIXATION_RADIUS_PX, width: 2 * SPR_GEOMETRY.FIXATION_RADIUS_PX, height: 2 * SPR_GEOMETRY.FIXATION_RADIUS_PX, background: SPR_GEOMETRY.INK }}
                />
            </div>
            <div ref={fieldRef} className="font-mono" style={HIDDEN} aria-hidden="true" data-spr-layer="field">
                {item && <LetterField letters={item.letters} />}
            </div>
            <div ref={arrowRef} style={HIDDEN} aria-hidden="true" data-spr-layer="arrow">
                {item && <CueArrow row={item.row} columns={columnsOf(item.letters)} />}
            </div>
            {/* the answer phase of a timed trial: the row's name and the four
                positions in the field, where the letters were */}
            {!isExample && (
                <div ref={answerRef} className="absolute inset-0 flex flex-col items-center justify-center gap-3" style={HIDDEN} data-spr-layer="answer">
                    <p className="text-base font-bold text-black" data-spr-heading="">{item && <RowName row={item.row} />}</p>
                    {slotRow(null, responding)}
                </div>
            )}
            {feedbackOverlay}
        </div>
    )

    const keypad = (
        <LetterKeypad
            keypadRef={padRef}
            letters={SPR_POOL}
            enabled={responding}
            canConfirm={slotsComplete(entry)}
            showKeys={keyboardLikely}
            onLetter={(letter) => input(letter, "pointer")}
            onDontKnow={() => input(DONT_KNOW, "pointer")}
            onConfirm={confirm}
            padLabel="Letter pad"
            dontKnowLabel="Don’t know"
            confirmLabel="Confirm row"
            className="[visibility:hidden]"
        />
    )

    // the examples: the four positions under the stage (the field stays visible), and after the answer its marks
    const exampleRow = isExample && item && (
        <div className="flex w-[284px] flex-col items-center gap-1" data-spr-example-answer="">
            <p className="text-sm font-bold text-foreground"><RowName row={item.row} /></p>
            {slotRow(exampleMarks, step === "response")}
            {step === "exampleFeedback" && exampleMarks && (
                <div className="mt-1 flex flex-col items-center gap-2">
                    <p className="text-sm font-medium text-foreground/85" data-spr-example-score={exampleMarks.reduce((sum, value) => sum + value, 0)}>
                        <span>{exampleMarks.reduce((sum, value) => sum + value, 0)}</span>{columns === 3 ? <span> of 3 letters in the right position.</span> : <span> of 4 letters in the right position.</span>}
                    </p>
                    <Button ref={nextButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onExampleNext} data-spr-example-next="">Next</Button>
                </div>
            )}
        </div>
    )

    const skipButton = (
        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={() => onSkip(false)} data-spr-skip="">Skip task</Button>
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 316 px window offers the 284 px pad; a narrower one gets the
        // room notice (SPR_STAGE). The texts keep a padding of their own
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center gap-4 sm:mx-0 sm:w-full [@media(max-height:480px)]:gap-2"
            data-spr-phase={phase}
            data-spr-step={step ?? undefined}
            data-spr-stage={current?.stage}
            data-spr-index={current ? current.index + 1 : undefined}
            data-spr-layout={layout}
            data-spr-fit={fitEnabled ? (fit.status === "ok" ? fit.layout ?? undefined : fit.status) : undefined}
            data-spr-seed={plan.seed}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.</p>
                    <p className="text-sm text-foreground/85">First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.</p>
                    {/* only Start needs the room; skipping is always possible */}
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={onStart} data-spr-start="">Start the examples</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {isExample && item && (
                <div className="max-w-xl space-y-1 px-2 text-center text-sm leading-relaxed text-foreground/85" data-spr-example-text="">
                    <p className="font-semibold text-foreground">
                        {columns === 3
                            ? item.row === 0
                                ? "The arrow points to the top row. Enter its three letters from left to right, then confirm."
                                : item.row === 1
                                    ? "The arrow points to the middle row. Enter its three letters from left to right, then confirm."
                                    : "The arrow points to the bottom row. Enter its three letters from left to right, then confirm."
                            : item.row === 0
                                ? "The arrow points to the top row. Enter its four letters from left to right, then confirm."
                                : item.row === 1
                                    ? "The arrow points to the middle row. Enter its four letters from left to right, then confirm."
                                    : "The arrow points to the bottom row. Enter its four letters from left to right, then confirm."}
                    </p>
                    <p>In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.</p>
                </div>
            )}

            {onStage && (
                <div ref={areaRef} className={cn("flex", landscape ? "flex-row items-start gap-4" : "flex-col items-center gap-1.5")} data-spr-area="">
                    <div className="flex flex-col items-center gap-1.5">
                        {statusLine}
                        {stage}
                        {exampleRow}
                    </div>
                    <div className={cn(landscape ? "pt-[26px]" : "mt-1")}>{keypad}</div>
                </div>
            )}
            {/* announced, not shown twice: the queried row, every change of a position, the score */}
            <div role="status" aria-live="polite" className="sr-only" data-spr-live="">
                {announcement?.kind === "row" && <RowName row={announcement.row} />}
                {announcement?.kind === "slot" && (
                    <span>
                        <span>Position </span>{announcement.index + 1}<span>: </span>
                        {announcement.value === "" ? <span>empty</span> : announcement.value === DONT_KNOW ? <span>Don’t know</span> : announcement.value}
                    </span>
                )}
                {announcement?.kind === "score" && <span>{announcement.score}{columns === 3 ? <span> of 3 letters in the right position.</span> : <span> of 4 letters in the right position.</span>}</span>}
            </div>

            {phase === "PRACTICE_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.</p>
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("practice")} data-spr-start="">Start practice</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "MAIN_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.</p>
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment("block1")} data-spr-start="">Start</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "BLOCK_PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Short break. Continue when you are ready.</p>
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSegment(segment === "block1" ? "block2" : "block3")} data-spr-continue="">Continue</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "SLOW" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2" data-spr-slow="">
                    <p role="status" className="text-lg font-semibold [@media(max-height:480px)]:text-base">The brief display could not be shown reliably just now. Close other active windows or try the task on another device.</p>
                    <p className="text-base font-medium text-foreground/85">Turn off power-saving mode.</p>
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={onRetryMeasure} data-spr-retry="">Try again</Button>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={() => onSkip(true)} data-spr-skip-today="">Skip today</Button>
                    </div>
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-spr-paused={pause.reason} data-spr-voided={pause.voided ? "yes" : "no"}>
                    <p role="status" className="text-lg font-semibold">
                        {pause.reason === "unstable"
                            ? "The brief display could not be shown reliably just now. Close other active windows or try the task on another device."
                            : pause.reason === "geometry"
                                ? "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready."
                                : pause.voided
                                    ? "The task paused because the page was in the background. This trial is not counted. Continue when you are ready."
                                    : "The task paused because the page was in the background. Continue when you are ready."}
                    </p>
                    {zoomOff && <p className="text-base font-medium text-foreground/85" data-spr-zoom-off="">To continue, set the zoom back to how it was when this block began.</p>}
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok" || zoomOff} onKeyDown={ignoreRepeat} onClick={onResume} data-spr-continue="">Continue</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl px-2 text-center text-lg font-semibold">Done. The results can now be looked at together.</p>
            )}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-spr-probe="" />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

function percent(value: number | null | undefined): string {
    return typeof value === "number" && Number.isFinite(value) ? formatMetric(value) : NO_VALUE
}

const SummaryComp = ({ summary, shared }: { summary: SprSummary; shared?: boolean }) => {
    const raw = summary as unknown as Record<string, unknown>
    // v0.20.9: the settings of the run, named when they differ from the standard
    const settings = sperlingSettingsOf(raw)
    const rates = rowRatesOf(raw)
    const valid = sprParsePipe(summary.validByCell, 6)
    // the denominators: the main trials this run showed (fewer after an early end)
    const shown = sprTrialsByDelay(raw)
    const hasAdvantage = typeof summary.cueAdvantagePp === "number" && Number.isFinite(summary.cueAdvantagePp)
    const reason = summary.effectReason
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Sperling partial report: cue delay</p>
            {summary.skipped && reason !== "displayTooSlow" ? (
                // "counted" only where the run is shared with a class (not on /try)
                <p className="text-sm leading-relaxed text-foreground/85" data-spr-personal="skipped"><span>You skipped the task.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : (
                <>
                    <p className="text-sm leading-relaxed text-foreground/85" data-spr-personal={hasAdvantage ? "valid" : reason ?? "missing"}>
                        {hasAdvantage
                            ? <><span>Letters in the right position: with the immediate cue</span>{" "}<strong className="tabular-nums">{percent(summary.accImmediatePct)} %</strong><span>, with the cue after 1 second</span>{" "}<strong className="tabular-nums">{percent(summary.accDelayedPct)} %</strong><span>. Your difference:</span>{" "}<strong className="tabular-nums">{formatMetric(summary.cueAdvantagePp as number, "", { signed: true })}</strong>{" "}<span>points. The values describe this run only.</span></>
                            : reason === "displayTooSlow"
                                ? <span>The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.</span>
                                : <span>For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.</span>}
                        {/* the display check's sentence already says the task ended early */}
                        {showsEndedEarlyLine(summary) && <>{" "}<span>The task was ended early.</span></>}
                        {summary.skipped && shared && <>{" "}<span>Your participation is counted.</span></>}
                    </p>
                    {!summary.skipped && (
                        <>
                            <SummaryGrid>
                                <SummaryTile label="Advantage of the immediate cue" value={hasAdvantage ? formatMetric(summary.cueAdvantagePp as number, "", { signed: true }) : NO_VALUE} unit="points" emphasis sub="immediately minus after 1 second" />
                                <SummaryTile label="Cue immediately" value={percent(summary.accImmediatePct)} unit="%" sub={<><span>letters in the right position; valid trials</span> {summary.validImmediate ?? NO_VALUE}<span> of </span>{shown.immediate ?? NO_VALUE}</>} />
                                <SummaryTile label="Cue after 1 second" value={percent(summary.accDelayedPct)} unit="%" sub={<><span>letters in the right position; valid trials</span> {summary.validDelayed ?? NO_VALUE}<span> of </span>{shown.delayed ?? NO_VALUE}</>} />
                                <SummaryTile label="Technical failures" value={String(summary.invalidCount)} sub={<><span>of</span> {summary.mainTrials}</>} />
                            </SummaryGrid>
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-sm" data-spr-rows="">
                                    <caption className="pb-1 text-left text-xs text-muted-foreground">Letters in the right position per row (valid trials in brackets)</caption>
                                    <thead>
                                        <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                            <th scope="col" className="py-1.5 pr-3 font-medium">Row</th>
                                            <th scope="col" className="py-1.5 pr-3 font-medium">Cue immediately</th>
                                            <th scope="col" className="py-1.5 font-medium">Cue after 1 second</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {[0, 1, 2].map((row) => (
                                            <tr key={row} className="border-b border-border/50">
                                                <th scope="row" className="py-1 pr-3 text-left font-medium"><RowName row={row as SprRow} /></th>
                                                <td className="py-1 pr-3 tabular-nums">{rates[row] === null ? NO_VALUE : `${percent(rates[row])} %`} <span className="text-muted-foreground">({valid[row] ?? NO_VALUE})</span></td>
                                                <td className="py-1 tabular-nums">{rates[row + 3] === null ? NO_VALUE : `${percent(rates[row + 3])} %`} <span className="text-muted-foreground">({valid[row + 3] ?? NO_VALUE})</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {!isDefaultSperlingSettings(settings) && (
                                <p className="text-xs leading-relaxed text-muted-foreground" data-spr-settings="">
                                    <span>Settings of this run: letters shown for</span> {settings.fieldMs} <span>ms;</span> {settings.rowLength} <span>letters per row;</span> {settings.answerSeconds} <span>seconds to answer.</span>
                                </p>
                            )}
                            <p className="text-xs leading-relaxed text-muted-foreground" data-spr-counts="">
                                <span>Of your valid trials – deadline passed:</span> {summary.deadlineCount}<span>; all positions empty:</span> {summary.blankCount}<span>; empty positions:</span> {percent(summary.emptySlotPct)} <span>%; “Don’t know”:</span> {percent(summary.dontKnowSlotPct)} <span>%.</span>{" "}
                                <span>A letter counts only at its original position.</span>
                            </p>
                        </>
                    )}
                </>
            )}
        </div>
    )
}

export const sperlingPartialReportTask: TaskNode<SperlingSettings, SprRecord, SprSummary> = {
    taskName: "sperling_partial_report",
    taskVersion: SPERLING_TASK_VERSION,
    displayName: "Letters at a Glance",
    defaultConfig: SPR_DEFAULT_CONFIG,
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    previewSize: SPR_PREVIEW_SIZE,
    computeSummary: (records) => computeSperlingSummary(records),
    validateConfig: validateSperlingConfig
}
