"use client"
// Four decks: learning from gains and losses (four_deck_learning, v0.18.11),
// shown to students as "Four Decks": an own point-based teaching adaptation
// after the Iowa Gambling Task (the name stays in instructor texts). Four
// equal neutral decks 1-4 in one fixed row (64 x 88 CSS px, never scaled
// with the window), the score ("Score 2,000", the page's number format with
// a true minus sign) and "Decision n of 100" above them; no progress bar,
// no blocks announced. The server assigns the hidden types A-D to the
// positions (deckOrder); the loss schedules come from one seed drawn on the
// device (fourDeckLearningLogic.ts).
//
// The run: "Start two practice draws" (one separate practice deck with its
// own practice score from 0: +10 / 0, then +10 / -5; the practice badge; not
// scored), "Start 100 decisions", 100 free choices. A choice is self-paced:
// F, G, H, J (positions 1-4), a tap or click on a deck, or Enter / Space on a
// focused deck; the first valid input locks every other one (useResponseFields:
// a fresh press after the choice opened, held keys and auto-repeat never
// count, a contact begun before never counts, a double click draws once).
// The feedback: the chosen deck outlined with "Gain +100" (800 ms), then
// gain, extra loss (0 too), change and the new score together (1,200 ms,
// also announced to screen readers), then a neutral view with the updated
// score (300 ms); presses during it are ignored, never buffered. After 30 s
// without a choice the line "Do you need a break? You can continue here."
// appears (nothing is added or removed). A hidden page or another window in
// front during the feedback pauses it; on return the same decision's
// feedback runs again in full (no new draw, nothing added again); during a
// choice it is only counted. The run's state is written to the tab before
// each feedback (resume after a reload: the owner's exception, as entry 21);
// "End task" on every screen up to the end (during a feedback its dialog
// follows after it) sends an aborted run with the decisions so far. The
// first main decision sets the session's repeat marker on the device.
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { EndTaskControl, isEndTaskTarget, useEndTask } from "./EndTaskControl"
import {
    clearFdlProgress,
    computeFourDeckLearningSummary,
    fdlBlockSizes,
    fdlChoicePrompted,
    fdlDecodeString,
    fdlDeckOrderFrom,
    fdlIsRepeat,
    fdlMethodCode,
    fdlPracticeDraw,
    fdlProgressKey,
    fdlRecordsOf,
    fdlReplay,
    fdlTypeAt,
    FDL_CHOICE_ALPHABET,
    isFdlDeckOrder,
    isFdlRunPhase,
    loadFdlProgress,
    saveFdlProgress,
    tidyFdlProgress,
    type FdlDecisionRecord,
    type FdlDeckOrder,
    type FdlEndRecord,
    type FdlInputMethod,
    type FdlProgress,
    type FdlProgressStore,
    type FdlRecord,
    type FdlRunPhase,
    type FdlSummary
} from "./fourDeckLearningLogic"
import { FDL_SCHEDULES, fdlMeanPerDraw, fdlNetPerCycle, fdlOnlyTypeEnd } from "./fourDeckLearningMaterials"
import { PracticeBadge } from "./practice"
import type { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { ResponseMethod } from "./responseFieldsLogic"
import type { TaskRunContext } from "./runContext"
import { revealArea } from "./stageReveal"
import { NO_VALUE } from "./summaryFormat"
import { FDL_DECK_PX, FDL_MATERIAL_VERSION, FDL_SCHEDULE_VERSION, FDL_STRUCTURE, FDL_TIMING, FDL_TYPES, FOUR_DECK_LEARNING_TASK_VERSION, type FdlType, type FourDeckLearningSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { drawSeed, seededRandom } from "./taskSequence"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useResponseFields } from "./useResponseFields"
import { numberTag } from "../locale"
import { takesSingular } from "../locale/plural"

// --- numbers in the page's format ------------------------------------------------------------

function numberFormat(locale: string): Intl.NumberFormat {
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 1 })
}

// a score or an amount with a true minus sign ("2,000", "−150"; German "2.000")
function formatPoints(value: number, locale: string): string {
    const text = numberFormat(locale).format(Math.abs(value))
    return value < 0 ? `−${text}` : text
}

// a change with its sign ("+100", "−250", "0")
function formatSigned(value: number, locale: string): string {
    const text = numberFormat(locale).format(Math.abs(value))
    return value > 0 ? `+${text}` : value < 0 ? `−${text}` : text
}

function formatSignedOrDash(value: number | null, locale: string): string {
    return value === null || !Number.isFinite(value) ? NO_VALUE : formatSigned(value, locale)
}

// --- the decks on screen ---------------------------------------------------------------------

const DECK_STYLE: React.CSSProperties = { width: `${FDL_DECK_PX.WIDTH}px`, height: `${FDL_DECK_PX.HEIGHT}px` }
// the row: four decks, their gaps and the stack's 6-px edge at the right
const ROW_WIDTH_PX = FDL_STRUCTURE.DECKS * FDL_DECK_PX.WIDTH + (FDL_STRUCTURE.DECKS - 1) * FDL_DECK_PX.GAP + 6

// two card edges behind a deck (top right): a stack, all four alike
const StackEdges = ({ dashed = false }: { dashed?: boolean }) => (
    <>
        <span aria-hidden="true" className={cn("pointer-events-none absolute inset-0 translate-x-[6px] -translate-y-[6px] rounded-lg border-2 border-[#8a8a8a] bg-white", dashed && "border-dashed")} />
        <span aria-hidden="true" className={cn("pointer-events-none absolute inset-0 translate-x-[3px] -translate-y-[3px] rounded-lg border-2 border-[#6b6b6b] bg-white", dashed && "border-dashed")} />
    </>
)

// a static deck (instructions example)
const StaticDeck = ({ position }: { position: number }) => (
    <span className="relative inline-block shrink-0" style={DECK_STYLE}>
        <StackEdges />
        <span className="absolute inset-0 flex items-center justify-center rounded-lg border-2 border-[#404040] bg-white text-[30px] font-bold leading-none text-[#1a1a1a]">{position}</span>
    </span>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Four Decks</h3>
        {/* the specification's instruction and its addition (German: verbatim, lower-case du) */}
        <p>You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.</p>
        <p>The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.</p>
        <p>F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.</p>
        <p>In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace</p>
    </div>
)

// a static example: the four neutral decks, the start score and the first decision
const PreviewComp = () => {
    const locale = useLocale()
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-2 rounded-2xl border border-slate-300 bg-white px-3 py-3 text-slate-900 [forced-color-adjust:none]" aria-hidden="true">
            <p className="text-sm font-medium text-slate-600"><span>Decision </span>1<span> of 100</span></p>
            <p className="text-lg font-bold tabular-nums"><span>Score </span><span>{formatPoints(FDL_STRUCTURE.START_POINTS, locale)}</span></p>
            <div className="flex pt-2" style={{ gap: `${FDL_DECK_PX.GAP}px` }}>
                {[1, 2, 3, 4].map((position) => <StaticDeck key={position} position={position} />)}
            </div>
        </div>
    )
}

