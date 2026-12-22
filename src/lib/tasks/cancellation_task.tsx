"use client"
// Cancellation task: visualizing search paths, shown to students as "Cross
// Out the Circles" (v0.18.1). On fixed fields of 48 px cells (#EEEEEE,
// never scaled) every circle open at the top is to be found and marked:
// one practice field of 3 x 4 (up to 30 s, then a resolution with every
// target and the own marks), then two fields of 6 x 10 (288 x 480 CSS px,
// up to 60 s each, no feedback), with a recommended, self-ended pause of 5 s
// between them. Every new primary press on a cell's 44 x 44 hit area marks
// that cell for good with a thin diagonal stroke, whatever circle it holds;
// a second press is a revisit, never a toggle; dragging never marks a
// second cell; neither the number of targets nor a found counter is shown,
// and finding the last target does not end the field. "Done" ends a field
// at once without a question. A hidden page or a change of the window
// width, the zoom, the pinch zoom, the orientation or the field ends the
// field as technically interrupted, without a replacement; another window
// in front is only counted. The first screen offers to skip the task (the
// search needs a pointing device).
//
// Before each field the whole area (status line, field, "Done") is
// brought into view below the sticky header and checked, every corner
// included (stageReveal, Lane C4); the circles appear on the next frame (the
// onset), the guard and the time limit run from there. The onset of the
// first main field marks the device for the session run (repeatMarker.ts).
// Fields, scoring and strings: cancellationTaskLogic.ts; numbers:
// taskMetadata.ts (CT_*).
//
// The settings (v0.20.9): the wide field (10 x 6, 480 x 288 CSS px, the same
// cells) needs its own area (CT_STAGE_WIDE). Since v0.21.0 the platform
// handles its landscape and room before the start (landscapeRequiredFor,
// minStageFor and keepMountedWhenRotated in taskMetadata.ts): a touch
// device in portrait gets the platform's rotate cover, the runner stays
// mounted under it, and a field on screen when the device turns ends as
// technically interrupted through the stage guard. The runner keeps what the
// platform cannot do: the area below the sticky header, the layout choice
// and the sentence with "Skip task" before every field. The closed set makes the
// closed circles the targets among circles open on the left or on the
// right; the instructions, the start screen, the practice resolution, the
// example on the instructions page and the result name its target.
import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { useLocale } from "next-intl"
import { usePathname } from "next/navigation"
import { ChevronsRight, Pause, Play, StepBack, StepForward } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useExperimentStore } from "@/lib/store"
import { fitStageLayout } from "@/lib/taskRoom"
import { cn } from "@/lib/utils"
import {
    buildCancellationPlan,
    cellCentre,
    circlePath,
    clampToField,
    columnOf,
    computeCancellationSummary,
    CT_DEFAULT_VARIANT,
    CT_MAP_SHARE_SIZE,
    CT_MAP_STEPS,
    ctBadgeLabel,
    ctMapCountSize,
    ctMapStep,
    ctMapTextColor,
    ctPathMarks,
    ctStepBadges,
    CT_DISTRACTORS,
    fieldSize,
    fieldViewOf,
    gapOf,
    gridOf,
    hitAreas,
    mainGridOf,
    isCtEndRecord,
    locatePress,
    markLine,
    readCancellationPanelData,
    rowOf,
    scoreField,
    stimulusSetOfCells,
    variantOf,
    type CancellationSummary,
    type CtCellType,
    type CtEnd,
    type CtEndRecord,
    type CtFieldFormat,
    type CtFieldRecord,
    type CtFieldStep,
    type CtPanelPath,
    type CtGrid,
    type CtInputMethod,
    type CtPress,
    type CtRecord,
    type CtStage,
    type CtStageLayout,
    type CtStepBadge,
    type CtStepKind,
    type CtStimulusSet,
    type CtTechnical,
    type CtVariant
} from "./cancellationTaskLogic"
import { PracticeBadge } from "./practice"
import type { ProjectorPanelProps, TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import type { StageGeometryInterruption } from "./stageGuard"
import { NO_VALUE } from "./summaryFormat"
import { CANCELLATION_TASK_VERSION, cancellationStage, CT_DEFAULT_CONFIG, CT_GEOMETRY, CT_GEOMETRY_VERSION, CT_GEOMETRY_VERSION_WIDE, CT_STAGE, CT_STRUCTURE, CT_TIMING, validateCancellationConfig, type CancellationTaskSettings } from "./taskMetadata"
import { stickyHeaderBottom, waitForAreaVisible } from "./stageReveal"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useStageGuard } from "./useStageGuard"
import { cancellationPreviewModel } from "./previewModels"
import { numberTag } from "../locale"

const TASK_NAME = "cancellation_task"

// the colours of the resolution and the result views: blue and orange-brown
// (colour-blind safe), never red, and every kind with a shape of its own
const FOUND_COLOR = "#1F3A93"
const OMITTED_COLOR = "#A15C00"
const FALSE_COLOR = "#6A3D9A"

type Phase = "START" | "FIELD" | "RESOLUTION" | "MAIN_INTRO" | "INTERRUPTED" | "PAUSE" | "THANKS" | "COMPLETE"
type Step = "reveal" | "search"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "RESOLUTION", "MAIN_INTRO", "INTERRUPTED", "PAUSE"])
// screens before a field: they check the room before their button
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "MAIN_INTRO", "INTERRUPTED", "PAUSE"])
// keys that would scroll the page: never while a field is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])

function inputMethodOf(pointerType: string): CtInputMethod {
    if (pointerType === "touch") return "touch"
    if (pointerType === "pen") return "pen"
    return "mouse"
}

// the room the area keeps below the sticky header and above the bottom of
// the window when it is brought into view (half of CT_STAGE.chrome)
const AREA_SPARE_PX = CT_STAGE.chrome.height / 2

// --- the circles --------------------------------------------------------------------

// a cell's circle, its gap by the cell's type and the field's set (gapOf)
const Circle = ({ type, set, cx, cy }: { type: CtCellType; set: CtStimulusSet; cx: number; cy: number }) => {
    const path = circlePath(gapOf(type, set), cx, cy)
    return path === null
        ? <circle cx={cx} cy={cy} r={CT_GEOMETRY.RADIUS_PX} fill="none" stroke={CT_GEOMETRY.INK} strokeWidth={CT_GEOMETRY.STROKE_PX} />
        : <path d={path} fill="none" stroke={CT_GEOMETRY.INK} strokeWidth={CT_GEOMETRY.STROKE_PX} strokeLinecap="butt" />
}

const Mark = ({ cx, cy }: { cx: number; cy: number }) => {
    const line = markLine(cx, cy)
    return <line {...line} stroke={CT_GEOMETRY.MARK_COLOR} strokeWidth={CT_GEOMETRY.MARK_STROKE_PX} strokeLinecap="round" />
}

// every circle of a field, with the marks of the marked cells (the set
// follows from the layout: circles open on the left or right mean the closed set)
const FieldShapes = ({ cells, marked, grid }: { cells: readonly CtCellType[]; marked: readonly boolean[]; grid: CtGrid }) => {
    const set = stimulusSetOfCells(cells)
    return (
        <>
            {cells.map((type, index) => {
                const centre = cellCentre(index, grid)
                return (
                    <g key={index} data-ct-cell={index} data-ct-type={type} data-ct-marked={marked[index] ? "true" : undefined}>
                        <Circle type={type} set={set} cx={centre.x} cy={centre.y} />
                        {marked[index] && <Mark cx={centre.x} cy={centre.y} />}
                    </g>
                )
            })}
        </>
    )
}

// the outline around a found target, a target left out and a circle marked without a target
const FoundRing = ({ cx, cy }: { cx: number; cy: number }) => <circle cx={cx} cy={cy} r={16} fill="none" stroke={FOUND_COLOR} strokeWidth={2} />
const OmittedRing = ({ cx, cy }: { cx: number; cy: number }) => <circle cx={cx} cy={cy} r={16} fill="none" stroke={OMITTED_COLOR} strokeWidth={2} strokeDasharray="4 3" />
const FalseSquare = ({ cx, cy }: { cx: number; cy: number }) => <rect x={cx - 15} y={cy - 15} width={30} height={30} fill="none" stroke={FALSE_COLOR} strokeWidth={2} strokeDasharray="1.5 2.5" strokeLinecap="round" />

const LegendIcon = ({ kind, set }: { kind: "found" | "omitted" | "false"; set: CtStimulusSet }) => (
    <svg width={28} height={28} viewBox="0 0 48 48" aria-hidden="true" focusable="false" className="shrink-0 [forced-color-adjust:none]">
        <rect x={0} y={0} width={48} height={48} rx={6} fill={CT_GEOMETRY.BACKGROUND} />
        <Circle type={kind === "found" || kind === "omitted" ? "t" : CT_DISTRACTORS[set][1]} set={set} cx={24} cy={24} />
        {kind !== "omitted" && <Mark cx={24} cy={24} />}
        {kind === "found" && <FoundRing cx={24} cy={24} />}
        {kind === "omitted" && <OmittedRing cx={24} cy={24} />}
        {kind === "false" && <FalseSquare cx={24} cy={24} />}
    </svg>
)

