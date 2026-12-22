"use client"
// Line bisection: midpoint and lateral bias, shown to students as "Mark the
// Middle" (v0.17.6): on a fixed 320 x 320 CSS px field (#EEEEEE) the
// student releases a Ready button at the lower left or the lower right;
// after 250 ms of empty field a black 2 px line appears at y = 130 (120,
// 180 or 240 px long, its middle at x = 144 or 176) for at most 10 s, and
// the first new press in its invisible answer band (the line's length, 22
// px above and below the stroke) is the estimate: the line disappears and
// the next Ready button follows after 350 ms. 4 practice lines that only
// confirm "Marking recorded", then 24 lines without any feedback on
// accuracy. A first screen offers to skip the task (it needs a pointing
// device; Ready also works with Enter or Space, the marking does not).
//
// 1.1 (v0.20.9, marking 1, the default): the first press in the band no
// longer ends the line. It places a marker (a thin vertical stroke across
// the line with a small cap above the band, so a thumb does not hide it);
// the line stays, the marker follows a drag (the pointer captured on the
// field, x clamped to the line's ends) or jumps to a further press in the
// band; a press on the cap or the stroke above the band grabs it where it
// stands (onMarkerHandle). "Confirm" in a fixed row below the field (44 px high; Enter or
// Space on it as well) records its x. The 10 s apply to the first press;
// from there "Confirm" has 20 s, after which the marker counts where it
// stands (flagged). The first practice line explains the marker in the row
// below the field. Marking 0 keeps the 1.0 protocol (the first press
// counts).
//
// Coordinates: the press's viewport coordinates minus the field's corner
// (getBoundingClientRect, the same reference as the drawn line); before
// each line the field's corner is moved onto a whole device pixel, and a
// mouse or pen coordinate on a device-pixel edge is moved to the centre of
// its pixel (lineBisectionLogic.ts). A finger or button held from before
// the line never answers: only a new primary press after the line's onset
// counts. A hidden page or a change of the window width, the zoom, the
// pinch zoom, the orientation or the field while the line is shown makes
// the trial technically invalid; it is not repeated and the run pauses
// until the field fits again. The same during the 250 ms blank restarts
// that trial after the pause (no line was shown); between lines a hidden
// page or another window width only pauses. Plan, records and scoring:
// lineBisectionLogic.ts; numbers: taskMetadata.ts (LB_*).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { fitStageLayout } from "@/lib/taskRoom"
import { cn } from "@/lib/utils"
import {
    buildLbTrialRecord,
    buildLineBisectionPlan,
    computeLineBisectionSummary,
    directionOf,
    inAnswerBand,
    isLbEndRecord,
    lineEndpoints,
    locatePress,
    markingOf,
    onMarkerHandle,
    pixelSnapShift,
    readyCentre,
    type LbEndRecord,
    type LbInputMethod,
    type LbItem,
    type LbPressInput,
    type LbReadyInput,
    type LbRecord,
    type LbStage,
    type LbTrialEnd,
    type LineBisectionSummary
} from "./lineBisectionLogic"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { captureStage, compareStage, STAGE_TOLERANCE, type StageGeometryInterruption } from "./stageGuard"
import { NO_VALUE } from "./summaryFormat"
import { LB_DEFAULT_CONFIG, LB_GEOMETRY, LB_GEOMETRY_VERSION, LB_MARKER, LB_STRUCTURE, LB_TIMING, LINE_BISECTION_TASK_VERSION, lineBisectionStage, validateLineBisectionConfig, type LineBisectionSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import { LB_PREVIEW_ITEM, lineBisectionPreviewModel } from "./previewModels"
import { numberTag } from "../locale"

// --- the field ----------------------------------------------------------------

const SIZE = LB_GEOMETRY.STAGE_PX

type Phase = "START" | "TRIAL" | "MAIN_INTRO" | "PAUSED" | "THANKS" | "COMPLETE"
// "adjust": the marker placed (marking 1), until "Confirm" or the 20 s
type Step = "ready" | "blank" | "line" | "adjust" | "omission" | "iti"
// the status line's message, in place of the counter
type Message = "recorded" | "noMarking" | "onTheLine" | "showField" | null

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "MAIN_INTRO", "PAUSED"])
// screens that check the room before their button
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "MAIN_INTRO", "PAUSED"])
// keys that would scroll the page: never while the field is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])

function inputMethodOf(pointerType: string): LbInputMethod {
    if (pointerType === "touch") return "touch"
    if (pointerType === "pen") return "pen"
    return "mouse"
}

// the whole field inside the visible part of the page (the visual viewport
// where the browser has one), with a pixel of slack for the corner's snap
function fieldVisible(element: Element): boolean {
    const rect = element.getBoundingClientRect()
    const viewport = window.visualViewport
    const left = viewport ? viewport.offsetLeft : 0
    const top = viewport ? viewport.offsetTop : 0
    const width = viewport ? viewport.width : window.innerWidth
    const height = viewport ? viewport.height : window.innerHeight
    return rect.left >= left - 1 && rect.top >= top - 1 && rect.right <= left + width + 1 && rect.bottom <= top + height + 1
}

const InstructionsComp = ({ config }: { config: LineBisectionSettings }) => {
    const adjust = markingOf(config) === "adjust"
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Mark the Middle</h3>
            {adjust ? (
                <>
                    <p>Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.</p>
                    <p>Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.</p>
                </>
            ) : (
                <>
                    <p>Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.</p>
                    <p>Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.</p>
                </>
            )}
            <p className="mt-4 text-sm italic text-muted-foreground">4 practice lines, then 24 lines</p>
        </div>
    )
}

