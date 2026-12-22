"use client"
// Affect Misattribution Procedure, shown to students as "Judging symbols"
// (v0.16.6): after a fixation cross (500 ms) a photo or a plain grey square
// appears for 75 ms in a 250 x 200 CSS px frame, then the empty frame for
// 125 ms (SOA 200 ms), an unfamiliar symbol of our own for 100 ms (160 x 160
// px), then a black-and-white mask until the student judges the symbol as
// rather pleasant or rather unpleasant (F / J or the two answer fields under
// the frame; which side means pleasant is balanced across the class by the
// server), at most 5000 ms from the mask's onset. The chosen field is marked
// briefly without colour for right or wrong; then 300 ms of empty frame
// (practice: 1000 ms with "Answer recorded" or "Please answer once the
// pattern appears"). 6 practice trials (at least 4 answers in time, else one
// repeat in a new order; a second miss ends the run without the main part),
// then 60 trials in two sections of 30 with a voluntary pause between them,
// and one optional, non-judging question at the end.
//
// Presentation: every photo is loaded and decoded before the start (the
// pictures' error text and a retry otherwise; never a placeholder) and
// mounted as a hidden layer of the frame, so its first showing never waits
// for a decode. The phases are switched inside animation-frame callbacks at
// the frame nearest to their plan (useFrameTiming.ts, measured before the
// practice, the sections and after a pause); the frame timestamps give the
// measured photo, blank and symbol durations, and a phase more than 35 ms off
// its plan makes the trial technically invalid without a pause. A hidden
// page, a window that loses the focus, or a change of the window width, the
// zoom, the pinch zoom, the orientation or the frame's position from the
// fixation to the answer voids the trial and pauses the run; Continue checks
// the room again and goes on with the next planned trial (a voided practice
// trial is shown again); nothing is replaced. Answers count only from the
// mask's onset; earlier new presses or touches are counted and ignored; a
// held key never answers; one answer per trial.
// First participation per access: the first practice trial marks the device
// for the session run; a later run there is flagged as a repeat
// (repeatMarker.ts), kept apart by the server and left out of the class.
// Orders, records and scoring: affectMisattributionLogic.ts; material:
// affectMisattributionMaterials.ts; numbers: taskMetadata.ts (AMP_*).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { MaterialCredits } from "@/components/tasks/MaterialCredits"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { cn } from "@/lib/utils"
import { useTouchDevice } from "@/lib/useTouchDevice"
import {
    AMP_INTERRUPTIONS,
    buildAmpPlan,
    buildAmpTrialRecord,
    categoryForSide,
    computeAffectMisattributionSummary,
    countedPracticeTrials,
    drawPleasantSide,
    isAmpEndRecord,
    isPleasantSide,
    isTimelyPracticeAnswer,
    sideForKey,
    type AmpAwareness,
    type AmpEndRecord,
    type AmpInputMethod,
    type AmpItem,
    type AmpRecord,
    type AmpSide,
    type AmpStage,
    type AmpStep,
    type AmpSummary,
    type AmpTechnical,
    type AmpTrial,
    type AmpTrialEnd
} from "./affectMisattributionLogic"
import { AMP_DEMO_SYMBOL_IDS, AMP_MASK, AMP_MATERIAL_INFO, AMP_PHOTOS, AMP_SYMBOLS, photoUrl } from "./affectMisattributionMaterials"
import { AMP_MASK_GEOMETRY } from "./affectMisattributionGeometry"
import { useImagePreload } from "./imageAssets"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import { NO_VALUE } from "./summaryFormat"
import { AFFECT_MISATTRIBUTION_TASK_VERSION, AMP_GEOMETRY, AMP_MATERIAL_VERSION, AMP_STAGE, AMP_STRUCTURE, AMP_TIMING, type AffectMisattributionSettings, type AmpPleasantSide } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed, isSeed } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import { numberTag } from "../locale"

// assumed until the frames are measured
const FALLBACK_FRAME_MS = 1000 / 60
// the frame and the two answer fields under it, with their gap and a little
// room: the height that must be visible below the page's sticky header
const FRAME_AND_FIELDS_PX = AMP_GEOMETRY.FRAME_HEIGHT_PX + 12 + 56 + 12

// the bottom of the page's sticky header (0 without one): the part of the
// window above it hides what scrolls under it
function stickyHeaderBottom(): number {
    const header = typeof document !== "undefined" ? document.querySelector<HTMLElement>(".app-header") : null
    if (!header) return 0
    const position = getComputedStyle(header).position
    return position === "sticky" || position === "fixed" ? Math.max(0, header.getBoundingClientRect().bottom) : 0
}
const PHOTO_URLS = AMP_PHOTOS.map(photoUrl)

// --- the run's order --------------------------------------------------------

const RUN_STORAGE_PREFIX = "classperiment.amp-run:"

function runStorageKey(): string | null {
    if (typeof window === "undefined") return null
    return `${RUN_STORAGE_PREFIX}${window.location.pathname}${window.location.search}`
}

// the seed stored for this tab and page, else a new one (storage may be
// blocked: then it lives in memory only); a reload rebuilds the same pairs
function loadOrDrawSeed(): number {
    const key = runStorageKey()
    try {
        const stored = key ? Number(window.sessionStorage.getItem(key)) : NaN
        if (isSeed(stored)) return stored
    } catch {
        // unreadable: draw afresh
    }
    const seed = drawSeed()
    try {
        if (key) window.sessionStorage.setItem(key, String(seed))
    } catch {
        // blocked: keep it in memory
    }
    return seed
}

