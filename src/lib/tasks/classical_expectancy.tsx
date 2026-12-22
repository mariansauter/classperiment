"use client"
// Classical conditioning: differential expectancy learning, shown to
// students as "Shapes announce events" (v0.18.5). Two own black shapes, a
// circle and an upright triangle, each centred in a 96 x 96 CSS px box on a
// light background, announce a self-drawn gold star at different rates; on
// every trial the student rates how likely the star is on eleven buttons
// 0-100 % (nothing preselected). The server assigns which shape announces
// the star more often (csPlusShape, random blocks of two); the sequence is
// prepared from one seed before the start (classicalExpectancyLogic.ts).
//
// The run: "Start practice" (two trials with a grey square: a star, then
// none; not scored), "Give initial expectations" (each shape once in a
// seeded order, the scale at once for at most 6 s, the first choice ends it,
// 200 ms blank, no outcome), "Start 48 trials": one stream of 48 trials
// without a pause, a hint or a change of look after trial 32. A trial is
// Lane C1's ExpectancyTrial: 300 ms fixation, 500 ms the shape alone,
// 3,000 ms the shape with the question and the scale (a quiet time bar; the
// first choice counts and stays marked, later presses are only counted),
// 700 ms the prepared outcome beside the shape (the star with "Star
// appeared", or "No star"), 300 ms blank: 4,800 ms whatever the answer. A
// missing rating is recorded, never 0, and the outcome still comes on time.
// The only progress shown is "Trial n of 48"; no phase name, no label, no
// frequency.
//
// A hidden page, another window in front, or a change of the window width,
// the browser zoom or the pinch zoom from the first main fixation to the
// last blank ends the run as interrupted: the trial on screen is technically
// invalid, a page says the run is not part of the class results, and the run
// is sent with qualityExclude. In the practice and the initial estimates a
// hidden page or another window only pauses and asks the same trial again.
// "End task" (Lane C2) stands on every screen up to the end; pressed during
// a trial it opens its dialog after that trial (a trial is never cut; the
// pause is recorded), elsewhere at once; ending sends an aborted run. The
// first main fixation sets the session's repeat marker on the device
// (repeatMarker.ts), so a restart after a reload is a repeat. Material:
// classicalExpectancyMaterials.ts; numbers: taskMetadata.ts (CE_*).
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import {
    buildCeRun,
    ceAssignmentFrom,
    ceCauseAfterHidden,
    ceFlatTrials,
    ceIsPracticeFlag,
    ceIsRepeat,
    ceRoleOf,
    ceSectionOfTrial,
    ceShapeOf,
    ceShownCount,
    ceTimingFault,
    computeClassicalExpectancySummary,
    CE_PRACTICE_OUTCOMES,
    type CeDialogGap,
    type CeEndRecord,
    type CeInterruptReason,
    type CeRecord,
    type CeRunPhase,
    type CeStage,
    type CeSummary,
    type CeTrialRecord
} from "./classicalExpectancyLogic"
import { ceMaterialVersion, ceShapeGeometry, CE_SHAPE_FILL, type CeAnyShape, type CeShape } from "./classicalExpectancyMaterials"
import { EndTaskControl, useEndTask } from "./EndTaskControl"
import { ExpectancyTrial } from "./ExpectancyTrial"
import type { ExpectancyPhase, ExpectancyRating, ExpectancyTrialRecord } from "./expectancyTrialLogic"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import type { StageInterruption } from "./stageGuard"
import { revealArea } from "./stageReveal"
import { NO_VALUE } from "./summaryFormat"
import { CE_BOX_PX, CE_STRUCTURE, CE_TIMING, CLASSICAL_EXPECTANCY_TASK_VERSION, type ClassicalExpectancySettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { drawSeed, seededRandom } from "./taskSequence"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useStageGuard } from "./useStageGuard"
import { numberTag } from "../locale"

// --- the material on screen -------------------------------------------------------------

// a shape in its exact CSS px (never scaled with the window); scale < 1 only
// for the small icons of the result page
function ShapeGlyph({ shape, scale = 1 }: { shape: CeAnyShape; scale?: number }) {
    const geometry = ceShapeGeometry(shape)
    const fill = CE_SHAPE_FILL[shape]
    return (
        <svg
            width={geometry.width * scale}
            height={geometry.height * scale}
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
            aria-hidden="true"
            focusable="false"
            className="block shrink-0 [forced-color-adjust:none]"
            data-ce-glyph={shape}
        >
            {geometry.kind === "circle" && <circle cx={geometry.width / 2} cy={geometry.height / 2} r={geometry.width / 2} fill={fill} />}
            {geometry.kind === "polygon" && <polygon points={geometry.points} fill={fill} />}
            {geometry.kind === "rect" && <rect x={0} y={0} width={geometry.width} height={geometry.height} fill={fill} />}
        </svg>
    )
}

// a shape's name (for screen readers during the run, in words on the result page)
const ShapeName = ({ shape }: { shape: CeAnyShape }) => (
    shape === "circle" ? <span>circle</span> : shape === "triangle" ? <span>triangle</span> : <span>square</span>
)

// the cue in its box: the drawn shape, its name in the box for a screen
// reader's reading mode (the announcement is the scale's question below)
const Cue = ({ shape }: { shape: CeAnyShape }) => (
    <>
        <ShapeGlyph shape={shape} />
        <span className="sr-only"><ShapeName shape={shape} /></span>
    </>
)

