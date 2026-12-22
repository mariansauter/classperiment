"use client"
// Discrimination and generalization: judging similar circles, shown to
// students as "Similar shapes, similar expectations" (v0.18.12). Seven own
// black circle outlines (outer diameters 40 to 130 CSS px, a 3-px stroke,
// one fixed centre) on a light 200 x 200 px box; the practice uses an 80-px
// square. The server assigns which trained circle the star follows
// (csPlusSize: small 40 px or large 130 px, random blocks of two); the whole
// sequence is prepared from one seed before the start
// (discriminationGeneralizationLogic.ts) and kept in the tab for the session
// run (a reload keeps it; a restart after the first learning trial is a
// repeat).
//
// The run: "Try the procedure" (two practice trials with the square, a
// star first, then none; not scored), "Start the learning phase" (32
// trials, only 40 and 130 px), the transition text, "Start the test" (28
// questions with all seven sizes). Every trial is the Batch 4 expectancy
// trial (ExpectancyTrial.tsx, Lane C1): 300 ms fixation, 500 ms circle
// alone, then the circle with the question and the eleven buttons 0 to
// 100 % (nothing preselected); in the practice and the learning phase for
// exactly 3,000 ms (the first choice is locked and stays marked, later
// presses are only counted, an early answer never shortens the window),
// then 700 ms of the prepared outcome with the circle still visible (the
// star with "Star appeared" or "No star", in the scale's place) and 300 ms
// blank; in the test until the first choice or at most 4,000 ms, then
// 300 ms blank: no outcome, no "No star". A missing rating is missing,
// never 0. The progress lines: "Practice run n of 2", "Trial n of 32",
// "Comparison n of 28"; no score, no status.
//
// Before the first trial of a phase the stimulus box and the rating area are
// scrolled fully into view below the sticky header (stageReveal, Lane C4);
// before every start screen's button the room is checked (DG_STAGE; else
// the device hint). From the first fixation to the last blank of the
// learning phase and of the test the stage guard watches the window width,
// the zoom, the pinch zoom, the orientation and the stimulus box, and the
// runner watches hidden pages and the window's blur: any of them ends the
// run as interrupted (the trial on screen technically invalid; a page says
// that the run's curve is not part of the class results). At the test's
// start the zoom and the pinch zoom are compared with the learning phase. In
// the practice a hidden page or another window pauses and shows the same
// practice trial again. "Skip task" (EndTaskControl, Lane C2) stands under
// the stage on every screen up to the end; pressed during a trial its dialog
// opens after that trial (a trial is never cut). The first learning
// fixation sets the session run's repeat marker. The screen wake lock is
// held from "Start the learning phase" to the end of the test.
import React, { useCallback, useEffect, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { EndTaskControl, useEndTask } from "./EndTaskControl"
import { ExpectancyTrial } from "./ExpectancyTrial"
import type { ExpectancyPhase, ExpectancyRating, ExpectancyTrialRecord } from "./expectancyTrialLogic"
import { PracticeBadge } from "./practice"
import type { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import { stickyHeaderBottom, waitForAreaVisible } from "./stageReveal"
import { NO_VALUE } from "./summaryFormat"
import {
    DG_DIAMETERS,
    DG_GEOMETRY,
    DG_STAGE,
    DG_STRUCTURE,
    DG_TIMING,
    DISCRIMINATION_GENERALIZATION_TASK_VERSION,
    type DiscriminationGeneralizationSettings
} from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { seededRandom } from "./taskSequence"
import { TimedRatingScale } from "./TimedRatingScale"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import {
    buildDgRun,
    computeDiscriminationGeneralizationSummary,
    dgAssignmentFrom,
    dgCauseAfterHidden,
    dgClearRun,
    dgContingencyWording,
    dgDistanceOf,
    dgIsRepeat,
    dgLoadRun,
    dgPhysicalAtDistance,
    dgRunStorageKey,
    dgTrainingOutcome,
    dgTrialDeviationMs,
    dgViewportLabel,
    dgWindowChange,
    dgWriteRun,
    dgZoomChange,
    type DgCsPlusSize,
    type DgEndRecord,
    type DgInterruptReason,
    type DgPhase,
    type DgRecord,
    type DgRunPhase,
    type DgRunStore,
    type DgSummary,
    type DgTrialRecord
} from "./discriminationGeneralizationLogic"
import { dgCircleGeometry, dgDiameterOf, dgMaterialVersion, dgPracticeSquareGeometry } from "./discriminationGeneralizationMaterials"
import { numberTag } from "../locale"

// --- the material on screen ----------------------------------------------------------------

const BOX_PX = DG_GEOMETRY.BOX_PX
// the light stimulus box of the expectancy trial (its own colours in both themes)
const LIGHT_BOX = "relative flex shrink-0 items-center justify-center overflow-hidden bg-white text-[#1a1a1a] shadow-[0_0_0_1px_#d4d4d4] [forced-color-adjust:none]"
const BLACK = "#000000"
const SCALE_VALUES: readonly number[] = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]

// a circle outline: an SVG of the box's size, the stroke centred on the
// radius, so its outer edge lies at half the outer diameter; every size has
// the box's centre
function CircleStimulus({ physical }: { physical: number }) {
    const geometry = dgCircleGeometry(physical)
    if (!geometry) return null
    return (
        <svg width={BOX_PX} height={BOX_PX} viewBox={`0 0 ${BOX_PX} ${BOX_PX}`} aria-hidden="true" focusable="false" className="block shrink-0 [forced-color-adjust:none]" data-dg-circle={geometry.diameterPx}>
            <circle cx={geometry.centrePx} cy={geometry.centrePx} r={geometry.radiusPx} fill="none" stroke={BLACK} strokeWidth={geometry.strokePx} data-dg-circle-shape="" />
        </svg>
    )
}

// the practice square: 80 px outer edge, the same stroke and centre
function SquareStimulus() {
    const square = dgPracticeSquareGeometry()
    return (
        <svg width={BOX_PX} height={BOX_PX} viewBox={`0 0 ${BOX_PX} ${BOX_PX}`} aria-hidden="true" focusable="false" className="block shrink-0 [forced-color-adjust:none]" data-dg-square={square.outerPx}>
            <rect x={square.offsetPx} y={square.offsetPx} width={square.sidePx} height={square.sidePx} fill="none" stroke={BLACK} strokeWidth={square.strokePx} />
        </svg>
    )
}

// the scale's texts (the specification's ends "sicher kein Stern" / "sicher ein Stern")
const TrainingQuestion = () => <span>How likely is a star to appear now?</span>
const TestQuestion = () => <span>How likely would a star be with this circle?</span>
const LowLabel = () => <span>{"0\u00a0% – certainly no star"}</span>
const HighLabel = () => <span>{"100\u00a0% – certainly a star"}</span>

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Similar shapes, similar expectations</h3>
        {/* the specification's introduction (German: verbatim) */}
        <p>Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.</p>
        <p>{"Tap or click one of the eleven percentages from 0 to 100\u00a0%, or move to it with the arrow keys and press Enter. Your first choice counts."}</p>
        <p>In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons</p>
    </div>
)

