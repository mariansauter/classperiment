"use client"
// Mere exposure: repetition and liking, shown to students as "Looking at
// shapes" (v0.17.3). After the instructions (no preview of any shape) the
// start screen fixes the run: the rotation from the server's balanced blocks
// of three (a draw on /try), the seed, the 40 exposure positions and the 12
// rating positions (mereExposureLogic.ts buildMePlan). Nothing starts by
// itself: "Start looking at the shapes" begins the viewing phase.
//
// Viewing phase ("Viewing phase" above the field, no counts, no input, no
// feedback): 1000 ms empty field, then 40 x (shape 1000 ms + empty field
// 500 ms) on one fixed schedule from the first frame, driven frame by frame
// (requestAnimationFrame): the shape is switched in the DOM at the frame its
// time comes and the frame timestamps give its measured duration. The field
// is 200 x 200 CSS px, white with the shapes in #404040 in both themes
// (forced colours off), never scaled with the window. The screen stays on
// where the browser allows it. A hidden page, a window without the focus, a
// change of the window's width, the zoom, the pinch zoom, the orientation or
// the field's place (useStageGuard), or a shape shown more than 100 ms off
// 1000 ms stops the schedule at once: the disturbance is logged, a neutral
// page asks for an explicit "Continue", and the next planned position
// follows after a 1000 ms empty field (nothing is shown twice). The run can
// be finished but gives no comparison. A tab or app switch fires the window's
// blur and then the hidden page: a hidden page within a second of the blur
// is logged as the reason (createMeAwayTracker). The first shape marks the
// device for the session run (repeatMarker.ts): a later run there is a repeat.
//
// Transition page: the scale explained once with a triangle that is no main
// shape. Then the 12 rating pages ("Rating x of 12"): the shape in the same
// field, "How much do you like this shape?" with seven values (anchors under
// 1, 4 and 7, nothing preselected, enabled after 500 ms), "Save rating"
// (after a choice) or "Skip this shape" (ConfirmedRatingScale.tsx); a saved
// or skipped page closes, 300 ms of empty field, the next shape. No way back.
// Interruptions after the viewing phase are only counted, once per leaving
// of the page (a blur and a hidden page of one switch count once).
import React, { useCallback, useEffect, useId, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { ConfirmedRatingScale, type RatingInputMode } from "./ConfirmedRatingScale"
import {
    buildMePlan,
    computeMereExposureSummary,
    createMeAwayTracker,
    isShapeTimingFault,
    meRotationForAssignment,
    meSegmentSchedule,
    parseMeRatings,
    type MeDisturbance,
    type MeDisturbanceReason,
    type MeEndRecord,
    type MeExposureRecord,
    type MeLevel,
    type MePlan,
    type MeRatingResult,
    type MeRecord,
    type MeScheduleStep,
    type MeSummary
} from "./mereExposureLogic"
import { ME_GROUPS, ME_ROTATION_TABLE, ME_SHAPES, ME_TRIANGLE, mePathOf } from "./mereExposureMaterials"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import type { StageGeometryInterruption } from "./stageGuard"
import { NO_VALUE } from "./summaryFormat"
import { ME_GEOMETRY, ME_MATERIAL_VERSION, ME_RATING_VALUES, ME_ROTATIONS, ME_STAGE, ME_STRUCTURE, ME_TIMING, MERE_EXPOSURE_TASK_VERSION, type MereExposureSettings } from "./taskMetadata"
import { reportTaskProgress } from "./taskProgress"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useStageGuard } from "./useStageGuard"
import { numberTag } from "../locale"

// --- the shapes ---------------------------------------------------------------------

const SHAPE_PATHS: Record<string, string> = Object.fromEntries(ME_SHAPES.map((shape) => [shape.id, mePathOf(shape.radii)]))
const FIELD_PX = ME_GEOMETRY.FIELD_PX
// the field, its line above and a little room: the height that must be
// visible below the page's sticky header before the viewing phase starts
const FIELD_AND_LINE_PX = FIELD_PX + 12 + 24 + 8
// the white field: its own colours whatever the theme, a thin outline outside
const FIELD_CLASS = "relative shrink-0 bg-white shadow-[0_0_0_1px_#d4d4d4] [forced-color-adjust:none]"
const FIELD_STYLE: React.CSSProperties = { width: FIELD_PX, height: FIELD_PX, backgroundColor: ME_GEOMETRY.BACKGROUND }
// keys that would scroll the page: never during the viewing phase
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])

