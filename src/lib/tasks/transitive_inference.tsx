"use client"
// Transitive inference: learning a hidden order, shown to students as
// "Discover a ranking" (v0.16.9). Six invented names (Naro, Veku, Pali,
// Tumo, Sefi, Loda) form one fixed ranking, drawn at random on the device
// and kept in the tab for the run (a reload keeps it; the key is the
// session run, so a reset or another session draws again, on /try the
// page). Every question shows two identical neutral cards with a name each
// (36 CSS px); the student chooses the name that ranks higher with the card
// or with F (left) and J (right). Answers count only from 200 ms after the
// pair's onset and only for keys pressed after it (a key held from before
// must be released first, useKeyPressGuard; a press while the other key is
// still held is ignored and counted like an early press); a finger resting
// on the screen never answers (pointer down after the onset only).
//
// The run: "Start practice", four practice questions Zavi / Meko (Zavi
// higher, twice on each side, not scored; Mupe for Meko on Japanese pages), "Start learning", learning
// blocks of 20 (400 ms fixation, the pair for at most 4,000 ms, 800 ms of
// feedback with the higher name highlighted on its card, 300 ms blank;
// "Learning block x of at most 4 · Comparison n of 20"), a neutral 3-s note
// between blocks, the end of learning after the criterion (two consecutive
// blocks with at least 17 of 20 and 3 of 4 per pair) or block 4, called
// only "The learning phase is over.", a freely confirmed page with "Start
// test", 48 test questions (300 ms fixation, the pair for at most 4,000 ms,
// 300 ms blank; "Comparison n of 48"; no feedback, no highlight, no score;
// no visible break between the halves), "Done. Thank you.".
//
// "End task" is offered on every screen up to the end of the test. Opening
// it voids the pair on screen (never shown again; in the practice the
// question comes again); "Continue" goes on, and a run with a voided
// question is interrupted (out of the class figures); "End task" sends the
// run as aborted (no transfer value). A hidden page or a window without
// focus during the learning or the test phase (a question or the note
// between blocks) interrupts the run the same way: the question on screen is
// voided, a page says that the run is not part of the class results, and
// the student continues with an individual result. The practice only
// pauses and repeats its question (or, when it was answered, goes on with
// the next). The "Start learning" button sets the session's repeat marker
// on the device (repeatMarker.ts) and marks the tab: a new start after a
// reload, or a later run of the device in the same session run, is flagged
// as a repeat ("prior exposure"), kept apart by the server; on /try (no
// class) a reload keeps the ranking without the flag. No progress bar (the
// length depends on the learning). Material:
// transitiveInferenceMaterials.ts; orders, criterion and scoring:
// transitiveInferenceLogic.ts; numbers: taskMetadata.ts (TI_*).
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { useLocale } from "next-intl"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { NO_VALUE } from "./summaryFormat"
import { TI_NAME_PX, TI_STRUCTURE, TI_TIMING, TRANSITIVE_INFERENCE_TASK_VERSION, type TransitiveInferenceSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import {
    buildLearningBlock,
    buildPracticeOrder,
    buildTestHalves,
    cardsOf,
    computeTransitiveInferenceSummary,
    criterionAfter,
    namesOfPair,
    parseBlockCorrect,
    parseRankOrder,
    scoreLearningBlock,
    tiClearRun,
    tiIsRepeat,
    tiLoadRun,
    tiRunStorageKey,
    tiWriteRun,
    type TiEndRecord,
    type TiInputMethod,
    type TiOutcome,
    type TiRecord,
    type TiRunPhase,
    type TiRunStore,
    type TiSequenceItem,
    type TiSide,
    type TiSummary,
    type TiTestItem,
    type TiTrialRecord,
    type TiVoidReason
} from "./transitiveInferenceLogic"
import { tiMaterialVersion, tiPracticeFor } from "./transitiveInferenceMaterials"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { numberTag } from "../locale"
import { keyToken } from "@/lib/keys"

// --- shared pieces ---------------------------------------------------------------------

// two identical neutral cards in fixed CSS pixels that never follow the
// window: the same size, colour and font for every name
const CARD_CLASS = "relative flex h-[92px] w-[120px] shrink-0 touch-manipulation select-none items-center justify-center rounded-2xl border-2 border-slate-300 bg-white text-slate-900 shadow-sm [forced-color-adjust:none]"
const CARD_HIGHER_CLASS = "border-emerald-700 bg-emerald-50 ring-4 ring-emerald-600/60"
const NAME_STYLE: React.CSSProperties = { fontSize: `${TI_NAME_PX}px`, lineHeight: 1 }
const STAGE_CLASS = "flex w-[248px] flex-col items-center gap-3"

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Discover a ranking</h3>
        {/* the specification's English core text (German: its introduction, verbatim) */}
        <p>Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.</p>
        <p>Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.</p>
        <p>In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons</p>
    </div>
)

