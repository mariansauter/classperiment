"use client"
// Retrieval-induced forgetting, shown to students as "Categories and
// examples" (v0.19.2). The start screen shows the specification's intro and
// offers "Try the procedure" and "Skip task" (after the room check). The
// practice (PracticeBadge): the pairs WETTER – Hagel and WETTER – Sturm
// (English devices: WEATHER – Hail, Storm), 3,000 ms each with 500 ms
// blank; a screen with "Start the sample questions"; two sample questions
// with feedback (1,500 ms): the interim format (category + two letters),
// then the final format (category + one letter). A screen before the study
// ("Start the pairs"; from here to the end of the final quiz the screen stays
// on where the browser allows it; the click marks the device for the session
// run, repeatMarker.ts). The study: a 1-s fixation, then the 24 pairs of the
// device's pool (retrievalInducedForgettingMaterials.ts), each 3,000 ms with
// 500 ms blank on one fixed schedule from the first onset (frame-stamped;
// delays never add up), the category in capitals over the word. A screen
// before the interim quiz; the interim quiz: 18 questions (three rounds of
// the six practised words), each a 400-ms gap, then the category and the
// first two letters with a typed answer of up to 7 s, no feedback. A screen
// before the digits; ten digits (8 3 6 1 4 9 2 7 5 6), 3 s each on one
// schedule, even (left field / F) or odd (right field / J) through the
// shared answer fields (useResponseFields; only in this phase do keydowns
// go to them, so f and j can be typed in every question). A screen before
// the final quiz; the final quiz: 24 questions with the category and the
// first letter and up to 8 s each, the unpractised words of the practised
// categories and their comparison words first (questions 1-12), then the
// practised words and theirs (13-24). The plan, the roles and the summary:
// retrievalInducedForgettingLogic.ts; numbers: taskMetadata.ts (RIF_*).
//
// Typed answers: the question phases use the platform's shared cued-recall
// field (CuedRecallField with useCuedRecallField, Lane C5) with ONE input
// element per phase (never remounted, disabled or read-only), mounted and
// focused synchronously in the click handlers of "Start the sample
// questions", "Start the questions", "Start the final questions", every quiz
// interruption page's "Continue" and "Continue task" (iOS opens the keyboard
// only for a focus inside a user gesture; the end dialog hands the focus
// back to the field, EndTaskControl's returnFocusRef, Lane C6), refocused at
// every cue onset. The field takes one word: Enter or "Next" from 250 ms
// after the cue onset; an empty submit is "no answer" (there is no „Weiß ich
// nicht“ button); several words or more than 40 characters show a status
// line and the question goes on; at the limit (8 s for the sample questions,
// 7 s in the interim quiz, 8 s in the final quiz) a single typed word is
// taken; input typed in the 400-ms gap before a cue is discarded and
// counted. The shared scorer (scoreCuedAnswer) gives every answer its code
// with this task's key (rifScoreOptions); the typed text never leaves the
// device, only the outcome codes are kept.
//
// Interruptions (a hidden page; a window blur is only counted): during the
// practice the affected pair or sample question is repeated after a pause
// page; during the study the run leaves the class comparison
// (studyInterrupted) and goes on after a 1-s fixation with the next pair (the
// affected one is not repeated; a pair the schedule passed without showing it
// counts the same); during the interim quiz the running question (in a gap:
// the following one) becomes technical (code h) and the run leaves the
// comparison; during the digits a hidden page is only counted; during the
// final quiz only the running (or the following) question is technical.
// "End task" (the platform's EndTaskControl) stands below the stage from the
// practice on: during a pair, a question or a digit its dialog opens after
// it, and "Continue task" goes on after a 1-s fixation with the next element
// (counted in endPauses, the run stays valid); confirmed, the run is sent as
// ended (abortPhase practice, study, interim, distractor or test).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { useLocale, useTranslations } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"
import { usePathname } from "next/navigation"

import { Button } from "@/components/ui/button"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { CuedRecallField, isCuedRecallTarget, useCuedRecallField } from "./CuedRecallField"
import { scoreCuedAnswer, type CuedRecallRecord } from "./cuedRecallLogic"
import { EndTaskControl, useEndTask } from "./EndTaskControl"
import { PracticeBadge } from "./practice"
import { TaskNode, type ProjectorPanelProps } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import { ResponseField } from "./ResponseField"
import { revealArea } from "./stageReveal"
import {
    buildRifPlan,
    computeRifSummary,
    formatRifStudyOrder,
    isRecalledCode,
    isRifListVersion,
    rifAnsweredRecord,
    rifExclusionReason,
    rifHalfOf,
    rifListVersionFrom,
    rifPairsSkippedBetween,
    rifPracticePauseIndex,
    rifScheduleFrom,
    rifScoreOptions,
    rifTechnicalRecord,
    type RifAbortPhase,
    type RifCode,
    type RifDigitRecord,
    type RifEndRecord,
    type RifInterruptPhase,
    type RifParity,
    type RifQuestionRecord,
    type RifRecord,
    type RifScoreOptions,
    type RifStudyEvent,
    type RifSummary
} from "./retrievalInducedForgettingLogic"
import { isRifLanguage, RIF_MATERIALS, rifLanguageOf, rifPanelMaterial, rifStem, rifStimulusTexts, rifWordsOf, type RifLanguage } from "./retrievalInducedForgettingMaterials"
import type { TaskRunContext } from "./runContext"
import { NO_VALUE } from "./summaryFormat"
import { RETRIEVAL_INDUCED_FORGETTING_TASK_VERSION, RIF_STAGE, RIF_STRUCTURE, RIF_TIMING, type RetrievalInducedForgettingSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useResponseFields } from "./useResponseFields"
import { useStageFit } from "./useStageFit"
import { drawSeed } from "./taskSequence"
import { numberTag } from "../locale"
import { keyLabel } from "@/lib/keys"

const TASK = "retrieval_induced_forgetting"

// the light stage in both themes (fixed CSS pixels, never scaled with the window)
const STAGE_CLASS = "flex w-full flex-col rounded-2xl border border-[#c8c8c8] bg-[#F5F5F5] px-4 pb-4 pt-4 text-[#1A1A1A] [forced-color-adjust:none]"
const STAGE_STYLE: React.CSSProperties = { maxWidth: `${RIF_STAGE.MAX_WIDTH_PX}px`, minWidth: `${RIF_STAGE.MIN_WIDTH_PX}px`, minHeight: `${RIF_STAGE.MIN_HEIGHT_PX}px` }
const CATEGORY_CLASS = "font-sans font-semibold leading-tight"
const CATEGORY_STYLE: React.CSSProperties = { fontSize: `${RIF_STAGE.CATEGORY_PX}px`, letterSpacing: "0.06em" }
const WORD_CLASS = "font-sans font-semibold leading-tight"
const WORD_STYLE: React.CSSProperties = { fontSize: `${RIF_STAGE.WORD_PX}px` }
const STEM_STYLE: React.CSSProperties = { fontSize: `${RIF_STAGE.STEM_PX}px` }
// the stem slot before the field (the shared field's stem): every stem of
// the phase lies invisible in one grid cell under the shown one, so the slot
// keeps the width of the phase's widest stem in every state of a question
// (gap, cue, feedback, fixation, held, interrupted) and the field does not
// move when a cue appears; the shown stem stands right-aligned in it,
// directly before the field
const STEM_SLOT_CLASS = "grid items-center justify-items-end font-semibold leading-none text-[#1a1a1a]"
const STEM_CELL_CLASS = "col-start-1 row-start-1"
// the field's input (added to the shared field's own classes, with which it
// grows from 160 px): 24 px type; on a stage below 340 px it takes the rest
// of the row after the stem, so "Next" goes under it (right-aligned); from
// 340 px on it starts at 160 px and "Next" stands beside it wherever the row
// holds the stem slot, the field's 160 px and the button (the stage block is
// the container), and else under it: from 340 px for every phase in English
// and for every German one but two (measured in the app's font: the slot of
// the German first quiz of versions A2 and B2, with „Ma“ and „Me“, is 47 px
// wide, so „Weiter“ (86 px) stands beside the field there from 343 px); the
// place does not change from question to question within a phase
const FIELD_INPUT_CLASS = "text-2xl basis-[calc(100%_-_64px)] [@container(min-width:340px)]:basis-[160px]"
const MIN_STAGE = { width: RIF_STAGE.MIN_WIDTH_PX, height: RIF_STAGE.MIN_HEIGHT_PX }
const FIT_SIZES = [RIF_STAGE.WORD_PX]
// the stage's px-4 and its 1-px border on each side
const STAGE_INSET_PX = 17
// keys that would scroll the page: never while pairs or digits are on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// the progress units: 24 pairs, 18 interim questions, 10 digits, 24 final questions
const PROGRESS_TOTAL = RIF_STRUCTURE.STUDY_PAIRS + RIF_STRUCTURE.INTERIM_QUESTIONS + RIF_STRUCTURE.DIGITS.length + RIF_STRUCTURE.TEST_QUESTIONS
const DIGITS = RIF_STRUCTURE.DIGITS
// even: the left field / F; odd: the right field / J
// keys.ts tokens, matched with keyMode "physicalAlso" (the letter or the physical key)
const FIELD_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["j"]]
const PARITY_OF_FIELD: readonly RifParity[] = ["even", "odd"]

