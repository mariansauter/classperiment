"use client"
// Counting Bounces (counting_bounces, v0.20.4), shown to instructors as
// "Inattentional blindness: the unexpected cross": four white and four black
// L and T shapes move on kinked paths in a fixed 320 x 320 CSS px grey field
// (#767676, a 2-px border) and bounce off its edges; the student silently
// counts how often the shapes of one colour touch the edge (countedColour,
// assigned by the server in random blocks of two; /try draws it). Four
// rounds, each started with a button: 1,000 ms still, then 15,000 ms of
// motion. After rounds 1 and 2 the student types the number and the next
// ready screen names the correct one. In round 3 a black cross moves
// horizontally through the middle (motion time 5,000-10,000 ms, the run's
// direction), unannounced; after the round-3 number: "anything new?" (yes /
// no), then the shape among four symbols of equal area. Round 4 shows the
// cross again without counting; then what was seen and the question on prior
// knowledge; the closing line; the records after 1.5 s.
//
// Presentation: before every round the field and the status line are
// scrolled fully into view (stageReveal); the stage guard (field and
// orientation) runs from the still frame to the end of the motion. An
// interruption in rounds 1, 2, 4 and in round 3 before the cross's first
// frame returns to the round's ready screen and restarts the same plan; in
// round 3 after that frame the round ends, the run continues with the
// questions and leaves the comparison (round3Disturbed). A frame gap over
// 500 ms touching the cross's window in round 3 disturbs it too (stall, no
// notice). The cross's first frame in round 3 sets the session run's repeat
// marker and the device's material marker (a year, also on /try); both are
// read when the runner mounts. The material marker is also set by round 4's
// cross after a round 3 that painted none and by the own result, which shows
// the cross. "End task" (EndTaskControl) on every screen; during a round its
// dialog opens after the round, and the abort record keeps the phase of the
// press (round1-round4). Generator, records and
// scoring: countingBouncesLogic.ts; texts: countingBouncesMaterials.ts; the
// field and the replay: countingBouncesField.tsx; numbers: taskMetadata.ts (CB_*).

import React, { useCallback, useEffect, useId, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cleanedFieldHandlers, isComposingKey } from "@/lib/composition"
import { typedDigits } from "@/lib/locale/halfWidth"
import { fitStageLayout } from "@/lib/taskRoom"
import { cn } from "@/lib/utils"
import { ChoiceCards, type ChoiceCardOption } from "./ChoiceCards"
import { CbFieldSvg, CbGlyph, CbReplay, cbColourHex, cbOtherColour, startCbRound, type CbFieldElements, type CbRoundDriver, type CbRoundLog } from "./countingBouncesField"
import {
    CB_ABORT_PHASES,
    buildCbPlan,
    computeCountingBouncesSummary,
    isCbColour,
    isCbDirection,
    isCbShapeAnswer,
    type CbAbortPhase,
    type CbDisturbReason,
    type CbQuestionId,
    type CbRecord,
    type CbRound,
    type CbRoundStatus,
    type CountingBouncesSummary
} from "./countingBouncesLogic"
import {
    CB_MATERIALS,
    CB_SYMBOL_CIRCLE,
    CB_SYMBOL_RECTS,
    CB_SYMBOL_TRIANGLE,
    cbLanguage,
    getCbMaterial,
    type CbColour,
    type CbFamiliarityAnswer,
    type CbInterruption,
    type CbLanguage,
    type CbMaterial,
    type CbReportAnswer,
    type CbSeenAnswer,
    type CbShapeAnswer
} from "./countingBouncesMaterials"
import { EndTaskControl, isEndTaskTarget, useEndTask } from "./EndTaskControl"
import type { TaskNode } from "./registry"
import { hasRepeatMarker, materialMarkerKey, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { waitForAreaVisible } from "./stageReveal"
import type { StageGeometryInterruption } from "./stageGuard"
import { CB_DEMO_SEED, CB_GENERATOR_VERSION, CB_GEOMETRY, CB_MATERIAL_VERSION, CB_STAGE, CB_STRUCTURE, CB_TIMING, COUNTING_BOUNCES_TASK_VERSION, type CountingBouncesSettings } from "./taskMetadata"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed, isSeed } from "./taskSequence"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useStageGuard } from "./useStageGuard"

export type { CbRecord, CountingBouncesSummary } from "./countingBouncesLogic"

const FIELD = CB_GEOMETRY.FIELD_PX
const BORDER = CB_GEOMETRY.BORDER_PX

type Phase = "start" | "ready" | "round" | "count" | "interrupted" | "report3" | "shape3" | "seen4" | "familiarity" | "done" | "complete"
// the line under the field on a ready screen
type ReadyLine =
    | { kind: "feedback"; round: number; count: number; trueCount: number }
    | { kind: "announce" }
    | { kind: "interrupted"; reason: CbInterruption }
    | null

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["start", "ready", "count", "interrupted", "report3", "shape3", "seen4", "familiarity"])
// keys that would scroll the page: never while a round runs
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])

const nowIso = () => new Date().toISOString()

// --- the answer symbols ---------------------------------------------------------------

const ShapeSymbol = ({ shape }: { shape: CbShapeAnswer }) => {
    const size = CB_GEOMETRY.SYMBOL_PX
    return (
        <svg className="block shrink-0" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" data-cb-symbol={shape}>
            {shape === "cross" || shape === "letterE"
                ? CB_SYMBOL_RECTS[shape].map((rect, index) => <rect key={index} x={rect.x} y={rect.y} width={rect.width} height={rect.height} fill="currentColor" />)
                : shape === "circle"
                    ? <circle cx={CB_SYMBOL_CIRCLE.cx} cy={CB_SYMBOL_CIRCLE.cy} r={CB_SYMBOL_CIRCLE.r} fill="currentColor" />
                    : <polygon points={CB_SYMBOL_TRIANGLE.map(([x, y]) => `${x},${y}`).join(" ")} fill="currentColor" />}
        </svg>
    )
}