// the specification's question, scale ends and outcome texts (German verbatim
// through the runtime copy)
const QUESTION = <span>How likely is a star to appear now?</span>
// a trial's question: the shape's name first, for screen readers only. The
// question names the scale's group, which takes the focus at the scale's
// onset, so a screen reader announces "circle: How likely ..." on every trial
// (sighted students see only the question; the name is never a role)
const CueQuestion = ({ shape }: { shape: CeAnyShape }) => (
    <span><span className="sr-only" data-ce-question-shape=""><ShapeName shape={shape} /><span>: </span></span>{QUESTION}</span>
)
const LOW_LABEL = <span>0&nbsp;% – certainly no star</span>
const HIGH_LABEL = <span>100&nbsp;% – certainly a star</span>
const OUTCOME_TEXTS = { star: <span>Star appeared</span>, none: <span>No star</span> }
const PRACTICE_HINT = <p className="text-center text-sm text-muted-foreground" data-ce-practice-hint="">Choose a value within 3&nbsp;s. Your first choice counts.</p>
const LOCKED_NOTE = <span>Estimate saved.</span>

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Shapes announce events</h3>
        {/* the specification's introduction (German: verbatim) */}
        <p>You see two shapes, one after the other. Sometimes a star appears afterwards. For each shape, estimate how likely the star is this time. Choose a value from 0&nbsp;% to 100&nbsp;%. The star appears independently of your answer. Watch the relations; they may change over time.</p>
        <p>Tap or click a value, or move with the arrow keys and press Enter. Each estimate has 3 seconds, the two initial estimates up to 6 seconds; your first choice counts.</p>
        <p>In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">2 practice trials and 2 initial estimates, then 48 trials without a break (about 4 minutes)</p>
    </div>
)

// a static example of one trial: the grey practice square, the empty
// outcome box and the scale (never the circle or the triangle)
const PREVIEW_VALUES = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
const PreviewComp = () => (
    <div className="flex w-full max-w-md flex-col items-center gap-3" aria-hidden="true">
        <div className="flex items-start justify-center gap-4">
            <div className="flex shrink-0 items-center justify-center bg-white shadow-[0_0_0_1px_#d4d4d4] [forced-color-adjust:none]" style={{ width: CE_BOX_PX, height: CE_BOX_PX }}>
                <ShapeGlyph shape="square" />
            </div>
            <div className="shrink-0 bg-white shadow-[0_0_0_1px_#d4d4d4] [forced-color-adjust:none]" style={{ width: CE_BOX_PX, height: CE_BOX_PX }} />
        </div>
        <p className="text-center text-base font-semibold leading-snug">{QUESTION}</p>
        {/* eleven cells only where the widest label fits in one (v0.18.13); the real scale is the ExpectancyTrial's */}
        <div className="grid w-full grid-cols-4 gap-1 min-[400px]:grid-cols-6 min-[560px]:grid-cols-11">
            {PREVIEW_VALUES.map((value) => (
                <div key={value} className="flex min-h-[40px] items-center justify-center rounded-lg border border-border bg-background px-0 text-[10px] font-medium tabular-nums">{value}&nbsp;%</div>
            ))}
        </div>
        <div className="flex w-full items-start justify-between gap-4 text-xs font-medium text-muted-foreground">
            <span>{LOW_LABEL}</span>
            <span className="text-right">{HIGH_LABEL}</span>
        </div>
    </div>
)

// --- runner ---------------------------------------------------------------------------------

type Phase = "START" | "PRACTICE" | "PRACTICE_PAUSED" | "PRACTICE_DONE" | "BASELINE" | "BASELINE_PAUSED" | "MAIN_READY" | "MAIN" | "INTERRUPTED" | "DONE" | "COMPLETE"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const SCREEN_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_PAUSED", "PRACTICE_DONE", "BASELINE_PAUSED", "MAIN_READY", "INTERRUPTED"])
// the part of the run an end belongs to (abortPhase)
const RUN_PHASE_OF: Record<Phase, CeRunPhase> = {
    START: "start",
    PRACTICE: "practice",
    PRACTICE_PAUSED: "practice",
    PRACTICE_DONE: "practiceDone",
    BASELINE: "baseline",
    BASELINE_PAUSED: "baseline",
    MAIN_READY: "mainReady",
    MAIN: "main",
    INTERRUPTED: "main",
    DONE: "main",
    COMPLETE: "main"
}
const STAGE_OF: Partial<Record<Phase, CeStage>> = { PRACTICE: "practice", PRACTICE_PAUSED: "practice", BASELINE: "baseline", BASELINE_PAUSED: "baseline", MAIN: "main" }
// keys that would scroll the page: never while a trial is on screen (unless a control has the focus)
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// the trial kinds: a fixed 3-s window (practice and main) and the initial
// estimate (until the first choice, at most 6 s)
const FIXED_RATING: ExpectancyRating = { kind: "fixed", ms: CE_TIMING.RATING_MS }
const BASELINE_RATING: ExpectancyRating = { kind: "untilAnswer", limitMs: CE_TIMING.BASELINE_LIMIT_MS }

