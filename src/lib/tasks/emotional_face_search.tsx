"use client"
// Emotional visual search with schematic faces, shown to students as "Is
// the Face There?" (v0.18.10). Before each block (and each practice half)
// the searched face stands beside the sentence "Search for this face in
// this block." with the instruction; no emotion words appear on a student
// screen before the result (the working labels "friendly-looking" and
// "angry-looking" would bias the closing ratings). A trial: a fixation
// cross for 500 ms on the fixed 320 x 320 CSS px field (#EEEEEE, black ink
// in both themes), then the complete field of 4 or 8 faces until the answer
// or at most 3,000 ms, then 300 ms of empty field. The RT runs from the
// frame that shows the complete field (useFrameTiming.ts); the first fresh
// press of F or J, or a press on one of the two equal answer fields under
// the field (beside it in a short landscape window), answers
// (useResponseFields.ts); "Present" is on F / the left field or on J / the
// right field as the server balanced it, for the whole run; a held key
// never answers, presses before the field are counted and ignored, and
// clicking a face does nothing. Practice: 8 trials in two halves of 4 (the
// first block's face first), each with a 700-ms solution on the field (a
// neutral ring around the target when it was there). Main part: 4 blocks of
// 16 without correction (a timeout shows "No answer recorded" for 700 ms
// before the 300-ms blank); between blocks a self-ended pause that explains
// the next block's face again. At the end two optional impression ratings
// (1-5, "Save" or "Skip"), in a seeded random order.
//
// Before the practice and each block the field and both answer fields are
// scrolled into view and checked (stageReveal.ts) and 60 frame intervals
// are measured (recorded only). A trial is technically invalid, never
// repeated, when the page is hidden from the fixation to the answer (the
// run pauses), when the window width, the zoom, the pinch zoom, the
// orientation or the field changes from the field's onset to the answer
// (the run pauses), or when the field is not complete before its onset
// (the DOM check: the planned faces at their positions, 320 x 320) or its
// first frame interval exceeds 1.5 median frames (no pause). A change of
// the view during the fixation starts that trial again after the pause.
// A window that loses the focus is only recorded. A pause shows the face of
// the part Continue leads to (none before the ratings). The first main trial marks the
// device for the session run (repeatMarker.ts): a later run there is a
// repeat, kept apart. Plan, records and scoring:
// emotionalFaceSearchLogic.ts; the faces: emotionalFaceSearchGeometry.ts;
// numbers: taskMetadata.ts (EFS_*).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { fitStageLayout } from "@/lib/taskRoom"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { cn } from "@/lib/utils"
import { ConfirmedRatingScale } from "./ConfirmedRatingScale"
import { EFS_FACE, EFS_FACE_RECIPES, EFS_POSITION_CENTRES, type EfsFaceType } from "./emotionalFaceSearchGeometry"
import {
    buildEmotionalFaceSearchPlan,
    buildEmotionalFaceSearchTrialRecord,
    computeEmotionalFaceSearchSummary,
    countLongIntervals,
    efsParsePipe,
    facesOf,
    isBlockOrder,
    isEfsEndRecord,
    isFieldComplete,
    isPresentKey,
    responseOfSide,
    signedWholeMsText,
    type EfsEndRecord,
    type EfsItem,
    type EfsMeasurement,
    type EfsRecord,
    type EfsSegment,
    type EfsSide,
    type EfsStage,
    type EfsSummary,
    type EfsTarget,
    type EfsTechnical,
    type EfsTrialEnd
} from "./emotionalFaceSearchLogic"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import { ResponseField } from "./ResponseField"
import type { ResponseMethod } from "./responseFieldsLogic"
import type { TaskRunContext } from "./runContext"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import { waitForAreaVisible } from "./stageReveal"
import { NO_VALUE } from "./summaryFormat"
import { EFS_BLOCK_ORDERS, EFS_GEOMETRY, EFS_PRESENT_KEYS, EFS_STAGE, EFS_STRUCTURE, EFS_TIMING, EMOTIONAL_FACE_SEARCH_TASK_VERSION, type EfsBlockOrder, type EfsPresentKey, type EmotionalFaceSearchSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useResponseFields } from "./useResponseFields"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import { numberTag } from "../locale"
import { keyLabel } from "@/lib/keys"

// assumed until the frames are measured
const FALLBACK_FRAME_MS = 1000 / 60
const FIELD_PX = EFS_GEOMETRY.FIELD_PX
const CENTRE = FIELD_PX / 2
const FIELD_STYLE: React.CSSProperties = { width: FIELD_PX, height: FIELD_PX, background: EFS_GEOMETRY.BACKGROUND }
// layers start hidden; the frame callbacks show and hide them (React never changes this again)
const HIDDEN: React.CSSProperties = { visibility: "hidden" }
// keys that would scroll the page: never while a trial is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])

function drawPresentKey(): EfsPresentKey {
    return EFS_PRESENT_KEYS[Math.random() < 0.5 ? 0 : 1]
}
function drawBlockOrder(): EfsBlockOrder {
    return EFS_BLOCK_ORDERS[Math.random() < 0.5 ? 0 : 1]
}

// --- the faces ----------------------------------------------------------------------

// one face around (0, 0) of its parent: the outline, the eyes, the nose, the
// mouth and the brows of the recipe, all open strokes with butt ends
const FaceGlyph = ({ type, x = 0, y = 0, position }: { type: EfsFaceType; x?: number; y?: number; position?: number }) => {
    const recipe = EFS_FACE_RECIPES[type]
    const nose = EFS_FACE.NOSE
    return (
        <g transform={`translate(${x} ${y})`} data-efs-face={type} data-efs-position={position}>
            <circle r={EFS_FACE.RADIUS} fill={EFS_FACE.FILL} stroke={EFS_FACE.INK} strokeWidth={EFS_FACE.STROKE} />
            {EFS_FACE.EYES.map(([cx, cy], index) => <circle key={index} cx={cx} cy={cy} r={EFS_FACE.EYE_RADIUS} fill={EFS_FACE.INK} />)}
            <g fill="none" stroke={EFS_FACE.INK} strokeWidth={EFS_FACE.STROKE} strokeLinecap={EFS_FACE.LINECAP}>
                <line x1={nose.x1} y1={nose.y1} x2={nose.x2} y2={nose.y2} />
                {recipe.mouth.kind === "curve"
                    ? <path d={recipe.mouth.d} data-efs-mouth="" />
                    : <line x1={recipe.mouth.line.x1} y1={recipe.mouth.line.y1} x2={recipe.mouth.line.x2} y2={recipe.mouth.line.y2} data-efs-mouth="" />}
                {recipe.brows.map((brow, index) => <line key={index} x1={brow.x1} y1={brow.y1} x2={brow.x2} y2={brow.y2} data-efs-brow="" />)}
            </g>
        </g>
    )
}

// one face on a light patch (the block intros, the ratings, the summary);
// size: the face's diameter on the screen (40 = the search size)
export const FaceIcon = ({ type, size = EFS_GEOMETRY.FACE_DIAMETER_PX, patch = 64, className }: { type: EfsFaceType; size?: number; patch?: number; className?: string }) => {
    const scale = size / EFS_GEOMETRY.FACE_DIAMETER_PX
    const viewBox = patch / scale
    return (
        <svg
            width={patch}
            height={patch}
            viewBox={`${-viewBox / 2} ${-viewBox / 2} ${viewBox} ${viewBox}`}
            shapeRendering="geometricPrecision"
            aria-hidden="true"
            focusable="false"
            className={cn("block shrink-0 rounded-[6px] [forced-color-adjust:none]", className)}
            data-efs-icon={type}
        >
            <rect x={-viewBox / 2} y={-viewBox / 2} width={viewBox} height={viewBox} fill={EFS_GEOMETRY.BACKGROUND} />
            <FaceGlyph type={type} />
        </svg>
    )
}

