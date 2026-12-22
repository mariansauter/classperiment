"use client"
// Visual foraging: feature and conjunction targets, shown to students as
// "Collect the Targets" (v0.31.0). A teaching version of the iPad foraging
// task of Kristjánsson, Jóhannesson and Thornton (2014, PLOS ONE 9(6):
// e100752). On a black field of 48 px cells (never scaled) every target is
// to be tapped or clicked as quickly as possible; a target disappears when
// pressed, the field ends by itself with the last target, and a press on a
// shape that is not a target ends the field at once. Two parts per person,
// the order and the target set from the server's counterbalance factors
// (drawn here on /try): the feature part (disks of four colours, two
// colours are targets) and the conjunction part (blue and yellow disks and
// squares, one colour-shape pair of each colour is a target). Each part:
// the screen with its targets, a practice field of 20 shapes (offered once
// more after a wrong press), then its scored fields of 60 shapes (4 by
// default, the setting), a field ended by a wrong press replaced at most
// twice. A scored field ends after 60 s at the latest (a practice field
// after 30 s) without a replacement. A hidden page or a change of the
// window width, the zoom, the pinch zoom, the orientation or the field ends
// the field as technically interrupted, without a replacement; another
// window in front is only counted. The first screen offers to skip the task
// (it needs a pointing device).
//
// Before each field the whole area (field and status line) is brought into
// view below the sticky header and checked (stageReveal); the shapes appear
// on the next frame (the onset), the guard and the time limit run from
// there. The onset of the first scored field marks the device for the
// session run (repeatMarker.ts). Fields, scoring and strings:
// visualForagingLogic.ts; numbers: taskMetadata.ts (VF_*).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { fitStageLayout } from "@/lib/taskRoom"
import { cn } from "@/lib/utils"
import { PracticeBadge } from "./practice"
import type { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import type { StageGeometryInterruption } from "./stageGuard"
import { stickyHeaderBottom, waitForAreaVisible } from "./stageReveal"
import { NO_VALUE } from "./summaryFormat"
import {
    validateVisualForagingConfig,
    VF_DEFAULT_CONFIG,
    VF_GENERATOR_VERSION,
    VF_GEOMETRY,
    VF_GEOMETRY_VERSION,
    VF_PARTS,
    VF_STAGE,
    VF_STRUCTURE,
    VF_TARGET_SETS,
    VF_TIMING,
    VISUAL_FORAGING_TASK_VERSION,
    type VfPart,
    type VfTargetSet,
    type VisualForagingSettings
} from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed, isSeed } from "./taskSequence"
import { useStageGuard } from "./useStageGuard"
import {
    computeVisualForagingSummary,
    isVfPart,
    isVfTarget,
    isVfTargetSet,
    otherVfPart,
    VF_MAIN_GRID,
    vfClampToField,
    vfColourCode,
    vfFieldOf,
    vfFieldSize,
    vfFieldViews,
    vfGridOf,
    vfItemCentre,
    vfLimitOf,
    vfLocatePress,
    vfLookOf,
    vfPartMean,
    type VfEnd,
    type VfEndRecord,
    type VfField,
    type VfFieldRecord,
    type VfFieldView,
    type VfInputMethod,
    type VfKind,
    type VfLook,
    type VfPress,
    type VfRecord,
    type VfStage,
    type VfStageLayout,
    type VfTechnical,
    type VisualForagingSummary
} from "./visualForagingLogic"
import { numberTag } from "../locale"

const TASK_NAME = "visual_foraging"

type Phase = "START" | "READY" | "FIELD" | "THANKS" | "COMPLETE"
// "hold": the field ended by a press and its empty surface stays for a moment
type Step = "reveal" | "search" | "hold"
// what the screen before a field says about the field before it
type Note = "practiceDone" | "practiceError" | "practiceErrorLast" | "practiceTimeout" | "practiceTechnical" | "error" | "errorLast" | "timeout" | "technical"

// keys that would scroll the page: never while a field is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])

function inputMethodOf(pointerType: string): VfInputMethod {
    if (pointerType === "touch") return "touch"
    if (pointerType === "pen") return "pen"
    return "mouse"
}

// the room the area keeps below the sticky header and above the bottom of
// the window when it is brought into view (half of VF_STAGE.chrome)
const AREA_SPARE_PX = VF_STAGE.chrome.height / 2

// --- the shapes ---------------------------------------------------------------------------

// a disk or a square in its colour, centred at cx, cy (field coordinates)
const Shape = ({ look, cx, cy, scale = 1 }: { look: VfLook; cx: number; cy: number; scale?: number }) => {
    const fill = vfColourCode(look.colour)
    if (look.shape === "disk") return <circle cx={cx} cy={cy} r={VF_GEOMETRY.DISK_RADIUS_PX * scale} fill={fill} />
    const side = VF_GEOMETRY.SQUARE_PX * scale
    return <rect x={cx - side / 2} y={cy - side / 2} width={side} height={side} fill={fill} />
}