// /try (no class): the own result follows the task at once
function useSoloRun(): boolean {
    const pathname = usePathname() ?? ""
    return /(^|\/)try(\/|$)/.test(pathname)
}

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Categories and examples</h3>
        {/* the specification's intro (German verbatim, lower-case du) */}
        <p>You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.</p>
        <p>In a classroom session, the explanation and results appear after the instructor releases them.</p>
    </div>
)

// the practice cue in miniature (no word of the main material)
const PreviewComp = () => {
    const material = RIF_MATERIALS[rifLanguageOf(useMaterialLocale("retrieval_induced_forgetting"))]
    const question = material.practice.questions[0]
    return (
        <div className="flex w-full max-w-sm flex-col gap-2 rounded-2xl border border-[#c8c8c8] bg-[#F5F5F5] px-4 py-3 text-[#1A1A1A] [forced-color-adjust:none]" aria-hidden="true">
            <span lang={material.language} className={CATEGORY_CLASS} style={CATEGORY_STYLE}>{material.practice.category}</span>
            <div className="flex items-center gap-2">
                <span lang={material.language} className="text-3xl font-semibold leading-none">{question.stem}</span>
                <span className="h-10 min-w-0 flex-1 rounded-md border-2 border-[#404040] bg-white" />
                <span className="flex h-10 items-center rounded-md border-2 border-[#404040] bg-white px-3 text-sm font-semibold">Next</span>
            </div>
        </div>
    )
}

// --- runner ---------------------------------------------------------------------------------

type Phase =
    | "START"
    | "PRACTICE_PAIRS"
    // "End task" opened at a practice pair boundary
    | "PRACTICE_PAIRS_HELD"
    // a hidden page during a practice pair or sample question
    | "PRACTICE_PAUSED"
    | "PRACTICE_INTRO"
    | "PRACTICE_QUESTIONS"
    | "PRACTICE_QUESTIONS_HELD"
    | "STUDY_INTRO"
    | "STUDY"
    | "STUDY_HELD"
    | "STUDY_INTERRUPTED"
    | "INTERIM_INTRO"
    | "INTERIM"
    | "INTERIM_HELD"
    | "INTERIM_INTERRUPTED"
    | "DIGITS_INTRO"
    | "DIGITS"
    | "DIGITS_HELD"
    | "TEST_INTRO"
    | "TEST"
    | "TEST_HELD"
    | "TEST_INTERRUPTED"
    | "DONE"
    | "COMPLETE"

type QuizKind = "practice" | "interim" | "test"
// the parts of one question: the empty cue area, the cue with the open
// field, the practice feedback, the 1-s fixation after "Continue task",
// held by the end dialog, interrupted by a hidden page; ended: the last
// question of a quiz is answered and its phase ends in a moment
type QuizStage = "gap" | "cue" | "feedback" | "fixation" | "held" | "interrupted" | "ended"

// the phases that show the stage: when one begins (also after a pause or the
// end dialog) the progress line and the stage come fully into view below the
// header (Lane C4 revealArea), never during a trial
const STAGE_PHASES: ReadonlySet<Phase> = new Set<Phase>(["PRACTICE_PAIRS", "PRACTICE_QUESTIONS", "STUDY", "INTERIM", "DIGITS", "TEST"])
// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_PAUSED", "PRACTICE_INTRO", "STUDY_INTRO", "STUDY_INTERRUPTED", "INTERIM_INTRO", "INTERIM_INTERRUPTED", "DIGITS_INTRO", "TEST_INTRO", "TEST_INTERRUPTED"])
// the screens "End task" stands on, and the abort phase it names
const END_PHASES: Partial<Record<Phase, RifAbortPhase>> = {
    PRACTICE_PAIRS: "practice",
    PRACTICE_PAIRS_HELD: "practice",
    PRACTICE_PAUSED: "practice",
    PRACTICE_INTRO: "practice",
    PRACTICE_QUESTIONS: "practice",
    PRACTICE_QUESTIONS_HELD: "practice",
    STUDY_INTRO: "study",
    STUDY: "study",
    STUDY_HELD: "study",
    STUDY_INTERRUPTED: "study",
    INTERIM_INTRO: "interim",
    INTERIM: "interim",
    INTERIM_HELD: "interim",
    INTERIM_INTERRUPTED: "interim",
    DIGITS_INTRO: "distractor",
    DIGITS: "distractor",
    DIGITS_HELD: "distractor",
    TEST_INTRO: "test",
    TEST: "test",
    TEST_HELD: "test",
    TEST_INTERRUPTED: "test"
}
const QUIZ_PHASES: Readonly<Record<QuizKind, { run: Phase; held: Phase; interrupted: Phase }>> = {
    practice: { run: "PRACTICE_QUESTIONS", held: "PRACTICE_QUESTIONS_HELD", interrupted: "PRACTICE_PAUSED" },
    interim: { run: "INTERIM", held: "INTERIM_HELD", interrupted: "INTERIM_INTERRUPTED" },
    test: { run: "TEST", held: "TEST_HELD", interrupted: "TEST_INTERRUPTED" }
}
const QUIZ_LIMITS: Readonly<Record<QuizKind, number>> = { practice: RIF_TIMING.PRACTICE_LIMIT_MS, interim: RIF_TIMING.INTERIM_LIMIT_MS, test: RIF_TIMING.TEST_LIMIT_MS }
const QUIZ_KIND_OF_PHASE: Partial<Record<Phase, QuizKind>> = {
    PRACTICE_QUESTIONS: "practice",
    PRACTICE_QUESTIONS_HELD: "practice",
    INTERIM: "interim",
    INTERIM_HELD: "interim",
    INTERIM_INTERRUPTED: "interim",
    TEST: "test",
    TEST_HELD: "test",
    TEST_INTERRUPTED: "test"
}

interface QuizQuestion {
    // "1a" ... "6d"; "p1", "p2" for the sample questions
    itemId: string
    // the interim round, the part of the final quiz (1 for the sample questions)
    block: number
    category: string
    word: string
    stem: string
    options: RifScoreOptions
}

interface PairRun {
    kind: "practice" | "main"
    events: RifStudyEvent[]
    // performance.now() at the schedule's start
    start: number
    position: number
    timer: number
}

interface QuizRun {
    kind: QuizKind
    index: number
    stage: QuizStage
    timer: number
}

const round1 = (value: number) => Number(value.toFixed(1))