// --- instructions and preview -----------------------------------------------------------

// the specification's introduction (German: verbatim, lower-case du); it
// names no colour, nothing about the cross and no later explanation
const InstructionsComp = () => (
    <div className="space-y-4" data-cb-instructions="">
        <h3 className="border-b pb-2 text-lg font-bold">Counting Bounces</h3>
        <p>You will see a grey field with white and black shapes that move along changing paths and bounce off the edges of the field. Silently count how often the shapes of your colour touch the edge – which colour you count is shown before the first round. After the round, you type in your number. There are four short rounds and a few short questions. Please work on your own and in silence, look only at your own screen, stay on this page until the end and talk about the task only once everyone has finished.</p>
        <div className="mt-4 flex justify-center gap-8 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
            <div className="space-y-2 text-center">
                <div className="border-b border-primary/20 pb-1 font-bold">How to answer</div>
                <div className="mt-2 text-sm">During a round you do not press anything: watch the field and count in your head. Then type in your number and tap or click ‘Next’.</div>
            </div>
        </div>
        <p className="text-sm italic text-muted-foreground">Rounds: 4, about 16 seconds each</p>
    </div>
)

// a smaller, still field (160 x 160 CSS px, shapes 12 px) with two white and
// two black shapes and no cross
const PREVIEW_SHAPES: ReadonlyArray<{ kind: "L" | "T"; colour: CbColour; x: number; y: number }> = [
    { kind: "L", colour: "white", x: 26, y: 30 },
    { kind: "T", colour: "white", x: 104, y: 92 },
    { kind: "T", colour: "black", x: 38, y: 118 },
    { kind: "L", colour: "black", x: 120, y: 24 }
]

const PreviewComp = () => {
    const size = CB_GEOMETRY.PREVIEW_PX
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3" data-cb-preview="">
            <div className="box-content [forced-color-adjust:none]" style={{ width: size, height: size, border: `1px solid ${CB_GEOMETRY.BORDER_COLOUR}` }} aria-hidden="true">
                <svg className="block" width={size} height={size} viewBox={`0 0 ${size} ${size}`} focusable="false">
                    <rect x={0} y={0} width={size} height={size} fill={CB_GEOMETRY.FIELD_COLOUR} />
                    {PREVIEW_SHAPES.map((shape, index) => (
                        <g key={index} transform={`translate(${shape.x} ${shape.y})`}>
                            <CbGlyph kind={shape.kind} fill={cbColourHex(shape.colour)} size={CB_GEOMETRY.PREVIEW_SHAPE_PX} />
                        </g>
                    ))}
                </svg>
            </div>
            <div className="text-sm text-muted-foreground">Example: the field with the shapes</div>
        </div>
    )
}

// --- runner pieces -----------------------------------------------------------------------

// a grey box with the L and the T of one colour and its label
const SampleBox = ({ colour, label }: { colour: CbColour; label: string }) => (
    <div className="flex flex-col items-center gap-1.5" data-cb-sample={colour}>
        <div className="flex items-center justify-center gap-2 [forced-color-adjust:none]" style={{ width: CB_GEOMETRY.SAMPLE_WIDTH_PX, height: CB_GEOMETRY.SAMPLE_HEIGHT_PX, background: CB_GEOMETRY.FIELD_COLOUR }} aria-hidden="true">
            {(["L", "T"] as const).map((kind) => (
                <svg key={kind} className="block" width={CB_GEOMETRY.SHAPE_PX} height={CB_GEOMETRY.SHAPE_PX} viewBox="0 0 24 24" focusable="false">
                    <CbGlyph kind={kind} fill={cbColourHex(colour)} />
                </svg>
            ))}
        </div>
        <span className="text-sm font-medium">{label}</span>
    </div>
)

// One question page: the heading (it takes the focus), the question, the
// radio cards (nothing preselected), "Save answer" (locked until a choice)
// and "Skip this question"; cards and buttons answer 300 ms after the page
// appears; the page ends once. A page that appears with the end dialog
// already open ("End task" pressed during round 4: the dialog opens together
// with the question after it) neither scrolls nor takes the focus; both stay
// with the dialog
function QuestionPage<T extends string>({ id, heading, question, options, layout, saveLabel, skipLabel, disabled, endStateRef, onDone }: {
    id: CbQuestionId
    heading: string
    question: string
    options: ReadonlyArray<ChoiceCardOption<T>>
    saveLabel: string
    skipLabel: string
    layout: "stack" | "responsive"
    // the end dialog is open
    disabled: boolean
    // the end control's state, read when the page appears
    endStateRef: { readonly current: { readonly open: boolean } }
    onDone: (answer: T | "skipped", ms: number) => void
}) {
    const idBase = useId()
    const questionId = `${idBase}-question`
    const [choice, setChoice] = useState<T | null>(null)
    const [done, setDone] = useState(false)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const shownAtRef = useRef(0)
    const armedRef = useRef(false)
    const doneRef = useRef(false)

    useEffect(() => {
        shownAtRef.current = performance.now()
        if (!endStateRef.current.open) {
            if (window.scrollY > 0) window.scrollTo(0, 0)
            headingRef.current?.focus({ preventScroll: true })
        }
        const timer = window.setTimeout(() => {
            armedRef.current = true
        }, CB_TIMING.ARM_MS)
        return () => window.clearTimeout(timer)
    }, [endStateRef])

    const finish = (answer: T | "skipped") => {
        if (!armedRef.current || doneRef.current || disabled) return
        doneRef.current = true
        setDone(true)
        onDone(answer, Math.max(0, Math.round(performance.now() - shownAtRef.current)))
    }
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    return (
        <div className="flex w-full max-w-xl flex-col items-stretch gap-4 px-2" data-cb-question={id} data-cb-choice={choice ?? ""}>
            <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold leading-snug outline-none">{heading}</h2>
            <p id={questionId} className="font-medium leading-relaxed">{question}</p>
            <ChoiceCards<T>
                options={options}
                value={choice}
                onChange={(value) => {
                    if (!armedRef.current || doneRef.current) return
                    setChoice(value)
                }}
                labelledBy={questionId}
                layout={layout}
            />
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button type="button" size="lg" className="min-h-[44px] w-full sm:w-auto" disabled={choice === null || done || disabled} onKeyDown={ignoreRepeat} onClick={() => choice !== null && finish(choice)} data-cb-save="">{saveLabel}</Button>
                <Button type="button" size="lg" variant="outline" className="min-h-[44px] w-full sm:w-auto" disabled={done || disabled} onKeyDown={ignoreRepeat} onClick={() => finish("skipped")} data-cb-skip="">{skipLabel}</Button>
            </div>
        </div>
    )
}