// the name of a kind of shape as the legends say it
const LookName = ({ look }: { look: VfLook }) => {
    if (look.shape === "square") return look.colour === "blue" ? <span>blue squares</span> : <span>yellow squares</span>
    if (look.colour === "blue") return <span>blue disks</span>
    if (look.colour === "yellow") return <span>yellow disks</span>
    if (look.colour === "cyan") return <span>light blue disks</span>
    return <span>orange disks</span>
}

// one kind of shape on a black tile with its name
const LegendItem = ({ look }: { look: VfLook }) => (
    <span className="inline-flex items-center gap-2" data-vf-legend-look={`${look.colour}-${look.shape}`}>
        <svg width={36} height={36} viewBox="0 0 36 36" aria-hidden="true" focusable="false" className="shrink-0 rounded-md [forced-color-adjust:none]">
            <rect x={0} y={0} width={36} height={36} fill={VF_GEOMETRY.BACKGROUND} />
            <Shape look={look} cx={18} cy={18} />
        </svg>
        <LookName look={look} />
    </span>
)

// which shapes are collected and which are left, for a part and a target set
const TargetLegend = ({ part, set, className }: { part: VfPart; set: VfTargetSet; className?: string }) => (
    <div className={cn("flex flex-col items-start gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3 text-left text-sm shadow-sm", className)} data-vf-legend={part}>
        <div className="flex flex-col gap-1.5">
            <span className="font-semibold text-foreground">Collect these:</span>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-foreground">
                <LegendItem look={vfLookOf(part, set, "A")} />
                <LegendItem look={vfLookOf(part, set, "B")} />
            </div>
        </div>
        <div className="flex flex-col gap-1.5">
            <span className="font-semibold text-foreground">Leave these:</span>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-foreground/85">
                <LegendItem look={vfLookOf(part, set, "c")} />
                <LegendItem look={vfLookOf(part, set, "d")} />
            </div>
        </div>
    </div>
)

const InstructionsComp = ({ config }: { config: VisualForagingSettings }) => {
    const fields = validateVisualForagingConfig(config).fieldsPerCondition
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Collect the Targets</h3>
            <p>You see a black field with coloured shapes. Some of them are targets: tap or click every target as quickly as you can. A target disappears when you press it, and the field ends when no target is left.</p>
            <p>Be careful: a press on a shape that is not a target ends the field at once. The task has two parts; before each part a screen shows you which shapes are the targets.</p>
            <p>In a classroom session, the explanation and results appear after the instructor releases them.</p>
            <p className="mt-4 text-sm italic text-muted-foreground"><span>2 parts, each with 1 practice field and </span>{fields}<span> fields</span></p>
        </div>
    )
}

// the example on the instructions page and in the catalogue: a strip of a
// field with all the shapes of both parts, none marked as a target
export const VF_PREVIEW_SIZE = { width: 288, height: 96 }
const PREVIEW_LOOKS: readonly VfLook[] = [
    { shape: "disk", colour: "blue" }, { shape: "disk", colour: "orange" }, { shape: "square", colour: "yellow" }, { shape: "disk", colour: "cyan" }, { shape: "disk", colour: "yellow" }, { shape: "square", colour: "blue" },
    { shape: "disk", colour: "yellow" }, { shape: "square", colour: "blue" }, { shape: "disk", colour: "cyan" }, { shape: "disk", colour: "blue" }, { shape: "disk", colour: "orange" }, { shape: "square", colour: "yellow" }
]
const PREVIEW_OFFSETS: ReadonlyArray<readonly [number, number]> = [[-4, 3], [5, -6], [0, 6], [-6, -2], [4, 4], [2, -5], [6, 1], [-3, -4], [3, 5], [-5, 2], [1, -3], [-2, 6]]

const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center" style={{ minHeight: VF_PREVIEW_SIZE.height }} data-vf-preview="">
        <svg width={VF_PREVIEW_SIZE.width} height={VF_PREVIEW_SIZE.height} viewBox={`0 0 ${VF_PREVIEW_SIZE.width} ${VF_PREVIEW_SIZE.height}`} role="img" aria-label="Field of coloured shapes" className="max-w-full rounded-md [forced-color-adjust:none]">
            <rect x={0} y={0} width={VF_PREVIEW_SIZE.width} height={VF_PREVIEW_SIZE.height} fill={VF_GEOMETRY.BACKGROUND} />
            {PREVIEW_LOOKS.map((look, index) => (
                <Shape key={index} look={look} cx={24 + 48 * (index % 6) + PREVIEW_OFFSETS[index][0]} cy={24 + 48 * Math.floor(index / 6) + PREVIEW_OFFSETS[index][1]} />
            ))}
        </svg>
    </div>
)

// --- runner -------------------------------------------------------------------------------

interface CurrentField {
    part: VfPart
    stage: VfStage
    // the field's number within its part and stage, from 1 (the generator's number)
    fieldIndex: number
    replacement: boolean
    field: VfField
    layout: VfStageLayout
    // a new number for every field shown
    key: number
}