// a static example of one comparison: the practice pair on its two cards
const PreviewComp = () => {
    const practice = tiPracticeFor(useLocale())
    return (
    <div className="flex w-full max-w-sm flex-col items-center gap-2" aria-hidden="true">
        <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col items-center gap-1">
                <div className={CARD_CLASS}><span className="font-semibold" style={NAME_STYLE}>{practice.higher}</span></div>
                <kbd className="font-mono text-xs font-bold text-muted-foreground">F</kbd>
            </div>
            <div className="flex flex-col items-center gap-1">
                <div className={CARD_CLASS}><span className="font-semibold" style={NAME_STYLE}>{practice.lower}</span></div>
                <kbd className="font-mono text-xs font-bold text-muted-foreground">J</kbd>
            </div>
        </div>
    </div>
    )
}

// --- the run's ranking, kept for the tab -------------------------------------------------

// the tab's sessionStorage (blocked: none, the ranking lives in memory only);
// the key and the rules: tiRunStorageKey / tiLoadRun
function tabStore(): TiRunStore | null {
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

// a key that answers
function isAnswerKey(key: string): boolean {
    const lower = key.toLowerCase()
    return lower === "f" || lower === "j"
}

// --- runner -------------------------------------------------------------------------------

type Phase = "START" | "TRIAL" | "BLOCK_NOTE" | "PRACTICE_DONE" | "TEST_INTRO" | "PAUSED" | "ABORT_CONFIRM" | "DONE" | "COMPLETE"
type Stage = "practice" | "learning" | "test"
type Step = "fixation" | "pair" | "feedback" | "blank"
// practice: the same practice comparison comes again; practiceNext: it was
// answered, the next one follows; practiceEnd: the last one was answered
type PauseKind = "practice" | "practiceNext" | "practiceEnd" | "run"

interface TrialState {
    stage: Stage
    // learning: the block (1-4); test: the half (1-2); practice: 0
    block: number
    // 0-based within the block, the half or the practice
    index: number
    step: Step
    outcome: TiOutcome | null
    response: TiSide | null
}

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_DONE", "TEST_INTRO", "PAUSED", "ABORT_CONFIRM"])
// keys that would scroll the page: never while the cards are on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
const FIRST_TRIAL: TrialState = { stage: "practice", block: 0, index: 0, step: "fixation", outcome: null, response: null }

function inputMethodOf(pointerType: string): TiInputMethod {
    if (pointerType === "touch") return "touch"
    if (pointerType === "pen") return "pen"
    return "mouse"
}

function pageHasFocus(): boolean {
    return typeof document.hasFocus === "function" ? document.hasFocus() : true
}

function lengthOf(stage: Stage): number {
    return stage === "practice" ? TI_STRUCTURE.PRACTICE_TRIALS : stage === "learning" ? TI_STRUCTURE.BLOCK_TRIALS : TI_STRUCTURE.HALF_TRIALS
}

const RunnerComp = ({ runContext, onComplete }: {
    config: TransitiveInferenceSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: TiRecord[]) => void
}) => {
    const locale = useLocale()
    // the F / J hints where a keyboard is likely (useKeyboardLikely)
    const keyboardLikely = useKeyboardLikely()
    const keyGuard = useKeyPressGuard()
    // the run's key in the tab: the session run (a reset of the session or
    // another session starts clean), on /try the page
    const [runKey] = useState(() => tiRunStorageKey(runContext, pagePath()))
    // the ranking of the run (kept for the tab) and whether this start follows a reload
    const [run] = useState(() => tiLoadRun(tabStore(), runKey))
    const markerKey = repeatMarkerKey("transitive_inference", runContext)
    // a later start on this device in the same session run, or a restart
    // after a reload in a session (/try has no class: never a repeat)
    const [repeat] = useState(() => tiIsRepeat(runContext, hasRepeatMarker(markerKey), run.reloadRestart))
    const [practiceOrder] = useState(() => buildPracticeOrder())
    const [testHalves] = useState(() => buildTestHalves())

    const [phase, setPhase] = useState<Phase>("START")
    const [trial, setTrial] = useState<TrialState>(FIRST_TRIAL)
    const [pauseKind, setPauseKind] = useState<PauseKind>("run")
    // the block that follows the note between two blocks
    const [nextBlock, setNextBlock] = useState(2)
    const [learningBlocks, setLearningBlocks] = useState<TiSequenceItem[][]>([])

    const recordsRef = useRef<TiRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const trialRef = useRef<TrialState>(FIRST_TRIAL)
    const blocksRef = useRef<TiSequenceItem[][]>([])
    // one record per presentation
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    // the pair's onset: performance.now() at the commit, then its first frame
    const onsetRef = useRef<number | null>(null)
    const earlyRef = useRef(0)
    const armedAtRef = useRef(0)
    const learnStartRef = useRef<number | null>(null)
    const interruptRef = useRef<Pick<TiEndRecord, "interrupted" | "interruptReason" | "interruptPhase" | "interruptions">>({ interrupted: false, interruptReason: null, interruptPhase: null, interruptions: 0 })
    // what Continue does after a pause, and after "Continue" in the end dialog
    const pauseResumeRef = useRef<() => void>(() => undefined)
    const dialogResumeRef = useRef<() => void>(() => undefined)
    // the part of the run an end belongs to
    const abortPhaseRef = useRef<TiRunPhase>("start")
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const endButtonRef = useRef<HTMLButtonElement>(null)
    const refocusEndRef = useRef(false)
    const suspendRef = useRef<(reason: TiVoidReason) => void>(() => undefined)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + TI_TIMING.ARM_MS
        setPhase(next)
    }, [])
    // the first screen arms like the later ones
    useEffect(() => {
        armedAtRef.current = performance.now() + TI_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    // the screen's main button takes the focus, so keyboard users press Enter
    useEffect(() => {
        if (phase === "START" || phase === "PRACTICE_DONE" || phase === "TEST_INTRO" || phase === "PAUSED") {
            screenButtonRef.current?.focus({ preventScroll: true })
        }
    }, [phase])
    // after "Continue" in the end dialog the focus returns to "End task"
    useEffect(() => {
        if (!refocusEndRef.current || phase === "ABORT_CONFIRM") return
        refocusEndRef.current = false
        ;(endButtonRef.current ?? screenButtonRef.current)?.focus({ preventScroll: true })
    }, [phase])

    const setTrialState = useCallback((next: TrialState) => {
        trialRef.current = next
        setTrial(next)
    }, [])

    const itemOf = useCallback((state: Pick<TrialState, "stage" | "block" | "index">): TiSequenceItem | TiTestItem | undefined => {
        if (state.stage === "practice") return practiceOrder[state.index]
        if (state.stage === "learning") return blocksRef.current[state.block - 1]?.[state.index]
        return (state.block === 1 ? testHalves.half1 : testHalves.half2)[state.index]
    }, [practiceOrder, testHalves])

    // --- the end of the run ------------------------------------------------------------------

    const finish = useCallback((aborted: boolean) => {
        const end: TiEndRecord = {
            kind: "end",
            materialVersion: tiMaterialVersion(locale),
            uiLanguage: locale,
            rankOrder: [...run.order],
            aborted,
            abortPhase: aborted ? abortPhaseRef.current : null,
            ...interruptRef.current,
            repeat,
            reloadRestart: run.reloadRestart,
            durationSec: learnStartRef.current !== null ? Math.round((performance.now() - learnStartRef.current) / 1000) : null
        }
        recordsRef.current = [...recordsRef.current, end]
        // the next start in this tab draws a new ranking (the repeat marker remembers the run)
        tiClearRun(tabStore(), runKey)
        if (aborted) {
            go("COMPLETE")
            onCompleteRef.current(recordsRef.current)
            return
        }
        go("DONE")
    }, [go, locale, repeat, run, runKey])

    // --- the questions -----------------------------------------------------------------------

    const startTrial = useCallback((stage: Stage, block: number, index: number) => {
        presentationRef.current += 1
        onsetRef.current = null
        earlyRef.current = 0
        setTrialState({ stage, block, index, step: "fixation", outcome: null, response: null })
        go("TRIAL")
        // a learning or test question that begins on a hidden page or without the focus
        if (document.hidden || !pageHasFocus()) suspendRef.current(document.hidden ? "hidden" : "blur")
    }, [go, setTrialState])

    const record = useCallback((state: TrialState, outcome: TiOutcome, response: TiSide | null, rtMs: number | null, method: TiInputMethod | null, voidReason: TiVoidReason | null) => {
        const item = itemOf(state)
        if (!item) return
        const entry: TiTrialRecord = {
            kind: "trial",
            phase: state.stage,
            isPractice: state.stage === "practice",
            block: state.block,
            position: state.index + 1,
            pair: item.pair,
            higherSide: item.higherSide,
            outcome,
            response,
            correct: outcome === "voided" ? null : outcome === "answer" ? response === item.higherSide : false,
            rtMs,
            inputMethod: method,
            voidReason,
            earlyPresses: earlyRef.current
        }
        recordsRef.current = [...recordsRef.current, entry]
    }, [itemOf])

    // an answer or the limit ends the pair at once: feedback (practice and
    // learning) or the blank (test)
    const finishTrial = useCallback((outcome: "answer" | "timeout", response: TiSide | null, atMs: number | null, method: TiInputMethod | null) => {
        const state = trialRef.current
        if (answeredRef.current === presentationRef.current || state.step !== "pair") return
        const onset = onsetRef.current
        if (outcome === "answer" && onset === null) return
        answeredRef.current = presentationRef.current
        let rt = outcome === "answer" && onset !== null && atMs !== null ? Math.max(0, Math.round(atMs - onset)) : null
        let final: "answer" | "timeout" = outcome
        // an answer after the limit (a late event) is no answer
        if (rt !== null && rt > TI_TIMING.PAIR_LIMIT_MS) {
            final = "timeout"
            rt = null
        }
        record(state, final, final === "answer" ? response : null, rt, final === "answer" ? method : null, null)
        setTrialState({ ...state, step: state.stage === "test" ? "blank" : "feedback", outcome: final, response: final === "answer" ? response : null })
    }, [record, setTrialState])

    // after a question: the next one, the note between two blocks, the end of
    // the practice, of the learning phase or of the test
    const advance = useCallback(() => {
        const state = trialRef.current
        if (state.index + 1 < lengthOf(state.stage)) {
            startTrial(state.stage, state.block, state.index + 1)
            return
        }
        if (state.stage === "practice") {
            // the frame's practice label goes off now
            reportPracticeEnded()
            go("PRACTICE_DONE")
            return
        }
        if (state.stage === "learning") {
            const learning = recordsRef.current.filter((entry): entry is TiTrialRecord => entry.kind === "trial" && entry.phase === "learning")
            const scores = blocksRef.current.map((_, index) => scoreLearningBlock(index + 1, learning.filter((entry) => entry.block === index + 1)))
            if (criterionAfter(scores.filter((score) => score.complete)).ended) {
                go("TEST_INTRO")
                return
            }
            const block = state.block + 1
            const order = buildLearningBlock(Math.random, blocksRef.current.flat())
            blocksRef.current = [...blocksRef.current, order]
            setLearningBlocks(blocksRef.current)
            setNextBlock(block)
            go("BLOCK_NOTE")
            return
        }
        if (state.block === 1) {
            // the second half follows without a visible break
            startTrial("test", 2, 0)
            return
        }
        finish(false)
    }, [finish, go, startTrial])

    // the fixation, the limit from the pair's onset, the feedback, the blank
    useEffect(() => {
        if (phase !== "TRIAL") return
        if (trial.step === "fixation") {
            const timer = window.setTimeout(() => {
                const state = trialRef.current
                if (phaseRef.current !== "TRIAL" || state.step !== "fixation") return
                setTrialState({ ...state, step: "pair" })
            }, trial.stage === "test" ? TI_TIMING.TEST_FIXATION_MS : TI_TIMING.LEARN_FIXATION_MS)
            return () => window.clearTimeout(timer)
        }
        if (trial.step === "pair") {
            let timer = 0
            const arm = () => {
                const onset = onsetRef.current ?? performance.now()
                const elapsed = performance.now() - onset
                if (elapsed >= TI_TIMING.PAIR_LIMIT_MS) {
                    finishTrial("timeout", null, null, null)
                    return
                }
                timer = window.setTimeout(arm, TI_TIMING.PAIR_LIMIT_MS - elapsed)
            }
            arm()
            return () => window.clearTimeout(timer)
        }
        if (trial.step === "feedback") {
            const timer = window.setTimeout(() => {
                const state = trialRef.current
                if (phaseRef.current !== "TRIAL" || state.step !== "feedback") return
                setTrialState({ ...state, step: "blank" })
            }, TI_TIMING.FEEDBACK_MS)
            return () => window.clearTimeout(timer)
        }
        const timer = window.setTimeout(() => {
            if (phaseRef.current === "TRIAL" && trialRef.current.step === "blank") advance()
        }, trial.stage === "test" ? TI_TIMING.TEST_BLANK_MS : TI_TIMING.LEARN_BLANK_MS)
        return () => window.clearTimeout(timer)
    }, [advance, finishTrial, phase, setTrialState, trial])

    // the pair's onset: the commit, then its first frame
    useLayoutEffect(() => {
        if (phase !== "TRIAL" || trial.step !== "pair") return
        onsetRef.current = performance.now()
        const presentation = presentationRef.current
        const frame = requestAnimationFrame((timestamp) => {
            if (presentationRef.current === presentation && answeredRef.current !== presentation) onsetRef.current = timestamp
        })
        return () => cancelAnimationFrame(frame)
    }, [phase, trial])

    // the note between two blocks, then the next block; the closing line
    useEffect(() => {
        if (phase === "BLOCK_NOTE") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "BLOCK_NOTE") startTrial("learning", nextBlock, 0)
            }, TI_TIMING.BLOCK_NOTE_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "DONE") {
            const timer = window.setTimeout(() => {
                go("COMPLETE")
                onCompleteRef.current(recordsRef.current)
            }, TI_TIMING.DONE_MS)
            return () => window.clearTimeout(timer)
        }
    }, [go, nextBlock, phase, startTrial])

    // --- interruptions: a hidden page, a window without focus, the end dialog ----------------

    const markInterrupted = useCallback((reason: TiVoidReason, stage: "learning" | "test") => {
        const current = interruptRef.current
        interruptRef.current = {
            interrupted: true,
            interruptReason: current.interruptReason ?? reason,
            interruptPhase: current.interruptPhase ?? stage,
            interruptions: current.interruptions + 1
        }
    }, [])

    // the question on screen when the run is suspended: what Continue does
    // afterwards. A pair on screen without an answer is voided (in the
    // practice it comes again); a fixation starts the same question again
    // (again: the same question is shown once more)
    const suspendTrial = useCallback((reason: TiVoidReason): { resume: () => void; voided: boolean; again: boolean } => {
        const state = trialRef.current
        const unanswered = answeredRef.current !== presentationRef.current
        const same = () => startTrial(state.stage, state.block, state.index)
        if (state.step === "fixation" || (state.step === "pair" && unanswered && state.stage === "practice")) {
            answeredRef.current = presentationRef.current
            return { resume: same, voided: false, again: true }
        }
        if (state.step === "pair" && unanswered) {
            answeredRef.current = presentationRef.current
            record(state, "voided", null, null, null, reason)
            return { resume: advance, voided: true, again: false }
        }
        return { resume: advance, voided: false, again: false }
    }, [advance, record, startTrial])

    const suspend = useCallback((reason: TiVoidReason) => {
        const now = phaseRef.current
        if (now === "TRIAL") {
            const { stage, index } = trialRef.current
            // any hidden page or lost focus during the learning or the test phase
            if (stage !== "practice") markInterrupted(reason, stage)
            const suspended = suspendTrial(reason)
            pauseResumeRef.current = suspended.resume
            // the practice says what follows: the same comparison, the next one (it
            // was answered during its feedback or the blank) or the end of the practice
            setPauseKind(stage !== "practice" ? "run"
                : suspended.again ? "practice"
                    : index + 1 < TI_STRUCTURE.PRACTICE_TRIALS ? "practiceNext" : "practiceEnd")
            go("PAUSED")
            return
        }
        if (now === "BLOCK_NOTE") {
            markInterrupted(reason, "learning")
            pauseResumeRef.current = () => go("BLOCK_NOTE")
            setPauseKind("run")
            go("PAUSED")
        }
    }, [go, markInterrupted, suspendTrial])
    useEffect(() => {
        suspendRef.current = suspend
    }, [suspend])

    useEffect(() => {
        const onVisibility = () => {
            if (document.hidden) suspendRef.current("hidden")
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target === window) suspendRef.current("blur")
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
        }
    }, [])

    // --- answers -------------------------------------------------------------------------------

    // otherHeld: a new press while the other answer key is still down
    const respond = useCallback((side: TiSide, method: TiInputMethod, timeStamp: number, otherHeld = false) => {
        if (phaseRef.current !== "TRIAL") return
        if (trialRef.current.step !== "pair" || answeredRef.current === presentationRef.current) return
        const onset = onsetRef.current
        // nothing before the pair's commit, nothing older than its onset
        if (onset === null || timeStamp < onset - 1) return
        // the first 200 ms, or a press while the other key is held: ignored and counted
        if (otherHeld || timeStamp - onset < TI_TIMING.ANSWER_DELAY_MS) {
            earlyRef.current += 1
            return
        }
        finishTrial("answer", side, timeStamp, method)
    }, [finishTrial])

    // F and J: only a new press (a key held from before must be released
    // first), and none while the other key is still held (the IAT's rule,
    // keyPressGuard isOtherHeld)
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            const fresh = keyGuard.keyDown(event)
            if (phaseRef.current !== "TRIAL") return
            if (SCROLL_KEYS.has(event.key)) event.preventDefault()
            const key = keyToken(event)
            if (key !== "f" && key !== "j") return
            event.preventDefault()
            if (!fresh) return
            respond(key === "f" ? "L" : "R", "key", event.timeStamp, keyGuard.isOtherHeld(event, isAnswerKey))
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [keyGuard, respond])

    // touch, pen and mouse answer on the press itself
    const onCardPointerDown = (side: TiSide) => (event: React.PointerEvent<HTMLButtonElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return
        event.preventDefault()
        respond(side, inputMethodOf(event.pointerType), event.timeStamp)
    }
    // a click without a pointer press before it (assistive technology)
    const onCardClick = (side: TiSide) => (event: React.MouseEvent<HTMLButtonElement>) => {
        if (event.detail !== 0) return
        respond(side, "key", event.timeStamp)
    }

    // --- the buttons of the screens -------------------------------------------------------------

    const onStartPractice = () => {
        if (!isArmed() || document.hidden) return
        startTrial("practice", 0, 0)
    }
    const onStartLearning = () => {
        if (!isArmed() || document.hidden) return
        // from here on the run counts as started on this device and in this tab
        setRepeatMarker(markerKey)
        tiWriteRun(tabStore(), runKey, { order: run.order, started: true })
        learnStartRef.current = performance.now()
        blocksRef.current = [buildLearningBlock(Math.random)]
        setLearningBlocks(blocksRef.current)
        startTrial("learning", 1, 0)
    }
    const onStartTest = () => {
        if (!isArmed() || document.hidden) return
        startTrial("test", 1, 0)
    }
    const onContinue = () => {
        if (!isArmed() || document.hidden) return
        pauseResumeRef.current()
    }
    // "End task": the pair on screen is voided, then the confirmation
    const onAskEnd = () => {
        const now = phaseRef.current
        if (now === "ABORT_CONFIRM" || now === "DONE" || now === "COMPLETE") return
        const stage = trialRef.current.stage
        abortPhaseRef.current = now === "START" ? "start"
            : now === "PRACTICE_DONE" ? "practice"
                : now === "TEST_INTRO" ? "test"
                    : now === "BLOCK_NOTE" ? "learning"
                        : stage
        if (now === "TRIAL") {
            const suspended = suspendTrial("abort")
            dialogResumeRef.current = suspended.resume
            // a voided pair makes the run interrupted, whatever follows
            if (suspended.voided && stage !== "practice") markInterrupted("abort", stage)
        } else {
            dialogResumeRef.current = () => go(now)
        }
        go("ABORT_CONFIRM")
    }
    const onCancelEnd = () => {
        if (!isArmed()) return
        refocusEndRef.current = true
        dialogResumeRef.current()
    }
    const onConfirmEnd = () => {
        if (isArmed()) finish(true)
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const onTrial = phase === "TRIAL"
    // the question on screen, from the state (the learning blocks built so far)
    const item: TiSequenceItem | undefined = !onTrial ? undefined
        : trial.stage === "practice" ? practiceOrder[trial.index]
            : trial.stage === "learning" ? learningBlocks[trial.block - 1]?.[trial.index]
                : (trial.block === 1 ? testHalves.half1 : testHalves.half2)[trial.index]
    const names = item ? namesOfPair(run.order, item.pair, tiPracticeFor(locale)) : null
    const cards = item && names ? cardsOf(names, item.higherSide) : null
    const showCards = onTrial && (trial.step === "pair" || trial.step === "feedback")
    const feedback = onTrial && trial.step === "feedback"
    const practiceStage = (onTrial && trial.stage === "practice") || (phase === "PAUSED" && pauseKind !== "run")
    const testPosition = trial.stage === "test" ? (trial.block - 1) * TI_STRUCTURE.HALF_TRIALS + trial.index + 1 : 0
    // learningBlocks: the blocks built so far (kept in state for the render)
    const blocksBuilt = learningBlocks.length

    const card = (side: TiSide) => {
        const name = cards ? (side === "L" ? cards.left : cards.right) : ""
        const higher = feedback && item?.higherSide === side
        return (
            <div key={side} className="flex flex-col items-center gap-1">
                <button
                    type="button"
                    tabIndex={-1}
                    disabled={!onTrial || trial.step !== "pair"}
                    aria-hidden={showCards ? undefined : true}
                    className={cn(CARD_CLASS, higher && CARD_HIGHER_CLASS, !showCards && "invisible")}
                    onPointerDown={onCardPointerDown(side)}
                    onClick={onCardClick(side)}
                    data-ti-card={side}
                    data-ti-card-name={showCards ? name : undefined}
                    data-ti-higher={higher ? "true" : undefined}
                >
                    {higher && <span aria-hidden="true" className="absolute right-2 top-1 text-sm font-bold text-emerald-700">▲</span>}
                    <span className="font-semibold" style={NAME_STYLE}>{showCards ? name : ""}</span>
                </button>
                {/* the key under its card where a keyboard is likely */}
                {keyboardLikely && <kbd className="font-mono text-xs font-bold text-muted-foreground" data-ti-key={side}>{side === "L" ? "F" : "J"}</kbd>}
            </div>
        )
    }

    return (
        <div
            className="flex w-full max-w-2xl flex-col items-center gap-4"
            data-ti-phase={phase}
            data-ti-stage={onTrial || phase === "PAUSED" ? trial.stage : undefined}
            data-ti-step={onTrial ? trial.step : undefined}
            data-ti-block={onTrial ? trial.block : phase === "BLOCK_NOTE" ? nextBlock : undefined}
            data-ti-index={onTrial ? trial.index + 1 : undefined}
            data-ti-outcome={onTrial && trial.outcome ? trial.outcome : undefined}
            data-ti-blocks={blocksBuilt}
            data-ti-pause={phase === "PAUSED" ? pauseKind : undefined}
            data-ti-repeat={repeat ? "true" : undefined}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-lg font-semibold">First, four practice comparisons with two other names. They are not scored.</p>
                    <p className="text-base text-foreground/85">
                        {keyboardLikely
                            ? <span>Choose the name that ranks higher: the left card or F, the right card or J.</span>
                            : <span>Choose the name that ranks higher: tap its card.</span>}
                    </p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartPractice} data-ti-start="">Start practice</Button>
                </div>
            )}

            {/* one stage for every question: the status line, the two cards and
                the feedback line keep their places, so every name stands at
                the same position */}
            {onTrial && (
                <div className={STAGE_CLASS} data-ti-stage-box="">
                    {/* two lines of room: the counter wraps on narrow screens without moving the cards */}
                    <div role="status" className="flex min-h-[2.5rem] w-[min(360px,calc(100vw-32px))] items-end justify-center text-center text-sm font-medium leading-snug text-muted-foreground" data-ti-progress="">
                        {trial.stage === "practice"
                            ? <span><span>Practice comparison </span>{trial.index + 1}<span> of 4</span></span>
                            : trial.stage === "learning"
                                ? <span><span>Learning block </span>{trial.block}<span> of at most 4</span><span> · Comparison </span>{trial.index + 1}<span> of 20</span></span>
                                : <span><span>Comparison </span>{testPosition}<span> of 48</span></span>}
                    </div>
                    <div className="relative">
                        <div className="grid grid-cols-2 gap-2" data-ti-cards="">
                            {card("L")}
                            {card("R")}
                        </div>
                        {trial.step === "fixation" && (
                            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[28px] text-center font-semibold leading-none text-foreground" style={NAME_STYLE} data-ti-fixation="">+</span>
                        )}
                    </div>
                    {/* the line keeps its height, so nothing moves when the feedback appears */}
                    <p role="status" className="min-h-[3.25rem] w-[min(320px,calc(100vw-32px))] text-center text-base font-semibold leading-snug" data-ti-feedback={feedback ? (trial.outcome === "timeout" ? "timeout" : trial.response === item?.higherSide ? "correct" : "wrong") : "off"}>
                        {feedback && names && (trial.outcome === "timeout"
                            ? <><span>No answer. </span><span>{names.higher}</span><span> ranks higher.</span></>
                            : trial.response === item?.higherSide
                                ? <><span>Correct: </span><span>{names.higher}</span><span> ranks higher.</span></>
                                : <><span>{names.higher}</span><span> ranks higher.</span></>)}
                    </p>
                </div>
            )}

            {phase === "BLOCK_NOTE" && (
                <div className={cn(STAGE_CLASS, "min-h-[180px] justify-center text-center")} data-ti-block-note={nextBlock}>
                    <p role="status" className="text-lg font-semibold">
                        <span>Short pause. Learning block </span>{nextBlock}<span> of at most 4 follows in a moment.</span>
                    </p>
                </div>
            )}

            {phase === "PRACTICE_DONE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ti-practice-done="">
                    <p className="text-lg font-semibold">The practice is over. Now the learning phase begins with the six names of the ranking.</p>
                    <p className="text-base text-foreground/85">After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartLearning} data-ti-start-learning="">Start learning</Button>
                </div>
            )}

            {phase === "TEST_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ti-test-intro="">
                    <p className="text-lg font-semibold">The learning phase is over.</p>
                    <p className="text-base leading-relaxed text-foreground/85">Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartTest} data-ti-start-test="">Start test</Button>
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ti-paused={pauseKind}>
                    <p role="status" className="text-lg font-semibold">
                        {pauseKind === "practice"
                            ? "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready."
                            : pauseKind === "practiceNext"
                                // the practice comparison was answered already: the next one follows
                                ? "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready."
                                : pauseKind === "practiceEnd"
                                    ? "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready."
                                    : "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready."}
                    </p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onContinue} data-ti-continue="">Continue</Button>
                </div>
            )}

            {phase === "ABORT_CONFIRM" && (
                <div role="alertdialog" aria-labelledby="ti-end-question" className="flex max-w-xl flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-center" data-ti-confirm-end="">
                    {/* the specification's dialog */}
                    <p id="ti-end-question" className="text-base font-semibold">The run will remain incomplete. End the task?</p>
                    <div className="flex flex-wrap justify-center gap-2">
                        <Button autoFocus variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onCancelEnd} data-ti-confirm-end-no="">Continue</Button>
                        <Button variant="destructive" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onConfirmEnd} data-ti-confirm-end-yes="">End task</Button>
                    </div>
                </div>
            )}

            {phase === "DONE" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold" data-ti-done="">Done. Thank you.</p>
            )}

            {/* the only way out, on every screen up to the end of the test */}
            {phase !== "ABORT_CONFIRM" && phase !== "DONE" && (
                <Button ref={endButtonRef} variant="ghost" size="sm" className="min-h-[44px] text-muted-foreground" onKeyDown={ignoreRepeat} onClick={onAskEnd} data-ti-end-task="">End task</Button>
            )}
        </div>
    )
}