// a static example: the practice square and the scale with its question
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-3" aria-hidden="true">
        <div className={LIGHT_BOX} style={{ width: BOX_PX, height: BOX_PX }}>
            <SquareStimulus />
        </div>
        <p className="text-center text-base font-semibold leading-snug text-foreground"><TrainingQuestion /></p>
        <div className="grid w-full grid-cols-6 gap-1">
            {SCALE_VALUES.map((value, index) => (
                <span key={value} className={cn("flex min-h-[36px] items-center justify-center rounded-lg border border-border bg-card text-xs font-semibold tabular-nums text-foreground", index === 6 && "col-start-2")}>{`${value}\u00a0%`}</span>
            ))}
        </div>
        <div className="flex w-full items-start justify-between gap-4 text-xs font-medium text-muted-foreground">
            <LowLabel />
            <HighLabel />
        </div>
    </div>
)

// the stage before a trial is mounted (the first of a phase, or while the
// end dialog is open): the same layout as the expectancy trial at rest, an
// empty box over the scale's hidden place, so revealing it reveals the
// trial's area
function StagePlaceholder({ question, keyGuard }: { question: React.ReactNode; keyGuard: ReturnType<typeof useKeyPressGuard> }) {
    return (
        <div className="flex w-full flex-col items-center gap-4" aria-hidden="true" data-dg-placeholder="">
            <div className="flex items-start justify-center gap-4">
                <div className={LIGHT_BOX} style={{ width: BOX_PX, height: BOX_PX }} />
            </div>
            <div className="relative grid w-full max-w-[40rem]">
                <div className="invisible col-start-1 row-start-1 [&_*]:![transition:none]" inert>
                    <TimedRatingScale values={SCALE_VALUES} renderValue={(value) => `${value}\u00a0%`} question={question} lowLabel={<LowLabel />} highLabel={<HighLabel />} armMs={0} keyGuard={keyGuard} onAnswer={() => undefined} digitKeys={false} />
                </div>
            </div>
        </div>
    )
}

// --- the run's seed, kept for the tab ------------------------------------------------------

function tabStore(): DgRunStore | null {
    try {
        return typeof window !== "undefined" ? window.sessionStorage : null
    } catch {
        return null
    }
}

// the page of a run outside a session (/try)
function pagePath(): string {
    return typeof window !== "undefined" ? `${window.location.pathname}${window.location.search}` : ""
}

// --- runner ---------------------------------------------------------------------------------

type Phase = "START" | "PRACTICE" | "PRACTICE_PAUSED" | "LEARN_INTRO" | "TRAINING" | "TRANSITION" | "TEST" | "INTERRUPTED" | "DONE" | "COMPLETE"
type TrialPhase = "PRACTICE" | "TRAINING" | "TEST"

const TRIAL_PHASES: ReadonlySet<Phase> = new Set<Phase>(["PRACTICE", "TRAINING", "TEST"])
// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_PAUSED", "LEARN_INTRO", "TRANSITION", "INTERRUPTED"])
// the screens whose start button waits for the room check
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "LEARN_INTRO", "TRANSITION"])
// keys that would scroll the page: never while a trial is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])

const TRIALS_OF: Record<TrialPhase, number> = {
    PRACTICE: DG_STRUCTURE.PRACTICE_TRIALS,
    TRAINING: DG_STRUCTURE.TRAINING_TRIALS,
    TEST: DG_STRUCTURE.TEST_TRIALS
}
const RECORD_PHASE: Record<TrialPhase, DgPhase> = { PRACTICE: "practice", TRAINING: "training", TEST: "test" }
const FIXED_RATING: ExpectancyRating = { kind: "fixed", ms: DG_TIMING.TRAINING_RATING_MS }
const TEST_RATING: ExpectancyRating = { kind: "untilAnswer", limitMs: DG_TIMING.TEST_LIMIT_MS }