// what comes next: the field the screen's button starts
interface Next {
    part: VfPart
    stage: VfStage
    fieldIndex: number
    replacement: boolean
}

const RunnerComp = ({ config, assignment, runContext, onComplete }: { config: VisualForagingSettings; assignment?: Record<string, string>; runContext?: TaskRunContext; onComplete: (records: VfRecord[]) => void }) => {
    const locale = useLocale()
    const fieldsPerPart = validateVisualForagingConfig(config).fieldsPerCondition
    const [seed] = useState(drawSeed)
    // the server's counterbalance in a session, a draw on /try and on a page from before the design
    const [firstPart] = useState<VfPart>(() => (isVfPart(assignment?.firstPart) ? assignment.firstPart : VF_PARTS[Math.random() < 0.5 ? 0 : 1]))
    const [targetSet] = useState<VfTargetSet>(() => (isVfTargetSet(assignment?.targetSet) ? assignment.targetSet : VF_TARGET_SETS[Math.random() < 0.5 ? 0 : 1]))
    const parts = useMemo<readonly [VfPart, VfPart]>(() => [firstPart, otherVfPart(firstPart)], [firstPart])
    const markerKey = repeatMarkerKey(TASK_NAME, runContext)
    // a later run of this device in the same session run (/try has no marker)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))

    const [phase, setPhase] = useState<Phase>("START")
    const [step, setStep] = useState<Step | null>(null)
    const [current, setCurrent] = useState<CurrentField | null>(null)
    const [next, setNext] = useState<Next>(() => ({ part: firstPart, stage: "practice", fieldIndex: 1, replacement: false }))
    const [note, setNote] = useState<Note | null>(null)
    const [gone, setGone] = useState<boolean[]>([])
    const [fit, setFit] = useState<"checking" | VfStageLayout | "tooSmall">("checking")
    // the area could not be brought into view: the sentence on the screen before
    const [notVisible, setNotVisible] = useState(false)
    // the scored fields of the current part that are done (a field ended by a wrong press and replaced does not count)
    const [slotsDone, setSlotsDone] = useState(0)

    const recordsRef = useRef<VfRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<Step | null>(null)
    const currentRef = useRef<CurrentField | null>(null)
    const keyRef = useRef(0)
    const onsetRef = useRef<number | null>(null)
    const pressesRef = useRef<VfPress[]>([])
    const goneRef = useRef<Set<number>>(new Set())
    const targetsLeftRef = useRef(0)
    const outsideRunnerRef = useRef(0)
    const blurRef = useRef(0)
    const endedRef = useRef(true)
    const limitTimerRef = useRef<number | null>(null)
    const holdTimerRef = useRef<number | null>(null)
    // the replacements used and the scored fields done, per part
    const replacementsRef = useRef<Record<VfPart, number>>({ feature: 0, conjunction: 0 })
    const slotsRef = useRef<Record<VfPart, number>>({ feature: 0, conjunction: 0 })
    const runStartRef = useRef<number | null>(null)
    const viewportRef = useRef<string | null>(null)
    const armedAtRef = useRef(0)
    // the device is marked for the session run at the first scored field's onset
    const markedRef = useRef(false)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const areaRef = useRef<HTMLDivElement>(null)
    const fieldRef = useRef<HTMLDivElement>(null)
    const stimuliRef = useRef<SVGGElement>(null)
    const statusRef = useRef<HTMLDivElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))

    const go = useCallback((to: Phase) => {
        phaseRef.current = to
        if (to === "START" || to === "READY") armedAtRef.current = performance.now() + VF_TIMING.ARM_MS
        setPhase(to)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + VF_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const goStep = useCallback((to: Step | null) => {
        stepRef.current = to
        setStep(to)
    }, [])

    const clearLimit = useCallback(() => {
        if (limitTimerRef.current !== null) window.clearTimeout(limitTimerRef.current)
        limitTimerRef.current = null
    }, [])
    useEffect(() => clearLimit, [clearLimit])
    useEffect(() => () => {
        if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current)
    }, [])

    // the room before a field: the upright area, else the landscape one, else the sentence
    const measureFit = useCallback((): VfStageLayout | null => {
        const box = probeRef.current
        if (!box) return null
        return fitStageLayout(box.getBoundingClientRect().width, window.innerHeight - stickyHeaderBottom(), VF_STAGE)
    }, [])
    const fitEnabled = phase === "START" || phase === "READY"
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => setFit(measureFit() ?? "tooSmall")
        check()
        window.addEventListener("resize", check)
        return () => window.removeEventListener("resize", check)
    }, [fitEnabled, measureFit, phase])

    // the screen's button takes the focus once it can be used
    const screenButtonReady = fitEnabled && fit !== "tooSmall" && fit !== "checking"
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, next, screenButtonReady])

    const finish = useCallback((skipped: boolean) => {
        clearLimit()
        disarmGuard()
        const start = runStartRef.current
        const end: VfEndRecord = {
            kind: "end",
            skipped,
            seed,
            generatorVersion: VF_GENERATOR_VERSION,
            geometryVersion: VF_GEOMETRY_VERSION,
            firstPart,
            targetSet,
            fieldsPerPart,
            uiLanguage: locale,
            viewport: viewportRef.current,
            repeat,
            durationSec: start === null ? null : Number(((performance.now() - start) / 1000).toFixed(1))
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [clearLimit, disarmGuard, fieldsPerPart, firstPart, go, locale, repeat, seed, targetSet])

    const hideStimuli = useCallback(() => {
        stimuliRef.current?.setAttribute("visibility", "hidden")
    }, [])

    // what follows a field that has ended: the screen before the next field, or the closing line
    const afterField = useCallback((field: CurrentField, end: VfEnd) => {
        goStep(null)
        const part = field.part
        const secondPart = part !== parts[0]
        if (field.stage === "practice") {
            // one more practice field after a wrong press in the first one
            if (end === "error" && field.fieldIndex < VF_STRUCTURE.PRACTICE_ATTEMPTS) {
                setNote("practiceError")
                setNext({ part, stage: "practice", fieldIndex: field.fieldIndex + 1, replacement: false })
                go("READY")
                return
            }
            // the practice is over: the frame's label goes off now
            reportPracticeEnded()
            setNote(end === "error" ? "practiceErrorLast" : end === "timeout" ? "practiceTimeout" : end === "technical" ? "practiceTechnical" : "practiceDone")
            setNext({ part, stage: "main", fieldIndex: 1, replacement: false })
            go("READY")
            return
        }
        // a field ended by a wrong press is replaced while the part has a replacement left
        const replaced = end === "error" && replacementsRef.current[part] < VF_STRUCTURE.REPLACEMENTS_MAX
        if (replaced) replacementsRef.current[part] += 1
        else slotsRef.current[part] += 1
        const done = slotsRef.current[part]
        setSlotsDone(done)
        reportTaskProgress((secondPart ? fieldsPerPart : 0) + done, 2 * fieldsPerPart)
        const fieldNote: Note | null = end === "error" ? (replaced ? "error" : "errorLast") : end === "timeout" ? "timeout" : end === "technical" ? "technical" : null
        setNote(fieldNote)
        if (done < fieldsPerPart) {
            setNext({ part, stage: "main", fieldIndex: field.fieldIndex + 1, replacement: replaced })
            go("READY")
            return
        }
        if (!secondPart) {
            setSlotsDone(0)
            setNext({ part: parts[1], stage: "practice", fieldIndex: 1, replacement: false })
            go("READY")
            return
        }
        go("THANKS")
    }, [fieldsPerPart, go, goStep, parts])

    // A field ends: the last target, a wrong press, the time limit or an interruption
    const endField = useCallback((end: VfEnd, technical: VfTechnical | null = null, atMs?: number) => {
        const field = currentRef.current
        if (!field || endedRef.current) return
        endedRef.current = true
        clearLimit()
        disarmGuard()
        hideStimuli()
        const onset = onsetRef.current
        const record: VfFieldRecord = {
            kind: "field",
            stage: field.stage,
            isPractice: field.stage === "practice",
            part: field.part,
            fieldIndex: field.fieldIndex,
            replacement: field.replacement,
            end,
            technical: end === "technical" ? technical : null,
            durationMs: end === "complete" && onset !== null ? Math.max(0, Math.round((atMs ?? performance.now()) - onset)) : null,
            presses: [...pressesRef.current],
            outsideRunner: outsideRunnerRef.current,
            blurCount: blurRef.current,
            stageLayout: field.layout,
            devicePixelRatio: Number.isFinite(window.devicePixelRatio) ? Number(window.devicePixelRatio.toFixed(3)) : null,
            timestampIso: new Date().toISOString()
        }
        recordsRef.current = [...recordsRef.current, record]
        // A press ended the field: its empty surface stays for HOLD_MS and takes
        // the click that follows the press; the next screen comes after that
        if (end === "complete" || end === "error") {
            goStep("hold")
            holdTimerRef.current = window.setTimeout(() => {
                holdTimerRef.current = null
                afterField(field, end)
            }, VF_TIMING.HOLD_MS)
            return
        }
        afterField(field, end)
    }, [afterField, clearLimit, disarmGuard, goStep, hideStimuli])

    // the stage guard's report (from the onset to the end of the field)
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        if (phaseRef.current !== "FIELD" || stepRef.current !== "search") return
        endField("technical", reason)
    }, [endField])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // a field begins: laid out with an empty black surface, brought into view
    // and checked, then its shapes appear (the effect below)
    const beginField = (from: Next) => {
        const layout = measureFit()
        if (!layout) {
            setFit("tooSmall")
            return
        }
        keyRef.current += 1
        const field: CurrentField = { ...from, field: vfFieldOf(seed, from.part, from.stage, from.fieldIndex), layout, key: keyRef.current }
        currentRef.current = field
        pressesRef.current = []
        goneRef.current = new Set()
        targetsLeftRef.current = field.field.kinds.filter(isVfTarget).length
        outsideRunnerRef.current = 0
        blurRef.current = 0
        onsetRef.current = null
        endedRef.current = false
        if (from.stage === "main" && viewportRef.current === null) viewportRef.current = `${Math.round(window.innerWidth)}x${Math.round(window.innerHeight)}`
        setGone(field.field.kinds.map(() => false))
        setCurrent(field)
        setNotVisible(false)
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
            // not completely in view: back to the screen before, with the
            // sentence (nothing was shown, nothing is recorded; the same field follows)
            endedRef.current = true
            currentRef.current = null
            setCurrent(null)
            goStep(null)
            setNotVisible(true)
            go("READY")
        }
        // the shapes appear on the next frame; from here the guard and the time limit run
        const onsetFrame = () => {
            frame = window.requestAnimationFrame(() => {
                if (cancelled || phaseRef.current !== "FIELD" || stepRef.current !== "reveal") return
                const surface = fieldRef.current
                if (!surface) return
                stimuliRef.current?.setAttribute("visibility", "visible")
                const onset = performance.now()
                onsetRef.current = onset
                if (field.stage === "main" && !markedRef.current) {
                    markedRef.current = true
                    setRepeatMarker(markerKey)
                }
                surface.focus({ preventScroll: true })
                armGuard({ element: surface, orientation: true })
                goStep("search")
                const limit = vfLimitOf(field.stage)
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
        void waitForAreaVisible(area, { also: [fieldRef.current, statusRef.current], gapPx: AREA_SPARE_PX }).then((visible) => {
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

    // the closing line, then the run's end
    useEffect(() => {
        if (phase !== "THANKS") return
        const timer = window.setTimeout(() => finish(false), VF_TIMING.THANKS_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase])

    // --- the presses ----------------------------------------------------------------------

    // Every new primary press on the field: on a target it is collected (the
    // last one ends the field), on another shape the field ends, beside the
    // shapes it is counted. pointermove is never used, so dragging collects nothing.
    const onFieldPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (phaseRef.current !== "FIELD") return
        event.preventDefault()
        const field = currentRef.current
        const onset = onsetRef.current
        if (stepRef.current !== "search" || endedRef.current || !field || onset === null) return
        // another mouse button or a pen's barrel button never collects
        if (event.button !== 0) return
        const at = event.nativeEvent.timeStamp
        if (at - onset >= vfLimitOf(field.stage)) {
            endField("timeout")
            return
        }
        const surface = fieldRef.current
        if (!surface) return
        const rect = surface.getBoundingClientRect()
        const grid = vfGridOf(field.stage)
        const point = vfClampToField(event.clientX - rect.left, event.clientY - rect.top, grid)
        const cell = vfLocatePress(point.x, point.y, field.field, grid, goneRef.current)
        const kind: VfKind | null = cell === null ? null : field.field.kinds[cell]
        pressesRef.current.push({ x: Math.round(point.x), y: Math.round(point.y), cell, kind, tMs: Math.max(0, at - onset), method: inputMethodOf(event.pointerType) })
        if (cell === null || kind === null) return
        if (!isVfTarget(kind)) {
            endField("error")
            return
        }
        goneRef.current.add(cell)
        targetsLeftRef.current -= 1
        if (targetsLeftRef.current <= 0) {
            endField("complete", null, at)
            return
        }
        setGone((now) => now.map((value, index) => value || index === cell))
    }

    // presses elsewhere on the runner while a field is on screen: counted
    const onRootPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (phaseRef.current !== "FIELD" || stepRef.current !== "search") return
        if (fieldRef.current?.contains(event.target as Node)) return
        outsideRunnerRef.current += 1
    }

    const onRootKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (phaseRef.current !== "FIELD" || !SCROLL_KEYS.has(event.key)) return
        event.preventDefault()
    }

    // --- the buttons of the screens -------------------------------------------------------

    const onStart = () => {
        if (!isArmed() || fit === "tooSmall" || fit === "checking") return
        runStartRef.current = performance.now()
        reportTaskProgress(0, 2 * fieldsPerPart)
        go("READY")
    }
    const onBegin = () => {
        if (!isArmed() || fit === "tooSmall" || fit === "checking") return
        beginField(next)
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
    const grid = field ? vfGridOf(field.stage) : null
    const size = grid ? vfFieldSize(grid) : null
    const landscape = field?.layout === "landscape"
    const tooSmall = fitEnabled && fit === "tooSmall"
    const blocked = fitEnabled && (fit === "tooSmall" || fit === "checking")
    const partNumber = next.part === parts[0] ? 1 : 2
    // the first screen of a part: its targets are new
    const partIntro = next.stage === "practice" && next.fieldIndex === 1
    const firstMain = next.stage === "main" && next.fieldIndex === 1
    // the targets are shown again before a practice field, before the first
    // scored field and after a wrong press
    const showLegend = next.stage === "practice" || firstMain || note === "error" || note === "errorLast"

    const skipButton = (
        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-vf-skip="">Skip task</Button>
    )
    const roomLine = (tooSmall || (notVisible && phase === "READY")) && (
        <p role="alert" className="max-w-md rounded-2xl border border-border/80 bg-card px-4 py-3 text-sm font-medium text-foreground shadow-sm" data-vf-room="">The whole field must be visible. Enlarge the window or turn your device.</p>
    )

    const statusLine = field && (
        <div ref={statusRef} className={cn("flex h-5 items-center text-sm font-medium text-muted-foreground", landscape ? "w-[140px]" : "w-full justify-center")} data-vf-status="">
            {field.stage === "practice"
                ? <span>Practice</span>
                // one inline run: a flex item would drop the spaces at its edges
                : <span><span>Field </span>{Math.min(fieldsPerPart, slotsDone + 1)}<span> of </span>{fieldsPerPart}</span>}
        </div>
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), as the cancellation task
        // does, so a 320 px window offers the 288 px field
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl touch-manipulation flex-col items-center gap-4 sm:mx-0 sm:w-full"
            onPointerDown={onRootPointerDown}
            onKeyDown={onRootKeyDown}
            data-vf-phase={phase}
            data-vf-step={step ?? ""}
            data-vf-part={field?.part ?? (phase === "READY" ? next.part : undefined)}
            data-vf-stage={field?.stage ?? (phase === "READY" ? next.stage : undefined)}
            data-vf-field={field ? field.fieldIndex : undefined}
            data-vf-layout={field?.layout}
            data-vf-fit={fitEnabled ? fit : undefined}
            data-vf-seed={seed}
            data-vf-first-part={firstPart}
            data-vf-target-set={targetSet}
            data-vf-note={phase === "READY" ? note ?? "" : undefined}
            data-vf-repeat={repeat ? "true" : undefined}
        >
            {field?.stage === "practice" && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center">
                    <p className="text-lg font-semibold">For this task you need a mouse, a touchpad, a pen or a touchscreen.</p>
                    <p className="text-sm leading-relaxed text-foreground/85">
                        <span>The task has two parts. Each part starts with a practice field with 20 shapes, then </span>{fieldsPerPart}<span> fields with 60 shapes each follow. Collect every target as quickly as you can; a press on any other shape ends the field.</span>
                    </p>
                    {roomLine}
                    <div className="flex flex-wrap justify-center gap-3">
                        {!tooSmall && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={blocked} onKeyDown={ignoreRepeat} onClick={onStart} data-vf-start="">Start</Button>}
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "READY" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-vf-ready={next.stage} data-vf-ready-field={next.fieldIndex}>
                    {note === "practiceDone" && <p role="status" className="text-base font-semibold text-foreground">Practice done.</p>}
                    {note === "practiceError" && <p role="status" className="text-base font-semibold text-foreground">That was not a target, so the practice field ended. Look at the targets again and practise once more.</p>}
                    {note === "practiceErrorLast" && <p role="status" className="text-base font-semibold text-foreground">That was not a target, so the practice field ended. Look at the targets again before you go on.</p>}
                    {note === "practiceTimeout" && <p role="status" className="text-base font-semibold text-foreground">The time for the practice field is up.</p>}
                    {note === "practiceTechnical" && <p role="status" className="text-base font-semibold text-foreground">The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on.</p>}
                    {note === "error" && <p role="status" className="text-base font-semibold text-foreground">That was not a target, so the field ended. A new field replaces it.</p>}
                    {note === "errorLast" && <p role="status" className="text-base font-semibold text-foreground">That was not a target, so the field ended.</p>}
                    {note === "timeout" && <p role="status" className="text-base font-semibold text-foreground">The time for this field is up.</p>}
                    {note === "technical" && <p role="status" className="text-base font-semibold text-foreground">This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.</p>}

                    {partIntro && (
                        <p className="text-lg font-semibold" data-vf-part-intro={partNumber}>
                            {partNumber === 1 ? <span>Part 1 of 2</span> : <span>Part 2 of 2: the targets change</span>}
                        </p>
                    )}
                    {showLegend && <TargetLegend part={next.part} set={targetSet} />}
                    {partIntro && <p className="text-sm leading-relaxed text-foreground/85">Tap or click every target as quickly as you can. A target disappears when you press it. A press on any other shape ends the field.</p>}
                    {next.stage === "practice" && next.fieldIndex === 1 && <p className="text-sm leading-relaxed text-foreground/85">First a practice field with 20 shapes.</p>}
                    {firstMain && (
                        <p className="text-sm leading-relaxed text-foreground/85">
                            <span>Now </span>{fieldsPerPart}<span> fields with 60 shapes each follow. A press on a shape that is not a target ends the field.</span>
                        </p>
                    )}
                    {next.stage === "main" && !firstMain && (
                        <p className="text-sm font-medium text-muted-foreground" data-vf-next-field="">
                            <span>Field </span>{Math.min(fieldsPerPart, slotsDone + 1)}<span> of </span>{fieldsPerPart}
                        </p>
                    )}
                    {roomLine}
                    <div className="flex flex-wrap justify-center gap-3">
                        {!tooSmall && (
                            <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={blocked} onKeyDown={ignoreRepeat} onClick={onBegin} data-vf-begin="">
                                {next.stage === "practice" ? (next.fieldIndex === 1 ? "Start practice" : "Practise again") : firstMain ? "Start" : "Next field"}
                            </Button>
                        )}
                        {skipButton}
                    </div>
                </div>
            )}

            {field && size && grid && (
                <div
                    ref={areaRef}
                    // the reveal (waitForAreaVisible) keeps the area below the sticky app header and 3 px above the bottom
                    className={cn("flex", landscape ? "flex-row items-start gap-3" : "flex-col items-center gap-1.5")}
                    data-vf-area=""
                >
                    {/* the field: fixed CSS pixels, its colours never follow the theme */}
                    <div
                        ref={fieldRef}
                        role="group"
                        aria-label="Field of coloured shapes"
                        tabIndex={-1}
                        className="relative shrink-0 cursor-pointer touch-none select-none outline-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] [forced-color-adjust:none]"
                        style={{ width: size.width, height: size.height, background: VF_GEOMETRY.BACKGROUND }}
                        onPointerDown={onFieldPointerDown}
                        onContextMenu={(event) => event.preventDefault()}
                        data-vf-surface=""
                        data-vf-cols={grid.cols}
                        data-vf-rows={grid.rows}
                    >
                        <svg width={size.width} height={size.height} viewBox={`0 0 ${size.width} ${size.height}`} className="pointer-events-none block" aria-hidden="true" focusable="false">
                            <g ref={stimuliRef} visibility="hidden" data-vf-layer="stimuli">
                                {field.field.kinds.map((kind, index) => {
                                    if (gone[index]) return null
                                    const centre = vfItemCentre(field.field, index, grid)
                                    return (
                                        <g key={index} data-vf-item={index} data-vf-kind={kind} data-vf-x={centre.x} data-vf-y={centre.y}>
                                            <Shape look={vfLookOf(field.part, targetSet, kind)} cx={centre.x} cy={centre.y} />
                                        </g>
                                    )
                                })}
                            </g>
                        </svg>
                    </div>
                    {statusLine}
                </div>
            )}

            {phase === "THANKS" && (
                <div className="flex max-w-xl flex-col items-center gap-3 px-2 text-center">
                    {note === "errorLast" && <p role="status" className="text-base font-semibold text-foreground">That was not a target, so the field ended.</p>}
                    {note === "timeout" && <p role="status" className="text-base font-semibold text-foreground">The time for this field is up.</p>}
                    <p role="status" className="text-lg font-semibold">Done. Thank you.</p>
                </div>
            )}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-vf-probe="" />}
        </div>
    )
}