// a shape answer: the symbol before its word
const shapeOption = (material: CbMaterial, shape: CbShapeAnswer): ChoiceCardOption<CbShapeAnswer> => ({
    value: shape,
    label: (
        <span className="flex items-center gap-3">
            <ShapeSymbol shape={shape} />
            <span>{material.shapeNames[shape]}</span>
        </span>
    )
})

// --- runner ------------------------------------------------------------------------------

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: CountingBouncesSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: CbRecord[]) => void
}) => {
    const locale = useLocale()
    // the interface language at the start decides the texts for the whole run
    const [uiLanguage] = useState<CbLanguage>(() => cbLanguage(locale))
    const material = CB_MATERIALS[uiLanguage]
    // the server's colour (drawn on /try) and the whole plan, frozen at the start
    const [countedColour] = useState<CbColour>(() => (isCbColour(assignment?.countedColour) ? assignment.countedColour : Math.random() < 0.5 ? "white" : "black"))
    const [plan] = useState(() => buildCbPlan(drawSeed()))
    // both markers are read before either is set: a repeat in this session
    // run, and the task shown on this device before (an earlier session or /try)
    const markerKey = repeatMarkerKey("counting_bounces", runContext)
    const materialKey = materialMarkerKey("counting_bounces", CB_MATERIAL_VERSION)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const [deviceSeenBefore] = useState(() => hasRepeatMarker(materialKey))
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))
    const [wakeLockApi] = useState(() => browserScreenWakeLock() !== null)
    const [reducedMotion] = useState(() => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    const keyGuard = useKeyPressGuard()
    const endTask = useEndTask()
    const countId = useId()

    const [phase, setPhase] = useState<Phase>("start")
    const [round, setRound] = useState<CbRound>(1)
    const [attempt, setAttempt] = useState(1)
    const [readyLine, setReadyLine] = useState<ReadyLine>(null)
    const [scrollHint, setScrollHint] = useState(false)
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")
    const [countText, setCountText] = useState("")
    const [interruptedReason, setInterruptedReason] = useState<CbInterruption | null>(null)

    const phaseRef = useRef<Phase>("start")
    const roundRef = useRef<CbRound>(1)
    const attemptRef = useRef(1)
    const recordsRef = useRef<CbRecord[]>([])
    const driverRef = useRef<CbRoundDriver | null>(null)
    // round 3: the cross was on a painted frame (the critical exposure)
    const crossSeenRef = useRef(false)
    const markedRef = useRef(false)
    const startingRef = useRef(false)
    const finishedRef = useRef(false)
    const blursRef = useRef(0)
    const armedAtRef = useRef(0)
    const pageShownAtRef = useRef(0)
    const startedAtRef = useRef<string | null>(null)
    const viewportRef = useRef<string | null>(null)
    const onCompleteRef = useRef(onComplete)
    const rootRef = useRef<HTMLDivElement>(null)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const statusRef = useRef<HTMLHeadingElement>(null)
    const fieldRef = useRef<HTMLDivElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const doneRef = useRef<HTMLParagraphElement>(null)
    const elementsRef = useRef<CbFieldElements>({ items: [], cross: null, ring: null })
    const interruptRef = useRef<(reason: StageGeometryInterruption) => void>(() => undefined)
    const roundDoneRef = useRef<(log: CbRoundLog) => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    // the start of the run (the duration counts from the start screen)
    useEffect(() => {
        startedAtRef.current = nowIso()
        armedAtRef.current = performance.now() + CB_TIMING.ARM_MS
        pageShownAtRef.current = performance.now()
    }, [])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + CB_TIMING.ARM_MS
        pageShownAtRef.current = performance.now()
        setPhase(next)
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const pushRecord = useCallback((record: CbRecord) => {
        recordsRef.current = [...recordsRef.current, record]
    }, [])

    const roundRecord = useCallback((roundNumber: CbRound, status: CbRoundStatus, log: CbRoundLog | null, interruption: CbDisturbReason | null, interruptedAtMs: number | null): CbRecord => {
        const roundPlan = plan.rounds[roundNumber - 1]
        return {
            kind: "round",
            // a restarted attempt is no trial of the result page's count
            ...(status === "restarted" ? { isPractice: true as const } : {}),
            round: roundNumber,
            attempt: attemptRef.current,
            status,
            trueCount: roundPlan.trueCount,
            fallback: roundPlan.fallback,
            frameMs: log?.frameMs === null || log?.frameMs === undefined ? null : Number(log.frameMs.toFixed(2)),
            frames: log?.frames ?? 0,
            longFrames: log?.longFrames ?? 0,
            maxGapMs: log?.maxGapMs === null || log?.maxGapMs === undefined ? null : Number(log.maxGapMs.toFixed(1)),
            maxGapCrossMs: log?.maxGapCrossMs === null || log?.maxGapCrossMs === undefined ? null : Number(log.maxGapCrossMs.toFixed(1)),
            crossFirstMs: log?.crossFirstMs === null || log?.crossFirstMs === undefined ? null : Number(log.crossFirstMs.toFixed(1)),
            crossLastMs: log?.crossLastMs === null || log?.crossLastMs === undefined ? null : Number(log.crossLastMs.toFixed(1)),
            interruption,
            interruptedAtMs: interruptedAtMs === null ? null : Math.round(interruptedAtMs),
            blurs: blursRef.current,
            timestampIso: nowIso()
        }
    }, [plan])

    // the end: the end record, then the records go out
    const finish = useCallback((aborted: boolean, abortPhase: CbAbortPhase | null) => {
        if (finishedRef.current) return
        finishedRef.current = true
        driverRef.current?.stop()
        driverRef.current = null
        disarmGuard()
        wakeLock.release()
        pushRecord({
            kind: "end",
            uiLanguage,
            materialVersion: CB_MATERIAL_VERSION,
            generatorVersion: plan.generatorVersion,
            seed: plan.seed,
            countedColour,
            crossDirection: plan.crossDirection,
            deviceSeenBefore,
            repeat,
            wakeLockApi,
            reducedMotion,
            viewport: viewportRef.current,
            aborted,
            abortPhase: aborted ? abortPhase : null,
            startedAtIso: startedAtRef.current ?? nowIso(),
            endedAtIso: nowIso()
        })
        go("complete")
        onCompleteRef.current(recordsRef.current)
    }, [countedColour, deviceSeenBefore, disarmGuard, go, plan, pushRecord, reducedMotion, repeat, uiLanguage, wakeLock, wakeLockApi])

    // where the run is when "End task" is pressed (the request keeps it)
    const abortPhaseNow = useCallback((): CbAbortPhase => {
        const now = phaseRef.current
        const roundNumber = roundRef.current
        if (now === "ready") return `ready${roundNumber}` as CbAbortPhase
        if (now === "round") return `round${roundNumber}` as CbAbortPhase
        if (now === "count") return `count${Math.min(3, roundNumber)}` as CbAbortPhase
        if (now === "interrupted" || now === "report3" || now === "shape3" || now === "seen4" || now === "familiarity") return now
        return "start"
    }, [])

    // --- a round --------------------------------------------------------------------------

    const beginRound = useCallback(() => {
        const roundNumber = roundRef.current
        const field = fieldRef.current
        if (!field) return
        crossSeenRef.current = false
        blursRef.current = 0
        if (roundNumber <= CB_STRUCTURE.CRITICAL_ROUND) viewportRef.current = `${Math.round(window.innerWidth)}x${Math.round(window.innerHeight)}@${Number((window.devicePixelRatio || 1).toFixed(2))}`
        setScrollHint(false)
        go("round")
        // from the still frame to the end of the motion the view must not change
        armGuard({ element: field, orientation: true })
        driverRef.current = startCbRound({
            field: () => fieldRef.current,
            elements: () => elementsRef.current,
            plan: plan.rounds[roundNumber - 1],
            crossDirection: roundNumber >= CB_STRUCTURE.CRITICAL_ROUND ? plan.crossDirection : null,
            onCrossFirstFrame: () => {
                crossSeenRef.current = true
                // round 3's first frame with the cross: the critical exposure has happened
                if (roundNumber === CB_STRUCTURE.CRITICAL_ROUND && !markedRef.current) {
                    markedRef.current = true
                    setRepeatMarker(markerKey)
                    setRepeatMarker(materialKey)
                } else if (roundNumber > CB_STRUCTURE.CRITICAL_ROUND && !markedRef.current) {
                    // round 4 after a round 3 that painted no frame with the
                    // cross (a stall over its whole window): the device has
                    // shown the cross now
                    setRepeatMarker(materialKey)
                }
            },
            onDone: (log) => roundDoneRef.current(log)
        })
    }, [armGuard, go, markerKey, materialKey, plan])

    // the motion ended (15 s): the record, then the number (rounds 1-3) or the question (round 4)
    const roundDone = useCallback((log: CbRoundLog) => {
        if (phaseRef.current !== "round") return
        driverRef.current = null
        disarmGuard()
        const roundNumber = roundRef.current
        const stalled = roundNumber === CB_STRUCTURE.CRITICAL_ROUND && log.stallAtMs !== null
        pushRecord(roundRecord(roundNumber, stalled ? "disturbed" : "complete", log, stalled ? "stall" : null, stalled ? log.stallAtMs : null))
        reportTaskProgress(roundNumber, CB_STRUCTURE.ROUNDS)
        if (roundNumber === CB_STRUCTURE.ROUNDS) {
            // the screen may lock again
            wakeLock.release()
            go("seen4")
        } else {
            setCountText("")
            go("count")
        }
        // a waiting "End task" opens its dialog on this page
        endTask.trialEnded()
    }, [disarmGuard, endTask, go, pushRecord, roundRecord, wakeLock])
    useEffect(() => {
        roundDoneRef.current = roundDone
    }, [roundDone])

    // the stage guard's report from the still frame to the end of the motion
    const interrupt = useCallback((reason: StageGeometryInterruption) => {
        if (phaseRef.current !== "round") return
        const log = driverRef.current?.stop() ?? null
        driverRef.current = null
        disarmGuard()
        const roundNumber = roundRef.current
        if (roundNumber === CB_STRUCTURE.CRITICAL_ROUND && crossSeenRef.current) {
            // the cross was seen: no repetition; the questions follow
            pushRecord(roundRecord(roundNumber, "disturbed", log, reason, log?.lastMotionMs ?? null))
            reportTaskProgress(roundNumber, CB_STRUCTURE.ROUNDS)
            setInterruptedReason(reason)
            go("interrupted")
        } else {
            // the same plan again from its ready screen
            pushRecord(roundRecord(roundNumber, "restarted", log, reason, log?.lastMotionMs ?? null))
            attemptRef.current += 1
            setAttempt(attemptRef.current)
            setReadyLine({ kind: "interrupted", reason })
            go("ready")
        }
        endTask.trialEnded()
    }, [disarmGuard, endTask, go, pushRecord, roundRecord])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // --- the room before a round's button -----------------------------------------------

    const fitEnabled = phase === "ready"
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeRef.current
            if (!box) return
            setFit(fitStageLayout(box.getBoundingClientRect().width, window.innerHeight, CB_STAGE) ? "ok" : "tooSmall")
        }
        check()
        const viewport = window.visualViewport ?? null
        window.addEventListener("resize", check)
        viewport?.addEventListener("resize", check)
        return () => {
            window.removeEventListener("resize", check)
            viewport?.removeEventListener("resize", check)
        }
    }, [fitEnabled, attempt, round])

    // every new screen: its heading (the status line on a ready screen) or
    // the number field takes the focus, unless the end dialog opened here
    useEffect(() => {
        if (endTask.stateRef.current.open) return
        if (phase === "count") {
            if (window.scrollY > 0) window.scrollTo(0, 0)
            inputRef.current?.focus({ preventScroll: true })
        } else if (phase === "done") {
            doneRef.current?.focus({ preventScroll: true })
        } else if (phase === "ready") {
            statusRef.current?.focus({ preventScroll: true })
        } else if (phase === "start" || phase === "interrupted") {
            headingRef.current?.focus({ preventScroll: true })
        }
    }, [attempt, endTask.stateRef, phase, round])

    // a hidden page brings the wake lock back when it returns; a window blur
    // during a round is counted
    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) wakeLock.renew()
        }
        const onBlur = () => {
            if (phaseRef.current === "round") blursRef.current += 1
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
        }
    }, [wakeLock])

    // the one key guard of the runner sees every keydown; during a round no
    // key scrolls the page (Space on "End task" still works there)
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            keyGuard.keyDown(event)
            if (phaseRef.current === "round" && SCROLL_KEYS.has(event.key) && !isEndTaskTarget(event.target)) event.preventDefault()
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [keyGuard])

    // the runner goes: nothing keeps running
    useEffect(() => () => {
        driverRef.current?.stop()
        driverRef.current = null
        wakeLock.release()
    }, [wakeLock])

    // the closing line, then the records
    useEffect(() => {
        if (phase !== "done") return
        const timer = window.setTimeout(() => finish(false, null), CB_TIMING.DONE_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase])

    // --- the buttons ------------------------------------------------------------------------

    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    const onStartNext = () => {
        if (!isArmed() || endTask.stateRef.current.open || phaseRef.current !== "start") return
        roundRef.current = 1
        setRound(1)
        setReadyLine(null)
        go("ready")
    }

    const onStartRound = async () => {
        if (!isArmed() || fit !== "ok" || endTask.stateRef.current.open || startingRef.current || phaseRef.current !== "ready") return
        startingRef.current = true
        // "Start round 1" asks for the screen to stay on (renewed later rounds)
        wakeLock.request()
        const field = fieldRef.current
        const visible = field ? await waitForAreaVisible(field, { also: [statusRef.current] }) : false
        startingRef.current = false
        if (phaseRef.current !== "ready" || endTask.stateRef.current.open || finishedRef.current) return
        if (!visible) {
            // the same button tries again
            setScrollHint(true)
            return
        }
        beginRound()
    }

    const submitCount = () => {
        if (!isArmed() || endTask.stateRef.current.open || phaseRef.current !== "count") return
        const value = Number.parseInt(typedDigits(countText, CB_STRUCTURE.COUNT_DIGITS), 10)
        if (!Number.isFinite(value)) return
        const roundNumber = roundRef.current
        if (roundNumber > CB_STRUCTURE.COUNTED_ROUNDS) return
        pushRecord({ kind: "count", isPractice: true, round: roundNumber as 1 | 2 | 3, value, ms: Math.max(0, Math.round(performance.now() - pageShownAtRef.current)), timestampIso: nowIso() })
        if (roundNumber < CB_STRUCTURE.CRITICAL_ROUND) {
            const next = (roundNumber + 1) as CbRound
            roundRef.current = next
            setRound(next)
            attemptRef.current = 1
            setAttempt(1)
            setReadyLine({ kind: "feedback", round: roundNumber, count: value, trueCount: plan.rounds[roundNumber - 1].trueCount })
            go("ready")
            return
        }
        go("report3")
    }

    // digits only, at most two
    const countFieldHandlers = cleanedFieldHandlers((text) => typedDigits(text, CB_STRUCTURE.COUNT_DIGITS), setCountText)

    const onCountKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        // an input method's Enter only confirms its text
        if (event.key !== "Enter" || isComposingKey(event.nativeEvent)) return
        event.preventDefault()
        // a fresh Enter after the arm time works like "Next"
        if (keyGuard.keyDown(event.nativeEvent) && countText !== "") submitCount()
    }

    const onInterruptedNext = () => {
        if (!isArmed() || endTask.stateRef.current.open || phaseRef.current !== "interrupted") return
        go("report3")
    }

    const onQuestionDone = (id: CbQuestionId, answer: string, ms: number, order: readonly string[] | null) => {
        if (phaseRef.current !== id || endTask.stateRef.current.open) return
        pushRecord({ kind: "question", isPractice: true, id, answer, order: order ? order.join(",") : null, ms, timestampIso: nowIso() })
        if (id === "report3") go("shape3")
        else if (id === "shape3") {
            roundRef.current = 4
            setRound(4)
            attemptRef.current = 1
            setAttempt(1)
            setReadyLine({ kind: "announce" })
            go("ready")
        } else if (id === "seen4") go("familiarity")
        else go("done")
    }

    const onEndRequest = () => {
        const now = phaseRef.current
        if (now === "done" || now === "complete") return
        endTask.request(now === "round", abortPhaseNow())
    }
    const onEndCancel = () => {
        endTask.cancel()
    }
    const onEndConfirm = () => {
        // the phase of the press: pressed during a round, the run records that
        // round (round1-round4), although its dialog opened after the round
        const requested = CB_ABORT_PHASES.find((value) => value === endTask.stateRef.current.phase)
        endTask.confirm()
        finish(true, requested ?? abortPhaseNow())
    }

    if (phase === "complete") return null

    const onField = phase === "ready" || phase === "round"
    const inRound = phase === "round"
    const buttonsLocked = endTask.state.open
    const roundPlan = plan.rounds[round - 1]
    const interruptedLine = readyLine?.kind === "interrupted" ? readyLine.reason : null
    const lineText = scrollHint
        ? material.scrollHint
        : readyLine?.kind === "feedback"
            ? material.feedback(readyLine.round, readyLine.count, readyLine.trueCount)
            : readyLine?.kind === "announce"
                ? material.announce
                : readyLine?.kind === "interrupted"
                    ? material.interruptedRestart(readyLine.reason)
                    : ""
    const roundLabel = interruptedLine ? material.restartRound(round) : material.startRound(round)

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 356 px window offers the 324 px field; a narrower one gets the
        // room notice (CB_STAGE). The texts keep a padding of their own
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl touch-manipulation flex-col items-center sm:mx-0 sm:w-full"
            data-cb-phase={phase}
            data-cb-round={round}
            data-cb-attempt={attempt}
            data-cb-counted-colour={countedColour}
            data-cb-fit={fitEnabled ? fit : undefined}
            data-cb-seed={plan.seed}
            data-cb-language={uiLanguage}
            data-cb-repeat={repeat ? "yes" : "no"}
            data-cb-device-seen={deviceSeenBefore ? "yes" : "no"}
        >
            {phase === "start" && (
                <div className="flex w-full max-w-xl flex-col items-center gap-4 px-2 text-center" data-cb-start="">
                    <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold outline-none">{material.start.heading(countedColour)}</h2>
                    <p className="text-base leading-relaxed">{material.start.task(countedColour)}</p>
                    <div className="flex flex-wrap items-start justify-center gap-8">
                        <SampleBox colour={countedColour} label={material.start.countThese} />
                        <SampleBox colour={cbOtherColour(countedColour)} label={material.start.notThese} />
                    </div>
                    {reducedMotion && (
                        <p className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm" data-cb-reduced-motion="">{material.start.reducedMotion}</p>
                    )}
                    <Button size="lg" className="min-h-[44px]" disabled={buttonsLocked} onKeyDown={ignoreRepeat} onClick={onStartNext} data-cb-start-next="">{material.start.next}</Button>
                </div>
            )}

            {onField && (
                <div className="flex flex-col items-center" data-cb-area="">
                    {/* the status line (h2): 14 px, 8 px above the field */}
                    <h2 ref={statusRef} tabIndex={-1} className="mb-2 min-h-5 max-w-[324px] text-center text-sm font-medium leading-5 outline-none" data-cb-status="">
                        {material.status(round, countedColour)}
                    </h2>
                    {/* the field: 320 x 320 CSS px inside its 2-px border, never scaled */}
                    <div
                        ref={fieldRef}
                        role="img"
                        aria-label={material.fieldName}
                        className="box-content shrink-0 touch-none select-none overflow-hidden [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] [forced-color-adjust:none]"
                        style={{ width: FIELD, height: FIELD, borderStyle: "solid", borderWidth: BORDER, borderColor: CB_GEOMETRY.BORDER_COLOUR, background: CB_GEOMETRY.FIELD_COLOUR }}
                        onContextMenu={(event) => event.preventDefault()}
                        data-cb-field=""
                    >
                        <CbFieldSvg key={`${round}-${attempt}`} plan={roundPlan} countedColour={countedColour} withCross={round >= CB_STRUCTURE.CRITICAL_ROUND} elementsRef={elementsRef} />
                    </div>
                    {/* the line and the button stay in place (hidden) during a round */}
                    <p
                        role="status"
                        className={cn("mt-3 min-h-5 w-[324px] max-w-full px-1 text-center text-sm leading-5", (scrollHint || interruptedLine) && "font-medium text-amber-800 dark:text-amber-300")}
                        style={{ visibility: inRound ? "hidden" : "visible" }}
                        data-cb-line={scrollHint ? "scroll" : readyLine?.kind ?? ""}
                        data-cb-interrupted={interruptedLine ?? undefined}
                    >
                        {lineText}
                    </p>
                    <div className="mt-3 flex w-full justify-center" style={{ visibility: inRound ? "hidden" : "visible" }}>
                        {fit === "tooSmall" && !inRound
                            ? <StageFitNotice />
                            : <Button size="lg" className="min-h-[44px]" disabled={fit !== "ok" || buttonsLocked || inRound} onKeyDown={ignoreRepeat} onClick={onStartRound} data-cb-start-round={round}>{roundLabel}</Button>}
                    </div>
                </div>
            )}

            {phase === "count" && (
                <div className="flex w-full max-w-xl flex-col items-center gap-4 px-2 text-center" data-cb-count={round}>
                    <h2 id={`${countId}-question`} className="text-lg font-semibold leading-snug">{material.count.question(countedColour)}</h2>
                    <input
                        ref={inputRef}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={CB_STRUCTURE.COUNT_DIGITS}
                        autoComplete="off"
                        aria-labelledby={`${countId}-question`}
                        aria-describedby={`${countId}-hint`}
                        value={countText}
                        {...countFieldHandlers}
                        onKeyDown={onCountKeyDown}
                        className="h-12 w-24 rounded-xl border-2 border-border bg-background text-center text-[20px] font-semibold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        data-cb-count-input=""
                    />
                    <p id={`${countId}-hint`} className="text-sm text-muted-foreground">{material.count.hint}</p>
                    <Button size="lg" className="min-h-[44px]" disabled={countText === "" || buttonsLocked} onKeyDown={ignoreRepeat} onClick={submitCount} data-cb-count-next="">{material.count.next}</Button>
                </div>
            )}

            {phase === "interrupted" && interruptedReason && (
                <div className="flex w-full max-w-xl flex-col items-center gap-4 px-2 text-center" data-cb-interrupted={interruptedReason}>
                    <h2 ref={headingRef} tabIndex={-1} role="status" className="text-lg font-semibold leading-snug outline-none">{material.interruptedContinue(interruptedReason)}</h2>
                    <Button size="lg" className="min-h-[44px]" disabled={buttonsLocked} onKeyDown={ignoreRepeat} onClick={onInterruptedNext} data-cb-interrupted-next="">{material.continueLabel}</Button>
                </div>
            )}

            {phase === "report3" && (
                <QuestionPage<CbReportAnswer>
                    key="report3"
                    id="report3"
                    heading={material.report3.heading}
                    question={material.report3.question}
                    options={[{ value: "yes", label: material.report3.options.yes }, { value: "no", label: material.report3.options.no }]}
                    layout="responsive"
                    saveLabel={material.save}
                    skipLabel={material.skip}
                    disabled={buttonsLocked}
                    endStateRef={endTask.stateRef}
                    onDone={(answer, ms) => onQuestionDone("report3", answer, ms, null)}
                />
            )}

            {phase === "shape3" && (
                <QuestionPage<CbShapeAnswer>
                    key="shape3"
                    id="shape3"
                    heading={material.shape3.heading}
                    question={material.shape3.question}
                    options={plan.shapeOrder3.map((shape) => shapeOption(material, shape))}
                    layout="stack"
                    saveLabel={material.save}
                    skipLabel={material.skip}
                    disabled={buttonsLocked}
                    endStateRef={endTask.stateRef}
                    onDone={(answer, ms) => onQuestionDone("shape3", answer, ms, plan.shapeOrder3)}
                />
            )}

            {phase === "seen4" && (
                <QuestionPage<CbSeenAnswer>
                    key="seen4"
                    id="seen4"
                    heading={material.seen4.heading}
                    question={material.seen4.question}
                    options={[...plan.shapeOrder4.map((shape) => shapeOption(material, shape) as ChoiceCardOption<CbSeenAnswer>), { value: "nothing", label: material.seen4.nothing }]}
                    layout="stack"
                    saveLabel={material.save}
                    skipLabel={material.skip}
                    disabled={buttonsLocked}
                    endStateRef={endTask.stateRef}
                    onDone={(answer, ms) => onQuestionDone("seen4", answer, ms, plan.shapeOrder4)}
                />
            )}

            {phase === "familiarity" && (
                <QuestionPage<CbFamiliarityAnswer>
                    key="familiarity"
                    id="familiarity"
                    heading={material.familiarity.heading}
                    question={material.familiarity.question}
                    options={(["yes", "no", "unsure"] as const).map((value) => ({ value, label: material.familiarity.options[value] }))}
                    layout="responsive"
                    saveLabel={material.save}
                    skipLabel={material.skip}
                    disabled={buttonsLocked}
                    endStateRef={endTask.stateRef}
                    onDone={(answer, ms) => onQuestionDone("familiarity", answer, ms, null)}
                />
            )}

            {phase === "done" && (
                <p ref={doneRef} tabIndex={-1} role="status" className="max-w-xl px-2 text-center text-lg font-semibold outline-none" data-cb-done="">{material.done}</p>
            )}

            <EndTaskControl
                label={material.end.label}
                question={material.end.question}
                continueLabel={material.end.continueLabel}
                confirmLabel={material.end.confirm}
                pendingNote={material.end.pending}
                state={endTask.state}
                onRequest={onEndRequest}
                onCancel={onEndCancel}
                onConfirm={onEndConfirm}
                keyGuard={keyGuard}
                hidden={phase === "done"}
                returnFocusRef={phase === "count" ? inputRef : undefined}
                className="mt-3"
            />

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-cb-probe="" />}
        </div>
    )
}