function clearStoredSeed() {
    const key = runStorageKey()
    try {
        if (key) window.sessionStorage.removeItem(key)
    } catch {
        // nothing stored
    }
}

// --- the material ---------------------------------------------------------------

// one of our symbols: black open strokes on white, 160 x 160 CSS px (or a
// miniature of it)
export const AmpSymbolGlyph = ({ id, size = AMP_GEOMETRY.SYMBOL_PX, className }: { id: string; size?: number; className?: string }) => {
    const strokes = AMP_SYMBOLS[id] ?? []
    return (
        <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true" focusable="false" className={cn("block", className)} data-amp-symbol={id}>
            <rect width={160} height={160} fill="#ffffff" />
            <g stroke="#000000" strokeWidth={AMP_MATERIAL_INFO.strokeWidth} strokeLinecap="butt" fill="none">
                {strokes.map((stroke, index) => <line key={index} x1={stroke.x1} y1={stroke.y1} x2={stroke.x2} y2={stroke.y2} />)}
            </g>
        </svg>
    )
}

// the fixed mask: 16 x 16 cells of 10 CSS px, 128 black
const MASK_CELLS = Array.from(AMP_MASK).flatMap((cell, index) => (cell === "1" ? [index] : []))
export const AmpMaskGlyph = ({ size = AMP_GEOMETRY.SYMBOL_PX, className }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true" focusable="false" shapeRendering="crispEdges" className={cn("block", className)} data-amp-mask="">
        <rect width={160} height={160} fill="#ffffff" />
        <g fill="#000000">
            {MASK_CELLS.map((index) => (
                <rect key={index} x={(index % AMP_MASK_GEOMETRY.CELLS) * AMP_MASK_GEOMETRY.CELL_PX} y={Math.floor(index / AMP_MASK_GEOMETRY.CELLS) * AMP_MASK_GEOMETRY.CELL_PX} width={AMP_MASK_GEOMETRY.CELL_PX} height={AMP_MASK_GEOMETRY.CELL_PX} />
            ))}
        </g>
    </svg>
)

// the specification's mapping line, both categories mirrored for the right side
const MappingSentence = ({ pleasantSide, className }: { pleasantSide: AmpPleasantSide; className?: string }) => (
    <p className={cn("text-lg font-semibold", className)} data-amp-mapping-sentence={pleasantSide}>
        {pleasantSide === "left"
            ? "F / left: rather pleasant. J / right: rather unpleasant."
            : "F / left: rather unpleasant. J / right: rather pleasant."}
    </p>
)

const CategoryLabel = ({ category }: { category: "pleasant" | "unpleasant" }) => (
    category === "pleasant" ? <span>rather pleasant</span> : <span>rather unpleasant</span>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Judging symbols</h3>
        <p>You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p>Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.</p>
        {/* exactly two demonstration symbols, never used in the run, no example answer */}
        <div className="not-prose space-y-2">
            <p className="text-sm font-medium">Two symbols of the kind you will judge:</p>
            <div className="flex flex-wrap gap-4">
                {AMP_DEMO_SYMBOL_IDS.map((id) => (
                    <div key={id} className="border border-border bg-white p-1 [forced-color-adjust:none]">
                        <AmpSymbolGlyph id={id} size={96} />
                    </div>
                ))}
            </div>
        </div>
        <p className="mt-4 text-sm italic text-muted-foreground">6 practice trials, then 60 trials in 2 sections</p>
    </div>
)

// a static miniature of one trial: grey frame, symbol, mask; never a photo
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-2" aria-hidden="true">
        <div className="flex items-center gap-2 [forced-color-adjust:none]">
            <div className="h-[64px] w-[80px] border border-border" style={{ background: AMP_GEOMETRY.GREY }} />
            <span className="text-base text-muted-foreground/60">→</span>
            <div className="border border-border"><AmpSymbolGlyph id={AMP_DEMO_SYMBOL_IDS[0]} size={56} /></div>
            <span className="text-base text-muted-foreground/60">→</span>
            <div className="border border-border"><AmpMaskGlyph size={56} /></div>
        </div>
    </div>
)

// --- runner -----------------------------------------------------------------------

type Step = AmpStep | "iti"
type Phase =
    | "START"
    | "MEASURE"
    | "TRIAL"
    | "PRACTICE_RETRY"
    | "PRACTICE_END"
    | "PRACTICE_PASSED"
    | "SECTION_PAUSE"
    | "PAUSED"
    | "AWARENESS"
    | "THANKS"
    | "COMPLETE"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_RETRY", "PRACTICE_END", "PRACTICE_PASSED", "SECTION_PAUSE", "PAUSED", "AWARENESS"])
// screens that check the room before their button
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_RETRY", "PRACTICE_PASSED", "SECTION_PAUSE", "PAUSED"])
// the steps from the fixation to the answer: the guarded part of a trial
const GUARDED_STEPS: ReadonlySet<Step> = new Set<Step>(["fixation", "prime", "blank", "symbol", "mask"])
// keys that would scroll the page: never while a trial is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])

interface Presented {
    item: AmpItem
    stage: AmpStage
    index: number
    round: number | null
}

interface Pause {
    reason: "hidden" | "geometry"
    voided: boolean
    practice: boolean
}

function inputMethodOf(pointerType: string): AmpInputMethod {
    if (pointerType === "touch") return "touch"
    if (pointerType === "pen") return "pen"
    return "mouse"
}

// the view the run compares with: window width, pixel ratio, pinch zoom, orientation
function currentView(): StageSnapshot {
    return captureStage(window, { orientation: currentOrientation() })
}