// --- the result view ----------------------------------------------------------------------

function decimalText(value: number | null, locale: string, digits = 1): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    return new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)
}

function wholeText(value: number | null, locale: string): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 0 }).format(value)
}

const PATH_SCALE = 0.5

// One complete field with the way from target to target: the targets as
// they looked, a line through them in the order of the presses, a ring
// around the first one. The other shapes are left out, as in the source's
// path figures.
const PathFigure = ({ part, set, field, view }: { part: VfPart; set: VfTargetSet; field: VfField; view: VfFieldView }) => {
    const size = vfFieldSize(VF_MAIN_GRID)
    const centres = view.cells.map((cell) => vfItemCentre(field, cell, VF_MAIN_GRID))
    return (
        <figure className="flex flex-col items-center gap-1" data-vf-path={`${part}-${view.fieldIndex}`} data-vf-path-runs={view.runs ?? ""}>
            <svg width={size.width * PATH_SCALE} height={size.height * PATH_SCALE} viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true" focusable="false" className="block rounded-md [forced-color-adjust:none]">
                <rect x={0} y={0} width={size.width} height={size.height} fill={VF_GEOMETRY.BACKGROUND} />
                {centres.length > 1 && <polyline points={centres.map((centre) => `${centre.x},${centre.y}`).join(" ")} fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={2} strokeLinejoin="round" />}
                {view.cells.map((cell, index) => (
                    <Shape key={cell} look={vfLookOf(part, set, field.kinds[cell])} cx={centres[index].x} cy={centres[index].y} />
                ))}
                {centres.length > 0 && <circle cx={centres[0].x} cy={centres[0].y} r={19} fill="none" stroke="#FFFFFF" strokeWidth={3} />}
            </svg>
            <figcaption className="text-xs tabular-nums text-foreground/85">
                <span>Field </span>{view.fieldIndex}<span>: </span>{view.runs ?? NO_VALUE}<span> runs</span>
            </figcaption>
        </figure>
    )
}