const InstructionsComp = ({ config }: { config: CancellationTaskSettings }) => {
    const variant = variantOf(validateCancellationConfig(config))
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Cross Out the Circles</h3>
            {/* the specification's instruction (the closed set names its own target) */}
            {variant.stimulusSet === "closed"
                ? <p>Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.</p>
                : <p>Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.</p>}
            <p>Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.</p>
            {variant.fieldFormat === "wide" && <p>The search fields are wide. If you use a phone, turn it to landscape.</p>}
            <p className="mt-4 text-sm italic text-muted-foreground">1 practice field (up to 30&nbsp;s), then 2 search fields (up to 60&nbsp;s each)</p>
        </div>
    )
}

// the session's settings for the example on the instructions page when the
// page passes none: the store's active session for this task, the defaults
// on /try (the playground always runs them)
function usePreviewVariant(): CtVariant {
    const pathname = usePathname() ?? ""
    const activeConfig = useExperimentStore((state) => state.activeConfig)
    if (/(^|\/)try(\/|$)/.test(pathname) || activeConfig?.taskName !== TASK_NAME) return CT_DEFAULT_VARIANT
    return variantOf(validateCancellationConfig(activeConfig.config))
}

// v0.21.0: the preview's box, the same for both field formats: the row of
// circles over the search field in miniature
const PREVIEW_FIELD_SCALE = 0.3
const PREVIEW_FIELD_SLOT = Math.round(Math.max(CT_GEOMETRY.COLS, CT_GEOMETRY.ROWS) * CT_GEOMETRY.CELL_PX * PREVIEW_FIELD_SCALE)
export const CT_PREVIEW_SIZE = { width: 320, height: 104 + PREVIEW_FIELD_SLOT + 24 }

// the three circles of the set at their true size; never a count of targets.
// v0.21.0: with the session's settings (config, where the page passes it):
// the closed set with Stimulus Set 1, and under the circles the search field
// in miniature as an empty grid of its cells (6 x 10 upright, 10 x 6 with
// Field Format 1), so the shape shows and still no count of targets
const PreviewComp = ({ config }: { config?: CancellationTaskSettings }) => {
    const stored = usePreviewVariant()
    const { variant, types, cols, rows } = cancellationPreviewModel(config, stored)
    const set = variant.stimulusSet
    const cell = CT_GEOMETRY.CELL_PX
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3" style={{ minHeight: CT_PREVIEW_SIZE.height }} data-ct-preview={set} data-ct-preview-format={variant.fieldFormat}>
            <div className="flex flex-wrap items-start justify-center gap-4">
                {types.map((type) => (
                    <div key={type} className="flex w-24 flex-col items-center gap-1.5 text-center text-xs text-foreground/85">
                        <svg width={48} height={48} viewBox="0 0 48 48" aria-hidden="true" focusable="false" className="[forced-color-adjust:none]">
                            <rect x={0} y={0} width={48} height={48} fill={CT_GEOMETRY.BACKGROUND} />
                            <Circle type={type} set={set} cx={24} cy={24} />
                        </svg>
                        {type === "t"
                            ? <span className="font-semibold">{set === "closed" ? "Target: closed" : "Target: open at the top"}</span>
                            : <span>Not a target</span>}
                    </div>
                ))}
            </div>
            <div className="flex flex-col items-center gap-1 text-xs text-foreground/85">
                <div className="flex items-center justify-center" style={{ width: PREVIEW_FIELD_SLOT, height: PREVIEW_FIELD_SLOT }}>
                    <svg width={cols * cell * PREVIEW_FIELD_SCALE} height={rows * cell * PREVIEW_FIELD_SCALE} viewBox={`0 0 ${cols * cell} ${rows * cell}`} aria-hidden="true" focusable="false" className="[forced-color-adjust:none]" data-ct-preview-field={`${cols}x${rows}`}>
                        <rect x={0} y={0} width={cols * cell} height={rows * cell} fill={CT_GEOMETRY.BACKGROUND} />
                        {Array.from({ length: cols - 1 }, (_, index) => <line key={`c${index}`} x1={(index + 1) * cell} y1={0} x2={(index + 1) * cell} y2={rows * cell} stroke="#D0D0D0" strokeWidth={3} />)}
                        {Array.from({ length: rows - 1 }, (_, index) => <line key={`r${index}`} x1={0} y1={(index + 1) * cell} x2={cols * cell} y2={(index + 1) * cell} stroke="#D0D0D0" strokeWidth={3} />)}
                    </svg>
                </div>
                <span>Search field</span>
            </div>
        </div>
    )
}

// --- runner -----------------------------------------------------------------------

interface CurrentField {
    stage: CtStage
    // 0 practice, 1 and 2 the main fields
    fieldIndex: number
    cells: CtCellType[]
    layout: CtStageLayout
    // a new number for every field shown
    key: number
}

interface Resolution {
    cells: CtCellType[]
    marked: boolean[]
    hits: number
}