const AWARENESS_OPTIONS: ReadonlyArray<{ id: AmpAwareness; label: string }> = [
    { id: "symbols", label: "The symbols" },
    { id: "pictures", label: "The preceding pictures" },
    { id: "both", label: "Both" },
    { id: "unsure", label: "Unsure" },
    { id: "none", label: "Prefer not to say" }
]

const RunnerComp = ({ assignment, runContext, onComplete }: { config: AffectMisattributionSettings; assignment?: Record<string, string>; runContext?: TaskRunContext; onComplete: (records: AmpRecord[]) => void }) => {
    const locale = useLocale()
    const isTouchDevice = useTouchDevice()
    // assigned by the server (balanced in blocks of two), drawn on /try; kept for the run
    const [pleasantSide] = useState<AmpPleasantSide>(() => (isPleasantSide(assignment?.pleasantSide) ? assignment.pleasantSide : drawPleasantSide()))
    const [seed] = useState(loadOrDrawSeed)
    const plan = useMemo(() => buildAmpPlan(seed), [seed])
    const mainItems = useMemo(() => plan.sections.flat(), [plan])
    const preload = useImagePreload(PHOTO_URLS)
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const keyGuard = useKeyPressGuard()
    const inSession = runContext?.kind === "session"
    // the first practice trial was started on this device in this session
    // run before: this run is a repeat (the first participation counts);
    // none on /try
    const markerKey = repeatMarkerKey("affect_misattribution", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))

    const [phase, setPhase] = useState<Phase>("START")
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    const [step, setStep] = useState<Step | null>(null)
    const [itiMessage, setItiMessage] = useState<"recorded" | "missing" | null>(null)
    const [chosen, setChosen] = useState<AmpSide | null>(null)
    const [pause, setPause] = useState<Pause>({ reason: "hidden", voided: false, practice: false })
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")
    const [mainDone, setMainDone] = useState(0)
    // the part the run is in: the practice label and the progress line follow it
    const [part, setPart] = useState<AmpStage>("practice")
    const partRef = useRef<AmpStage>("practice")

    const recordsRef = useRef<AmpRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    const maskOnsetRef = useRef<number | null>(null)
    const earlyRef = useRef(0)
    const sequenceRef = useRef<FrameSequenceHandle<AmpStep> | null>(null)
    const practiceRoundRef = useRef(0)
    const practiceTimelyRef = useRef<number[]>([])
    const awarenessRef = useRef<AmpAwareness | null>(null)
    const frameMsRef = useRef<number | null>(null)
    const frameMeasurementsRef = useRef<Array<number | null>>([])
    // what follows the frame measurement, and what Continue after a pause resumes
    const afterMeasureRef = useRef<() => void>(() => undefined)
    const pausedFromRef = useRef<"next" | "repeat" | "restart" | "measure">("next")
    // the view when a screen's button was pressed; a trial that would start
    // in another view pauses first
    const layoutLockRef = useRef<StageSnapshot | null>(null)
    const armedAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const stageRef = useRef<HTMLDivElement>(null)
    const areaRef = useRef<HTMLDivElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    const fixationRef = useRef<HTMLDivElement>(null)
    const greyRef = useRef<HTMLDivElement>(null)
    const symbolRef = useRef<HTMLDivElement>(null)
    const maskRef = useRef<HTMLDivElement>(null)
    const photoRefs = useRef<Map<string, HTMLImageElement>>(new Map())
    const shownRef = useRef<HTMLElement | null>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const revealRef = useRef(true)
    const interruptRef = useRef<(reason: StageGeometryInterruption | "blur") => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    useEffect(() => {
        armedAtRef.current = performance.now() + AMP_TIMING.ARM_MS
    }, [])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + AMP_TIMING.ARM_MS
        setPhase(next)
    }, [])
    const isArmed = useCallback(() => performance.now() >= armedAtRef.current, [])

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    // one layer of the frame visible at a time, switched without React
    const show = useCallback((element: HTMLElement | null) => {
        if (shownRef.current && shownRef.current !== element) shownRef.current.style.visibility = "hidden"
        if (element) element.style.visibility = "visible"
        shownRef.current = element
    }, [])

    // the frame and the answer fields fully in view below the sticky header
    // (the progress line too where there is room)
    const revealArea = useCallback(() => {
        const reveal = () => {
            const area = areaRef.current
            if (!area) return
            const top = stickyHeaderBottom() + 4
            const bottom = window.innerHeight - 4
            const rect = area.getBoundingClientRect()
            const frameTop = stageRef.current?.getBoundingClientRect().top ?? rect.top
            const wantTop = rect.height <= bottom - top ? rect.top : frameTop
            if (wantTop < top) window.scrollBy(0, wantTop - top)
            else if (rect.bottom > bottom) window.scrollBy(0, Math.min(rect.bottom - bottom, wantTop - top))
        }
        reveal()
        window.setTimeout(reveal, 150)
    }, [])

    // --- the room before a button ---------------------------------------------------

    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeRef.current
            if (!box) return
            // a working area of 320 px, and the frame with the two answer
            // fields fitting below the sticky header
            const fits = box.getBoundingClientRect().width >= AMP_STAGE.width && window.innerHeight - stickyHeaderBottom() >= FRAME_AND_FIELDS_PX
            setFit(fits ? "ok" : "tooSmall")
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

    const ready = preload.status === "ready"
    const screenButtonReady = fitEnabled && fit === "ok" && (phase !== "START" || ready)
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, screenButtonReady])

    // --- the run --------------------------------------------------------------------

    const finish = useCallback((skipped: boolean) => {
        const end: AmpEndRecord = {
            kind: "end",
            skipped,
            practiceTimely: practiceTimelyRef.current,
            pleasantSide,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            materialVersion: AMP_MATERIAL_VERSION,
            uiLanguage: locale,
            awareness: awarenessRef.current,
            frameMeasurements: frameMeasurementsRef.current,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            repeat
        }
        recordsRef.current = [...recordsRef.current, end]
        clearStoredSeed()
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, locale, plan, pleasantSide, repeat])

    const startTrial = useCallback((stage: AmpStage, index: number) => {
        const item = stage === "practice" ? plan.practice[Math.max(0, practiceRoundRef.current - 1)]?.[index] : mainItems[index]
        if (!item) return
        // the first practice trial (its photos are part of the material)
        // marks this device for this session run
        if (stage === "practice" && index === 0) setRepeatMarker(markerKey)
        presentationRef.current += 1
        const presented: Presented = { item, stage, index, round: stage === "practice" ? practiceRoundRef.current : null }
        presentedRef.current = presented
        maskOnsetRef.current = null
        earlyRef.current = 0
        setCurrent(presented)
        setItiMessage(null)
        setChosen(null)
        goStep(null)
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [go, goStep, mainItems, markerKey, plan])

    // the next trial, screen or the end
    const advance = useCallback(() => {
        const presented = presentedRef.current
        if (!presented) return
        const next = presented.index + 1
        if (presented.stage === "practice") {
            if (next < AMP_STRUCTURE.PRACTICE_TRIALS) {
                startTrial("practice", next)
                return
            }
            const round = practiceRoundRef.current
            const trials = recordsRef.current.filter((record): record is AmpTrial => !isAmpEndRecord(record))
            const timely = countedPracticeTrials(trials, round).filter(isTimelyPracticeAnswer).length
            practiceTimelyRef.current = [...practiceTimelyRef.current, timely]
            if (timely >= AMP_STRUCTURE.PRACTICE_PASS) {
                reportPracticeEnded()
                go("PRACTICE_PASSED")
            } else if (round < AMP_STRUCTURE.PRACTICE_ATTEMPTS) {
                go("PRACTICE_RETRY")
            } else {
                reportPracticeEnded()
                go("PRACTICE_END")
            }
            return
        }
        if (next >= AMP_STRUCTURE.MAIN_TRIALS) {
            go("AWARENESS")
            return
        }
        if (next === AMP_STRUCTURE.TRIALS_PER_SECTION) {
            go("SECTION_PAUSE")
            return
        }
        startTrial("main", next)
    }, [go, startTrial])

    // one presentation ends: an answer, the time limit, or an interruption
    const finishTrial = useCallback((end: AmpTrialEnd) => {
        const presented = presentedRef.current
        if (!presented || answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current
        const sequence = sequenceRef.current
        sequence?.stop()
        sequenceRef.current = null
        disarmGuard()
        const trial = buildAmpTrialRecord({
            item: presented.item,
            stage: presented.stage,
            index: presented.index,
            practiceRound: presented.round,
            end,
            pleasantSide,
            onsets: sequence?.log().onsets ?? {},
            frameMs: frameMsRef.current,
            earlyPresses: earlyRef.current,
            timestampIso: new Date().toISOString()
        })
        recordsRef.current = [...recordsRef.current, trial]
        if (presented.stage === "main") {
            const done = recordsRef.current.filter((record) => !isAmpEndRecord(record) && record.stage === "main").length
            setMainDone(done)
            reportTaskProgress(done, AMP_STRUCTURE.MAIN_TRIALS)
        }
        show(null)
        if (stageRef.current) stageRef.current.dataset.ampStep = "iti"
        if (end.kind === "technical" && AMP_INTERRUPTIONS.has(end.reason)) {
            // the interruption voided this trial; a practice trial is shown again
            pausedFromRef.current = presented.stage === "practice" ? "repeat" : "next"
            setPause({ reason: end.reason === "hidden" || end.reason === "blur" ? "hidden" : "geometry", voided: true, practice: presented.stage === "practice" })
            goStep(null)
            go("PAUSED")
            return
        }
        if (end.kind === "answer" && trial.side !== null) setChosen(trial.side)
        if (presented.stage === "practice") setItiMessage(trial.response !== null ? "recorded" : "missing")
        goStep("iti")
    }, [disarmGuard, go, goStep, pleasantSide, show])

    // the trial's frames: started once React has rendered the trial
    useLayoutEffect(() => {
        if (presentation === 0) return
        const presented = presentedRef.current
        const stage = stageRef.current
        if (!presented || !stage) return
        // the view changed since the screen's button: pause before this
        // trial, which starts again from its fixation after Continue
        const locked = layoutLockRef.current
        if (locked && compareStage(locked, currentView()) !== null) {
            pausedFromRef.current = "restart"
            setPause({ reason: "geometry", voided: false, practice: presented.stage === "practice" })
            go("PAUSED")
            return
        }
        const primeLayer: HTMLElement | null = presented.item.photoId ? photoRefs.current.get(presented.item.photoId) ?? null : greyRef.current
        const markStep = (id: AmpStep) => {
            stepRef.current = id
            stage.dataset.ampStep = id
        }
        // the trial's first frame has not come yet
        stage.dataset.ampStep = "wait"
        show(null)
        const steps: FrameSequenceStep<AmpStep>[] = [
            {
                id: "fixation",
                durationMs: AMP_TIMING.FIXATION_MS,
                enter: () => {
                    show(fixationRef.current)
                    // from the fixation to the answer the frame must not change
                    armGuard({ element: stage, orientation: true })
                    // the photo is decoded already; this only keeps it ready
                    if (primeLayer instanceof HTMLImageElement && typeof primeLayer.decode === "function") primeLayer.decode().catch(() => undefined)
                }
            },
            { id: "prime", durationMs: AMP_TIMING.PRIME_MS, enter: () => show(primeLayer) },
            { id: "blank", durationMs: AMP_TIMING.BLANK_MS, enter: () => show(null) },
            { id: "symbol", durationMs: AMP_TIMING.SYMBOL_MS, enter: () => show(symbolRef.current) },
            { id: "mask", enter: () => show(maskRef.current) }
        ]
        if (revealRef.current) {
            revealRef.current = false
            revealArea()
        }
        sequenceRef.current = startSequence(steps, frameMsRef.current ?? FALLBACK_FRAME_MS, (id, timestamp) => {
            markStep(id)
            if (id !== "mask") return
            maskOnsetRef.current = timestamp
            goStep("mask")
        })
    }, [presentation, armGuard, go, goStep, revealArea, show, startSequence])

    // an interruption from the fixation to the answer voids the trial;
    // between trials (the interval) it only pauses
    const interrupt = useCallback((reason: StageGeometryInterruption | "blur") => {
        const now = phaseRef.current
        if (now === "MEASURE" && (reason === "hidden" || reason === "blur")) {
            cancelMeasure()
            pausedFromRef.current = "measure"
            setPause({ reason: "hidden", voided: false, practice: partRef.current === "practice" })
            go("PAUSED")
            return
        }
        if (now !== "TRIAL") return
        const answered = answeredRef.current === presentationRef.current
        const currentStep = stepRef.current
        if (!answered && currentStep !== null && GUARDED_STEPS.has(currentStep)) {
            finishTrial({ kind: "technical", reason: reason as AmpTechnical })
            return
        }
        if (!answered && currentStep === null && (reason === "hidden" || reason === "blur")) {
            // the trial's first frame has not come yet: it starts again after the pause
            sequenceRef.current?.stop()
            sequenceRef.current = null
            disarmGuard()
            pausedFromRef.current = "restart"
            setPause({ reason: "hidden", voided: false, practice: presentedRef.current?.stage === "practice" })
            go("PAUSED")
            return
        }
        if (answered && (reason === "hidden" || reason === "blur")) {
            // after the answer: the run pauses, the answer stays
            pausedFromRef.current = "next"
            setChosen(null)
            setItiMessage(null)
            setPause({ reason: "hidden", voided: false, practice: presentedRef.current?.stage === "practice" })
            goStep(null)
            go("PAUSED")
        }
    }, [cancelMeasure, disarmGuard, finishTrial, go, goStep])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // a hidden page and a window without focus (the guard watches the view)
    useEffect(() => {
        const onVisibility = () => {
            if (document.hidden) interruptRef.current("hidden")
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target === window) interruptRef.current("blur")
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
        }
    }, [])

    // the frame measurement before the practice, the sections and after a pause
    useEffect(() => {
        if (phase !== "MEASURE") return
        let cancelled = false
        revealArea()
        const run = async () => {
            let frameMs: number | null = null
            for (let attempt = 0; attempt < 5 && frameMs === null; attempt++) {
                const result = await measure()
                if (cancelled) return
                frameMs = result.frameMs
            }
            if (cancelled) return
            frameMsRef.current = frameMs
            frameMeasurementsRef.current = [...frameMeasurementsRef.current, frameMs === null ? null : Number(frameMs.toFixed(3))]
            afterMeasureRef.current()
        }
        void run()
        return () => {
            cancelled = true
            cancelMeasure()
        }
    }, [cancelMeasure, measure, phase, revealArea])

    // the time limit of the answer, from the mask's frame-stamped onset
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "mask") return
        let timer = 0
        const arm = () => {
            const onset = maskOnsetRef.current ?? performance.now()
            const elapsed = performance.now() - onset
            if (elapsed >= AMP_TIMING.RESPONSE_LIMIT_MS) {
                finishTrial(document.hidden ? { kind: "technical", reason: "hidden" } : { kind: "timeout" })
                return
            }
            timer = window.setTimeout(arm, AMP_TIMING.RESPONSE_LIMIT_MS - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [finishTrial, phase, step])

    // the interval after an answer or the limit, and the closing line
    useEffect(() => {
        if (phase === "TRIAL" && step === "iti") {
            const practice = presentedRef.current?.stage === "practice"
            const highlight = window.setTimeout(() => setChosen(null), AMP_TIMING.HIGHLIGHT_MS)
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "TRIAL" && stepRef.current === "iti") advance()
            }, practice ? AMP_TIMING.PRACTICE_ITI_MS : AMP_TIMING.ITI_MS)
            return () => {
                window.clearTimeout(highlight)
                window.clearTimeout(timer)
            }
        }
        if (phase === "THANKS") {
            const timer = window.setTimeout(() => finish(false), AMP_TIMING.THANKS_MS)
            return () => window.clearTimeout(timer)
        }
    }, [advance, finish, phase, step])

    // --- answers ------------------------------------------------------------------------

    // one answer per trial, only from the mask's onset; a new press before
    // it (from the fixation on) is counted and ignored
    const respond = useCallback((side: AmpSide, method: AmpInputMethod, timeStamp: number) => {
        if (phaseRef.current !== "TRIAL" || answeredRef.current === presentationRef.current) return
        const currentStep = stepRef.current
        const onset = maskOnsetRef.current
        if (currentStep !== "mask" || onset === null || timeStamp < onset) {
            if (currentStep !== null && GUARDED_STEPS.has(currentStep)) earlyRef.current += 1
            return
        }
        finishTrial({ kind: "answer", side, atMs: timeStamp, method })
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
            if (!fresh) return
            respond(side, "key", event.timeStamp)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [keyGuard, respond])

    // touch, pen and mouse answer on the press itself; a finger already down
    // before the mask gives no new press
    const onFieldPointerDown = (side: AmpSide) => (event: React.PointerEvent<HTMLButtonElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return
        event.preventDefault()
        respond(side, inputMethodOf(event.pointerType), event.timeStamp)
    }
    // a click without a pointer press before it (assistive technology)
    const onFieldClick = (side: AmpSide) => (event: React.MouseEvent<HTMLButtonElement>) => {
        if (event.detail !== 0) return
        respond(side, "key", event.timeStamp)
    }

    // --- the buttons of the screens ---------------------------------------------------

    const lockLayout = () => {
        layoutLockRef.current = currentView()
    }
    const measureThen = (next: () => void) => {
        afterMeasureRef.current = next
        go("MEASURE")
    }
    const beginPractice = () => {
        if (!isArmed() || fit !== "ok" || !ready) return
        lockLayout()
        practiceRoundRef.current += 1
        partRef.current = "practice"
        setPart("practice")
        revealRef.current = true
        measureThen(() => startTrial("practice", 0))
    }
    const beginSection = (section: 1 | 2) => {
        if (!isArmed() || fit !== "ok") return
        lockLayout()
        partRef.current = "main"
        setPart("main")
        revealRef.current = true
        reportTaskProgress(section === 1 ? 0 : AMP_STRUCTURE.TRIALS_PER_SECTION, AMP_STRUCTURE.MAIN_TRIALS)
        measureThen(() => startTrial("main", section === 1 ? 0 : AMP_STRUCTURE.TRIALS_PER_SECTION))
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || fit !== "ok") return
        lockLayout()
        revealRef.current = true
        const from = pausedFromRef.current
        if (from === "measure") {
            go("MEASURE")
            return
        }
        const presented = presentedRef.current
        measureThen(() => {
            if ((from === "repeat" || from === "restart") && presented) startTrial(presented.stage, presented.index)
            else advance()
        })
    }
    const onSkip = () => {
        if (isArmed()) finish(true)
    }
    const onPracticeEnd = () => {
        if (isArmed()) finish(false)
    }
    const onAwareness = (answer: AmpAwareness) => {
        if (!isArmed()) return
        awarenessRef.current = answer
        go("THANKS")
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const onStage = phase === "TRIAL" || phase === "MEASURE"
    const practiceStage = (onStage && part === "practice") || (phase === "PAUSED" && pause.practice)
    const section = current?.stage === "main" ? (current.index < AMP_STRUCTURE.TRIALS_PER_SECTION ? 1 : 2) : 0
    const leftCategory = categoryForSide("left", pleasantSide)
    const rightCategory = categoryForSide("right", pleasantSide)

    const progress = (
        <div role="status" className="flex h-5 items-center text-sm font-medium text-muted-foreground" data-amp-progress="">
            {phase === "MEASURE" || !current || current.stage !== part
                ? <span>Get ready …</span>
                : current.stage === "practice"
                    // one inline run: a flex item would drop the spaces at its edges
                    ? <span><span>Practice</span><span> · </span><span>Trial </span>{current.index + 1}<span> of 6</span></span>
                    : <span><span>Section </span>{section}<span> of 2</span><span> · </span>{mainDone}<span> of 60 done</span></span>}
        </div>
    )

    const field = (side: AmpSide, category: "pleasant" | "unpleasant") => (
        <button
            key={side}
            type="button"
            tabIndex={-1}
            className={cn(
                "flex min-h-[56px] touch-manipulation select-none flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-foreground/25 bg-card px-2 text-sm font-semibold text-foreground shadow-sm",
                // the chosen field, briefly: a thick outline, no colour for right or wrong
                chosen === side && "border-foreground ring-4 ring-foreground/60"
            )}
            onPointerDown={onFieldPointerDown(side)}
            onClick={onFieldClick(side)}
            data-amp-field={side}
            data-amp-category={category}
            data-amp-chosen={chosen === side ? "yes" : undefined}
        >
            {!isTouchDevice && <kbd className="font-mono text-xs font-bold text-muted-foreground" data-amp-key="">{side === "left" ? "F" : "J"}</kbd>}
            <CategoryLabel category={category} />
        </button>
    )

    const skipButton = (
        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-amp-skip="">Skip today</Button>
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also the 16 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px working area; a narrower one gets the
        // room notice (AMP_STAGE). The texts keep a padding of their own
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center gap-4 sm:mx-0 sm:w-full"
            data-amp-phase={phase}
            data-amp-part={current?.stage}
            data-amp-index={current ? current.index + 1 : undefined}
            data-amp-condition={phase === "TRIAL" ? current?.item.condition : undefined}
            data-amp-side={pleasantSide}
            data-amp-fit={fitEnabled ? fit : undefined}
            data-amp-images={preload.status}
            data-amp-seed={plan.seed}
            data-amp-main-done={mainDone}
            data-amp-repeat={repeat ? "true" : undefined}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center">
                    {/* the specification's content note before the start */}
                    <p className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm" data-amp-content-note="">The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.</p>
                    {preload.status === "loading" && <p role="status" className="text-base font-medium" data-amp-loading="">Loading the pictures …</p>}
                    {preload.status === "failed" && (
                        <div role="alert" className="flex flex-col items-center gap-3" data-amp-load-failed="">
                            <p className="text-base font-semibold">The pictures have not fully loaded yet. Please try again.</p>
                            <Button size="lg" variant="outline" className="min-h-[44px]" onClick={preload.retry} data-amp-retry="">Try again</Button>
                        </div>
                    )}
                    {ready && (
                        <>
                            <MappingSentence pleasantSide={pleasantSide} />
                            <p>First six practice trials, then two sections of 30 symbols.</p>
                        </>
                    )}
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {ready && fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={beginPractice} data-amp-start="">Start practice</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {onStage && (
                <div ref={areaRef} className="flex flex-col items-center gap-2" data-amp-area="">
                    {progress}
                    {/* the frame: fixed CSS pixels, its own colours whatever the theme */}
                    <div
                        ref={stageRef}
                        className="relative shrink-0 overflow-hidden bg-white shadow-[0_0_0_1px_#d4d4d4] [forced-color-adjust:none]"
                        style={{ width: AMP_GEOMETRY.FRAME_WIDTH_PX, height: AMP_GEOMETRY.FRAME_HEIGHT_PX }}
                        data-amp-stage=""
                    >
                        <div ref={fixationRef} className="absolute inset-0 flex items-center justify-center text-[32px] font-bold leading-none text-black" style={{ visibility: "hidden" }} aria-hidden="true" data-amp-layer="fixation">+</div>
                        <div ref={greyRef} className="absolute inset-0" style={{ visibility: "hidden", background: AMP_GEOMETRY.GREY }} aria-hidden="true" data-amp-layer="grey" />
                        {AMP_PHOTOS.map((photo) => (
                            // every photo mounted ahead of time (decoded before the start)
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                key={photo.id}
                                ref={(element) => {
                                    if (element) photoRefs.current.set(photo.id, element)
                                    else photoRefs.current.delete(photo.id)
                                }}
                                src={photoUrl(photo)}
                                alt=""
                                width={AMP_GEOMETRY.FRAME_WIDTH_PX}
                                height={AMP_GEOMETRY.FRAME_HEIGHT_PX}
                                decoding="sync"
                                draggable={false}
                                className="absolute inset-0 block object-contain"
                                style={{ visibility: "hidden", width: AMP_GEOMETRY.FRAME_WIDTH_PX, height: AMP_GEOMETRY.FRAME_HEIGHT_PX }}
                                data-amp-layer={photo.id}
                            />
                        ))}
                        <div ref={symbolRef} className="absolute inset-0 flex items-center justify-center" style={{ visibility: "hidden" }} aria-hidden="true" data-amp-layer="symbol">
                            {current && <AmpSymbolGlyph id={current.item.symbolId} />}
                        </div>
                        <div ref={maskRef} className="absolute inset-0 flex items-center justify-center" style={{ visibility: "hidden" }} aria-hidden="true" data-amp-layer="mask">
                            <AmpMaskGlyph />
                        </div>
                        {/* the practice interval's sentence, in the empty frame */}
                        {phase === "TRIAL" && step === "iti" && itiMessage && (
                            <div className="absolute inset-0 flex items-center justify-center px-4 text-center text-base font-semibold text-black" data-amp-iti={itiMessage}>
                                {itiMessage === "recorded" ? <span>Answer recorded</span> : <span>Please answer once the pattern appears</span>}
                            </div>
                        )}
                    </div>
                    {/* the two answer fields keep their place for the whole run */}
                    <div className="mt-1 grid w-[280px] grid-cols-2 gap-3" data-amp-fields="">
                        {field("left", leftCategory)}
                        {field("right", rightCategory)}
                    </div>
                </div>
            )}
            {/* announced, not shown twice: the practice interval's sentence */}
            <div role="status" aria-live="polite" className="sr-only">
                {phase === "TRIAL" && step === "iti" && itiMessage && (itiMessage === "recorded" ? <span>Answer recorded</span> : <span>Please answer once the pattern appears</span>)}
            </div>

            {phase === "PRACTICE_RETRY" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center">
                    <p className="text-lg font-semibold">Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.</p>
                    <MappingSentence pleasantSide={pleasantSide} className="text-base" />
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={beginPractice} data-amp-start="">Repeat practice</Button>}
                </div>
            )}

            {phase === "PRACTICE_END" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center">
                    <p role="status" className="text-lg font-semibold"><span>In the practice, fewer than four answers came in time again, so the task ends here without the main part.</span>{inSession && !repeat && <>{" "}<span>Your participation is counted.</span></>}</p>
                    <Button autoFocus size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onPracticeEnd}>Continue</Button>
                </div>
            )}

            {phase === "PRACTICE_PASSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center">
                    <p className="text-lg font-semibold">The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.</p>
                    <MappingSentence pleasantSide={pleasantSide} className="text-base" />
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSection(1)} data-amp-start="">Section 1 of 2 – Start</Button>}
                </div>
            )}

            {phase === "SECTION_PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center">
                    <p className="text-lg font-semibold">Short break. Continue when you are ready.</p>
                    <MappingSentence pleasantSide={pleasantSide} className="text-base" />
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSection(2)} data-amp-continue="">Section 2 of 2 – Continue</Button>}
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center" data-amp-paused={pause.reason} data-amp-voided={pause.voided ? "yes" : "no"}>
                    <p role="status" className="text-lg font-semibold">
                        {pause.reason === "geometry"
                            ? (pause.voided
                                ? (pause.practice
                                    ? "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready."
                                    : "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.")
                                : "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.")
                            : (pause.voided
                                ? (pause.practice
                                    ? "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready."
                                    : "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.")
                                : "The task paused because the page was in the background or not in focus. Continue when you are ready.")}
                    </p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onResume} data-amp-continue="">Continue</Button>}
                </div>
            )}

            {/* no answer button has the focus: Enter pressed twice must not answer */}
            {phase === "AWARENESS" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center" data-amp-awareness="">
                    <p className="text-lg font-semibold">Did you base your answers mainly on the symbols or on the preceding pictures?</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        {AWARENESS_OPTIONS.map((option) => (
                            <Button key={option.id} variant="outline" size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={() => onAwareness(option.id)} data-amp-awareness-option={option.id}>{option.label}</Button>
                        ))}
                    </div>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl px-4 text-center text-lg font-semibold" data-amp-thanks="">
                    {inSession ? "You are done. Please wait for the joint evaluation." : "Done. Thank you."}
                </p>
            )}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-amp-probe="" />}
        </div>
    )
}