// the bottom of the page's sticky header (0 without one)
function stickyHeaderBottom(): number {
    const header = typeof document !== "undefined" ? document.querySelector<HTMLElement>(".app-header") : null
    if (!header) return 0
    const position = getComputedStyle(header).position
    return position === "sticky" || position === "fixed" ? Math.max(0, header.getBoundingClientRect().bottom) : 0
}

// the element fully in view below the sticky header: its top just under the
// header when it is hidden there or cut off at the bottom of the window (the
// vertical place is never guarded)
function revealBelowHeader(element: HTMLElement | null, height: number) {
    if (!element) return
    const rect = element.getBoundingClientRect()
    const top = stickyHeaderBottom() + 8
    if (rect.top < top || rect.top + height > window.innerHeight - 8) window.scrollBy(0, rect.top - top)
}

// one shape as a picture of any size (the result view and the projector);
// the stimulus itself is always the 200 px field
const ShapeThumb = ({ shapeId, size }: { shapeId: string; size: number | string }) => (
    <svg
        viewBox={`0 0 ${FIELD_PX} ${FIELD_PX}`}
        aria-hidden="true"
        className="block shrink-0 bg-white shadow-[0_0_0_1px_#d4d4d4] [forced-color-adjust:none]"
        style={{ width: size, height: size, backgroundColor: ME_GEOMETRY.BACKGROUND }}
        data-me-thumb={shapeId}
    >
        <path d={SHAPE_PATHS[shapeId]} fill={ME_GEOMETRY.FILL} />
    </svg>
)

// the rating page's field: the shape in the identical 200 px field (no
// rotation, no mirroring); empty during the 300 ms between two pages
const RatingField = ({ shapeId, labelId }: { shapeId: string | null; labelId: string }) => (
    <div className={FIELD_CLASS} style={FIELD_STYLE} data-me-field="rating" data-me-shape={shapeId ?? undefined}>
        {shapeId && (
            <svg width={FIELD_PX} height={FIELD_PX} viewBox={`0 0 ${FIELD_PX} ${FIELD_PX}`} role="img" aria-labelledby={labelId} className="block">
                <path d={SHAPE_PATHS[shapeId]} fill={ME_GEOMETRY.FILL} />
            </svg>
        )}
        <span id={labelId} className="sr-only">Abstract shape</span>
    </div>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Looking at shapes</h3>
        {/* the specification's introduction */}
        <p>First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">About one minute of looking, then 12 ratings</p>
    </div>
)

// --- runner ---------------------------------------------------------------------------

type Phase = "START" | "EXPOSURE" | "PAUSED" | "TRANSITION" | "RATING" | "RATING_BLANK" | "DONE" | "COMPLETE"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PAUSED", "TRANSITION"])
// the screens before a viewing segment: the room is checked there
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PAUSED"])
// after the viewing phase: interruptions are only counted
const RATING_PHASES: ReadonlySet<Phase> = new Set<Phase>(["TRANSITION", "RATING", "RATING_BLANK"])

interface Segment {
    // 1 from the start, 2 after the first continued interruption, ...
    number: number
    steps: MeScheduleStep[]
    index: number
    // the timestamp of the segment's first frame
    start: number | null
    raf: number
    lastFrame: number | null
    frameDeltas: number[]
    // the shape on screen
    current: { position: number; shapeId: string; onset: number } | null
}