const PartResult = ({ summary, part, drawable }: { summary: VisualForagingSummary; part: VfPart; drawable: boolean }) => {
    const locale = useLocale()
    const record = summary as unknown as Record<string, unknown>
    const views = vfFieldViews(record, part)
    const complete = views.filter((view) => view.complete)
    const errors = views.filter((view) => view.end === "e").length
    const set = summary.targetSet
    const seed = summary.seed
    const meanTime = vfPartMean(record, part, "MeanTimeMs")
    return (
        <section className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card/60 p-3" data-vf-part-result={part} data-vf-part-complete={complete.length}>
            <h4 className="text-sm font-semibold">{part === "feature" ? "Targets by colour" : "Targets by colour and shape"}</h4>
            {views.length === 0 && <p className="text-sm text-muted-foreground">This part was not reached.</p>}
            {views.length > 0 && (
                <>
                    {set !== null && (
                        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-foreground/85" data-vf-result-targets={part}>
                            <LegendItem look={vfLookOf(part, set, "A")} />
                            <LegendItem look={vfLookOf(part, set, "B")} />
                        </div>
                    )}
                    <SummaryGrid>
                        <SummaryTile label="Runs per field" value={decimalText(vfPartMean(record, part, "MeanRuns"), locale)} sub={<span>mean of the complete fields</span>} emphasis />
                        <SummaryTile label="Time per field" value={decimalText(meanTime === null ? null : meanTime / 1000, locale)} unit="s" />
                        <SummaryTile label="Way per field" value={wholeText(vfPartMean(record, part, "MeanPathPx"), locale)} unit="px" sub={<span>from target to target</span>} />
                        <SummaryTile label="Complete fields" value={complete.length} sub={<span><span>of </span>{views.length}<span> · ended by a wrong press: </span>{errors}</span>} />
                    </SummaryGrid>
                    {complete.length < VF_STRUCTURE.MIN_COMPLETE && <p className="text-sm text-foreground/85">Fewer than 2 fields of this part were completed, so it has no mean.</p>}
                    {drawable && set !== null && seed !== null && complete.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-3" data-vf-paths={part}>
                            {complete.map((view) => <PathFigure key={view.fieldIndex} part={part} set={set} field={vfFieldOf(seed, part, "main", view.fieldIndex)} view={view} />)}
                        </div>
                    )}
                </>
            )}
        </section>
    )
}