// the faces of one trial at their places on the 320 x 320 field
const SearchFaces = ({ item }: { item: Pick<EfsItem, "positions" | "present" | "targetPosition" | "target"> }) => (
    <svg className="absolute left-0 top-0 block" width={FIELD_PX} height={FIELD_PX} viewBox={`0 0 ${FIELD_PX} ${FIELD_PX}`} shapeRendering="geometricPrecision" aria-hidden="true" focusable="false" data-efs-faces={item.positions.length}>
        {facesOf(item).map(({ position, type }) => {
            const [x, y] = EFS_POSITION_CENTRES[position]
            return <FaceGlyph key={position} type={type} x={x} y={y} position={position} />
        })}
    </svg>
)

const FixationCross = () => (
    <svg className="absolute left-0 top-0 block" width={FIELD_PX} height={FIELD_PX} viewBox={`0 0 ${FIELD_PX} ${FIELD_PX}`} aria-hidden="true" focusable="false">
        <g stroke={EFS_GEOMETRY.INK} strokeWidth={EFS_GEOMETRY.FIXATION_STROKE_PX} strokeLinecap="butt">
            <line x1={CENTRE - EFS_GEOMETRY.FIXATION_ARM_PX} y1={CENTRE} x2={CENTRE + EFS_GEOMETRY.FIXATION_ARM_PX} y2={CENTRE} />
            <line x1={CENTRE} y1={CENTRE - EFS_GEOMETRY.FIXATION_ARM_PX} x2={CENTRE} y2={CENTRE + EFS_GEOMETRY.FIXATION_ARM_PX} />
        </g>
    </svg>
)

// the neutral ring of the practice solution around the target's place
const SolutionRing = ({ position }: { position: number }) => {
    const [x, y] = EFS_POSITION_CENTRES[position]
    return (
        <svg className="pointer-events-none absolute left-0 top-0 block" width={FIELD_PX} height={FIELD_PX} viewBox={`0 0 ${FIELD_PX} ${FIELD_PX}`} aria-hidden="true" focusable="false" data-efs-ring={position}>
            <circle cx={x} cy={y} r={EFS_GEOMETRY.SOLUTION_RING_RADIUS_PX} fill="none" stroke={EFS_GEOMETRY.INK} strokeWidth={EFS_GEOMETRY.SOLUTION_RING_STROKE_PX} />
        </svg>
    )
}

// --- texts shared by the screens ------------------------------------------------

// "Present" / "Absent": the specification's two answers
const AnswerWord = ({ response }: { response: "present" | "absent" }) => (response === "present" ? <span>Present</span> : <span>Absent</span>)

// the assigned mapping, with the keys where a keyboard is likely; bdi: on a page
// from right to left the left key's half stays on the left (elsewhere no effect)
const MappingLine = ({ presentKey, keys }: { presentKey: EfsPresentKey; keys: boolean }) => {
    const left = presentKey === "F" ? "present" : "absent"
    const right = left === "present" ? "absent" : "present"
    return (
        <p className="text-base font-medium text-foreground/85" data-efs-mapping={presentKey}>
            {keys
                ? <><bdi><AnswerWord response={left} /><span>: F (left field)</span></bdi><span aria-hidden="true"> · </span><bdi><AnswerWord response={right} /><span>: J (right field)</span></bdi></>
                : <><bdi><AnswerWord response={left} /><span>: left field</span></bdi><span aria-hidden="true"> · </span><bdi><AnswerWord response={right} /><span>: right field</span></bdi></>}
        </p>
    )
}

// the face of a block with the specification's sentences
const TargetIntro = ({ target, presentKey, keys }: { target: EfsTarget; presentKey: EfsPresentKey; keys: boolean }) => (
    <div className="flex max-w-xl flex-col items-center gap-3 text-center" data-efs-intro-target={target}>
        <div className="flex flex-wrap items-center justify-center gap-3">
            <p className="text-lg font-semibold">Search for this face in this block.</p>
            <FaceIcon type={target} />
        </div>
        <p className="text-base">Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.</p>
        <MappingLine presentKey={presentKey} keys={keys} />
    </div>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Is the Face There?</h3>
        <p className="font-medium">You search for a given face among other faces and decide whether it is there.</p>
        <p>Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.</p>
        <p>First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p>For this task you need to see and tell apart the face symbols. You can skip the task.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">8 practice trials, then 64 trials in 4 blocks</p>
    </div>
)

// a static example on the instructions page: a field of four neutral faces
// at half size (no target is shown before the run)
const PREVIEW_SCALE = 0.5
const PREVIEW_ITEM: Pick<EfsItem, "positions" | "present" | "targetPosition" | "target"> = { positions: [1, 3, 5, 7], present: false, targetPosition: null, target: "friendly" }
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-2" aria-hidden="true">
        <div style={{ width: FIELD_PX * PREVIEW_SCALE, height: FIELD_PX * PREVIEW_SCALE }}>
            <div className="relative origin-top-left [forced-color-adjust:none]" style={{ ...FIELD_STYLE, transform: `scale(${PREVIEW_SCALE})` }}>
                <SearchFaces item={PREVIEW_ITEM} />
            </div>
        </div>
        <span className="text-xs text-muted-foreground">An example field with four faces</span>
    </div>
)

// --- runner -----------------------------------------------------------------------

type Phase = "START" | "INTRO" | "READY" | "TRIAL" | "PAUSED" | "RATING" | "THANKS" | "COMPLETE"
type Step = "fixation" | "search" | "solution" | "timeoutNote" | "blank"
type Layout = "portrait" | "landscape"
type SequenceStep = "fixation" | "search" | "limit"

// what the intro screen introduces: a practice half or a block (1-4)
type Intro = { kind: "practice"; half: 0 | 1 } | { kind: "block"; block: number }

interface Presented {
    item: EfsItem
    stage: EfsStage
    index: number
}

// why the run paused, whether that voided the trial on screen, and what Continue resumes
interface Pause {
    reason: "hidden" | "geometry" | "view"
    voided: boolean
    // the face of the part the run continues with (null: only the ratings follow)
    target: EfsTarget | null
}

// what Continue leads to after a pause: a trial (or the intro of its part), or the closing ratings
type ContinuePoint = { stage: EfsStage; index: number } | "ratings"

// what READY starts after the field is in view (and measured where due)
interface Pending {
    stage: EfsStage
    index: number
    measure: EfsSegment | null
}

// practice: what the student did and whether the target was there
interface Solution {
    kind: "correct" | "wrong" | "timeout"
    present: boolean
    targetPosition: number | null
}

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "INTRO", "PAUSED"])
// screens that check the room before their button (the layout of the next part)
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "INTRO", "PAUSED"])
// the interruptions that void a trial and pause the run
const PAUSING_TECHNICAL: ReadonlySet<EfsTechnical> = new Set<EfsTechnical>(["hidden", "width", "zoom", "pinch", "orientation", "stage"])

// the view as the layout watch records it: window width, pixel ratio, pinch zoom and orientation
function currentView(): StageSnapshot {
    return captureStage(window, { orientation: currentOrientation() })
}