// the first pair after the schedule's current place (the affected one is not repeated)
function nextPairAfter(run: PairRun, position: number): number {
    const next = run.events.slice(position + 1).find((event) => event.step === "pair")
    return next ? next.index : run.kind === "practice" ? RIF_STRUCTURE.PRACTICE_PAIRS : RIF_STRUCTURE.STUDY_PAIRS
}

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: RetrievalInducedForgettingSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: RifRecord[]) => void
}) => {
    const locale = useMaterialLocale("retrieval_induced_forgetting")
    const keyboardLikely = useKeyboardLikely()
    // the session's material language, else the device's language, at the
    // start decides the pool, frozen for the run (v0.25)
    const [language] = useState<RifLanguage>(() => rifLanguageOf(locale))
    const material = RIF_MATERIALS[language]
    // the list version the server assigned (a draw on /try) and the run's seed
    const [listVersion] = useState(() => rifListVersionFrom(assignment))
    const [seed] = useState(() => drawSeed())
    const plan = useMemo(() => buildRifPlan(material, listVersion, seed), [listVersion, material, seed])
    const quizzes = useMemo<Readonly<Record<QuizKind, QuizQuestion[]>>>(() => ({
        practice: material.practice.questions.map((question, index) => ({ itemId: `p${index + 1}`, block: 1, category: material.practice.category, word: question.word, stem: question.stem, options: rifScoreOptions(material, question.word, question.stem) })),
        interim: plan.interim.map((question) => ({ itemId: question.item.id, block: question.round, category: question.item.category.label, word: question.item.word, stem: rifStem(question.item.word, 2), options: rifScoreOptions(material, question.item.word, rifStem(question.item.word, 2)) })),
        test: plan.test.map((question) => ({ itemId: question.item.id, block: question.part, category: question.item.category.label, word: question.item.word, stem: rifStem(question.item.word, 1), options: rifScoreOptions(material, question.item.word, rifStem(question.item.word, 1)) }))
    }), [material, plan])
    // the stems of each question phase, each once (the stem slot's width)
    const quizStems = useMemo<Readonly<Record<QuizKind, string[]>>>(() => ({
        practice: [...new Set(quizzes.practice.map((question) => question.stem))],
        interim: [...new Set(quizzes.interim.map((question) => question.stem))],
        test: [...new Set(quizzes.test.map((question) => question.stem))]
    }), [quizzes])
    // every word and category of the pool must fit on one line in the stage
    const fitTexts = useMemo(() => rifStimulusTexts(material), [material])
    const markerKey = repeatMarkerKey(TASK, runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))
    const keyGuard = useKeyPressGuard()
    const endTask = useEndTask()
    const { request: requestEnd, trialEnded, cancel: cancelEnd, confirm: confirmEnd, stateRef: endStateRef } = endTask

    const [phase, setPhase] = useState<Phase>("START")
    const [pairView, setPairView] = useState<{ kind: "practice" | "main"; step: RifStudyEvent["step"]; index: number } | null>(null)
    const [quizView, setQuizView] = useState<{ kind: QuizKind; index: number; stage: QuizStage; feedback: { correct: boolean; word: string } | null } | null>(null)
    const [digitView, setDigitView] = useState<{ index: number } | null>(null)
    const [digitChoice, setDigitChoice] = useState<RifParity | null>(null)
    // the practice pause: a pair or a sample question is repeated after it
    const [practicePause, setPracticePause] = useState<"pairs" | "question" | null>(null)

    const recordsRef = useRef<RifQuestionRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const armedAtRef = useRef(0)
    const startedAtRef = useRef<number | null>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    const stageBlockRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const endRef = useRef<{ studyStarted: boolean; studyInterrupted: boolean; interruptPhase: RifInterruptPhase | null; hiddenCount: number; blurCount: number; endPauses: number; practiceCodes: RifCode[] }>({
        studyStarted: false, studyInterrupted: false, interruptPhase: null, hiddenCount: 0, blurCount: 0, endPauses: 0, practiceCodes: []
    })
    // the pairs: the running schedule, the frame-stamped onsets, where to go on
    const pairRef = useRef<PairRun | null>(null)
    const pairTimingRef = useRef<{ onsets: Array<number | null>; blanks: Array<number | null>; drift: number }>({ onsets: Array(RIF_STRUCTURE.STUDY_PAIRS).fill(null), blanks: Array(RIF_STRUCTURE.STUDY_PAIRS).fill(null), drift: 0 })
    const pairResumeRef = useRef(0)
    const advanceRef = useRef<() => void>(() => undefined)
    // the questions
    const quizRef = useRef<QuizRun | null>(null)
    const answerRef = useRef<(record: CuedRecallRecord) => void>(() => undefined)
    // the digits: the schedule's base, the timer, the digit on screen, the answers, where to go on
    const digitsRef = useRef<{ base: number; fixationUntil: number; index: number; timer: number; started: boolean; answers: Array<{ response: RifParity | null; rtMs: number | null }>; resume: number }>({
        base: 0, fixationUntil: 0, index: -1, timer: 0, started: false, answers: DIGITS.map(() => ({ response: null, rtMs: null })), resume: 0
    })
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + RIF_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + RIF_TIMING.ARM_MS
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

    // the screen's button takes the focus once it can be used, so keyboard users press Enter
    const screenButtonReady = ARMED_PHASES.has(phase) && !endTask.state.open && (phase !== "START" || fit.status === "fits")
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, screenButtonReady])

    // a stage phase begins: its stage comes into view (before the first onset)
    useLayoutEffect(() => {
        if (STAGE_PHASES.has(phase) && stageBlockRef.current) revealArea(stageBlockRef.current)
    }, [phase])

    // --- the question field (the shared cued-recall field, Lane C5) ----------------------------
    // One hook for all three question phases, the field mounted once per
    // phase (its discarded-input count starts again with every phase, so the
    // practice never reaches the interim quiz): Enter or "Next" from 250 ms
    // after the cue onset, an empty submit ends the question as "no answer"
    // (no „Weiß ich nicht“ button), at most 40 characters; the limit (8 s,
    // 7 s, 8 s) is read at each open()
    const onFieldAnswer = useCallback((record: CuedRecallRecord) => answerRef.current(record), [])
    const field = useCuedRecallField({
        limitMs: QUIZ_LIMITS[quizView?.kind ?? "practice"],
        armMs: RIF_TIMING.ANSWER_ARM_MS,
        emptySubmit: "end",
        maxChars: RIF_STRUCTURE.MAX_CHARS,
        keyGuard,
        onAnswer: onFieldAnswer
    })
    const { open: openField, close: closeField, focus: focusField, inputRef: fieldInputRef } = field

    // --- the end of the run -------------------------------------------------------------------

    const finish = useCallback((outcome: { skipped?: boolean; aborted?: boolean; abortPhase?: RifAbortPhase | null }) => {
        wakeLock.release()
        const timing = pairTimingRef.current
        const ended = endRef.current
        const studyPairMs = timing.onsets.flatMap((onset, index) => {
            const blank = timing.blanks[index]
            return typeof onset === "number" && typeof blank === "number" ? [round1(blank - onset)] : []
        })
        const digits: RifDigitRecord[] = digitsRef.current.started
            ? DIGITS.map((digit, index) => ({ digit, response: digitsRef.current.answers[index]?.response ?? null, rtMs: digitsRef.current.answers[index]?.rtMs ?? null }))
            : []
        const end: RifEndRecord = {
            kind: "end",
            language,
            materialVersion: material.materialVersion,
            listVersion,
            seed,
            studyStarted: ended.studyStarted,
            studyOrder: ended.studyStarted ? formatRifStudyOrder(plan.study) : null,
            practiceCodes: [...ended.practiceCodes],
            digits,
            skipped: outcome.skipped === true,
            aborted: outcome.aborted === true,
            abortPhase: outcome.aborted === true ? outcome.abortPhase ?? null : null,
            repeat,
            studyInterrupted: ended.studyInterrupted,
            interruptPhase: ended.interruptPhase,
            hiddenCount: ended.hiddenCount,
            blurCount: ended.blurCount,
            endPauses: ended.endPauses,
            studyPairMs,
            onsetDriftMs: ended.studyStarted ? round1(timing.drift) : null,
            durationMs: startedAtRef.current === null ? null : Math.round(performance.now() - startedAtRef.current)
        }
        go("COMPLETE")
        onCompleteRef.current([...recordsRef.current, end])
    }, [go, language, listVersion, material.materialVersion, plan.study, repeat, seed, wakeLock])

    // the closing line, then the result page
    useEffect(() => {
        if (phase !== "DONE") return
        const timer = window.setTimeout(() => {
            if (phaseRef.current === "DONE") finish({})
        }, RIF_TIMING.DONE_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase])

    // --- the pairs (practice and study) on one fixed schedule ----------------------------------

    const stopPairs = useCallback(() => {
        const run = pairRef.current
        if (run) window.clearTimeout(run.timer)
    }, [])

    // the next screen after the pairs; a pending "End task" opens there
    const pairsEnded = useCallback((run: PairRun) => {
        stopPairs()
        if (run.kind === "practice") {
            go("PRACTICE_INTRO")
            trialEnded()
            return
        }
        // a pair without a first frame was never seen: the study is incomplete
        const unseen = pairTimingRef.current.onsets.filter((onset) => onset === null).length
        if (unseen > 0 && !endRef.current.studyInterrupted) {
            endRef.current = { ...endRef.current, studyInterrupted: true, interruptPhase: "study" }
            pairResumeRef.current = RIF_STRUCTURE.STUDY_PAIRS
            trialEnded()
            go("STUDY_INTERRUPTED")
            return
        }
        reportTaskProgress(RIF_STRUCTURE.STUDY_PAIRS, PROGRESS_TOTAL)
        go("INTERIM_INTRO")
        trialEnded()
    }, [go, stopPairs, trialEnded])

    // the study stops (a hidden page or a pair the schedule passed): out of
    // the comparison; it goes on after "Continue" with the next pair
    const interruptStudy = useCallback((resumeFrom: number) => {
        stopPairs()
        if (!endRef.current.studyInterrupted) endRef.current = { ...endRef.current, studyInterrupted: true, interruptPhase: "study" }
        pairResumeRef.current = Math.min(RIF_STRUCTURE.STUDY_PAIRS, resumeFrom)
        // a pending "End task" opens on the interruption page
        trialEnded()
        go("STUDY_INTERRUPTED")
    }, [go, stopPairs, trialEnded])

    // the practice pauses on a hidden page; the affected pair comes again
    const pausePracticePairs = useCallback((index: number) => {
        stopPairs()
        pairResumeRef.current = Math.max(0, index)
        setPracticePause("pairs")
        trialEnded()
        go("PRACTICE_PAUSED")
    }, [go, stopPairs, trialEnded])

    const advancePairs = useCallback(() => {
        const run = pairRef.current
        if (!run) return
        const elapsed = performance.now() - run.start
        let position = run.position
        while (position + 1 < run.events.length && run.events[position + 1].at <= elapsed) position++
        if (position !== run.position) {
            const event = run.events[position]
            // a timer more than a pair late: a pair passed without coming on screen
            if (run.kind === "main" && rifPairsSkippedBetween(run.events, run.position, position) > 0) {
                interruptStudy(nextPairAfter(run, position - 1))
                return
            }
            if (event.step === "end") {
                run.position = position
                pairsEnded(run)
                return
            }
            // a pair's onset: "End task" requested before opens its dialog now; the pairs wait here
            if (event.step === "pair" && trialEnded()) {
                stopPairs()
                pairResumeRef.current = event.index
                go(run.kind === "practice" ? "PRACTICE_PAIRS_HELD" : "STUDY_HELD")
                return
            }
            // a pair that comes to a hidden page is not seen
            if (event.step === "pair" && document.hidden) {
                if (run.kind === "main") interruptStudy(event.index + 1)
                else pausePracticePairs(event.index)
                return
            }
            run.position = position
            if (run.kind === "main" && event.step === "pair") reportTaskProgress(event.index, PROGRESS_TOTAL)
            setPairView({ kind: run.kind, step: event.step, index: event.index })
        }
        const next = run.events[position + 1]
        if (next) run.timer = window.setTimeout(() => advanceRef.current(), Math.max(0, next.at - (performance.now() - run.start)))
    }, [go, interruptStudy, pairsEnded, pausePracticePairs, stopPairs, trialEnded])
    useEffect(() => {
        advanceRef.current = advancePairs
    }, [advancePairs])

    const startPairs = useCallback((kind: "practice" | "main", from: number, fixationMs: number) => {
        stopPairs()
        const total = kind === "practice" ? RIF_STRUCTURE.PRACTICE_PAIRS : RIF_STRUCTURE.STUDY_PAIRS
        const events = rifScheduleFrom(total, from, fixationMs)
        const run: PairRun = { kind, events, start: performance.now(), position: 0, timer: 0 }
        pairRef.current = run
        if (events[0].step === "end") {
            pairsEnded(run)
            return
        }
        if (kind === "main" && events[0].step === "pair") reportTaskProgress(events[0].index, PROGRESS_TOTAL)
        setPairView({ kind, step: events[0].step, index: events[0].index })
        go(kind === "practice" ? "PRACTICE_PAIRS" : "STUDY")
        run.timer = window.setTimeout(() => advanceRef.current(), Math.max(0, events[1].at))
    }, [go, pairsEnded, stopPairs])

    // the first frame of every study pair and blank: the measured durations and the onset drift
    useLayoutEffect(() => {
        if (phase !== "STUDY" || !pairView || pairView.kind !== "main") return
        const run = pairRef.current
        if (!run || run.kind !== "main") return
        const event = run.events[run.position]
        if (!event || event.index !== pairView.index || event.step !== pairView.step || (event.step !== "pair" && event.step !== "blank")) return
        const frame = requestAnimationFrame((timestamp) => {
            const timing = pairTimingRef.current
            if (event.step === "pair") {
                timing.onsets[event.index] = timestamp
                timing.drift = Math.max(timing.drift, Math.abs(timestamp - (run.start + event.at)))
            } else {
                timing.blanks[event.index] = timestamp
            }
        })
        return () => cancelAnimationFrame(frame)
    }, [pairView, phase])

    useEffect(() => stopPairs, [stopPairs])

    // --- the questions (sample questions, interim quiz, final quiz) ----------------------------

    const clearQuizTimer = useCallback(() => {
        const quiz = quizRef.current
        if (quiz) window.clearTimeout(quiz.timer)
    }, [])

    const showQuiz = useCallback((quiz: QuizRun, feedback: { correct: boolean; word: string } | null = null) => {
        setQuizView({ kind: quiz.kind, index: quiz.index, stage: quiz.stage, feedback })
    }, [])

    // the cue of the current question; a dialog opened meanwhile holds it back
    const showCue = useCallback(() => {
        const quiz = quizRef.current
        if (!quiz || (quiz.stage !== "gap" && quiz.stage !== "fixation")) return
        if (trialEnded()) {
            closeField()
            quiz.stage = "held"
            showQuiz(quiz)
            go(QUIZ_PHASES[quiz.kind].held)
            return
        }
        quiz.stage = "cue"
        showQuiz(quiz)
    }, [closeField, go, showQuiz, trialEnded])

    // a question begins with the empty cue area (the field stays focused but closed)
    const startQuestion = useCallback((kind: QuizKind, index: number) => {
        clearQuizTimer()
        const quiz: QuizRun = { kind, index, stage: "gap", timer: 0 }
        quizRef.current = quiz
        closeField()
        showQuiz(quiz)
        quiz.timer = window.setTimeout(showCue, RIF_TIMING.GAP_MS)
    }, [clearQuizTimer, closeField, showCue, showQuiz])

    const endQuiz = useCallback((kind: QuizKind) => {
        clearQuizTimer()
        closeField()
        quizRef.current = null
        if (kind === "practice") {
            // the frame's practice label goes off now
            reportPracticeEnded()
            go("STUDY_INTRO")
            trialEnded()
            return
        }
        if (kind === "interim") {
            go("DIGITS_INTRO")
            trialEnded()
            return
        }
        reportTaskProgress(PROGRESS_TOTAL, PROGRESS_TOTAL)
        wakeLock.release()
        go("DONE")
    }, [clearQuizTimer, closeField, go, trialEnded, wakeLock])

    // the next question, or the next screen; "End task" requested during a
    // question opens its dialog now and holds the next one back
    const nextQuestion = useCallback((kind: QuizKind, index: number) => {
        if (index >= quizzes[kind].length) {
            endQuiz(kind)
            return
        }
        if (trialEnded()) {
            clearQuizTimer()
            closeField()
            const quiz: QuizRun = { kind, index, stage: "held", timer: 0 }
            quizRef.current = quiz
            showQuiz(quiz)
            go(QUIZ_PHASES[kind].held)
            return
        }
        startQuestion(kind, index)
    }, [clearQuizTimer, closeField, endQuiz, go, quizzes, showQuiz, startQuestion, trialEnded])

    // a hidden page during a question or its gap: the practice repeats the
    // sample question; the quizzes mark it technical (h) and go on after a
    // page. discarded: the gap input of an answer that arrived while the page
    // was hidden (the field's own count has started again by then); after the
    // page's hidden event the field keeps its count for the next question
    const interruptQuiz = useCallback((discarded = 0) => {
        const quiz = quizRef.current
        if (!quiz || (quiz.stage !== "gap" && quiz.stage !== "cue" && quiz.stage !== "fixation")) return
        clearQuizTimer()
        closeField()
        if (quiz.kind === "practice") {
            // the paused stage shows no cue (the question comes again after "Continue")
            quiz.stage = "interrupted"
            showQuiz(quiz)
            setPracticePause("question")
            trialEnded()
            go("PRACTICE_PAUSED")
            return
        }
        const question = quizzes[quiz.kind][quiz.index]
        recordsRef.current = [...recordsRef.current, rifTechnicalRecord({ kind: quiz.kind, index: quiz.index + 1, itemId: question.itemId, block: question.block }, discarded)]
        if (quiz.kind === "interim" && !endRef.current.studyInterrupted) endRef.current = { ...endRef.current, studyInterrupted: true, interruptPhase: "interim" }
        quiz.stage = "interrupted"
        showQuiz(quiz)
        trialEnded()
        go(QUIZ_PHASES[quiz.kind].interrupted)
    }, [clearQuizTimer, closeField, go, quizzes, showQuiz, trialEnded])

    // one answer of the field (once per question); a record that arrives
    // while the page is hidden (the limit's timer can fire before the
    // visibilitychange handler) counts as the hidden page (Lane C contract),
    // and the input it carried from the gap stays counted
    const handleAnswer = useCallback((record: CuedRecallRecord) => {
        const quiz = quizRef.current
        if (!quiz || quiz.stage !== "cue") return
        const question = quizzes[quiz.kind][quiz.index]
        if (!question) return
        if (document.hidden) {
            interruptQuiz(record.discarded)
            return
        }
        // the code only; the typed text is never kept
        const code = scoreCuedAnswer(record, question.options)
        if (quiz.kind === "practice") {
            const codes = [...endRef.current.practiceCodes]
            codes[quiz.index] = code
            endRef.current = { ...endRef.current, practiceCodes: codes }
            quiz.stage = "feedback"
            showQuiz(quiz, { correct: isRecalledCode(code), word: question.word })
            quiz.timer = window.setTimeout(() => {
                if (quizRef.current !== quiz) return
                nextQuestion("practice", quiz.index + 1)
            }, RIF_TIMING.PRACTICE_FEEDBACK_MS)
            return
        }
        // the code, the time (floored to whole ms, at most the limit), how the
        // question ended, a remainder and the discarded gap input; never the text
        recordsRef.current = [...recordsRef.current, rifAnsweredRecord({ kind: quiz.kind, index: quiz.index + 1, itemId: question.itemId, block: question.block }, code, record, QUIZ_LIMITS[quiz.kind])]
        const done = quiz.kind === "interim" ? RIF_STRUCTURE.STUDY_PAIRS + quiz.index + 1 : RIF_STRUCTURE.STUDY_PAIRS + RIF_STRUCTURE.INTERIM_QUESTIONS + DIGITS.length + quiz.index + 1
        reportTaskProgress(done, PROGRESS_TOTAL)
        if (quiz.index + 1 >= quizzes[quiz.kind].length) {
            // the last question: the phase ends, and its field leaves the page,
            // right after this answer rather than inside it (a press on "Next"
            // is the click of its form's submit button, and the browser's own
            // submit step after the click needs the form on the page)
            quiz.stage = "ended"
            quiz.timer = window.setTimeout(() => {
                if (quizRef.current === quiz) endQuiz(quiz.kind)
            }, 0)
            return
        }
        nextQuestion(quiz.kind, quiz.index + 1)
    }, [endQuiz, interruptQuiz, nextQuestion, quizzes, showQuiz])
    useEffect(() => {
        answerRef.current = handleAnswer
    }, [handleAnswer])

    // the cue's first frame opens the field (the start of the answer time)
    useLayoutEffect(() => {
        if (!quizView || quizView.stage !== "cue") return
        const quiz = quizRef.current
        if (!quiz || quiz.kind !== quizView.kind || quiz.index !== quizView.index || quiz.stage !== "cue") return
        const frame = requestAnimationFrame((timestamp) => {
            if (quizRef.current !== quiz || quiz.stage !== "cue") return
            openField(timestamp, { refocus: true })
        })
        return () => cancelAnimationFrame(frame)
    }, [openField, quizView])

    // a quiz phase begins inside the click (or key) handler: the field is
    // mounted and focused synchronously (iOS opens the keyboard only then)
    const beginQuiz = useCallback((kind: QuizKind, index: number) => {
        flushSync(() => {
            setPracticePause(null)
            const quiz: QuizRun = { kind, index, stage: "gap", timer: 0 }
            quizRef.current = quiz
            showQuiz(quiz)
            go(QUIZ_PHASES[kind].run)
        })
        focusField()
        startQuestion(kind, index)
    }, [focusField, go, showQuiz, startQuestion])

    // "Continue task" on a held quiz: a 1-s fixation, then the cue
    const resumeQuiz = useCallback(() => {
        const quiz = quizRef.current
        if (!quiz || quiz.stage !== "held") return
        quiz.stage = "fixation"
        showQuiz(quiz)
        go(QUIZ_PHASES[quiz.kind].run)
        quiz.timer = window.setTimeout(showCue, RIF_TIMING.FIXATION_MS)
    }, [go, showCue, showQuiz])

    useEffect(() => clearQuizTimer, [clearQuizTimer])

    // --- the digits: 10 x 3 s on one schedule --------------------------------------------------

    const onDigitAnswer = useCallback((fieldIndex: number, _method: unknown, _stamp: number, rtMs: number) => {
        if (phaseRef.current !== "DIGITS") return
        const digits = digitsRef.current
        const index = digits.index
        if (index < 0 || index >= DIGITS.length || digits.answers[index].response !== null) return
        const response = PARITY_OF_FIELD[fieldIndex] ?? null
        digits.answers[index] = { response, rtMs: Math.max(0, Math.round(rtMs)) }
        setDigitChoice(response)
    }, [])
    const fields = useResponseFields({ keys: FIELD_KEYS, keyMode: "physicalAlso", keyGuard, onAnswer: onDigitAnswer })
    const { open: openDigitFields, close: closeDigitFields } = fields

    // the digits from `from` on, one schedule; after "Continue task" a 1-s fixation first
    const startDigits = useCallback((from: number, fixationMs: number) => {
        const digits = digitsRef.current
        digits.started = true
        digits.fixationUntil = performance.now() + fixationMs
        digits.base = digits.fixationUntil - from * RIF_TIMING.DIGIT_MS
        digits.index = -1
        setDigitView(fixationMs > 0 ? { index: -1 } : null)
        setDigitChoice(null)
        go("DIGITS")
    }, [go])

    useEffect(() => {
        if (phase !== "DIGITS") return
        const digits = digitsRef.current
        const step = () => {
            if (phaseRef.current !== "DIGITS") return
            const now = performance.now()
            const elapsed = now - digits.base
            const index = now < digits.fixationUntil ? -1 : Math.floor(elapsed / RIF_TIMING.DIGIT_MS)
            if (index !== digits.index) {
                const ended = digits.index >= 0
                if (ended) closeDigitFields()
                // a digit ended: "End task" requested during it opens its dialog now
                if (ended && index < DIGITS.length && trialEnded()) {
                    digits.resume = Math.min(DIGITS.length, index)
                    go("DIGITS_HELD")
                    return
                }
                if (index >= DIGITS.length) {
                    digits.index = DIGITS.length
                    reportTaskProgress(RIF_STRUCTURE.STUDY_PAIRS + RIF_STRUCTURE.INTERIM_QUESTIONS + DIGITS.length, PROGRESS_TOTAL)
                    go("TEST_INTRO")
                    trialEnded()
                    return
                }
                digits.index = index
                setDigitView({ index })
                setDigitChoice(index >= 0 ? digits.answers[index].response : null)
                if (index >= 0) reportTaskProgress(RIF_STRUCTURE.STUDY_PAIRS + RIF_STRUCTURE.INTERIM_QUESTIONS + index, PROGRESS_TOTAL)
            }
            const nextAt = index < 0 ? digits.fixationUntil : digits.base + (index + 1) * RIF_TIMING.DIGIT_MS
            digits.timer = window.setTimeout(step, Math.max(0, nextAt - now))
        }
        step()
        return () => window.clearTimeout(digits.timer)
    }, [closeDigitFields, go, phase, trialEnded])

    // the digit's first frame opens the two fields for its 3 s
    useLayoutEffect(() => {
        if (phase !== "DIGITS" || !digitView || digitView.index < 0) return
        const index = digitView.index
        const frame = requestAnimationFrame((timestamp) => {
            if (phaseRef.current !== "DIGITS" || digitsRef.current.index !== index) return
            openDigitFields(timestamp, { closesAt: timestamp + RIF_TIMING.DIGIT_MS })
        })
        return () => cancelAnimationFrame(frame)
    }, [digitView, openDigitFields, phase])

    // --- hidden page and window blur ----------------------------------------------------------

    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) {
                // back in front: the browser dropped the lock of the hidden page
                wakeLock.renew()
                return
            }
            const now = phaseRef.current
            if (now === "COMPLETE") return
            endRef.current = { ...endRef.current, hiddenCount: endRef.current.hiddenCount + 1 }
            if (now === "PRACTICE_PAIRS") {
                // the pair on screen (in its blank: the pair before) comes
                // again; during the fixation after "Continue task" the pair it leads to
                const run = pairRef.current
                pausePracticePairs(run ? rifPracticePauseIndex(run.events, run.position, RIF_STRUCTURE.PRACTICE_PAIRS) : 0)
            } else if (now === "STUDY") {
                const run = pairRef.current
                if (run) interruptStudy(nextPairAfter(run, run.position))
            } else if (now === "PRACTICE_QUESTIONS" || now === "INTERIM" || now === "TEST") {
                // the feedback of a sample question: only counted
                interruptQuiz()
            }
            // screens, held phases and the digits: only counted
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target !== window) return
            if (phaseRef.current === "COMPLETE") return
            endRef.current = { ...endRef.current, blurCount: endRef.current.blurCount + 1 }
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
        }
    }, [interruptQuiz, interruptStudy, pausePracticePairs, wakeLock])
    // a runner that goes (the student leaves the page) lets the screen sleep
    useEffect(() => () => wakeLock.release(), [wakeLock])

    // --- keys: one window listener -------------------------------------------------------------

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            const now = phaseRef.current
            // only in the digit phase do keydowns go to the answer fields (they
            // prevent F and J, which must stay typeable in every question)
            if (now === "DIGITS") {
                fields.onKeyDown(event)
                if (SCROLL_KEYS.has(event.key) && !(event.target instanceof HTMLButtonElement)) event.preventDefault()
                return
            }
            // a keydown in the question field is the field's own (it asks the key guard itself)
            if (isCuedRecallTarget(event.target)) return
            if (event.ctrlKey || event.metaKey || event.altKey) return
            keyGuard.keyDown(event)
            if ((now === "STUDY" || now === "PRACTICE_PAIRS") && SCROLL_KEYS.has(event.key) && !(event.target instanceof HTMLButtonElement)) event.preventDefault()
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [fields, keyGuard])

    // --- the buttons of the screens ------------------------------------------------------------

    const onTryProcedure = () => {
        if (!isArmed() || document.hidden || fit.status !== "fits") return
        startedAtRef.current = performance.now()
        startPairs("practice", 0, 0)
    }
    const onSkip = () => {
        if (!isArmed()) return
        finish({ skipped: true })
    }
    const onContinuePractice = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        const quiz = quizRef.current
        if (practicePause === "question" && quiz) {
            beginQuiz("practice", quiz.index)
            return
        }
        setPracticePause(null)
        startPairs("practice", pairResumeRef.current, 0)
    }
    const onStartSamples = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        beginQuiz("practice", 0)
    }
    const onStartStudy = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        // from here on the run counts as started on this device
        setRepeatMarker(markerKey)
        endRef.current = { ...endRef.current, studyStarted: true }
        wakeLock.request()
        reportTaskProgress(0, PROGRESS_TOTAL)
        startPairs("main", 0, RIF_TIMING.FIXATION_MS)
    }
    const onContinueStudy = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        const from = pairResumeRef.current
        if (from >= RIF_STRUCTURE.STUDY_PAIRS) {
            reportTaskProgress(RIF_STRUCTURE.STUDY_PAIRS, PROGRESS_TOTAL)
            go("INTERIM_INTRO")
            return
        }
        startPairs("main", from, RIF_TIMING.FIXATION_MS)
    }
    const onStartInterim = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        beginQuiz("interim", 0)
    }
    const onStartDigits = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        startDigits(0, 0)
    }
    const onStartTest = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        beginQuiz("test", 0)
    }
    // "Continue" after a quiz interruption: the field takes the focus in the
    // click itself, then the next planned question
    const onContinueQuiz = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        const quiz = quizRef.current
        if (!quiz) return
        const next = quiz.index + 1
        if (next >= quizzes[quiz.kind].length) {
            endQuiz(quiz.kind)
            return
        }
        beginQuiz(quiz.kind, next)
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    // "End task": during a pair, a question (its cue or its feedback) or a
    // digit it waits for that element's end; in a gap and on screens it opens at once
    const endPhase = END_PHASES[phase] ?? null
    const onRequestEnd = () => {
        const now = phaseRef.current
        const named = END_PHASES[now]
        if (!named) return
        const stage = quizRef.current?.stage
        const inQuestion = (now === "PRACTICE_QUESTIONS" || now === "INTERIM" || now === "TEST") && (stage === "cue" || stage === "feedback")
        requestEnd(now === "PRACTICE_PAIRS" || now === "STUDY" || now === "DIGITS" || inQuestion, named)
    }
    const onCancelEnd = () => {
        cancelEnd()
        endRef.current = { ...endRef.current, endPauses: endRef.current.endPauses + 1 }
        const now = phaseRef.current
        // in a quiz phase the field takes the focus inside this click or key
        // handler (iOS keeps the keyboard open only then), and the dialog
        // leaves it there (returnFocusRef below, Lane C6)
        if (QUIZ_KIND_OF_PHASE[now]) focusField()
        if (now === "PRACTICE_PAIRS_HELD") startPairs("practice", pairResumeRef.current, RIF_TIMING.FIXATION_MS)
        else if (now === "STUDY_HELD") startPairs("main", pairResumeRef.current, RIF_TIMING.FIXATION_MS)
        else if (now === "DIGITS_HELD") startDigits(digitsRef.current.resume, RIF_TIMING.FIXATION_MS)
        else if (now === "PRACTICE_QUESTIONS_HELD" || now === "INTERIM_HELD" || now === "TEST_HELD") resumeQuiz()
    }
    const onConfirmEnd = () => {
        const current = endStateRef.current
        if (!current.open || current.confirmed) return
        confirmEnd()
        stopPairs()
        clearQuizTimer()
        closeField()
        window.clearTimeout(digitsRef.current.timer)
        closeDigitFields()
        finish({ aborted: true, abortPhase: (current.phase as RifAbortPhase | null) ?? END_PHASES[phaseRef.current] ?? null })
    }

    if (phase === "COMPLETE") return null

    const practice = phase === "PRACTICE_PAIRS" || phase === "PRACTICE_PAIRS_HELD" || phase === "PRACTICE_PAUSED" || phase === "PRACTICE_INTRO" || phase === "PRACTICE_QUESTIONS" || phase === "PRACTICE_QUESTIONS_HELD"
    const onPairs = phase === "PRACTICE_PAIRS" || phase === "STUDY" || phase === "PRACTICE_PAIRS_HELD" || phase === "STUDY_HELD"
    const pairsHeld = phase === "PRACTICE_PAIRS_HELD" || phase === "STUDY_HELD"
    const quizKind = QUIZ_KIND_OF_PHASE[phase] ?? (phase === "PRACTICE_PAUSED" && practicePause === "question" ? "practice" : null)
    const onQuiz = quizKind !== null && quizView !== null && quizView.kind === quizKind
    // an interruption page stands above the paused question: the stage (and
    // the field, which stays mounted for the phase) is dimmed and inert
    // meanwhile, so its closed field and its "Next" take no tap, click or Tab
    // (beginQuiz's flushSync lifts it before "Continue" focuses the field)
    const quizPaused = phase === "INTERIM_INTERRUPTED" || phase === "TEST_INTERRUPTED" || (phase === "PRACTICE_PAUSED" && practicePause === "question")
    const onDigits = phase === "DIGITS" || phase === "DIGITS_HELD"
    const dialogOpen = endTask.state.open
    const quizQuestion = onQuiz && quizView ? quizzes[quizView.kind][quizView.index] ?? null : null
    const showCueText = onQuiz && quizView?.stage === "cue" && quizQuestion !== null
    const pairItem = pairView && pairView.index >= 0 && (pairView.step === "pair")
        ? (pairView.kind === "practice"
            ? { category: material.practice.category, word: material.practice.words[pairView.index] }
            : { category: plan.study[pairView.index]?.category.label ?? "", word: plan.study[pairView.index]?.word ?? "" })
        : null

    // the progress line above the stage
    const progress = (() => {
        if (phase === "PRACTICE_PAIRS" || phase === "PRACTICE_PAIRS_HELD") {
            return <><span>Practice · Pair </span>{Math.max(0, pairView?.index ?? 0) + 1}<span> of 2</span></>
        }
        if (phase === "STUDY" || phase === "STUDY_HELD") {
            if (!pairView || pairView.index < 0) return null
            return <><span>Pair </span>{pairView.index + 1}<span> of 24</span></>
        }
        if (onQuiz && quizView) {
            const number = quizView.index + 1
            if (quizView.kind === "practice") return <><span>Practice · Question </span>{number}<span> of 2</span></>
            if (quizView.kind === "interim") return <><span>Question </span>{number}<span> of 18</span></>
            return <><span>Question </span>{number}<span> of 24</span></>
        }
        if (phase === "DIGITS" && digitView && digitView.index >= 0) return <><span>Digit </span>{digitView.index + 1}<span> of 10</span></>
        return null
    })()

    const screen = (key: string, body: React.ReactNode, button: { label: React.ReactNode; onClick: () => void; data: string } | null) => (
        <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-rif-screen={key}>
            {body}
            {button && !dialogOpen && <Button ref={screenButtonRef} size="lg" className="h-auto min-h-12 whitespace-normal py-2 text-balance" onKeyDown={ignoreRepeat} onClick={button.onClick} data-rif-button={button.data}>{button.label}</Button>}
        </div>
    )

    return (
        // below 640 px the runner takes the padding of the task page back
        // (28 px each side), so a 320 px phone still offers a stage of 288 px
        // (taskRoom.ts STAGE_CHROME; the stage itself is the runner's width)
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-2xl flex-col items-center gap-3 pb-16 sm:mx-0 sm:w-full sm:pb-6"
            data-rif-phase={phase}
            data-rif-language={language}
            data-rif-version={listVersion}
            data-rif-seed={seed}
            data-rif-fit={fit.status}
            data-rif-repeat={repeat ? "true" : undefined}
        >
            {practice && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-rif-start-screen="">
                    <h2 className="text-lg font-bold">Categories and examples</h2>
                    {/* the specification's intro (German verbatim, lower-case du) */}
                    <p className="text-base leading-relaxed">You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.</p>
                    {/* a stage too small replaces only the start: the skip needs no stage */}
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "fits"} onKeyDown={ignoreRepeat} onClick={onTryProcedure} data-rif-button="try">Try the procedure</Button>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-rif-button="skip">Skip task</Button>
                    </div>
                </div>
            )}

            {phase === "PRACTICE_PAUSED" && screen("practicePaused", <p role="status" className="text-lg font-semibold">The practice was paused. Continue when you are ready.</p>, { label: <span>Continue</span>, onClick: onContinuePractice, data: "continuePractice" })}
            {phase === "PRACTICE_INTRO" && screen("practiceIntro", <p className="text-lg font-semibold">Now two sample questions. Type the whole word and press Enter or “Next”.</p>, { label: <span>Start the sample questions</span>, onClick: onStartSamples, data: "startSamples" })}
            {phase === "STUDY_INTRO" && screen("studyIntro", <p className="text-lg font-semibold">You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.</p>, { label: <span>Start the pairs</span>, onClick: onStartStudy, data: "startStudy" })}
            {phase === "STUDY_INTERRUPTED" && screen("studyInterrupted", <p role="alert" className="text-lg font-semibold">The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.</p>, { label: <span>Continue</span>, onClick: onContinueStudy, data: "continueStudy" })}
            {phase === "INTERIM_INTRO" && screen("interimIntro", <p className="text-lg font-semibold">Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.</p>, { label: <span>Start the questions</span>, onClick: onStartInterim, data: "startInterim" })}
            {phase === "INTERIM_INTERRUPTED" && screen("interimInterrupted", <p role="alert" className="text-lg font-semibold">The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.</p>, { label: <span>Continue</span>, onClick: onContinueQuiz, data: "continueInterim" })}
            {phase === "DIGITS_INTRO" && screen("digitsIntro", <p className="text-lg font-semibold">A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.</p>, { label: <span>Start the digits</span>, onClick: onStartDigits, data: "startDigits" })}
            {phase === "TEST_INTRO" && screen("testIntro", <p className="text-lg font-semibold">Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.</p>, { label: <span>Start the final questions</span>, onClick: onStartTest, data: "startTest" })}
            {phase === "TEST_INTERRUPTED" && screen("testInterrupted", <p role="alert" className="text-lg font-semibold">The page was in the background. This question does not count. The next question follows.</p>, { label: <span>Continue</span>, onClick: onContinueQuiz, data: "continueTest" })}
            {phase === "DONE" && <p role="status" className="px-2 text-center text-lg font-semibold" data-rif-done="">Done. Your answers are saved.</p>}

            {(onPairs || onQuiz || onDigits) && (
                <div ref={stageBlockRef} className={cn("flex w-full flex-col items-center gap-2 [container-type:inline-size]", quizPaused && "opacity-40")} style={{ maxWidth: `${RIF_STAGE.MAX_WIDTH_PX}px` }} inert={quizPaused || undefined} data-rif-stage-block="" data-rif-paused={quizPaused ? "true" : undefined}>
                    {/* the progress line above the stage */}
                    <div aria-live="polite" className="h-5 self-start text-left font-medium text-foreground/80" style={{ fontSize: `${RIF_STAGE.PROGRESS_PX}px` }} data-rif-progress="">{progress}</div>
                    <div className={STAGE_CLASS} style={STAGE_STYLE} data-rif-stage="">
                        {onPairs && (
                            // the pair in two lines, centred; read as "OBST, Pfirsich"
                            <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center" aria-live="polite" data-rif-pair-area="" data-rif-step={pairsHeld ? "held" : pairView?.step}>
                                {!pairsHeld && pairView?.step === "fixation" && <span aria-hidden="true" className="text-base font-semibold" data-rif-fixation="">+</span>}
                                {!pairsHeld && pairItem && (
                                    <>
                                        <span lang={language} className={CATEGORY_CLASS} style={CATEGORY_STYLE} data-rif-pair-category={pairItem.category}>{pairItem.category}</span>
                                        <span className="sr-only">, </span>
                                        <span lang={language} className={WORD_CLASS} style={WORD_STYLE} data-rif-pair-word={pairItem.word} data-rif-pair-index={(pairView?.index ?? 0) + 1}>{pairItem.word}</span>
                                    </>
                                )}
                            </div>
                        )}

                        {onQuiz && quizView && (
                            // the cue at the top of the stage, so it stays above an on-screen keyboard
                            <div className="flex w-full flex-col gap-2" data-rif-quiz={quizView.kind} data-rif-quiz-stage={quizView.stage} data-rif-question={quizView.index + 1} data-rif-item={quizQuestion?.itemId}>
                                <div className="flex h-7 items-center" data-rif-cue-line="">
                                    {showCueText && quizQuestion && (
                                        <span lang={language} className={CATEGORY_CLASS} style={CATEGORY_STYLE} data-rif-cue-category={quizQuestion.category}>
                                            {quizQuestion.category}
                                        </span>
                                    )}
                                    {quizView.stage === "fixation" && <span aria-hidden="true" className="text-base font-semibold" data-rif-fixation="">+</span>}
                                    {quizView.stage === "feedback" && quizView.feedback && (
                                        <span role="status" className="text-base font-semibold" data-rif-feedback={quizView.feedback.correct ? "correct" : "wrong"}>
                                            {quizView.feedback.correct ? <span>Correct.</span> : <><span>The word was: </span><span lang={language}>{quizView.feedback.word}</span><span>.</span></>}
                                        </span>
                                    )}
                                </div>
                                {/* the field's name, the cue in words: "OBST, word begins with P"
                                    (one element, so no space comes before the comma; hidden from
                                    the reading order, which has the cue itself, but still the name) */}
                                <span id="rif-cue-name" className="sr-only" aria-hidden="true" data-rif-cue-name="">
                                    {showCueText && quizQuestion && <><span lang={language}>{quizQuestion.category}</span><span>, </span><span>word begins with</span>{" "}<span lang={language}>{quizQuestion.stem}</span></>}
                                </span>
                                {/* the shared field (one element for the whole phase): the stem
                                    directly before it in a slot of one width for the phase (its
                                    widest stem), "Next" beside it, the quiet time bar under it */}
                                <CuedRecallField
                                    recall={field}
                                    labelledBy="rif-cue-name"
                                    stem={
                                        <span lang={language} className={STEM_SLOT_CLASS} style={STEM_STYLE} data-rif-stem-slot="">
                                            {quizStems[quizView.kind].map((stem) => <span key={stem} aria-hidden="true" className={cn(STEM_CELL_CLASS, "invisible")}>{stem}</span>)}
                                            <span lang={language} className={STEM_CELL_CLASS} data-rif-stem="">{showCueText && quizQuestion ? quizQuestion.stem : ""}</span>
                                        </span>
                                    }
                                    nextLabel={<span>Next</span>}
                                    status={{ severalWords: <span>Please type one word only.</span>, tooLong: <span>At most 40 characters.</span> }}
                                    showTimeBar
                                    inputClassName={FIELD_INPUT_CLASS}
                                />
                                {quizView.kind === "practice" && <p className="text-sm text-[#404040]" data-rif-practice-hint="">Nothing comes to mind? Just press “Next”.</p>}
                            </div>
                        )}

                        {onDigits && (
                            <div className="flex flex-1 flex-col items-center gap-3" data-rif-digits="">
                                <div className="flex h-7 items-center text-base font-semibold"><span>Even or odd?</span></div>
                                <div className="flex h-16 items-center justify-center" data-rif-digit-box="">
                                    {phase === "DIGITS" && digitView && digitView.index < 0 && <span aria-hidden="true" className="text-base font-semibold" data-rif-fixation="">+</span>}
                                    {phase === "DIGITS" && digitView && digitView.index >= 0 && <span className="font-sans text-5xl font-semibold leading-none" data-rif-digit={DIGITS[digitView.index]} data-rif-digit-index={digitView.index + 1}>{DIGITS[digitView.index]}</span>}
                                </div>
                                <div className={cn("grid w-[300px] max-w-full grid-cols-2 gap-3", phase !== "DIGITS" && "invisible")} aria-hidden={phase === "DIGITS" ? undefined : true}>
                                    <ResponseField {...fields.fieldProps(0)} label={<span>even</span>} keyHint={keyLabel(FIELD_KEYS[0][0])} showKeyHint={keyboardLikely} highlighted={digitChoice === "even"} data-rif-parity="even" />
                                    <ResponseField {...fields.fieldProps(1)} label={<span>odd</span>} keyHint={keyLabel(FIELD_KEYS[1][0])} showKeyHint={keyboardLikely} highlighted={digitChoice === "odd"} data-rif-parity="odd" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* "End task" below the stage and the answer fields from the practice on;
                after "Continue task" the focus goes back to the question field
                (returnFocusRef, Lane C6); outside the question phases the field is not
                mounted, the ref is empty and the control falls back to its own button */}
            <EndTaskControl
                hidden={endPhase === null}
                label={<span>End task</span>}
                question={<span>End the task now? Your answers so far will then not be analysed.</span>}
                continueLabel={<span>Continue task</span>}
                confirmLabel={<span>End task</span>}
                pendingNote={<span>The task stops after the current pair, question or digit.</span>}
                state={endTask.state}
                onRequest={onRequestEnd}
                onCancel={onCancelEnd}
                onConfirm={onConfirmEnd}
                armMs={RIF_TIMING.ARM_MS}
                keyGuard={keyGuard}
                returnFocusRef={fieldInputRef}
            />

            {/* the fit check measures this box: the stage's width up to 560 px, no height */}
            {phase === "START" && (
                <div ref={probeRef} aria-hidden="true" className="invisible relative h-0 w-full overflow-hidden" style={{ maxWidth: `${RIF_STAGE.MAX_WIDTH_PX}px` }} data-rif-probe="" />
            )}
        </div>
    )
}

// --- summary ---------------------------------------------------------------------------------

function formatNumber(value: number, locale: string, digits = 1): string {
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: digits }).format(value)
}