function isControlTarget(target: EventTarget | null): boolean {
    return target instanceof Element && target.closest("button, a, input, textarea, select, [role='group']") !== null
}

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: ClassicalExpectancySettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: CeRecord[]) => void
}) => {
    const locale = useLocale()
    // the operation hint where a keyboard is likely (useKeyboardLikely)
    const keyboardLikely = useKeyboardLikely()
    const keyGuard = useKeyPressGuard()
    const endTask = useEndTask()
    // the seed of the run's prepared sequence (a reload starts a new run)
    const [seed] = useState(() => drawSeed())
    // which shape announces the star more often: the server's assignment (a
    // runner without one draws it from the seed)
    const [design] = useState(() => ceAssignmentFrom(assignment, seededRandom(seed ^ 0x5bd1e995)))
    const [prepared] = useState(() => buildCeRun(seed))
    const [mainItems] = useState(() => ceFlatTrials(prepared.sections))
    const [markerKey] = useState(() => repeatMarkerKey("classical_expectancy", runContext))
    // a later start on this device in the same session run (/try: never)
    const [repeat] = useState(() => ceIsRepeat(runContext, hasRepeatMarker(markerKey)))
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))

    const [phase, setPhase] = useState<Phase>("START")
    // the trial within its stage (0-based)
    const [index, setIndex] = useState(0)
    // every mounted trial has its own key
    const [trialKey, setTrialKey] = useState(0)
    const [trialOn, setTrialOn] = useState(false)
    // while the end dialog stands between two main trials: the stage keeps its height
    const [gapHeight, setGapHeight] = useState<number | null>(null)
    const [interruptReason, setInterruptReason] = useState<CeInterruptReason | null>(null)

    const recordsRef = useRef<CeRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const indexRef = useRef(0)
    const trialKeyRef = useRef(0)
    // a trial is running (set when it is mounted, cleared at its end or an interruption)
    const liveRef = useRef(false)
    // a trial is in the DOM: its own listener records the keydowns (synced in the commit)
    const trialMountedRef = useRef(false)
    const armedAtRef = useRef(0)
    const mainStartRef = useRef<number | null>(null)
    const markerSetRef = useRef(false)
    const interruptRef = useRef<Pick<CeEndRecord, "interrupted" | "interruptReason" | "interruptTrial">>({ interrupted: false, interruptReason: null, interruptTrial: null })
    // an interruption by "blur": its moment (a hidden page right after it makes the cause "hidden")
    const blurInterruptRef = useRef<number | null>(null)
    const gapsRef = useRef<CeDialogGap[]>([])
    const gapStartRef = useRef<number | null>(null)
    // what "Continue" in the end dialog resumes (null: a screen, which simply returns)
    const dialogResumeRef = useRef<(() => void) | null>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const interruptHandlerRef = useRef<(reason: CeInterruptReason) => void>(() => undefined)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    // in the commit that mounts or unmounts a trial (after its own listener is installed)
    useLayoutEffect(() => {
        trialMountedRef.current = trialOn
    }, [trialOn])

    // the window must keep its width, zoom and pinch zoom during the main trials
    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageInterruption>(useCallback((reason: StageInterruption) => interruptHandlerRef.current(reason), []))

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (SCREEN_PHASES.has(next)) armedAtRef.current = performance.now() + CE_TIMING.ARM_MS
        setPhase(next)
    }, [])
    // the first screen arms like the later ones
    useEffect(() => {
        armedAtRef.current = performance.now() + CE_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    // the screen's main button takes the focus, so keyboard users press Enter
    useEffect(() => {
        if (SCREEN_PHASES.has(phase)) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase])

    const mountTrial = useCallback((next: Phase, at: number) => {
        indexRef.current = at
        trialKeyRef.current += 1
        liveRef.current = true
        setIndex(at)
        setTrialKey(trialKeyRef.current)
        setTrialOn(true)
        go(next)
    }, [go])

    const pushRecord = useCallback((entry: CeTrialRecord) => {
        // a practice trial or an initial estimate asked again replaces its earlier record
        recordsRef.current = [
            ...recordsRef.current.filter((item) => !(item.kind === "trial" && item.stage === entry.stage && item.index === entry.index)),
            entry
        ]
    }, [])

    // a trial's record: the prepared item with what happened
    const trialRecord = useCallback((stage: CeStage, at: number, result: ExpectancyTrialRecord | null, technicalReason: CeInterruptReason | null): CeTrialRecord => {
        const item = stage === "main" ? mainItems[at] : null
        const shape: CeAnyShape = stage === "practice" ? "square" : stage === "baseline" ? prepared.baselineOrder[at] : ceShapeOf(item!.role, design.csPlusShape)
        const technical = technicalReason !== null
        return {
            kind: "trial",
            stage,
            // the practice and the initial estimates are not among the 48 trials
            isPractice: ceIsPracticeFlag(stage),
            index: at + 1,
            section: stage === "main" ? ceSectionOfTrial(at + 1) : 0,
            shape,
            role: shape === "square" ? null : ceRoleOf(shape, design.csPlusShape),
            outcome: stage === "practice" ? CE_PRACTICE_OUTCOMES[at] : stage === "main" ? item!.outcome : null,
            // a technically invalid trial keeps no answer
            rating: technical || !result ? null : result.rating,
            rtMs: technical || !result ? null : result.rtMs,
            inputMode: technical || !result ? null : result.inputMode,
            earlyPresses: result?.earlyPresses ?? 0,
            laterPresses: result?.laterPresses ?? 0,
            technical,
            technicalReason,
            cueToOutcomeMs: result?.cueToOutcomeMs ?? null,
            totalMs: result?.totalMs ?? null,
            timingFault: stage !== "baseline" && !technical && result !== null ? ceTimingFault(result.cueToOutcomeMs, result.totalMs) : false
        }
    }, [design, mainItems, prepared])

    // --- the end of the run ------------------------------------------------------------------

    const finish = useCallback((aborted: boolean, requestedPhase: string | null = null) => {
        disarmGuard()
        wakeLock.release()
        liveRef.current = false
        setTrialOn(false)
        const end: CeEndRecord = {
            kind: "end",
            materialVersion: ceMaterialVersion(locale),
            uiLanguage: locale,
            csPlusShape: design.csPlusShape,
            seed,
            baselineOrder: prepared.baselineOrder,
            sections: prepared.sections,
            aborted,
            abortPhase: aborted ? ((requestedPhase as CeRunPhase | null) ?? RUN_PHASE_OF[phaseRef.current]) : null,
            ...interruptRef.current,
            repeat,
            durationSec: mainStartRef.current !== null ? Math.round((performance.now() - mainStartRef.current) / 1000) : null,
            dialogGaps: gapsRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        if (aborted || interruptRef.current.interrupted) {
            go("COMPLETE")
            onCompleteRef.current(recordsRef.current)
            return
        }
        go("DONE")
    }, [design, disarmGuard, go, locale, prepared, repeat, seed, wakeLock])

    // the closing line, then the result
    useEffect(() => {
        if (phase !== "DONE") return
        const timer = window.setTimeout(() => {
            go("COMPLETE")
            onCompleteRef.current(recordsRef.current)
        }, CE_TIMING.DONE_MS)
        return () => window.clearTimeout(timer)
    }, [go, phase])

    // --- the trials --------------------------------------------------------------------------

    const startMainTrial = useCallback((at: number) => {
        mountTrial("MAIN", at)
    }, [mountTrial])

    // after a trial: the next one, the screen after the practice or the
    // initial estimates, or the end; "End task" during the trial: its dialog
    // first (the next trial waits; the stream's guard is off meanwhile)
    const afterTrial = useCallback((next: () => void, main: boolean) => {
        if (!endTask.trialEnded()) {
            next()
            return
        }
        liveRef.current = false
        if (main) {
            disarmGuard()
            wakeLock.release()
            gapStartRef.current = performance.now()
            setGapHeight(stageRef.current?.getBoundingClientRect().height ?? null)
        }
        setTrialOn(false)
        dialogResumeRef.current = next
    }, [disarmGuard, endTask, wakeLock])

    const onTrialPhase = useCallback((key: number, stage: CeStage, at: number, trialPhase: ExpectancyPhase) => {
        if (key !== trialKeyRef.current || !liveRef.current) return
        // the first main fixation: from here on a restart in this session run is a repeat
        if (stage === "main" && at === 0 && trialPhase === "fixation" && !markerSetRef.current) {
            markerSetRef.current = true
            setRepeatMarker(markerKey)
        }
    }, [markerKey])

    const onTrialDone = useCallback((key: number, stage: CeStage, at: number, result: ExpectancyTrialRecord) => {
        if (key !== trialKeyRef.current || !liveRef.current) return
        pushRecord(trialRecord(stage, at, result, null))
        if (stage === "practice") {
            afterTrial(() => {
                if (at + 1 < CE_STRUCTURE.PRACTICE_TRIALS) {
                    mountTrial("PRACTICE", at + 1)
                    return
                }
                liveRef.current = false
                setTrialOn(false)
                // the frame's practice label goes off now
                reportPracticeEnded()
                go("PRACTICE_DONE")
            }, false)
            return
        }
        if (stage === "baseline") {
            afterTrial(() => {
                if (at + 1 < CE_STRUCTURE.BASELINE_ITEMS) {
                    mountTrial("BASELINE", at + 1)
                    return
                }
                liveRef.current = false
                setTrialOn(false)
                go("MAIN_READY")
            }, false)
            return
        }
        // the 48th trial ends the run (no dialog after it)
        if (at + 1 >= CE_STRUCTURE.MAIN_TRIALS) {
            finish(false)
            return
        }
        afterTrial(() => startMainTrial(at + 1), true)
    }, [afterTrial, finish, go, mountTrial, pushRecord, startMainTrial, trialRecord])

    // --- interruptions --------------------------------------------------------------------------

    // a main trial: the run ends; the trial on screen is technically invalid
    // (an answer it had is discarded), never shown again
    const interruptMain = useCallback((reason: CeInterruptReason) => {
        if (phaseRef.current !== "MAIN" || !liveRef.current) return
        liveRef.current = false
        const at = indexRef.current
        pushRecord(trialRecord("main", at, null, reason))
        interruptRef.current = { interrupted: true, interruptReason: reason, interruptTrial: at + 1 }
        blurInterruptRef.current = reason === "blur" ? performance.now() : null
        setInterruptReason(reason)
        disarmGuard()
        wakeLock.release()
        endTask.cancel()
        setTrialOn(false)
        go("INTERRUPTED")
    }, [disarmGuard, endTask, go, pushRecord, trialRecord, wakeLock])

    // a tab or app switch blurs the window first: a hidden page right after
    // an interruption by "blur" records the cause "hidden"
    const hiddenAfterBlur = useCallback(() => {
        const blurredAt = blurInterruptRef.current
        blurInterruptRef.current = null
        if (blurredAt === null || phaseRef.current !== "INTERRUPTED") return
        if (ceCauseAfterHidden("blur", performance.now() - blurredAt) !== "hidden") return
        const at = (interruptRef.current.interruptTrial ?? 1) - 1
        pushRecord(trialRecord("main", at, null, "hidden"))
        interruptRef.current = { ...interruptRef.current, interruptReason: "hidden" }
        setInterruptReason("hidden")
    }, [pushRecord, trialRecord])

    // the practice or an initial estimate: it pauses and is asked again
    const pauseTrial = useCallback((next: Phase) => {
        liveRef.current = false
        endTask.cancel()
        setTrialOn(false)
        go(next)
    }, [endTask, go])

    const onInterruption = useCallback((reason: CeInterruptReason) => {
        const now = phaseRef.current
        if (now === "MAIN") {
            interruptMain(reason)
            return
        }
        // the practice and the initial estimates are not guarded against window changes
        if (reason !== "hidden" && reason !== "blur") return
        if (now === "PRACTICE" && liveRef.current) pauseTrial("PRACTICE_PAUSED")
        else if (now === "BASELINE" && liveRef.current) pauseTrial("BASELINE_PAUSED")
    }, [interruptMain, pauseTrial])
    useEffect(() => {
        interruptHandlerRef.current = onInterruption
    }, [onInterruption])

    useEffect(() => {
        const onVisibility = () => {
            if (document.hidden) {
                interruptHandlerRef.current("hidden")
                hiddenAfterBlur()
            } else {
                wakeLock.renew()
            }
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target === window) interruptHandlerRef.current("blur")
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
        }
    }, [hiddenAfterBlur, wakeLock])
    useEffect(() => () => wakeLock.release(), [wakeLock])

    // keys: on the screens the runner's held-key guard sees every keydown (so
    // a key held into a trial never answers there); while a trial is in the
    // DOM its own listener does that, and the runner only keeps the page from
    // scrolling
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (!trialMountedRef.current) {
                keyGuard.keyDown(event)
                return
            }
            if (SCROLL_KEYS.has(event.key) && !isControlTarget(event.target)) event.preventDefault()
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [keyGuard])

    // --- the buttons of the screens -------------------------------------------------------------

    const onStartPractice = () => {
        if (!isArmed() || document.hidden) return
        mountTrial("PRACTICE", 0)
    }
    const onStartBaseline = () => {
        if (!isArmed() || document.hidden) return
        mountTrial("BASELINE", 0)
    }
    const onStartMain = () => {
        if (!isArmed() || document.hidden) return
        mainStartRef.current = performance.now()
        armGuard()
        wakeLock.request()
        startMainTrial(0)
    }
    const onContinuePractice = () => {
        if (!isArmed() || document.hidden) return
        mountTrial("PRACTICE", indexRef.current)
    }
    const onContinueBaseline = () => {
        if (!isArmed() || document.hidden) return
        mountTrial("BASELINE", indexRef.current)
    }
    const onFinishInterrupted = () => {
        if (isArmed()) finish(false)
    }
    // "End task": during a trial after that trial, elsewhere at once
    const onRequestEnd = () => {
        const now = phaseRef.current
        if (now === "DONE" || now === "COMPLETE" || now === "INTERRUPTED") return
        endTask.request(liveRef.current, RUN_PHASE_OF[now])
    }
    const onCancelEnd = () => {
        endTask.cancel()
        const resume = dialogResumeRef.current
        dialogResumeRef.current = null
        if (!resume) return
        if (phaseRef.current === "MAIN") {
            // the pause in the stream is recorded; the guard, the screen and
            // the stage come back before the next trial
            if (gapStartRef.current !== null) gapsRef.current = [...gapsRef.current, { after: indexRef.current + 1, ms: Math.round(performance.now() - gapStartRef.current) }]
            gapStartRef.current = null
            setGapHeight(null)
            armGuard()
            wakeLock.request()
            if (stageRef.current) revealArea(stageRef.current)
        }
        resume()
        if (phaseRef.current === "MAIN" && document.hidden) interruptHandlerRef.current("hidden")
    }
    const onConfirmEnd = () => {
        endTask.confirm()
        finish(true, endTask.stateRef.current.phase)
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const stage = STAGE_OF[phase] ?? null
    const onStage = phase === "PRACTICE" || phase === "BASELINE" || phase === "MAIN"
    const dialogOpen = endTask.state.open
    const shape: CeAnyShape | null = !trialOn ? null : phase === "PRACTICE" ? "square" : phase === "BASELINE" ? prepared.baselineOrder[index] : phase === "MAIN" ? ceShapeOf(mainItems[index].role, design.csPlusShape) : null
    const practiceStage = phase === "PRACTICE" || phase === "PRACTICE_PAUSED"
    const showScreen = SCREEN_PHASES.has(phase) && !dialogOpen

    return (
        <div
            className="flex w-full max-w-2xl flex-col items-center gap-4"
            data-ce-phase={phase}
            data-ce-stage={stage ?? undefined}
            data-ce-index={onStage ? index + 1 : undefined}
            data-ce-shape={shape ?? undefined}
            data-ce-trial-live={trialOn ? "true" : "false"}
            data-ce-repeat={repeat ? "true" : undefined}
        >
            {practiceStage && <PracticeBadge />}

            {showScreen && phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ce-start-screen="">
                    <p className="text-lg font-semibold">First, two practice trials with a grey square. They are not scored.</p>
                    <p className="text-base text-foreground/85">
                        {keyboardLikely
                            ? <span>Click or tap a value, or move with the arrow keys and press Enter.</span>
                            : <span>Tap a value.</span>}
                    </p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartPractice} data-ce-start=""><span>Start practice</span></Button>
                </div>
            )}

            {showScreen && phase === "PRACTICE_DONE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ce-practice-done="">
                    <p className="text-lg font-semibold">The practice is over.</p>
                    {/* drafted: the initial estimates promise no star (none follows them) */}
                    <p className="text-base leading-relaxed text-foreground/85">First, give your expectation for each of the two shapes once, before you have seen an outcome. No outcome is shown for these two estimates.</p>
                    <p className="text-base leading-relaxed text-foreground/85">You have up to 6 seconds for each; your first choice counts.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartBaseline} data-ce-start-baseline=""><span>Give initial expectations</span></Button>
                </div>
            )}

            {showScreen && phase === "MAIN_READY" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ce-main-ready="">
                    <p className="text-lg font-semibold">Now 48 trials follow without a break, each with 3 seconds for your estimate.</p>
                    <p className="text-base leading-relaxed text-foreground/85">Keep the page in front and the window size unchanged until the end (about 4 minutes).</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartMain} data-ce-start-main=""><span>Start 48 trials</span></Button>
                </div>
            )}

            {showScreen && phase === "PRACTICE_PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ce-practice-paused="">
                    <p role="status" className="text-lg font-semibold">The practice paused because the page was in the background or another window was in front. This practice trial is shown again.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onContinuePractice} data-ce-continue-practice=""><span>Continue</span></Button>
                </div>
            )}

            {showScreen && phase === "BASELINE_PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ce-baseline-paused="">
                    <p role="status" className="text-lg font-semibold">The page was in the background or another window was in front. This estimate is asked again.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onContinueBaseline} data-ce-continue-baseline=""><span>Continue</span></Button>
                </div>
            )}

            {phase === "INTERRUPTED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ce-interrupted={interruptReason ?? ""}>
                    <p role="alert" className="text-lg font-semibold">Run interrupted</p>
                    <p className="text-base leading-relaxed text-foreground/85">The page was in the background, another window was in front, or the window size or zoom changed during the trials. This run therefore ends here and is not part of the class results.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onFinishInterrupted} data-ce-finish-interrupted=""><span>Continue</span></Button>
                </div>
            )}

            {/* one stage for every trial: the progress line, the two boxes and
                the scale's place keep their places; between two main trials
                with the end dialog open the stage keeps its height */}
            {onStage && (
                <div ref={stageRef} className="flex w-full flex-col items-center gap-3" style={!trialOn && gapHeight !== null ? { minHeight: gapHeight } : undefined} data-ce-stage-box="">
                    <div role="status" className="flex min-h-[1.5rem] items-end justify-center text-center text-sm font-medium leading-snug text-muted-foreground" data-ce-progress="">
                        {phase === "PRACTICE"
                            ? <span><span>Practice </span>{index + 1}<span> of 2</span></span>
                            : phase === "BASELINE"
                                ? <span><span>Initial estimate </span>{index + 1}<span> of 2</span></span>
                                : <span><span>Trial </span>{index + 1}<span> of 48</span></span>}
                    </div>
                    {trialOn && shape !== null && stage !== null && (
                        <ExpectancyTrial
                            key={trialKey}
                            stimulus={<Cue shape={shape} />}
                            boxPx={CE_BOX_PX}
                            fixationMs={stage === "baseline" ? 0 : CE_TIMING.FIXATION_MS}
                            cueAloneMs={stage === "baseline" ? 0 : CE_TIMING.CUE_ALONE_MS}
                            rating={stage === "baseline" ? BASELINE_RATING : FIXED_RATING}
                            outcome={stage === "practice" ? CE_PRACTICE_OUTCOMES[index] : stage === "main" ? mainItems[index].outcome : null}
                            outcomeMs={CE_TIMING.OUTCOME_MS}
                            blankMs={stage === "baseline" ? CE_TIMING.BASELINE_BLANK_MS : CE_TIMING.BLANK_MS}
                            question={<CueQuestion shape={shape} />}
                            lowLabel={LOW_LABEL}
                            highLabel={HIGH_LABEL}
                            outcomeTexts={OUTCOME_TEXTS}
                            keyGuard={keyGuard}
                            armMs={CE_TIMING.RATING_ARM_MS}
                            showTimeBar
                            ratingHint={stage === "practice" ? PRACTICE_HINT : undefined}
                            lockedNote={LOCKED_NOTE}
                            onPhase={(trialPhase) => onTrialPhase(trialKey, stage, index, trialPhase)}
                            onDone={(record) => onTrialDone(trialKey, stage, index, record)}
                        />
                    )}
                </div>
            )}

            {phase === "DONE" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold" data-ce-done="">Done. Thank you.</p>
            )}

            {/* the only way out, on every screen up to the end; during a trial
                its dialog follows after that trial */}
            <EndTaskControl
                label={<span>End task</span>}
                question={<span>The run will remain incomplete and is not part of the class results. End the task?</span>}
                continueLabel={<span>Continue</span>}
                confirmLabel={<span>End task</span>}
                pendingNote={<span>The question to end the task follows after this trial.</span>}
                state={endTask.state}
                onRequest={onRequestEnd}
                onCancel={onCancelEnd}
                onConfirm={onConfirmEnd}
                keyGuard={keyGuard}
                hidden={phase === "DONE" || phase === "INTERRUPTED"}
            />
        </div>
    )
}