// --- the run's progress in the tab -----------------------------------------------------------

// the tab's sessionStorage (blocked: the progress lives in this page's memory only)
function tabStore(): FdlProgressStore | null {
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

interface RunStart {
    // the stored progress of this tab (a reload or a return to the page), with one more resume counted
    resumed: FdlProgress | null
    seed: number
    deckOrder: FdlDeckOrder
    repeat: boolean
}

// the run as it starts: the tab's progress, or a fresh seed with the
// assigned deck order (a runner without an assignment draws it from the seed)
function startRun(key: string, assignment: Record<string, string> | undefined, context: TaskRunContext | undefined, markerKey: string | null): RunStart {
    const stored = loadFdlProgress(tabStore(), key)
    if (stored) return { resumed: { ...stored, resumeCount: stored.resumeCount + 1 }, seed: stored.seed, deckOrder: stored.deckOrder, repeat: stored.repeat }
    tidyFdlProgress(tabStore(), key)
    const seed = drawSeed()
    return {
        resumed: null,
        seed,
        deckOrder: fdlDeckOrderFrom(assignment, seededRandom(seed ^ 0x6a09e667)),
        repeat: fdlIsRepeat(context, hasRepeatMarker(markerKey))
    }
}

// --- runner ----------------------------------------------------------------------------------

type Phase = "START" | "PRACTICE" | "PRACTICE_DONE" | "MAIN" | "DONE" | "ENDED" | "COMPLETE"
type Step = "choice" | "gain" | "total" | "interim"

// the draw whose feedback runs
interface Feedback {
    kind: "practice" | "main"
    // the decision (1-100) or the practice draw (1-2)
    index: number
    // the chosen position (1-4); 0 for the practice deck
    position: number
    gain: number
    loss: number
    before: number
    after: number
}

interface Counts {
    pausePrompts: number
    feedbackPauses: number
    choiceInterruptions: number
}

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_DONE"])
// keys that would scroll the page while the decks are on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// F G H J: positions 1-4; in the practice each of them draws from the one deck
const MAIN_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["g"], ["h"], ["j"]]
const PRACTICE_KEYS: ReadonlyArray<readonly string[]> = [["f", "g", "h", "j"]]
const KEY_LETTERS = ["F", "G", "H", "J"]

function phaseName(phase: Phase): FdlRunPhase {
    if (phase === "PRACTICE") return "practice"
    if (phase === "PRACTICE_DONE") return "transition"
    if (phase === "MAIN") return "main"
    return "start"
}