// --- the result -----------------------------------------------------------------------------

// the student's own result: the real name, what happened (the debriefing,
// always first), the own group, rounds 3 and 4, the numbers, the reason a
// run is not in the comparison and the replay of the own round 3. Class
// aggregates carry no strings: every field is optional
const SummaryComp = ({ summary }: { summary: CountingBouncesSummary }) => {
    const locale = useLocale()
    const material = getCbMaterial(locale)
    const values = summary as Partial<CountingBouncesSummary>
    const colour = isCbColour(values.countedColour) ? values.countedColour : null
    const report3 = values.report3
    const shape3 = values.shape3
    const round3Sentence = report3 === "yes"
        ? shape3 === "cross" ? material.result.yesCross : isCbShapeAnswer(shape3) ? material.result.yesOther(shape3) : material.result.yesNone
        : report3 === "no"
            ? shape3 === "cross" ? material.result.noCross : material.result.noOther
            : material.result.noAnswer
    const seen4 = values.seen4
    const round4Sentence = isCbShapeAnswer(seen4) ? material.result.round4Shape(seen4) : seen4 === "nothing" ? material.result.round4Nothing : null
    const reason = typeof values.notInMainReason === "string" && values.notInMainReason in material.result.reasons ? material.result.reasons[values.notInMainReason] : null
    const rows = ([1, 2, 3] as const).map((roundNumber) => {
        const own = values[`count${roundNumber}`]
        const correct = values[`trueCount${roundNumber}`]
        return { round: roundNumber, own: typeof own === "number" ? String(own) : material.result.missing, correct: typeof correct === "number" ? String(correct) : material.result.missing }
    })
    const anyCount = rows.some((row) => row.own !== material.result.missing || row.correct !== material.result.missing)
    const replay = isSeed(values.seed) && values.generatorVersion === CB_GENERATOR_VERSION && colour !== null && isCbDirection(values.crossDirection)
    // the result tells what happened and replays round 3: from now on this
    // device has shown the task, also after an exit before round 3's cross
    // (a class aggregate carries no colour and sets nothing)
    useEffect(() => {
        if (colour !== null) setRepeatMarker(materialMarkerKey("counting_bounces", CB_MATERIAL_VERSION))
    }, [colour])
    return (
        <div className="space-y-4" data-cb-summary="">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{material.result.title}</p>
            {/* the debriefing: what happened, always first */}
            <p className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm leading-relaxed text-foreground" data-cb-resolution="">{material.result.resolution}</p>
            {colour && <p className="text-sm leading-relaxed text-foreground/85" data-cb-own-group={colour}>{material.result.group[colour]}</p>}
            {report3 !== undefined && <p className="text-sm leading-relaxed text-foreground/85" data-cb-round3={report3 ?? "none"}>{round3Sentence}</p>}
            {round4Sentence && <p className="text-sm leading-relaxed text-foreground/85" data-cb-round4={seen4 ?? ""}>{round4Sentence}</p>}
            {anyCount && (
                <table className="w-full max-w-sm border-collapse text-sm" data-cb-counts="">
                    <caption className="pb-1 text-left text-xs text-muted-foreground">{material.result.tableCaption}</caption>
                    <thead>
                        <tr className="border-b border-border/80 text-left">
                            <th scope="col" className="py-1 pr-3 font-medium">{material.result.tableHeader.round}</th>
                            <th scope="col" className="py-1 pr-3 text-right font-medium">{material.result.tableHeader.own}</th>
                            <th scope="col" className="py-1 text-right font-medium">{material.result.tableHeader.correct}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.round} className="border-b border-border/40 last:border-b-0" data-cb-count-row={row.round}>
                                <th scope="row" className="py-1 pr-3 text-left font-normal">{material.result.roundLabel(row.round)}</th>
                                <td className="py-1 pr-3 text-right tabular-nums">{row.own}</td>
                                <td className="py-1 text-right tabular-nums">{row.correct}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            {reason && <p className="rounded-xl bg-muted/40 px-3 py-2 text-sm leading-relaxed" data-cb-reason={values.notInMainReason ?? ""}>{reason}</p>}
            {replay && (
                <CbReplay
                    seed={values.seed as number}
                    countedColour={colour}
                    direction={values.crossDirection as "ltr" | "rtl"}
                    texts={{ idle: material.replay.watch, playing: material.replay.playing, again: material.replay.again, mark: material.replay.mark, note: material.replay.note }}
                    boxWidth="min(324px, 100%)"
                    variant="result"
                />
            )}
        </div>
    )
}

// --- the projector's panel "Show round 3" ----------------------------------------------------

// a fixed example round (CB_DEMO_SEED, round 3, left to right), white counted
// in the drawing; renders without data and keeps its own clicks inside. The
// field is min(50vh, 60vw) wide, not the specification's min(60vh, 60vw):
// only so do the line above it, the field and the buttons fit the panel at
// 1280 x 720 without scrolling (56vh still scrolled by 15 px)
const ProjectorRoundComp = () => {
    const locale = useLocale()
    const material = getCbMaterial(locale)
    return (
        <div className="flex flex-col items-center text-[clamp(0.9rem,1.9vmin,1.35rem)] text-slate-900" data-cb-panel="">
            <CbReplay
                seed={CB_DEMO_SEED}
                countedColour="white"
                direction="ltr"
                texts={{ idle: material.replay.play, playing: material.replay.playing, again: material.replay.play, mark: material.replay.mark, note: material.replay.panelText }}
                boxWidth="min(50vh, 60vw)"
                variant="panel"
            />
        </div>
    )
}

export const countingBouncesTask: TaskNode<CountingBouncesSettings, CbRecord, CountingBouncesSummary> = {
    taskName: "counting_bounces",
    taskVersion: COUNTING_BOUNCES_TASK_VERSION,
    displayName: "Counting Bounces",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    // after the reveal: an example of round 3 with the cross, marked on request
    ProjectorPanel: {
        label: "Show round 3",
        labelKey: "pages.instructorSession.projector.taskPanel.counting_bounces",
        title: "Round 3 – watch it again",
        titleKey: "pages.instructorSession.projector.taskPanelTitle.counting_bounces",
        Component: ProjectorRoundComp
    },
    computeSummary: (records: CbRecord[]) => computeCountingBouncesSummary(records),
    validateConfig: () => ({})
}