// --- summary --------------------------------------------------------------------------------

function formatNumber(value: number | null | undefined, locale: string, digits = 1): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return NO_VALUE
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: digits }).format(value)
}

// a signed difference; a value that rounds to zero shows no sign
function formatSigned(value: number | null | undefined, locale: string): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return NO_VALUE
    const text = new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 1 }).format(Math.abs(value))
    if (Number(Math.abs(value).toFixed(1)) === 0) return text
    return value > 0 ? `+${text}` : `−${text}`
}

const CURVE = { width: 320, height: 200, left: 36, right: 10, top: 30, bottom: 26, initialGap: 18 } as const

// the person's own curve: the initial estimates apart on the left, then the
// six sections with the two shaded parts; CS+ a solid line with filled
// circles, CS- a dashed line with open squares (never colour alone)
const OwnCurve = ({ basePlus, baseMinus, plus, minus }: { basePlus: number | null; baseMinus: number | null; plus: Array<number | null>; minus: Array<number | null> }) => {
    const { width, height, left, right, top, bottom, initialGap } = CURVE
    const slots = 7
    const slotWidth = (width - left - right - initialGap) / slots
    const x = (slot: number) => left + slotWidth / 2 + slot * slotWidth + (slot > 0 ? initialGap : 0)
    const y = (value: number) => top + ((height - top - bottom) * (100 - value)) / 100
    const sectionLeft = (section: number) => x(section) - slotWidth / 2
    const path = (values: Array<number | null>) => {
        const segments: string[] = []
        values.forEach((value, index) => {
            const previous = index > 0 ? values[index - 1] : null
            if (value !== null && previous !== null) segments.push(`M${x(index)},${y(previous)}L${x(index + 1)},${y(value)}`)
        })
        return segments.join("")
    }
    const plusMarker = (cx: number, cy: number, key: string) => <circle key={key} cx={cx} cy={cy} r="4.5" fill="currentColor" data-ce-own-marker="plus" />
    const minusMarker = (cx: number, cy: number, key: string) => <rect key={key} x={cx - 4} y={cy - 4} width="8" height="8" fill="hsl(var(--card))" stroke="currentColor" strokeWidth="1.8" data-ce-own-marker="minus" />
    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full max-w-[340px] text-foreground" role="img" aria-labelledby="ce-own-curve-title" data-ce-own-curve="">
            <title id="ce-own-curve-title">Your estimates of a star per section of 8 trials</title>
            {/* the two parts of the stream: acquisition (sections 1-4), no star (5-6) */}
            <rect x={sectionLeft(1)} y={top - 4} width={slotWidth * 4} height={height - top - bottom + 4} fill="currentColor" fillOpacity="0.05" />
            <rect x={sectionLeft(5)} y={top - 4} width={slotWidth * 2} height={height - top - bottom + 4} fill="currentColor" fillOpacity="0.1" />
            <text x={sectionLeft(1) + slotWidth * 2} y={top - 10} textAnchor="middle" fontSize="10.5" fill="currentColor" fillOpacity="0.8">Acquisition</text>
            <text x={sectionLeft(5) + slotWidth} y={top - 10} textAnchor="middle" fontSize="10.5" fill="currentColor" fillOpacity="0.8">Outcome withheld</text>
            {[0, 50, 100].map((tick) => (
                <g key={tick}>
                    <line x1={left} x2={width - right} y1={y(tick)} y2={y(tick)} stroke="currentColor" strokeOpacity="0.15" />
                    <text x={left - 6} y={y(tick) + 4} textAnchor="end" fontSize="11" fill="currentColor" fillOpacity="0.7">{tick}</text>
                </g>
            ))}
            <path d={path(plus)} fill="none" stroke="currentColor" strokeWidth="2.2" data-ce-own-line="plus" />
            <path d={path(minus)} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="5 4" data-ce-own-line="minus" />
            {basePlus !== null && plusMarker(x(0) - 5, y(basePlus), "base-plus")}
            {baseMinus !== null && minusMarker(x(0) + 5, y(baseMinus), "base-minus")}
            {plus.map((value, index) => (value === null ? null : plusMarker(x(index + 1), y(value), `p${index}`)))}
            {minus.map((value, index) => (value === null ? null : minusMarker(x(index + 1), y(value), `m${index}`)))}
            <text x={x(0)} y={height - 8} textAnchor="middle" fontSize="10.5" fill="currentColor" fillOpacity="0.75">Initial</text>
            {[1, 2, 3, 4, 5, 6].map((section) => (
                <text key={section} x={x(section)} y={height - 8} textAnchor="middle" fontSize="11" fill="currentColor" fillOpacity="0.75">{section}</text>
            ))}
        </svg>
    )
}