function showLayer(layer: HTMLElement | null, visible: boolean) {
    if (layer) layer.style.visibility = visible ? "visible" : "hidden"
}

// the part of a main trial (0-63) and the first trial of a part
const segmentOfMain = (index: number): EfsSegment => (`block${Math.floor(index / EFS_STRUCTURE.TRIALS_PER_BLOCK) + 1}` as EfsSegment)

const RunnerComp = ({ assignment, runContext, onComplete }: { config: EmotionalFaceSearchSettings; assignment?: Record<string, string>; runContext?: TaskRunContext; onComplete: (records: EfsRecord[]) => void }) => {
    const locale = useLocale()
    const keyboardLikely = useKeyboardLikely()
    // assigned by the server (balanced), drawn on /try; kept for the run
    const [blockOrder] = useState<EfsBlockOrder>(() => (isBlockOrder(assignment?.blockOrder) ? assignment.blockOrder : drawBlockOrder()))
    const [presentKey] = useState<EfsPresentKey>(() => (isPresentKey(assignment?.presentKey) ? assignment.presentKey : drawPresentKey()))
    // a new seed per run (a reload starts afresh; after the first main trial that is a repeat)
    const [seed] = useState(drawSeed)
    const plan = useMemo(() => buildEmotionalFaceSearchPlan(seed, blockOrder), [seed, blockOrder])
    const markerKey = repeatMarkerKey("emotional_face_search", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const keyGuard = useKeyPressGuard()

    const [phase, setPhase] = useState<Phase>("START")
    const [intro, setIntro] = useState<Intro>({ kind: "practice", half: 0 })
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    const [step, setStep] = useState<Step | null>(null)
    const [solution, setSolution] = useState<Solution | null>(null)
    const [pause, setPause] = useState<Pause>({ reason: "hidden", voided: false, target: "friendly" })
    const [layout, setLayout] = useState<Layout>("portrait")
    const [fit, setFit] = useState<{ status: "checking" | "ok" | "tooSmall"; layout: Layout | null }>({ status: "checking", layout: null })
    const [ratingIndex, setRatingIndex] = useState(0)

    const recordsRef = useRef<EfsRecord[]>([])
    // the state as the handlers, timers and frame callbacks must see it, at once
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    const earlyRef = useRef(0)
    const blurredRef = useRef(false)
    const drawOkRef = useRef<boolean | null>(null)
    const onsetRef = useRef<number | null>(null)
    const pendingRef = useRef<Pending | null>(null)
    const sequenceRef = useRef<FrameSequenceHandle<SequenceStep> | null>(null)
    const limitTimerRef = useRef(0)
    // what Continue resumes: the next planned step, the same trial from its
    // fixation (nothing of its field was shown), or READY again
    const resumeRef = useRef<"next" | "restart" | "ready">("next")
    const segmentRef = useRef<EfsSegment>("practice")
    const frameMsRef = useRef<Record<EfsSegment, number | null>>({ practice: null, block1: null, block2: null, block3: null, block4: null })
    const measurementsRef = useRef<EfsMeasurement[]>([])
    const ratingsRef = useRef<{ friendly: number | null; angry: number | null }>({ friendly: null, angry: null })
    // the view the run compares with: taken when a screen's button was pressed
    const layoutLockRef = useRef<StageSnapshot | null>(null)
    const layoutChangedRef = useRef<() => void>(() => undefined)
    const armedAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const fixationRef = useRef<HTMLDivElement>(null)
    const searchRef = useRef<HTMLDivElement>(null)
    const leftFieldRef = useRef<HTMLDivElement>(null)
    const rightFieldRef = useRef<HTMLDivElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)
    const answerRef = useRef<(index: number, method: ResponseMethod, rtMs: number) => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))

    // the two answer fields: index 0 left (F), 1 right (J)
    const fields = useResponseFields({
        keys: [["f"], ["j"]],
        keyGuard,
        onAnswer: (index, method, _timeStamp, rtMs) => answerRef.current(index, method, rtMs),
        onEarly: () => {
            // presses before the field's onset, during a running trial only
            if (phaseRef.current === "TRIAL" && answeredRef.current !== presentationRef.current) earlyRef.current += 1
        }
    })

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + EFS_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + EFS_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    const hideLayers = useCallback(() => {
        showLayer(fixationRef.current, false)
        showLayer(searchRef.current, false)
        if (stageRef.current) stageRef.current.dataset.efsStep = ""
    }, [])

    const stopTrialClock = useCallback(() => {
        sequenceRef.current?.stop()
        sequenceRef.current = null
        window.clearTimeout(limitTimerRef.current)
        fields.close()
        disarmGuard()
    }, [disarmGuard, fields])

    // the room before a button: the upright layout, else the landscape one, else the hint
    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeRef.current
            if (!box) return
            const fitted = fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, EFS_STAGE)
            setFit({ status: fitted ? "ok" : "tooSmall", layout: fitted })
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

    const screenButtonReady = fitEnabled && fit.status === "ok"
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, intro, screenButtonReady])

    const finish = useCallback((skipped: boolean, skipPhase: EfsEndRecord["skipPhase"]) => {
        const end: EfsEndRecord = {
            kind: "end",
            skipped,
            skipPhase: skipped ? skipPhase : null,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            materialVersion: plan.materialVersion,
            blockOrder,
            presentKey,
            uiLanguage: locale,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            measurements: measurementsRef.current,
            ratings: { ...ratingsRef.current, order: plan.ratingOrder },
            repeat
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [blockOrder, go, locale, plan, presentKey, repeat])

    // what Continue resumes after a pause (the pending trial, the same trial,
    // or the step after the trial on screen), as advance() would start it
    const continuePoint = useCallback((resume: "next" | "restart" | "ready"): ContinuePoint | null => {
        if (resume === "ready") {
            const pending = pendingRef.current
            return pending ? { stage: pending.stage, index: pending.index } : null
        }
        const presented = presentedRef.current
        if (!presented) return null
        if (resume === "restart") return { stage: presented.stage, index: presented.index }
        const next = presented.index + 1
        if (presented.stage === "practice") return next < EFS_STRUCTURE.PRACTICE_TRIALS ? { stage: "practice", index: next } : { stage: "main", index: 0 }
        return next < EFS_STRUCTURE.MAIN_TRIALS ? { stage: "main", index: next } : "ratings"
    }, [])
    // the face of that part: a new block or practice half shows its own face
    const continueTarget = useCallback((resume: "next" | "restart" | "ready"): EfsTarget | null => {
        const point = continuePoint(resume)
        if (point === "ratings") return null
        const item = point ? (point.stage === "practice" ? plan.practice[point.index] : plan.main[point.index]) : null
        return item?.target ?? plan.blockTargets[0]
    }, [continuePoint, plan])

    const startTrial = useCallback((stage: EfsStage, index: number) => {
        const item = stage === "practice" ? plan.practice[index] : plan.main[index]
        if (!item) return
        presentationRef.current += 1
        const presented = { item, stage, index }
        presentedRef.current = presented
        earlyRef.current = 0
        blurredRef.current = false
        drawOkRef.current = null
        onsetRef.current = null
        if (stage === "main") {
            segmentRef.current = segmentOfMain(index)
            // the first main trial: a later run on this device in this session run is a repeat
            if (index === 0) setRepeatMarker(markerKey)
        }
        hideLayers()
        setCurrent(presented)
        setSolution(null)
        goStep("fixation")
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [go, goStep, hideLayers, markerKey, plan])

    // the next step after a trial (or a pause): the next trial, an intro, the ratings
    const advance = useCallback((viaReady: boolean) => {
        const presented = presentedRef.current
        if (!presented) return
        const next = presented.index + 1
        const startNext = (stage: EfsStage, index: number) => {
            if (viaReady) {
                pendingRef.current = { stage, index, measure: null }
                go("READY")
                return
            }
            startTrial(stage, index)
        }
        if (presented.stage === "practice") {
            if (next === EFS_STRUCTURE.PRACTICE_HALF) {
                setIntro({ kind: "practice", half: 1 })
                goStep(null)
                go("INTRO")
                return
            }
            if (next >= EFS_STRUCTURE.PRACTICE_TRIALS) {
                // the frame's practice label goes off now
                reportPracticeEnded()
                setIntro({ kind: "block", block: 1 })
                goStep(null)
                go("INTRO")
                return
            }
            startNext("practice", next)
            return
        }
        if (next >= EFS_STRUCTURE.MAIN_TRIALS) {
            goStep(null)
            setRatingIndex(0)
            go("RATING")
            return
        }
        if (next % EFS_STRUCTURE.TRIALS_PER_BLOCK === 0) {
            setIntro({ kind: "block", block: next / EFS_STRUCTURE.TRIALS_PER_BLOCK + 1 })
            goStep(null)
            go("INTRO")
            return
        }
        startNext("main", next)
    }, [go, goStep, startTrial])

    // one presentation ends: an answer, the time limit, or an interruption
    const finishTrial = useCallback((end: EfsTrialEnd) => {
        const presented = presentedRef.current
        if (!presented || answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current
        const sequence = sequenceRef.current
        const log = sequence?.log() ?? { onsets: {}, intervals: {} }
        stopTrialClock()
        const { item, stage, index } = presented
        const frameMs = frameMsRef.current[stage === "practice" ? "practice" : segmentOfMain(index)] ?? frameMsRef.current.practice ?? null
        const fixationOnset = log.onsets.fixation
        const searchOnset = log.onsets.search
        // the record and its rules: emotionalFaceSearchLogic.ts (pure, tested)
        const trial = buildEmotionalFaceSearchTrialRecord({
            item,
            stage,
            index,
            presentKey,
            end,
            frameMs,
            fixationMs: typeof fixationOnset === "number" && typeof searchOnset === "number" ? searchOnset - fixationOnset : null,
            firstIntervalMs: log.intervals.search?.[0] ?? null,
            drawOk: drawOkRef.current,
            earlyPresses: earlyRef.current,
            blurred: blurredRef.current,
            timestampIso: new Date().toISOString()
        })
        recordsRef.current = [...recordsRef.current, trial]
        // the last trial for checks in the browser
        const root = rootRef.current
        if (root) {
            root.dataset.efsLastTechnical = trial.technical ?? "none"
            root.dataset.efsLastResponse = trial.response ?? "none"
            root.dataset.efsLastCorrect = trial.correct === null ? "none" : trial.correct ? "yes" : "no"
            root.dataset.efsLastRt = String(trial.rtMs ?? "")
            root.dataset.efsLastPremature = trial.premature ? "yes" : "no"
            root.dataset.efsLastTimeout = trial.timeout ? "yes" : "no"
            root.dataset.efsLastDraw = trial.drawCheck ?? "none"
            root.dataset.efsLastFirstInterval = String(trial.firstIntervalMs ?? "")
            root.dataset.efsLastFixation = String(trial.fixationMs ?? "")
            root.dataset.efsLastEarly = String(trial.earlyPresses)
            root.dataset.efsLastInput = trial.inputMethod ?? "none"
            root.dataset.efsLastBlurred = trial.blurred ? "yes" : "no"
            root.dataset.efsDone = String(recordsRef.current.filter((record) => !isEfsEndRecord(record) && record.stage === "main").length)
        }
        if (stage === "main") {
            const done = recordsRef.current.filter((record) => !isEfsEndRecord(record) && record.stage === "main").length
            reportTaskProgress(done, EFS_STRUCTURE.MAIN_TRIALS)
        }
        if (end.kind === "technical" && PAUSING_TECHNICAL.has(end.reason)) {
            // the interruption voided this trial: the field goes, the run pauses
            hideLayers()
            resumeRef.current = "next"
            setPause({ reason: end.reason === "hidden" ? "hidden" : "geometry", voided: true, target: continueTarget("next") })
            goStep(null)
            go("PAUSED")
            return
        }
        if (stage === "practice") {
            // the solution on the field (it stays visible), whatever the frame check said
            showLayer(fixationRef.current, false)
            const kind = trial.response === null ? "timeout" : (trial.response === "present") === item.present ? "correct" : "wrong"
            setSolution({ kind, present: item.present, targetPosition: item.targetPosition })
            goStep("solution")
            return
        }
        hideLayers()
        // "No answer recorded" after the limit, then the blank
        goStep(trial.response === null && end.kind === "timeout" ? "timeoutNote" : "blank")
    }, [continueTarget, go, goStep, hideLayers, presentKey, stopTrialClock])

    // an answer from the hook: the first fresh press after the field's onset
    const respond = useCallback((index: number, method: ResponseMethod, rtMs: number) => {
        if (phaseRef.current !== "TRIAL" || stepRef.current !== "search" || answeredRef.current === presentationRef.current) return
        const side: EfsSide = index === 0 ? "left" : "right"
        finishTrial({ kind: "answer", side, rtMs, method })
    }, [finishTrial])
    useEffect(() => {
        answerRef.current = respond
    }, [respond])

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
        const { item } = presented
        const segment: EfsSegment = presented.stage === "practice" ? "practice" : segmentOfMain(presented.index)
        const frameMs = frameMsRef.current[segment] ?? frameMsRef.current.practice ?? FALLBACK_FRAME_MS
        const markStep = (id: SequenceStep) => {
            stageElement.dataset.efsStep = id
        }
        const steps: FrameSequenceStep<SequenceStep>[] = [
            { id: "fixation", durationMs: EFS_TIMING.FIXATION_MS, enter: () => showLayer(fixationRef.current, true) },
            {
                id: "search",
                durationMs: EFS_TIMING.SEARCH_LIMIT_MS,
                enter: (timestamp) => {
                    // the draw check of the hidden layer: the planned faces at
                    // their places on a 320 x 320 field
                    const layer = searchRef.current
                    const found = layer
                        ? Array.from(layer.querySelectorAll("[data-efs-face]")).map((element) => ({ type: element.getAttribute("data-efs-face") ?? "", position: Number(element.getAttribute("data-efs-position")) }))
                        : []
                    const rect = stageElement.getBoundingClientRect()
                    drawOkRef.current = isFieldComplete(item, found, { width: rect.width, height: rect.height })
                    showLayer(fixationRef.current, false)
                    showLayer(layer, true)
                    onsetRef.current = timestamp
                    stepRef.current = "search"
                    // the RT runs from this frame; at most 3,000 ms
                    fields.open(timestamp, { closesAt: timestamp + EFS_TIMING.SEARCH_LIMIT_MS })
                    // from here to the answer the field must not change
                    armGuard({ element: stageElement, orientation: true })
                    // a stalled clock never keeps the field forever
                    limitTimerRef.current = window.setTimeout(() => {
                        if (answeredRef.current !== presentationRef.current) finishTrial(document.hidden ? { kind: "technical", reason: "hidden" } : { kind: "timeout" })
                    }, EFS_TIMING.SEARCH_LIMIT_MS + 250)
                }
            },
            {
                id: "limit",
                enter: () => {
                    // the frame nearest to the limit: the field goes
                    fields.close()
                    finishTrial({ kind: "timeout" })
                }
            }
        ]
        sequenceRef.current = startSequence(steps, frameMs, (id) => {
            markStep(id)
            if (id === "search") setStep("search")
        })
        // a page hidden before the first frame: the trial is void
        if (document.hidden) {
            window.setTimeout(() => {
                if (document.hidden) finishTrial({ kind: "technical", reason: "hidden" })
            }, 0)
        }
    }, [presentation, armGuard, fields, finishTrial, startSequence])

    // the stage guard's report (from the field's onset to the answer)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        if (phaseRef.current !== "TRIAL" || answeredRef.current === presentationRef.current) return
        if (stepRef.current === "search") finishTrial({ kind: "technical", reason })
    }, [finishTrial])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // a pause that voids nothing: the run stops where it is
    const pauseQuietly = useCallback((reason: Pause["reason"], resume: "next" | "restart" | "ready") => {
        stopTrialClock()
        cancelMeasure()
        hideLayers()
        setSolution(null)
        resumeRef.current = resume
        // the face of what Continue starts (none when only the ratings follow)
        setPause({ reason, voided: false, target: continueTarget(resume) })
        goStep(null)
        go("PAUSED")
    }, [cancelMeasure, continueTarget, go, goStep, hideLayers, stopTrialClock])

    // A hidden page: during READY the run pauses (the check runs again);
    // from the fixation to the answer the trial is void and the run pauses;
    // after the answer it only pauses.
    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) return
            const now = phaseRef.current
            if (now === "READY") {
                pauseQuietly("hidden", "ready")
                return
            }
            if (now !== "TRIAL") return
            if (answeredRef.current !== presentationRef.current) {
                finishTrial({ kind: "technical", reason: "hidden" })
                return
            }
            pauseQuietly("hidden", "next")
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [finishTrial, pauseQuietly])

    // the window lost the focus during a trial: recorded only
    useEffect(() => {
        const onBlur = () => {
            if (phaseRef.current === "TRIAL" && answeredRef.current !== presentationRef.current) blurredRef.current = true
        }
        window.addEventListener("blur", onBlur)
        return () => window.removeEventListener("blur", onBlur)
    }, [])

    // Another window width, orientation, zoom or pinch zoom outside the
    // field's time pauses without voiding anything (READY runs again, a
    // fixation starts its trial again, an answer stays); from the field's
    // onset to the answer the stage guard decides.
    const pauseForLayout = useCallback(() => {
        const now = phaseRef.current
        if (now === "READY") {
            pauseQuietly("geometry", "ready")
            return
        }
        if (now !== "TRIAL") return
        const answered = answeredRef.current === presentationRef.current
        if (!answered && stepRef.current === "search") return
        if (!answered) {
            // nothing of the trial's field was shown: it starts again
            answeredRef.current = presentationRef.current
            pauseQuietly("geometry", "restart")
            return
        }
        pauseQuietly("geometry", "next")
    }, [pauseQuietly])
    useEffect(() => {
        layoutChangedRef.current = pauseForLayout
    }, [pauseForLayout])
    const watchLayout = phase === "TRIAL" || phase === "READY"
    useEffect(() => {
        if (!watchLayout) return
        const check = () => {
            const locked = layoutLockRef.current
            if (locked && compareStage(locked, currentView()) !== null) layoutChangedRef.current()
        }
        const screenOrientation = typeof screen !== "undefined" ? screen.orientation ?? null : null
        // a pinch zoom fires no window resize; browser zoom changes the pixel ratio
        const viewport = window.visualViewport ?? null
        const locked = layoutLockRef.current
        const resolution = locked && typeof window.matchMedia === "function" ? window.matchMedia(`(resolution: ${locked.devicePixelRatio}dppx)`) : null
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

    // READY: the field and both answer fields into view (stageReveal.ts),
    // the frame measurement where a part begins, then the trial
    useEffect(() => {
        if (phase !== "READY") return
        let cancelled = false
        const run = async () => {
            const stageElement = stageRef.current
            const pending = pendingRef.current
            if (!stageElement || !pending) return
            const visible = await waitForAreaVisible(stageElement, { also: [leftFieldRef.current, rightFieldRef.current] })
            if (cancelled || phaseRef.current !== "READY") return
            if (!visible) {
                pauseQuietly(document.hidden ? "hidden" : "view", "ready")
                return
            }
            if (pending.measure) {
                let result = await measure()
                // a page hidden meanwhile gives no plausible median: once more
                if (!cancelled && result.frameMs === null) result = await measure()
                if (cancelled || phaseRef.current !== "READY") return
                const segment = pending.measure
                measurementsRef.current = [...measurementsRef.current, { segment, frameMs: result.frameMs === null ? null : Number(result.frameMs.toFixed(3)), longIntervals: countLongIntervals(result.intervals, result.frameMs) }]
                if (result.frameMs !== null) frameMsRef.current = { ...frameMsRef.current, [segment]: result.frameMs }
                const root = rootRef.current
                if (root) root.dataset.efsFrameMs = result.frameMs === null ? "" : result.frameMs.toFixed(3)
            }
            startTrial(pending.stage, pending.index)
        }
        void run()
        return () => {
            cancelled = true
            cancelMeasure()
        }
    }, [cancelMeasure, measure, pauseQuietly, phase, startTrial])

    // the timers after a trial: the solution, the timeout note, the blank
    useEffect(() => {
        if (phase === "TRIAL" && step === "solution") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current !== "TRIAL") return
                setSolution(null)
                hideLayers()
                goStep("blank")
            }, EFS_TIMING.SOLUTION_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "TRIAL" && step === "timeoutNote") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "TRIAL") goStep("blank")
            }, EFS_TIMING.TIMEOUT_NOTE_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "TRIAL" && step === "blank") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "TRIAL") advance(false)
            }, EFS_TIMING.BLANK_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = window.setTimeout(() => finish(false, null), EFS_TIMING.THANKS_MS)
            return () => window.clearTimeout(timer)
        }
    }, [advance, finish, goStep, hideLayers, phase, step])

    // every keydown goes to the answer fields' hook (the one caller of the
    // held-key guard); F and J answer only in a field's time. During the
    // closing ratings the rating scale is the guard's caller: its digit keys
    // listen on the window after this listener, which must not take the
    // press first
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            const now = phaseRef.current
            if (now === "RATING" || now === "THANKS" || now === "COMPLETE") return
            fields.onKeyDown(event)
            if (phaseRef.current === "TRIAL" && SCROLL_KEYS.has(event.key)) event.preventDefault()
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [fields])

    // --- the buttons of the screens ---------------------------------------------

    // the layout of the room check and the view the run compares with
    const lockLayout = () => {
        if (fit.layout) setLayout(fit.layout)
        layoutLockRef.current = currentView()
    }
    const onStart = () => {
        if (!isArmed() || fit.status !== "ok") return
        lockLayout()
        setIntro({ kind: "practice", half: 0 })
        go("INTRO")
    }
    const onIntroStart = () => {
        if (!isArmed() || fit.status !== "ok") return
        lockLayout()
        if (intro.kind === "practice") {
            const index = intro.half === 0 ? 0 : EFS_STRUCTURE.PRACTICE_HALF
            pendingRef.current = { stage: "practice", index, measure: intro.half === 0 ? "practice" : null }
        } else {
            const index = (intro.block - 1) * EFS_STRUCTURE.TRIALS_PER_BLOCK
            pendingRef.current = { stage: "main", index, measure: `block${intro.block}` as EfsSegment }
            reportTaskProgress(index, EFS_STRUCTURE.MAIN_TRIALS)
        }
        go("READY")
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || fit.status !== "ok") return
        lockLayout()
        const resume = resumeRef.current
        if (resume === "ready") {
            go("READY")
            return
        }
        const presented = presentedRef.current
        if (resume === "restart" && presented) {
            pendingRef.current = { stage: presented.stage, index: presented.index, measure: null }
            go("READY")
            return
        }
        advance(true)
    }
    // where the skip happened: the start, the intro's part, or on a pause
    // the part Continue would lead to ("ratings" after the 64th main trial)
    const skipPhaseNow = (): EfsEndRecord["skipPhase"] => {
        const now = phaseRef.current
        if (now === "START") return "start"
        if (now === "INTRO") return intro.kind === "practice" ? "practice" : (`block${intro.block}` as EfsSegment)
        const point = now === "PAUSED" ? continuePoint(resumeRef.current) : null
        if (point === "ratings") return "ratings"
        if (point) return point.stage === "practice" ? "practice" : segmentOfMain(point.index)
        const presented = presentedRef.current
        if (!presented) return "start"
        return presented.stage === "practice" ? "practice" : segmentOfMain(presented.index)
    }
    const onSkip = () => {
        if (!isArmed()) return
        stopTrialClock()
        cancelMeasure()
        finish(true, skipPhaseNow())
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }
    const ratingTargets: EfsTarget[] = plan.ratingOrder === "FA" ? ["friendly", "angry"] : ["angry", "friendly"]
    const recordRating = (value: number | null) => {
        const target = ratingTargets[ratingIndex]
        if (target) ratingsRef.current = { ...ratingsRef.current, [target]: value }
        if (ratingIndex + 1 < ratingTargets.length) {
            setRatingIndex(ratingIndex + 1)
            return
        }
        go("THANKS")
    }

    if (phase === "COMPLETE") return null

    const item = current?.item ?? null
    const onStage = phase === "TRIAL" || phase === "READY"
    // the intro stays a practice half until the main part's first intro
    const practiceStage = intro.kind === "practice" && (phase === "INTRO" || phase === "READY" || phase === "TRIAL" || phase === "PAUSED")
    const landscape = layout === "landscape"
    const keys = keyboardLikely
    // the face of the part on screen: the intro's, or the running trial's
    const introTarget: EfsTarget = intro.kind === "practice"
        ? (intro.half === 0 ? plan.blockTargets[0] : plan.blockTargets[0] === "friendly" ? "angry" : "friendly")
        : plan.blockTargets[intro.block - 1] ?? "friendly"
    const leftResponse = responseOfSide("left", presentKey)
    const rightResponse = responseOfSide("right", presentKey)

    const statusLine = (
        <div role="status" className="flex h-5 items-center text-sm font-medium text-muted-foreground" data-efs-status="">
            {phase === "READY" ? <span>Get ready …</span> : null}
        </div>
    )

    // after a practice answer: the solution; after a main timeout: the note
    const showSolution = phase === "TRIAL" && step === "solution" && solution !== null
    const showTimeout = phase === "TRIAL" && step === "timeoutNote"
    const overlay = (showSolution || showTimeout) && (
        <div className="pointer-events-none absolute inset-0" data-efs-overlay="">
            {showSolution && solution?.present && solution.targetPosition !== null && <SolutionRing position={solution.targetPosition} />}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex max-w-[140px] flex-col items-center gap-0.5 rounded-xl bg-[#1f1f1f] px-3 py-2 text-center text-sm font-semibold leading-snug text-white" data-efs-message="">
                    {showSolution && solution && (
                        <>
                            {solution.kind === "correct"
                                ? <span data-efs-solution="correct">Correct</span>
                                : solution.kind === "wrong"
                                    ? <span data-efs-solution="wrong">Not correct</span>
                                    : <span data-efs-solution="timeout">No answer recorded</span>}
                            {solution.present ? <span>The face was there.</span> : <span>The face was not there.</span>}
                        </>
                    )}
                    {showTimeout && <span data-efs-timeout="">No answer recorded</span>}
                </div>
            </div>
        </div>
    )

    const field = (
        <div
            ref={stageRef}
            className="relative shrink-0 select-none overflow-hidden [forced-color-adjust:none]"
            style={FIELD_STYLE}
            data-efs-field=""
            data-efs-target={item?.target}
            data-efs-present={item ? (item.present ? "yes" : "no") : undefined}
            data-efs-set-size={item?.setSize}
            data-efs-target-position={item?.targetPosition ?? undefined}
        >
            <div ref={fixationRef} style={HIDDEN} aria-hidden="true" data-efs-layer="fixation">
                <FixationCross />
            </div>
            <div ref={searchRef} style={HIDDEN} aria-hidden="true" data-efs-layer="search">
                {item && <SearchFaces key={presentation} item={item} />}
            </div>
            {overlay}
        </div>
    )

    // the two equal answer fields: the box has the fixed size, the button fills it
    const answerStyle: React.CSSProperties = landscape
        ? { width: EFS_GEOMETRY.ANSWER_SIDE_WIDTH_PX, height: EFS_GEOMETRY.ANSWER_SIDE_HEIGHT_PX }
        : { width: EFS_GEOMETRY.ANSWER_WIDTH_PX, height: EFS_GEOMETRY.ANSWER_HEIGHT_PX }
    const answerField = (side: EfsSide, ref: React.RefObject<HTMLDivElement | null>) => {
        const index = side === "left" ? 0 : 1
        const response = side === "left" ? leftResponse : rightResponse
        return (
            <div ref={ref} style={answerStyle} className="flex shrink-0" data-efs-answer={side} data-efs-answer-response={response}>
                <ResponseField
                    {...fields.fieldProps(index)}
                    label={<AnswerWord response={response} />}
                    keyHint={keyLabel(side === "left" ? "f" : "j")}
                    showKeyHint={keys}
                    // 15 px keeps the German "Nicht vorhanden" on one line in the 150-px field, so the
                    // label and the key hint stay inside the 56-px box on keyboard devices
                    className="h-full w-full text-[15px] leading-tight"
                />
            </div>
        )
    }
    const skipButton = (
        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-efs-skip="">Skip task</Button>
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px field; a narrower one gets the
        // room notice (EFS_STAGE). The texts keep a padding of their own
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center gap-4 sm:mx-0 sm:w-full [@media(max-height:480px)]:gap-2"
            data-efs-phase={phase}
            data-efs-step={step ?? undefined}
            data-efs-stage={current?.stage}
            data-efs-index={current ? current.index + 1 : undefined}
            data-efs-layout={layout}
            data-efs-fit={fitEnabled ? (fit.status === "ok" ? fit.layout ?? undefined : fit.status) : undefined}
            data-efs-seed={plan.seed}
            data-efs-block-order={blockOrder}
            data-efs-present-key={presentKey}
            data-efs-intro={phase === "INTRO" ? (intro.kind === "practice" ? `practice${intro.half + 1}` : `block${intro.block}`) : undefined}
            data-efs-repeat={repeat ? "yes" : "no"}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2">
                    <p className="text-lg font-semibold [@media(max-height:480px)]:text-base">Place your device on a steady surface and keep this page in front during the task.</p>
                    <p className="text-base text-foreground/85">For this task you need to see and tell apart the face symbols. You can skip the task.</p>
                    <MappingLine presentKey={presentKey} keys={keys} />
                    {/* only the start needs the room; skipping is always possible */}
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={onStart} data-efs-start="">Start the practice</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center [@media(max-height:480px)]:gap-2" data-efs-intro-screen="">
                    {intro.kind === "practice" && intro.half === 0 && <p className="text-base font-medium text-muted-foreground">Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.</p>}
                    {intro.kind === "practice" && intro.half === 1 && <p className="text-base font-medium text-muted-foreground">Practice: now 4 trials with another face.</p>}
                    {intro.kind === "block" && intro.block === 1 && <p className="text-base font-medium text-muted-foreground">The practice is over. Now the main part follows. There is no feedback any more.</p>}
                    {intro.kind === "block" && intro.block > 1 && (
                        <p className="text-base font-medium text-muted-foreground" data-efs-block-done={intro.block - 1}><span>Block </span>{intro.block - 1}<span> of 4 done. Take a break for as long as you like.</span></p>
                    )}
                    <TargetIntro target={introTarget} presentKey={presentKey} keys={keys} />
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && (
                            <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={onIntroStart} data-efs-begin="">
                                {intro.kind === "practice"
                                    ? (intro.half === 0 ? <span>Start the practice</span> : <span>Continue the practice</span>)
                                    : <span><span>Start block </span>{intro.block}<span> of 4</span></span>}
                            </Button>
                        )}
                        {skipButton}
                    </div>
                </div>
            )}

            {onStage && (
                <div className="flex flex-col items-center gap-1.5" data-efs-area="">
                    {statusLine}
                    {landscape ? (
                        <div className="flex flex-row items-center gap-4">
                            {answerField("left", leftFieldRef)}
                            {field}
                            {answerField("right", rightFieldRef)}
                        </div>
                    ) : (
                        <>
                            {field}
                            <div className="mt-1.5 flex flex-row" style={{ gap: EFS_GEOMETRY.ANSWER_GAP_PX }}>
                                {answerField("left", leftFieldRef)}
                                {answerField("right", rightFieldRef)}
                            </div>
                        </>
                    )}
                </div>
            )}
            {/* announced, not shown twice: the solution and the timeout note */}
            <div role="status" aria-live="polite" className="sr-only" data-efs-live="">
                {showSolution && solution && (
                    <span>
                        {solution.kind === "correct" ? <span>Correct</span> : solution.kind === "wrong" ? <span>Not correct</span> : <span>No answer recorded</span>}
                        {" "}
                        {solution.present ? <span>The face was there.</span> : <span>The face was not there.</span>}
                    </span>
                )}
                {showTimeout && <span>No answer recorded</span>}
            </div>

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-efs-paused={pause.reason} data-efs-voided={pause.voided ? "yes" : "no"}>
                    {/* "not counted" only when the pause voided the trial on screen */}
                    <p role="status" className="text-lg font-semibold">
                        {pause.reason === "geometry"
                            ? (pause.voided
                                ? "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready."
                                : "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.")
                            : pause.reason === "view"
                                ? "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready."
                                : (pause.voided
                                    ? "The task paused because the page was in the background. This trial is not counted. Continue when you are ready."
                                    : "The task paused because the page was in the background. Continue when you are ready.")}
                    </p>
                    {pause.target && <TargetIntro target={pause.target} presentKey={presentKey} keys={keys} />}
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "ok"} onKeyDown={ignoreRepeat} onClick={onResume} data-efs-continue="">Continue</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "RATING" && ratingTargets[ratingIndex] && (
                <div className="flex w-full max-w-xl flex-col items-center gap-4 px-2" data-efs-rating={ratingTargets[ratingIndex]} data-efs-rating-index={ratingIndex + 1}>
                    {ratingIndex === 0 && <p className="text-center text-base font-medium text-muted-foreground">Finally, two optional questions about the two faces you searched for.</p>}
                    <p className="text-center text-sm font-medium text-muted-foreground"><span>Question </span>{ratingIndex + 1}<span> of 2</span></p>
                    <FaceIcon type={ratingTargets[ratingIndex]} />
                    <div className="w-full">
                        <ConfirmedRatingScale
                            key={ratingIndex}
                            values={[1, 2, 3, 4, 5]}
                            question={<span>How does this face seem to you?</span>}
                            anchors={[
                                { value: 1, label: <span>very unfriendly</span> },
                                { value: 5, label: <span>very friendly</span> }
                            ]}
                            armMs={EFS_TIMING.RATING_ARM_MS}
                            keyGuard={keyGuard}
                            saveLabel={<span>Save</span>}
                            skipLabel={<span>Skip</span>}
                            onSave={(value) => recordRating(value)}
                            onSkip={() => recordRating(null)}
                        />
                    </div>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl px-2 text-center text-lg font-semibold" data-efs-thanks="">Done. Thank you.</p>
            )}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-efs-probe="" />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

