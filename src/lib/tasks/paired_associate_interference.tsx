"use client"
// Proactive and retroactive interference with A–B, A–C word pairs, shown to
// students as "Remembering word pairs" (v0.19.1). The start screen (after
// the room check: every word of the device's pool must fit one line at
// 28 CSS px) shows the specification's intro, "Start practice" and "Skip
// task"; touch devices in landscape below 500 px window height also get the
// line asking to hold the phone upright (no lock). The practice: a 1-s empty
// stage, two pairs of 4,000 ms with 500 ms blank, a screen with "Start
// practice questions", two questions exactly like the test with 1,500 ms
// feedback ("Correct." / "The word was: …"), then "Start the first list".
// List 1 and list 2: a 1-s empty stage, then 15 pairs (cue above a 40 × 2 px
// rule above the second word, 28 px, weight 600, dark on a light stage in
// both themes) of 4,000 ms with 500 ms blank, relative to the list's start;
// a late timer never skips or shortens a pair (the due pair appears at once
// and stays 4,000 ms from its measured onset, the rest of the schedule is
// re-based on an onset more than 100 ms late, and a pair more than 500 ms
// late or long is marked "~"). A self-paced break between the lists ("…
// later we will ask about both lists."). Then the intro of the questions
// about the first list, ten questions (cue, one answer field for the whole
// block, "Next" and "Don't know", 12 s each, a word left alone in the field
// at the time-out counts, then 500 ms "Time is up"; 300 ms without a cue
// between questions), the intro of the second block and its ten questions,
// and the optional final question ("Yes" / "No" / "Not sure") with "Save
// answer" and "Continue without answering", then "Done. Thank you!".
//
// Interruptions: a hidden page during a list (from its first pair onset to
// its last blank) pauses the list, marks the pair on screen "!" and makes
// the run studyInterrupted (own result only); "Continue" goes on with the
// next pair. A hidden page during a question makes it technical (h, in no
// denominator); its page covers the stage, which is inert meanwhile (the
// field stays mounted and enabled, but neither Tab nor a screen reader
// reaches it), and its "Continue" puts the focus back on the field. In
// the practice a hidden page repeats the pair or the question. A window blur
// is only counted. "End task" (the platform's EndTaskControl, dialog
// variant) stands below the stage from the practice to the end of the
// second block: during a pair it waits for the end of its blank, during a
// question for its end (after the last pair of a list the dialog opens on
// the next screen; after the last question of a block it holds that block,
// so a request during question 20 still ends the run as test2); "Keep
// going" goes on with the next pair (after the 1-s empty stage) or the next
// question (valid, endPauses, also after the last pair of a list), "End"
// sends the run as ended. The final question has no "End task" and takes
// the focus when it appears. The first pair onset of list 1 sets the
// session run's repeat marker; from "Start the first list" to the end of
// the last question the screen stays on where the browser allows it.
//
// The questions use the shared cued-recall field of Batch 5 (Lane C5,
// CuedRecallField.tsx): one input mounted for a whole block (never
// remounted, disabled or hidden, so a phone keeps its on-screen keyboard;
// the button of the block's intro focuses it inside its own click), the
// quiet time bar above the cue, "Next" and "Don't know" in a row of their
// own, which never take the focus, and the field's polite status line.
// Enter, "Next" and "Don't know" count from ARM_MS (400 ms) after the cue
// (the field's armMs), Enter only as a fresh press. Each question's record
// is scored by the shared scorer (scoreCuedAnswer, cuedRecallLogic.ts) with
// the task's options (paiScorerOptions: the target, the other list's word
// of an overlap cue, every other word shown in the run, the typo pass from
// five letters). After "Keep going" the end dialog gives the focus back to
// the field (Lane C6, returnFocusRef). Records, scoring maps and the
// summary: pairedAssociateInterferenceLogic.ts; numbers: taskMetadata.ts
// (PAI_*).
import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { ShareBars } from "@/components/tasks/ShareBars"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { ChoiceCards } from "./ChoiceCards"
import { CuedRecallField, CuedRecallTimeBar, isCuedRecallTarget, useCuedRecallField } from "./CuedRecallField"
import { scoreCuedAnswer, type CuedRecallRecord } from "./cuedRecallLogic"
import { EndTaskControl, useEndTask } from "./EndTaskControl"
import type { KeyPressTracker } from "./keyPressGuard"
import {
    buildPaiPlan,
    computePaiSummary,
    paiBlankDue,
    paiCodeFromScorer,
    paiFirstPairDue,
    paiIsCorrect,
    paiNextPairDue,
    paiOtherListOfOverlap,
    paiOwnExample,
    paiPracticeQuestions,
    paiPracticeShownWords,
    paiRotationFrom,
    paiScorerOptions,
    paiShownWords,
    paiStudyList,
    paiTestBlock,
    paiTimingMarked,
    parsePaiCounts,
    type PaiAbortPhase,
    type PaiInterruptPhase,
    type PaiNoticed,
    type PaiPairMark,
    type PaiPairTiming,
    type PaiQuestion,
    type PaiQuestionRecord,
    type PaiRecord,
    type PaiSummary
} from "./pairedAssociateInterferenceLogic"
import { isPaiLanguage, PAI_EXAMPLE_UNIT_ID, PAI_MATERIALS, paiAllWords, paiLanguageOf, paiPairText, paiUnit, type PaiLanguage } from "./pairedAssociateInterferenceMaterials"
import { PracticeBadge } from "./practice"
import { TaskNode, type ProjectorPanelProps } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { revealArea } from "./stageReveal"
import { NO_VALUE } from "./summaryFormat"
import { PAI_STAGE, PAI_STRUCTURE, PAI_TIMING, PAIRED_ASSOCIATE_INTERFERENCE_TASK_VERSION, type PairedAssociateInterferenceSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useStageFit } from "./useStageFit"
import { numberTag, percentSuffix } from "../locale"

// one font, weight and colour for every cue and second word, in fixed CSS pixels
const WORD_CLASS = "whitespace-nowrap font-sans font-semibold leading-none text-[#1a1a1a]"
const WORD_STYLE: React.CSSProperties = { fontSize: `${PAI_STAGE.WORD_PX}px` }
// the light stage: the same place for the pairs and the questions
const STAGE_WIDTH = "w-full max-w-[420px]"
const STAGE_CLASS = `${STAGE_WIDTH} flex flex-col items-center rounded-3xl border border-slate-300 bg-white px-4 pb-4 pt-5 text-[#1a1a1a] [forced-color-adjust:none]`
const STAGE_STYLE: React.CSSProperties = { minHeight: `${PAI_STAGE.MIN_HEIGHT_PX}px` }
// the room the stage loses on each side against the probe: its px-4 and its 1-px border
const STAGE_INSET_PX = 17
const MIN_STAGE = { width: PAI_STAGE.MIN_WIDTH_PX, height: PAI_STAGE.MIN_HEIGHT_PX }
const FIT_SIZES = [PAI_STAGE.WORD_PX]
// keys that would scroll the page: never while the pairs are on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// the progress units: 30 pairs, 20 questions, the final question
const PROGRESS_TOTAL = 2 * PAI_STRUCTURE.LIST_PAIRS + 2 * PAI_STRUCTURE.BLOCK_QUESTIONS + 1
const LIST_SLOTS = 2 * PAI_STRUCTURE.LIST_PAIRS

// --- the landscape line ("hold the phone upright") -------------------------------------------------

// a touch device in landscape whose window is lower than 500 CSS px: the
// open on-screen keyboard would cover the words (checked while the screen
// is shown; the run still starts)
function landscapeHintNow(): boolean {
    if (typeof window === "undefined") return false
    const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches
    return coarse && window.innerWidth > window.innerHeight && window.innerHeight < PAI_STAGE.LANDSCAPE_HINT_MAX_HEIGHT_PX
}

function subscribeWindowShape(callback: () => void): () => void {
    window.addEventListener("resize", callback)
    window.addEventListener("orientationchange", callback)
    return () => {
        window.removeEventListener("resize", callback)
        window.removeEventListener("orientationchange", callback)
    }
}

function useLandscapeHint(): boolean {
    return useSyncExternalStore(subscribeWindowShape, landscapeHintNow, () => false)
}