// --- summary --------------------------------------------------------------------------

// at most one decimal in the language of the page ("83,3" in German), "+"
// for a positive difference (the summary keeps three decimals)
function formatShare(value: number | null, locale: string, signed = false): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    const text = new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 1 }).format(value)
    return signed && value > 0 ? `+${text}` : text
}

const ConditionRow = ({ label, pleasant, valid, percent, locale }: { label: React.ReactNode; pleasant: number; valid: number; percent: number | null; locale: string }) => (
    <tr className="border-b border-border/50">
        <th scope="row" className="py-1.5 pr-3 text-left font-medium">{label}</th>
        <td className="py-1.5 pr-3 tabular-nums">{pleasant}<span> of </span>{valid}</td>
        <td className="py-1.5 tabular-nums">{percent === null ? NO_VALUE : `${formatShare(percent, locale)} %`}</td>
    </tr>
)

const SummaryComp = ({ summary, shared }: { summary: AmpSummary; shared?: boolean }) => {
    const locale = useLocale()
    const valid = typeof summary.ampDelta === "number"
    // a repeated run reaches the class only as a count
    const counted = shared === true && summary.repeat !== true
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Affect Misattribution Procedure (AMP)</p>
            {summary.repeat === true && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-amp-repeat-note="">This run repeats an earlier start on this device. It is counted apart and is not part of the class results.</p>
            )}
            {summary.skipped ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-amp-personal="skipped"><span>You skipped the task today.</span>{counted && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : summary.effectReason === "practiceFailed" ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-amp-personal="practiceFailed"><span>In both practice rounds, fewer than four answers came in time, so the main part did not take place.</span>{counted && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : (
                <>
                    <p className="text-sm leading-relaxed text-foreground/85" data-amp-personal={valid ? "valid" : summary.effectReason ?? "missing"}>
                        {valid ? (
                            <>
                                <span>Your observed difference (positive minus negative photo): </span>
                                <strong className="tabular-nums" data-amp-personal-delta="">{formatShare(summary.ampDelta, locale, true)}</strong>
                                <span> points.</span>{" "}
                                <span>The value describes this run only.</span>
                            </>
                        ) : summary.effectReason === "incomplete" ? (
                            <span>Not all 60 trials were completed, so no comparison value is calculated for your run.</span>
                        ) : (
                            <span>In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.</span>
                        )}
                    </p>
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm" data-amp-shares="">
                            <caption className="pb-1 text-left text-xs text-muted-foreground">Judged rather pleasant, of your valid judgements</caption>
                            <thead>
                                <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                    <th scope="col" className="py-1.5 pr-3 font-medium">Before the symbol</th>
                                    <th scope="col" className="py-1.5 pr-3 font-medium">Rather pleasant</th>
                                    <th scope="col" className="py-1.5 font-medium">Share</th>
                                </tr>
                            </thead>
                            <tbody>
                                <ConditionRow label={<span>Positive photo</span>} pleasant={summary.posPleasant} valid={summary.posValid} percent={summary.positivePct} locale={locale} />
                                <ConditionRow label={<span>Grey square</span>} pleasant={summary.neuPleasant} valid={summary.neuValid} percent={summary.neutralPct} locale={locale} />
                                <ConditionRow label={<span>Negative photo</span>} pleasant={summary.negPleasant} valid={summary.negValid} percent={summary.negativePct} locale={locale} />
                            </tbody>
                        </table>
                    </div>
                    <SummaryGrid>
                        <SummaryTile label="Difference" value={valid ? formatShare(summary.ampDelta, locale, true) : NO_VALUE} unit="points" emphasis sub="positive minus negative photo" />
                        <SummaryTile label="Valid judgements" value={String(summary.validCount)} sub="of 60" />
                        <SummaryTile label="No answer in time" value={String(summary.timeoutCount)} sub="of 60" />
                        <SummaryTile label="Answers under 100 ms" value={String(summary.anticipationCount)} sub="of 60" />
                    </SummaryGrid>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                        <span>Technically invalid trials (interruptions, display timing):</span> {summary.technicalCount}<span>.</span>{" "}
                        <span>Presses before the pattern:</span> {summary.earlyPresses}<span>.</span>
                    </p>
                    {/* the specification's material note, shown with the result */}
                    <p className="text-sm leading-relaxed text-foreground/80" data-amp-material-note="">The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.</p>
                </>
            )}
            <MaterialCredits taskName="affect_misattribution" />
        </div>
    )
}

export const affectMisattributionTask: TaskNode<AffectMisattributionSettings, AmpRecord, AmpSummary> = {
    taskName: "affect_misattribution",
    taskVersion: AFFECT_MISATTRIBUTION_TASK_VERSION,
    displayName: "Judging symbols",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeAffectMisattributionSummary(records),
    validateConfig: () => ({})
}