// a static picture of the field in miniature: a line and a Ready button,
// never a midpoint mark. v0.21.0: with the session's settings (config,
// where the page passes it; lineBisectionPreviewModel): with Marking 1 (the
// default) the line with the marker a little off its middle (an estimate,
// never the true middle) and the "Confirm" row under the field instead of
// Ready; with Marking 0, or without settings, the line and Ready as before;
// the same box either way (the row stays empty without "Confirm")
const PREVIEW_SCALE = 0.62
const PREVIEW_ROW_PX = 32
export const LB_PREVIEW_SIZE = { width: Math.round(SIZE * PREVIEW_SCALE), height: Math.round(SIZE * PREVIEW_SCALE) + 8 + PREVIEW_ROW_PX }
const PreviewComp = ({ config }: { config?: LineBisectionSettings }) => {
    const model = lineBisectionPreviewModel(config)
    const adjust = model.button === "confirm"
    const item = LB_PREVIEW_ITEM
    const ends = lineEndpoints(item)
    const ready = readyCentre("L")
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-2" aria-hidden="true" data-lb-preview={model.marking ?? "none"}>
            <svg width={SIZE * PREVIEW_SCALE} height={SIZE * PREVIEW_SCALE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="[forced-color-adjust:none]">
                <rect x={0} y={0} width={SIZE} height={SIZE} fill={LB_GEOMETRY.BACKGROUND} />
                <rect x={ends.left} y={LB_GEOMETRY.LINE_Y - LB_GEOMETRY.STROKE_PX / 2} width={item.length} height={LB_GEOMETRY.STROKE_PX} fill={LB_GEOMETRY.LINE_COLOR} />
                {adjust && model.markerX !== null ? (
                    <Marker x={model.markerX} />
                ) : (
                    <>
                        {/* the runner's Ready button: the theme's primary colour */}
                        <rect x={ready.x - LB_GEOMETRY.READY_WIDTH_PX / 2} y={ready.y - LB_GEOMETRY.READY_HEIGHT_PX / 2} width={LB_GEOMETRY.READY_WIDTH_PX} height={LB_GEOMETRY.READY_HEIGHT_PX} rx={8} fill="hsl(var(--primary))" />
                        <text x={ready.x} y={ready.y + 5} textAnchor="middle" fill="hsl(var(--primary-foreground))" style={{ fontSize: 15, fontWeight: 600 }}>Ready</text>
                    </>
                )}
            </svg>
            <div className="flex items-center justify-center" style={{ height: PREVIEW_ROW_PX }}>
                {adjust && <span className="inline-flex h-7 items-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground">Confirm</span>}
            </div>
        </div>
    )
}

// --- runner -----------------------------------------------------------------------

// why the run paused, and whether that voided the line on screen
interface Pause {
    reason: "hidden" | "geometry"
    voided: boolean
}

interface Presented {
    item: LbItem
    index: number
}

// the marker: a thin vertical stroke from above the answer band to just
// below the line, with a downward cap above the band (LB_MARKER)
const Marker = ({ x }: { x: number }) => (
    <g data-lb-layer="marker">
        <rect x={x - LB_MARKER.STROKE_PX / 2} y={LB_MARKER.TOP_Y} width={LB_MARKER.STROKE_PX} height={LB_MARKER.BOTTOM_Y - LB_MARKER.TOP_Y} fill={LB_MARKER.COLOR} />
        <polygon points={`${x - LB_MARKER.CAP_HALF_WIDTH_PX},${LB_MARKER.CAP_TOP_Y} ${x + LB_MARKER.CAP_HALF_WIDTH_PX},${LB_MARKER.CAP_TOP_Y} ${x},${LB_MARKER.TOP_Y}`} fill={LB_MARKER.COLOR} />
    </g>
)

// the marker's press in progress: the pointer, where its press began, and
// whether a drag of this press was already counted as an adjustment
interface Drag {
    pointerId: number
    startX: number
    counted: boolean
    // the marker's x minus the press's x: 0 for a press in the band (the
    // marker went to the press), the distance for a press on the handle
    // above the band (the marker keeps its place and moves along with it)
    offsetX: number
}