// a screen's button: Enter and Space count only as a fresh press (a key held
// from the last question never presses the next screen's button); a click
// or a tap presses it as usual
function ScreenButton({ ref, keyGuard, onActivate, children, ...props }: Omit<React.ComponentProps<typeof Button>, "onClick" | "onKeyDown" | "onKeyUp"> & { keyGuard: KeyPressTracker; onActivate: () => void }) {
    const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return
        event.preventDefault()
        if (event.ctrlKey || event.metaKey || event.altKey) return
        if (keyGuard.keyDown(event.nativeEvent)) onActivate()
    }
    const onKeyUp = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === " " || event.key === "Spacebar") event.preventDefault()
    }
    return <Button ref={ref} {...props} onKeyDown={onKeyDown} onKeyUp={onKeyUp} onClick={onActivate}>{children}</Button>
}

const LandscapeLine = () => (
    <p className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm font-semibold" data-pai-landscape-hint="">Please hold the phone upright: in landscape the on-screen keyboard covers the words.</p>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Remembering word pairs</h3>
        {/* the specification's intro (German verbatim, lower-case du) */}
        <p>In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.</p>
        <p>
            <span>First you practise with two word pairs.</span>{" "}
            <span>Keep this page in front while the word pairs are shown.</span>
        </p>
        <p>In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">2 practice pairs, then two lists of 15 word pairs and 20 questions</p>
    </div>
)

// the first practice pair and the answer field in miniature
const PreviewComp = () => {
    const material = PAI_MATERIALS[paiLanguageOf(useMaterialLocale("paired_associate_interference"))]
    const pair = material.practice[0]
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3" aria-hidden="true">
            <div className="flex w-full flex-col items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-4 text-[#1a1a1a] [forced-color-adjust:none]">
                <span lang={material.language} className="text-2xl font-semibold">{pair.cue}</span>
                <span className="h-[2px] w-10 bg-[#404040]" />
                <span lang={material.language} className="text-2xl font-semibold">{pair.response}</span>
            </div>
            <div className="flex w-full gap-2">
                <span className="flex h-9 flex-1 items-center rounded-md border border-input bg-background px-3 text-sm text-muted-foreground">Second word</span>
                <span className="flex h-9 items-center rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground">Next</span>
            </div>
        </div>
    )
}

// --- runner -------------------------------------------------------------------------------------------

type Phase =
    | "START"
    | "PRACTICE_STUDY"
    | "PRACTICE_PAUSED"
    | "PRACTICE_TEST_INTRO"
    | "PRACTICE_TEST"
    | "PRACTICE_DONE"
    | "LIST1"
    | "LIST2"
    | "LIST_INTERRUPTED"
    | "BREAK"
    | "TEST_INTRO_1"
    | "TEST1"
    | "TEST_INTRO_2"
    | "TEST2"
    | "FINAL_QUESTION"
    | "DONE"
    | "COMPLETE"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_PAUSED", "PRACTICE_TEST_INTRO", "PRACTICE_DONE", "LIST_INTERRUPTED", "BREAK", "TEST_INTRO_1", "TEST_INTRO_2", "FINAL_QUESTION"])
const STUDY_PHASES: ReadonlySet<Phase> = new Set<Phase>(["PRACTICE_STUDY", "LIST1", "LIST2"])
const QUESTION_PHASES: ReadonlySet<Phase> = new Set<Phase>(["PRACTICE_TEST", "TEST1", "TEST2"])
// the screens "End task" stands on, and the abort phase it names
const END_PHASES: Partial<Record<Phase, PaiAbortPhase>> = {
    PRACTICE_STUDY: "practice",
    PRACTICE_PAUSED: "practice",
    PRACTICE_TEST_INTRO: "practice",
    PRACTICE_TEST: "practice",
    PRACTICE_DONE: "practice",
    LIST1: "list1",
    LIST2: "list2",
    BREAK: "break",
    TEST_INTRO_1: "test1",
    TEST1: "test1",
    TEST_INTRO_2: "test2",
    TEST2: "test2"
}

type StudyKind = "practice" | "list1" | "list2"
type StudyStep = "lead" | "pair" | "blank"

interface StudyItem {
    cue: string
    word: string
}

interface StudyRun {
    kind: StudyKind
    // the pairs of the list
    total: number
    // the current pair (-1 during the lead before the first)
    index: number
    step: StudyStep
    // the due time of the next pair (performance.now() base)
    nextDueAt: number
    timer: number
    timings: PaiPairTiming[]
    // a pair of this list has been on screen
    started: boolean
}

interface StudyView {
    kind: StudyKind
    step: StudyStep
    index: number
}

// gap: the stage without a cue before a question; open: the question runs;
// timeUp: "Time is up"; feedback: the practice feedback; held: the end
// dialog holds the block; paused: the page was hidden during a question;
// waiting: the page was hidden between two questions
type QuestionStep = "gap" | "open" | "timeUp" | "feedback" | "held" | "paused" | "waiting"

interface QuestionRun {
    block: 0 | 1 | 2
    questions: PaiQuestion[]
    shown: string[]
    index: number
    step: QuestionStep
    timer: number
    // a practice question interrupted by a hidden page is asked again
    askAgain: boolean
}

interface QuestionView {
    block: 0 | 1 | 2
    index: number
    step: QuestionStep
    correct: boolean | null
    // the run asks the same question again next (an interrupted practice
    // question): the progress line keeps its number until then
    again: boolean
}

interface EndState {
    marks: PaiPairMark[]
    pairMs: Array<number | null>
    drift: number | null
    listsComplete: boolean
    testComplete: boolean
    studyInterrupted: boolean
    interruptPhase: PaiInterruptPhase | null
    noticedRepeat: PaiNoticed | null
    blurCount: number
    endPauses: number
    breakMs: number | null
}