// the part of the run a "Skip task" belongs to
function runPhaseOf(phase: Phase): DgRunPhase {
    if (phase === "PRACTICE" || phase === "PRACTICE_PAUSED") return "practice"
    if (phase === "LEARN_INTRO") return "learnIntro"
    if (phase === "TRAINING") return "training"
    if (phase === "TRANSITION") return "transition"
    if (phase === "TEST") return "test"
    return "start"
}

function isTrialPhase(phase: Phase): phase is TrialPhase {
    return TRIAL_PHASES.has(phase)
}

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: DiscriminationGeneralizationSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: DgRecord[]) => void
}) => {
    const locale = useLocale()
    const keyGuard = useKeyPressGuard()
    const endTask = useEndTask()
    // the interface language at the start: the material version of the run
    const [uiLanguage] = useState(() => locale)
    // the run's key in the tab: the session run, on /try the page
    const [runKey] = useState(() => dgRunStorageKey(runContext, pagePath()))
    const [run] = useState(() => dgLoadRun(tabStore(), runKey))
    // the circle with the star: the server's assignment (a runner without
    // one draws it from the seed, so a reload keeps it)
    const [design] = useState(() => dgAssignmentFrom(assignment, seededRandom(run.seed ^ 0x2545f491)))
    const [prepared] = useState(() => {
        const plan = buildDgRun(run.seed)
        return { ...plan, trainingFlat: plan.training.flat(), testFlat: plan.test.flat() }
    })
    const [markerKey] = useState(() => repeatMarkerKey("discrimination_generalization", runContext))
    const [repeat] = useState(() => dgIsRepeat(runContext, hasRepeatMarker(markerKey), run.reloadRestart))
    // a session run keeps its seed after the end; fixed at mount
    const [isSession] = useState(() => runContext?.kind === "session")
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))

    const [phase, setPhase] = useState<Phase>("START")
    // the trial within its phase (0-based)
    const [index, setIndex] = useState(0)
    // a trial is mounted (else the placeholder holds the stage)
    const [mounted, setMounted] = useState(false)
    const [trialKey, setTrialKey] = useState(0)
    const [revealFailed, setRevealFailed] = useState(false)
    const [interruptReason, setInterruptReason] = useState<DgInterruptReason | null>(null)
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")

    const recordsRef = useRef<DgRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const indexRef = useRef(0)
    const mountedRef = useRef(false)
    // the guard watches the current trial phase
    const guardArmedRef = useRef(false)
    // the window at the first arming of the phase, and of the learning phase
    const phaseSnapshotRef = useRef<StageSnapshot | null>(null)
    const trainingSnapshotRef = useRef<StageSnapshot | null>(null)
    const viewportRef = useRef<string | null>(null)
    const startedRef = useRef(false)
    const mainStartRef = useRef<number | null>(null)
    const armedAtRef = useRef(0)
    // the next trial follows an end dialog (a failed reveal does not block it)
    const afterDialogRef = useRef(false)
    const interruptRef = useRef<Pick<DgEndRecord, "interrupted" | "interruptPhase" | "interruptReason" | "interruptTrial">>({ interrupted: false, interruptPhase: null, interruptReason: null, interruptTrial: null })
    // an interruption by "blur": its trial and moment (a hidden page right
    // after it makes the cause "hidden")
    const blurInterruptRef = useRef<{ position: number; at: number } | null>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const progressRef = useRef<HTMLDivElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptHandlerRef = useRef<(reason: DgInterruptReason) => void>(() => undefined)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptHandlerRef.current(reason), []))

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + DG_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + DG_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const stopGuard = useCallback(() => {
        disarmGuard()
        guardArmedRef.current = false
    }, [disarmGuard])

    const setIndexBoth = useCallback((next: number) => {
        indexRef.current = next
        setIndex(next)
    }, [])

    // --- the room before a start button -------------------------------------------------

    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeRef.current
            if (!box) return
            // the stage's width, and the box with its scale below the sticky header
            const fits = box.getBoundingClientRect().width >= DG_STAGE.width - 0.5 && window.innerHeight - stickyHeaderBottom() >= DG_STAGE.height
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

    // the screen's main button takes the focus, so keyboard users press Enter
    const buttonReady = phase === "PRACTICE_PAUSED" || phase === "INTERRUPTED" || (fitEnabled && fit === "ok")
    // (not while the end dialog is open: its Continue has the focus, and
    // after its Cancel the focus returns to "Skip task")
    useEffect(() => {
        if (buttonReady && !endTask.stateRef.current.open) screenButtonRef.current?.focus({ preventScroll: true })
    }, [buttonReady, endTask.stateRef, phase])

    // --- records and the end of the run ------------------------------------------------------

    const pushRecord = useCallback((entry: DgTrialRecord) => {
        // a practice trial shown again replaces its earlier record
        recordsRef.current = [
            ...recordsRef.current.filter((item) => !(item.kind === "trial" && item.phase === entry.phase && item.position === entry.position)),
            entry
        ]
    }, [])

    const trialBase = useCallback((trialPhase: TrialPhase, position: number) => {
        const phaseName = RECORD_PHASE[trialPhase]
        const physical = trialPhase === "TRAINING" ? prepared.trainingFlat[position] : trialPhase === "TEST" ? prepared.testFlat[position] : null
        const perSection = trialPhase === "TRAINING" ? DG_STRUCTURE.SECTION_TRIALS : DG_DIAMETERS.length
        return {
            kind: "trial" as const,
            phase: phaseName,
            isPractice: trialPhase === "PRACTICE",
            position: position + 1,
            section: trialPhase === "PRACTICE" ? 0 : Math.floor(position / perSection) + 1,
            physical: physical ?? null,
            diameterPx: typeof physical === "number" ? dgDiameterOf(physical) : null,
            distance: typeof physical === "number" ? dgDistanceOf(physical, design.csPlusSize) : null,
            outcome: trialPhase === "PRACTICE" ? prepared.practice[position] ?? null : trialPhase === "TRAINING" && typeof physical === "number" ? dgTrainingOutcome(physical, design.csPlusSize) : null
        }
    }, [design, prepared])

    const finish = useCallback((kind: "complete" | "ended" | "interrupted") => {
        stopGuard()
        wakeLock.release()
        const trainingStarted = recordsRef.current.some((item) => item.kind === "trial" && item.phase === "training") || startedRef.current
        const ended = kind === "ended"
        const end: DgEndRecord = {
            kind: "end",
            materialVersion: dgMaterialVersion(uiLanguage),
            uiLanguage,
            csPlusSize: design.csPlusSize,
            seed: run.seed,
            training: prepared.training,
            test: prepared.test,
            skipped: ended && !trainingStarted,
            aborted: ended && trainingStarted,
            abortPhase: ended ? ((endTask.stateRef.current.phase as DgRunPhase | null) ?? runPhaseOf(phaseRef.current)) : null,
            ...interruptRef.current,
            repeat,
            reloadRestart: run.reloadRestart,
            durationSec: mainStartRef.current !== null ? Math.round((performance.now() - mainStartRef.current) / 1000) : null,
            viewport: viewportRef.current ?? dgViewportLabel(captureStage(window))
        }
        recordsRef.current = [...recordsRef.current, end]
        // on /try the next start draws a new sequence; in a session the seed
        // stays for the session run
        if (!isSession) dgClearRun(tabStore(), runKey)
        if (kind === "complete") {
            go("DONE")
            return
        }
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [design, endTask.stateRef, go, isSession, prepared, repeat, run, runKey, stopGuard, uiLanguage, wakeLock])

    // the closing line, then the result
    useEffect(() => {
        if (phase !== "DONE") return
        const timer = window.setTimeout(() => {
            go("COMPLETE")
            onCompleteRef.current(recordsRef.current)
        }, DG_TIMING.DONE_MS)
        return () => window.clearTimeout(timer)
    }, [go, phase])

    // --- the trials -------------------------------------------------------------------------

    const mountTrial = useCallback(() => {
        if (mountedRef.current || !isTrialPhase(phaseRef.current)) return
        mountedRef.current = true
        afterDialogRef.current = false
        setTrialKey((key) => key + 1)
        setMounted(true)
    }, [])

    // the reveal before the first trial of a phase failed: back to its screen
    const failReveal = useCallback(() => {
        const now = phaseRef.current
        setRevealFailed(true)
        if (now === "PRACTICE") go("START")
        else if (now === "TRAINING") {
            wakeLock.release()
            go("LEARN_INTRO")
        } else if (now === "TEST") {
            wakeLock.release()
            go("TRANSITION")
        }
    }, [go, wakeLock])

    // the stage into view, then the trial; while the end dialog is open the
    // placeholder stays
    const needsReveal = isTrialPhase(phase) && !mounted && !endTask.state.open && !endTask.state.confirmed
    useEffect(() => {
        if (!needsReveal) return
        const stage = stageRef.current
        if (!stage) return
        let alive = true
        let busy = false
        const attempt = async () => {
            if (busy || document.hidden) return
            busy = true
            const visible = await waitForAreaVisible(stage, { also: [progressRef.current] })
            busy = false
            if (!alive || mountedRef.current) return
            if (visible) {
                mountTrial()
                return
            }
            // a hidden page: the next attempt when it is back
            if (document.hidden) return
            if (indexRef.current === 0 && !afterDialogRef.current) failReveal()
            else mountTrial()
        }
        void attempt()
        const onVisibility = () => {
            if (!document.hidden) void attempt()
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => {
            alive = false
            document.removeEventListener("visibilitychange", onVisibility)
        }
    }, [failReveal, mountTrial, needsReveal])

    // the phases a trial reports: the first learning fixation sets the
    // repeat marker; the first fixation of the learning phase and of the
    // test (again after an end dialog) arms the guard on the stage
    const onTrialPhase = useCallback((shown: ExpectancyPhase) => {
        if (shown !== "fixation") return
        const now = phaseRef.current
        if (now === "TRAINING" && !startedRef.current) {
            startedRef.current = true
            setRepeatMarker(markerKey)
            dgWriteRun(tabStore(), runKey, { seed: run.seed, started: true })
            mainStartRef.current = performance.now()
        }
        if ((now === "TRAINING" || now === "TEST") && !guardArmedRef.current) {
            const snapshot = armGuard({ element: stageRef.current, orientation: true })
            guardArmedRef.current = true
            if (!phaseSnapshotRef.current) phaseSnapshotRef.current = snapshot
            if (now === "TRAINING" && !trainingSnapshotRef.current) {
                trainingSnapshotRef.current = snapshot
                viewportRef.current = dgViewportLabel(snapshot)
            }
            if (document.hidden) interruptHandlerRef.current("hidden")
        }
    }, [armGuard, markerKey, run, runKey])

    const onTrialDone = useCallback((result: ExpectancyTrialRecord) => {
        const now = phaseRef.current
        if (!isTrialPhase(now) || !mountedRef.current) return
        const position = indexRef.current
        const phaseName = RECORD_PHASE[now]
        pushRecord({
            ...trialBase(now, position),
            result: result.rating !== null ? "answer" : "missing",
            rating: result.rating,
            rtMs: result.rtMs,
            inputMode: result.inputMode,
            laterPresses: result.laterPresses,
            earlyPresses: result.earlyPresses,
            measured: { ...result.measured },
            timingFaults: [...result.timingFaults],
            deviationMs: dgTrialDeviationMs(phaseName, result.measured),
            technicalReason: null
        })
        const last = position + 1 >= TRIALS_OF[now]
        if (now === "TEST" && last) {
            // the run ends after its last question anyway
            mountedRef.current = false
            endTask.cancel()
            finish("complete")
            return
        }
        if (last) {
            // the end of the practice or of the learning phase: its screen
            // follows; a waiting "Skip task" opens its dialog there
            mountedRef.current = false
            setMounted(false)
            // (the screen stays on through the transition text until the test ends)
            if (now === "TRAINING") stopGuard()
            else reportPracticeEnded()
            go(now === "PRACTICE" ? "LEARN_INTRO" : "TRANSITION")
            endTask.trialEnded()
            return
        }
        setIndexBoth(position + 1)
        if (endTask.trialEnded()) {
            // the dialog opens between two trials: the guard is off meanwhile
            mountedRef.current = false
            afterDialogRef.current = true
            stopGuard()
            setMounted(false)
            return
        }
        // the next trial at once (its own key)
        setTrialKey((key) => key + 1)
    }, [endTask, finish, go, pushRecord, setIndexBoth, stopGuard, trialBase])

    // --- interruptions ------------------------------------------------------------------------

    const onInterruption = useCallback((reason: DgInterruptReason) => {
        const now = phaseRef.current
        if (!isTrialPhase(now) || !mountedRef.current) return
        if (now === "PRACTICE") {
            // the practice is not guarded against window changes; a hidden
            // page or another window shows the same practice trial again
            if (reason !== "hidden" && reason !== "blur") return
            mountedRef.current = false
            setMounted(false)
            endTask.cancel()
            go("PRACTICE_PAUSED")
            return
        }
        // the learning phase or the test: the run ends; the trial on screen
        // is technically invalid (an answer it had is discarded)
        const position = indexRef.current
        pushRecord({
            ...trialBase(now, position),
            result: "technical",
            rating: null,
            rtMs: null,
            inputMode: null,
            laterPresses: 0,
            earlyPresses: 0,
            measured: null,
            timingFaults: [],
            deviationMs: null,
            technicalReason: reason
        })
        interruptRef.current = { interrupted: true, interruptPhase: now === "TRAINING" ? "training" : "test", interruptReason: reason, interruptTrial: position + 1 }
        blurInterruptRef.current = reason === "blur" ? { position, at: performance.now() } : null
        mountedRef.current = false
        setMounted(false)
        stopGuard()
        wakeLock.release()
        endTask.cancel()
        setInterruptReason(reason)
        go("INTERRUPTED")
    }, [endTask, go, pushRecord, stopGuard, trialBase, wakeLock])
    useEffect(() => {
        interruptHandlerRef.current = onInterruption
    }, [onInterruption])

    // a tab or app switch blurs the window first: a hidden page right after
    // an interruption by "blur" records the cause "hidden"
    const hiddenAfterBlur = useCallback(() => {
        const blurred = blurInterruptRef.current
        blurInterruptRef.current = null
        if (!blurred || phaseRef.current !== "INTERRUPTED") return
        if (dgCauseAfterHidden("blur", performance.now() - blurred.at) !== "hidden") return
        recordsRef.current = recordsRef.current.map((item) => (item.kind === "trial" && item.result === "technical" && item.position === blurred.position + 1 && item.technicalReason === "blur" ? { ...item, technicalReason: "hidden" } : item))
        interruptRef.current = { ...interruptRef.current, interruptReason: "hidden" }
        setInterruptReason("hidden")
    }, [])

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

    // Keys: while a trial is mounted, its own listener passes every keydown
    // to the key-press guard (Lane C1), so this one only stops the keys that
    // would scroll the page outside the scale and the buttons; on the
    // screens it records every keydown, so a key held from before is known
    // when the next scale opens
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            if (mountedRef.current) {
                const onControl = event.target instanceof Element && event.target.closest("button, [role='group']") !== null
                if (SCROLL_KEYS.has(event.key) && !onControl) event.preventDefault()
                return
            }
            keyGuard.keyDown(event)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [keyGuard])

    // --- the buttons of the screens -------------------------------------------------------------

    const startTrials = useCallback((next: TrialPhase, from: number) => {
        setRevealFailed(false)
        guardArmedRef.current = false
        afterDialogRef.current = false
        if (next !== "PRACTICE") phaseSnapshotRef.current = null
        mountedRef.current = false
        setMounted(false)
        setIndexBoth(from)
        go(next)
    }, [go, setIndexBoth])

    const onStartPractice = () => {
        if (!isArmed() || document.hidden || fit !== "ok") return
        startTrials("PRACTICE", 0)
    }
    const onContinuePractice = () => {
        if (!isArmed() || document.hidden) return
        startTrials("PRACTICE", indexRef.current)
    }
    const onStartTraining = () => {
        if (!isArmed() || document.hidden || fit !== "ok") return
        wakeLock.request()
        startTrials("TRAINING", 0)
    }
    const onStartTest = () => {
        if (!isArmed() || document.hidden || fit !== "ok") return
        // the circles' size in CSS px follows the zoom: a change since the
        // learning phase ends the run at the test's start
        const training = trainingSnapshotRef.current
        const change = training ? dgZoomChange(training, captureStage(window)) : null
        if (change) {
            interruptRef.current = { interrupted: true, interruptPhase: "test", interruptReason: change, interruptTrial: 0 }
            setInterruptReason(change)
            go("INTERRUPTED")
            return
        }
        wakeLock.request()
        startTrials("TEST", 0)
    }
    const onFinishInterrupted = () => {
        if (isArmed()) finish("interrupted")
    }

    // "Skip task": during a trial after that trial, elsewhere at once
    const onRequestEnd = () => {
        const now = phaseRef.current
        if (now === "INTERRUPTED" || now === "DONE" || now === "COMPLETE") return
        endTask.request(mountedRef.current, runPhaseOf(now))
    }
    const onCancelEnd = () => {
        endTask.cancel()
        const now = phaseRef.current
        // the window must not have changed while the dialog was open (the
        // guard was off): a change ends the run before the next trial
        if ((now === "TRAINING" || now === "TEST") && !mountedRef.current && phaseSnapshotRef.current) {
            const change = dgWindowChange(phaseSnapshotRef.current, captureStage(window, { orientation: currentOrientation() }))
            if (change) {
                interruptRef.current = { interrupted: true, interruptPhase: now === "TRAINING" ? "training" : "test", interruptReason: change, interruptTrial: indexRef.current + 1 }
                wakeLock.release()
                setInterruptReason(change)
                go("INTERRUPTED")
            }
        }
        // otherwise the stage is revealed again and the next trial follows (needsReveal)
    }
    const onConfirmEnd = () => {
        endTask.confirm()
        finish("ended")
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const onTrialScreen = isTrialPhase(phase)
    const trialPhase: TrialPhase | null = onTrialScreen ? phase : null
    const physical = trialPhase === "TRAINING" ? prepared.trainingFlat[index] : trialPhase === "TEST" ? prepared.testFlat[index] : null
    const question = trialPhase === "TEST" ? <TestQuestion /> : <TrainingQuestion />
    const outcome = trialPhase === "PRACTICE" ? prepared.practice[index] ?? null : trialPhase === "TRAINING" && typeof physical === "number" ? dgTrainingOutcome(physical, design.csPlusSize) : null
    const exitVisible = phase !== "INTERRUPTED" && phase !== "DONE"

    return (
        // below 640 px the runner takes back the padding of the stage and
        // of the task page (12 + 16 px each side; the font_size_jol
        // pattern), so the probe and the stage get the window minus the
        // main column's 16 px on each side (DG_STAGE.chrome), exactly the
        // page's visible (unclipped) width: a 320-px phone offers the 288 px
        // the stage needs; the texts keep a padding of their own
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-2xl flex-col items-center gap-4 sm:mx-0 sm:w-full"
            data-dg-phase={phase}
            data-dg-index={onTrialScreen ? index + 1 : undefined}
            data-dg-cs-plus={design.csPlusSize}
            data-dg-physical={typeof physical === "number" ? physical : undefined}
            data-dg-mounted={onTrialScreen ? (mounted ? "true" : "false") : undefined}
            data-dg-repeat={repeat ? "true" : undefined}
        >
            {(phase === "PRACTICE" || phase === "PRACTICE_PAUSED") && <PracticeBadge />}

            {/* the runner's width, for the room check of the start screens */}
            {fitEnabled && <div ref={probeRef} className="h-0 w-full" aria-hidden="true" data-dg-probe="" />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-dg-start-screen="">
                    <p className="text-lg font-semibold">First, two practice runs with a square. They are not scored.</p>
                    <p className="text-base leading-relaxed text-foreground/85">Tap or click a percentage, or move to it with the arrow keys and press Enter.</p>
                    {revealFailed && <p role="status" className="text-sm font-medium text-foreground" data-dg-reveal-failed="">The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.</p>}
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && (
                        <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onStartPractice} data-dg-start="">Try the procedure</Button>
                    )}
                </div>
            )}

            {/* one stage for every trial: the progress line, the box and the
                reserved rating area keep their places */}
            {onTrialScreen && (
                <div className="flex w-full flex-col items-center gap-3" data-dg-trial-area="">
                    <div ref={progressRef} role="status" className="flex min-h-[1.5rem] items-end justify-center text-center text-sm font-medium leading-snug text-muted-foreground" data-dg-progress="">
                        {trialPhase === "PRACTICE"
                            ? <span><span>Practice run </span>{index + 1}<span> of 2</span></span>
                            : trialPhase === "TRAINING"
                                ? <span><span>Trial </span>{index + 1}<span> of 32</span></span>
                                : <span><span>Comparison </span>{index + 1}<span> of 28</span></span>}
                    </div>
                    <div ref={stageRef} className="flex w-full flex-col items-center" data-dg-stage="">
                        {mounted ? (
                            <ExpectancyTrial
                                key={trialKey}
                                stimulus={trialPhase === "PRACTICE" || typeof physical !== "number" ? <SquareStimulus /> : <CircleStimulus physical={physical} />}
                                boxPx={BOX_PX}
                                outcomePlacement="inRatingArea"
                                fixationMs={DG_TIMING.FIXATION_MS}
                                cueAloneMs={DG_TIMING.CUE_ALONE_MS}
                                rating={trialPhase === "TEST" ? TEST_RATING : FIXED_RATING}
                                outcome={outcome}
                                outcomeMs={DG_TIMING.OUTCOME_MS}
                                blankMs={DG_TIMING.BLANK_MS}
                                question={question}
                                lowLabel={<LowLabel />}
                                highLabel={<HighLabel />}
                                outcomeTexts={{ star: <span>Star appeared</span>, none: <span>No star</span> }}
                                keyGuard={keyGuard}
                                armMs={DG_TIMING.RATING_ARM_MS}
                                lockedNote={<span>Your choice is saved.</span>}
                                onPhase={onTrialPhase}
                                onDone={onTrialDone}
                            />
                        ) : (
                            <StagePlaceholder question={question} keyGuard={keyGuard} />
                        )}
                    </div>
                </div>
            )}

            {phase === "PRACTICE_PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-dg-practice-paused="">
                    <p role="status" className="text-lg font-semibold">The practice paused because the page was in the background or another window was in front. This practice run is shown again.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onContinuePractice} data-dg-continue-practice="">Continue</Button>
                </div>
            )}

            {phase === "LEARN_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-dg-learn-intro="">
                    <p className="text-lg font-semibold">The practice is over. Now the learning phase with circles follows.</p>
                    <p className="text-base leading-relaxed text-foreground/85">Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.</p>
                    {revealFailed && <p role="status" className="text-sm font-medium text-foreground" data-dg-reveal-failed="">The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.</p>}
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && (
                        <Button ref={screenButtonRef} size="lg" className="h-auto min-h-12 whitespace-normal py-2 text-balance" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onStartTraining} data-dg-start-training="">Start the learning phase</Button>
                    )}
                </div>
            )}

            {phase === "TRANSITION" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-dg-transition="">
                    {/* the specification's transition text, verbatim in German */}
                    <p className="text-lg font-semibold leading-relaxed">Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.</p>
                    {revealFailed && <p role="status" className="text-sm font-medium text-foreground" data-dg-reveal-failed="">The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.</p>}
                    {fit === "tooSmall" && <StageFitNotice />}
                    {fit !== "tooSmall" && (
                        <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onStartTest} data-dg-start-test="">Start the test</Button>
                    )}
                </div>
            )}

            {phase === "INTERRUPTED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-dg-interrupted={interruptReason ?? ""}>
                    <p role="alert" className="text-lg font-semibold">Run interrupted</p>
                    <p className="text-base leading-relaxed text-foreground/85">The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onFinishInterrupted} data-dg-finish-interrupted="">Continue</Button>
                </div>
            )}

            {phase === "DONE" && (
                <p role="status" className="max-w-xl px-2 text-center text-lg font-semibold" data-dg-done="">Done. Thank you.</p>
            )}

            {/* the only way out, under the stage on every screen up to the end;
                during a trial its dialog follows after that trial */}
            <EndTaskControl
                label={<span>Skip task</span>}
                question={<span>The task will be skipped and this run stays incomplete. Skip the task?</span>}
                continueLabel={<span>Continue</span>}
                confirmLabel={<span>Skip task</span>}
                pendingNote={<span>The question follows after this trial.</span>}
                state={endTask.state}
                onRequest={onRequestEnd}
                onCancel={onCancelEnd}
                onConfirm={onConfirmEnd}
                keyGuard={keyGuard}
                hidden={!exitVisible}
                className="px-2"
            />
        </div>
    )
}