const RunnerComp = ({ config, onComplete, runContext }: { config: CancellationTaskSettings; runContext?: TaskRunContext; onComplete: (records: CtRecord[]) => void }) => {
    const locale = useLocale()
    // the session's settings (the runner gets the raw stored config)
    const settings = variantOf(validateCancellationConfig(config))
    const fieldFormat: CtFieldFormat = settings.fieldFormat
    const stimulusSet: CtStimulusSet = settings.stimulusSet
    const variant: CtVariant = useMemo(() => ({ fieldFormat, stimulusSet }), [fieldFormat, stimulusSet])
    // the area of the session's field format (shared with the platform's gate)
    const stageMinimum = cancellationStage(config)
    // both main fields and the practice field from one seed (summary and CSV carry it)
    const [seed] = useState(drawSeed)
    const plan = useMemo(() => buildCancellationPlan(seed, variant), [seed, variant])
    const markerKey = repeatMarkerKey(TASK_NAME, runContext)
    // a later run of this device in the same session run (/try has no marker)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))

    const [phase, setPhase] = useState<Phase>("START")
    const [step, setStep] = useState<Step | null>(null)
    const [current, setCurrent] = useState<CurrentField | null>(null)
    const [marked, setMarked] = useState<boolean[]>([])
    const [fit, setFit] = useState<"checking" | CtStageLayout | "tooSmall">("checking")
    // the area could not be brought into view: the specification's sentence on the screen before
    const [notVisible, setNotVisible] = useState(false)
    // the field before this screen ran out of time
    const [timeUp, setTimeUp] = useState(false)
    const [interruptedPractice, setInterruptedPractice] = useState(false)
    const [resolution, setResolution] = useState<Resolution | null>(null)
    const [pauseLeft, setPauseLeft] = useState(Math.round(CT_TIMING.PAUSE_RECOMMENDED_MS / 1000))

    const recordsRef = useRef<CtRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | null>(null)
    const currentRef = useRef<CurrentField | null>(null)
    const keyRef = useRef(0)
    const onsetRef = useRef<number | null>(null)
    const pressesRef = useRef<CtPress[]>([])
    const markedRef = useRef<Set<number>>(new Set())
    const outsideRunnerRef = useRef(0)
    const blurRef = useRef(0)
    const endedRef = useRef(true)
    const limitTimerRef = useRef<number | null>(null)
    const returnPhaseRef = useRef<Phase>("START")
    // the field before the one being revealed: back on the screen before, its buttons go on from there
    const previousFieldRef = useRef<CurrentField | null>(null)
    const runStartRef = useRef<number | null>(null)
    const viewportRef = useRef<string | null>(null)
    const armedAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const areaRef = useRef<HTMLDivElement>(null)
    const fieldRef = useRef<HTMLDivElement>(null)
    const stimuliRef = useRef<SVGGElement>(null)
    const doneRef = useRef<HTMLButtonElement>(null)
    const statusRef = useRef<HTMLDivElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + CT_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + CT_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const goStep = useCallback((next: Step | null) => {
        stepRef.current = next
        setStep(next)
    }, [])

    const clearLimit = useCallback(() => {
        if (limitTimerRef.current !== null) window.clearTimeout(limitTimerRef.current)
        limitTimerRef.current = null
    }, [])
    useEffect(() => clearLimit, [clearLimit])

    // the room before a field: the upright area, else the landscape one, else the sentence
    const measureFit = useCallback((): CtStageLayout | null => {
        const box = probeRef.current
        if (!box) return null
        // the room below the sticky header (stageReveal)
        return fitStageLayout(box.getBoundingClientRect().width, window.innerHeight - stickyHeaderBottom(), stageMinimum)
    }, [stageMinimum])
    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const layout = measureFit()
            setFit(layout ?? "tooSmall")
        }
        check()
        window.addEventListener("resize", check)
        return () => window.removeEventListener("resize", check)
    }, [fitEnabled, measureFit, phase])

    // the screen's button takes the focus once it can be used
    const screenButtonReady = (fitEnabled && fit !== "tooSmall" && fit !== "checking") || phase === "RESOLUTION"
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, screenButtonReady])

    const finish = useCallback((skipped: boolean) => {
        clearLimit()
        disarmGuard()
        const start = runStartRef.current
        const end: CtEndRecord = {
            kind: "end",
            skipped,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            geometryVersion: fieldFormat === "wide" ? CT_GEOMETRY_VERSION_WIDE : CT_GEOMETRY_VERSION,
            uiLanguage: locale,
            viewport: viewportRef.current,
            repeat,
            durationSec: start === null ? null : Number(((performance.now() - start) / 1000).toFixed(1)),
            fieldFormat,
            stimulusSet
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [clearLimit, disarmGuard, fieldFormat, go, locale, plan, repeat, stimulusSet])

    const hideStimuli = useCallback(() => {
        stimuliRef.current?.setAttribute("visibility", "hidden")
    }, [])

    // A field ends: "Done", the time limit or an interruption
    const endField = useCallback((end: CtEnd, technical: CtTechnical | null = null, atMs?: number) => {
        const field = currentRef.current
        if (!field || endedRef.current) return
        endedRef.current = true
        clearLimit()
        disarmGuard()
        hideStimuli()
        const onset = onsetRef.current
        const record: CtFieldRecord = {
            kind: "field",
            stage: field.stage,
            isPractice: field.stage === "practice",
            fieldIndex: field.fieldIndex,
            layout: field.cells.join(""),
            end,
            technical: end === "technical" ? technical : null,
            durationMs: end === "done" && onset !== null ? Math.max(0, Math.round((atMs ?? performance.now()) - onset)) : null,
            presses: [...pressesRef.current],
            outsideRunner: outsideRunnerRef.current,
            blurCount: blurRef.current,
            stageLayout: field.layout,
            devicePixelRatio: Number.isFinite(window.devicePixelRatio) ? Number(window.devicePixelRatio.toFixed(3)) : null,
            timestampIso: new Date().toISOString(),
            fieldFormat
        }
        recordsRef.current = [...recordsRef.current, record]
        goStep(null)
        setTimeUp(end === "timeout")
        if (field.stage === "practice") {
            // the practice is over: the frame's label goes off now
            reportPracticeEnded()
            if (end === "technical") {
                setInterruptedPractice(true)
                go("INTERRUPTED")
                return
            }
            const score = scoreField(field.cells, record.presses, gridOf("practice"))
            setResolution({ cells: field.cells, marked: score.marked, hits: score.hits })
            go("RESOLUTION")
            return
        }
        const done = recordsRef.current.filter((item) => !isCtEndRecord(item) && item.stage === "main").length
        reportTaskProgress(done, CT_STRUCTURE.MAIN_FIELDS)
        if (end === "technical") {
            setInterruptedPractice(false)
            go("INTERRUPTED")
            return
        }
        go(field.fieldIndex >= CT_STRUCTURE.MAIN_FIELDS ? "THANKS" : "PAUSE")
    }, [clearLimit, disarmGuard, fieldFormat, go, goStep, hideStimuli])

    // the stage guard's report (from the onset to the end of the field)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        if (phaseRef.current !== "FIELD" || stepRef.current !== "search") return
        endField("technical", reason)
    }, [endField])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // a field begins: laid out with an empty grey surface, brought into view
    // and checked, then its circles appear (the effect below)
    const beginField = (stage: CtStage, fieldIndex: number) => {
        const layout = measureFit()
        if (!layout) {
            setFit("tooSmall")
            return
        }
        keyRef.current += 1
        const cells = stage === "practice" ? plan.practice : plan.fields[fieldIndex - 1]
        const field: CurrentField = { stage, fieldIndex, cells, layout, key: keyRef.current }
        returnPhaseRef.current = phaseRef.current
        previousFieldRef.current = currentRef.current
        currentRef.current = field
        pressesRef.current = []
        markedRef.current = new Set()
        outsideRunnerRef.current = 0
        blurRef.current = 0
        onsetRef.current = null
        endedRef.current = false
        if (stage === "main" && fieldIndex === 1) viewportRef.current = `${Math.round(window.innerWidth)}x${Math.round(window.innerHeight)}`
        setMarked(cells.map(() => false))
        setCurrent(field)
        setNotVisible(false)
        setTimeUp(false)
        goStep("reveal")
        go("FIELD")
    }

    // the reveal and the onset of the field on screen
    const fieldKey = current?.key ?? 0
    const revealing = phase === "FIELD" && step === "reveal"
    useLayoutEffect(() => {
        if (!revealing) return
        const field = currentRef.current
        const area = areaRef.current
        if (!field || !area) return
        let cancelled = false
        let frame = 0
        const back = () => {
            // not completely in view: back to the screen before, with the sentence
            // (nothing was shown, nothing is recorded)
            endedRef.current = true
            currentRef.current = previousFieldRef.current
            setCurrent(previousFieldRef.current)
            goStep(null)
            setNotVisible(true)
            go(returnPhaseRef.current)
        }
        // the circles appear on the next frame; from here the guard and the time limit run
        const onsetFrame = () => {
            frame = window.requestAnimationFrame(() => {
                if (cancelled || phaseRef.current !== "FIELD" || stepRef.current !== "reveal") return
                const surface = fieldRef.current
                if (!surface) return
                stimuliRef.current?.setAttribute("visibility", "visible")
                const onset = performance.now()
                onsetRef.current = onset
                if (field.stage === "main" && field.fieldIndex === 1) setRepeatMarker(markerKey)
                surface.focus({ preventScroll: true })
                armGuard({ element: surface, orientation: true })
                goStep("search")
                const limit = field.stage === "practice" ? CT_TIMING.PRACTICE_LIMIT_MS : CT_TIMING.FIELD_LIMIT_MS
                const check = () => {
                    const elapsed = performance.now() - onset
                    if (elapsed >= limit) {
                        limitTimerRef.current = null
                        endField(document.hidden ? "technical" : "timeout", document.hidden ? "hidden" : null)
                        return
                    }
                    limitTimerRef.current = window.setTimeout(check, limit - elapsed)
                }
                limitTimerRef.current = window.setTimeout(check, limit)
            })
        }
        // The whole area below the sticky header with 3 px to spare above
        // and below, the field, the status line and "Done" each in the
        // visual viewport with nothing over a corner (stageReveal, Lane C4):
        // the scroll happens at once, before this frame is painted; the
        // check follows two frames later and is tried once more (500 ms at
        // most). False (or a hidden page): back to the screen before.
        void waitForAreaVisible(area, { also: [fieldRef.current, statusRef.current, doneRef.current], gapPx: AREA_SPARE_PX }).then((visible) => {
            if (cancelled) return
            if (!visible || document.hidden) back()
            else onsetFrame()
        })
        return () => {
            cancelled = true
            window.cancelAnimationFrame(frame)
        }
    }, [armGuard, endField, fieldKey, go, goStep, markerKey, revealing])

    // while a field is on screen: another window in front is counted, the
    // wheel never scrolls the page away
    const searching = phase === "FIELD"
    useEffect(() => {
        if (!searching) return
        const root = rootRef.current
        const onBlur = () => {
            if (stepRef.current === "search") blurRef.current += 1
        }
        const onWheel = (event: WheelEvent) => event.preventDefault()
        window.addEventListener("blur", onBlur)
        root?.addEventListener("wheel", onWheel, { passive: false })
        return () => {
            window.removeEventListener("blur", onBlur)
            root?.removeEventListener("wheel", onWheel)
        }
    }, [searching])

    // the pause's recommended 5 s, counted down (Continue is never locked)
    useEffect(() => {
        if (phase !== "PAUSE") return
        const start = performance.now()
        const total = CT_TIMING.PAUSE_RECOMMENDED_MS
        const timer = window.setInterval(() => {
            const left = Math.max(0, Math.ceil((total - (performance.now() - start)) / 1000))
            setPauseLeft(left)
            if (left <= 0) window.clearInterval(timer)
        }, 250)
        return () => window.clearInterval(timer)
    }, [phase])

    // the closing line, then the run's end
    useEffect(() => {
        if (phase !== "THANKS") return
        const timer = window.setTimeout(() => finish(false), timeUp ? CT_TIMING.THANKS_TIME_UP_MS : CT_TIMING.THANKS_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase, timeUp])

    // --- the presses ------------------------------------------------------------------

    // Every new primary press on the field: a cell's hit area marks the cell
    // (once; again = a revisit), the gaps and margins count as presses beside
    // the circles. pointermove is never used, so dragging marks nothing more.
    const onFieldPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (phaseRef.current !== "FIELD") return
        event.preventDefault()
        const field = currentRef.current
        const onset = onsetRef.current
        if (stepRef.current !== "search" || endedRef.current || !field || onset === null) return
        // another mouse button or a pen's barrel button never marks
        if (event.button !== 0) return
        const at = event.nativeEvent.timeStamp
        const limit = field.stage === "practice" ? CT_TIMING.PRACTICE_LIMIT_MS : CT_TIMING.FIELD_LIMIT_MS
        if (at - onset >= limit) {
            endField("timeout")
            return
        }
        const surface = fieldRef.current
        if (!surface) return
        const rect = surface.getBoundingClientRect()
        const grid = gridOf(field.stage, fieldFormat)
        // the surface got the press, so it lies on the surface (clampToField)
        const point = clampToField(event.clientX - rect.left, event.clientY - rect.top, grid)
        const located = locatePress(point.x, point.y, grid)
        if (!located) return
        pressesRef.current.push({ ...located, tMs: Math.max(0, at - onset), method: inputMethodOf(event.pointerType) })
        if (located.inCell && !markedRef.current.has(located.cell)) {
            markedRef.current.add(located.cell)
            const cell = located.cell
            setMarked((now) => now.map((value, index) => value || index === cell))
        }
    }

    // presses elsewhere on the runner while a field is on screen ("Done" aside): counted
    const onRootPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (phaseRef.current !== "FIELD" || stepRef.current !== "search") return
        const target = event.target as Node
        if (fieldRef.current?.contains(target) || doneRef.current?.contains(target)) return
        outsideRunnerRef.current += 1
    }

    const onRootKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (phaseRef.current !== "FIELD" || !SCROLL_KEYS.has(event.key)) return
        const onButton = event.target instanceof HTMLButtonElement
        if (onButton && (event.key === " " || event.key === "Spacebar")) return
        event.preventDefault()
    }

    // "Done" ends the field at once (not within ARM_MS of the onset)
    const onDone = (event: React.MouseEvent<HTMLButtonElement>) => {
        const onset = onsetRef.current
        if (phaseRef.current !== "FIELD" || stepRef.current !== "search" || onset === null) return
        const at = event.nativeEvent.timeStamp
        if (performance.now() - onset < CT_TIMING.ARM_MS) return
        const field = currentRef.current
        const limit = field?.stage === "practice" ? CT_TIMING.PRACTICE_LIMIT_MS : CT_TIMING.FIELD_LIMIT_MS
        if (at - onset >= limit) {
            endField("timeout")
            return
        }
        endField("done", null, at)
    }

    // --- the buttons of the screens ---------------------------------------------

    const onStartPractice = () => {
        if (!isArmed() || fit === "tooSmall" || fit === "checking") return
        runStartRef.current = performance.now()
        beginField("practice", 0)
    }
    const onResolutionContinue = () => {
        if (!isArmed()) return
        setResolution(null)
        setTimeUp(false)
        reportTaskProgress(0, CT_STRUCTURE.MAIN_FIELDS)
        go("MAIN_INTRO")
    }
    const onBeginMain = () => {
        if (!isArmed() || fit === "tooSmall" || fit === "checking") return
        beginField("main", 1)
    }
    const onPauseContinue = () => {
        if (!isArmed() || fit === "tooSmall" || fit === "checking") return
        beginField("main", 2)
    }
    // after an interruption: the next field (none replaces the interrupted one)
    const onInterruptedContinue = () => {
        if (!isArmed()) return
        const field = currentRef.current
        if (interruptedPractice) {
            setInterruptedPractice(false)
            reportTaskProgress(0, CT_STRUCTURE.MAIN_FIELDS)
            go("MAIN_INTRO")
            return
        }
        if (!field || field.fieldIndex >= CT_STRUCTURE.MAIN_FIELDS) {
            go("THANKS")
            return
        }
        if (fit === "tooSmall" || fit === "checking") return
        beginField("main", field.fieldIndex + 1)
    }
    const onSkip = () => {
        if (!isArmed()) return
        finish(true)
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const field = phase === "FIELD" ? current : null
    const grid = field ? gridOf(field.stage, fieldFormat) : null
    const size = grid ? fieldSize(grid) : null
    const landscape = field?.layout === "landscape"
    // a field follows this screen: its button needs the room
    const needsRoom = phase === "START" || phase === "MAIN_INTRO" || phase === "PAUSE"
        || (phase === "INTERRUPTED" && !interruptedPractice && (current?.fieldIndex ?? 0) < CT_STRUCTURE.MAIN_FIELDS)
    // after an interruption the skip only while another field follows (the
    // practice: the main part); after the last field only "Continue"
    const fieldFollows = interruptedPractice || (current?.fieldIndex ?? 0) < CT_STRUCTURE.MAIN_FIELDS
    const tooSmall = needsRoom && fit === "tooSmall"
    const blocked = needsRoom && (fit === "tooSmall" || fit === "checking")

    const skipButton = (
        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-ct-skip="">Skip task</Button>
    )
    // the specification's sentence while the area does not fit or could not
    // be shown whole (v0.21.0: the wide field's request to turn a phone is
    // the platform's rotate cover now, landscapeRequiredFor)
    const roomLine = (tooSmall || (notVisible && needsRoom)) && (
        <p role="alert" className="max-w-md rounded-2xl border border-border/80 bg-card px-4 py-3 text-sm font-medium text-foreground shadow-sm" data-ct-room="">The whole search field must be visible. Enlarge the window or turn your device.</p>
    )
    const timeUpLine = timeUp && (
        <p role="status" className="text-base font-semibold text-foreground" data-ct-timeup="">The time for this field is up.</p>
    )

    const statusLine = field && (
        <div ref={statusRef} className={cn("flex min-h-5 items-center text-sm font-medium text-muted-foreground", landscape ? "w-full" : "min-w-0")} data-ct-status="">
            {field.stage === "practice"
                ? <span>Practice</span>
                // one inline run: a flex item would drop the spaces at its edges
                : <span><span>Field </span>{field.fieldIndex}<span> of 2</span></span>}
        </div>
    )
    // "Done" 44 px high (CT_STAGE: the upright row below the field)
    const doneButton = field && (
        <Button
            ref={doneRef}
            type="button"
            size="lg"
            className={cn("h-11 min-h-[44px] touch-manipulation", landscape ? "w-full" : "min-w-[160px]")}
            onKeyDown={ignoreRepeat}
            onClick={onDone}
            data-ct-done=""
        >
            Done
        </Button>
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 320 px window offers the 288 px field; a narrower one gets the
        // room notice (CT_STAGE). The texts keep a padding of their own
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl touch-manipulation flex-col items-center gap-4 sm:mx-0 sm:w-full"
            onPointerDown={onRootPointerDown}
            onKeyDown={onRootKeyDown}
            data-ct-phase={phase}
            data-ct-step={step ?? ""}
            data-ct-stage={field?.stage}
            data-ct-field={field ? field.fieldIndex : undefined}
            data-ct-layout={field?.layout}
            data-ct-fit={fitEnabled ? fit : undefined}
            data-ct-seed={plan.seed}
            data-ct-repeat={repeat ? "true" : undefined}
        >
            {field?.stage === "practice" && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center">
                    <p className="text-lg font-semibold">For this task you need a mouse, a touchpad, a pen or a touchscreen.</p>
                    <p className="text-sm leading-relaxed text-foreground/85">First a practice field with 12 circles (up to 30&nbsp;s), then two search fields with 60 circles each (up to 60&nbsp;s each). Every circle you tap or click stays crossed out.</p>
                    {stimulusSet === "closed" && <p className="text-sm font-medium leading-relaxed text-foreground" data-ct-target="closed">The targets are the closed circles, the circles without a gap.</p>}
                    {roomLine}
                    <div className="flex flex-wrap justify-center gap-3">
                        {!tooSmall && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={blocked} onKeyDown={ignoreRepeat} onClick={onStartPractice} data-ct-start="">Start practice</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {field && size && (
                <div
                    ref={areaRef}
                    // the reveal (waitForAreaVisible) keeps the area below the sticky app header and 3 px above the bottom
                    className={cn("flex", landscape ? "flex-row items-start gap-3" : "flex-col items-center gap-1.5")}
                    data-ct-area=""
                >
                    {/* the field: fixed CSS pixels, its colours never follow the theme */}
                    <div
                        ref={fieldRef}
                        role="group"
                        aria-label="Search field"
                        tabIndex={-1}
                        className="relative shrink-0 cursor-pointer touch-none select-none outline-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] [forced-color-adjust:none]"
                        style={{ width: size.width, height: size.height, background: CT_GEOMETRY.BACKGROUND }}
                        onPointerDown={onFieldPointerDown}
                        onContextMenu={(event) => event.preventDefault()}
                        data-ct-surface=""
                        data-ct-cols={grid?.cols}
                        data-ct-rows={grid?.rows}
                        data-ct-format={fieldFormat}
                        data-ct-set={stimulusSet}
                    >
                        <svg width={size.width} height={size.height} viewBox={`0 0 ${size.width} ${size.height}`} className="pointer-events-none block" aria-hidden="true" focusable="false">
                            <g ref={stimuliRef} visibility="hidden" data-ct-layer="stimuli">
                                {grid && <FieldShapes cells={field.cells} marked={marked} grid={grid} />}
                            </g>
                            {/* the hit areas: invisible, for the checks of the geometry */}
                            {grid && hitAreas(grid).map((area) => (
                                <rect key={area.index} x={area.left} y={area.top} width={area.width} height={area.height} fill="none" stroke="none" data-ct-hit={area.index} />
                            ))}
                        </svg>
                    </div>
                    {/* upright: the status line and "Done" in one row below the field (480 + 6 + 44 px), so a
                        standard phone in portrait has room below the page header; landscape: both beside it */}
                    {landscape
                        ? <div className="flex w-[140px] flex-col gap-3">{statusLine}{doneButton}</div>
                        // the row keeps the main field's width (288 or 480 px), also below the practice field
                        : <div className="flex items-center justify-between gap-3" style={{ width: fieldSize(mainGridOf(fieldFormat)).width }} data-ct-row="">{statusLine}{doneButton}</div>}
                </div>
            )}

            {phase === "RESOLUTION" && resolution && (
                <div className="flex max-w-xl flex-col items-center gap-3 px-2 text-center" data-ct-resolution={resolution.hits}>
                    {timeUpLine}
                    <p className="text-lg font-semibold">Resolution of the practice field</p>
                    <svg width={144} height={192} viewBox="0 0 144 192" aria-hidden="true" focusable="false" className="[forced-color-adjust:none]">
                        <rect x={0} y={0} width={144} height={192} fill={CT_GEOMETRY.BACKGROUND} />
                        <FieldShapes cells={resolution.cells} marked={resolution.marked} grid={gridOf("practice")} />
                        {resolution.cells.map((type, index) => {
                            const centre = cellCentre(index, gridOf("practice"))
                            if (type === "t") return resolution.marked[index] ? <FoundRing key={index} cx={centre.x} cy={centre.y} /> : <OmittedRing key={index} cx={centre.x} cy={centre.y} />
                            return resolution.marked[index] ? <FalseSquare key={index} cx={centre.x} cy={centre.y} /> : null
                        })}
                    </svg>
                    <p className="text-sm font-medium" data-ct-resolution-count=""><span>{resolution.hits}</span><span> of 4 targets found</span></p>
                    <ul className="flex flex-col items-start gap-1.5 text-left text-sm text-foreground/85">
                        <li className="flex items-center gap-2"><LegendIcon kind="found" set={stimulusSet} /><span>target found</span></li>
                        <li className="flex items-center gap-2"><LegendIcon kind="omitted" set={stimulusSet} /><span>target left out</span></li>
                        <li className="flex items-center gap-2"><LegendIcon kind="false" set={stimulusSet} /><span>circle marked without a target</span></li>
                    </ul>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onResolutionContinue} data-ct-continue="">Continue</Button>
                </div>
            )}

            {phase === "MAIN_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center">
                    <p className="text-lg font-semibold">Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.</p>
                    {roomLine}
                    <div className="flex flex-wrap justify-center gap-3">
                        {!tooSmall && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={blocked} onKeyDown={ignoreRepeat} onClick={onBeginMain} data-ct-begin="">Start</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-ct-pause="">
                    {timeUpLine}
                    <p className="text-lg font-semibold">Short break – about 5 seconds are recommended. Continue when you are ready.</p>
                    <p className={cn("min-h-5 text-sm tabular-nums text-muted-foreground", pauseLeft <= 0 && "invisible")} aria-hidden="true" data-ct-pause-left={pauseLeft}>
                        <span>Recommended pause: </span>{pauseLeft}{"\u00a0"}<span>s</span>
                    </p>
                    {roomLine}
                    <div className="flex flex-wrap justify-center gap-3">
                        {!tooSmall && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={blocked} onKeyDown={ignoreRepeat} onClick={onPauseContinue} data-ct-resume="">Continue</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "INTERRUPTED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-ct-interrupted={interruptedPractice ? "practice" : "main"}>
                    <p role="status" className="text-lg font-semibold">
                        {interruptedPractice
                            ? "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution."
                            : "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced."}
                    </p>
                    {roomLine}
                    <div className="flex flex-wrap justify-center gap-3">
                        {!tooSmall && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={blocked} onKeyDown={ignoreRepeat} onClick={onInterruptedContinue} data-ct-resume="">Continue</Button>}
                        {fieldFollows && skipButton}
                    </div>
                </div>
            )}

            {phase === "THANKS" && (
                <div className="flex max-w-xl flex-col items-center gap-3 px-2 text-center">
                    {timeUpLine}
                    <p role="status" className="text-lg font-semibold">Done. Thank you.</p>
                </div>
            )}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-ct-probe="" />}
        </div>
    )
}

// --- the result views -------------------------------------------------------------

function decimalText(value: number | null, locale: string, digits = 1): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    return new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)
}