const slotOf = (kind: StudyKind, index: number) => (kind === "list2" ? PAI_STRUCTURE.LIST_PAIRS + index : index)

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: PairedAssociateInterferenceSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: PaiRecord[]) => void
}) => {
    const locale = useMaterialLocale("paired_associate_interference")
    // the session's material language, else the device's language, at the
    // start decides the pool, frozen for the run (v0.25)
    const [language] = useState<PaiLanguage>(() => paiLanguageOf(locale))
    const material = PAI_MATERIALS[language]
    // the rotation the server assigned (a draw on /try) and the plan's seed
    const [rotation] = useState(() => paiRotationFrom(assignment))
    const [seed] = useState(() => drawSeed())
    const plan = useMemo(() => buildPaiPlan(rotation, seed), [rotation, seed])
    const studyItems = useMemo<Record<StudyKind, StudyItem[]>>(() => ({
        practice: material.practice.map((pair) => ({ cue: pair.cue, word: pair.response })),
        list1: paiStudyList(plan, material, 1).map((item) => ({ cue: item.cue, word: item.word })),
        list2: paiStudyList(plan, material, 2).map((item) => ({ cue: item.cue, word: item.word }))
    }), [material, plan])
    const blocks = useMemo(() => [paiPracticeQuestions(material), paiTestBlock(plan, material, 1), paiTestBlock(plan, material, 2)] as const, [material, plan])
    const shownWords = useMemo(() => ({ practice: paiPracticeShownWords(material), main: paiShownWords(plan, material) }), [material, plan])
    // every word of the pool must fit on one line on the stage (one array for the run)
    const fitTexts = useMemo(() => paiAllWords(material), [material])
    const markerKey = repeatMarkerKey("paired_associate_interference", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))
    const keyGuard = useKeyPressGuard()
    const endTask = useEndTask()
    const { request: requestEnd, trialEnded, cancel: cancelEnd, confirm: confirmEnd, stateRef: endStateRef } = endTask
    const landscapeHint = useLandscapeHint()
    const idPrefix = useId()
    const cueId = `${idPrefix}-cue`
    const labelId = `${idPrefix}-label`
    const finalQuestionId = `${idPrefix}-final`

    const [phase, setPhase] = useState<Phase>("START")
    const [studyView, setStudyView] = useState<StudyView | null>(null)
    const [listHeld, setListHeld] = useState(false)
    const [questionView, setQuestionView] = useState<QuestionView | null>(null)
    const [finalChoice, setFinalChoice] = useState<PaiNoticed | null>(null)
    const [interruptedList, setInterruptedList] = useState<StudyKind | null>(null)

    const phaseRef = useRef<Phase>("START")
    const armedAtRef = useRef(0)
    const mountedAtRef = useRef(0)
    const recordsRef = useRef<PaiQuestionRecord[]>([])
    const studyRef = useRef<StudyRun | null>(null)
    const heldRef = useRef(false)
    const leadHiddenRef = useRef(false)
    const resumeRef = useRef<{ kind: StudyKind; from: number } | null>(null)
    const questionRef = useRef<QuestionRun | null>(null)
    const breakStartRef = useRef<number | null>(null)
    // "End task" requested during the last pair of list 1 or 2: its dialog
    // opened on the next screen, and "Keep going" there is a pause after a
    // pair like any other (endPauses)
    const endAfterListRef = useRef(false)
    const doneTimerRef = useRef(0)
    const endRef = useRef<EndState>({
        marks: Array.from({ length: LIST_SLOTS }, (): PaiPairMark => ""),
        pairMs: Array.from({ length: LIST_SLOTS }, () => null),
        drift: null,
        listsComplete: false,
        testComplete: false,
        studyInterrupted: false,
        interruptPhase: null,
        noticedRepeat: null,
        blurCount: 0,
        endPauses: 0,
        breakMs: null
    })
    const probeRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const pausedButtonRef = useRef<HTMLButtonElement>(null)
    const pairRef = useRef<HTMLDivElement>(null)
    const questionAreaRef = useRef<HTMLDivElement>(null)
    const finalQuestionRef = useRef<HTMLParagraphElement>(null)
    // the latest drivers, for the timers
    const advanceStudyRef = useRef<() => void>(() => undefined)
    const showBlankRef = useRef<() => void>(() => undefined)
    const nextQuestionRef = useRef<() => void>(() => undefined)
    const startStudyRef = useRef<(kind: StudyKind, from: number) => void>(() => undefined)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    useEffect(() => {
        mountedAtRef.current = performance.now()
        armedAtRef.current = performance.now() + PAI_TIMING.ARM_MS
    }, [])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + PAI_TIMING.ARM_MS
        setPhase(next)
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const fit = useStageFit(probeRef, {
        enabled: phase === "START",
        texts: fitTexts,
        sizesPx: FIT_SIZES,
        minStage: MIN_STAGE,
        paddingPx: STAGE_INSET_PX,
        textClassName: WORD_CLASS
    })

    // --- the end of the run ---------------------------------------------------------------------------

    const stopStudy = useCallback(() => {
        const run = studyRef.current
        if (run) window.clearTimeout(run.timer)
    }, [])
    const stopQuestions = useCallback(() => {
        const run = questionRef.current
        if (run) window.clearTimeout(run.timer)
    }, [])

    // The shared cued-recall field (Lane C5): one input for a whole block.
    // A question ends once: one word with Enter (a fresh press) or "Next",
    // "Don't know", or the 12-s limit (a single word in the field is taken,
    // anything else there is a remainder); an empty "Next" asks for a word
    // and the question goes on. Enter, "Next" and "Don't know" count from
    // ARM_MS (400 ms) after the cue, the specification's arm time (the
    // field's default of 250 ms is entry 44's). Its record goes to onAnswer
    // below (through a ref: the hook comes first).
    const onAnswerRef = useRef<(record: CuedRecallRecord) => void>(() => undefined)
    const recall = useCuedRecallField({
        limitMs: PAI_TIMING.ANSWER_LIMIT_MS,
        armMs: PAI_TIMING.ARM_MS,
        emptySubmit: "prompt",
        maxChars: PAI_STRUCTURE.MAX_ENTRY_CHARS,
        keyGuard,
        onAnswer: (record) => onAnswerRef.current(record)
    })
    const { open: openField, close: closeField, focus: focusField } = recall

    const finish = useCallback((outcome: { skipped?: boolean; aborted?: boolean; abortPhase?: PaiAbortPhase | null }) => {
        stopStudy()
        stopQuestions()
        closeField()
        window.clearTimeout(doneTimerRef.current)
        wakeLock.release()
        const state = endRef.current
        const end: PaiRecord = {
            kind: "end",
            language,
            materialVersion: material.materialVersion,
            rotation,
            seed,
            list1: [...plan.list1],
            list2: [...plan.list2],
            marks: [...state.marks],
            pairMs: [...state.pairMs],
            onsetDriftMs: state.drift === null ? null : Number(state.drift.toFixed(1)),
            listsComplete: state.listsComplete,
            testComplete: state.testComplete,
            studyInterrupted: state.studyInterrupted,
            interruptPhase: state.interruptPhase,
            noticedRepeat: state.noticedRepeat,
            blurCount: state.blurCount,
            endPauses: state.endPauses,
            breakMs: state.breakMs,
            durationMs: Math.max(0, performance.now() - mountedAtRef.current),
            skipped: outcome.skipped === true,
            aborted: outcome.aborted === true,
            abortPhase: outcome.aborted === true ? outcome.abortPhase ?? null : null,
            repeat
        }
        go("COMPLETE")
        onCompleteRef.current([...recordsRef.current, end])
    }, [closeField, go, language, material.materialVersion, plan, repeat, rotation, seed, stopQuestions, stopStudy, wakeLock])

    // --- the study lists (practice, list 1, list 2) ----------------------------------------------------

    // a list starts (from 0) or goes on after a pause (from the next pair):
    // the empty lead, then the pair; the timings of a list are kept across pauses
    const startStudy = useCallback((kind: StudyKind, from: number) => {
        stopStudy()
        const previous = studyRef.current && studyRef.current.kind === kind ? studyRef.current : null
        studyRef.current = {
            kind,
            total: kind === "practice" ? PAI_STRUCTURE.PRACTICE_PAIRS : PAI_STRUCTURE.LIST_PAIRS,
            index: from - 1,
            step: "lead",
            nextDueAt: paiFirstPairDue(performance.now()),
            timer: window.setTimeout(() => advanceStudyRef.current(), PAI_TIMING.LIST_LEAD_MS),
            timings: previous ? previous.timings : [],
            started: previous ? previous.started : false
        }
        heldRef.current = false
        leadHiddenRef.current = false
        setListHeld(false)
        setStudyView({ kind, step: "lead", index: from - 1 })
        go(kind === "practice" ? "PRACTICE_STUDY" : kind === "list1" ? "LIST1" : "LIST2")
    }, [go, stopStudy])

    // a list ran to its last blank: the next screen (an "End task" requested
    // during the last pair opens its dialog there; "Keep going" counts as a
    // pause in list 1 and 2)
    const studyEnded = useCallback((run: StudyRun) => {
        stopStudy()
        setStudyView(null)
        if (run.kind === "practice") {
            go("PRACTICE_TEST_INTRO")
        } else if (run.kind === "list1") {
            breakStartRef.current = performance.now()
            go("BREAK")
        } else {
            endRef.current.listsComplete = true
            go("TEST_INTRO_1")
        }
        if (trialEnded() && run.kind !== "practice") endAfterListRef.current = true
    }, [go, stopStudy, trialEnded])

    // the next pair is due (after the lead or a blank)
    const advanceStudy = useCallback(() => {
        const run = studyRef.current
        if (!run || run.step === "pair" || studyRef.current !== run) return
        const next = run.index + 1
        if (next >= run.total) {
            studyEnded(run)
            return
        }
        // "End task" requested during the last pair or the lead: its dialog
        // opens here and holds the list (the stage stays empty)
        if (trialEnded()) {
            heldRef.current = true
            setListHeld(true)
            return
        }
        run.index = next
        run.step = "pair"
        run.timings[next] = { dueAt: run.nextDueAt, onsetAt: null, blankAt: null }
        setStudyView({ kind: run.kind, step: "pair", index: next })
    }, [studyEnded, trialEnded])

    const showBlank = useCallback(() => {
        const run = studyRef.current
        if (!run || run.step !== "pair") return
        run.step = "blank"
        setStudyView({ kind: run.kind, step: "blank", index: run.index })
    }, [])

    useEffect(() => {
        advanceStudyRef.current = advanceStudy
        showBlankRef.current = showBlank
        startStudyRef.current = startStudy
    }, [advanceStudy, showBlank, startStudy])

    // the first frame of every pair and of its blank: the measured onsets,
    // the blank 4,000 ms after the pair's onset, the next pair on the
    // (re-based) schedule
    useLayoutEffect(() => {
        if (!studyView || studyView.step === "lead") return
        const run = studyRef.current
        if (!run || run.kind !== studyView.kind || run.index !== studyView.index || run.step !== studyView.step) return
        const index = studyView.index
        const step = studyView.step
        const frame = requestAnimationFrame((timestamp) => {
            const timing = run.timings[index]
            if (!timing || studyRef.current !== run || run.index !== index) return
            if (step === "pair") {
                if (timing.onsetAt !== null) return
                timing.onsetAt = timestamp
                run.started = true
                pairRef.current?.setAttribute("data-pai-onset", timestamp.toFixed(1))
                if (run.kind !== "practice") {
                    const state = endRef.current
                    state.drift = Math.max(state.drift ?? 0, Math.abs(timestamp - timing.dueAt))
                    // from the first pair of list 1 the run counts as started on this device
                    if (run.kind === "list1" && index === 0) setRepeatMarker(markerKey)
                    reportTaskProgress(slotOf(run.kind, index) + 1, PROGRESS_TOTAL)
                }
                run.nextDueAt = paiNextPairDue({ dueAt: timing.dueAt, onsetAt: timestamp })
                run.timer = window.setTimeout(() => showBlankRef.current(), Math.max(0, paiBlankDue(timestamp) - performance.now()))
                return
            }
            if (timing.blankAt !== null) return
            timing.blankAt = timestamp
            if (run.kind !== "practice" && timing.onsetAt !== null) {
                const state = endRef.current
                const slot = slotOf(run.kind, index)
                state.pairMs[slot] = Number((timestamp - timing.onsetAt).toFixed(1))
                if (state.marks[slot] === "" && paiTimingMarked(timing)) state.marks[slot] = "~"
            }
            run.timer = window.setTimeout(() => advanceStudyRef.current(), Math.max(0, run.nextDueAt - performance.now()))
        })
        return () => cancelAnimationFrame(frame)
    }, [markerKey, studyView])

    useEffect(() => () => {
        stopStudy()
        stopQuestions()
        window.clearTimeout(doneTimerRef.current)
    }, [stopQuestions, stopStudy])

    // --- the questions (practice and both test blocks) ---------------------------------------------------

    const setQuestionStep = useCallback((run: QuestionRun, step: QuestionStep, correct: boolean | null = null) => {
        run.step = step
        setQuestionView({ block: run.block, index: run.index, step, correct, again: run.askAgain })
    }, [])

    const blockEnded = useCallback((run: QuestionRun) => {
        window.clearTimeout(run.timer)
        closeField()
        questionRef.current = null
        setQuestionView(null)
        if (run.block === 0) {
            // the frame's practice label goes off now
            reportPracticeEnded()
            go("PRACTICE_DONE")
            trialEnded()
            return
        }
        if (run.block === 1) {
            go("TEST_INTRO_2")
            trialEnded()
            return
        }
        // nothing waits here: a request made during the last question opened
        // its dialog in nextQuestion and held the block (still test2; "End"
        // ends the run there, "Keep going" leads here); the final question has
        // no "End task"
        endRef.current.testComplete = true
        wakeLock.release()
        reportTaskProgress(PROGRESS_TOTAL - 1, PROGRESS_TOTAL)
        go("FINAL_QUESTION")
    }, [closeField, go, trialEnded, wakeLock])

    const nextQuestion = useCallback(() => {
        const run = questionRef.current
        if (!run) return
        // "End task" requested during the last question: its dialog opens here
        if (trialEnded()) {
            setQuestionStep(run, "held")
            return
        }
        if (document.hidden) {
            setQuestionStep(run, "waiting")
            return
        }
        const next = run.askAgain ? Math.max(0, run.index) : run.index + 1
        run.askAgain = false
        if (next >= run.questions.length) {
            blockEnded(run)
            return
        }
        run.index = next
        setQuestionStep(run, "open")
    }, [blockEnded, setQuestionStep, trialEnded])

    useEffect(() => {
        nextQuestionRef.current = nextQuestion
    }, [nextQuestion])

    const toGap = useCallback((run: QuestionRun) => {
        setQuestionStep(run, "gap")
        run.timer = window.setTimeout(() => nextQuestionRef.current(), PAI_TIMING.QUESTION_GAP_MS)
    }, [setQuestionStep])

    // the cue's first frame opens the field (its clock and the cleared input)
    useLayoutEffect(() => {
        if (!questionView || questionView.step !== "open") return
        const run = questionRef.current
        if (!run || run.block !== questionView.block || run.index !== questionView.index) return
        const frame = requestAnimationFrame((timestamp) => {
            if (questionRef.current !== run || run.step !== "open" || run.index !== questionView.index) return
            openField(timestamp, { refocus: true })
        })
        return () => cancelAnimationFrame(frame)
    }, [openField, questionView])

    // a hidden page during a question: the question becomes technical (h,
    // in no denominator; a practice question is asked again), the field
    // closes without an answer and stays mounted under the pause page (in
    // the inert stage)
    const interruptQuestion = useCallback((run: QuestionRun) => {
        closeField()
        if (run.block === 0) {
            run.askAgain = true
        } else {
            const question = run.questions[run.index]
            recordsRef.current = [...recordsRef.current, {
                kind: "question",
                isPractice: false,
                block: run.block,
                position: question.position,
                unit: question.unit,
                cell: question.cell,
                code: "h",
                rtMs: null,
                how: "hidden",
                timedOut: false,
                remainder: false
            }]
            reportTaskProgress(LIST_SLOTS + (run.block - 1) * PAI_STRUCTURE.BLOCK_QUESTIONS + run.index + 1, PROGRESS_TOTAL)
        }
        setQuestionStep(run, "paused")
        armedAtRef.current = performance.now() + PAI_TIMING.ARM_MS
    }, [closeField, setQuestionStep])

    const onAnswer = useCallback((record: CuedRecallRecord) => {
        const run = questionRef.current
        if (!run || run.step !== "open") return
        // a record that arrives while the page is hidden (the limit's timer
        // ran before the visibility handler) is no answer: the question is
        // technical (h), as with the handler
        if (typeof document !== "undefined" && document.hidden) {
            interruptQuestion(run)
            return
        }
        const question = run.questions[run.index]
        // the shared scorer's code (c f o w u n t) with the task's options;
        // the typed text stays here and is dropped with the record
        const code = paiCodeFromScorer(scoreCuedAnswer(record, paiScorerOptions(question, run.shown)))
        const timedOut = record.how === "limit"
        recordsRef.current = [...recordsRef.current, {
            kind: "question",
            isPractice: run.block === 0,
            block: run.block,
            position: question.position,
            unit: question.unit,
            cell: question.cell,
            code,
            // unrounded; testCodes keeps whole tenths of a second (at most 120)
            rtMs: record.rtMs,
            how: record.how,
            timedOut,
            remainder: record.remainder
        }]
        if (run.block !== 0) reportTaskProgress(LIST_SLOTS + (run.block - 1) * PAI_STRUCTURE.BLOCK_QUESTIONS + run.index + 1, PROGRESS_TOTAL)
        // the field is closed now: it drops (and counts) every input until the next onset
        const afterNote = () => {
            if (run.block === 0) {
                setQuestionStep(run, "feedback", paiIsCorrect(code))
                run.timer = window.setTimeout(() => toGap(run), PAI_TIMING.PRACTICE_FEEDBACK_MS)
                return
            }
            toGap(run)
        }
        if (timedOut) {
            setQuestionStep(run, "timeUp")
            run.timer = window.setTimeout(afterNote, PAI_TIMING.TIMEOUT_NOTE_MS)
            return
        }
        afterNote()
    }, [interruptQuestion, setQuestionStep, toGap])

    useEffect(() => {
        onAnswerRef.current = onAnswer
    }, [onAnswer])

    // a question block begins: the field mounts and takes the focus inside
    // the user gesture of the screen's button (iOS opens its keyboard only so)
    const startBlock = useCallback((block: 0 | 1 | 2) => {
        const run: QuestionRun = { block, questions: [...blocks[block]], shown: block === 0 ? shownWords.practice : shownWords.main, index: -1, step: "gap", timer: 0, askAgain: false }
        questionRef.current = run
        flushSync(() => {
            go(block === 0 ? "PRACTICE_TEST" : block === 1 ? "TEST1" : "TEST2")
            setQuestionView({ block, index: -1, step: "gap", correct: null, again: false })
        })
        if (questionAreaRef.current) revealArea(questionAreaRef.current)
        focusField()
        run.timer = window.setTimeout(() => nextQuestionRef.current(), PAI_TIMING.QUESTION_GAP_MS)
    }, [blocks, focusField, go, shownWords])

    // --- hidden page and window blur ---------------------------------------------------------------------

    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) {
                // back in front: the browser dropped the lock of the hidden page
                wakeLock.renew()
                // a lead hidden before the first pair of a list starts again
                const run = studyRef.current
                if (leadHiddenRef.current && run && STUDY_PHASES.has(phaseRef.current)) {
                    leadHiddenRef.current = false
                    startStudyRef.current(run.kind, run.index + 1)
                }
                // a block that waited for the page goes on after the gap
                const questions = questionRef.current
                if (questions && questions.step === "waiting") {
                    setQuestionView({ block: questions.block, index: questions.index, step: "gap", correct: null, again: questions.askAgain })
                    questions.step = "gap"
                    questions.timer = window.setTimeout(() => nextQuestionRef.current(), PAI_TIMING.QUESTION_GAP_MS)
                }
                return
            }
            const now = phaseRef.current
            if (STUDY_PHASES.has(now)) {
                const run = studyRef.current
                // the dialog holds the list: nothing is on screen
                if (!run || heldRef.current) return
                stopStudy()
                if (run.kind === "practice") {
                    // the practice pair is shown again after Continue
                    resumeRef.current = { kind: "practice", from: run.step === "lead" ? run.index + 1 : Math.max(0, run.index) }
                    setStudyView(null)
                    go("PRACTICE_PAUSED")
                    trialEnded()
                    return
                }
                if (run.step === "lead" && !run.started) {
                    // nothing of this list was shown yet: its lead starts again on return
                    leadHiddenRef.current = true
                    return
                }
                const state = endRef.current
                if (run.step !== "lead" && run.index >= 0) state.marks[slotOf(run.kind, run.index)] = "!"
                if (!state.studyInterrupted) {
                    state.studyInterrupted = true
                    state.interruptPhase = run.kind === "list1" ? "list1" : "list2"
                }
                resumeRef.current = { kind: run.kind, from: run.index + 1 }
                setStudyView(null)
                setInterruptedList(run.kind)
                go("LIST_INTERRUPTED")
                trialEnded()
                return
            }
            if (QUESTION_PHASES.has(now)) {
                const run = questionRef.current
                if (!run) return
                if (run.step === "open") {
                    interruptQuestion(run)
                    return
                }
                if (run.step === "gap" || run.step === "timeUp" || run.step === "feedback") {
                    window.clearTimeout(run.timer)
                    setQuestionStep(run, "waiting")
                }
            }
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target !== window) return
            const now = phaseRef.current
            if (now === "LIST1" || now === "LIST2" || now === "TEST1" || now === "TEST2") endRef.current.blurCount += 1
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
        }
    }, [go, interruptQuestion, setQuestionStep, stopStudy, trialEnded, wakeLock])
    // a runner that goes (the student leaves the page) lets the screen sleep
    useEffect(() => () => wakeLock.release(), [wakeLock])

    // --- keys: every keydown reaches the guard; no scrolling while the pairs run ----------------------------

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            // the answer field's input and buttons hand their own keys to the guard
            if (isCuedRecallTarget(event.target)) return
            if (event.ctrlKey || event.metaKey || event.altKey) return
            keyGuard.keyDown(event)
            if (STUDY_PHASES.has(phaseRef.current) && SCROLL_KEYS.has(event.key) && !(event.target instanceof HTMLButtonElement)) event.preventDefault()
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [keyGuard])

    // the screen's button takes the focus once it can be used, so keyboard users press Enter
    const screenButtonReady = ARMED_PHASES.has(phase) && phase !== "FINAL_QUESTION" && !endTask.state.open && (phase !== "START" || fit.status === "fits")
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, screenButtonReady])

    // After "Keep going" the end dialog gives the focus back to the answer
    // field while it is on the page (returnFocusRef below; onCancelEnd
    // focuses it inside the click as well, which iOS needs for its keyboard),
    // else to its own button
    const dialogOpen = endTask.state.open

    // the pause page of a question: its "Continue" takes the focus, so a
    // keyboard user goes on with Enter (the field under the page stays
    // mounted in the inert stage; the button's handler gives the focus back
    // to it). "Keep going" in an end dialog opened on this page cannot give
    // the focus to the inert field: it comes back to "Continue" here
    const questionPaused = questionView?.step === "paused"
    useEffect(() => {
        if (questionPaused && !dialogOpen) pausedButtonRef.current?.focus({ preventScroll: true })
    }, [dialogOpen, questionPaused])

    // the final question takes the focus when it appears (the answer field
    // that held it is gone), so a screen reader reads it and Tab goes on to
    // its cards; not a card, which would take the key repeat of the last
    // answer's Enter as a choice (nothing is preselected)
    useEffect(() => {
        if (phase === "FINAL_QUESTION") finalQuestionRef.current?.focus({ preventScroll: true })
    }, [phase])

    // "Done. Thank you!", then the result page
    useEffect(() => {
        if (phase !== "DONE") return
        doneTimerRef.current = window.setTimeout(() => {
            if (phaseRef.current === "DONE") finish({})
        }, PAI_TIMING.END_MS)
        return () => window.clearTimeout(doneTimerRef.current)
    }, [finish, phase])

    // --- the buttons of the screens --------------------------------------------------------------------------

    const onStartPractice = () => {
        if (!isArmed() || document.hidden || fit.status !== "fits") return
        startStudy("practice", 0)
    }
    const onSkip = () => {
        if (!isArmed()) return
        finish({ skipped: true })
    }
    const onContinuePractice = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        startStudy("practice", resumeRef.current?.from ?? 0)
    }
    const onStartPracticeQuestions = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        startBlock(0)
    }
    const onStartList1 = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        wakeLock.request()
        reportTaskProgress(0, PROGRESS_TOTAL)
        startStudy("list1", 0)
    }
    const onContinueList = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        const resume = resumeRef.current
        const run = studyRef.current
        if (!resume || !run) return
        if (resume.from >= run.total) {
            studyEnded(run)
            return
        }
        startStudy(resume.kind, resume.from)
    }
    const onStartList2 = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        if (breakStartRef.current !== null) endRef.current.breakMs = Math.round(performance.now() - breakStartRef.current)
        startStudy("list2", 0)
    }
    const onStartTest1 = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        startBlock(1)
    }
    const onStartTest2 = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        startBlock(2)
    }
    // the page of an interrupted question (or a paused practice question):
    // the page goes and the stage is no longer inert at once (flushSync),
    // then the field takes the focus inside this gesture (iOS opens its
    // keyboard only so); the next question follows the gap
    const onContinueQuestion = () => {
        const run = questionRef.current
        if (!run || run.step !== "paused" || !isArmed() || document.hidden || endStateRef.current.open) return
        flushSync(() => toGap(run))
        focusField()
    }
    const onSaveFinal = () => {
        if (!isArmed() || finalChoice === null) return
        endRef.current.noticedRepeat = finalChoice
        reportTaskProgress(PROGRESS_TOTAL, PROGRESS_TOTAL)
        go("DONE")
    }
    const onSkipFinal = () => {
        if (!isArmed()) return
        endRef.current.noticedRepeat = null
        reportTaskProgress(PROGRESS_TOTAL, PROGRESS_TOTAL)
        go("DONE")
    }

    // "End task": during a pair it waits for the end of its blank, during a question for its end
    const inTrial = () => {
        const now = phaseRef.current
        if (STUDY_PHASES.has(now)) return !heldRef.current
        if (QUESTION_PHASES.has(now)) {
            const step = questionRef.current?.step
            return step === "open" || step === "timeUp" || step === "feedback" || step === "gap"
        }
        return false
    }
    const abortPhaseNow = (): PaiAbortPhase | null => {
        const now = phaseRef.current
        if (now === "LIST_INTERRUPTED") return studyRef.current?.kind === "list2" ? "list2" : "list1"
        return END_PHASES[now] ?? null
    }
    const onRequestEnd = () => {
        const named = abortPhaseNow()
        if (!named) return
        requestEnd(inTrial(), named)
    }
    const onCancelEnd = () => {
        cancelEnd()
        const now = phaseRef.current
        // the dialog waited for the last pair of a list and opened on the next
        // screen: a pause after a pair; that screen stays
        if (endAfterListRef.current) {
            endAfterListRef.current = false
            endRef.current.endPauses += 1
            return
        }
        // a held list goes on with the next pair after the empty lead
        if (STUDY_PHASES.has(now) && heldRef.current) {
            const run = studyRef.current
            if (!run) return
            if (run.kind !== "practice") endRef.current.endPauses += 1
            startStudy(run.kind, run.index + 1)
            return
        }
        // a held block goes on with the next question (the field takes the focus inside this gesture)
        const questions = questionRef.current
        if (QUESTION_PHASES.has(now) && questions && questions.step === "held") {
            focusField()
            if (questions.block !== 0) endRef.current.endPauses += 1
            toGap(questions)
        }
    }
    const onConfirmEnd = () => {
        const current = endStateRef.current
        if (!current.open || current.confirmed) return
        confirmEnd()
        finish({ aborted: true, abortPhase: (current.phase as PaiAbortPhase | null) ?? abortPhaseNow() })
    }

    if (phase === "COMPLETE") return null

    const practice = phase === "PRACTICE_STUDY" || phase === "PRACTICE_PAUSED" || phase === "PRACTICE_TEST_INTRO" || phase === "PRACTICE_TEST"
    const onStudy = STUDY_PHASES.has(phase) && studyView !== null
    const studyItem = onStudy && studyView && studyView.step === "pair" ? studyItems[studyView.kind][studyView.index] ?? null : null
    const studyNumber = studyView ? (studyView.step === "lead" ? studyView.index + 2 : studyView.index + 1) : 1
    const onQuestions = QUESTION_PHASES.has(phase) && questionView !== null
    const question = onQuestions && questionView && questionView.index >= 0 ? blocks[questionView.block][questionView.index] ?? null : null
    const questionStep = questionView?.step ?? null
    // between two questions the line names the next one (the same one when it is asked again)
    const questionNumber = questionView ? Math.max(1, questionView.index + ((questionStep === "gap" || questionStep === "waiting" || questionStep === "held") && !questionView.again ? 2 : 1)) : 1
    const questionCount = questionView?.block === 0 ? PAI_STRUCTURE.PRACTICE_PAIRS : PAI_STRUCTURE.BLOCK_QUESTIONS
    const showCue = question !== null && (questionStep === "open" || questionStep === "paused")
    const endPhase = END_PHASES[phase] ?? (phase === "LIST_INTERRUPTED" ? "list1" : null)
    const pendingNote = QUESTION_PHASES.has(phase) ? <span>The task will pause after this question.</span> : <span>The task will pause after this word pair.</span>

    const progressLine = (
        <div className="h-7 text-center text-base font-semibold tabular-nums text-foreground" data-pai-progress="">
            {onStudy && studyView?.kind === "practice" && <><span>Practice · Pair </span>{Math.min(studyNumber, PAI_STRUCTURE.PRACTICE_PAIRS)}<span> of 2</span></>}
            {onStudy && studyView?.kind === "list1" && <><span>List 1 · Pair </span>{Math.min(studyNumber, PAI_STRUCTURE.LIST_PAIRS)}<span> of 15</span></>}
            {onStudy && studyView?.kind === "list2" && <><span>List 2 · Pair </span>{Math.min(studyNumber, PAI_STRUCTURE.LIST_PAIRS)}<span> of 15</span></>}
            {onQuestions && questionView?.block === 0 && <><span>Practice · Question </span>{Math.min(questionNumber, questionCount)}<span> of 2</span></>}
            {onQuestions && questionView?.block === 1 && <><span>First list · Question </span>{Math.min(questionNumber, questionCount)}<span> of 10</span></>}
            {onQuestions && questionView?.block === 2 && <><span>Second list · Question </span>{Math.min(questionNumber, questionCount)}<span> of 10</span></>}
        </div>
    )

    return (
        // below 640 px the runner takes the padding of the stage and of the
        // task page back (28 px each side), so a 320 px phone still offers a
        // stage of 288 px
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-2xl flex-col items-center gap-4 pb-16 sm:mx-0 sm:w-full sm:pb-6"
            data-pai-phase={phase}
            data-pai-language={language}
            data-pai-rotation={rotation}
            data-pai-seed={seed}
            data-pai-fit={fit.status}
            data-pai-repeat={repeat ? "true" : undefined}
        >
            {practice && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-pai-start-screen="">
                    {/* the specification's intro (German verbatim, lower-case du) */}
                    <p className="text-base leading-relaxed">In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.</p>
                    <p className="text-base font-semibold">First you practise with two word pairs.</p>
                    <p className="text-sm leading-relaxed text-foreground/80">Keep this page in front while the word pairs are shown.</p>
                    {landscapeHint && <LandscapeLine />}
                    {/* a stage too small replaces only the start: the skip needs no stage */}
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <ScreenButton keyGuard={keyGuard} onActivate={onStartPractice} ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "fits"} data-pai-start="">Start practice</ScreenButton>}
                        <ScreenButton keyGuard={keyGuard} onActivate={onSkip} size="lg" variant="outline" className="min-h-[44px]" data-pai-skip="">Skip task</ScreenButton>
                    </div>
                </div>
            )}

            {onStudy && studyView && (
                <div className="flex w-full max-w-[420px] flex-col items-center gap-2 px-2" data-pai-study={studyView.kind}>
                    {progressLine}
                    <div className={STAGE_CLASS} style={STAGE_STYLE} data-pai-stage="study" data-pai-step={listHeld ? "held" : studyView.step}>
                        {studyItem && !listHeld ? (
                            <div key={`${studyView.kind}-${studyView.index}`} ref={pairRef} className="flex flex-col items-center" data-pai-pair={`${studyView.kind}-${studyView.index + 1}`} data-pai-pair-cue={studyItem.cue} data-pai-pair-word={studyItem.word}>
                                <div className="flex h-10 items-center justify-center" aria-hidden="true">
                                    <span lang={language} className={WORD_CLASS} style={WORD_STYLE} data-pai-cue="">{studyItem.cue}</span>
                                </div>
                                <div aria-hidden="true" className="mt-3 h-[2px] w-10 bg-[#404040]" />
                                <div className="mt-3 flex h-10 items-center justify-center" aria-hidden="true">
                                    <span lang={language} className={WORD_CLASS} style={WORD_STYLE} data-pai-word="">{studyItem.word}</span>
                                </div>
                            </div>
                        ) : (
                            <div className="h-[104px]" aria-hidden="true" />
                        )}
                    </div>
                    {/* one text per pair for screen readers */}
                    <p className="sr-only" aria-live="polite" lang={language}>{studyItem && !listHeld ? paiPairText(studyItem.cue, studyItem.word) : ""}</p>
                </div>
            )}

            {onQuestions && questionView && (
                <div ref={questionAreaRef} className="relative flex w-full max-w-[420px] flex-col items-center gap-2 px-2" data-pai-question-area={questionView.block} data-pai-question-step={questionView.step}>
                    {progressLine}
                    {/* inert under a question's pause page: the field stays mounted and enabled, but neither Tab nor
                        a screen reader reaches the covered cue, field and buttons, and no focus lands there */}
                    <div className={STAGE_CLASS} style={STAGE_STYLE} data-pai-stage="question" inert={questionStep === "paused" || undefined}>
                        {/* the quiet time bar of the running question (12 s, no numbers, aria-hidden), in the
                            stage's top padding: the cue stays where the pairs' cue words stood */}
                        <CuedRecallTimeBar recall={recall} className="-mt-2 mb-1" />
                        <div className="flex h-10 w-full items-center justify-center" id={cueId}>
                            {showCue && question && <span lang={language} className={WORD_CLASS} style={WORD_STYLE} data-pai-cue={question.cue} data-pai-question-position={question.position}>{question.cue}</span>}
                            {questionStep === "timeUp" && <span role="status" className="text-lg font-semibold text-[#1a1a1a]" data-pai-time-up="">Time is up</span>}
                            {questionStep === "feedback" && question && (
                                <span role="status" className="text-lg font-semibold text-[#1a1a1a]" data-pai-feedback={questionView.correct ? "correct" : "wrong"}>
                                    {questionView.correct ? <span>Correct.</span> : <><span>The word was: </span><span lang={language}>{question.target}</span><span>.</span></>}
                                </span>
                            )}
                        </div>
                        <div aria-hidden="true" className="mt-3 h-[2px] w-10 bg-[#404040]" />
                        <div className="mt-3 flex w-full flex-col gap-1.5">
                            <p id={labelId} className="text-sm font-semibold text-[#1a1a1a]" data-pai-field-label="">
                                {questionView.block === 0 ? <span>Second word</span> : questionView.block === 1 ? <span>Word from the first list</span> : <span>Word from the second list</span>}
                            </p>
                            {/* the shared cued-recall field (Lane C5), mounted for the whole block: the input (named
                                by the cue and the label), "Next" and "Don't know" in a row of their own, its polite
                                status line; it stays mounted under a pause page and beside the end dialog */}
                            <CuedRecallField
                                recall={recall}
                                labelledBy={`${cueId} ${labelId}`}
                                nextLabel={<span>Next</span>}
                                dontKnowLabel={<span>Don’t know</span>}
                                status={{
                                    empty: <span>Type a word or choose “Don’t know”.</span>,
                                    severalWords: <span>Only one word, please.</span>,
                                    tooLong: <span>At most 40 characters.</span>
                                }}
                                buttons="below"
                            />
                        </div>
                    </div>
                    {questionStep === "paused" && (
                        // the page over the stage; the field stays mounted under it, in the inert stage
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 rounded-3xl bg-background px-4 text-center" data-pai-question-paused={questionView.block === 0 ? "practice" : "question"}>
                            <p role="alert" className="text-lg font-semibold">
                                {questionView.block === 0
                                    ? <span>The practice was paused. Continue when you are ready.</span>
                                    : <span>This question was interrupted and is not scored.</span>}
                            </p>
                            {!dialogOpen && <ScreenButton keyGuard={keyGuard} onActivate={onContinueQuestion} ref={pausedButtonRef} size="lg" className="min-h-[44px]" data-pai-continue="question">Continue</ScreenButton>}
                        </div>
                    )}
                </div>
            )}

            {phase === "PRACTICE_PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-pai-practice-paused="">
                    <p role="status" className="text-lg font-semibold">The practice was paused. Continue when you are ready.</p>
                    {!dialogOpen && <ScreenButton keyGuard={keyGuard} onActivate={onContinuePractice} ref={screenButtonRef} size="lg" className="min-h-[44px]" data-pai-continue="practice">Continue</ScreenButton>}
                </div>
            )}

            {phase === "PRACTICE_TEST_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-pai-practice-test-intro="">
                    <p className="text-lg font-semibold">Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.</p>
                    {!dialogOpen && <ScreenButton keyGuard={keyGuard} onActivate={onStartPracticeQuestions} ref={screenButtonRef} size="lg" className="min-h-[44px]" data-pai-start-practice-questions="">Start practice questions</ScreenButton>}
                </div>
            )}

            {phase === "PRACTICE_DONE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-pai-practice-done="">
                    <p className="text-lg font-semibold">The practice is over. The first list with 15 word pairs starts in a moment.</p>
                    {!dialogOpen && <ScreenButton keyGuard={keyGuard} onActivate={onStartList1} ref={screenButtonRef} size="lg" className="min-h-[44px]" data-pai-start-list="1">Start the first list</ScreenButton>}
                </div>
            )}

            {phase === "LIST_INTERRUPTED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-pai-list-interrupted={interruptedList ?? ""}>
                    <p role="alert" className="text-lg font-semibold">The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.</p>
                    {!dialogOpen && <ScreenButton keyGuard={keyGuard} onActivate={onContinueList} ref={screenButtonRef} size="lg" className="min-h-[44px]" data-pai-continue="list">Continue</ScreenButton>}
                </div>
            )}

            {phase === "BREAK" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-pai-break="">
                    <p className="text-lg font-semibold">The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.</p>
                    {!dialogOpen && <ScreenButton keyGuard={keyGuard} onActivate={onStartList2} ref={screenButtonRef} size="lg" className="min-h-[44px]" data-pai-start-list="2">Start the second list</ScreenButton>}
                </div>
            )}

            {phase === "TEST_INTRO_1" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-pai-test-intro="1">
                    <p className="text-lg font-semibold">Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.</p>
                    {landscapeHint && <LandscapeLine />}
                    {!dialogOpen && <ScreenButton keyGuard={keyGuard} onActivate={onStartTest1} ref={screenButtonRef} size="lg" className="min-h-[44px]" data-pai-start-test="1">Questions about the first list</ScreenButton>}
                </div>
            )}

            {phase === "TEST_INTRO_2" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-pai-test-intro="2">
                    <p className="text-lg font-semibold">Now we ask about the second list. Each time, type the second word that went with it in the second list.</p>
                    {landscapeHint && <LandscapeLine />}
                    {!dialogOpen && <ScreenButton keyGuard={keyGuard} onActivate={onStartTest2} ref={screenButtonRef} size="lg" className="min-h-[44px]" data-pai-start-test="2">Questions about the second list</ScreenButton>}
                </div>
            )}

            {phase === "FINAL_QUESTION" && (
                <div className="flex w-full max-w-xl flex-col items-center gap-4 px-2 text-center" data-pai-final-question="">
                    <p ref={finalQuestionRef} id={finalQuestionId} tabIndex={-1} className="text-lg font-semibold outline-none" data-pai-final-text="">One last question: did the second list contain words that had already been in the first list?</p>
                    <ChoiceCards<PaiNoticed>
                        options={[
                            { value: "yes", label: <span>Yes</span> },
                            { value: "no", label: <span>No</span> },
                            { value: "unsure", label: <span>Not sure</span> }
                        ]}
                        value={finalChoice}
                        onChange={setFinalChoice}
                        labelledBy={finalQuestionId}
                        className="w-full"
                    />
                    <div className="flex flex-wrap justify-center gap-3">
                        <ScreenButton keyGuard={keyGuard} onActivate={onSaveFinal} size="lg" className="min-h-[44px]" disabled={finalChoice === null} data-pai-final-save="">Save answer</ScreenButton>
                        <ScreenButton keyGuard={keyGuard} onActivate={onSkipFinal} size="lg" variant="outline" className="min-h-[44px]" data-pai-final-skip="">Continue without answering</ScreenButton>
                    </div>
                </div>
            )}

            {phase === "DONE" && (
                <p role="status" className="px-2 text-center text-lg font-semibold" data-pai-done="">Done. Thank you!</p>
            )}

            {/* "End task" below the stage from the practice to the end of the second block; after "Keep going"
                the focus goes back to the answer field while it is on the page (Lane C6), else to "End task" */}
            <EndTaskControl
                hidden={endPhase === null}
                label={<span>End task</span>}
                question={<span>End the task now? Your answers will then not be analysed.</span>}
                continueLabel={<span>Keep going</span>}
                confirmLabel={<span>End</span>}
                pendingNote={pendingNote}
                state={endTask.state}
                onRequest={onRequestEnd}
                onCancel={onCancelEnd}
                onConfirm={onConfirmEnd}
                armMs={PAI_TIMING.ARM_MS}
                keyGuard={keyGuard}
                returnFocusRef={recall.inputRef}
            />

            {/* the fit check measures this box: the stage's width (420 px at most), no height */}
            {phase === "START" && <div ref={probeRef} aria-hidden="true" className={cn(STAGE_WIDTH, "invisible relative h-0 overflow-hidden")} data-pai-probe="" />}
        </div>
    )
}