function msText(value: number | null | undefined): string {
    return typeof value === "number" && Number.isFinite(value) ? String(Math.round(value)) : NO_VALUE
}
// whole ms, halves away from zero for both signs (no direction favoured), a
// true minus sign and an unsigned zero (emotionalFaceSearchLogic.ts)
function signedMs(value: number | null | undefined): string {
    return typeof value === "number" && Number.isFinite(value) ? signedWholeMsText(value) : NO_VALUE
}
// a percentage with at most one decimal in the interface language's notation
function percentText(value: number, locale: string): string {
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 1 }).format(value)
}

const TargetName = ({ target }: { target: EfsTarget }) => (target === "friendly" ? <span>friendly-looking</span> : <span>angry-looking</span>)

// the rows of the personal accuracy table: presence x set size, with the
// indices of the two searched faces in accByCell (PF4|PF8|PA4|PA8|AF4|AF8|AA4|AA8)
const ACCURACY_ROWS: ReadonlyArray<{ id: "present4" | "present8" | "absent4" | "absent8"; friendly: number; angry: number }> = [
    { id: "present4", friendly: 0, angry: 2 },
    { id: "present8", friendly: 1, angry: 3 },
    { id: "absent4", friendly: 4, angry: 6 },
    { id: "absent8", friendly: 5, angry: 7 }
]
const AccuracyRowName = ({ id }: { id: (typeof ACCURACY_ROWS)[number]["id"] }) => (
    id === "present4"
        ? <span>Present · 4 faces</span>
        : id === "present8"
            ? <span>Present · 8 faces</span>
            : id === "absent4"
                ? <span>Absent · 4 faces</span>
                : <span>Absent · 8 faces</span>
)