function medianOf(values: readonly number[]): number | null {
    if (values.length === 0) return null
    const sorted = [...values].sort((a, b) => a - b)
    const middle = Math.floor(sorted.length / 2)
    return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: MereExposureSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: MeRecord[]) => void
}) => {
    const locale = useLocale()
    // the rotation the server assigned (a draw on /try) and both orders, fixed for the run
    const [plan] = useState<MePlan>(() => buildMePlan(meRotationForAssignment(assignment)))
    // the screen stays on during the viewing phase (where allowed)
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))
    const markerKey = repeatMarkerKey("mere_exposure", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const keyGuard = useKeyPressGuard()
    const shapeLabelId = useId()

    const [phase, setPhase] = useState<Phase>("START")
    const [segmentNumber, setSegmentNumber] = useState(0)
    const [pauseReason, setPauseReason] = useState<MeDisturbanceReason>("hidden")
    // the disturbance came after the last shape: no shapes follow
    const [pauseAtEnd, setPauseAtEnd] = useState(false)
    // one leaving of the page: a blur and a hidden page of one switch
    const [away] = useState(() => createMeAwayTracker())
    const [ratingIndex, setRatingIndex] = useState(0)
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")

    const recordsRef = useRef<MeRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const segmentRef = useRef<Segment | null>(null)
    const segmentCountRef = useRef(0)
    // the next planned exposure position (1-40; 41 when all have been shown)
    const nextPositionRef = useRef(1)
    const disturbancesRef = useRef<MeDisturbance[]>([])
    // the disturbance a blur logged, until the page is back (a hidden page
    // right after the blur becomes its reason)
    const blurDisturbanceRef = useRef<number | null>(null)
    const markerSetRef = useRef(false)
    const ratingIndexRef = useRef(0)
    const ratingInterruptionsRef = useRef(0)
    const pageInterruptionsRef = useRef(0)
    const armedAtRef = useRef(0)
    const fieldRef = useRef<HTMLDivElement>(null)
    const pathRef = useRef<SVGPathElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    const ratingStageRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const disturbRef = useRef<(reason: MeDisturbanceReason, timingPosition?: number) => void>(() => undefined)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + ME_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + ME_TIMING.ARM_MS
        // the progress bar of the page is there before the viewing phase, so
        // it never moves the field while the shapes are shown
        reportTaskProgress(0, ME_STRUCTURE.PROGRESS_UNITS)
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => disturbRef.current(reason), []))

    // --- the room before a viewing segment ----------------------------------------------

    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeRef.current
            if (!box) return
            // a working area of 320 px, and the field with its line below the sticky header
            const fits = box.getBoundingClientRect().width >= ME_STAGE.width - 0.5 && window.innerHeight - stickyHeaderBottom() >= FIELD_AND_LINE_PX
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

    // the screen's button takes the focus, so keyboard users press Enter
    const buttonReady = phase === "TRANSITION" || (fitEnabled && fit === "ok")
    useEffect(() => {
        if (buttonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [buttonReady, phase])

    // --- the viewing phase ------------------------------------------------------------------

    const hideShape = useCallback(() => {
        const path = pathRef.current
        if (path) path.style.visibility = "hidden"
        const field = fieldRef.current
        if (field) {
            delete field.dataset.meShape
            delete field.dataset.mePosition
        }
    }, [])

    const pushExposure = useCallback((record: MeExposureRecord) => {
        recordsRef.current = [...recordsRef.current, record]
    }, [])

    // the end of the viewing phase: the last shape's empty field is over
    const endExposure = useCallback(() => {
        disarmGuard()
        wakeLock.release()
        segmentRef.current = null
        reportTaskProgress(1, ME_STRUCTURE.PROGRESS_UNITS)
        go("TRANSITION")
    }, [disarmGuard, go, wakeLock])

    // a disturbance stops the schedule at once; the shape on screen counts as
    // interrupted and is not repeated
    const disturb = useCallback((reason: MeDisturbanceReason, timingPosition?: number) => {
        if (phaseRef.current !== "EXPOSURE") return
        const run = segmentRef.current
        if (run) cancelAnimationFrame(run.raf)
        disarmGuard()
        wakeLock.release()
        // the next planned position (the last one after the last shape)
        let position = Math.min(nextPositionRef.current, ME_STRUCTURE.PRESENTATIONS)
        let duringShape = false
        if (reason === "timing" && typeof timingPosition === "number") {
            position = timingPosition
        } else if (run?.current) {
            position = run.current.position
            duringShape = true
            pushExposure({ kind: "exposure", position, shapeId: run.current.shapeId, segment: run.number, shownMs: null, outcome: "interrupted" })
            nextPositionRef.current = position + 1
            run.current = null
        }
        hideShape()
        disturbancesRef.current = [...disturbancesRef.current, { position, duringShape, reason }]
        blurDisturbanceRef.current = reason === "blur" ? disturbancesRef.current.length - 1 : null
        segmentRef.current = null
        setPauseReason(reason)
        setPauseAtEnd(nextPositionRef.current > ME_STRUCTURE.PRESENTATIONS)
        go("PAUSED")
    }, [disarmGuard, go, hideShape, pushExposure, wakeLock])
    useEffect(() => {
        disturbRef.current = disturb
    }, [disturb])

    // a segment: the empty field, then the next planned positions
    const startSegment = useCallback(() => {
        // the student is here (Start or Continue): a leaving starts afresh
        if (!document.hidden && document.hasFocus()) away.back()
        segmentCountRef.current += 1
        segmentRef.current = {
            number: segmentCountRef.current,
            steps: meSegmentSchedule(nextPositionRef.current),
            index: 0,
            start: null,
            raf: 0,
            lastFrame: null,
            frameDeltas: [],
            current: null
        }
        setSegmentNumber(segmentCountRef.current)
        go("EXPOSURE")
    }, [away, go])

    // the frames of a segment: every step at the frame its time comes
    useEffect(() => {
        if (phase !== "EXPOSURE") return
        const run = segmentRef.current
        if (!run || run.number !== segmentNumber) return
        hideShape()
        // the field fully in view below the sticky header
        const field = fieldRef.current
        revealBelowHeader(field, FIELD_PX)
        armGuard({ element: field, orientation: true })
        wakeLock.request()
        const showShape = (position: number, timestamp: number) => {
            const shapeId = plan.exposure[position - 1]
            const path = pathRef.current
            if (path) {
                path.setAttribute("d", SHAPE_PATHS[shapeId])
                path.style.visibility = "visible"
            }
            if (field) {
                field.dataset.meShape = shapeId
                field.dataset.mePosition = String(position)
            }
            run.current = { position, shapeId, onset: timestamp }
            // the first shape of the run marks the device for the session run
            if (!markerSetRef.current) {
                markerSetRef.current = true
                setRepeatMarker(markerKey)
            }
        }
        // false: the shape's duration was off, the segment stops
        const endShape = (timestamp: number): boolean => {
            const current = run.current
            hideShape()
            if (!current) return true
            run.current = null
            const shownMs = Math.round((timestamp - current.onset) * 10) / 10
            const fault = isShapeTimingFault(shownMs)
            pushExposure({ kind: "exposure", position: current.position, shapeId: current.shapeId, segment: run.number, shownMs, outcome: fault ? "timing" : "ok" })
            nextPositionRef.current = current.position + 1
            if (fault) {
                disturb("timing", current.position)
                return false
            }
            return true
        }
        const tick = (timestamp: number) => {
            if (segmentRef.current !== run || phaseRef.current !== "EXPOSURE") return
            if (run.start === null) run.start = timestamp
            if (run.lastFrame !== null) {
                run.frameDeltas.push(timestamp - run.lastFrame)
                if (run.frameDeltas.length > 30) run.frameDeltas.shift()
            }
            run.lastFrame = timestamp
            // a step is due from half a frame before its time on
            const half = Math.min(17, Math.max(4, (medianOf(run.frameDeltas) ?? 16.7) / 2))
            const elapsed = timestamp - run.start
            while (run.index < run.steps.length && run.steps[run.index].at <= elapsed + half) {
                const step = run.steps[run.index]
                run.index += 1
                if (step.kind === "shape") showShape(step.position, timestamp)
                else if (step.kind === "blank") {
                    if (!endShape(timestamp)) return
                } else {
                    endExposure()
                    return
                }
            }
            run.raf = requestAnimationFrame(tick)
        }
        run.raf = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(run.raf)
    }, [armGuard, disturb, endExposure, hideShape, markerKey, phase, plan, pushExposure, segmentNumber, wakeLock])

    // --- interruptions --------------------------------------------------------------------

    useEffect(() => {
        // once per leaving of the page
        const countRatingInterruption = (episode: boolean) => {
            if (!episode || !RATING_PHASES.has(phaseRef.current)) return
            ratingInterruptionsRef.current += 1
            pageInterruptionsRef.current += 1
        }
        // the hidden page of the switch that blurred the window: the blur's
        // disturbance is logged as a hidden page
        const relabelBlurAsHidden = () => {
            const index = blurDisturbanceRef.current
            blurDisturbanceRef.current = null
            if (index === null || disturbancesRef.current[index]?.reason !== "blur") return
            disturbancesRef.current = disturbancesRef.current.map((item, at) => (at === index ? { ...item, reason: "hidden" } : item))
            if (phaseRef.current === "PAUSED") setPauseReason("hidden")
        }
        const back = () => {
            away.back()
            blurDisturbanceRef.current = null
        }
        const onVisibility = () => {
            if (document.hidden) {
                // the viewing phase: the stage guard reports it (unless a blur came first)
                const { episode, hiddenAfterBlur } = away.leave("hidden", performance.now())
                if (hiddenAfterBlur) relabelBlurAsHidden()
                countRatingInterruption(episode)
            } else if (document.hasFocus()) back()
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target !== window) return
            const { episode } = away.leave("blur", performance.now())
            if (phaseRef.current === "EXPOSURE") disturbRef.current("blur")
            else countRatingInterruption(episode)
        }
        const onFocus = (event: FocusEvent) => {
            if (event.target === window && !document.hidden) back()
        }
        // no scrolling by keys while the shapes are shown
        const onKeyDown = (event: KeyboardEvent) => {
            if (phaseRef.current === "EXPOSURE" && SCROLL_KEYS.has(event.key)) event.preventDefault()
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        window.addEventListener("focus", onFocus)
        window.addEventListener("keydown", onKeyDown)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
            window.removeEventListener("focus", onFocus)
            window.removeEventListener("keydown", onKeyDown)
        }
    }, [away])
    // a runner that goes (the student leaves the page) lets the screen sleep
    useEffect(() => () => wakeLock.release(), [wakeLock])

    // --- the ratings ---------------------------------------------------------------------------

    const finish = useCallback(() => {
        const end: MeEndRecord = {
            kind: "end",
            rotation: plan.rotation,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            materialVersion: ME_MATERIAL_VERSION,
            uiLanguage: locale,
            exposureOrder: plan.exposure,
            ratingOrder: plan.rating,
            disturbances: disturbancesRef.current,
            ratingInterruptions: ratingInterruptionsRef.current,
            repeat,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, locale, plan, repeat])

    const recordRating = (outcome: { value: number; mode: RatingInputMode; ms: number } | { skipped: true; ms: number }) => {
        if (phaseRef.current !== "RATING") return
        const index = ratingIndexRef.current
        const shapeId = plan.rating[index]
        const saved = "value" in outcome
        recordsRef.current = [...recordsRef.current, {
            kind: "rating",
            order: index + 1,
            shapeId,
            level: plan.levels[shapeId] as MeLevel,
            rating: saved ? outcome.value : null,
            skipped: !saved,
            rtMs: Math.round(outcome.ms),
            mode: saved ? outcome.mode : null,
            interruptions: pageInterruptionsRef.current,
            timestampIso: new Date().toISOString()
        }]
        pageInterruptionsRef.current = 0
        reportTaskProgress(2 + index, ME_STRUCTURE.PROGRESS_UNITS)
        go("RATING_BLANK")
    }

    // every rating page shows its line and the shape below the sticky header
    // (a short phone window kept the scroll position of the page before)
    useEffect(() => {
        if (phase === "RATING") revealBelowHeader(ratingStageRef.current, FIELD_PX + 36)
    }, [phase, ratingIndex])

    // the empty field between two pages, then the next shape or the end
    useEffect(() => {
        if (phase === "RATING_BLANK") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current !== "RATING_BLANK") return
                const next = ratingIndexRef.current + 1
                if (next >= ME_STRUCTURE.SHAPES) {
                    go("DONE")
                    return
                }
                ratingIndexRef.current = next
                setRatingIndex(next)
                go("RATING")
            }, ME_TIMING.RATING_BLANK_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "DONE") {
            const timer = window.setTimeout(finish, ME_TIMING.DONE_MS)
            return () => window.clearTimeout(timer)
        }
    }, [finish, go, phase])

    // --- the buttons of the screens ------------------------------------------------------------

    const onStart = () => {
        if (!isArmed() || document.hidden || fit !== "ok") return
        startSegment()
    }
    const onContinue = () => {
        if (!isArmed() || document.hidden || fit !== "ok") return
        if (nextPositionRef.current > ME_STRUCTURE.PRESENTATIONS) {
            // the interruption came after the last shape: the viewing phase is over
            reportTaskProgress(1, ME_STRUCTURE.PROGRESS_UNITS)
            go("TRANSITION")
            return
        }
        startSegment()
    }
    const onStartRating = () => {
        if (!isArmed()) return
        if (!document.hidden && document.hasFocus()) away.back()
        ratingIndexRef.current = 0
        pageInterruptionsRef.current = 0
        setRatingIndex(0)
        go("RATING")
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const ratingShape = plan.rating[ratingIndex] ?? null
    const onRatingStage = phase === "RATING" || phase === "RATING_BLANK"

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also the 16 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px working area; a narrower one gets the
        // room notice (ME_STAGE). The texts keep a padding of their own
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center gap-4 sm:mx-0 sm:w-full"
            data-me-phase={phase}
            data-me-rotation={plan.rotation}
            data-me-seed={plan.seed}
            data-me-segment={phase === "EXPOSURE" ? segmentNumber : undefined}
            data-me-rating={onRatingStage ? ratingIndex + 1 : undefined}
            data-me-pause={phase === "PAUSED" ? pauseReason : undefined}
            data-me-fit={fitEnabled ? fit : undefined}
            data-me-repeat={repeat ? "true" : undefined}
        >
            {/* the working area's width, measured before the viewing phase */}
            <div ref={probeRef} aria-hidden="true" className="h-0 w-full" />

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center">
                    <p className="text-base text-foreground/85">The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && (
                        <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onStart} data-me-start="">Start looking at the shapes</Button>
                    )}
                </div>
            )}

            {phase === "EXPOSURE" && (
                <div className="flex flex-col items-center gap-3" data-me-stage="exposure">
                    {/* the discreet label of the viewing phase: no counts */}
                    <div className="h-6 text-sm font-medium text-muted-foreground" data-me-viewing-label="">Viewing phase</div>
                    <div ref={fieldRef} className={FIELD_CLASS} style={FIELD_STYLE} aria-hidden="true" data-me-field="exposure">
                        <svg width={FIELD_PX} height={FIELD_PX} viewBox={`0 0 ${FIELD_PX} ${FIELD_PX}`} className="block">
                            <path ref={pathRef} fill={ME_GEOMETRY.FILL} style={{ visibility: "hidden" }} />
                        </svg>
                    </div>
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center" data-me-paused={pauseReason}>
                    <p role="status" className="text-lg font-semibold">
                        {pauseReason === "timing"
                            ? "The viewing phase was interrupted because a shape was not shown for the planned time."
                            : pauseReason === "hidden" || pauseReason === "blur"
                                ? "The viewing phase was interrupted because the page was in the background or another window was in front."
                                : "The viewing phase was interrupted because the window size, the zoom or the orientation changed."}
                    </p>
                    {pauseAtEnd
                        ? <p className="text-base text-foreground/85" data-me-pause-end="">You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.</p>
                        : <p className="text-base text-foreground/85">You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.</p>}
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && (
                        <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onContinue} data-me-continue="">Continue</Button>
                    )}
                </div>
            )}

            {phase === "TRANSITION" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center" data-me-transition="">
                    <p className="text-lg font-semibold">The viewing phase is over.</p>
                    <p className="text-base text-foreground/85">Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.</p>
                    {/* the scale explanation's triangle: no main shape, never rated */}
                    <figure className="flex flex-col items-center gap-2" data-me-triangle="">
                        <svg
                            width={ME_TRIANGLE.FIELD_PX}
                            height={ME_TRIANGLE.FIELD_PX}
                            viewBox={`0 0 ${ME_TRIANGLE.FIELD_PX} ${ME_TRIANGLE.FIELD_PX}`}
                            aria-hidden="true"
                            className="block bg-white shadow-[0_0_0_1px_#d4d4d4] [forced-color-adjust:none]"
                            style={{ backgroundColor: ME_GEOMETRY.BACKGROUND }}
                        >
                            <path d={ME_TRIANGLE.PATH} fill={ME_GEOMETRY.FILL} />
                        </svg>
                        <figcaption className="max-w-sm text-sm text-foreground/80">An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.</figcaption>
                    </figure>
                    <p className="text-sm text-foreground/80">You can change a value until you save it. Saved ratings cannot be changed.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartRating} data-me-start-rating="">Start rating</Button>
                </div>
            )}

            {onRatingStage && (
                <div ref={ratingStageRef} className="flex w-full max-w-xl flex-col items-center gap-3 px-4" data-me-stage="rating">
                    <div role="status" className="h-6 text-sm font-medium text-muted-foreground" data-me-progress="">
                        <span>Rating </span>{ratingIndex + 1}<span> of 12</span>
                    </div>
                    <RatingField shapeId={phase === "RATING" ? ratingShape : null} labelId={shapeLabelId} />
                    <div className="min-h-[220px] w-full" data-me-response="">
                        {phase === "RATING" && ratingShape && (
                            <ConfirmedRatingScale
                                key={ratingIndex}
                                values={ME_RATING_VALUES}
                                question={<span>How much do you like this shape?</span>}
                                anchors={[
                                    { value: 1, label: <span>I do not like it at all</span> },
                                    { value: 4, label: <span>medium</span> },
                                    { value: 7, label: <span>I like it very much</span> }
                                ]}
                                armMs={ME_TIMING.RATING_ARM_MS}
                                keyGuard={keyGuard}
                                describedBy={shapeLabelId}
                                saveLabel={<span>Save rating</span>}
                                skipLabel={<span>Skip this shape</span>}
                                onSave={(value, mode, ms) => recordRating({ value, mode, ms })}
                                onSkip={(ms) => recordRating({ skipped: true, ms })}
                            />
                        )}
                    </div>
                </div>
            )}

            {phase === "DONE" && (
                <p role="status" className="max-w-xl px-4 text-center text-lg font-semibold" data-me-done="">Done. Thank you.</p>
            )}
        </div>
    )
}