const RunnerComp = ({ config, onComplete }: { config: LineBisectionSettings; onComplete: (records: LbRecord[]) => void }) => {
    const locale = useLocale()
    // the session's marking (the runner gets the raw stored config)
    const marking = markingOf(validateLineBisectionConfig(config))
    const adjustable = marking === "adjust"
    // the area of the session's marking, the same the platform's room gate
    // asks for before the runner mounts (minStageFor, v0.21.0); checked here
    // again before every screen's button, with "Skip task" beside the notice
    const stageMinimum = lineBisectionStage(config)
    // the whole order of the run, from one seed (summary and CSV carry it)
    const [seed] = useState(drawSeed)
    const plan = useMemo(() => buildLineBisectionPlan(seed), [seed])

    const [phase, setPhase] = useState<Phase>("START")
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    const [step, setStep] = useState<Step | null>(null)
    const [message, setMessage] = useState<Message>(null)
    // counts the confirmations: a second "Marking recorded" before the first
    // went off keeps its full time
    const [recordedCount, setRecordedCount] = useState(0)
    const [pause, setPause] = useState<Pause>({ reason: "hidden", voided: false })
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")
    // the marker's x in field coordinates (marking 1), null without one
    const [markerX, setMarkerX] = useState<number | null>(null)

    const recordsRef = useRef<LbRecord[]>([])
    // the state as the handlers and timers must see it, at once
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    const onsetRef = useRef<number | null>(null)
    const readyPointerRef = useRef<LbInputMethod | null>(null)
    const readyInputRef = useRef<LbReadyInput>("mouse")
    const outsideRef = useRef(0)
    const earlyRef = useRef(0)
    const ratioRef = useRef<number | null>(null)
    const runStartRef = useRef<number | null>(null)
    const viewportRef = useRef<string | null>(null)
    const snapMaxRef = useRef(0)
    const blankTimerRef = useRef<number | null>(null)
    const frameRef = useRef<number | null>(null)
    // what Continue resumes: the next line (after a marking, a note or a
    // voided line), or the same line from its Ready button (no line was shown)
    const pausedFromRef = useRef<"next" | "restart">("next")
    // the window width and the orientation when the run (or the pause) went on
    const layoutLockRef = useRef<{ width: number; orientation: string | null } | null>(null)
    const layoutChangedRef = useRef<() => void>(() => undefined)
    const armedAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const stageRef = useRef<HTMLDivElement>(null)
    const lineRef = useRef<SVGGElement>(null)
    const readyRef = useRef<HTMLButtonElement>(null)
    // the field with its status line: scrolled into view as a whole
    const areaRef = useRef<HTMLDivElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    const revealRef = useRef(false)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const confirmRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)
    // the adjustable marker: its first press, its last position, the
    // adjustments so far and the press in progress
    const firstPressRef = useRef<(LbPressInput & { atMs: number }) | null>(null)
    const finalPressRef = useRef<LbPressInput | null>(null)
    const adjustmentsRef = useRef(0)
    const dragRef = useRef<Drag | null>(null)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const { arm: armGuard, disarm: disarmGuard, snapshot: guardSnapshot } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))

    // the view now against the one the guard recorded at Ready: checked once
    // more at the line's onset and at the press, so that a change no event
    // reported (another pixel ratio without a resize) never goes unnoticed
    const viewChange = useCallback((): StageGeometryInterruption | null => {
        const start = guardSnapshot()
        const stage = stageRef.current
        if (!start || !stage) return null
        const rect = stage.getBoundingClientRect()
        return compareStage(start, captureStage(window, {
            stage: { left: rect.left + (window.scrollX || 0), width: rect.width, height: rect.height },
            orientation: currentOrientation()
        }))
    }, [guardSnapshot])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + LB_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + LB_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        if (stageRef.current) stageRef.current.dataset.lbStep = next ?? ""
        setStep(next)
    }, [])

    // the field with its status line into view: at once and once more when
    // the page around it has settled (the practice label's slot and the
    // progress bar come a moment later); before a line, never during one
    const revealArea = useCallback(() => {
        const reveal = () => (areaRef.current ?? stageRef.current)?.scrollIntoView({ block: "nearest" })
        reveal()
        window.setTimeout(reveal, 150)
    }, [])

    // the line and the marker off; a press in progress lets go of its pointer
    const hideLine = useCallback(() => {
        lineRef.current?.setAttribute("visibility", "hidden")
        const drag = dragRef.current
        dragRef.current = null
        if (drag && stageRef.current?.hasPointerCapture?.(drag.pointerId)) {
            try {
                stageRef.current.releasePointerCapture(drag.pointerId)
            } catch {
                // the pointer is gone already
            }
        }
        setMarkerX(null)
    }, [])

    const clearTimers = useCallback(() => {
        if (blankTimerRef.current !== null) window.clearTimeout(blankTimerRef.current)
        blankTimerRef.current = null
        if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current)
        frameRef.current = null
    }, [])
    useEffect(() => clearTimers, [clearTimers])

    // the room before a screen's button: the field and its status line
    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeRef.current
            if (!box) return
            setFit(fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, stageMinimum) ? "ok" : "tooSmall")
        }
        check()
        window.addEventListener("resize", check)
        return () => window.removeEventListener("resize", check)
    }, [fitEnabled, phase, stageMinimum])

    // the screen's button takes the focus once it can be used
    const screenButtonReady = fitEnabled && fit === "ok"
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, screenButtonReady])

    const finish = useCallback((skipped: boolean) => {
        clearTimers()
        disarmGuard()
        const start = runStartRef.current
        const end: LbEndRecord = {
            kind: "end",
            skipped,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            geometryVersion: LB_GEOMETRY_VERSION,
            uiLanguage: locale,
            viewport: viewportRef.current,
            stageSnapPx: Number(snapMaxRef.current.toFixed(4)),
            durationSec: start === null ? null : Number(((performance.now() - start) / 1000).toFixed(1)),
            marking
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [clearTimers, disarmGuard, go, locale, marking, plan])

    const startTrial = useCallback((stage: LbStage, index: number) => {
        const item = stage === "practice" ? plan.practice[index] : plan.main[index]
        if (!item) return
        presentationRef.current += 1
        const presented = { item, index }
        presentedRef.current = presented
        onsetRef.current = null
        outsideRef.current = 0
        earlyRef.current = 0
        readyPointerRef.current = null
        firstPressRef.current = null
        finalPressRef.current = null
        adjustmentsRef.current = 0
        clearTimers()
        hideLine()
        setCurrent(presented)
        // "Marking recorded" stays a moment into the next Ready screen
        setMessage((previous) => (previous === "recorded" ? previous : null))
        goStep("ready")
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [clearTimers, go, goStep, hideLine, plan])

    // the next line, screen or the end, after a line or a pause
    const advance = useCallback(() => {
        const presented = presentedRef.current
        if (!presented) return
        const next = presented.index + 1
        if (presented.item.stage === "practice") {
            if (next < LB_STRUCTURE.PRACTICE_TRIALS) {
                startTrial("practice", next)
                return
            }
            // the frame's practice label goes off now
            reportPracticeEnded()
            setMessage(null)
            go("MAIN_INTRO")
            return
        }
        if (next >= LB_STRUCTURE.MAIN_TRIALS) {
            setMessage(null)
            go("THANKS")
            return
        }
        startTrial("main", next)
    }, [go, startTrial])

    // one line ends: a press in the band, the time limit, or an
    // interruption (technically invalid; the run pauses)
    const finishTrial = useCallback((end: LbTrialEnd) => {
        const presented = presentedRef.current
        if (!presented || answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current
        clearTimers()
        disarmGuard()
        hideLine()
        // the record and its rules: lineBisectionLogic.ts (pure, tested)
        const trial = buildLbTrialRecord({
            item: presented.item,
            index: presented.index,
            end,
            onsetMs: onsetRef.current,
            runStartMs: runStartRef.current ?? 0,
            readyInput: readyInputRef.current,
            outsidePresses: outsideRef.current,
            earlyPresses: earlyRef.current,
            devicePixelRatio: ratioRef.current,
            timestampIso: new Date().toISOString(),
            marking
        })
        recordsRef.current = [...recordsRef.current, trial]
        if (presented.item.stage === "main") {
            const done = recordsRef.current.filter((record) => !isLbEndRecord(record) && record.stage === "main").length
            reportTaskProgress(done, LB_STRUCTURE.MAIN_TRIALS)
        }
        if (trial.outcome === "technical") {
            // the interruption voided this line
            pausedFromRef.current = "next"
            setMessage(null)
            setPause({ reason: end.kind === "technical" && end.reason === "hidden" ? "hidden" : "geometry", voided: true })
            goStep(null)
            go("PAUSED")
            return
        }
        if (trial.outcome === "valid") {
            // practice: only that the marking was recorded, never where the middle is
            setMessage(presented.item.stage === "practice" ? "recorded" : null)
            if (presented.item.stage === "practice") setRecordedCount((count) => count + 1)
            goStep("iti")
            return
        }
        setMessage("noMarking")
        goStep("omission")
    }, [clearTimers, disarmGuard, go, goStep, hideLine, marking])

    // a change during the blank (no line shown yet): the same trial again
    // after the pause, nothing recorded
    const restartAfterPause = useCallback((reason: "hidden" | "geometry") => {
        clearTimers()
        disarmGuard()
        hideLine()
        pausedFromRef.current = "restart"
        setMessage(null)
        setPause({ reason, voided: false })
        goStep(null)
        go("PAUSED")
    }, [clearTimers, disarmGuard, go, goStep, hideLine])

    // the stage guard's report (from the Ready release to the end of the line)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        if (phaseRef.current !== "TRIAL" || answeredRef.current === presentationRef.current) return
        if (stepRef.current === "blank") {
            restartAfterPause(reason === "hidden" ? "hidden" : "geometry")
            return
        }
        if (stepRef.current === "line" || stepRef.current === "adjust") finishTrial({ kind: "technical", reason })
    }, [finishTrial, restartAfterPause])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // between lines (the Ready screen, a note, the interval): a pause that
    // voids nothing; the Ready screen comes back, or the next line
    const pauseBetweenLines = useCallback((reason: "hidden" | "geometry") => {
        clearTimers()
        hideLine()
        pausedFromRef.current = stepRef.current === "ready" ? "restart" : "next"
        setMessage(null)
        setPause({ reason, voided: false })
        goStep(null)
        go("PAUSED")
    }, [clearTimers, go, goStep, hideLine])

    // a hidden page: the line on screen is void, the blank starts again,
    // otherwise the run only pauses
    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden || phaseRef.current !== "TRIAL") return
            const now = stepRef.current
            const open = answeredRef.current !== presentationRef.current
            if ((now === "line" || now === "adjust") && open) {
                finishTrial({ kind: "technical", reason: "hidden" })
                return
            }
            if (now === "blank" && open) {
                restartAfterPause("hidden")
                return
            }
            pauseBetweenLines("hidden")
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [finishTrial, pauseBetweenLines, restartAfterPause])

    // another window width or a turned device between lines pauses the run
    // (the stage guard covers the blank and the line)
    const pauseForLayout = useCallback(() => {
        if (phaseRef.current !== "TRIAL") return
        const now = stepRef.current
        if ((now === "blank" || now === "line" || now === "adjust") && answeredRef.current !== presentationRef.current) return
        pauseBetweenLines("geometry")
    }, [pauseBetweenLines])
    useEffect(() => {
        layoutChangedRef.current = pauseForLayout
    }, [pauseForLayout])
    const watchLayout = phase === "TRIAL"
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

    // every new trial: the field without last line's shift, in view, and the
    // Ready button focused for Enter or Space
    useLayoutEffect(() => {
        if (presentation === 0) return
        const stage = stageRef.current
        if (!stage) return
        stage.style.transform = ""
        if (revealRef.current || presentedRef.current?.index === 0 || !fieldVisible(stage)) {
            revealRef.current = false
            revealArea()
        }
        readyRef.current?.focus({ preventScroll: true })
    }, [presentation, revealArea])

    // the time limit of the line, from its onset
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "line") return
        let timer = 0
        const arm = () => {
            const onset = onsetRef.current ?? performance.now()
            const elapsed = performance.now() - onset
            if (elapsed >= LB_TIMING.LINE_LIMIT_MS) {
                finishTrial(document.hidden ? { kind: "technical", reason: "hidden" } : { kind: "timeout" })
                return
            }
            timer = window.setTimeout(arm, LB_TIMING.LINE_LIMIT_MS - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [finishTrial, phase, step])

    // the adjustable marker: at most 20 s from the first press to
    // "Confirm"; then the marker counts where it stands (flagged)
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "adjust") return
        let timer = 0
        const arm = () => {
            const first = firstPressRef.current
            const final = finalPressRef.current
            if (!first || !final) return
            const elapsed = performance.now() - first.atMs
            if (elapsed >= LB_TIMING.ADJUST_LIMIT_MS) {
                finishTrial(document.hidden
                    ? { kind: "technical", reason: "hidden" }
                    : { kind: "confirm", atMs: first.atMs + LB_TIMING.ADJUST_LIMIT_MS, first, final, adjustments: adjustmentsRef.current, limit: true })
                return
            }
            timer = window.setTimeout(arm, LB_TIMING.ADJUST_LIMIT_MS - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [finishTrial, phase, step])

    // the timers after a line
    useEffect(() => {
        if (phase === "TRIAL" && step === "omission") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current !== "TRIAL") return
                setMessage(null)
                goStep("iti")
            }, LB_TIMING.OMISSION_NOTE_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "TRIAL" && step === "iti") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "TRIAL") advance()
            }, LB_TIMING.ITI_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = window.setTimeout(() => finish(false), LB_TIMING.THANKS_MS)
            return () => window.clearTimeout(timer)
        }
    }, [advance, finish, goStep, phase, step])

    // "Marking recorded" goes off after a moment
    useEffect(() => {
        if (message !== "recorded") return
        const timer = window.setTimeout(() => setMessage((now) => (now === "recorded" ? null : now)), LB_TIMING.PRACTICE_CONFIRM_MS)
        return () => window.clearTimeout(timer)
    }, [message, recordedCount])

    // --- Ready and the marking ---------------------------------------------------

    const onReadyPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
        readyPointerRef.current = inputMethodOf(event.pointerType)
    }

    // the release of Ready (a click: a pointer let go over the button, or
    // Enter / Space) starts the blank; the field's corner is put on a whole
    // device pixel first and the guard records the view
    const onReady = (event: React.MouseEvent<HTMLButtonElement>) => {
        if (phaseRef.current !== "TRIAL" || stepRef.current !== "ready") return
        const stage = stageRef.current
        if (!stage || !presentedRef.current) return
        if (!fieldVisible(stage)) {
            revealArea()
            setMessage("showField")
            return
        }
        readyInputRef.current = event.detail === 0 ? "keyboard" : (readyPointerRef.current ?? "mouse")
        const ratio = window.devicePixelRatio || 1
        stage.style.transform = ""
        const rect = stage.getBoundingClientRect()
        const shiftX = pixelSnapShift(rect.left, ratio)
        const shiftY = pixelSnapShift(rect.top, ratio)
        if (shiftX > 0 || shiftY > 0) stage.style.transform = `translate(${-shiftX}px, ${-shiftY}px)`
        stage.dataset.lbShift = `${shiftX.toFixed(4)},${shiftY.toFixed(4)}`
        snapMaxRef.current = Math.max(snapMaxRef.current, shiftX, shiftY)
        ratioRef.current = ratio
        setMessage((now) => (now === "recorded" ? now : null))
        stage.focus({ preventScroll: true })
        // from here to the end of the line the view must not change
        armGuard({ element: stage, orientation: true })
        goStep("blank")
        const id = presentationRef.current
        blankTimerRef.current = window.setTimeout(() => {
            blankTimerRef.current = null
            frameRef.current = window.requestAnimationFrame(() => {
                frameRef.current = null
                if (phaseRef.current !== "TRIAL" || stepRef.current !== "blank" || presentationRef.current !== id) return
                // the view changed during the blank: the same line again after the pause
                const change = viewChange()
                if (change) {
                    restartAfterPause("geometry")
                    return
                }
                lineRef.current?.setAttribute("visibility", "visible")
                onsetRef.current = performance.now()
                goStep("line")
                if (document.hidden) finishTrial({ kind: "technical", reason: "hidden" })
            })
        }, LB_TIMING.BLANK_MS)
    }

    // the marker follows this press until it ends (the field keeps the
    // pointer); without the capture there is no drag, so a press that ends
    // outside the field cannot leave one behind
    const capture = (event: React.PointerEvent<HTMLDivElement>, startX: number, counted: boolean, offsetX = 0) => {
        try {
            event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
            // a pointer that is already gone: the marker simply stays
            return
        }
        dragRef.current = { pointerId: event.pointerId, startX, counted, offsetX }
    }

    // the marker's x for a press: inside the line from end to end
    const markerXOf = (x: number, item: LbItem) => {
        const ends = lineEndpoints(item)
        return Math.min(ends.right, Math.max(ends.left, x))
    }

    // the first new press in the band after the onset is the estimate (or,
    // with the adjustable marker, places the marker); a press elsewhere on
    // the field does nothing (counted), and a press during the blank is
    // ignored (counted). With the marker placed, a further press in the band
    // moves it there (an adjustment) and can drag it on; a press on its
    // handle above the band (the cap and the upper stroke) drags it from
    // where it stands
    const onStagePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (phaseRef.current !== "TRIAL") return
        const now = stepRef.current
        if (now === "blank") {
            event.preventDefault()
            earlyRef.current += 1
            return
        }
        if (now === "adjust" && answeredRef.current !== presentationRef.current) {
            event.preventDefault()
            if (event.pointerType === "mouse" && event.button !== 0) return
            // one press at a time moves the marker
            if (dragRef.current) return
            const presented = presentedRef.current
            const stage = stageRef.current
            if (!presented || !stage) return
            const rect = stage.getBoundingClientRect()
            const press: LbPressInput = { clientX: event.clientX, clientY: event.clientY, stageLeft: rect.left, stageTop: rect.top, devicePixelRatio: window.devicePixelRatio || 1, method: inputMethodOf(event.pointerType) }
            const change = viewChange()
            if (change) {
                finishTrial({ kind: "technical", reason: change })
                return
            }
            const located = locatePress(press)
            // the cap or the stroke above the band: the marker is grabbed
            // where it stands (no press outside the band, and no adjustment
            // until the drag has moved it LB_MARKER.DRAG_COUNT_PX)
            if (markerX !== null && onMarkerHandle(located.x, located.y, markerX)) {
                setMessage((previous) => (previous === "onTheLine" ? null : previous))
                capture(event, located.x, false, markerX - located.x)
                return
            }
            if (!inAnswerBand(located.x, located.y, presented.item)) {
                outsideRef.current += 1
                if (presented.item.stage === "practice") setMessage("onTheLine")
                return
            }
            adjustmentsRef.current += 1
            finalPressRef.current = press
            setMarkerX(markerXOf(located.x, presented.item))
            setMessage((previous) => (previous === "onTheLine" ? null : previous))
            capture(event, located.x, true)
            return
        }
        if (now !== "line" || answeredRef.current === presentationRef.current) return
        event.preventDefault()
        // another mouse button never marks; a new finger or pen press counts
        // like any other, also while a thumb rests elsewhere on the screen
        // (that finger, held from before, never answers: it brings no new
        // press)
        if (event.pointerType === "mouse" && event.button !== 0) return
        const onset = onsetRef.current
        const at = event.nativeEvent.timeStamp
        if (onset === null || at < onset) {
            earlyRef.current += 1
            return
        }
        const presented = presentedRef.current
        const stage = stageRef.current
        if (!presented || !stage) return
        const rect = stage.getBoundingClientRect()
        const press = {
            clientX: event.clientX,
            clientY: event.clientY,
            stageLeft: rect.left,
            stageTop: rect.top,
            devicePixelRatio: window.devicePixelRatio || 1,
            method: inputMethodOf(event.pointerType)
        }
        // the view changed while the line was shown: technically invalid
        const change = viewChange()
        if (change) {
            finishTrial({ kind: "technical", reason: change })
            return
        }
        const located = locatePress(press)
        if (!inAnswerBand(located.x, located.y, presented.item)) {
            outsideRef.current += 1
            if (presented.item.stage === "practice") setMessage("onTheLine")
            return
        }
        if (!adjustable) {
            finishTrial({ kind: "press", atMs: at, ...press })
            return
        }
        // the marker: the line stays, the 10 s stop, "Confirm" appears
        firstPressRef.current = { ...press, atMs: at }
        finalPressRef.current = press
        adjustmentsRef.current = 0
        setMarkerX(markerXOf(located.x, presented.item))
        setMessage((previous) => (previous === "onTheLine" ? null : previous))
        capture(event, located.x, false)
        goStep("adjust")
    }

    // a drag moves the marker along the line (anywhere on the field while
    // the press lasts; x clamped to the line's ends); the first 2 px of a
    // drag make it an adjustment. A mouse or pen move without a pressed
    // button ends a drag whose release never reached the field
    const onStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current
        if (!drag || event.pointerId !== drag.pointerId) return
        if (event.pointerType !== "touch" && event.buttons === 0) {
            onStagePointerEnd(event)
            return
        }
        if (phaseRef.current !== "TRIAL" || stepRef.current !== "adjust") return
        const presented = presentedRef.current
        const stage = stageRef.current
        if (!presented || !stage) return
        const rect = stage.getBoundingClientRect()
        const pointer: LbPressInput = { clientX: event.clientX, clientY: event.clientY, stageLeft: rect.left, stageTop: rect.top, devicePixelRatio: window.devicePixelRatio || 1, method: inputMethodOf(event.pointerType) }
        if (!drag.counted && Math.abs(locatePress(pointer).x - drag.startX) >= LB_MARKER.DRAG_COUNT_PX) {
            drag.counted = true
            adjustmentsRef.current += 1
        }
        // a drag from the handle keeps the marker's distance to the pointer
        const press: LbPressInput = drag.offsetX === 0 ? pointer : { ...pointer, clientX: pointer.clientX + drag.offsetX }
        const located = locatePress(press)
        finalPressRef.current = press
        setMarkerX(markerXOf(located.x, presented.item))
    }

    // the press ends (released, cancelled or the pointer lost): the marker
    // stays, "Confirm" takes the focus (Enter or Space confirm as well)
    const onStagePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current
        if (!drag || event.pointerId !== drag.pointerId) return
        dragRef.current = null
        try {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
        } catch {
            // released already
        }
        if (phaseRef.current === "TRIAL" && stepRef.current === "adjust") confirmRef.current?.focus({ preventScroll: true })
    }

    // "Confirm" (a click, a tap, Enter or Space): the marker's x is the estimate
    const onConfirm = (event: React.MouseEvent<HTMLButtonElement>) => {
        if (phaseRef.current !== "TRIAL" || stepRef.current !== "adjust" || answeredRef.current === presentationRef.current) return
        const first = firstPressRef.current
        const final = finalPressRef.current
        if (!first || !final) return
        const change = viewChange()
        if (change) {
            finishTrial({ kind: "technical", reason: change })
            return
        }
        const at = Math.max(first.atMs, event.nativeEvent.timeStamp)
        finishTrial({ kind: "confirm", atMs: Math.min(at, first.atMs + LB_TIMING.ADJUST_LIMIT_MS), first, final, adjustments: adjustmentsRef.current, limit: false })
    }

    // while the field is on screen no key scrolls the page (Space and Enter
    // still release the focused Ready button and confirm the marker)
    const onStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (phaseRef.current !== "TRIAL" || !SCROLL_KEYS.has(event.key)) return
        const onButton = event.target instanceof HTMLButtonElement
        if (onButton && (event.key === " " || event.key === "Spacebar")) return
        event.preventDefault()
    }

    // --- the buttons of the screens ---------------------------------------------

    const lockLayout = () => {
        layoutLockRef.current = { width: window.innerWidth, orientation: currentOrientation() }
    }
    const onStart = () => {
        if (!isArmed() || fit !== "ok") return
        lockLayout()
        runStartRef.current = performance.now()
        startTrial("practice", 0)
    }
    const onBeginMain = () => {
        if (!isArmed() || fit !== "ok") return
        lockLayout()
        viewportRef.current = `${Math.round(window.innerWidth)}x${Math.round(window.innerHeight)}`
        reportTaskProgress(0, LB_STRUCTURE.MAIN_TRIALS)
        startTrial("main", 0)
    }
    const onSkip = () => {
        if (!isArmed()) return
        finish(true)
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || fit !== "ok") return
        lockLayout()
        // the field comes back after the pause screen: into view again
        revealRef.current = true
        const presented = presentedRef.current
        if (pausedFromRef.current === "restart" && presented) {
            startTrial(presented.item.stage, presented.index)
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
    const practiceStage = phase === "TRIAL" && item?.stage === "practice"
    const ends = item ? lineEndpoints(item) : null
    const ready = item ? readyCentre(item.side) : null
    // the first practice line explains the marker in the row below the field
    const explainMarker = adjustable && item?.stage === "practice" && current?.index === 0 && (step === "ready" || step === "blank" || step === "line")

    const skipButton = (
        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-lb-skip="">Skip task</Button>
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px field; a narrower one gets the
        // room notice (LB_STAGE). The texts keep a padding of their own
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center gap-4 sm:mx-0 sm:w-full"
            data-lb-phase={phase}
            data-lb-stage={item?.stage}
            data-lb-index={current ? current.index + 1 : undefined}
            data-lb-fit={fitEnabled ? fit : undefined}
            data-lb-seed={plan.seed}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center">
                    <p className="text-lg font-semibold">For this task you need a mouse, a touchpad, a pen or a touchscreen.</p>
                    {adjustable
                        ? <p className="text-sm leading-relaxed text-foreground/85">Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.</p>
                        : <p className="text-sm leading-relaxed text-foreground/85">Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.</p>}
                    {/* only Start needs the room; skipping is always possible */}
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onStart} data-lb-start="">Start practice</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "TRIAL" && item && ends && ready && (
                <div ref={areaRef} className="flex flex-col items-center gap-1.5" data-lb-area="">
                    {/* the counter, or a message in its place */}
                    <div className="flex min-h-5 w-[320px] items-center text-sm font-medium text-muted-foreground" data-lb-status="">
                        <span className={cn(message !== null && "hidden")} data-lb-counter="">
                            {item.stage === "practice"
                                // one inline run: a flex item would drop the spaces at its edges
                                ? <span><span>Practice </span>{(current?.index ?? 0) + 1}<span> of 4</span></span>
                                : <span><span>Line </span>{(current?.index ?? 0) + 1}<span> of 24</span></span>}
                        </span>
                        <span role="status" aria-live="polite" className={cn(message === "onTheLine" || message === "showField" ? "text-amber-800 dark:text-amber-300" : "text-foreground")} data-lb-message={message ?? ""}>
                            {message === "recorded" && <span>Marking recorded</span>}
                            {message === "noMarking" && <span>No marking recorded</span>}
                            {message === "onTheLine" && <span>Click or tap directly on the line</span>}
                            {message === "showField" && <span>Scroll or zoom out until the whole grey field is visible, then press Ready again.</span>}
                        </span>
                    </div>
                    {/* the field: fixed CSS pixels, its colours never follow the theme */}
                    <div
                        ref={stageRef}
                        role="group"
                        aria-label="Task field"
                        tabIndex={-1}
                        className="relative h-[320px] w-[320px] shrink-0 cursor-crosshair touch-none select-none outline-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] [forced-color-adjust:none]"
                        style={{ background: LB_GEOMETRY.BACKGROUND }}
                        onPointerDown={onStagePointerDown}
                        onPointerMove={onStagePointerMove}
                        onPointerUp={onStagePointerEnd}
                        onPointerCancel={onStagePointerEnd}
                        onLostPointerCapture={onStagePointerEnd}
                        onContextMenu={(event) => event.preventDefault()}
                        onKeyDown={onStageKeyDown}
                        data-lb-field=""
                        data-lb-step={step ?? ""}
                        data-lb-length={item.length}
                        data-lb-midpoint={item.midpoint}
                        data-lb-left={ends.left}
                        data-lb-right={ends.right}
                        data-lb-side={item.side}
                        data-lb-marking={marking}
                        data-lb-marker={markerX === null ? "" : markerX.toFixed(2)}
                    >
                        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="pointer-events-none block" aria-hidden="true" focusable="false">
                            <g ref={lineRef} visibility="hidden" data-lb-layer="line">
                                <rect x={ends.left} y={LB_GEOMETRY.LINE_Y - LB_GEOMETRY.STROKE_PX / 2} width={item.length} height={LB_GEOMETRY.STROKE_PX} fill={LB_GEOMETRY.LINE_COLOR} />
                            </g>
                            {markerX !== null && <Marker x={markerX} />}
                        </svg>
                        {step === "ready" && (
                            <button
                                ref={readyRef}
                                type="button"
                                className="absolute flex items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground shadow-sm outline-none focus-visible:ring-4 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
                                style={{
                                    left: ready.x - LB_GEOMETRY.READY_WIDTH_PX / 2,
                                    top: ready.y - LB_GEOMETRY.READY_HEIGHT_PX / 2,
                                    width: LB_GEOMETRY.READY_WIDTH_PX,
                                    height: LB_GEOMETRY.READY_HEIGHT_PX
                                }}
                                onPointerDown={onReadyPointerDown}
                                onKeyDown={ignoreRepeat}
                                onClick={onReady}
                                data-lb-ready={item.side}
                            >
                                Ready
                            </button>
                        )}
                    </div>
                    {/* the adjustable marker: "Confirm" in a fixed row 6 px below the field (the area's
                        gap; the row is always there, so the field never moves); the first practice
                        line explains it */}
                    {adjustable && (
                        <div className="flex h-11 w-[320px] shrink-0 select-none items-center justify-center" data-lb-confirm-row="">
                            {step === "adjust"
                                ? (
                                    <Button ref={confirmRef} type="button" size="lg" className="h-11 min-h-[44px] min-w-[160px] touch-manipulation" onKeyDown={ignoreRepeat} onClick={onConfirm} data-lb-confirm="">
                                        Confirm
                                    </Button>
                                )
                                : explainMarker && <p className="text-center text-sm leading-snug text-muted-foreground" data-lb-explain="">Tap the line, move the marker if needed, then confirm.</p>}
                        </div>
                    )}
                </div>
            )}

            {phase === "MAIN_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center">
                    <p className="text-lg font-semibold">Now 24 lines follow. There is no feedback on accuracy.</p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onBeginMain} data-lb-begin="">Start</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-lb-paused={pause.reason} data-lb-voided={pause.voided ? "yes" : "no"}>
                    {/* "not counted" only when the pause voided the line on screen */}
                    <p role="status" className="text-lg font-semibold">
                        {pause.reason === "geometry"
                            ? (pause.voided
                                ? "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready."
                                : "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.")
                            : (pause.voided
                                ? "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready."
                                : "The task paused because the page was in the background. Continue when you are ready.")}
                    </p>
                    {fit === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onResume} data-lb-resume="">Continue</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl px-2 text-center text-lg font-semibold">Done. Thank you.</p>
            )}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-lb-probe="" />}
        </div>
    )
}