// --- summary --------------------------------------------------------------------------------

function formatNumber(value: number | null, locale: string, digits = 1): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: digits }).format(value)
}

// signed, without a sign on a value that rounds to zero
function formatSigned(value: number | null, locale: string): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    const rounded = Number(value.toFixed(1))
    const text = new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Math.abs(rounded))
    return rounded > 0 ? `+${text}` : rounded < 0 ? `−${text}` : text
}

// the person's own test curve: the seven distance means on a fixed 0-100
// axis, the trained endpoints as open squares, the physical size under each
// distance (a distance without a value stays open)
const OwnCurve = ({ values, csPlusSize }: { values: Array<number | null>; csPlusSize: DgCsPlusSize | null }) => {
    const width = 330
    const height = 190
    const left = 34
    const right = 12
    const top = 12
    const bottom = 44
    // the first and the last point stand clear of the axis labels
    const inset = 12
    const x = (distance: number) => left + inset + ((width - left - right - 2 * inset) * distance) / (values.length - 1)
    const y = (value: number) => top + ((height - top - bottom) * (100 - value)) / 100
    const points = values.map((value, distance) => (value === null ? null : { x: x(distance), y: y(value) }))
    const segments: string[] = []
    points.forEach((point, distance) => {
        const previous = distance > 0 ? points[distance - 1] : null
        if (point && previous) segments.push(`M${previous.x},${previous.y}L${point.x},${point.y}`)
    })
    const last = values.length - 1
    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full max-w-[340px] text-foreground" role="img" aria-labelledby="dg-own-curve-title" data-dg-own-curve="">
            <title id="dg-own-curve-title">Your expectation of a star per distance</title>
            {[0, 50, 100].map((tick) => (
                <g key={tick}>
                    <line x1={left} x2={width - right} y1={y(tick)} y2={y(tick)} stroke="currentColor" strokeOpacity={0.15} />
                    <text x={left - 6} y={y(tick) + 4} textAnchor="end" fontSize="11" fill="currentColor" fillOpacity="0.7">{tick}</text>
                </g>
            ))}
            <path d={segments.join("")} fill="none" stroke="currentColor" strokeWidth="2.2" />
            {points.map((point, distance) => {
                const trained = distance === 0 || distance === last
                const size = csPlusSize ? dgDiameterOf(dgPhysicalAtDistance(distance, csPlusSize)) : null
                return (
                    <g key={distance} data-dg-own-point={distance}>
                        {point && (trained
                            ? <rect x={point.x - 4.5} y={point.y - 4.5} width="9" height="9" fill="hsl(var(--card))" stroke="currentColor" strokeWidth="2" />
                            : <circle cx={point.x} cy={point.y} r="4.5" fill="currentColor" />)}
                        <text x={x(distance)} y={height - 26} textAnchor="middle" fontSize="11" fill="currentColor" fillOpacity="0.85">{distance}</text>
                        {size !== null && <text x={x(distance)} y={height - 10} textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.6">{size}</text>}
                    </g>
                )
            })}
        </svg>
    )
}