// the feedback of the last decision of a progress (a resume during its feedback)
function lastFeedbackOf(progress: FdlProgress): Feedback | null {
    const draws = fdlReplay(progress.seed, progress.deckOrder, progress.choices)
    const draw = draws[draws.length - 1]
    return draw ? { kind: "main", index: draw.index, position: draw.position, gain: draw.gain, loss: draw.loss, before: draw.before, after: draw.after } : null
}

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: FourDeckLearningSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: FdlRecord[]) => void
}) => {
    const locale = useLocale()
    // the key letters under the decks where a keyboard is likely
    const keyboardLikely = useKeyboardLikely()
    const keyGuard = useKeyPressGuard()
    const endTask = useEndTask()
    // fixed at mount, so no callback depends on the page's runContext object
    const [markerKey] = useState(() => repeatMarkerKey("four_deck_learning", runContext))
    const [progressKey] = useState(() => fdlProgressKey(runContext, pagePath()))
    const [start] = useState(() => startRun(progressKey, assignment, runContext, markerKey))
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))

    const resumed = start.resumed
    const [phase, setPhase] = useState<Phase>(() => {
        if (!resumed) return "START"
        if (resumed.endedPhase) return "ENDED"
        return resumed.choices.length >= FDL_STRUCTURE.DECISIONS && !resumed.pending ? "DONE" : "MAIN"
    })
    const [step, setStep] = useState<Step>(() => (resumed && !resumed.endedPhase && resumed.pending ? "gain" : "choice"))
    const [progress, setProgress] = useState<FdlProgress | null>(resumed)
    const [feedback, setFeedback] = useState<Feedback | null>(() => (resumed && !resumed.endedPhase && resumed.pending ? lastFeedbackOf(resumed) : null))
    // the feedback runs again after an interruption or a reload
    const [replay, setReplay] = useState(() => Boolean(resumed && !resumed.endedPhase && resumed.pending))
    const [paused, setPaused] = useState(false)
    // a new run of the feedback timers (a replay may start at "gain" again)
    const [feedbackRun, setFeedbackRun] = useState(0)
    const [inactive, setInactive] = useState(false)
    const [resumeNote, setResumeNote] = useState(() => Boolean(resumed && !resumed.endedPhase))
    const [practiceScore, setPracticeScore] = useState(0)
    const [practiceDraws, setPracticeDraws] = useState(0)

    const phaseRef = useRef<Phase>(phase)
    const stepRef = useRef<Step>(step)
    const progressRef = useRef<FdlProgress | null>(resumed)
    const feedbackRef = useRef<Feedback | null>(feedback)
    const pausedRef = useRef(false)
    // the page is hidden or another window is in front
    const awayRef = useRef(false)
    const countsRef = useRef<Counts>({
        pausePrompts: resumed?.pausePrompts ?? 0,
        feedbackPauses: resumed?.feedbackPauses ?? 0,
        choiceInterruptions: resumed?.choiceInterruptions ?? 0
    })
    const practiceRecordsRef = useRef<FdlDecisionRecord[]>([])
    const practiceDoneRef = useRef(resumed?.practiceDone ?? false)
    // a choice is open (the decks take one input)
    const choiceOpenRef = useRef(false)
    const choiceOpenedAtRef = useRef(0)
    // the pause line of the current choice was counted (also before a reload)
    const promptedRef = useRef(fdlChoicePrompted(resumed))
    const mainStartedAtRef = useRef<number | null>(resumed?.mainStartedAt ?? null)
    const abortPhaseRef = useRef<FdlRunPhase | null>(resumed?.endedPhase ?? null)
    const armedAtRef = useRef(0)
    const stageRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + FDL_TIMING.ARM_MS
        setPhase(next)
    }, [])
    const toStep = useCallback((next: Step) => {
        stepRef.current = next
        setStep(next)
    }, [])
    // the first screen arms like the later ones
    useEffect(() => {
        armedAtRef.current = performance.now() + FDL_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    // the progress, written to the tab before it is shown
    const commit = useCallback((next: FdlProgress) => {
        progressRef.current = next
        saveFdlProgress(tabStore(), progressKey, next)
        setProgress(next)
    }, [progressKey])
    // the counters into the stored progress (only once the main part began)
    const saveCounts = useCallback(() => {
        const current = progressRef.current
        if (current) commit({ ...current, ...countsRef.current })
    }, [commit])

    // a resumed run keeps its count of continuations at once; the screen stays on
    useEffect(() => {
        if (!start.resumed) return
        saveFdlProgress(tabStore(), progressKey, start.resumed)
        if (!start.resumed.endedPhase) wakeLock.request()
    }, [progressKey, start, wakeLock])
    useEffect(() => () => wakeLock.release(), [wakeLock])

    // the screen's main button takes the focus, so keyboard users press
    // Enter; never while the end dialog is open (an "End task" that waited
    // through the last practice feedback opens it as this screen appears,
    // and its Continue keeps the focus), and again once Continue closes it
    const endDialogOpen = endTask.state.open
    useEffect(() => {
        if (endDialogOpen) return
        if (phase === "START" || phase === "PRACTICE_DONE") screenButtonRef.current?.focus({ preventScroll: true })
    }, [endDialogOpen, phase])
    // the decks fully in view below the sticky header when the draws begin
    useEffect(() => {
        if (phase !== "PRACTICE" && phase !== "MAIN") return
        const frame = requestAnimationFrame(() => {
            if (stageRef.current) revealArea(stageRef.current)
        })
        return () => cancelAnimationFrame(frame)
    }, [phase])

    // --- the end of the run --------------------------------------------------------------------

    const finish = useCallback((aborted: boolean, abortPhase: FdlRunPhase | null) => {
        wakeLock.release()
        abortPhaseRef.current = aborted ? abortPhase : null
        const current = progressRef.current
        // a reload before the hand-over finds the run ended
        if (current) commit({ ...current, ...countsRef.current, pending: false, endedPhase: aborted ? (abortPhase ?? "main") : null })
        choiceOpenRef.current = false
        go(aborted ? "ENDED" : "DONE")
    }, [commit, go, wakeLock])

    // the closing line (or the specification's sentence after "End task"), then the records
    const handOver = useCallback(() => {
        const current = progressRef.current
        const aborted = phaseRef.current === "ENDED"
        const choices = current?.choices ?? ""
        const end: FdlEndRecord = {
            kind: "end",
            taskVersion: FOUR_DECK_LEARNING_TASK_VERSION,
            materialVersion: FDL_MATERIAL_VERSION,
            scheduleVersion: FDL_SCHEDULE_VERSION,
            uiLanguage: current?.uiLanguage ?? locale,
            seed: start.seed,
            deckOrder: start.deckOrder,
            choices,
            choiceMs: current?.choiceMs ?? [],
            practiceDone: current?.practiceDone ?? practiceDoneRef.current,
            aborted,
            abortPhase: aborted ? (current?.endedPhase ?? abortPhaseRef.current ?? "start") : null,
            repeat: current?.repeat ?? start.repeat,
            resumeCount: current?.resumeCount ?? 0,
            ...countsRef.current,
            durationSec: current ? Math.max(0, Math.round((Date.now() - current.mainStartedAt) / 1000)) : null
        }
        const records: FdlRecord[] = [
            ...fdlRecordsOf({ seed: start.seed, deckOrder: start.deckOrder, choices, choiceMs: current?.choiceMs ?? [], methods: current?.methods ?? "" }, practiceRecordsRef.current),
            end
        ]
        clearFdlProgress(tabStore(), progressKey)
        go("COMPLETE")
        onCompleteRef.current(records)
    }, [go, locale, progressKey, start])
    const handOverRef = useRef(handOver)
    useEffect(() => {
        handOverRef.current = handOver
    }, [handOver])
    useEffect(() => {
        if (phase !== "DONE" && phase !== "ENDED") return
        const timer = window.setTimeout(() => handOverRef.current(), phase === "DONE" ? FDL_TIMING.DONE_MS : FDL_TIMING.ENDED_MS)
        return () => window.clearTimeout(timer)
    }, [phase])

    // --- the feedback --------------------------------------------------------------------------

    const showFeedback = useCallback((next: Feedback, again: boolean) => {
        feedbackRef.current = next
        setFeedback(next)
        setReplay(again)
        setInactive(false)
        toStep("gain")
        setFeedbackRun((run) => run + 1)
    }, [toStep])

    // the feedback has run to its end: the next free choice (or the end)
    const endFeedback = useCallback(() => {
        const current = feedbackRef.current
        feedbackRef.current = null
        setFeedback(null)
        setReplay(false)
        if (phaseRef.current === "PRACTICE") {
            if ((current?.index ?? 0) >= FDL_STRUCTURE.PRACTICE_DRAWS) {
                practiceDoneRef.current = true
                // the frame's practice label goes off now
                reportPracticeEnded()
                // a waiting "End task" opens its dialog now
                endTask.trialEnded()
                toStep("choice")
                go("PRACTICE_DONE")
                return
            }
            endTask.trialEnded()
            toStep("choice")
            return
        }
        const progressNow = progressRef.current
        if (progressNow) commit({ ...progressNow, ...countsRef.current, pending: false })
        if ((progressNow?.choices.length ?? 0) >= FDL_STRUCTURE.DECISIONS) {
            // the 100th decision: the run ends anyway (no dialog)
            finish(false, null)
            return
        }
        endTask.trialEnded()
        toStep("choice")
    }, [commit, endTask, finish, go, toStep])
    const endFeedbackRef = useRef(endFeedback)
    useEffect(() => {
        endFeedbackRef.current = endFeedback
    }, [endFeedback])

    // gain, total, interim: armed once per step and per run of the feedback
    // (a re-render of the page never restarts them); paused while away
    useEffect(() => {
        if (phase !== "PRACTICE" && phase !== "MAIN") return
        if (step === "choice" || paused) return
        const duration = step === "gain" ? FDL_TIMING.GAIN_MS : step === "total" ? FDL_TIMING.TOTAL_MS : FDL_TIMING.INTERIM_MS
        const timer = window.setTimeout(() => {
            if (pausedRef.current) return
            if (stepRef.current === "gain") toStep("total")
            else if (stepRef.current === "total") toStep("interim")
            else if (stepRef.current === "interim") endFeedbackRef.current()
        }, duration)
        return () => window.clearTimeout(timer)
    }, [feedbackRun, paused, phase, step, toStep])

    // --- the choices ---------------------------------------------------------------------------

    const choosePractice = useCallback((method: FdlInputMethod, choiceMs: number | null) => {
        const draw = fdlPracticeDraw(practiceRecordsRef.current.length + 1)
        practiceRecordsRef.current = [...practiceRecordsRef.current, {
            kind: "decision", isPractice: true, index: draw.index, position: 0, type: null, gain: draw.gain, loss: draw.loss, scoreAfter: draw.after, choiceMs, method
        }]
        setPracticeDraws(draw.index)
        setPracticeScore(draw.after)
        showFeedback({ kind: "practice", index: draw.index, position: 0, gain: draw.gain, loss: draw.loss, before: draw.before, after: draw.after }, false)
    }, [showFeedback])

    const chooseMain = useCallback((position: number, method: FdlInputMethod, choiceMs: number | null) => {
        const current = progressRef.current
        const choices = `${current?.choices ?? ""}${position}`
        const draws = fdlReplay(start.seed, start.deckOrder, choices)
        const draw = draws[draws.length - 1]
        if (!draw) return
        // the first main decision: this device has begun the run of this session
        if (!current) setRepeatMarker(markerKey)
        // written BEFORE the feedback: a reload shows this draw again, never a new one
        commit({
            v: 1,
            taskVersion: FOUR_DECK_LEARNING_TASK_VERSION,
            scheduleVersion: FDL_SCHEDULE_VERSION,
            seed: start.seed,
            deckOrder: start.deckOrder,
            uiLanguage: current?.uiLanguage ?? locale,
            choices,
            choiceMs: [...(current?.choiceMs ?? []), choiceMs],
            methods: `${current?.methods ?? ""}${fdlMethodCode(method)}`,
            score: draw.after,
            pending: true,
            repeat: current?.repeat ?? start.repeat,
            resumeCount: current?.resumeCount ?? 0,
            practiceDone: current?.practiceDone ?? practiceDoneRef.current,
            ...countsRef.current,
            promptedFor: current?.promptedFor ?? 0,
            mainStartedAt: current?.mainStartedAt ?? mainStartedAtRef.current ?? Date.now(),
            endedPhase: null
        })
        setResumeNote(false)
        showFeedback({ kind: "main", index: draw.index, position, gain: draw.gain, loss: draw.loss, before: draw.before, after: draw.after }, false)
    }, [commit, locale, markerKey, showFeedback, start])

    // the one way into a draw: the first valid input of an open choice
    const choose = useCallback((index: number, method: FdlInputMethod, stamp: number) => {
        if (!choiceOpenRef.current) return
        choiceOpenRef.current = false
        promptedRef.current = false
        const choiceMs = Number.isFinite(stamp) ? Math.max(0, Math.round(stamp - choiceOpenedAtRef.current)) : null
        if (phaseRef.current === "PRACTICE") choosePractice(method, choiceMs)
        else if (phaseRef.current === "MAIN" && index >= 0 && index < FDL_STRUCTURE.DECKS) chooseMain(index + 1, method, choiceMs)
    }, [chooseMain, choosePractice])

    const onAnswer = useCallback((index: number, method: ResponseMethod, timeStamp: number) => {
        choose(index, method, timeStamp)
    }, [choose])
    const fields = useResponseFields({ keys: phase === "PRACTICE" ? PRACTICE_KEYS : MAIN_KEYS, keyGuard, onAnswer })

    // the choice is open on the choice step, never while the end dialog is open
    const choiceOpen = (phase === "PRACTICE" || phase === "MAIN") && step === "choice" && !endTask.state.open && !endTask.state.confirmed
    useLayoutEffect(() => {
        if (!choiceOpen) {
            fields.close()
            choiceOpenRef.current = false
            return
        }
        // the decks' first frame opens the choice: a press from before never draws
        const frame = requestAnimationFrame((timestamp) => {
            fields.open(timestamp)
            choiceOpenedAtRef.current = timestamp
            choiceOpenRef.current = true
        })
        return () => {
            cancelAnimationFrame(frame)
            fields.close()
            choiceOpenRef.current = false
        }
    }, [choiceOpen, fields])

    // 30 s without a choice: the pause line (counted once per choice in the
    // main part; the stored progress names the choice, so a reload at the
    // same open choice shows the line again but never counts it twice)
    useEffect(() => {
        if (!choiceOpen) return
        const timer = window.setTimeout(() => {
            setInactive(true)
            if (phaseRef.current === "MAIN" && !promptedRef.current) {
                promptedRef.current = true
                countsRef.current = { ...countsRef.current, pausePrompts: countsRef.current.pausePrompts + 1 }
                const current = progressRef.current
                if (current) commit({ ...current, ...countsRef.current, promptedFor: current.choices.length + 1 })
            }
        }, FDL_TIMING.INACTIVITY_MS)
        return () => window.clearTimeout(timer)
    }, [choiceOpen, commit])

    // every keydown reaches the fields (the single caller of the key guard);
    // Enter or Space on a focused deck draws from it
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            const result = fields.onKeyDown(event)
            const now = phaseRef.current
            if (now !== "PRACTICE" && now !== "MAIN") return
            if (isEndTaskTarget(event.target)) return
            const target = event.target instanceof Element ? event.target : null
            const deck = target?.closest("[data-fdl-deck]") ?? null
            const activation = event.key === "Enter" || event.key === " " || event.key === "Spacebar"
            if (deck && activation && result.outcome === null && !event.ctrlKey && !event.metaKey && !event.altKey) {
                event.preventDefault()
                if (result.fresh) choose(Number(deck.getAttribute("data-response-field")), "key", event.timeStamp)
                return
            }
            if (SCROLL_KEYS.has(event.key) && !target?.closest("button, a, input, textarea, select")) event.preventDefault()
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [choose, fields])

    // --- interruptions -------------------------------------------------------------------------

    // away during the feedback: it pauses (replayed in full on return);
    // during a choice: only counted
    const onAway = useCallback(() => {
        const now = phaseRef.current
        if (now !== "PRACTICE" && now !== "MAIN") return
        if (stepRef.current === "choice") {
            if (now === "MAIN") {
                countsRef.current = { ...countsRef.current, choiceInterruptions: countsRef.current.choiceInterruptions + 1 }
                saveCounts()
            }
            return
        }
        if (pausedRef.current) return
        pausedRef.current = true
        setPaused(true)
        if (now === "MAIN") {
            countsRef.current = { ...countsRef.current, feedbackPauses: countsRef.current.feedbackPauses + 1 }
            saveCounts()
        }
    }, [saveCounts])
    const onBack = useCallback(() => {
        if (!pausedRef.current) return
        pausedRef.current = false
        setPaused(false)
        const current = feedbackRef.current
        if (current) showFeedback(current, true)
    }, [showFeedback])
    const awayHandlersRef = useRef({ onAway, onBack })
    useEffect(() => {
        awayHandlersRef.current = { onAway, onBack }
    }, [onAway, onBack])

    useEffect(() => {
        // a reload or leaving the page hides it too: that is no interruption
        // to count (a reload is counted by resumeCount); a leave the page
        // cancels (a "leave site?" prompt) counts again after a moment
        let unloading = false
        let unloadTimer = 0
        const onUnload = () => {
            unloading = true
            window.clearTimeout(unloadTimer)
            unloadTimer = window.setTimeout(() => {
                unloading = false
            }, 1500)
        }
        const onPageShow = (event: PageTransitionEvent) => {
            if (event.persisted) unloading = false
        }
        const away = () => {
            if (unloading || awayRef.current) return
            awayRef.current = true
            awayHandlersRef.current.onAway()
        }
        const back = () => {
            if (!awayRef.current || document.hidden) return
            awayRef.current = false
            awayHandlersRef.current.onBack()
        }
        const onVisibility = () => {
            if (document.hidden) {
                away()
            } else {
                wakeLock.renew()
                back()
            }
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target === window) away()
        }
        const onFocus = (event: FocusEvent) => {
            if (event.target === window) back()
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        window.addEventListener("focus", onFocus)
        window.addEventListener("beforeunload", onUnload)
        window.addEventListener("pagehide", onUnload)
        window.addEventListener("pageshow", onPageShow)
        return () => {
            window.clearTimeout(unloadTimer)
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
            window.removeEventListener("focus", onFocus)
            window.removeEventListener("beforeunload", onUnload)
            window.removeEventListener("pagehide", onUnload)
            window.removeEventListener("pageshow", onPageShow)
        }
    }, [wakeLock])

    // --- the screens' buttons and "End task" ---------------------------------------------------------

    const onStartPractice = () => {
        if (!isArmed() || document.hidden || endTask.stateRef.current.open) return
        toStep("choice")
        go("PRACTICE")
    }
    const onStartMain = () => {
        if (!isArmed() || document.hidden || endTask.stateRef.current.open) return
        mainStartedAtRef.current = Date.now()
        wakeLock.request()
        setResumeNote(false)
        toStep("choice")
        go("MAIN")
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }
    const onRequestEnd = () => {
        const now = phaseRef.current
        if (now === "DONE" || now === "ENDED" || now === "COMPLETE") return
        // during a feedback the dialog follows after it; elsewhere at once
        const inFeedback = (now === "PRACTICE" || now === "MAIN") && stepRef.current !== "choice"
        endTask.request(inFeedback, phaseName(now))
    }
    const onConfirmEnd = () => {
        endTask.confirm()
        const requested = endTask.stateRef.current.phase
        finish(true, isFdlRunPhase(requested) ? requested : phaseName(phaseRef.current))
    }

    if (phase === "COMPLETE") return null

    const onDraws = phase === "PRACTICE" || phase === "MAIN"
    const inFeedback = onDraws && step !== "choice" && feedback !== null
    const highlight = inFeedback && (step === "gain" || step === "total") ? feedback?.position ?? null : null
    const mainDecisions = progress?.choices.length ?? 0
    // the decision on screen: the one being fed back, else the next free one
    const decisionShown = phase === "MAIN" ? (inFeedback && feedback ? feedback.index : Math.min(FDL_STRUCTURE.DECISIONS, mainDecisions + 1)) : 0
    // the score line: the old score during the gain, the new one from the total on
    const mainScore = inFeedback && feedback?.kind === "main" && step === "gain" ? feedback.before : (progress?.score ?? FDL_STRUCTURE.START_POINTS)
    const practiceScoreShown = inFeedback && feedback?.kind === "practice" && step === "gain" ? feedback.before : practiceScore
    const practiceShown = inFeedback && feedback?.kind === "practice" ? feedback.index : Math.min(FDL_STRUCTURE.PRACTICE_DRAWS, practiceDraws + 1)

    const deckClass = (chosen: boolean, dimmed: boolean) => cn(
        "relative z-10 flex h-full w-full touch-manipulation select-none items-center justify-center rounded-lg border-2 border-[#404040] bg-white text-[30px] font-bold leading-none text-[#1a1a1a] [forced-color-adjust:none]",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-700 focus-visible:ring-offset-2",
        choiceOpen ? "cursor-pointer active:bg-slate-100" : "cursor-default",
        chosen && "outline outline-4 outline-offset-[3px] outline-[#111111]",
        dimmed && "opacity-50"
    )

    const feedbackPanel = (
        <div className="flex min-h-[8.5rem] w-full max-w-[300px] flex-col items-center justify-center gap-1 text-center [@media(max-height:480px)_and_(orientation:landscape)]:w-[300px] [@media(max-height:480px)_and_(orientation:landscape)]:shrink-0" data-fdl-feedback={inFeedback ? step : "none"}>
            {replay && inFeedback && (
                <p className="text-xs font-medium text-slate-600" data-fdl-replay=""><span>Shown again after an interruption</span></p>
            )}
            {inFeedback && feedback && step === "gain" && (
                <p className="text-2xl font-bold tabular-nums" data-fdl-gain={feedback.gain}><span>Gain </span><span>{formatSigned(feedback.gain, locale)}</span></p>
            )}
            {inFeedback && feedback && step === "total" && (
                // one centred line each: the label, then the value that never breaks
                <dl className="flex flex-col items-center gap-0.5 text-[15px] leading-snug tabular-nums" data-fdl-total="" data-fdl-loss={feedback.loss} data-fdl-after={feedback.after}>
                    <div className="flex flex-wrap items-baseline justify-center gap-x-2">
                        <dt className="text-slate-600"><span>Gain</span></dt>
                        <dd className="whitespace-nowrap font-semibold">{formatSigned(feedback.gain, locale)}</dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-center gap-x-2">
                        <dt className="text-slate-600"><span>Extra loss</span></dt>
                        <dd className="whitespace-nowrap font-semibold" data-fdl-loss-text="">{feedback.loss > 0 ? formatPoints(-feedback.loss, locale) : formatPoints(0, locale)}</dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-center gap-x-2">
                        <dt className="text-slate-600"><span>Change</span></dt>
                        <dd className="whitespace-nowrap font-semibold">{formatSigned(feedback.gain, locale)}{" − "}{formatPoints(feedback.loss, locale)}{" = "}{formatSigned(feedback.gain - feedback.loss, locale)}</dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-center gap-x-2 pt-0.5">
                        <dt className="text-slate-600">{feedback.kind === "practice" ? <span>New practice score</span> : <span>New score</span>}</dt>
                        <dd className="whitespace-nowrap text-lg font-bold">{formatPoints(feedback.after, locale)}</dd>
                    </div>
                </dl>
            )}
        </div>
    )

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also 8 px of the main
        // column's, which the clip cut off at the runner's edges), so a 320-px
        // phone keeps the 286-px row of decks inside the 288 px it sees; the
        // texts keep a padding of their own
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-2xl flex-col items-center gap-4 sm:mx-0 sm:w-full"
            data-fdl-phase={phase}
            data-fdl-step={onDraws ? step : undefined}
            data-fdl-decisions={mainDecisions}
            data-fdl-score={phase === "MAIN" ? progress?.score ?? FDL_STRUCTURE.START_POINTS : undefined}
            data-fdl-choice-open={choiceOpen ? "true" : undefined}
            data-fdl-paused={paused ? "true" : undefined}
            data-fdl-repeat={start.repeat ? "true" : undefined}
            data-fdl-resume-count={progress?.resumeCount ?? 0}
        >
            {phase === "PRACTICE" && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-3 text-center" data-fdl-start-screen="">
                    <p className="text-lg font-semibold">First, two practice draws from a separate practice deck. They are not scored.</p>
                    <p className="text-base text-foreground/85">
                        {keyboardLikely
                            ? <span>In the practice, F, G, H or J or a click on the practice deck draws a card.</span>
                            : <span>In the practice, tap the practice deck.</span>}
                    </p>
                    <Button ref={screenButtonRef} size="lg" className="h-auto min-h-12 whitespace-normal py-2 text-balance" onKeyDown={ignoreRepeat} onClick={onStartPractice} data-fdl-start="">Start two practice draws</Button>
                </div>
            )}

            {onDraws && (
                <div ref={stageRef} className="w-full max-w-[340px] rounded-2xl border border-slate-300 bg-white px-2 py-3 text-slate-900 [forced-color-adjust:none] [@media(max-height:480px)_and_(orientation:landscape)]:max-w-[680px]" data-fdl-stage="">
                    {resumeNote && phase === "MAIN" && (
                        <p className="mb-2 rounded-lg bg-slate-100 px-3 py-2 text-center text-sm text-slate-700" data-fdl-resumed="">Your decisions so far are saved. The task continues where you left off.</p>
                    )}
                    <div className="flex flex-col items-center gap-2 [@media(max-height:480px)_and_(orientation:landscape)]:flex-row [@media(max-height:480px)_and_(orientation:landscape)]:items-start [@media(max-height:480px)_and_(orientation:landscape)]:justify-center [@media(max-height:480px)_and_(orientation:landscape)]:gap-4">
                        <div className="flex flex-col items-center gap-1">
                            <p className="text-sm font-medium text-slate-600" data-fdl-progress="">
                                {phase === "PRACTICE"
                                    ? <><span>Practice draw </span>{practiceShown}<span> of 2</span></>
                                    : <><span>Decision </span>{decisionShown}<span> of 100</span></>}
                            </p>
                            <p className="text-xl font-bold tabular-nums" data-fdl-score-line="">
                                {phase === "PRACTICE"
                                    ? <><span>Practice score </span><span>{formatPoints(practiceScoreShown, locale)}</span></>
                                    : <><span>Score </span><span>{formatPoints(mainScore, locale)}</span></>}
                            </p>
                            {/* the decks: never scaled with the window; their places never change */}
                            <div className="flex justify-center pt-3" style={{ width: `${phase === "PRACTICE" ? FDL_DECK_PX.WIDTH + 6 : ROW_WIDTH_PX}px`, gap: `${FDL_DECK_PX.GAP}px` }} data-fdl-decks="">
                                {phase === "PRACTICE" ? (
                                    <div className="relative shrink-0" style={DECK_STYLE}>
                                        <StackEdges dashed />
                                        <button
                                            type="button"
                                            {...fields.fieldProps(0)}
                                            tabIndex={0}
                                            aria-disabled={choiceOpen ? undefined : true}
                                            className={cn(deckClass(highlight === 0, false), "border-dashed px-0.5 text-[13px] font-semibold")}
                                            data-fdl-deck="practice"
                                            data-fdl-chosen={highlight === 0 ? "true" : undefined}
                                        >
                                            <span aria-hidden="true">Practice</span>
                                            <span className="sr-only">Practice deck</span>
                                        </button>
                                    </div>
                                ) : (
                                    [1, 2, 3, 4].map((position) => (
                                        <div key={position} className="relative shrink-0" style={DECK_STYLE}>
                                            <StackEdges />
                                            <button
                                                type="button"
                                                {...fields.fieldProps(position - 1)}
                                                tabIndex={0}
                                                aria-disabled={choiceOpen ? undefined : true}
                                                className={deckClass(highlight === position, highlight !== null && highlight !== position)}
                                                data-fdl-deck={position}
                                                data-fdl-chosen={highlight === position ? "true" : undefined}
                                            >
                                                <span aria-hidden="true">{position}</span>
                                                <span className="sr-only"><span>Deck </span>{position}</span>
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                            {/* the keys under their decks where a keyboard is likely */}
                            {keyboardLikely && (
                                <div className="flex justify-center" style={{ width: `${phase === "PRACTICE" ? FDL_DECK_PX.WIDTH + 6 : ROW_WIDTH_PX}px`, gap: `${FDL_DECK_PX.GAP}px` }} aria-hidden="true">
                                    {phase === "PRACTICE"
                                        ? <kbd className="w-full text-center font-mono text-xs font-bold text-slate-600">F G H J</kbd>
                                        : KEY_LETTERS.map((letter) => <kbd key={letter} className="text-center font-mono text-xs font-bold text-slate-600" style={{ width: `${FDL_DECK_PX.WIDTH}px` }} data-fdl-key={letter}>{letter}</kbd>)}
                                </div>
                            )}
                        </div>
                        {feedbackPanel}
                    </div>
                    {/* the specification's pause line after 30 s without a choice */}
                    <p role="status" className="mt-1 min-h-[1.25rem] text-center text-sm font-medium text-slate-700" data-fdl-pause-prompt={inactive && choiceOpen ? "true" : undefined}>
                        {inactive && choiceOpen ? <span>Do you need a break? You can continue here.</span> : null}
                    </p>
                    {/* the whole result for screen readers, once per draw */}
                    <p className="sr-only" aria-live="polite" data-fdl-announce="">
                        {inFeedback && feedback && step === "total" ? (
                            <>
                                <span>Gain </span>{formatSigned(feedback.gain, locale)}
                                <span>, extra loss </span>{feedback.loss > 0 ? formatPoints(-feedback.loss, locale) : formatPoints(0, locale)}
                                <span>, change </span>{formatSigned(feedback.gain - feedback.loss, locale)}
                                {feedback.kind === "practice" ? <span>, new practice score </span> : <span>, new score </span>}{formatPoints(feedback.after, locale)}
                            </>
                        ) : null}
                    </p>
                </div>
            )}

            {phase === "PRACTICE_DONE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-3 text-center" data-fdl-practice-done="">
                    <p className="text-lg font-semibold">Now the task begins with 2,000 points and four new decks.</p>
                    <p className="text-base leading-relaxed text-foreground/85">The practice deck tells you nothing about the four new decks.</p>
                    <p className="text-base leading-relaxed text-foreground/85">
                        {keyboardLikely
                            ? <span>F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.</span>
                            : <span>Tap a deck to choose it.</span>}
                    </p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartMain} data-fdl-start-main="">Start 100 decisions</Button>
                </div>
            )}

            {phase === "ENDED" && (
                // the specification's sentence after an end
                <p role="status" className="max-w-xl px-3 text-center text-lg font-semibold" data-fdl-ended="">Your decisions so far have been recorded. The full learning comparison needs 100 decisions.</p>
            )}

            {phase === "DONE" && (
                <p role="status" className="max-w-xl px-3 text-center text-lg font-semibold" data-fdl-done="">Done. Thank you.</p>
            )}

            {/* the only way out, on every screen up to the end; during a
                feedback its dialog follows after it */}
            <EndTaskControl
                label={<span>End task</span>}
                question={<span>End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.</span>}
                continueLabel={<span>Continue</span>}
                confirmLabel={<span>End task</span>}
                pendingNote={<span>The question to end the task follows after this feedback.</span>}
                state={endTask.state}
                onRequest={onRequestEnd}
                onCancel={endTask.cancel}
                onConfirm={onConfirmEnd}
                keyGuard={keyGuard}
                hidden={phase === "DONE" || phase === "ENDED"}
            />
        </div>
    )
}