// a signed whole or half number (the side measure): a plus or minus sign, none at 0
function signedText(value: number | null, locale: string): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    const digits = Number.isInteger(value) ? 0 : 1
    const text = new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(Math.abs(value))
    return value > 0 ? `+${text}` : value < 0 ? `−${text}` : text
}

const STEP_PLAY_MS = 400
const STEP_PLAY_REDUCED_MS = 1000

// the panel on the projector: a white box with fixed dark text (the
// projector's own colours, whatever the page's theme), sizes by the
// viewport like the other projector panels
const PANEL_TITLE_PROJECTOR = "text-[clamp(1rem,2.4vmin,1.6rem)] font-semibold leading-tight text-slate-900"
const PANEL_TEXT_PROJECTOR = "text-[clamp(0.8rem,1.7vmin,1.2rem)] leading-snug text-slate-700"
const PANEL_NOTE_PROJECTOR = "text-[clamp(0.75rem,1.5vmin,1.05rem)] leading-snug text-slate-600"
const PROJECTOR_CONTROL = "inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white"

const StepKindText = ({ kind }: { kind: CtStepKind }) => {
    if (kind === "hit") return <span>target, first selection</span>
    if (kind === "false") return <span>no target, marked</span>
    if (kind === "revisitImmediate") return <span>revisit (immediately)</span>
    if (kind === "revisitDelayed") return <span>revisit (later)</span>
    return <span>beside the circles</span>
}