// a sign only on a value that does not round to zero
function signedPoints(value: number, locale: string): string {
    const rounded = Number(value.toFixed(1))
    if (rounded === 0) return formatNumber(0, locale)
    return `${rounded > 0 ? "+" : "−"}${formatNumber(Math.abs(rounded), locale)}`
}

// k of n recalled of a condition (n valid questions)
function recalledOf(share: number | null, valid: number): number | null {
    return share === null || valid <= 0 ? null : Math.round((share / 100) * valid)
}

const ConditionTile = ({ label, share, valid, locale }: { label: string; share: number | null; valid: number; locale: string }) => {
    const recalled = recalledOf(share, valid)
    return (
        <SummaryTile
            label={label}
            value={share === null ? NO_VALUE : formatNumber(share, locale)}
            unit="%"
            preserveCase
            sub={recalled === null ? undefined : <span><span>{recalled}</span><span> of </span><span>{valid}</span></span>}
        />
    )
}

const DifferenceLine = ({ kind, value, locale }: { kind: "rif" | "facilitation"; value: number | null; locale: string }) => (
    <p className="text-sm leading-relaxed text-foreground/85" data-rif-personal={kind} data-rif-personal-value={value ?? ""}>
        {kind === "rif" ? <span>Your difference Nrp− minus Rp−: </span> : <span>Your practice benefit Rp+ minus Nrp+: </span>}
        {value === null ? <span>cannot be determined</span> : <><strong className="tabular-nums">{signedPoints(value, locale)}</strong><span> points</span></>}
        {"."}
    </p>
)