const SummaryComp = ({ summary, shared }: { summary: EfsSummary; shared?: boolean }) => {
    const locale = useLocale()
    const accuracy = efsParsePipe(summary.accByCell, 8)
    const rows: Array<{ target: EfsTarget; four: number | null; eight: number | null; diffIndex: 0 | 1 }> = [
        { target: "friendly", four: summary.rtF4, eight: summary.rtF8, diffIndex: 0 },
        { target: "angry", four: summary.rtA4, eight: summary.rtA8, diffIndex: 1 }
    ]
    // both differences only with a complete comparison (the run's entry into
    // the class comparison); otherwise the specification's empty sentence
    const hasDifferences = summary.rtComplete === true && typeof summary.diff4 === "number" && typeof summary.diff8 === "number"
    const timeouts = efsParsePipe(summary.timeoutsByCell, 8).reduce<number>((sum, value) => sum + (value ?? 0), 0)
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Emotional visual search: schematic faces</p>
            {summary.skipped ? (
                // "counted" only where the run is shared with a class (not on /try)
                <p className="text-sm leading-relaxed text-foreground/85" data-efs-personal="skipped"><span>You skipped the task.</span>{shared && <>{" "}<span>Your participation is counted.</span></>}</p>
            ) : (
                <>
                    <p className="text-sm leading-relaxed text-foreground/85" data-efs-personal={summary.rtComplete ? "complete" : "incomplete"}>
                        {hasDifferences
                            ? <><span>Your search difference friendly − angry: at 4 faces</span>{" "}<strong className="tabular-nums">{signedMs(summary.diff4)}{"\u00a0"}<span>ms</span></strong><span>, at 8 faces</span>{" "}<strong className="tabular-nums">{signedMs(summary.diff8)}{"\u00a0"}<span>ms</span></strong><span>. Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.</span></>
                            : <span>No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.</span>}
                        {summary.endedEarly && <>{" "}<span>The task was ended early.</span></>}
                    </p>
                    {summary.mainTrials > 0 && (
                        <>
                            <p className="text-xs leading-relaxed text-muted-foreground" data-efs-rt-caption=""><span>Your median response times with the face present (correct, valid answers only):</span></p>
                            <div className="-mt-2 overflow-x-auto">
                                <table className="w-full border-collapse text-sm" data-efs-rt-table="">
                                    <thead>
                                        <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                            <th scope="col" className="py-1.5 pr-2 font-medium">Searched face</th>
                                            <th scope="col" className="py-1.5 pr-2 font-medium">4 faces</th>
                                            <th scope="col" className="py-1.5 font-medium">8 faces</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rows.map((row) => (
                                            <tr key={row.target} className="border-b border-border/50" data-efs-rt-row={row.target}>
                                                <th scope="row" className="py-1 pr-2 text-left font-medium">
                                                    <span className="flex items-center gap-2"><FaceIcon type={row.target} patch={44} /><TargetName target={row.target} /></span>
                                                </th>
                                                <td className="whitespace-nowrap py-1 pr-2 tabular-nums">{msText(row.four)}{row.four !== null && <>{"\u00a0"}<span>ms</span></>}</td>
                                                <td className="whitespace-nowrap py-1 tabular-nums">{msText(row.eight)}{row.eight !== null && <>{"\u00a0"}<span>ms</span></>}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <p className="text-xs leading-relaxed text-muted-foreground" data-efs-acc-caption=""><span>Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):</span></p>
                            <div className="-mt-2 overflow-x-auto">
                                <table className="w-full border-collapse text-sm" data-efs-acc-table="">
                                    <thead>
                                        <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                            <th scope="col" className="py-1.5 pr-2 font-medium">Trials</th>
                                            <th scope="col" className="py-1.5 pr-2 font-medium"><TargetName target="friendly" /></th>
                                            <th scope="col" className="py-1.5 font-medium"><TargetName target="angry" /></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {ACCURACY_ROWS.map((row) => (
                                            <tr key={row.id} className="border-b border-border/50" data-efs-acc-row={row.id}>
                                                <th scope="row" className="py-1 pr-2 text-left font-medium"><AccuracyRowName id={row.id} /></th>
                                                {[row.friendly, row.angry].map((index) => (
                                                    <td key={index} className="whitespace-nowrap py-1 pr-2 tabular-nums">{accuracy[index] === null ? NO_VALUE : <>{percentText(accuracy[index] as number, locale)}{"\u00a0"}<span>%</span></>}</td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {accuracy.some((value) => value === null) && (
                                <p className="text-xs leading-relaxed text-muted-foreground" data-efs-acc-missing=""><span>{NO_VALUE}</span>{" "}<span>There are still too few valid trials for this cell.</span></p>
                            )}
                            <p className="text-xs leading-relaxed text-muted-foreground" data-efs-counts="">
                                <span>Of the </span>{summary.mainTrials}<span> main trials: </span>{timeouts}<span>{" without an answer within 3\u00a0s, "}</span>{summary.technicalCount}<span> technically invalid, </span>{summary.prematureCount}<span>{" premature (under 150\u00a0ms)."}</span>
                            </p>
                        </>
                    )}
                    {summary.skipped === false && shared && summary.repeat && (
                        <p className="text-xs leading-relaxed text-muted-foreground"><span>This device had already started the task in this session; this run is kept apart.</span></p>
                    )}
                </>
            )}
        </div>
    )
}

// --- the projector's panel after the reveal -----------------------------------------

// the three symbols enlarged, with their working labels and the two
// features in which the searched symbols differ (mouth, brows)
const PANEL_FACES: ReadonlyArray<{ type: EfsFaceType }> = [{ type: "friendly" }, { type: "angry" }, { type: "neutral" }]

const PanelName = ({ type }: { type: EfsFaceType }) => (type === "friendly" ? <span>“friendly-looking”</span> : type === "angry" ? <span>“angry-looking”</span> : <span>neutral (the other faces)</span>)
const PanelMouth = ({ type }: { type: EfsFaceType }) => (type === "friendly" ? <span>Corners of the mouth up</span> : type === "angry" ? <span>Corners of the mouth down</span> : <span>Mouth straight</span>)
const PanelBrows = ({ type }: { type: EfsFaceType }) => (type === "friendly" ? <span>Brows higher at the inside</span> : type === "angry" ? <span>Brows lower at the inside</span> : <span>Brows horizontal</span>)

const ProjectorFacesComp = () => (
    <div className="space-y-[2vmin]" data-efs-projector-faces="">
        <ul className="grid grid-cols-3 gap-[2vmin]">
            {PANEL_FACES.map(({ type }) => (
                <li key={type} className="flex flex-col items-center gap-[1vmin] rounded-2xl border border-slate-200 p-[1.5vmin] text-center" data-efs-projector-face={type}>
                    <FaceIcon type={type} size={120} patch={160} />
                    <span className="text-[clamp(1rem,2.4vmin,1.6rem)] font-semibold"><PanelName type={type} /></span>
                    <span className="text-[clamp(0.85rem,1.9vmin,1.3rem)]"><PanelMouth type={type} /></span>
                    <span className="text-[clamp(0.85rem,1.9vmin,1.3rem)]"><PanelBrows type={type} /></span>
                </li>
            ))}
        </ul>
        <p className="text-[clamp(0.85rem,1.8vmin,1.2rem)] text-slate-600">Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.</p>
    </div>
)

export const emotionalFaceSearchTask: TaskNode<EmotionalFaceSearchSettings, EfsRecord, EfsSummary> = {
    taskName: "emotional_face_search",
    taskVersion: EMOTIONAL_FACE_SEARCH_TASK_VERSION,
    displayName: "Is the Face There?",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    ProjectorPanel: { label: "The three faces", labelKey: "pages.instructorSession.projector.taskPanel.emotional_face_search", Component: ProjectorFacesComp },
    computeSummary: (records) => computeEmotionalFaceSearchSummary(records),
    validateConfig: () => ({})
}