// --- summary ----------------------------------------------------------------------------------

// two decimals in the language of the page ("+0,50" in German), "+" for a
// positive difference
function formatPoints(value: number | null, locale: string, signed = false): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    const text = new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
    return signed && value > 0 ? `+${text}` : text
}

const LevelHeading = ({ level }: { level: MeLevel }) => (
    level === 8 ? <span>Shown 8 times before</span> : level === 2 ? <span>Shown 2 times before</span> : <span>Not shown before (new when rated)</span>
)

const OwnRating = ({ item }: { item: MeRatingResult }) => (
    <span className="text-xs text-muted-foreground" data-me-own={item.outcome}>
        {item.outcome === "rated" && item.rating !== null
            ? <><span>your rating: </span>{item.rating}</>
            : item.outcome === "skipped" ? <span>skipped</span> : <span>not reached</span>}
    </span>
)

// the twelve shapes with their ids, the planned previous presentations and
// the own rating (the ids are shown here first)
const ShapesDetail = ({ items, disturbed }: { items: readonly MeRatingResult[]; disturbed: boolean }) => (
    <details className="rounded-xl border border-border/80 bg-muted/30 px-4 py-3" data-me-shapes-detail="">
        <summary className="cursor-pointer text-sm font-medium">Show the twelve shapes with your ratings</summary>
        <div className="mt-3 space-y-4">
            {disturbed && <p className="text-sm text-foreground/85" data-me-planned-note="">The numbers of presentations are the planned ones; your viewing phase was interrupted.</p>}
            {([8, 2, 0] as const).map((level) => {
                const group = items.filter((item) => item.level === level)
                if (group.length === 0) return null
                return (
                    <section key={level} className="space-y-2" data-me-level={level}>
                        <h4 className="text-sm font-semibold"><LevelHeading level={level} /></h4>
                        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {group.map((item) => (
                                <li key={item.id} className="flex flex-col items-center gap-1 text-center" data-me-item={item.id}>
                                    <ShapeThumb shapeId={item.id} size={72} />
                                    <span className="font-mono text-xs font-semibold">{item.id}</span>
                                    <OwnRating item={item} />
                                </li>
                            ))}
                        </ul>
                    </section>
                )
            })}
        </div>
    </details>
)