const SummaryComp = ({ summary }: { summary: RifSummary; shared?: boolean }) => {
    const locale = useLocale()
    // the specification's glossary term rifBaseline: shown here, after the
    // reveal (on /try at once), and not in the result page's glossary, which
    // is open while the result is held
    const tBaseline = useTranslations("pages.result.glossary.rifBaseline")
    const solo = useSoloRun()
    const language: RifLanguage = isRifLanguage(summary.language) ? summary.language : "de"
    const material = RIF_MATERIALS[language]
    const listVersion = isRifListVersion(summary.listVersion) ? summary.listVersion : null
    const practised = listVersion ? material.categories.filter((category) => rifHalfOf(category.index) === listVersion[0]) : []
    const reason = rifExclusionReason(summary as unknown as Record<string, unknown>)

    if (summary.skipped) return <p className="text-sm font-medium leading-relaxed text-foreground" data-rif-personal="skipped">You skipped the task.</p>
    if (summary.aborted) return <p className="text-sm font-medium leading-relaxed text-foreground" data-rif-personal="aborted">You ended the task early. No result was computed.</p>

    return (
        <div className="space-y-4">
            <SummaryGrid>
                <ConditionTile label="Practised words (Rp+)" share={summary.rpPlusPct} valid={summary.validRpPlus} locale={locale} />
                <ConditionTile label="Comparison words for Rp+ (Nrp+)" share={summary.nrpPlusPct} valid={summary.validNrpPlus} locale={locale} />
                <ConditionTile label="Unpractised words from practised categories (Rp−)" share={summary.rpMinusPct} valid={summary.validRpMinus} locale={locale} />
                <ConditionTile label="Comparison words for Rp− (Nrp−)" share={summary.nrpMinusPct} valid={summary.validNrpMinus} locale={locale} />
            </SummaryGrid>
            <DifferenceLine kind="rif" value={summary.rifPoints} locale={locale} />
            <DifferenceLine kind="facilitation" value={summary.facilitationPoints} locale={locale} />
            {practised.length > 0 && (
                <p className="text-sm leading-relaxed text-foreground/85" data-rif-personal="version" data-rif-version={listVersion ?? ""}>
                    <span>In the first questions you practised words from: </span>
                    {practised.map((category, index) => (
                        <React.Fragment key={category.index}>
                            {index > 0 && ", "}
                            <span lang={language} className="font-semibold">{category.label}</span>
                        </React.Fragment>
                    ))}
                    {"."}
                </p>
            )}
            <p className="text-sm leading-relaxed text-foreground/85" data-rif-personal="uncertainty">With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.</p>
            {reason !== null && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-rif-personal="notInComparison" data-rif-reason={reason}>
                    {reason === "repeat" && <span>Your run is not in the class comparison because it repeats an earlier start on this device.</span>}
                    {reason === "interrupted" && (summary.interruptPhase === "interim"
                        ? <span>Your run is not in the class comparison because the first questions were interrupted.</span>
                        : <span>Your run is not in the class comparison because the pairs were interrupted.</span>)}
                    {reason === "interimEmpty" && <span>Your run is not in the class comparison because the first questions have no answer.</span>}
                    {reason === "testEmpty" && <span>Your run is not in the class comparison because the final questions have no answer.</span>}
                    {reason === "tooFewValid" && <span>Your run is not in the class comparison because too few questions were valid.</span>}
                    {reason === "oldMaterial" && <span>Your run is not in the class comparison because it used an earlier word list.</span>}
                </p>
            )}
            {/* the debriefing: nothing was concealed, but the plan was not announced */}
            <p className="text-sm leading-relaxed text-foreground/85" data-rif-debriefing={solo ? "try" : "session"}>
                {solo
                    ? <span>Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.</span>
                    : <span>Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.</span>}
            </p>
            <dl className="text-sm leading-relaxed text-foreground/85" data-rif-terms="">
                <dt className="font-medium text-foreground">{tBaseline("term")}</dt>
                <dd className="mt-0.5">{tBaseline("text")}</dd>
            </dl>
        </div>
    )
}