const SummaryComp = ({ summary }: { summary: VisualForagingSummary }) => {
    const locale = useLocale()
    const record = summary as unknown as Record<string, unknown>
    const feature = vfPartMean(record, "feature", "MeanRuns")
    const conjunction = vfPartMean(record, "conjunction", "MeanRuns")
    const both = feature !== null && conjunction !== null
    // the fields can be drawn again from the seed while the generator and the geometry are this version's
    const drawable = isSeed(summary.seed) && summary.generatorVersion === VF_GENERATOR_VERSION && summary.geometryVersion === VF_GEOMETRY_VERSION
    const order: readonly VfPart[] = summary.firstPart === "conjunction" ? ["conjunction", "feature"] : ["feature", "conjunction"]
    return (
        <div className="space-y-4" data-vf-summary={both ? "both" : "partial"}>
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Visual foraging</p>
            {summary.skipped ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-vf-personal="skipped">You skipped the task. Your participation is counted.</p>
            ) : (
                <>
                    {summary.repeat && (
                        <p className="text-sm font-medium leading-relaxed text-foreground" data-vf-personal="repeat">This run follows an earlier start on this device. It is counted apart and is not part of the class results.</p>
                    )}
                    {both && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-vf-personal="both">
                            <span>Your runs per field:</span>{" "}<strong className="tabular-nums">{decimalText(feature, locale)}</strong>{" "}<span>with targets by colour and</span>{" "}<strong className="tabular-nums">{decimalText(conjunction, locale)}</strong>{" "}<span>with targets by colour and shape.</span>
                        </p>
                    )}
                    {!both && (
                        <p className="text-sm leading-relaxed text-foreground/85" data-vf-personal="partial">The two parts can be compared only with at least 2 complete fields in each part.</p>
                    )}
                    <p className="text-sm leading-relaxed text-foreground/85">A run is a series of presses on the same kind of target. A field with 30 targets has between 2 and 30 runs; taking the two kinds in a random order gives about 16.</p>
                    <div className="grid gap-4 lg:grid-cols-2">
                        {order.map((part) => <PartResult key={part} summary={summary} part={part} drawable={drawable} />)}
                    </div>
                    {drawable && <p className="text-xs leading-relaxed text-muted-foreground">The pictures show your complete fields with the targets only. The line follows the order of your presses, the ring marks the first target. It shows the order of the presses, not your eye movements.</p>}
                </>
            )}
        </div>
    )
}

export const visualForagingTask: TaskNode<VisualForagingSettings, VfRecord, VisualForagingSummary> = {
    taskName: "visual_foraging",
    taskVersion: VISUAL_FORAGING_TASK_VERSION,
    displayName: "Collect the Targets",
    defaultConfig: { ...VF_DEFAULT_CONFIG },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    previewSize: VF_PREVIEW_SIZE,
    computeSummary: (records) => computeVisualForagingSummary(records),
    validateConfig: validateVisualForagingConfig
}