// --- summary --------------------------------------------------------------------------------

function formatPercent(value: number | null, locale: string): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 1 }).format(value)
}

function formatSigned(value: number | null, locale: string, digits: number): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    const text = new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: digits }).format(Math.abs(value))
    return value > 0 ? `+${text}` : value < 0 ? `−${text}` : text
}

function formatMs(value: number | null, locale: string): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 0 }).format(value)
}

// the correct answers of a rate of n questions
function countOf(percent: number | null, of: number): number | null {
    return percent === null ? null : Math.round((percent / 100) * of)
}

// "Show the ranking": the six names from the highest to the lowest rank
const RankingList = ({ order }: { order: readonly string[] }) => (
    <details className="rounded-xl border border-border/80 bg-muted/30 px-4 py-3" data-ti-ranking="">
        <summary className="cursor-pointer text-sm font-medium">Show the ranking</summary>
        <ol className="mt-3 space-y-1.5" data-ti-ranking-list="">
            {order.map((name, index) => (
                <li key={name} className="flex items-baseline gap-3" data-ti-rank={index + 1}>
                    <span className="w-5 text-right font-mono text-sm text-muted-foreground">{index + 1}</span>
                    <span className="text-lg font-semibold">{name}</span>
                    {index === 0 && <span className="text-xs text-muted-foreground">highest rank</span>}
                    {index === order.length - 1 && <span className="text-xs text-muted-foreground">lowest rank</span>}
                </li>
            ))}
        </ol>
    </details>
)