// --- summary ------------------------------------------------------------------------

// one decimal in the language of the page; signed: a plus or minus sign
// (none at 0.0)
function percentText(value: number | null, locale: string, signed: boolean): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    const digits = new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Math.abs(value))
    if (!signed) return digits
    const shown = Number(value.toFixed(1))
    return shown > 0 ? `+${digits}` : shown < 0 ? `−${digits}` : digits
}

const SummaryComp = ({ summary }: { summary: LineBisectionSummary }) => {
    const locale = useLocale()
    const valid = summary.complete === true && typeof summary.signedDev === "number" && Number.isFinite(summary.signedDev)
    const direction = valid ? directionOf(summary.signedDev as number) : "zero"
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Line bisection: midpoint and lateral bias</p>
            {summary.skipped ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-lb-personal="skipped">You skipped the task. Your participation is counted.</p>
            ) : valid ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-lb-personal={direction}>
                    <span>Your mean deviation from the true middle:</span>{" "}<strong className="tabular-nums">{percentText(summary.signedDev, locale, true)}</strong>{"\u00a0"}<span>% of the line length</span>{" "}
                    {direction === "left" && <span>(a leftward deviation in this round).</span>}
                    {direction === "right" && <span>(a rightward deviation in this round).</span>}
                    {direction === "zero" && <span>(no lateral deviation in this round).</span>}{" "}
                    <span>This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.</span>
                </p>
            ) : (
                <p className="text-sm leading-relaxed text-foreground/85" data-lb-personal="missing">No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.</p>
            )}
            {!summary.skipped && (
                <>
                    {valid && (
                        <SummaryGrid>
                            <SummaryTile label="Signed deviation" value={percentText(summary.signedDev, locale, true)} unit="%" emphasis sub="of the line length; minus = left" />
                            <SummaryTile label="Absolute inaccuracy" value={percentText(summary.absDev, locale, false)} unit="%" sub="of the line length, without direction" />
                            <SummaryTile label="120 px lines" value={percentText(summary.signed120, locale, true)} unit="%" sub="signed deviation" />
                            <SummaryTile label="180 px lines" value={percentText(summary.signed180, locale, true)} unit="%" sub="signed deviation" />
                            <SummaryTile label="240 px lines" value={percentText(summary.signed240, locale, true)} unit="%" sub="signed deviation" />
                        </SummaryGrid>
                    )}
                    <p className="text-xs leading-relaxed text-muted-foreground" data-lb-counts="">
                        <span>Valid markings:</span> {summary.validCount} <span>of 24; no marking within 10&nbsp;s:</span> {summary.omissionCount}<span>; technically interrupted:</span> {summary.technicalCount}<span>.</span>{" "}
                        <span>The percentages refer to the length of each line on your screen; screen pixels are not centimetres.</span>
                    </p>
                </>
            )}
        </div>
    )
}

export const lineBisectionTask: TaskNode<LineBisectionSettings, LbRecord, LineBisectionSummary> = {
    taskName: "line_bisection",
    taskVersion: LINE_BISECTION_TASK_VERSION,
    displayName: "Mark the Middle",
    defaultConfig: { ...LB_DEFAULT_CONFIG },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    previewSize: LB_PREVIEW_SIZE,
    computeSummary: (records) => computeLineBisectionSummary(records),
    validateConfig: validateLineBisectionConfig
}