const SummaryComp = ({ summary }: { summary: MeSummary; shared?: boolean }) => {
    const locale = useLocale()
    const points = (value: number | null, signed = false) => formatPoints(value, locale, signed)
    const items = parseMeRatings(summary.ratings)
    const valid = summary.valid === true && typeof summary.delta === "number"
    // the specification's sentence for a run without the comparison
    const failed = summary.exposureDisturbed === true || summary.ratingsComplete !== true
    return (
        <div className="space-y-5">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Mere exposure: repetition and liking</p>
            <section className="space-y-3" data-me-personal="">
                <h3 className="text-base font-semibold">Your ratings</h3>
                {summary.repeat === true && (
                    <p className="text-sm font-medium leading-relaxed text-foreground" data-me-personal-note="repeat">This device had already started this task in this session. Such a run is counted apart and is not part of the class results.</p>
                )}
                {failed && (
                    <p className="text-sm font-medium leading-relaxed text-foreground" data-me-personal-note="failed">Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.</p>
                )}
                {valid && (
                    <SummaryGrid>
                        <SummaryTile label="Difference: 8 − 0 previous presentations" value={points(summary.delta, true)} unit="scale points" emphasis sub="mean liking, scale 1 to 7" />
                        <SummaryTile label="Shown 0 times before" value={points(summary.m0)} sub="mean of 4 ratings" />
                        <SummaryTile label="Shown 2 times before" value={points(summary.m2)} sub="mean of 4 ratings" />
                        <SummaryTile label="Shown 8 times before" value={points(summary.m8)} sub="mean of 4 ratings" />
                    </SummaryGrid>
                )}
                {!valid && (
                    <p className="text-xs leading-relaxed text-muted-foreground" data-me-counts="">
                        <span>Ratings given: </span>{summary.ratingsGiven}<span> of 12</span><span> · skipped: </span>{summary.ratingsSkipped}
                    </p>
                )}
                <p className="text-sm leading-relaxed text-foreground/85">A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.</p>
            </section>
            {items.length > 0 && <ShapesDetail items={items} disturbed={summary.exposureDisturbed === true} />}
        </div>
    )
}