const SummaryComp = ({ summary }: { summary: DgSummary; shared?: boolean }) => {
    const locale = useLocale()
    const curve = [summary.d0, summary.d1, summary.d2, summary.d3, summary.d4, summary.d5, summary.d6]
    const cs = summary.csPlusSize
    const contingency = dgContingencyWording(summary)
    const status = summary.criterionStatus
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Discrimination and generalization: judging similar circles</p>

            {summary.skipped && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-dg-personal="skipped">You skipped the task.</p>
            )}
            {summary.aborted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-dg-personal="aborted">You ended the task early. This run has no complete test curve.</p>
            )}
            {summary.interrupted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-dg-personal="interrupted">The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.</p>
            )}
            {summary.repeat && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-dg-personal="repeat">This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.</p>
            )}

            {/* the contingencies and the names, explained only now */}
            {cs && (
                <div className="space-y-2 text-sm leading-relaxed text-foreground/85" data-dg-explanation={cs}>
                    {/* what this run showed (a complete learning phase), else the
                        planned design (a skipped or early-ended run never saw it) */}
                    <p data-dg-contingency={contingency ?? undefined}>
                        {contingency === "shown"
                            ? (cs === "small"
                                ? <span>In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.</span>
                                : <span>In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.</span>)
                            : (cs === "small"
                                ? <span>In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.</span>
                                : <span>In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.</span>)}
                    </p>
                    <p>The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.</p>
                </div>
            )}

            <div className="space-y-1" data-dg-status={status ?? "none"}>
                <p className="text-base font-semibold text-foreground">Learning criterion (last 8 learning trials)</p>
                {status === "reached" && <p className="text-sm leading-relaxed text-foreground/85">Reached.</p>}
                {status === "notReached" && <p className="text-sm leading-relaxed text-foreground/85">Not reached.</p>}
                {/* the specification's sentence */}
                {status === "undeterminable" && <p className="text-sm leading-relaxed text-foreground/85">The learning status cannot be determined because ratings are missing.</p>}
                {status === null && <p className="text-sm leading-relaxed text-foreground/85">No complete learning phase.</p>}
                {status !== null && (
                    <p className="text-sm leading-relaxed text-foreground/85 tabular-nums" data-dg-late="">
                        <span>After the circle with the star: </span>{formatNumber(summary.lateCsPlusMean, locale)}{summary.lateCsPlusMean !== null && <span>{"\u00a0%"}</span>}
                        <span> · after the other one: </span>{formatNumber(summary.lateCsMinusMean, locale)}{summary.lateCsMinusMean !== null && <span>{"\u00a0%"}</span>}
                    </p>
                )}
                <p className="text-xs leading-relaxed text-muted-foreground">{"The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70\u00a0%, after the other one at most 30\u00a0%."}</p>
            </div>

            <div className="space-y-2" data-dg-curve={summary.curveComplete ? "complete" : "incomplete"}>
                <p className="text-base font-semibold text-foreground">Your expectations in the test</p>
                {summary.testComplete && <OwnCurve values={curve} csPlusSize={cs} />}
                {summary.testComplete && (
                    <p className="text-xs leading-relaxed text-muted-foreground">Distance from your circle with the star (0) to the other trained circle (6); below it the circle&apos;s outer diameter in px. Open squares: the two trained sizes.</p>
                )}
                {/* the specification's sentence */}
                {summary.testComplete && !summary.curveComplete && (
                    <p className="text-sm leading-relaxed text-foreground/85" data-dg-curve-missing="">The curve needs at least three ratings per circle size.</p>
                )}
                {!summary.testComplete && <p className="text-sm leading-relaxed text-foreground/85">No complete test.</p>}
            </div>

            <SummaryGrid>
                <SummaryTile label="Near minus far new sizes" value={formatSigned(summary.transferContrast, locale)} unit="points" emphasis sub={<span>distances 1, 2 minus 4, 5</span>} />
                <SummaryTile label="Near new sizes (1, 2)" value={formatNumber(summary.nearMean, locale)} unit="%" />
                <SummaryTile label="Far new sizes (4, 5)" value={formatNumber(summary.farMean, locale)} unit="%" />
                <SummaryTile label="No choice in time" value={summary.missingTraining + summary.missingTest} sub={<><span>learning phase </span>{summary.missingTraining}<span> · test </span>{summary.missingTest}</>} />
            </SummaryGrid>

            <p className="text-sm leading-relaxed text-foreground/85">These values describe this one run. They are not a diagnosis or a grade.</p>
        </div>
    )
}

export const discriminationGeneralizationTask: TaskNode<DiscriminationGeneralizationSettings, DgRecord, DgSummary> = {
    taskName: "discrimination_generalization",
    taskVersion: DISCRIMINATION_GENERALIZATION_TASK_VERSION,
    displayName: "Similar shapes, similar expectations",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Preview: PreviewComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: (records) => computeDiscriminationGeneralizationSummary(records),
    validateConfig: () => ({})
}