// --- summary -----------------------------------------------------------------------------------------

function formatNumber(value: number, locale: string, digits = 0): string {
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: digits }).format(value)
}

// a sign only on a value that does not round to zero
function signedPoints(value: number | null, locale: string): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    const rounded = Math.round(value)
    if (rounded === 0) return formatNumber(0, locale)
    return `${rounded > 0 ? "+" : "−"}${formatNumber(Math.abs(rounded), locale)}`
}

const CountOf = ({ count, of }: { count: number; of: number }) => (
    <span><span>{count}</span><span> of </span><span>{of}</span></span>
)

const SummaryComp = ({ summary }: { summary: PaiSummary; shared?: boolean }) => {
    const locale = useLocale()
    const language: PaiLanguage = isPaiLanguage(summary.language) ? summary.language : "de"
    // "80 %" with a no-break space in German, "80%" in English (the house style)
    const percentText = (value: number | null) => (value === null ? NO_VALUE : `${formatNumber(value, locale)}${percentSuffix(locale)}`)
    const scale = [percentText(0), percentText(50), percentText(100)] as const
    const valid = parsePaiCounts(summary.validCounts)
    const correct = parsePaiCounts(summary.correctCounts)
    const hasValues = valid !== null && correct !== null
    const others = paiOtherListOfOverlap(summary as unknown as Record<string, unknown>)
    const example = paiOwnExample(summary as unknown as Record<string, unknown>) ?? (() => {
        const unit = paiUnit(PAI_MATERIALS[language], PAI_EXAMPLE_UNIT_ID)
        return { language, cue: unit.cue, w1: unit.w1, w2: unit.w2 }
    })()
    const row = (id: string, label: ReactNode, index: number, percent: number | null) => ({
        id,
        label,
        percent,
        valueText: percentText(percent),
        detail: valid && correct ? <CountOf count={correct[index]} of={valid[index]} /> : undefined,
        indent: true
    })

    return (
        <div className="space-y-4">
            <h3 className="text-base font-semibold text-foreground">Your result</h3>
            {summary.skipped && <p className="text-sm font-medium leading-relaxed text-foreground" data-pai-personal="skipped">You skipped the task.</p>}
            {summary.aborted && <p className="text-sm font-medium leading-relaxed text-foreground" data-pai-personal="aborted">You ended the task early. Your answers were not analysed.</p>}
            {summary.studyInterrupted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-pai-personal="interrupted">A study list was interrupted; your answers are not part of the class comparison.</p>
            )}
            {!summary.studyInterrupted && summary.repeat && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-pai-personal="repeat">This run repeats an earlier start on this device. It is counted apart and is not part of the class results.</p>
            )}
            {hasValues && (
                <>
                    <ShareBars
                        scaleLabels={scale}
                        items={[
                            { id: "list1", heading: <span>First list asked</span> },
                            row("A", <span>Cue word only in the first list</span>, 0, summary.l1ControlPct),
                            row("B", <span>Cue word also in the second list</span>, 1, summary.l1OverlapPct),
                            { id: "list2", heading: <span>Second list asked</span> },
                            row("C", <span>Cue word only in the second list</span>, 2, summary.l2ControlPct),
                            row("D", <span>Cue word also in the first list</span>, 3, summary.l2OverlapPct)
                        ]}
                    />
                    <SummaryGrid>
                        <SummaryTile
                            label="Retroactive interference"
                            value={summary.riDiff === null ? <span className="block whitespace-normal text-sm">not available</span> : signedPoints(summary.riDiff, locale)}
                            unit={summary.riDiff === null ? undefined : "points"}
                            emphasis
                        />
                        <SummaryTile
                            label="Proactive interference"
                            value={summary.piDiff === null ? <span className="block whitespace-normal text-sm">not available</span> : signedPoints(summary.piDiff, locale)}
                            unit={summary.piDiff === null ? undefined : "points"}
                        />
                        <SummaryTile
                            label="Answers from the other list"
                            value={others && others.valid > 0 ? <CountOf count={others.others} of={others.valid} /> : <span className="block whitespace-normal text-sm">not available</span>}
                        />
                    </SummaryGrid>
                    {/* the specification's explanation with the own first L1Ü unit as the example */}
                    <p className="text-sm leading-relaxed text-foreground/85" data-pai-explanation="">
                        <span>This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “</span>
                        <span lang={example.language}>{paiPairText(example.cue, example.w1)}</span>
                        <span>”, then “</span>
                        <span lang={example.language}>{paiPairText(example.cue, example.w2)}</span>
                        <span>”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.</span>
                    </p>
                </>
            )}
        </div>
    )
}