const SummaryComp = ({ summary }: { summary: TiSummary; shared?: boolean }) => {
    const locale = useLocale()
    const order = parseRankOrder(summary.rankOrder)
    const blocks = parseBlockCorrect(summary.blockCorrect)
    const pairNames = (pairId: string) => (order ? namesOfPair(order, pairId) : null)
    const pct = (value: number | null) => formatPercent(value, locale)
    const tooManyMissing = summary.testComplete && !summary.testValid
    const bd = pairNames("BD")
    const ce = pairNames("CE")
    const be = pairNames("BE")

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Transitive inference: learning a hidden order</p>

            {summary.aborted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-ti-personal="aborted">You ended the task early. This run gives no transfer value.</p>
            )}
            {!summary.aborted && summary.interrupted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-ti-personal="interrupted">The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.</p>
            )}
            {summary.repeat && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-ti-personal="repeat">This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.</p>
            )}

            {summary.learningComplete && (
                <p className="text-base font-semibold leading-relaxed text-foreground" data-ti-criterion={summary.criterionReached ? "reached" : "notReached"}>
                    {summary.criterionReached
                        ? "The learning criterion was reached."
                        : "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely."}
                </p>
            )}

            {blocks.length > 0 && (
                <div className="space-y-1" data-ti-blocks-result="">
                    <p className="text-sm font-medium text-foreground"><span>Learning blocks completed:</span> {blocks.length}</p>
                    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-foreground/85">
                        {blocks.map((correct, index) => (
                            <li key={index} className="tabular-nums" data-ti-block-result={index + 1}>
                                <span>Block </span>{index + 1}<span>: </span>{correct}<span> of 20 correct</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {summary.testComplete && (
                <>
                    {tooManyMissing && (
                        <p className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-950" data-ti-personal="tooManyMissing">
                            <span>Too many missing decisions:</span> {summary.testTimeouts}<span> of 48 test comparisons without an answer. The test values are shown to you only, as a description.</span>
                        </p>
                    )}
                    <SummaryGrid>
                        <SummaryTile label="Untrained inner pairs" value={pct(summary.innerPct)} unit="%" emphasis sub={<><span>correct: </span>{countOf(summary.innerPct, 24) ?? NO_VALUE}<span> of 24</span></>} />
                        <SummaryTile label="Trained neighbouring pairs" value={pct(summary.neighbourPct)} unit="%" sub={<><span>correct: </span>{countOf(summary.neighbourPct, 10) ?? NO_VALUE}<span> of 10</span></>} />
                        <SummaryTile label="Untrained pairs with an endpoint" value={pct(summary.endpointPct)} unit="%" sub={<><span>correct: </span>{countOf(summary.endpointPct, 14) ?? NO_VALUE}<span> of 14</span></>} />
                        <SummaryTile label="First encounter with each inner pair" value={summary.firstEncounterCorrect ?? NO_VALUE} sub={<span>correct out of 3 – very few comparisons, very uncertain</span>} />
                    </SummaryGrid>

                    <div className="space-y-1 text-sm leading-relaxed text-foreground/85" data-ti-distance="">
                        <p className="font-medium text-foreground">Rank distance</p>
                        <p>
                            <span>Distance 2: </span>{bd ? `${bd.higher}–${bd.lower}` : NO_VALUE}<span> </span>{pct(summary.innerBDPct)}<span> %, </span>{ce ? `${ce.higher}–${ce.lower}` : NO_VALUE}<span> </span>{pct(summary.innerCEPct)}<span> %</span>
                            <span> · </span>
                            <span>Distance 3: </span>{be ? `${be.higher}–${be.lower}` : NO_VALUE}<span> </span>{pct(summary.innerBEPct)}<span> %</span>
                        </p>
                        <p><span>Accuracy at distance 3 minus distance 2:</span> {formatSigned(summary.distanceAccDelta, locale, 1)}<span> points</span></p>
                        {summary.rtEligible && summary.rtDistanceAdvantage !== null ? (
                            <p data-ti-rt="">
                                <span>Time of correct answers (median): distance 2 </span>{formatMs(summary.rtDist2, locale)}<span> ms, distance 3 </span>{formatMs(summary.rtDist3, locale)}<span> ms; distance 2 minus distance 3: </span>{formatSigned(summary.rtDistanceAdvantage, locale, 0)}<span> ms</span>
                            </p>
                        ) : (
                            // the specification's sentence
                            <p data-ti-rt="missing">For the time comparison there are not enough correct answers in all three inner pairs.</p>
                        )}
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground" data-ti-missing="">
                        <span>No answer within 4 s:</span> {summary.testTimeouts}<span> of 48</span>
                    </p>
                </>
            )}

            <p className="text-sm leading-relaxed text-foreground/85">These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.</p>

            {order && <RankingList order={order} />}
        </div>
    )
}

export const transitiveInferenceTask: TaskNode<TransitiveInferenceSettings, TiRecord, TiSummary> = {
    taskName: "transitive_inference",
    taskVersion: TRANSITIVE_INFERENCE_TASK_VERSION,
    displayName: "Discover a ranking",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Preview: PreviewComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: (records) => computeTransitiveInferenceSummary(records),
    validateConfig: () => ({})
}