// --- summary ---------------------------------------------------------------------------------

// the type names, shown only after the reveal (the specification's labels)
const TypeName = ({ type }: { type: FdlType }) => (
    type === "A" ? <span>A: frequent losses, unfavourable</span>
        : type === "B" ? <span>B: rare large loss, unfavourable</span>
            : type === "C" ? <span>C: frequent small losses, favourable</span>
                : <span>D: rare medium loss, favourable</span>
)

// "5 × −250, 5 × 0" in the page's number format
const LossPattern = ({ type, locale }: { type: FdlType; locale: string }) => {
    const schedule = FDL_SCHEDULES[type]
    return <>{schedule.lossesPerCycle}{" × "}{formatPoints(-schedule.loss, locale)}{", "}{FDL_STRUCTURE.CYCLE - schedule.lossesPerCycle}{" × 0"}</>
}

// the person's own curve: the five block shares on a fixed 0-100 axis with
// the 50 % line (a block without a share stays open)
const OwnCurve = ({ values, incomplete = false }: { values: Array<number | null>; incomplete?: boolean }) => {
    const width = 300
    const height = 160
    const left = 34
    const right = 12
    const top = 10
    const bottom = 26
    const x = (index: number) => left + ((width - left - right) * index) / (values.length - 1)
    const y = (value: number) => top + ((height - top - bottom) * (100 - value)) / 100
    const points = values.map((value, index) => (value === null ? null : { x: x(index), y: y(value) }))
    const segments: string[] = []
    points.forEach((point, index) => {
        const previous = index > 0 ? points[index - 1] : null
        if (point && previous) segments.push(`M${previous.x},${previous.y}L${point.x},${point.y}`)
    })
    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full max-w-[320px] text-foreground" role="img" aria-labelledby={incomplete ? "fdl-own-curve-partial-title" : "fdl-own-curve-title"} data-fdl-own-curve={incomplete ? "incomplete" : "complete"}>
            <title id={incomplete ? "fdl-own-curve-partial-title" : "fdl-own-curve-title"}>Your share of choices from C and D per block</title>
            {[0, 50, 100].map((tick) => (
                <g key={tick}>
                    <line x1={left} x2={width - right} y1={y(tick)} y2={y(tick)} stroke="currentColor" strokeOpacity={tick === 50 ? 0.55 : 0.15} strokeDasharray={tick === 50 ? "4 3" : undefined} />
                    <text x={left - 6} y={y(tick) + 4} textAnchor="end" fontSize="11" fill="currentColor" fillOpacity="0.7">{tick}</text>
                </g>
            ))}
            <path d={segments.join("")} fill="none" stroke="currentColor" strokeWidth="2.2" strokeDasharray={incomplete ? "5 4" : undefined} />
            {points.map((point, index) => (
                <g key={index}>
                    {point && <circle cx={point.x} cy={point.y} r="4.5" fill="currentColor" />}
                    <text x={x(index)} y={height - 8} textAnchor="middle" fontSize="11" fill="currentColor" fillOpacity="0.75">{index + 1}</text>
                </g>
            ))}
        </svg>
    )
}