// the projector's panel after the reveal: the four roles of the cue words
// and one example of the interface language's pool (no class data)
const DesignPanelComp = (props: ProjectorPanelProps) => {
    const material = PAI_MATERIALS[paiLanguageOf(useMaterialLocale("paired_associate_interference"))]
    const example = paiUnit(material, PAI_EXAMPLE_UNIT_ID)
    const cell = "px-3 py-[0.9vmin]"
    return (
        <div className="space-y-[2vmin] text-slate-900" data-pai-panel={props.variant ?? "projector"}>
            <table className="w-full border-collapse text-[clamp(1rem,2.5vmin,1.8rem)] leading-tight">
                <thead>
                    <tr className="border-b border-slate-300 text-left text-slate-600">
                        <th scope="col" className="py-[0.6vmin] pr-3 font-medium">Cue word</th>
                        <th scope="col" className="px-3 py-[0.6vmin] font-medium">First list</th>
                        <th scope="col" className="px-3 py-[0.6vmin] font-medium">Second list</th>
                        <th scope="col" className="py-[0.6vmin] pl-3 font-medium">Asked about</th>
                    </tr>
                </thead>
                <tbody>
                    <tr className="border-b border-slate-100" data-pai-panel-row="A">
                        <th scope="row" className="py-[0.9vmin] pr-3 text-left font-semibold">only in the first list</th>
                        <td className={cell}>cue – word</td>
                        <td className={cell}>–</td>
                        <td className={cell}>first list</td>
                    </tr>
                    <tr className="border-b border-slate-100" data-pai-panel-row="B">
                        <th scope="row" className="py-[0.9vmin] pr-3 text-left font-semibold">in both lists</th>
                        <td className={cell}>cue – word 1</td>
                        <td className={cell}>cue – word 2</td>
                        <td className={cell}>first list</td>
                    </tr>
                    <tr className="border-b border-slate-100" data-pai-panel-row="C">
                        <th scope="row" className="py-[0.9vmin] pr-3 text-left font-semibold">only in the second list</th>
                        <td className={cell}>–</td>
                        <td className={cell}>cue – word</td>
                        <td className={cell}>second list</td>
                    </tr>
                    <tr className="border-b border-slate-100" data-pai-panel-row="D">
                        <th scope="row" className="py-[0.9vmin] pr-3 text-left font-semibold">in both lists</th>
                        <td className={cell}>cue – word 1</td>
                        <td className={cell}>cue – word 2</td>
                        <td className={cell}>second list</td>
                    </tr>
                </tbody>
            </table>
            <p className="text-[clamp(0.95rem,2.3vmin,1.6rem)] leading-snug" data-pai-panel-example="">
                <span>Example of a cue word in both lists: “</span>
                <span lang={material.language}>{paiPairText(example.cue, example.w1)}</span>
                <span>” in the first list, “</span>
                <span lang={material.language}>{paiPairText(example.cue, example.w2)}</span>
                <span>” in the second.</span>
            </p>
            <p className="text-[clamp(0.95rem,2.3vmin,1.6rem)] leading-snug text-slate-700">Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.</p>
        </div>
    )
}

export const pairedAssociateInterferenceTask: TaskNode<PairedAssociateInterferenceSettings, PaiRecord, PaiSummary> = {
    taskName: "paired_associate_interference",
    taskVersion: PAIRED_ASSOCIATE_INTERFERENCE_TASK_VERSION,
    displayName: "Remembering word pairs",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    ProjectorPanel: {
        label: "Show the design",
        labelKey: "pages.instructorSession.projector.taskPanel.paired_associate_interference",
        title: "The design of the lists",
        titleKey: "pages.instructorSession.projector.taskPanelTitle.paired_associate_interference",
        Component: DesignPanelComp
    },
    computeSummary: (records) => computePaiSummary(records),
    validateConfig: () => ({})
}
