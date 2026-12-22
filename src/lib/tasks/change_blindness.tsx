"use client"
// Change blindness: the flicker paradigm with and without a blank, shown to
// students as "What Changes?" (v0.20.8). Fourteen flat everyday scenes drawn
// in code (changeBlindnessArt.ts) alternate with a version in which one
// object is missing: with the grey field (300 ms picture, 100 ms grey) or
// directly (400 ms per version). 2 practice pictures (p without, q with the
// grey field), then the 12 main scenes in a seeded order; the server decides
// which half runs with the grey field (sceneSet; /try draws it).
//
// The stage, top to bottom, at the run's frozen ladder width: the status row
// (24 px, progress), the message row (40 px, polite), the picture (three
// layers drawn beforehand: version A, version A' and the grey field; only
// their opacity changes, in the frame callbacks) and the action button
// ("Found it", "Confirm choice" or "Next picture", always at the same place).
//
// A picture: before it the stage and the button are scrolled fully into view
// (stageReveal.ts), then 600 ms grey ("pre"; the guards arm), then the
// alternation as timed steps (useFrameTiming.ts; the switching tolerance is
// the measured frame capped at 1000/24 ms: two blanks are never closer than
// 358 ms). The search ends with "Found it" (Space, Enter, the button), at
// the first frame 30 s after the first picture (not found) or technically:
// page hidden (h), window blur (b), window / zoom / orientation / picture
// changed (z), picture scrolled out of view for 400 ms (v), "End task" (e).
// After "Found it" the grid of 4 x 3 boxes over version A (one try), then
// the feedback with the change ringed. An interruption during "pre" restarts
// the same picture; during the search the picture is void and the next one
// follows after the pause (a practice picture comes again, at most 3 times).
// "End task" opens its dialog at once; during "pre" or the search the
// flicker stops first. The first main picture marks the device for this
// material (repeatMarker.ts, materialMarkerKey): later runs are repeats.
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { cn } from "@/lib/utils"
import { CHB_SCENES, changeBox, fieldBox, sceneHeightOf, type ChbSceneId } from "./changeBlindnessArt"
import {
    buildChbPlan,
    chbChangesShown,
    chbChooseWidth,
    chbFieldLabel,
    chbFirstVersionMs,
    chbFrameStats,
    chbMinBlankGap,
    chbMoveField,
    chbParseCounts,
    chbPictureSteps,
    chbSecondsParts,
    chbStepDurations,
    chbTolerance,
    computeChangeBlindnessSummary,
    decodeChbTokens,
    drawChbSceneSet,
    formatChbSeconds,
    isChbEndRecord,
    isChbSceneSet,
    readChbPanelData,
    type ChangeBlindnessSummary,
    type ChbAbortPhase,
    type ChbCondition,
    type ChbEndRecord,
    type ChbInput,
    type ChbMeasurement,
    type ChbOutcome,
    type ChbPanelScene,
    type ChbPlannedTrial,
    type ChbRecord,
    type ChbSceneSet,
    type ChbSegment,
    type ChbStep,
    type ChbTechnical,
    type ChbTrialRecord,
    type ChbVersionShown
} from "./changeBlindnessLogic"
import { ChangeBlindnessScene } from "./ChangeBlindnessScene"
import { EndTaskControl, isEndTaskTarget, useEndTask } from "./EndTaskControl"
import { PracticeBadge } from "./practice"
import type { ProjectorPanelProps, TaskNode } from "./registry"
import { hasRepeatMarker, materialMarkerKey, setRepeatMarker } from "./repeatMarker"
import { stickyHeaderBottom, waitForAreaVisible } from "./stageReveal"
import type { StageGeometryInterruption } from "./stageGuard"
import { NO_VALUE } from "./summaryFormat"
import { CHANGE_BLINDNESS_TASK_VERSION, CHB_MATERIAL_VERSION, CHB_SCENE, CHB_STRUCTURE, CHB_TIMING } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useResponseFields } from "./useResponseFields"
import { useStageGuard } from "./useStageGuard"
import { CHANGE_BLINDNESS_MATERIAL_SPEC } from "./material/neutralSpecs"
import { resolveMaterial } from "./material/resolve"

const S = CHB_SCENE
// "Found it": Space and Enter, only during "pre" and the search
// keys.ts tokens, matched with keyMode "physicalAlso" (the key or the physical Space / Enter)
const FOUND_KEYS: ReadonlyArray<readonly string[]> = [["space", "enter"]]
const NO_KEYS: ReadonlyArray<readonly string[]> = []
// keys that would scroll the page: never during the search (wiping and the wheel stay free)
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End"])
const GRID_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "Enter"])
// the layers start hidden; the frame callbacks change their opacity (React never does again)
const LAYER_STYLE: React.CSSProperties = { opacity: 0, willChange: "opacity" }
const BLANK_STYLE: React.CSSProperties = { opacity: 1, willChange: "opacity", background: S.BLANK_COLOUR }
const MAIN_IDS: readonly ChbSceneId[] = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"]

type Phase = "START" | "MEASURE" | "PICTURE" | "LOCATE" | "FEEDBACK" | "PRACTICE_END" | "PAUSED" | "DONE" | "COMPLETE"
type PictureStep = "prepare" | "pre" | "search" | "ended"
// why the run paused: a picture voided (the search was under way), a
// picture to start again (it was still grey) or a stage that does not fit
type PauseKind = "voided" | "restart" | "notFit"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_END", "PAUSED", "FEEDBACK"])

interface Presented {
    segment: ChbSegment
    index: number
    planned: ChbPlannedTrial
    presentation: number
}

// the picture on screen (a ref: the frame callbacks and the handlers read it)
interface PictureState {
    presentation: number
    step: PictureStep
    t0: number | null
    early: number
    taps: number
    hinted: boolean
    watcher: number
    observer: IntersectionObserver | null
    offscreenTimer: number
}

function freshPicture(presentation: number): PictureState {
    return { presentation, step: "prepare", t0: null, early: 0, taps: 0, hinted: false, watcher: 0, observer: null, offscreenTimer: 0 }
}

// the search's measured part, kept for the token of the location answer
interface SearchResult {
    searchMs: number | null
    input: ChbInput | null
    changes: number
    durations: ChbTrialRecord["durations"]
    minBlankGapMs: number | null
    stalls: number
    longestFrameMs: number | null
    earlyPresses: number
    sceneTaps: number
}

type Message = "tap" | "locate" | "g" | "w" | "n" | null

function inputOf(method: string): ChbInput {
    return method === "touch" || method === "pen" || method === "mouse" || method === "assistive" ? method : "key"
}

// --- texts of the message row (each at most 60 characters, DE included) ------------------------

const MessageText = ({ message }: { message: Message }) => {
    switch (message) {
        case "tap": return <span>Press “Found it” as soon as you see the change.</span>
        case "locate": return <span>Where did something change? Choose the box.</span>
        case "g": return <span>Correct – this is where something changed.</span>
        case "w": return <span>Not quite – the change was here.</span>
        case "n": return <span>Time is up – the change was here.</span>
        default: return null
    }
}

const PauseText = ({ kind }: { kind: PauseKind }) => {
    if (kind === "notFit") return <span>The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.</span>
    if (kind === "voided") return <span>The task is paused. The last picture does not count.</span>
    return <span>The task is paused. The picture starts again when you continue.</span>
}

// --- the overlays: grid, ring, chosen box (black and white, in screen pixels) -----------------

const GRID_LINES: ReadonlyArray<[number, number, number, number]> = [
    ...[1, 2, 3].map((column): [number, number, number, number] => [column * S.BOX_UNITS, 0, column * S.BOX_UNITS, S.VIEW_HEIGHT]),
    ...[1, 2].map((row): [number, number, number, number] => [0, row * S.BOX_UNITS, S.VIEW_WIDTH, row * S.BOX_UNITS])
]