// the width of a revisit badge's numbers (bold 9.5 px: about 5.6 px per digit, 2.8 px per middle dot, 2 px per thin space)
function revisitLabelWidth(text: string): number {
    return [...text].reduce((sum, char) => sum + (char === "\u2009" ? 2 : char === "\u00b7" ? 2.8 : 5.6), 0)
}

// a numbered badge: a filled circle for a target's first selection, a
// filled square for a circle marked without a target (both upper right of
// the cell), an open diamond for a revisit (lower left); a circle revisited
// more than once gets one diamond, stretched to the right, with all its
// revisit numbers ("3 · 5": ctBadgeLabel, never a comma, which reads as a
// decimal in German), so no number hides under another
const StepBadge = ({ badge, grid }: { badge: CtStepBadge; grid: CtGrid }) => {
    const centre = cellCentre(badge.cell, grid)
    const text = ctBadgeLabel(badge.numbers)
    if (badge.kind !== "revisit") {
        const x = centre.x + 14
        const y = centre.y - 14
        const label = <text x={x} y={y + 3.4} textAnchor="middle" style={{ fontSize: 9.5, fontWeight: 700 }} fill="#FFFFFF">{text}</text>
        if (badge.kind === "hit") return <g data-ct-step-badge="hit" data-ct-step-numbers={text}><circle cx={x} cy={y} r={8.5} fill={FOUND_COLOR} />{label}</g>
        return <g data-ct-step-badge="false" data-ct-step-numbers={text}><rect x={x - 8} y={y - 8} width={16} height={16} fill={FALSE_COLOR} />{label}</g>
    }
    const y = centre.y + 14
    const left = centre.x - 24
    const right = left + Math.max(20, revisitLabelWidth(text) + 10)
    return (
        <g data-ct-step-badge="revisit" data-ct-step-numbers={text}>
            <path d={`M ${left} ${y} L ${left + 10} ${y - 10} L ${right - 10} ${y - 10} L ${right} ${y} L ${right - 10} ${y + 10} L ${left + 10} ${y + 10} Z`} fill="#FFFFFF" stroke={OMITTED_COLOR} strokeWidth={1.5} />
            <text x={(left + right) / 2} y={y + 3.4} textAnchor="middle" style={{ fontSize: 9.5, fontWeight: 700 }} fill="#1A1A1A">{text}</text>
        </g>
    )
}