// the line and marker of a role in the legend
const LegendSwatch = ({ role }: { role: "plus" | "minus" }) => (
    <svg width="34" height="12" viewBox="0 0 34 12" aria-hidden="true" focusable="false" className="shrink-0 text-foreground">
        <line x1="1" x2="33" y1="6" y2="6" stroke="currentColor" strokeWidth="2" strokeDasharray={role === "minus" ? "5 4" : undefined} />
        {role === "plus"
            ? <circle cx="17" cy="6" r="4" fill="currentColor" />
            : <rect x="13" y="2" width="8" height="8" fill="hsl(var(--card))" stroke="currentColor" strokeWidth="1.6" />}
    </svg>
)

// compact (the table on a phone): the shape's name for screen readers only
const RoleName = ({ role, csPlusShape, compact = false }: { role: "plus" | "minus"; csPlusShape: CeShape | null; compact?: boolean }) => (
    <span className="inline-flex items-center gap-1">
        {role === "plus" ? <span>CS+</span> : <span>CS−</span>}
        {csPlusShape && (
            <>
                <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-slate-300 bg-white [forced-color-adjust:none]" aria-hidden="true"><ShapeGlyph shape={ceShapeOf(role, csPlusShape)} scale={0.2} /></span>
                <span className={compact ? "sr-only" : undefined}><span>(</span><ShapeName shape={ceShapeOf(role, csPlusShape)} /><span>)</span></span>
            </>
        )}
    </span>
)