// the projector after the reveal: the twelve shapes in their groups and the
// rotation table, no ratings
const ProjectorShapesComp = () => (
    <div className="space-y-[2vmin]" data-me-projector-shapes="">
        <div className="grid grid-cols-3 gap-[2vmin]">
            {ME_GROUPS.map((group) => (
                <section key={group} className="space-y-[1vmin] rounded-2xl border border-slate-200 p-[1.5vmin]" data-me-projector-group={group}>
                    <h4 className="text-[clamp(1rem,2.4vmin,1.6rem)] font-semibold"><span>Group </span>{group}</h4>
                    <ul className="grid grid-cols-2 gap-[1.5vmin]">
                        {ME_SHAPES.filter((shape) => shape.group === group).map((shape) => (
                            <li key={shape.id} className="flex flex-col items-center gap-[0.5vmin]" data-me-projector-shape={shape.id}>
                                <ShapeThumb shapeId={shape.id} size="min(13vmin, 140px)" />
                                <span className="font-mono text-[clamp(0.8rem,1.8vmin,1.2rem)] font-semibold">{shape.id}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
        <table className="w-full border-collapse text-[clamp(0.9rem,2vmin,1.4rem)]" data-me-rotation-table="">
            <caption className="pb-[1vmin] text-left text-[clamp(0.85rem,1.8vmin,1.2rem)] text-slate-600">How often each group was shown before the rating, by material rotation (every person had one rotation)</caption>
            <thead>
                <tr className="border-b border-slate-300 text-left">
                    <th scope="col" className="py-[0.6vmin] pr-4 font-semibold">Rotation</th>
                    {ME_GROUPS.map((group) => <th key={group} scope="col" className="py-[0.6vmin] pr-4 font-semibold">{group}</th>)}
                </tr>
            </thead>
            <tbody>
                {ME_ROTATIONS.map((rotation) => (
                    <tr key={rotation} className="border-b border-slate-200" data-me-rotation-row={rotation}>
                        <th scope="row" className="py-[0.6vmin] pr-4 text-left font-semibold">{rotation}</th>
                        {ME_GROUPS.map((group) => (
                            <td key={group} className="py-[0.6vmin] pr-4 tabular-nums">{ME_ROTATION_TABLE[rotation][group]}<span>×</span></td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
)

export const mereExposureTask: TaskNode<MereExposureSettings, MeRecord, MeSummary> = {
    taskName: "mere_exposure",
    taskVersion: MERE_EXPOSURE_TASK_VERSION,
    displayName: "Looking at shapes",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    ProjectorPanel: { label: "Show the shapes", labelKey: "pages.instructorSession.projector.taskPanel.mere_exposure", Component: ProjectorShapesComp },
    computeSummary: (records) => computeMereExposureSummary(records),
    validateConfig: () => ({})
}