// One field with its numbered selection path up to step `shown` (cells
// only: presses beside the circles carry a number in the list, not on the
// path), the marks made so far, and the targets left out (dashed rings,
// from the layout's marks, which hold every press, also those beyond the
// log). `fill`: as high as its box (the projector panel), else a fixed
// largest width
const PathFigure = ({ cells, steps, shown, large, layoutMarked, grid, fill = false }: { cells: readonly CtCellType[]; steps: readonly CtFieldStep[]; shown: number; large: boolean; layoutMarked: readonly boolean[]; grid: CtGrid; fill?: boolean }) => {
    const size = fieldSize(grid)
    const wide = grid.cols > grid.rows
    const { marked, omitted } = ctPathMarks(cells, steps, shown, layoutMarked)
    const badges = ctStepBadges(steps, shown)
    const points = steps.slice(0, shown).filter((step) => step.kind !== "outside").map((step) => {
        const centre = cellCentre(step.cell, grid)
        return `${centre.x},${centre.y}`
    })
    return (
        <svg
            viewBox={`0 0 ${size.width} ${size.height}`}
            className={cn("block [forced-color-adjust:none]", fill ? "h-full w-auto max-w-full" : cn("h-auto w-full", large ? (wide ? "max-w-[480px]" : "max-w-[360px]") : (wide ? "max-w-[360px]" : "max-w-[216px]")))}
            aria-hidden="true"
            focusable="false"
            data-ct-path-figure={shown}
        >
            <rect x={0} y={0} width={size.width} height={size.height} fill={CT_GEOMETRY.BACKGROUND} />
            <FieldShapes cells={cells} marked={marked} grid={grid} />
            {cells.map((_, index) => {
                if (!omitted[index]) return null
                const centre = cellCentre(index, grid)
                return <OmittedRing key={index} cx={centre.x} cy={centre.y} />
            })}
            {points.length > 1 && <polyline points={points.join(" ")} fill="none" stroke={FOUND_COLOR} strokeOpacity={0.55} strokeWidth={1.5} strokeLinejoin="round" />}
            {badges.map((badge) => <StepBadge key={`${badge.kind}-${badge.cell}-${badge.numbers[0]}`} badge={badge} grid={grid} />)}
        </svg>
    )
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

function subscribeReducedMotion(onChange: () => void): () => void {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => undefined
    const query = window.matchMedia(REDUCED_MOTION_QUERY)
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
}

function usePrefersReducedMotion(): boolean {
    return useSyncExternalStore(
        subscribeReducedMotion,
        () => typeof window.matchMedia === "function" && window.matchMedia(REDUCED_MOTION_QUERY).matches,
        () => false
    )
}

// The numbered path of one field with a step-by-step playback, the steps
// as a list (the text alternative). The playback buttons that cannot act
// (Step back at step 0, Step forward and Show all at the last step) stay
// focusable (aria-disabled, never disabled), so the keyboard focus never
// drops to the page; the step counter is announced only while the playback
// stands still. Without `showTimes` (the panel) the list names no times.
// The projector look (the panel on the projector): the field's `title`
// and the step counter in one line above the figure, the figure as high as
// its box, the four controls as 44-px icon buttons named by their labels in
// a column beside it (so the figure keeps the height the controls would
// take below it), fixed dark colours on the white panel, no list (the
// dashboard's panel has it)
const PathPlayer = ({ cells, steps, missingSteps, large, testId, layoutMarked, grid, showTimes = true, look = "page", title }: { cells: readonly CtCellType[]; steps: readonly CtFieldStep[]; missingSteps: number; large: boolean; testId: string; layoutMarked: readonly boolean[]; grid: CtGrid; showTimes?: boolean; look?: "page" | "projector"; title?: React.ReactNode }) => {
    const locale = useLocale()
    const labelId = useId()
    const total = steps.length
    const [shown, setShown] = useState(total)
    const [playing, setPlaying] = useState(false)
    // the playback runs until the last step and then stands still
    const active = playing && shown < total
    const reducedMotion = usePrefersReducedMotion()
    useEffect(() => {
        if (!active) return
        const timer = window.setInterval(() => setShown((now) => Math.min(total, now + 1)), reducedMotion ? STEP_PLAY_REDUCED_MS : STEP_PLAY_MS)
        return () => window.clearInterval(timer)
    }, [active, reducedMotion, total])
    const atStart = shown <= 0
    const atEnd = shown >= total
    const projector = look === "projector"
    const onPlay = () => {
        if (active) {
            setPlaying(false)
            return
        }
        if (shown >= total) setShown(0)
        setPlaying(true)
    }
    const onBack = () => {
        if (atStart) return
        setPlaying(false)
        setShown((now) => Math.max(0, now - 1))
    }
    const onForward = () => {
        if (atEnd) return
        setPlaying(false)
        setShown((now) => Math.min(total, now + 1))
    }
    const onShowAll = () => {
        if (atEnd) return
        setPlaying(false)
        setShown(total)
    }
    const figure = <PathFigure cells={cells} steps={steps} shown={shown} large={large} layoutMarked={layoutMarked} grid={grid} fill={projector} />
    // the same line for screen readers, silent while the playback runs (on
    // the projector with the field's name: two players stand side by side)
    const announce = (
        <p role="status" className="sr-only" data-ct-step-announce={active ? "" : shown}>
            {!active && <>{projector && title ? <>{title}{" · "}</> : null}<span>Step </span>{shown}<span> of </span>{total}</>}
        </p>
    )
    if (projector) {
        // a group named by the field (the visible line above is hidden from
        // assistive technology, it repeats the counter)
        return (
            <div role="group" aria-labelledby={title ? labelId : undefined} className="flex h-full min-h-0 w-full flex-col items-center gap-[0.8vmin]" data-ct-player={testId}>
                {title && <span id={labelId} className="sr-only" data-ct-player-name="">{title}</span>}
                <p className={cn(PANEL_TEXT_PROJECTOR, "shrink-0 font-medium tabular-nums")} aria-hidden="true" data-ct-step-status={shown}>
                    {title}
                    {total > 0 && <>{title ? " · " : null}<span>Step </span>{shown}<span> of </span>{total}</>}
                </p>
                {total > 0 && announce}
                <div className="flex min-h-0 w-full flex-1 items-start justify-center gap-2">
                    {figure}
                    {total > 0 && (
                        <div className="flex shrink-0 flex-col gap-1.5">
                            <button type="button" className={cn(PROJECTOR_CONTROL, atStart && "opacity-40")} aria-label="Step back" title="Step back" aria-disabled={atStart ? true : undefined} onClick={onBack} data-ct-step-back=""><StepBack className="h-5 w-5" aria-hidden="true" /></button>
                            <button type="button" className={cn(PROJECTOR_CONTROL, atEnd && "opacity-40")} aria-label="Step forward" title="Step forward" aria-disabled={atEnd ? true : undefined} onClick={onForward} data-ct-step-forward=""><StepForward className="h-5 w-5" aria-hidden="true" /></button>
                            <button type="button" className={PROJECTOR_CONTROL} aria-label={active ? "Pause" : "Play"} title={active ? "Pause" : "Play"} onClick={onPlay} data-ct-play="">{active ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}</button>
                            <button type="button" className={cn(PROJECTOR_CONTROL, atEnd && "opacity-40")} aria-label="Show all" title="Show all" aria-disabled={atEnd ? true : undefined} onClick={onShowAll} data-ct-show-all=""><ChevronsRight className="h-5 w-5" aria-hidden="true" /></button>
                        </div>
                    )}
                </div>
            </div>
        )
    }
    return (
        <div className="flex flex-col items-center gap-2" data-ct-player={testId}>
            {figure}
            {total > 0 && (
                <>
                    <div className="flex flex-wrap justify-center gap-2">
                        <Button type="button" size="sm" variant="outline" className={cn("min-h-[44px]", atStart && "opacity-50")} aria-disabled={atStart ? true : undefined} onClick={onBack} data-ct-step-back="">Step back</Button>
                        <Button type="button" size="sm" variant="outline" className={cn("min-h-[44px]", atEnd && "opacity-50")} aria-disabled={atEnd ? true : undefined} onClick={onForward} data-ct-step-forward="">Step forward</Button>
                        <Button type="button" size="sm" variant="outline" className="min-h-[44px]" onClick={onPlay} data-ct-play="">{active ? "Pause" : "Play"}</Button>
                        <Button type="button" size="sm" variant="outline" className={cn("min-h-[44px]", atEnd && "opacity-50")} aria-disabled={atEnd ? true : undefined} onClick={onShowAll} data-ct-show-all="">Show all</Button>
                    </div>
                    <p className="text-xs tabular-nums text-muted-foreground" aria-hidden="true" data-ct-step-status={shown}>
                        <span>Step </span>{shown}<span> of </span>{total}
                    </p>
                    {announce}
                </>
            )}
            {missingSteps > 0 && (
                <p className="text-xs text-muted-foreground"><span>Further presses not in the record:</span> {missingSteps}</p>
            )}
            {total > 0 && (
                <details className="w-full max-w-sm text-left text-xs">
                    <summary className="cursor-pointer py-1 font-medium text-foreground">All steps as a list</summary>
                    <ol className="mt-1 list-decimal space-y-0.5 pl-6 text-foreground/85" data-ct-step-list="">
                        {steps.map((step) => (
                            <li key={step.press} data-ct-step-kind={step.kind}>
                                <span>Row </span>{rowOf(step.cell, grid) + 1}<span>, column </span>{columnOf(step.cell, grid) + 1}<span>: </span><StepKindText kind={step.kind} />
                                {showTimes && <>{" · "}{decimalText(step.tMs / 1000, locale)}{"\u00a0"}<span>s</span></>}
                            </li>
                        ))}
                    </ol>
                </details>
            )}
        </div>
    )
}

const PathLegend = () => (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-foreground/85" data-ct-legend="">
        <li className="flex items-center gap-1.5">
            <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true" focusable="false" className="[forced-color-adjust:none]"><circle cx={8} cy={8} r={7} fill={FOUND_COLOR} /></svg>
            <span>first selection of a target</span>
        </li>
        <li className="flex items-center gap-1.5">
            <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true" focusable="false" className="[forced-color-adjust:none]"><rect x={1.5} y={1.5} width={13} height={13} fill={FALSE_COLOR} /></svg>
            <span>circle marked without a target</span>
        </li>
        <li className="flex items-center gap-1.5">
            <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true" focusable="false" className="[forced-color-adjust:none]"><path d="M 8 1 L 15 8 L 8 15 L 1 8 Z" fill="#FFFFFF" stroke={OMITTED_COLOR} strokeWidth={1.5} /></svg>
            <span>revisit</span>
        </li>
        <li className="flex items-center gap-1.5">
            <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true" focusable="false" className="[forced-color-adjust:none]"><circle cx={8} cy={8} r={6} fill="none" stroke={OMITTED_COLOR} strokeWidth={1.5} strokeDasharray="3 2" /></svg>
            <span>target left out</span>
        </li>
    </ul>
)

const FieldResult = ({ summary, index, large }: { summary: Record<string, unknown>; index: 1 | 2; large: boolean }) => {
    const locale = useLocale()
    const view = fieldViewOf(summary, index)
    const side = view.firstSide
    return (
        <section className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card/60 p-3" data-ct-field-result={index} data-ct-field-end={view.end ?? "none"}>
            <h4 className="text-sm font-semibold"><span>Field </span>{index}</h4>
            {view.end === null && <p className="text-sm text-muted-foreground">This field was not reached.</p>}
            {view.end !== null && !view.regular && <p className="text-sm text-foreground/85">This field was interrupted for technical reasons and is not evaluated.</p>}
            {view.regular && view.cells && (
                <>
                    <PathPlayer cells={view.cells} steps={view.steps} missingSteps={view.missingSteps} large={large} testId={`f${index}`} layoutMarked={view.marked} grid={view.grid} />
                    <SummaryGrid>
                        <SummaryTile label="Targets found" value={view.hits ?? NO_VALUE} sub={<span>of 20</span>} emphasis />
                        <SummaryTile label="Targets left out" value={view.hits === null ? NO_VALUE : CT_STRUCTURE.TARGETS - view.hits} sub={<span><span>left </span>{view.omittedLeft ?? NO_VALUE}<span> · right </span>{view.omittedRight ?? NO_VALUE}</span>} />
                        <SummaryTile label="Side measure" value={signedText(view.omittedLeft === null || view.omittedRight === null ? null : view.omittedLeft - view.omittedRight, locale)} sub={<span>left out on the left − on the right</span>} />
                        <SummaryTile label="Marked without a target" value={view.falseMarks ?? NO_VALUE} sub={<span>of 40</span>} />
                        <SummaryTile label="Revisits" value={view.revisitsImmediate === null || view.revisitsDelayed === null ? NO_VALUE : view.revisitsImmediate + view.revisitsDelayed} sub={<span><span>immediately </span>{view.revisitsImmediate ?? NO_VALUE}<span> · later </span>{view.revisitsDelayed ?? NO_VALUE}</span>} />
                        <SummaryTile label="Presses beside the circles" value={view.outside ?? NO_VALUE} />
                        {view.end === "d"
                            ? <SummaryTile label="Time" value={decimalText(view.durationMs === null ? null : view.durationMs / 1000, locale)} unit="s" sub={<span>ended with “Done”</span>} />
                            : <SummaryTile label="Time" value="60" unit="s" sub={<span>ended after 60&nbsp;s (no time to completion)</span>} />}
                        {/* "not determinable" as the sub-line: the long words do not fit the tile's number line */}
                        <SummaryTile label="First search side" value={side === "L" ? "left" : side === "R" ? "right" : NO_VALUE} sub={side === "L" || side === "R" ? undefined : <span>not determinable</span>} />
                    </SummaryGrid>
                </>
            )}
        </section>
    )
}

const SummaryComp = ({ summary }: { summary: CancellationSummary }) => {
    const locale = useLocale()
    const [large, setLarge] = useState(false)
    const record = summary as unknown as Record<string, unknown>
    const valid = summary.validFields
    const ceiling = valid === 2 && summary.hitShare === 100
    return (
        <div className="space-y-4" data-ct-summary={valid}>
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Cancellation task: visualizing search paths</p>
            {summary.skipped ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-ct-personal="skipped">You skipped the task. Your participation is counted.</p>
            ) : (
                <>
                    {summary.repeat && (
                        <p className="text-sm font-medium leading-relaxed text-foreground" data-ct-personal="repeat">This run follows an earlier start on this device. It is counted apart and is not part of the class results.</p>
                    )}
                    {valid === 2 && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-ct-personal="two">
                            <span>Your hit share over both fields:</span>{" "}<strong className="tabular-nums">{decimalText(summary.hitShare, locale)}</strong>{"\u00a0"}<span>% of the targets (both fields with equal weight).</span>
                        </p>
                    )}
                    {valid === 1 && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-ct-personal="one">
                            <span>Only one field ended regularly. Its hit share:</span>{" "}<strong className="tabular-nums">{decimalText(summary.hitShareOne, locale)}</strong>{"\u00a0"}<span>% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.</span>
                        </p>
                    )}
                    {valid === 0 && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-ct-personal="none">No field ended regularly, so there is no result for this run.</p>
                    )}
                    {ceiling && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-ct-personal="ceiling">You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.</p>
                    )}
                    {valid > 0 && summary.stimulusSet === "closed" && typeof summary.falseLeftGap === "number" && typeof summary.falseRightGap === "number" && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-ct-personal="gaps">
                            <span>Circles you marked without a target:</span>{" "}<strong className="tabular-nums">{summary.falseLeftGap}</strong>{" "}<span>open on the left,</span>{" "}<strong className="tabular-nums">{summary.falseRightGap}</strong>{" "}<span>open on the right.</span>
                        </p>
                    )}
                    {valid > 0 && (
                        <p className="text-sm leading-relaxed text-foreground/85">The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.</p>
                    )}
                    {valid > 0 && <PathLegend />}
                    {valid > 0 && (
                        <Button type="button" size="sm" variant="outline" className="min-h-[44px]" onClick={() => setLarge((now) => !now)} data-ct-enlarge="">
                            {large ? "Show smaller" : "Show larger"}
                        </Button>
                    )}
                    <div className={cn("grid gap-4", large ? "grid-cols-1" : "sm:grid-cols-2")}>
                        <FieldResult summary={record} index={1} large={large} />
                        <FieldResult summary={record} index={2} large={large} />
                    </div>
                </>
            )}
        </div>
    )
}