// the grid lines, the change ringed (an ellipse around its box + 12 units:
// black 4 px with a white inner ring of 2 px), a wrong box dashed
const SceneOverlay = ({ sceneId, grid, ring, chosen }: { sceneId: ChbSceneId; grid?: boolean; ring?: boolean; chosen?: number | null }) => {
    const box = changeBox(CHB_SCENES[sceneId])
    const pad = 12
    const cx = (box.minX + box.maxX) / 2
    const cy = (box.minY + box.maxY) / 2
    const rx = (box.maxX - box.minX) / 2 + pad
    const ry = (box.maxY - box.minY) / 2 + pad
    const wrong = typeof chosen === "number" ? fieldBox(chosen) : null
    return (
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${S.VIEW_WIDTH} ${S.VIEW_HEIGHT}`} aria-hidden="true" focusable="false" data-chb-overlay="">
            {grid && GRID_LINES.map(([x1, y1, x2, y2], index) => (
                <g key={index}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ffffff" strokeWidth={3} vectorEffect="non-scaling-stroke" />
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#000000" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                </g>
            ))}
            {wrong && (
                <g data-chb-chosen-mark="">
                    <rect x={wrong.minX + 4} y={wrong.minY + 4} width={S.BOX_UNITS - 8} height={S.BOX_UNITS - 8} fill="none" stroke="#ffffff" strokeWidth={5} vectorEffect="non-scaling-stroke" />
                    <rect x={wrong.minX + 4} y={wrong.minY + 4} width={S.BOX_UNITS - 8} height={S.BOX_UNITS - 8} fill="none" stroke="#000000" strokeWidth={3} strokeDasharray="8 6" vectorEffect="non-scaling-stroke" />
                </g>
            )}
            {ring && (
                <g data-chb-ring="">
                    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#000000" strokeWidth={8} vectorEffect="non-scaling-stroke" />
                    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#ffffff" strokeWidth={2} vectorEffect="non-scaling-stroke" />
                </g>
            )}
        </svg>
    )
}

// --- the location grid ------------------------------------------------------------------------

const CheckMark = () => (
    <span aria-hidden="true" className="pointer-events-none absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#111827] bg-white">
        <svg width="14" height="14" viewBox="0 0 14 14" focusable="false"><path d="M2.5 7.5 L5.8 10.5 L11.5 3.5" fill="none" stroke="#111827" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </span>
)

// Twelve radio boxes over version A: nothing chosen at first, the focus on
// box 0; a click or tap chooses, the arrow keys move focus and choice (no
// wrap), Space chooses, Enter confirms once a box is chosen (else it chooses
// the focused one). The runner's one keydown handles the keys (fresh presses only).
const ChangeLocationGrid = ({ chosen, focused, armed, onChoose, fieldRefs }: {
    chosen: number | null
    focused: number
    armed: () => boolean
    onChoose: (field: number) => void
    fieldRefs: React.MutableRefObject<Array<HTMLButtonElement | null>>
}) => (
    <div role="radiogroup" aria-label="Box of the change" className="absolute inset-0 grid grid-cols-4 grid-rows-3" data-chb-grid="">
        {Array.from({ length: CHB_STRUCTURE.GRID_COLUMNS * CHB_STRUCTURE.GRID_ROWS }, (_, field) => {
            const selected = chosen === field
            return (
                <button
                    key={field}
                    ref={(element) => { fieldRefs.current[field] = element }}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={chbFieldLabel(field)}
                    tabIndex={field === focused ? 0 : -1}
                    className="group relative min-h-[44px] min-w-[44px] touch-manipulation outline-none [-webkit-tap-highlight-color:transparent]"
                    style={{ boxShadow: selected ? "inset 0 0 0 4px #111827, inset 0 0 0 6px #ffffff" : undefined }}
                    onClick={() => {
                        if (armed()) onChoose(field)
                    }}
                    onKeyDown={(event) => {
                        if (event.key === " " || event.key === "Enter" || event.key === "Spacebar") event.preventDefault()
                    }}
                    onKeyUp={(event) => {
                        if (event.key === " " || event.key === "Spacebar") event.preventDefault()
                    }}
                    data-chb-field={field}
                >
                    {/* the keyboard focus: 3 px black dashes on white with a 1 px white
                        gap outside, inside the selection ring so both stay visible */}
                    <span aria-hidden="true" className="pointer-events-none absolute inset-[10px] hidden group-focus-visible:block" style={{ outline: "3px dashed #000000", boxShadow: "0 0 0 4px #ffffff" }} data-chb-focus-frame="" />
                    {selected && <CheckMark />}
                </button>
            )
        })}
    </div>
)

// --- instructions and preview -----------------------------------------------------------------

const IntroText = () => (
    <>
        <p className="font-medium">You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.</p>
        <p>Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.</p>
        <p>You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.</p>
    </>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">What Changes?</h3>
        {/* the specification's introduction (German: verbatim) */}
        <IntroText />
    </div>
)

// the instructions page's picture: the first practice scene (version A,
// static, at most 320 px) with the "Found it" button below as a pattern; no grid,
// no change, no flicker
const PreviewComp = () => {
    const keyboardLikely = useKeyboardLikely()
    return (
        <figure className="flex w-full flex-col items-center gap-2" data-chb-preview="">
            <div className="flex w-full max-w-[320px] flex-col items-center gap-3" aria-hidden="true">
                <div className="w-full overflow-hidden" style={{ aspectRatio: `${S.VIEW_WIDTH} / ${S.VIEW_HEIGHT}`, boxShadow: `0 0 0 1px ${S.FRAME_COLOUR}` }}>
                    <ChangeBlindnessScene sceneId="p" version="A" />
                </div>
                <span className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-[#404040] bg-white text-base font-semibold text-[#1a1a1a] [forced-color-adjust:none]" style={{ height: S.ACTION_PX }}>
                    <span>Found it</span>
                    {keyboardLikely && <kbd className="font-mono text-xs font-bold text-[#404040]">Space</kbd>}
                </span>
            </div>
            <figcaption className="text-center text-xs text-muted-foreground"><span>Each picture alternates with a changed version.</span></figcaption>
        </figure>
    )
}

// --- runner -----------------------------------------------------------------------------------

const RunnerComp = ({ assignment, onComplete }: { config: Record<string, never>; assignment?: Record<string, string>; onComplete: (records: ChbRecord[]) => void }) => {
    const locale = useLocale()
    const keyboardLikely = useKeyboardLikely()
    // the scene set from the server (drawn on /try), and the whole plan of the run from one seed
    const [sceneSet] = useState<ChbSceneSet>(() => (isChbSceneSet(assignment?.sceneSet) ? assignment.sceneSet : drawChbSceneSet()))
    const [plan] = useState(() => buildChbPlan(drawSeed(), sceneSet))
    const [uiLanguage] = useState(() => resolveMaterial(CHANGE_BLINDNESS_MATERIAL_SPEC, locale).materialLanguage as "de" | "en")
    const markerKey = materialMarkerKey("change_blindness", CHB_MATERIAL_VERSION)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const [reducedMotion] = useState(() => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const keyGuard = useKeyPressGuard()
    const endTask = useEndTask()
    const { cancel: endCancel, request: endRequest, confirm: endConfirm, stateRef: endStateRef, state: endState } = endTask
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))

    const [phase, setPhase] = useState<Phase>("START")
    const [current, setCurrent] = useState<Presented | null>(null)
    const [segment, setSegment] = useState<ChbSegment>("practice")
    const [message, setMessage] = useState<Message>(null)
    const [pauseKind, setPauseKind] = useState<PauseKind>("voided")
    const [keysActive, setKeysActive] = useState(false)
    const [chosen, setChosen] = useState<number | null>(null)
    const [focused, setFocused] = useState(0)
    const [feedbackOutcome, setFeedbackOutcome] = useState<"g" | "w" | "n" | null>(null)
    const [buttonArmed, setButtonArmed] = useState(false)
    const [measureRun, setMeasureRun] = useState(0)
    // the room check of the start screen, then the frozen width
    const [fitWidth, setFitWidth] = useState<number | null | undefined>(undefined)
    const [sceneWidth, setSceneWidth] = useState<number | null>(null)
    const [frozenKeys, setFrozenKeys] = useState<boolean | null>(null)
    const keysShown = frozenKeys ?? keyboardLikely

    const recordsRef = useRef<ChbRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const pictureRef = useRef<PictureState>(freshPicture(0))
    const segmentRef = useRef<ChbSegment>("practice")
    const sequenceRef = useRef<FrameSequenceHandle<string> | null>(null)
    const stepsRef = useRef<ChbStep[]>([])
    const searchRef = useRef<SearchResult | null>(null)
    const frameMsRef = useRef<number | null>(null)
    const measurementsRef = useRef<ChbMeasurement[]>([])
    const practiceRepeatsRef = useRef<number[]>([0, 0])
    const measureThenRef = useRef<() => void>(() => undefined)
    const pausedThenRef = useRef<() => void>(() => undefined)
    // what "Keep going" returns to (the pause screen after a stopped picture, a new measurement)
    const afterDialogRef = useRef<(() => void) | null>(null)
    const locateRef = useRef<{ shownAt: number; dialogMs: number; dialogFrom: number | null }>({ shownAt: 0, dialogMs: 0, dialogFrom: null })
    const chosenRef = useRef<number | null>(null)
    const focusedRef = useRef(0)
    const markerSetRef = useRef(false)
    const armedAtRef = useRef(0)
    const startedAtRef = useRef(0)
    const finishedRef = useRef(false)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const pictureBoxRef = useRef<HTMLDivElement>(null)
    const layerRefs = useRef<Record<ChbVersionShown, HTMLDivElement | null>>({ A: null, B: null, blank: null })
    const actionRef = useRef<HTMLButtonElement>(null)
    const probeBoxRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const fieldRefs = useRef<Array<HTMLButtonElement | null>>([])
    // where "Keep going" returns the focus: "Resume", the focused box, else the action button
    const endReturnRef = useRef<HTMLElement | null>(null)
    const interruptRef = useRef<(cause: Exclude<ChbTechnical, "e">) => void>(() => undefined)
    const answerRef = useRef<(method: string, stamp: number) => void>(() => undefined)
    const earlyRef = useRef<() => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    useEffect(() => {
        startedAtRef.current = performance.now()
        armedAtRef.current = performance.now() + CHB_TIMING.ARM_MS
    }, [])
    useEffect(() => () => wakeLock.release(), [wakeLock])
    // unmount during a picture (e.g. a session reset remounts the runner): the
    // alternation, the 30-s watcher, the observer and the off-screen timer stop,
    // and late callbacks find the picture ended
    useEffect(() => () => {
        const picture = pictureRef.current
        if (picture.step === "pre" || picture.step === "search") picture.step = "ended"
        sequenceRef.current?.stop()
        if (picture.watcher) cancelAnimationFrame(picture.watcher)
        picture.watcher = 0
        picture.observer?.disconnect()
        picture.observer = null
        window.clearTimeout(picture.offscreenTimer)
        picture.offscreenTimer = 0
    }, [])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason === "hidden" ? "h" : "z"), []))
    const onFieldAnswer = useCallback((_index: number, method: string, timeStamp: number) => answerRef.current(method, timeStamp), [])
    const onFieldEarly = useCallback(() => earlyRef.current(), [])
    const fields = useResponseFields({ keys: keysActive ? FOUND_KEYS : NO_KEYS, keyMode: "physicalAlso", keyGuard, onAnswer: onFieldAnswer, onEarly: onFieldEarly })

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + CHB_TIMING.ARM_MS
        setPhase(next)
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    // the version on screen: only the layers' opacity, and the hook
    const showVersion = useCallback((version: ChbVersionShown) => {
        for (const key of ["A", "B", "blank"] as const) {
            const layer = layerRefs.current[key]
            if (layer) layer.style.opacity = key === version ? "1" : "0"
        }
        const stage = stageRef.current
        if (stage) stage.dataset.chbVersion = version
    }, [])
    const setHookPhase = useCallback((value: string) => {
        const stage = stageRef.current
        if (stage) stage.dataset.chbPhase = value
    }, [])

    // data-chb-phase outside the picture's frames (the frame callbacks write pre and search)
    useLayoutEffect(() => {
        const map: Record<Phase, string | null> = { START: "start", MEASURE: "measure", PICTURE: null, LOCATE: "locate", FEEDBACK: "feedback", PRACTICE_END: "practiceEnd", PAUSED: "paused", DONE: "done", COMPLETE: "done" }
        const value = map[phase]
        if (value) setHookPhase(value)
    }, [phase, setHookPhase])

    // the room on the start screen: the largest ladder width whose stage fits under the sticky header
    useEffect(() => {
        if (phase !== "START") return
        const check = () => {
            const box = probeBoxRef.current
            if (!box) return
            const available = window.innerHeight - stickyHeaderBottom() - 16
            setFitWidth(chbChooseWidth(box.getBoundingClientRect().width, available))
        }
        check()
        const viewport = window.visualViewport ?? null
        window.addEventListener("resize", check)
        viewport?.addEventListener("resize", check)
        // the page settles after the runner mounts (the header of the task page
        // and the column's width change without a window resize): the probe box
        // and the header are watched as well, with a late check as a fallback
        const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => check()) : null
        if (probeBoxRef.current) observer?.observe(probeBoxRef.current)
        const header = document.querySelector<HTMLElement>(".app-header")
        if (header) observer?.observe(header)
        observer?.observe(document.body)
        const late = window.setTimeout(check, 400)
        return () => {
            window.removeEventListener("resize", check)
            viewport?.removeEventListener("resize", check)
            observer?.disconnect()
            window.clearTimeout(late)
        }
    }, [phase])

    // the screen's button takes the focus, so keyboard users press Enter
    useEffect(() => {
        if (phase === "START" || phase === "PRACTICE_END" || phase === "PAUSED") screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, fitWidth])

    // the iOS fallback: no pinch gesture starts on the stage
    useEffect(() => {
        const stage = stageRef.current
        if (!stage) return
        const prevent = (event: Event) => event.preventDefault()
        stage.addEventListener("gesturestart", prevent, { passive: false })
        return () => stage.removeEventListener("gesturestart", prevent)
    }, [])

    useEffect(() => {
        endReturnRef.current = phase === "PAUSED" ? screenButtonRef.current : phase === "LOCATE" ? fieldRefs.current[focused] ?? null : actionRef.current
    }, [focused, phase])

    // the guards of "pre" and the search: off
    const stopGuards = useCallback(() => {
        const picture = pictureRef.current
        disarmGuard()
        picture.observer?.disconnect()
        picture.observer = null
        window.clearTimeout(picture.offscreenTimer)
        picture.offscreenTimer = 0
    }, [disarmGuard])

    // the presentation stops at once: the alternation, the 30-s watcher, the guards, the answer window
    const stopPresentation = useCallback(() => {
        const picture = pictureRef.current
        sequenceRef.current?.stop()
        if (picture.watcher) cancelAnimationFrame(picture.watcher)
        picture.watcher = 0
        stopGuards()
        fields.close()
        setKeysActive(false)
    }, [fields, stopGuards])

    const finish = useCallback((outcome: { skipped?: boolean; endedEarly?: boolean; abortPhase?: string | null }) => {
        if (finishedRef.current) return
        finishedRef.current = true
        stopPresentation()
        sequenceRef.current = null
        wakeLock.release()
        const end: ChbEndRecord = {
            kind: "end",
            skipped: outcome.skipped === true,
            endedEarly: outcome.endedEarly === true,
            abortPhase: outcome.endedEarly ? ((outcome.abortPhase ?? null) as ChbAbortPhase | null) : null,
            repeat,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            materialVersion: CHB_MATERIAL_VERSION,
            sceneSet,
            uiLanguage,
            durationSec: Math.round((performance.now() - startedAtRef.current) / 1000),
            sceneWidth,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            viewport: typeof window !== "undefined" ? `${Math.round(window.innerWidth)}x${Math.round(window.innerHeight)}` : "",
            reducedMotion,
            measurements: measurementsRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, plan, reducedMotion, repeat, sceneSet, sceneWidth, stopPresentation, uiLanguage, wakeLock])

    // a picture to show: the scene under the grey field, then (an effect) into view and the frames
    const startPicture = useCallback((pictureSegment: ChbSegment, index: number) => {
        const planned = pictureSegment === "practice" ? plan.practice[index] : plan.main[index]
        if (!planned) return
        presentationRef.current += 1
        const presented: Presented = { segment: pictureSegment, index, planned, presentation: presentationRef.current }
        presentedRef.current = presented
        pictureRef.current = freshPicture(presentationRef.current)
        searchRef.current = null
        chosenRef.current = null
        setChosen(null)
        setFocused(0)
        focusedRef.current = 0
        setFeedbackOutcome(null)
        setMessage(null)
        setButtonArmed(false)
        showVersion("blank")
        const stage = stageRef.current
        if (stage) {
            for (const key of ["chbOnset", "chbChanges", "chbMinGap", "chbOutcome", "chbChosen"]) delete stage.dataset[key]
            stage.dataset.chbChanges = "0"
        }
        setKeysActive(true)
        setCurrent(presented)
        go("PICTURE")
    }, [go, plan, showVersion])

    // after a picture: the next one, the practice end or the closing line
    const advance = useCallback((presented: Presented) => {
        const next = presented.index + 1
        if (presented.segment === "practice") {
            if (next < CHB_STRUCTURE.PRACTICE_TRIALS) {
                startPicture("practice", next)
                return
            }
            // the frame's practice label goes off now
            reportPracticeEnded()
            go("PRACTICE_END")
            return
        }
        if (next < CHB_STRUCTURE.MAIN_TRIALS) {
            startPicture("main", next)
            return
        }
        // the run ends here anyway: a waiting end request is moot
        endCancel()
        wakeLock.release()
        go("DONE")
    }, [endCancel, go, startPicture, wakeLock])

    // after a voided picture: a practice picture comes again (at most 3 times), else the next
    const afterVoid = useCallback((presented: Presented) => {
        if (presented.segment === "practice" && practiceRepeatsRef.current[presented.index] < CHB_STRUCTURE.PRACTICE_REPEAT_MAX) {
            practiceRepeatsRef.current[presented.index] += 1
            return () => startPicture("practice", presented.index)
        }
        return () => advance(presented)
    }, [advance, startPicture])

    // the measured part of the search, from the sequence's log
    const searchResult = useCallback((until: number, presented: Presented): SearchResult => {
        const log = sequenceRef.current?.log() ?? { onsets: {}, intervals: {} }
        const onsets = stepsRef.current
            .filter((step) => typeof (log.onsets as Record<string, number | undefined>)[step.id] === "number")
            .map((step) => ({ id: step.id, onset: (log.onsets as Record<string, number>)[step.id] }))
        const searchOnsets = onsets.filter((entry) => entry.id !== "pre" && entry.onset <= until)
        const intervals = stepsRef.current
            .filter((step) => step.kind !== "pre")
            .flatMap((step) => (log.intervals as Record<string, number[] | undefined>)[step.id] ?? [])
        const stats = chbFrameStats(intervals, frameMsRef.current)
        const gap = chbMinBlankGap(searchOnsets)
        const picture = pictureRef.current
        return {
            searchMs: null,
            input: null,
            changes: Math.min(99, chbChangesShown(searchOnsets, until)),
            durations: chbStepDurations(searchOnsets, presented.planned.condition),
            minBlankGapMs: gap === null ? null : Number(gap.toFixed(1)),
            stalls: stats.stalls,
            longestFrameMs: stats.longest === null ? null : Number(stats.longest.toFixed(1)),
            earlyPresses: picture.early,
            sceneTaps: picture.taps
        }
    }, [])

    const pushRecord = useCallback((presented: Presented, outcome: ChbOutcome, result: SearchResult, chosenField: number | null, locateMs: number | null) => {
        const record: ChbTrialRecord = {
            kind: "trial",
            segment: presented.segment,
            index: presented.index,
            scene: presented.planned.scene,
            condition: presented.planned.condition,
            outcome,
            input: result.input,
            chosen: chosenField,
            searchMs: result.searchMs,
            changes: result.changes,
            locateMs,
            earlyPresses: result.earlyPresses,
            sceneTaps: result.sceneTaps,
            durations: result.durations,
            minBlankGapMs: result.minBlankGapMs,
            stalls: result.stalls,
            longestFrameMs: result.longestFrameMs
        }
        recordsRef.current = [...recordsRef.current, record]
        const stage = stageRef.current
        if (stage) {
            stage.dataset.chbOutcome = outcome
            stage.dataset.chbChanges = String(result.changes)
            stage.dataset.chbMinGap = result.minBlankGapMs === null ? "" : result.minBlankGapMs.toFixed(1)
            if (chosenField !== null) stage.dataset.chbChosen = String(chosenField)
        }
        if (presented.segment === "main") {
            const done = recordsRef.current.filter((entry) => !isChbEndRecord(entry) && entry.segment === "main").length
            reportTaskProgress(done, CHB_STRUCTURE.MAIN_TRIALS)
        }
    }, [])

    const showFeedback = useCallback((outcome: "g" | "w" | "n") => {
        showVersion("A")
        setFeedbackOutcome(outcome)
        setMessage(outcome)
        setButtonArmed(false)
        go("FEEDBACK")
    }, [go, showVersion])

    // the search ends: "Found it", the time limit, or technically (h, b, z, v; e is "End task")
    const endSearch = useCallback((end: { kind: "answer"; stamp: number; method: string } | { kind: "timeout"; stamp: number } | { kind: "technical"; cause: ChbTechnical; stamp: number }) => {
        const picture = pictureRef.current
        const presented = presentedRef.current
        if (!presented || picture.presentation !== presentationRef.current) return
        if (picture.step !== "pre" && picture.step !== "search") return
        const wasPre = picture.step === "pre"
        picture.step = "ended"
        const result = wasPre ? null : searchResult(end.stamp, presented)
        stopPresentation()
        // a press stamped at or after the 30-s limit, before the watcher's frame: not found, like the limit
        const late = end.kind === "answer" && picture.t0 !== null && end.stamp - picture.t0 >= CHB_TIMING.LIMIT_MS
        if (end.kind === "answer" && !late && result && picture.t0 !== null) {
            showVersion("A")
            searchRef.current = { ...result, searchMs: Math.max(0, Math.round(end.stamp - picture.t0)), input: inputOf(end.method) }
            setMessage("locate")
            locateRef.current = { shownAt: performance.now(), dialogMs: 0, dialogFrom: null }
            armedAtRef.current = performance.now() + CHB_TIMING.LOCATE_ARM_MS
            go("LOCATE")
            return
        }
        if ((end.kind === "timeout" || late) && result) {
            pushRecord(presented, "n", result, null, null)
            showFeedback("n")
            return
        }
        showVersion("blank")
        if (end.kind !== "technical") return
        setMessage(null)
        if (wasPre) {
            // nothing was shown yet: the same picture again after the pause, no token
            pausedThenRef.current = () => startPicture(presented.segment, presented.index)
            setPauseKind("restart")
        } else if (result) {
            pushRecord(presented, end.cause, result, null, null)
            pausedThenRef.current = afterVoid(presented)
            setPauseKind("voided")
        }
        // "End task": the dialog first, its "Keep going" shows the pause screen
        if (end.cause === "e") {
            afterDialogRef.current = () => go("PAUSED")
            return
        }
        go("PAUSED")
    }, [afterVoid, go, pushRecord, searchResult, showFeedback, showVersion, startPicture, stopPresentation])

    // the frames of a picture, once the stage is in view
    const runSequence = useCallback(() => {
        const presented = presentedRef.current
        const stage = stageRef.current
        const pictureBox = pictureBoxRef.current
        if (!presented || !stage || !pictureBox || phaseRef.current !== "PICTURE") return
        const presentation = presented.presentation
        const live = () => pictureRef.current.presentation === presentation && (pictureRef.current.step === "pre" || pictureRef.current.step === "search")
        const condition: ChbCondition = presented.planned.condition
        const steps = chbPictureSteps(condition)
        stepsRef.current = steps
        let changes = 0
        const frameSteps: FrameSequenceStep<string>[] = steps.map((step) => ({
            id: step.id,
            ...(typeof step.durationMs === "number" ? { durationMs: step.durationMs } : {}),
            enter: (timestamp: number) => {
                if (step.kind === "pre") {
                    if (pictureRef.current.presentation !== presentation) return
                    pictureRef.current.step = "pre"
                    setHookPhase("pre")
                    showVersion("blank")
                    // from here to the end of the search the page and the picture must not change
                    armGuard({ element: pictureBox, orientation: true })
                    if (typeof IntersectionObserver !== "undefined") {
                        const observer = new IntersectionObserver((entries) => {
                            const entry = entries[entries.length - 1]
                            const picture = pictureRef.current
                            if (!entry || picture.presentation !== presentation) return
                            if (entry.intersectionRatio >= 0.99) {
                                window.clearTimeout(picture.offscreenTimer)
                                picture.offscreenTimer = 0
                            } else if (!picture.offscreenTimer) {
                                picture.offscreenTimer = window.setTimeout(() => {
                                    picture.offscreenTimer = 0
                                    interruptRef.current("v")
                                }, CHB_TIMING.OFFSCREEN_GRACE_MS)
                            }
                        }, { threshold: [0, 0.5, 0.99, 1], rootMargin: `-${Math.round(stickyHeaderBottom())}px 0px 0px 0px` })
                        observer.observe(pictureBox)
                        pictureRef.current.observer = observer
                    }
                    return
                }
                if (!live()) return
                if (step.kind === "end") {
                    // only with extreme stalls: the safety net ends the search like the time limit
                    endSearch({ kind: "timeout", stamp: timestamp })
                    return
                }
                showVersion(step.version)
                if (step.id === "i0") {
                    const picture = pictureRef.current
                    picture.step = "search"
                    picture.t0 = timestamp
                    setHookPhase("search")
                    stage.dataset.chbOnset = timestamp.toFixed(1)
                    // "Found it" counts from the first change on
                    fields.open(timestamp + chbFirstVersionMs(condition), { closesAt: null })
                    // the first main picture: later runs of this material on this device are repeats
                    if (presented.segment === "main" && !markerSetRef.current) {
                        markerSetRef.current = true
                        setRepeatMarker(markerKey)
                    }
                    // the 30-s watcher: the first frame at least 30 s after the first picture ends the search
                    const watch = (now: number) => {
                        if (!live()) return
                        if (now - timestamp >= CHB_TIMING.LIMIT_MS) {
                            endSearch({ kind: "timeout", stamp: now })
                            return
                        }
                        pictureRef.current.watcher = requestAnimationFrame(watch)
                    }
                    picture.watcher = requestAnimationFrame(watch)
                } else if (step.kind !== "blank") {
                    changes += 1
                    stage.dataset.chbChanges = String(changes)
                }
            }
        }))
        sequenceRef.current = startSequence(frameSteps, chbTolerance(frameMsRef.current))
    }, [armGuard, endSearch, fields, markerKey, setHookPhase, showVersion, startSequence])

    // before every picture: the stage and the action button fully into view, then the frames
    useEffect(() => {
        if (phase !== "PICTURE" || !current) return
        if (pictureRef.current.step !== "prepare") return
        let cancelled = false
        const run = async () => {
            const stage = stageRef.current
            const visible = stage ? await waitForAreaVisible(stage, { also: [actionRef.current] }) : false
            if (cancelled || phaseRef.current !== "PICTURE" || pictureRef.current.step !== "prepare") return
            if (endStateRef.current.open) return
            if (!visible) {
                const presented = presentedRef.current
                setKeysActive(false)
                pausedThenRef.current = presented ? () => startPicture(presented.segment, presented.index) : () => undefined
                setPauseKind("notFit")
                go("PAUSED")
                return
            }
            runSequence()
        }
        void run()
        return () => {
            cancelled = true
        }
    }, [current, endStateRef, go, phase, runSequence, startPicture])

    // the frame measurement (60 intervals; once more without a plausible median), then the action
    useEffect(() => {
        if (phase !== "MEASURE") return
        let cancelled = false
        const run = async () => {
            let result = await measure()
            if (!cancelled && result.frameMs === null) result = await measure()
            if (cancelled || phaseRef.current !== "MEASURE") return
            const frameMs = result.frameMs === null ? null : Number(result.frameMs.toFixed(3))
            frameMsRef.current = frameMs
            measurementsRef.current = [...measurementsRef.current, { segment: segmentRef.current, frameMs }]
            if (rootRef.current) rootRef.current.dataset.chbFrameMs = frameMs === null ? "x" : frameMs.toFixed(2)
            if (endStateRef.current.open) return
            measureThenRef.current()
        }
        void run()
        return () => {
            cancelled = true
            cancelMeasure()
        }
    }, [cancelMeasure, endStateRef, measure, measureRun, phase])

    // the closing line, then the result
    useEffect(() => {
        if (phase !== "DONE") return
        const timer = window.setTimeout(() => finish({}), CHB_TIMING.DONE_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase])

    // the feedback's button: active after 400 ms, then it takes the focus
    useEffect(() => {
        if (phase !== "FEEDBACK") return
        const timer = window.setTimeout(() => {
            setButtonArmed(true)
        }, CHB_TIMING.ARM_MS)
        return () => window.clearTimeout(timer)
    }, [phase, current])
    useEffect(() => {
        if (phase === "FEEDBACK" && buttonArmed) actionRef.current?.focus({ preventScroll: true })
    }, [buttonArmed, phase])

    // the grid: the focus on box 0 when it appears; its confirmation is armed after 300 ms
    useEffect(() => {
        if (phase !== "LOCATE") return
        fieldRefs.current[focusedRef.current]?.focus({ preventScroll: true })
        const timer = window.setTimeout(() => setButtonArmed(true), CHB_TIMING.LOCATE_ARM_MS)
        return () => window.clearTimeout(timer)
    }, [phase, current])

    // the guards' reports during "pre" and the search
    const interrupt = useCallback((cause: Exclude<ChbTechnical, "e">) => {
        endSearch({ kind: "technical", cause, stamp: performance.now() })
    }, [endSearch])
    useEffect(() => {
        interruptRef.current = interrupt
        answerRef.current = (method: string, stamp: number) => {
            if (phaseRef.current !== "PICTURE" || pictureRef.current.step !== "search") return
            endSearch({ kind: "answer", stamp, method })
        }
        // presses before the first change (during "pre" and the first version): ignored, counted
        earlyRef.current = () => {
            const picture = pictureRef.current
            if (phaseRef.current !== "PICTURE" || (picture.step !== "pre" && picture.step !== "search")) return
            picture.early += 1
        }
    }, [endSearch, interrupt])

    // a window blur during "pre" or the search
    useEffect(() => {
        const onBlur = (event: FocusEvent) => {
            if (event.target !== window) return
            const step = pictureRef.current.step
            if (phaseRef.current === "PICTURE" && (step === "pre" || step === "search")) interruptRef.current("b")
        }
        const onVisibility = () => {
            if (!document.hidden) wakeLock.renew()
        }
        window.addEventListener("blur", onBlur)
        document.addEventListener("visibilitychange", onVisibility)
        return () => {
            window.removeEventListener("blur", onBlur)
            document.removeEventListener("visibilitychange", onVisibility)
        }
    }, [wakeLock])

    // --- the grid and the buttons -------------------------------------------------------------

    const chooseField = useCallback((field: number) => {
        chosenRef.current = field
        focusedRef.current = field
        setChosen(field)
        setFocused(field)
        fieldRefs.current[field]?.focus({ preventScroll: true })
    }, [])

    const confirmLocate = useCallback(() => {
        const presented = presentedRef.current
        const result = searchRef.current
        const field = chosenRef.current
        if (phaseRef.current !== "LOCATE" || !presented || !result || field === null || endStateRef.current.open) return
        if (performance.now() < armedAtRef.current) return
        const locate = locateRef.current
        const locateMs = Math.max(0, Math.round(performance.now() - locate.shownAt - locate.dialogMs))
        const outcome: "g" | "w" = field === CHB_SCENES[presented.planned.scene].changeField ? "g" : "w"
        pushRecord(presented, outcome, result, field, locateMs)
        showFeedback(outcome)
    }, [endStateRef, pushRecord, showFeedback])

    const onNext = useCallback(() => {
        const presented = presentedRef.current
        if (phaseRef.current !== "FEEDBACK" || !presented || !isArmed() || endStateRef.current.open) return
        advance(presented)
    }, [advance, endStateRef])

    // a measurement, then an action (before the practice, the main part and after every pause)
    const measureThen = useCallback((then: () => void) => {
        measureThenRef.current = then
        showVersion("blank")
        setMessage(null)
        setMeasureRun((value) => value + 1)
        go("MEASURE")
    }, [go, showVersion])

    const onStartPractice = () => {
        if (!isArmed() || typeof fitWidth !== "number") return
        wakeLock.request()
        setSceneWidth(fitWidth)
        setFrozenKeys(keyboardLikely)
        segmentRef.current = "practice"
        setSegment("practice")
        if (stageRef.current) stageRef.current.dataset.chbSceneWidth = String(fitWidth)
        measureThen(() => startPicture("practice", 0))
    }
    const onSkip = () => {
        if (!isArmed()) return
        finish({ skipped: true })
    }
    const onStartMain = () => {
        if (!isArmed() || endStateRef.current.open) return
        segmentRef.current = "main"
        setSegment("main")
        reportTaskProgress(0, CHB_STRUCTURE.MAIN_TRIALS)
        measureThen(() => startPicture("main", 0))
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        wakeLock.renew()
        measureThen(pausedThenRef.current)
    }

    // the place of the run "End task" belongs to
    const abortPhase = (): ChbAbortPhase => {
        if (phaseRef.current === "PRACTICE_END") return "practiceEnd"
        if (phaseRef.current === "PAUSED") return "paused"
        return segmentRef.current
    }
    // "End task": the dialog opens at once; during "pre" or the search the
    // flicker stops first (grey, nothing changes any more)
    const onEndRequest = () => {
        const now = phaseRef.current
        const step = pictureRef.current.step
        const phaseName = abortPhase()
        afterDialogRef.current = null
        if (now === "PICTURE" && (step === "pre" || step === "search")) {
            endSearch({ kind: "technical", cause: "e", stamp: performance.now() })
            if (!afterDialogRef.current) afterDialogRef.current = () => go("PAUSED")
        } else if (now === "PICTURE") {
            // still preparing: the same picture after the pause
            stopPresentation()
            const presented = presentedRef.current
            pictureRef.current.step = "ended"
            pausedThenRef.current = presented ? () => startPicture(presented.segment, presented.index) : () => undefined
            setPauseKind("restart")
            afterDialogRef.current = () => go("PAUSED")
        } else if (now === "MEASURE") {
            cancelMeasure()
            afterDialogRef.current = () => setMeasureRun((value) => value + 1)
        } else if (now === "LOCATE") {
            locateRef.current.dialogFrom = performance.now()
            afterDialogRef.current = () => {
                const locate = locateRef.current
                if (locate.dialogFrom !== null) locate.dialogMs += performance.now() - locate.dialogFrom
                locate.dialogFrom = null
                fieldRefs.current[focusedRef.current]?.focus({ preventScroll: true })
            }
        }
        endRequest(false, phaseName)
    }
    const onEndCancel = () => {
        endCancel()
        const then = afterDialogRef.current
        afterDialogRef.current = null
        then?.()
    }
    const onEndConfirm = () => {
        endConfirm()
        finish({ endedEarly: true, abortPhase: endStateRef.current.phase })
    }

    // The one keydown of the runner: never the end control's keys; every
    // other goes through the answer fields (the single caller of the key
    // guard). During "pre" and the search Space and Enter are "Found it";
    // otherwise the grid's keys and the task's buttons act on fresh presses only.
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (finishedRef.current || isEndTaskTarget(event.target)) return
            const result = fields.onKeyDown(event)
            const now = phaseRef.current
            const step = pictureRef.current.step
            if (now === "PICTURE" && (step === "pre" || step === "search")) {
                if (SCROLL_KEYS.has(event.key)) event.preventDefault()
                return
            }
            if (endStateRef.current.open) return
            const target = event.target instanceof Element ? event.target : null
            if (now === "LOCATE" && GRID_KEYS.has(event.key) && (target?.closest("[data-chb-grid]") || target === document.body || target === actionRef.current)) {
                event.preventDefault()
                if (!result.fresh || performance.now() < armedAtRef.current) return
                const inGrid = !!target?.closest("[data-chb-grid]")
                // Enter, and Space on the focused "Confirm choice" button, confirm a chosen box
                if (event.key === "Enter" || (target === actionRef.current && (event.key === " " || event.key === "Spacebar"))) {
                    if (chosenRef.current !== null && (inGrid || target === actionRef.current)) confirmLocate()
                    else if (inGrid) chooseField(focusedRef.current)
                    return
                }
                if (!inGrid && target !== document.body) return
                if (event.key === " " || event.key === "Spacebar") {
                    chooseField(focusedRef.current)
                    return
                }
                const from = chosenRef.current ?? focusedRef.current
                chooseField(chbMoveField(from, event.key))
                return
            }
            // the task's buttons: Enter and Space activate on a fresh press only
            const button = target?.closest("[data-chb-key-button]")
            if (button instanceof HTMLButtonElement && (event.key === "Enter" || event.key === " " || event.key === "Spacebar")) {
                event.preventDefault()
                if (result.fresh && !button.disabled) button.click()
            }
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [chooseField, confirmLocate, endStateRef, fields])

    // a tap on the picture during the search: counted, one hint per picture
    const onPictureDown = () => {
        const picture = pictureRef.current
        if (phaseRef.current !== "PICTURE" || picture.step !== "search") return
        picture.taps += 1
        if (!picture.hinted) {
            picture.hinted = true
            setMessage("tap")
        }
    }

    if (phase === "COMPLETE") return null

    const width = sceneWidth ?? fitWidth ?? 320
    const height = sceneHeightOf(width)
    const onStage = phase === "MEASURE" || phase === "PICTURE" || phase === "LOCATE" || phase === "FEEDBACK"
    const practicePart = segment === "practice" && (onStage || phase === "PAUSED")
    const inert = endState.open
    const endHidden = phase === "START" || phase === "DONE"
    const scene = current?.planned.scene ?? "p"
    const searching = phase === "PICTURE"
    // the action button: "Found it" (an answer field during "pre" and the
    // search), "Confirm choice" (the grid), "Next picture" / "Continue"
    const lastPicture = current?.segment === "main" && current.index === CHB_STRUCTURE.MAIN_TRIALS - 1
    const actionDisabled = phase === "LOCATE" ? chosen === null || !buttonArmed : phase === "FEEDBACK" ? !buttonArmed : phase === "MEASURE"
    const keyButton = { onKeyDown: (event: React.KeyboardEvent) => { if (event.key === "Enter" || event.key === " ") event.preventDefault() }, onKeyUp: (event: React.KeyboardEvent) => { if (event.key === " ") event.preventDefault() }, "data-chb-key-button": "" }
    const actionClass = "flex w-full shrink-0 select-none flex-col items-center justify-center rounded-xl border-2 border-[#404040] bg-white text-base font-semibold leading-tight text-[#1a1a1a] shadow-sm outline-none [-webkit-tap-highlight-color:transparent] [forced-color-adjust:none] focus-visible:ring-2 focus-visible:ring-[#1a1a1a] focus-visible:ring-offset-2 disabled:opacity-50"

    const progress = phase === "MEASURE"
        ? <span>One moment …</span>
        : current && (phase === "PICTURE" || phase === "LOCATE" || phase === "FEEDBACK")
            ? (current.segment === "practice"
                ? <span><span>Practice · picture </span>{current.index + 1}<span> of 2</span></span>
                : <span><span>Picture </span>{current.index + 1}<span> of 12</span></span>)
            : null

    const endControl = (
        <EndTaskControl
            label={<span>End task</span>}
            question={<span>End the task? Your answers so far will then not count towards the class result.</span>}
            continueLabel={<span>Keep going</span>}
            confirmLabel={<span>End</span>}
            state={endState}
            onRequest={onEndRequest}
            onCancel={onEndCancel}
            onConfirm={onEndConfirm}
            keyGuard={keyGuard}
            hidden={endHidden}
            returnFocusRef={endReturnRef}
            className="mt-8"
        />
    )

    return (
        // below 640 px the runner takes back the padding of the task page (the
        // runner box and its column, 12 + 16 px on each side) up to the page's
        // clipping frame inside the main column, so a 352 px window offers the
        // 320 px picture (CHB_STAGE.chrome); a wider reclaim would be clipped
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center sm:mx-0 sm:w-full"
            data-chb-root=""
            data-chb-seed={plan.seed}
            data-chb-scene-set={sceneSet}
            data-chb-repeat={repeat ? "yes" : "no"}
            data-chb-fit={phase === "START" ? (fitWidth === undefined ? "checking" : fitWidth === null ? "tooSmall" : "ok") : undefined}
            data-chb-ui-language={uiLanguage}
            data-chb-version-task={CHANGE_BLINDNESS_TASK_VERSION}
        >
            {practicePart && <PracticeBadge />}

            <div inert={inert} className="flex w-full flex-col items-center">
                {/* the stage: hidden on the screens between (by class: a display class would override the hidden attribute) */}
                <div
                    ref={stageRef}
                    hidden={!onStage}
                    className={cn("relative flex-col items-center [touch-action:manipulation]", onStage ? "flex" : "hidden")}
                    style={{ width }}
                    data-chb-stage=""
                    data-chb-segment={segment}
                    data-chb-trial={current ? current.index + 1 : undefined}
                    data-chb-scene={current ? current.planned.scene : undefined}
                    data-chb-condition={current ? current.planned.condition : undefined}
                    data-chb-box={phase === "FEEDBACK" && current ? CHB_SCENES[current.planned.scene].changeField : undefined}
                    data-chb-scene-width={sceneWidth ?? undefined}
                >
                    <div role="status" className="flex w-full items-center justify-center text-sm font-medium text-muted-foreground" style={{ height: S.STATUS_ROW_PX }} data-chb-progress="">
                        {progress}
                    </div>
                    <div
                        aria-live="polite"
                        className="flex w-full items-center justify-center overflow-hidden px-1 text-center text-sm text-foreground"
                        style={{ height: S.MESSAGE_ROW_PX, minHeight: S.MESSAGE_ROW_PX, maxHeight: S.MESSAGE_ROW_PX, lineHeight: "20px" }}
                        data-chb-message={message ?? ""}
                    >
                        <p className="m-0 line-clamp-2"><MessageText message={message} /></p>
                    </div>
                    <div
                        ref={pictureBoxRef}
                        className="relative shrink-0 select-none overflow-hidden [-webkit-touch-callout:none] [forced-color-adjust:none]"
                        style={{ width, height, marginTop: S.GAP_ABOVE_PICTURE_PX, marginBottom: S.GAP_BELOW_PICTURE_PX, boxShadow: `0 0 0 1px ${S.FRAME_COLOUR}`, background: S.BLANK_COLOUR }}
                        onPointerDown={onPictureDown}
                        data-chb-picture=""
                    >
                        {/* the picture's name sits on the layers only: the grid's radio boxes
                            must not be children of an image (its children are presentational) */}
                        <div role="img" aria-label="Picture" className="absolute inset-0" data-chb-picture-layers="">
                            <div ref={(element) => { layerRefs.current.A = element }} className="absolute inset-0" style={LAYER_STYLE} data-chb-layer="A">
                                <ChangeBlindnessScene sceneId={scene} version="A" width={width} />
                            </div>
                            <div ref={(element) => { layerRefs.current.B = element }} className="absolute inset-0" style={LAYER_STYLE} data-chb-layer="B">
                                <ChangeBlindnessScene sceneId={scene} version="Aprime" width={width} />
                            </div>
                            <div ref={(element) => { layerRefs.current.blank = element }} className="absolute inset-0" style={BLANK_STYLE} data-chb-layer="blank" />
                        </div>
                        {phase === "LOCATE" && current && (
                            <>
                                <SceneOverlay sceneId={scene} grid />
                                <ChangeLocationGrid chosen={chosen} focused={focused} armed={() => performance.now() >= armedAtRef.current} onChoose={chooseField} fieldRefs={fieldRefs} />
                            </>
                        )}
                        {phase === "FEEDBACK" && current && (
                            <SceneOverlay sceneId={scene} ring chosen={feedbackOutcome === "w" ? chosen : null} />
                        )}
                    </div>
                    {searching ? (
                        <button
                            ref={actionRef}
                            type="button"
                            {...fields.fieldProps(0)}
                            className={actionClass}
                            style={{ height: S.ACTION_PX }}
                            data-chb-action="found"
                        >
                            <span>Found it</span>
                            {keysShown && <kbd aria-hidden="true" className="font-mono text-xs font-bold text-[#404040]">Space</kbd>}
                        </button>
                    ) : (
                        <button
                            ref={actionRef}
                            type="button"
                            disabled={actionDisabled}
                            className={actionClass}
                            style={{ height: S.ACTION_PX }}
                            onClick={phase === "LOCATE" ? confirmLocate : phase === "FEEDBACK" ? onNext : undefined}
                            {...keyButton}
                            data-chb-action={phase === "LOCATE" ? "confirm" : phase === "FEEDBACK" ? "next" : "wait"}
                        >
                            {phase === "LOCATE" ? <span>Confirm choice</span> : phase === "FEEDBACK" && lastPicture ? <span>Continue</span> : phase === "FEEDBACK" ? <span>Next picture</span> : <span>Found it</span>}
                        </button>
                    )}
                </div>

                {phase === "START" && (
                    <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-chb-start="">
                        <div className="space-y-3 text-left text-base"><IntroText /></div>
                        <p className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-left text-sm" data-chb-content-note="">In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.</p>
                        {reducedMotion && <p className="text-sm font-medium" data-chb-reduced-motion="">Your device is set to reduce motion. This task flickers; you can skip it.</p>}
                        {fitWidth === null && <StageFitNotice />}
                        <div className="flex flex-wrap justify-center gap-3">
                            {fitWidth !== null && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={typeof fitWidth !== "number"} {...keyButton} onClick={onStartPractice} data-chb-start-practice="">Start practice</Button>}
                            <Button size="lg" variant="outline" className="min-h-[44px]" {...keyButton} onClick={onSkip} data-chb-skip="">Skip task</Button>
                        </div>
                    </div>
                )}

                {phase === "PRACTICE_END" && (
                    <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-chb-practice-end="">
                        <p className="text-base font-semibold">Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.</p>
                        <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" {...keyButton} onClick={onStartMain} data-chb-start-main="">Start the pictures</Button>
                    </div>
                )}

                {phase === "PAUSED" && (
                    <div className="mt-2 flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-chb-pause={pauseKind}>
                        <p role="status" className="text-base font-semibold" data-chb-pause-text=""><PauseText kind={pauseKind} /></p>
                        <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" {...keyButton} onClick={onResume} data-chb-resume="">Resume</Button>
                    </div>
                )}

                {phase === "DONE" && (
                    <p role="status" className="mt-2 max-w-xl px-2 text-center text-lg font-semibold">Done – thank you!</p>
                )}
            </div>

            {/* at least 32 px below the action button, outside the stage */}
            {endControl}

            {/* the room check measures this box: the runner's width, no height */}
            {phase === "START" && <div ref={probeBoxRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-chb-probe-box="" />}
        </div>
    )
}

// --- summary ----------------------------------------------------------------------------------

function isValue(value: number | null | undefined): value is number {
    return typeof value === "number" && Number.isFinite(value)
}

// a missing value: the platform dash, read as "missing"
const MissingValue = () => (
    <><span aria-hidden="true">{NO_VALUE}</span><span className="sr-only">missing</span></>
)

const SecondsValue = ({ ms, locale, signed }: { ms: number | null | undefined; locale: string; signed?: boolean }) => (
    isValue(ms) ? <>{formatChbSeconds(ms, locale, signed)}</> : <MissingValue />
)

const FIG = { WIDTH: 320, HEIGHT: 150, LEFT: 96, RIGHT: 304, ROW_F: 30, ROW_D: 70, AXIS_Y: 96, TICK_Y: 112, LEGEND_Y: 140 } as const

// The personal figure: two rows (with / without the blank) over an axis
// 0-30 s; per picture a filled circle at its time (found), an open square
// at 30 s (wrong box) or an open circle at 30 s (not found); the row's
// median as a short vertical stroke; technical pictures are missing
const PersonalFigure = ({ summary }: { summary: ChangeBlindnessSummary }) => {
    const tokens = decodeChbTokens(summary.trialsMain)
    if (tokens.length === 0) return null
    const x = (ms: number) => FIG.LEFT + ((FIG.RIGHT - FIG.LEFT) * Math.min(ms, CHB_TIMING.LIMIT_MS)) / CHB_TIMING.LIMIT_MS
    const row = (condition: ChbCondition) => tokens.filter((token) => token.condition === condition && (token.outcome === "g" || token.outcome === "w" || token.outcome === "n"))
    const rows: Array<{ condition: ChbCondition; y: number; median: number | null }> = [
        { condition: "f", y: FIG.ROW_F, median: summary.medianFlickerMs },
        { condition: "d", y: FIG.ROW_D, median: summary.medianDirectMs }
    ]
    return (
        <figure className="space-y-1.5" data-chb-own-figure="">
            <svg viewBox={`0 0 ${FIG.WIDTH} ${FIG.HEIGHT}`} className="h-auto w-full max-w-[360px] text-foreground" role="img" aria-label="Your 12 searches">
                <text x={FIG.LEFT - 8} y={FIG.ROW_F + 4} textAnchor="end" fontSize="11" fill="currentColor">with the blank</text>
                <text x={FIG.LEFT - 8} y={FIG.ROW_D + 4} textAnchor="end" fontSize="11" fill="currentColor">without the blank</text>
                <line x1={FIG.LEFT} x2={FIG.RIGHT} y1={FIG.AXIS_Y} y2={FIG.AXIS_Y} stroke="currentColor" strokeOpacity={0.4} />
                {[0, 10, 20, 30].map((tick) => (
                    <g key={tick}>
                        <line x1={x(tick * 1000)} x2={x(tick * 1000)} y1={FIG.AXIS_Y} y2={FIG.AXIS_Y + 4} stroke="currentColor" strokeOpacity={0.4} />
                        <text x={x(tick * 1000)} y={FIG.TICK_Y} textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.75">{`${tick} s`}</text>
                    </g>
                ))}
                {rows.map(({ condition, y, median }) => (
                    <g key={condition} data-chb-own-row={condition}>
                        <line x1={FIG.LEFT} x2={FIG.RIGHT} y1={y} y2={y} stroke="currentColor" strokeOpacity={0.15} />
                        {row(condition).map((token, index) => {
                            if (token.outcome === "g" && token.searchMs !== null) return <circle key={index} cx={x(token.searchMs)} cy={y} r={4} fill="currentColor" fillOpacity={0.8} />
                            if (token.outcome === "w") return <rect key={index} x={x(CHB_TIMING.LIMIT_MS) - 4} y={y - 4} width={8} height={8} fill="none" stroke="currentColor" strokeWidth={1.5} />
                            return <circle key={index} cx={x(CHB_TIMING.LIMIT_MS)} cy={y} r={4} fill="none" stroke="currentColor" strokeWidth={1.5} />
                        })}
                        {isValue(median) && <line x1={x(median)} x2={x(median)} y1={y - 11} y2={y + 11} stroke="currentColor" strokeWidth={2.5} data-chb-own-median="" />}
                    </g>
                ))}
            </svg>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" data-chb-own-legend="">
                <span className="inline-flex items-center gap-1.5"><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="currentColor" /></svg><span>found</span></span>
                <span className="inline-flex items-center gap-1.5"><svg width="10" height="10" aria-hidden="true"><rect x="1" y="1" width="8" height="8" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg><span>{"wrong box (counts as 30 s)"}</span></span>
                <span className="inline-flex items-center gap-1.5"><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg><span>{"not found (30 s)"}</span></span>
                <span className="inline-flex items-center gap-1.5"><svg width="10" height="12" aria-hidden="true"><line x1="5" x2="5" y1="0" y2="12" stroke="currentColor" strokeWidth="2.5" /></svg><span>median</span></span>
            </div>
        </figure>
    )
}

const SENTENCE = "text-sm leading-relaxed text-foreground/85"

// the result sentence (a value), or why it is missing
const ResultSentence = ({ summary, locale }: { summary: ChangeBlindnessSummary; locale: string }) => {
    if (!isValue(summary.blankEffectMs) || !isValue(summary.medianDirectMs) || !isValue(summary.medianFlickerMs)) {
        return <p className={SENTENCE} data-chb-personal="noValue"><span>Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.</span></p>
    }
    const direct = formatChbSeconds(summary.medianDirectMs, locale)
    const difference = chbSecondsParts(summary.blankEffectMs, locale)
    if (summary.medianFlickerMs >= CHB_TIMING.LIMIT_MS) {
        return (
            <p className={SENTENCE} data-chb-personal="limit">
                <span>{"With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, "}</span>{direct}<span>{" s, that is at least "}</span>{difference.text}<span>{" s longer."}</span>
            </p>
        )
    }
    const flicker = formatChbSeconds(summary.medianFlickerMs, locale)
    return (
        <p className={SENTENCE} data-chb-personal={difference.sign > 0 ? "longer" : difference.sign < 0 ? "shorter" : "same"}>
            <span>With the blank, your median search time was </span>{flicker}<span>{" s; without it, "}</span>{direct}
            {difference.sign === 0
                ? <span>{" s, the same."}</span>
                : <><span>{" s, that is "}</span>{difference.text}{difference.sign > 0 ? <span>{" s longer."}</span> : <span>{" s shorter."}</span>}</>}
        </p>
    )
}

const MedianTile = ({ ms, locale }: { ms: number | null; locale: string }) => (
    isValue(ms) && ms >= CHB_TIMING.LIMIT_MS ? <span>{"30 s (time limit)"}</span> : <SecondsValue ms={ms} locale={locale} />
)

const SummaryComp = ({ summary, shared }: { summary: ChangeBlindnessSummary; shared?: boolean }) => {
    const locale = useLocale()
    const flicker = chbParseCounts(summary.countsFlicker)
    const direct = chbParseCounts(summary.countsDirect)
    const values = !summary.skipped && !summary.endedEarly
    const unitOf = (ms: number | null) => (isValue(ms) && ms < CHB_TIMING.LIMIT_MS ? "s" : undefined)
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Change blindness: the flicker paradigm with and without a blank</p>
            {summary.skipped ? (
                // "counted" only where the run is shared with a class (not on /try)
                <p className={SENTENCE} data-chb-personal="skipped"><span>You skipped the task.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : summary.endedEarly ? (
                <p className={SENTENCE} data-chb-personal="endedEarly"><span>You ended the task early. This round gives no comparison.</span>{shared && <>{" "}<span>It does not count towards the class result.</span></>}</p>
            ) : null}
            {values && (
                <>
                    <SummaryGrid>
                        <SummaryTile label="With the blank (median)" value={<MedianTile ms={summary.medianFlickerMs} locale={locale} />} unit={unitOf(summary.medianFlickerMs)} emphasis />
                        <SummaryTile label="Without the blank (median)" value={<MedianTile ms={summary.medianDirectMs} locale={locale} />} unit={unitOf(summary.medianDirectMs)} />
                        <SummaryTile label="Your difference" value={<SecondsValue ms={summary.blankEffectMs} locale={locale} signed />} unit={isValue(summary.blankEffectMs) ? "s" : undefined} />
                        <SummaryTile label="Found with / without the blank" value={<>{flicker?.g ?? 0}<span> / </span>{direct?.g ?? 0}<span> of 6</span></>} />
                        <SummaryTile
                            label="With the blank: central object / marginal detail"
                            value={<><SecondsValue ms={summary.medFlickerCentralMs} locale={locale} /><span> / </span><SecondsValue ms={summary.medFlickerMarginalMs} locale={locale} /></>}
                            unit={isValue(summary.medFlickerCentralMs) || isValue(summary.medFlickerMarginalMs) ? "s" : undefined}
                        />
                    </SummaryGrid>
                    <p className="text-xs text-muted-foreground" data-chb-blank-note=""><span>Blank = the brief grey field between the two versions.</span></p>
                    <PersonalFigure summary={summary} />
                    <ResultSentence summary={summary} locale={locale} />
                    {summary.repeat && (
                        <p className={SENTENCE} data-chb-personal-note="repeat"><span>This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.</span></p>
                    )}
                </>
            )}
        </div>
    )
}

// --- the lecturer panel "Show the scenes" -----------------------------------------------------

const PANEL_LINE = "text-xs leading-snug text-muted-foreground"

// one condition's class values of a scene: "{m} s · {p} % found (n = {k})", a dash at n = 0
const SceneValues = ({ label, n, m, p, locale }: { label: "with" | "without"; n: number; m: number | null; p: number | null; locale: string }) => (
    <p className={PANEL_LINE} data-chb-panel-values={label}>
        {label === "with" ? <span>with the blank: </span> : <span>without the blank: </span>}
        {n === 0 || m === null || p === null
            ? <span>{NO_VALUE}</span>
            : <><span>{formatChbSeconds(m, locale)}</span><span>{" s · "}</span><span>{p}</span><span>{" % found (n = "}</span><span>{n}</span><span>)</span></>}
    </p>
)

// the demonstration: the same steps and switching rule (a measurement
// before the start, timed steps with a capped tolerance), never by itself,
// stopped after 60 s
const SceneDemo = ({ sceneId, onBack, variant }: { sceneId: ChbSceneId; onBack: () => void; variant?: "projector" | "dashboard" }) => {
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const layerRefs = useRef<Record<ChbVersionShown, HTMLDivElement | null>>({ A: null, B: null, blank: null })
    const handleRef = useRef<FrameSequenceHandle<string> | null>(null)
    const timerRef = useRef(0)
    const runRef = useRef(0)
    const [playing, setPlaying] = useState<ChbCondition | null>(null)
    const [ring, setRing] = useState(false)
    // opened from a scene button: the keyboard focus moves to the heading
    const headingRef = useRef<HTMLParagraphElement>(null)
    useEffect(() => {
        headingRef.current?.focus({ preventScroll: true })
    }, [])
    const show = useCallback((version: ChbVersionShown) => {
        for (const key of ["A", "B", "blank"] as const) {
            const layer = layerRefs.current[key]
            if (layer) layer.style.opacity = key === version ? "1" : "0"
        }
    }, [])
    const stop = useCallback(() => {
        runRef.current += 1
        handleRef.current?.stop()
        handleRef.current = null
        cancelMeasure()
        window.clearTimeout(timerRef.current)
        show("A")
        setPlaying(null)
    }, [cancelMeasure, show])
    useEffect(() => {
        show("A")
        return () => {
            handleRef.current?.stop()
            window.clearTimeout(timerRef.current)
        }
    }, [show])
    const play = async (condition: ChbCondition) => {
        stop()
        const run = runRef.current
        setRing(false)
        setPlaying(condition)
        const result = await measure()
        if (runRef.current !== run) return
        const steps = chbPictureSteps(condition, { pre: false, planMs: CHB_TIMING.DEMO_LIMIT_MS })
        handleRef.current = startSequence(steps.map((step) => ({
            id: step.id,
            ...(typeof step.durationMs === "number" ? { durationMs: step.durationMs } : {}),
            enter: () => {
                if (runRef.current !== run) return
                if (step.kind === "end") {
                    stop()
                    return
                }
                show(step.version)
            }
        })), chbTolerance(result.frameMs))
        timerRef.current = window.setTimeout(() => {
            if (runRef.current === run) stop()
        }, CHB_TIMING.DEMO_LIMIT_MS)
    }
    const definition = CHB_SCENES[sceneId]
    const number = MAIN_IDS.indexOf(sceneId) + 1
    const big = variant === "projector"
    return (
        <div className="space-y-3" data-chb-panel-demo={sceneId}>
            <p ref={headingRef} tabIndex={-1} className={cn("font-semibold text-foreground outline-none", big ? "text-lg" : "text-sm")}><span>{number}</span><span>{" · "}</span><span>{definition.name.en}</span></p>
            <div className="relative w-full max-w-[640px] overflow-hidden" style={{ aspectRatio: "4 / 3", boxShadow: `0 0 0 1px ${S.FRAME_COLOUR}` }}>
                <div ref={(element) => { layerRefs.current.A = element }} className="absolute inset-0" style={LAYER_STYLE}><ChangeBlindnessScene sceneId={sceneId} version="A" /></div>
                <div ref={(element) => { layerRefs.current.B = element }} className="absolute inset-0" style={LAYER_STYLE}><ChangeBlindnessScene sceneId={sceneId} version="Aprime" /></div>
                <div ref={(element) => { layerRefs.current.blank = element }} className="absolute inset-0" style={{ ...LAYER_STYLE, background: S.BLANK_COLOUR }} />
                {ring && playing === null && <SceneOverlay sceneId={sceneId} ring />}
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" variant={playing === "f" ? "default" : "outline"} onClick={() => void play("f")} data-chb-panel-play="f">Play with the blank</Button>
                <Button size="sm" variant={playing === "d" ? "default" : "outline"} onClick={() => void play("d")} data-chb-panel-play="d">Play without the blank</Button>
                <Button size="sm" variant="outline" disabled={playing === null} onClick={stop} data-chb-panel-stop="">Stop</Button>
                <Button size="sm" variant="outline" aria-pressed={ring} disabled={playing !== null} onClick={() => setRing((value) => !value)} data-chb-panel-ring="">Show the change</Button>
                <Button size="sm" variant="ghost" onClick={() => { stop(); onBack() }} data-chb-panel-back="">Back to all scenes</Button>
            </div>
            <p className={PANEL_LINE}><span>Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.</span></p>
        </div>
    )
}

const PanelComp = ({ data, variant }: ProjectorPanelProps) => {
    const locale = useLocale()
    const [open, setOpen] = useState<ChbSceneId | null>(null)
    const panel = readChbPanelData(data)
    const valuesOf = (id: ChbSceneId): ChbPanelScene | null => panel?.scenes.find((entry) => entry.id === id) ?? null
    const big = variant === "projector"
    // "Back to all scenes" returns the keyboard focus to the scene's button
    const sceneButtonRefs = useRef<Partial<Record<ChbSceneId, HTMLButtonElement | null>>>({})
    const returnToRef = useRef<ChbSceneId | null>(null)
    useEffect(() => {
        if (open !== null || returnToRef.current === null) return
        sceneButtonRefs.current[returnToRef.current]?.focus({ preventScroll: true })
        returnToRef.current = null
    }, [open])
    if (open) return <div onClick={(event) => event.stopPropagation()}><SceneDemo sceneId={open} variant={variant} onBack={() => { returnToRef.current = open; setOpen(null) }} /></div>
    const groups: Array<{ id: "central" | "marginal"; ids: ChbSceneId[] }> = [
        { id: "central", ids: MAIN_IDS.filter((id) => CHB_SCENES[id].interest === "central") },
        { id: "marginal", ids: MAIN_IDS.filter((id) => CHB_SCENES[id].interest === "marginal") }
    ]
    return (
        <div className="space-y-4" onClick={(event) => event.stopPropagation()} data-chb-panel="">
            {groups.map((group) => (
                <section key={group.id} className="space-y-2" data-chb-panel-group={group.id}>
                    <h4 className={cn("font-semibold text-foreground", big ? "text-base" : "text-sm")}>{group.id === "central" ? <span>Central objects</span> : <span>Marginal details</span>}</h4>
                    <ul className={cn("grid gap-3", big ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3")}>
                        {group.ids.map((id) => {
                            const values = valuesOf(id)
                            return (
                                <li key={id}>
                                    <button ref={(element) => { sceneButtonRefs.current[id] = element }} type="button" className="w-full rounded-lg border border-border/70 p-2 text-left hover:bg-muted/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" onClick={() => setOpen(id)} data-chb-panel-scene={id}>
                                        <div className="relative w-full overflow-hidden" style={{ aspectRatio: "4 / 3", boxShadow: `0 0 0 1px ${S.FRAME_COLOUR}` }}>
                                            <ChangeBlindnessScene sceneId={id} version="A" />
                                            <SceneOverlay sceneId={id} ring />
                                        </div>
                                        <p className={cn("mt-1 font-medium text-foreground", big ? "text-sm" : "text-xs")}><span>{MAIN_IDS.indexOf(id) + 1}</span><span>{" · "}</span><span>{CHB_SCENES[id].name.en}</span></p>
                                        <SceneValues label="with" n={values?.fn ?? 0} m={values?.fm ?? null} p={values?.ff ?? null} locale={locale} />
                                        <SceneValues label="without" n={values?.dn ?? 0} m={values?.dm ?? null} p={values?.df ?? null} locale={locale} />
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                </section>
            ))}
            <p className={PANEL_LINE}><span>The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.</span></p>
        </div>
    )
}

export const changeBlindnessTask: TaskNode<Record<string, never>, ChbRecord, ChangeBlindnessSummary> = {
    taskName: "change_blindness",
    taskVersion: CHANGE_BLINDNESS_TASK_VERSION,
    displayName: "What Changes?",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    ProjectorPanel: { label: "Show the scenes", labelKey: "pages.instructorSession.projector.taskPanel.change_blindness", title: "The twelve scenes and their changes", titleKey: "pages.instructorSession.projector.taskPanelTitle.change_blindness", Component: PanelComp, dashboard: true },
    // a skipped run gets no result hint; an ended or a complete one keeps it (Lane G, piece A)
    resultHintFor: (summary) => summary.skipped !== true,
    computeSummary: (records) => computeChangeBlindnessSummary(records),
    validateConfig: () => ({})
}