// the projector's panel after the reveal: the six categories with their four
// words by half and set for every material language with counted runs that
// reached the study (Lane Q2 panel data), before any run the interface
// language; the words of the runs' material version (a session of 1.0 its
// retired lists, the current lists whenever a current run is there); no
// answers, no shares
const WordMaterialPanelComp = ({ data }: ProjectorPanelProps) => {
    const locale = useMaterialLocale("retrieval_induced_forgetting")
    const fromData = Array.isArray(data?.languages) ? (data.languages as unknown[]).filter(isRifLanguage) : []
    const languages: RifLanguage[] = fromData.length > 0 ? fromData : [rifLanguageOf(locale)]
    const versions: unknown[] = Array.isArray(data?.materialVersions) ? data.materialVersions : []
    const both = languages.length > 1
    return (
        <div className="space-y-4" data-rif-panel={languages.join(" ")}>
            <div className={cn(both ? "grid grid-cols-2 gap-x-[3vmin] gap-y-6" : "space-y-6")}>
                {languages.map((language) => {
                    const material = rifPanelMaterial(language, versions)
                    const byHalf = (["A", "B"] as const).map((half) => ({ half, categories: material.categories.filter((category) => category.half === half) }))
                    return (
                        <section key={language} className={cn("min-w-0 space-y-2", both && language !== languages[0] && "border-l border-slate-300 pl-[3vmin]")} data-rif-panel-language={language} data-rif-panel-version={material.materialVersion}>
                            {both && (
                                <h3 className="text-[clamp(1rem,2.2vmin,1.6rem)] font-bold">
                                    {language === "de" ? <span>German word material</span> : <span>English word material</span>}
                                </h3>
                            )}
                            <table className="w-full border-collapse text-left text-[clamp(0.9rem,1.9vmin,1.4rem)]">
                                <thead>
                                    <tr className="border-b border-slate-300">
                                        <th className="py-1 pr-3 font-semibold"><span>Half</span></th>
                                        <th className="py-1 pr-3 font-semibold"><span>Category</span></th>
                                        <th className="py-1 pr-3 font-semibold"><span>Set 1</span></th>
                                        <th className="py-1 font-semibold"><span>Set 2</span></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {byHalf.flatMap(({ half, categories }) => categories.map((category, index) => (
                                        <tr key={category.index} className={cn(index === 0 && "border-t border-slate-200")} data-rif-panel-category={category.index}>
                                            <td className="py-1 pr-3 align-top font-semibold">{index === 0 ? half : ""}</td>
                                            <td className="py-1 pr-3 align-top"><span lang={language} className="font-semibold">{category.label}</span></td>
                                            {([1, 2] as const).map((set) => (
                                                <td key={set} className="py-1 pr-3 align-top">
                                                    {rifWordsOf(material, category, set).map((word, wordIndex) => (
                                                        <React.Fragment key={word}>
                                                            {wordIndex > 0 && ", "}
                                                            <span lang={language} data-rif-panel-word={word}>{word}</span>
                                                        </React.Fragment>
                                                    ))}
                                                </td>
                                            ))}
                                        </tr>
                                    )))}
                                </tbody>
                            </table>
                        </section>
                    )
                })}
            </div>
            <p className="text-[clamp(0.85rem,1.7vmin,1.25rem)] text-slate-700">The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).</p>
        </div>
    )
}

export const retrievalInducedForgettingTask: TaskNode<RetrievalInducedForgettingSettings, RifRecord, RifSummary> = {
    taskName: "retrieval_induced_forgetting",
    taskVersion: RETRIEVAL_INDUCED_FORGETTING_TASK_VERSION,
    displayName: "Categories and examples",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    ProjectorPanel: { label: "Show the word material", labelKey: "pages.instructorSession.projector.taskPanel.retrieval_induced_forgetting", title: "Word material", titleKey: "pages.instructorSession.projector.taskPanelTitle.retrieval_induced_forgetting", Component: WordMaterialPanelComp },
    computeSummary: (records) => computeRifSummary(records),
    validateConfig: () => ({})
}