// --- the panel "Cell map and search paths" (Lane Q2) -------------------------------
// After the reveal the projector's panel view and, on the dashboard, the
// disclosure of the same name (ProjectorPanel.dashboard) receive the
// presenter's panelData (cancellationPanelData in the logic module): the
// pooled cell map and, from 3 persons with a regularly ended field, the
// anonymous search paths A, B, ... (no pseudonym, device or time). Nothing
// of a path is drawn before the instructor chooses one in the panel; the
// projector mounts the panel anew each time it is opened, so it opens on
// "Choose" again. Two looks: the projector's white box (fixed dark
// colours; the cell map and both fields of the chosen path side by side,
// as high as the box), the dashboard's disclosure (the page's theme, in the
// normal flow, the step lists included).

// the pooled cell map: per grid position the share of the targets found
// there with its n; a position where no target stood stays blank. The
// colours, text colours and sizes: CT_MAP_* in the logic module. The
// drawing is hidden from assistive technology; a visually hidden table
// (rows × columns) carries the same numbers
const CellMap = ({ targets, hits, grid, fill = false }: { targets: readonly number[]; hits: readonly number[]; grid: CtGrid; fill?: boolean }) => {
    const size = fieldSize(grid)
    const countSize = ctMapCountSize(targets)
    const shareOf = (index: number) => (100 * (hits[index] ?? 0)) / targets[index]
    const rows = Array.from({ length: grid.rows }, (_, row) => row)
    const columns = Array.from({ length: grid.cols }, (_, column) => column)
    return (
        <>
            <svg viewBox={`0 0 ${size.width} ${size.height}`} className={cn("block [forced-color-adjust:none]", fill ? "h-full w-auto max-w-full" : cn("h-auto w-full", grid.cols > grid.rows ? "max-w-[400px]" : "max-w-[240px]"))} aria-hidden="true" focusable="false" data-ct-cell-map={grid.cols > grid.rows ? "wide" : "upright"}>
                <rect x={0} y={0} width={size.width} height={size.height} fill="#FFFFFF" stroke="#CCCCCC" />
                {targets.map((count, index) => {
                    const centre = cellCentre(index, grid)
                    if (count <= 0) return <rect key={index} x={centre.x - 23} y={centre.y - 23} width={46} height={46} fill="#FFFFFF" stroke="#E2E2E2" data-ct-map-empty={index} />
                    const share = shareOf(index)
                    const step = ctMapStep(share)
                    const ink = ctMapTextColor(step)
                    return (
                        <g key={index} data-ct-map-cell={index} data-ct-map-share={Math.round(share)}>
                            <rect x={centre.x - 23} y={centre.y - 23} width={46} height={46} fill={CT_MAP_STEPS[step]} stroke="#FFFFFF" />
                            <text x={centre.x} y={centre.y - 1} textAnchor="middle" style={{ fontSize: CT_MAP_SHARE_SIZE, fontWeight: 700 }} fill={ink} data-ct-map-text="share">{Math.round(share)}</text>
                            <text x={centre.x} y={centre.y + 14.5} textAnchor="middle" style={{ fontSize: countSize }} fill={ink} data-ct-map-text="n">{`n=${count}`}</text>
                        </g>
                    )
                })}
            </svg>
            {/* a table ignores the 1-px width of sr-only: the hidden block holds it */}
            <div className="sr-only" data-ct-map-alt="">
                <table data-ct-map-table="">
                    <caption>Cell map</caption>
                    <thead>
                        <tr>
                            <td />
                            {columns.map((column) => <th key={column} scope="col"><span>Column </span>{column + 1}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row}>
                                <th scope="row"><span>Row </span>{row + 1}</th>
                                {columns.map((column) => {
                                    const index = row * grid.cols + column
                                    const count = targets[index] ?? 0
                                    if (count <= 0) return <td key={column}><span>no target</span></td>
                                    return <td key={column}>{Math.round(shareOf(index))}{"\u00a0"}<span>%</span>{", "}{`n=${count}`}</td>
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    )
}

const PanelComp = ({ data, variant }: ProjectorPanelProps) => {
    const panel = readCancellationPanelData(data)
    // "": no path chosen (nothing drawn)
    const [chosen, setChosen] = useState("")
    const path = panel?.paths.find((entry) => entry.label === chosen) ?? null
    const projector = variant !== "dashboard"
    const grid = mainGridOf(panel?.fieldFormat ?? "upright")
    const wide = grid.cols > grid.rows
    const title = projector ? PANEL_TITLE_PROJECTOR : "font-semibold"
    const text = projector ? PANEL_TEXT_PROJECTOR : "text-muted-foreground"
    const note = projector ? PANEL_NOTE_PROJECTOR : "text-xs leading-relaxed text-muted-foreground"
    // before any run, or nobody with a regularly ended field: the specification's empty text
    if (!panel || (panel.persons === 0 && panel.cellMap.fields === 0)) return <p className={projector ? PANEL_TEXT_PROJECTOR : "text-sm text-muted-foreground"} data-ct-panel="empty">No complete search fields yet.</p>

    const map = panel.cellMap.fields > 0
        ? <CellMap targets={panel.cellMap.targets} hits={panel.cellMap.hits} grid={grid} fill={projector} />
        : <p className={text} data-ct-map-none="">For this summary, two regularly ended fields per person are needed.</p>
    const mapNote = <p className={cn(note, "shrink-0")}>Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.</p>
    // the deliberate choice: a list of the letters, "Choose" first
    const chooser = panel.paths.length > 0 && (
        <label className={cn("flex items-center gap-2", projector ? PANEL_TEXT_PROJECTOR : "text-sm")}>
            <span className="font-medium">Search path</span>
            <select
                value={chosen}
                onChange={(event) => setChosen(event.target.value)}
                className={projector
                    ? "h-11 min-w-[7rem] rounded-lg border border-slate-400 bg-white px-3 text-[clamp(0.9rem,1.9vmin,1.3rem)] text-slate-900 [color-scheme:light] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    : "h-11 min-w-[7rem] rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"}
                data-ct-path-select=""
            >
                <option value="">Choose</option>
                {panel.paths.map((entry) => <option key={entry.label} value={entry.label} data-ct-path-option={entry.label}>{entry.label}</option>)}
            </select>
        </label>
    )
    const fieldsOf = (chosenPath: CtPanelPath) => chosenPath.fields.map((entry, place) => {
        const shown = entry.layout ? panelFieldOf(entry.layout, entry.log, panel?.fieldFormat ?? "upright") : null
        return (
            <div key={`${chosenPath.label}-${place}`} className={cn("flex flex-col items-center", projector ? "min-h-0 gap-[0.8vmin]" : "gap-2")} data-ct-panel-field={place + 1}>
                {/* on the projector the player puts the field's name into its counter line */}
                {(!projector || !shown) && <p className={cn("shrink-0 font-medium", projector && PANEL_TEXT_PROJECTOR)}><span>Field </span>{place + 1}</p>}
                {shown
                    ? <PathPlayer key={`${chosenPath.label}-${place}`} cells={shown.cells} steps={shown.steps} missingSteps={0} large={false} testId={`${chosenPath.label}${place + 1}`} layoutMarked={shown.marked} grid={grid} showTimes={false} look={projector ? "projector" : "page"} title={projector ? <><span>Field </span>{place + 1}</> : undefined} />
                    : <p className={text}>This field did not end regularly.</p>}
            </div>
        )
    })
    const pathText = panel.paths.length === 0
        ? <p className={text} data-ct-paths-none="">Single search paths are offered from 3 persons with a regularly ended field.</p>
        : <p className={text} data-ct-path-none="">Choose a search path to show it. Nothing is shown before.</p>
    const footnote = panel.paths.length > 0 && (
        <>
            <p className={note}>The selection path shows the order of the selections, not eye movements.</p>
            {panel.pathsLeftOut > 0 && <p className={note} data-ct-paths-left-out={panel.pathsLeftOut}><span>Not offered (the list is capped): </span>{panel.pathsLeftOut}</p>}
        </>
    )

    if (projector) {
        // three columns: the cell map, field 1 and field 2 of the chosen path,
        // each as high as the box allows; the titles above, the notes below
        return (
            <div className="grid h-full min-h-0 grid-cols-3 grid-rows-[auto_minmax(0,1fr)_auto] gap-x-[3vmin] gap-y-[1.2vmin] text-slate-900" data-ct-panel="projector" data-ct-panel-path={path?.label ?? ""}>
                <p className={cn(title, "self-center")}>Cell map</p>
                <div className="col-span-2 flex flex-wrap items-center justify-between gap-x-[2vmin] gap-y-1">
                    <p className={title}>Search paths (anonymous)</p>
                    {chooser}
                </div>
                <div className="flex min-h-0 flex-col items-center gap-[1vmin]">
                    {panel.cellMap.fields > 0 ? <div className="flex min-h-0 w-full flex-1 justify-center">{map}</div> : map}
                    {panel.cellMap.fields > 0 && mapNote}
                </div>
                {path ? fieldsOf(path) : <div className="col-span-2">{pathText}</div>}
                <div className="col-span-2 col-start-2 space-y-0.5">{footnote}</div>
            </div>
        )
    }
    return (
        <div className={cn("grid gap-6 text-sm", wide ? "lg:grid-cols-[400px_minmax(0,1fr)]" : "lg:grid-cols-[240px_minmax(0,1fr)]")} data-ct-panel="dashboard" data-ct-panel-path={path?.label ?? ""}>
            <div className="flex flex-col gap-2">
                <p className={title}>Cell map</p>
                {map}
                {panel.cellMap.fields > 0 && mapNote}
            </div>
            <div className="flex min-w-0 flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <p className={title}>Search paths (anonymous)</p>
                    {chooser}
                </div>
                {path ? <div className="grid gap-4 sm:grid-cols-2">{fieldsOf(path)}</div> : pathText}
                {footnote}
            </div>
        </div>
    )
}

// a field of the panel: its cells, its classified steps (the scores' rules)
// and the layout's marks; the panel's logs carry no times (cancellationPanelData)
function panelFieldOf(layout: string, log: string, fieldFormat: CtFieldFormat): { cells: CtCellType[]; steps: CtFieldStep[]; marked: boolean[] } | null {
    const view = fieldViewOf({ f1End: "d", f1Layout: layout, f1Log: log, fieldFormat }, 1)
    return view.cells ? { cells: view.cells, steps: view.steps, marked: view.marked } : null
}

export const cancellationTask: TaskNode<CancellationTaskSettings, CtRecord, CancellationSummary> = {
    taskName: "cancellation_task",
    taskVersion: CANCELLATION_TASK_VERSION,
    displayName: "Cross Out the Circles",
    defaultConfig: { ...CT_DEFAULT_CONFIG },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    previewSize: CT_PREVIEW_SIZE,
    // after the reveal: the projector's panel and, on the dashboard, its disclosure (Lane Q2)
    ProjectorPanel: { label: "Cell map and search paths", labelKey: "pages.instructorSession.projector.taskPanel.cancellation_task", Component: PanelComp, dashboard: true },
    computeSummary: (records) => computeCancellationSummary(records),
    validateConfig: validateCancellationConfig
}