const SummaryComp = ({ summary }: { summary: CeSummary; shared?: boolean }) => {
    const locale = useLocale()
    const csPlusShape = summary.csPlusShape
    const plus = [summary.plusS1, summary.plusS2, summary.plusS3, summary.plusS4, summary.plusS5, summary.plusS6]
    const minus = [summary.minusS1, summary.minusS2, summary.minusS3, summary.minusS4, summary.minusS5, summary.minusS6]
    const shown = ceShownCount(summary)
    const missing = summary.missingPlus + summary.missingMinus
    const anyValue = [...plus, ...minus, summary.basePlus, summary.baseMinus].some((value) => value !== null)
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Classical conditioning: differential expectancy learning</p>

            {summary.aborted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-ce-personal="aborted">You ended the task early. This run is not part of the class results.</p>
            )}
            {summary.interrupted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-ce-personal="interrupted">The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during the trials. It is not part of the class results; your values describe this run only.</p>
            )}
            {summary.repeat && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-ce-personal="repeat">This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.</p>
            )}

            <div className="space-y-2" data-ce-curve={summary.curveEvaluable ? "complete" : "incomplete"}>
                <p className="text-base font-semibold text-foreground">Your estimates of a star</p>
                {anyValue && <OwnCurve basePlus={summary.basePlus} baseMinus={summary.baseMinus} plus={plus} minus={minus} />}
                <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-foreground/85" data-ce-own-legend="">
                    <li className="inline-flex items-center gap-2"><LegendSwatch role="plus" /><RoleName role="plus" csPlusShape={csPlusShape} /></li>
                    <li className="inline-flex items-center gap-2"><LegendSwatch role="minus" /><RoleName role="minus" csPlusShape={csPlusShape} /></li>
                </ul>
                {!summary.curveEvaluable && !summary.aborted && !summary.interrupted && (
                    // the specification's empty text of the curve
                    <p className="text-sm leading-relaxed text-foreground/85" data-ce-curve-missing="">The complete curve lacks sufficient estimates in one section.</p>
                )}
                <p className="text-xs leading-relaxed text-muted-foreground">A section value is the mean of your 4 estimates for that shape in a section of 8 trials (at least 3 needed); the initial estimates came before any outcome.</p>
            </div>

            <SummaryGrid>
                <SummaryTile
                    label="CS+ minus CS−, trials 17–32"
                    value={formatSigned(summary.lateDiff, locale)}
                    unit="points"
                    emphasis
                    sub={summary.lateDiff !== null
                        ? <><span>your means: CS+ </span>{formatNumber(summary.latePlus, locale)}<span>, CS− </span>{formatNumber(summary.lateMinus, locale)}</>
                        : <span>For the late acquisition comparison, at least six estimates per shape are needed.</span>}
                />
                <SummaryTile
                    label="Decrease for CS+ to trials 41–48"
                    value={formatSigned(summary.decreasePlus, locale)}
                    unit="points"
                    sub={<span>trials 17–32 minus trials 41–48; positive when the expectation fell</span>}
                />
                <SummaryTile label="Missing estimates" value={missing} sub={<><span>of </span>{shown}<span> trials shown</span></>} />
            </SummaryGrid>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[280px] border-collapse text-sm tabular-nums" data-ce-own-table="">
                    <caption className="pb-1 text-left text-sm font-medium text-foreground">Your mean estimates (%)</caption>
                    <thead>
                        <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                            <th scope="col" className="py-1 pr-2 font-medium"><span className="sr-only">Shape</span></th>
                            <th scope="col" className="px-1 py-1 text-right font-medium">Initial</th>
                            {[1, 2, 3, 4, 5, 6].map((section) => <th key={section} scope="col" className="px-1 py-1 text-right font-medium">{section}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {(["plus", "minus"] as const).map((role) => (
                            <tr key={role} className="border-b border-border/40" data-ce-own-row={role}>
                                <th scope="row" className="whitespace-nowrap py-1.5 pr-1.5 text-left font-medium"><RoleName role={role} csPlusShape={csPlusShape} compact /></th>
                                <td className="px-1 py-1.5 text-right">{formatNumber(role === "plus" ? summary.basePlus : summary.baseMinus, locale)}</td>
                                {(role === "plus" ? plus : minus).map((value, section) => <td key={section} className="px-1 py-1.5 text-right">{formatNumber(value, locale)}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* only now: CS+, CS- and their frequencies */}
            <div className="space-y-1 text-sm leading-relaxed text-foreground/85" data-ce-explanation="">
                {csPlusShape === "circle" && <p>In your run the circle was CS+ and the triangle CS−.</p>}
                {csPlusShape === "triangle" && <p>In your run the triangle was CS+ and the circle CS−.</p>}
                <p>In trials 1–32 the star followed CS+ in 12 of 16 trials (75&nbsp;%) and CS− in 4 of 16 (25&nbsp;%). In trials 33–48 the star appeared after neither shape (0 of 8 each).</p>
                <p>CS+ is the shape that announced the star more often, CS− the one that announced it less often. The star appeared independently of your estimates; the sequence was prepared before the start.</p>
            </div>

            <p className="text-sm leading-relaxed text-foreground/85">There are no right or wrong estimates, and a missing estimate never counts as 0&nbsp;%. These values describe this one run; they are not a diagnosis or a grade.</p>
        </div>
    )
}

// --- the projector's panel after the reveal -----------------------------------------------------

const ProjectorPanelComp = () => (
    <div className="space-y-[2.2vmin] text-slate-900" data-ce-projector-panel="">
        <p className="text-[clamp(0.95rem,2.4vmin,1.8rem)] leading-snug">Half of the class had the circle as CS+, the other half the triangle (random blocks of two); every personal result shows the person&apos;s own shapes.</p>
        <table className="w-full border-collapse text-[clamp(0.95rem,2.4vmin,1.8rem)] leading-tight tabular-nums">
            <thead>
                <tr className="border-b border-slate-300 text-left text-slate-600">
                    <th scope="col" className="py-[0.8vmin] pr-3 font-medium">Part of the run</th>
                    <th scope="col" className="px-3 py-[0.8vmin] font-medium">Trials</th>
                    <th scope="col" className="px-3 py-[0.8vmin] font-medium">Star after CS+</th>
                    <th scope="col" className="py-[0.8vmin] pl-3 font-medium">Star after CS−</th>
                </tr>
            </thead>
            <tbody>
                <tr className="border-b border-slate-100" data-ce-projector-row="initial">
                    <td className="py-[0.8vmin] pr-3">Initial estimate</td>
                    <td className="px-3 py-[0.8vmin]">1 per shape</td>
                    <td className="px-3 py-[0.8vmin]">no outcome shown</td>
                    <td className="py-[0.8vmin] pl-3">no outcome shown</td>
                </tr>
                <tr className="border-b border-slate-100" data-ce-projector-row="acquisition">
                    <td className="py-[0.8vmin] pr-3 font-semibold">Acquisition</td>
                    <td className="px-3 py-[0.8vmin]">1–32</td>
                    <td className="whitespace-nowrap px-3 py-[0.8vmin]">12 of 16 (75&nbsp;%)</td>
                    <td className="whitespace-nowrap py-[0.8vmin] pl-3">4 of 16 (25&nbsp;%)</td>
                </tr>
                <tr className="border-b border-slate-100" data-ce-projector-row="withheld">
                    <td className="py-[0.8vmin] pr-3 font-semibold">Outcome withheld</td>
                    <td className="px-3 py-[0.8vmin]">33–48</td>
                    <td className="whitespace-nowrap px-3 py-[0.8vmin]">0 of 8</td>
                    <td className="whitespace-nowrap py-[0.8vmin] pl-3">0 of 8</td>
                </tr>
            </tbody>
        </table>
        <p className="text-[clamp(0.85rem,2vmin,1.5rem)] leading-snug text-slate-600">The outcomes followed a sequence prepared before the start: in every section of 8 trials each shape appeared 4 times, never more than 3 times in a row. The estimates never changed an outcome or its timing.</p>
    </div>
)

export const classicalExpectancyTask: TaskNode<ClassicalExpectancySettings, CeRecord, CeSummary> = {
    taskName: "classical_expectancy",
    taskVersion: CLASSICAL_EXPECTANCY_TASK_VERSION,
    displayName: "Shapes announce events",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Preview: PreviewComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    ProjectorPanel: { label: "Assignment and frequencies", labelKey: "pages.instructorSession.projector.taskPanel.classical_expectancy", Component: ProjectorPanelComp },
    computeSummary: (records) => computeClassicalExpectancySummary(records),
    validateConfig: () => ({})
}