// the five blocks as numbers: "Block 1: 8 of 20 from C or D (40 %)"
const BlockList = ({ summary, locale }: { summary: FdlSummary; locale: string }) => {
    const sizes = fdlBlockSizes(summary.decisions)
    const counts = [summary.cdB1, summary.cdB2, summary.cdB3, summary.cdB4, summary.cdB5]
    const shares = [summary.pctB1, summary.pctB2, summary.pctB3, summary.pctB4, summary.pctB5]
    return (
        <ul className="space-y-0.5 text-sm text-foreground/85">
            {sizes.map((size, index) => (size === 0 ? null : (
                <li key={index} className="tabular-nums" data-fdl-block-result={index + 1}>
                    <span>Block </span>{index + 1}<span>: </span>{counts[index] ?? 0}<span> of </span>{size}<span> from C or D</span>
                    {shares[index] !== null
                        ? <>{" ("}{numberFormat(locale).format(shares[index] as number)}<span>{" %)"}</span></>
                        : <span> (incomplete block)</span>}
                </li>
            )))}
        </ul>
    )
}

// the four decks of this run: own positions, the types behind them, their
// schedules and the person's own choices
const OwnDecks = ({ summary, locale }: { summary: FdlSummary; locale: string }) => {
    const order = isFdlDeckOrder(summary.deckOrder) ? summary.deckOrder : null
    const positions = fdlDecodeString(summary.choices, FDL_CHOICE_ALPHABET)
    if (!order) return null
    return (
        <div className="space-y-2" data-fdl-own-decks="">
            <p className="text-base font-semibold text-foreground">Your four decks</p>
            <p className="text-sm leading-relaxed text-foreground/85">Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.</p>
            <ul className="space-y-2">
                {[1, 2, 3, 4].map((position) => {
                    const type = fdlTypeAt(order, position)
                    const schedule = FDL_SCHEDULES[type]
                    const own = positions.split("").filter((choice) => Number(choice) === position).length
                    return (
                        <li key={position} className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm" data-fdl-own-deck={position} data-fdl-own-type={type}>
                            <p className="font-semibold"><span>Deck </span>{position}<span>: </span><TypeName type={type} /></p>
                            <p className="tabular-nums text-foreground/85">
                                <span>Gain per draw </span>{formatSigned(schedule.gain, locale)}<span> · extra losses in ten draws </span><LossPattern type={type} locale={locale} /><span> · net per ten draws </span>{formatSigned(fdlNetPerCycle(type), locale)}
                            </p>
                            <p className="tabular-nums text-foreground/85"><span>Your choices: </span>{own}<span> of </span>{summary.decisions}</p>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}

const SummaryComp = ({ summary }: { summary: FdlSummary; shared?: boolean }) => {
    const locale = useLocale()
    const shares = [summary.pctB1, summary.pctB2, summary.pctB3, summary.pctB4, summary.pctB5]
    return (
        <div className="space-y-4">
            {/* the task's name, held back until the result (no IGT on the students' side) */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Four decks: learning from gains and losses</p>

            {summary.aborted && (
                // the specification's sentence
                <p className="text-sm font-medium leading-relaxed text-foreground" data-fdl-personal="aborted">Your decisions so far have been recorded. The full learning comparison needs 100 decisions.</p>
            )}
            {summary.repeat && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-fdl-personal="repeat">This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.</p>
            )}

            <OwnDecks summary={summary} locale={locale} />

            {summary.complete ? (
                <div className="space-y-2" data-fdl-curve="complete">
                    <p className="text-base font-semibold text-foreground">Your choices from C and D per block</p>
                    <OwnCurve values={shares} />
                    <BlockList summary={summary} locale={locale} />
                </div>
            ) : summary.decisions > 0 ? (
                // a partial curve only on request, marked as incomplete; it is in no class figure
                <details className="rounded-xl border border-border/80 bg-muted/30 px-4 py-3" data-fdl-curve="incomplete">
                    <summary className="cursor-pointer text-sm font-medium">Show your incomplete curve</summary>
                    <div className="mt-3 space-y-2">
                        <p className="text-sm leading-relaxed text-foreground/85">Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.</p>
                        <OwnCurve values={shares} incomplete />
                        <BlockList summary={summary} locale={locale} />
                    </div>
                </details>
            ) : null}

            <SummaryGrid>
                <SummaryTile label={"Block 5 minus block 1"} value={formatSignedOrDash(summary.learnDelta, locale)} unit="percentage points" emphasis sub={<span>share of choices from C and D</span>} />
                <SummaryTile label="Net choice score" value={formatSignedOrDash(summary.netScore, locale)} sub={<span className="[hyphens:manual]">choices from C and D minus A and B, from −100 to +100</span>} />
                <SummaryTile label="Final score" value={formatPoints(summary.finalPoints, locale)} unit="game points" sub={<><span>after </span>{summary.decisions}{takesSingular(summary.decisions, locale) ? <span> decision</span> : <span> decisions</span>}</>} />
                <SummaryTile label="Extra losses" value={formatPoints(summary.totalLoss, locale)} unit="game points" sub={<><span>in </span>{summary.lossCount}<span> of </span>{summary.decisions}{takesSingular(summary.decisions, locale) ? <span> draw</span> : <span> draws</span>}</>} />
                <SummaryTile label="Switches" value={summary.switches} sub={<span>between consecutive decisions</span>} />
            </SummaryGrid>

            <p className="text-sm leading-relaxed text-foreground/85">These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.</p>
        </div>
    )
}

// --- the projector's panel after the reveal --------------------------------------------------------

const PointSchedulesPanel = () => {
    const locale = useLocale()
    return (
        <div className="space-y-[2vmin] text-slate-900" data-fdl-projector-schedules="">
            <p className="text-[clamp(0.95rem,2.3vmin,1.6rem)] leading-snug">Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.</p>
            <table className="w-full border-collapse text-[clamp(1rem,2.7vmin,1.9rem)] leading-tight tabular-nums">
                <thead>
                    <tr className="border-b border-slate-300 text-left text-slate-600">
                        <th scope="col" className="py-[0.6vmin] pr-3 font-medium">Type</th>
                        <th scope="col" className="px-3 py-[0.6vmin] font-medium">Gain on every draw</th>
                        <th scope="col" className="px-3 py-[0.6vmin] font-medium">Extra losses in ten own draws</th>
                        <th scope="col" className="px-3 py-[0.6vmin] font-medium">Net / ten draws</th>
                        <th scope="col" className="py-[0.6vmin] pl-3 font-medium">Mean net / draw over a full cycle</th>
                    </tr>
                </thead>
                <tbody>
                    {FDL_TYPES.map((type) => (
                        <tr key={type} className="border-b border-slate-100" data-fdl-projector-row={type}>
                            <td className="py-[0.9vmin] pr-3 font-semibold"><TypeName type={type} /></td>
                            <td className="whitespace-nowrap px-3 py-[0.9vmin]">{formatSigned(FDL_SCHEDULES[type].gain, locale)}</td>
                            <td className="whitespace-nowrap px-3 py-[0.9vmin]"><LossPattern type={type} locale={locale} /></td>
                            <td className="whitespace-nowrap px-3 py-[0.9vmin]">{formatSigned(fdlNetPerCycle(type), locale)}</td>
                            <td className="whitespace-nowrap py-[0.9vmin] pl-3">{formatSigned(fdlMeanPerDraw(type), locale)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="text-[clamp(0.95rem,2.3vmin,1.6rem)] leading-snug text-slate-700">
                <span>Always A or always B: </span>{formatPoints(fdlOnlyTypeEnd("A"), locale)}<span> points after 100 draws; always C or always D: </span>{formatPoints(fdlOnlyTypeEnd("C"), locale)}<span> points (start: </span>{formatPoints(FDL_STRUCTURE.START_POINTS, locale)}<span>).</span>
            </p>
        </div>
    )
}

export const fourDeckLearningTask: TaskNode<FourDeckLearningSettings, FdlRecord, FdlSummary> = {
    taskName: "four_deck_learning",
    taskVersion: FOUR_DECK_LEARNING_TASK_VERSION,
    displayName: "Four Decks",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Preview: PreviewComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    ProjectorPanel: { label: "Show the point schedules", title: "The point schedules", titleKey: "pages.instructorSession.projector.taskPanelTitle.four_deck_learning", labelKey: "pages.instructorSession.projector.taskPanel.four_deck_learning", Component: PointSchedulesPanel },
    computeSummary: (records) => computeFourDeckLearningSummary(records),
    validateConfig: () => ({})
}
