"use client"
// DRM: semantic lists and false recognition, shown to students as
// "Recognising Words" (v0.16.7). A practice first: the words "Ball" and
// "Tomate" (1200 ms each, 300 ms blank), then two practice decisions ("Ball"
// and "Tunnel", each at most 6 s, then 300 ms blank) with operating feedback
// only. Then two of the four theme lists of the page's language (German
// where it has none; drmMaterials.ts, frozen for the run; the pair,
// its order and the side of "Seen" from the server's balanced blocks): per
// list 1000 ms fixation and 12 words of 1200 ms with 300 ms blank on one
// fixed schedule from the start (render delays never add up), "Next list"
// for 3000 ms between them; then 5000 ms "Decide now for each word whether
// it appeared in the two lists." and 28 questions: 300 ms fixation, the word
// with "Seen" and "Not seen" for at most 6000 ms (10000 ms in the accessible
// mode), an answer ends the display at once, then 300 ms blank ("No answer
// recorded" after a timeout). No correctness feedback. Every study and test
// word in 32 CSS px, the same colour, weight and place.
//
// Interruptions: a hidden page or a window without focus during the study
// phase (from the first fixation to the last blank of list 2, "Next list"
// included) ends the run for good (the lists are never shown again; the
// summary is marked interrupted and stays out of the class figures). During
// a question (from its fixation to its answer or timeout) it voids that
// question, which is never shown again; a neutral page with Continue
// follows. In the practice and the transition it only pauses (a practice
// word or decision is shown again). The first study fixation marks the
// device for the session run: a later run there is a repeat
// (repeatMarker.ts), kept apart by the server. From "Start main task" to the
// end the screen stays on where the browser allows it (screenWakeLock.ts):
// the lists and the transition need no touch, and a phone that locked itself
// would end the run. The F / J hints follow useKeyboardLikely (the primary
// pointer or a first key press), so touchscreen laptops show them. Forms,
// records and scoring: drmLogic.ts; numbers: taskMetadata.ts (DRM_*).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { ShareBars } from "@/components/tasks/ShareBars"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import {
    buildDrmResolution,
    buildDrmTestForm,
    computeDrmSummary,
    drmAssignmentFrom,
    drmPracticeSchedule,
    drmStudySchedule,
    responseOfSide,
    sideForKey,
    studyListsOf,
    studyPhaseOf,
    wordsShownAt,
    type DrmEndRecord,
    type DrmInputMethod,
    type DrmInterruptReason,
    type DrmQuestionRecord,
    type DrmRecord,
    type DrmResolution,
    type DrmResponse,
    type DrmSeenSide,
    type DrmSide,
    type DrmStudyEvent,
    type DrmSummary,
    type DrmTestItem
} from "./drmLogic"
import { drmVariantFor, drmVariantOfVersion, type DrmMaterial } from "./drmMaterials"
import { materialLangTag } from "./material/resolve"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { NO_VALUE } from "./summaryFormat"
import { DRM_STRUCTURE, DRM_TASK_VERSION, DRM_TIMING, DRM_WORD_PX, validateDrmConfig, type DrmSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { numberTag, percentSuffix } from "../locale"
import { MaterialLanguageNotice } from "@/components/tasks/MaterialLanguageNotice"

// one font, weight and colour for every study and test word, in fixed CSS
// pixels that never follow the window
const WORD_CLASS = "whitespace-nowrap font-sans font-semibold leading-none text-slate-900"
const WORD_STYLE: React.CSSProperties = { fontSize: `${DRM_WORD_PX}px` }
// the stimulus box: the same place for every word, the fixation and the screens' sentences
const BOX_CLASS = "flex h-[132px] w-full max-w-[420px] items-center justify-center overflow-hidden rounded-3xl border border-slate-300 bg-white px-3 text-center text-slate-900 [forced-color-adjust:none]"
// the study progress units: two lists, then the 28 questions
const PROGRESS_TOTAL = DRM_STRUCTURE.LISTS + DRM_STRUCTURE.QUESTIONS
// keys that would scroll the page: never while words or questions are on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])

// the two practice decisions of the run's material
const practiceItemsOf = (material: DrmMaterial): ReadonlyArray<{ itemId: string; word: string; category: "practiceOld" | "practiceNew" }> => material.practice.test.map((item, index) => ({
    itemId: `P${index + 1}`,
    word: item.word,
    category: item.old ? "practiceOld" : "practiceNew"
}))

// "Seen" on the assigned side, the keys only where a keyboard is likely
const MappingLine = ({ seenSide, touch, className }: { seenSide: DrmSeenSide; touch: boolean; className?: string }) => (
    <p className={cn("text-base font-semibold", className)} data-drm-mapping={seenSide}>
        {touch
            ? seenSide === "left" ? "Seen: left button. Not seen: right button." : "Not seen: left button. Seen: right button."
            : seenSide === "left" ? "Seen: left button or F. Not seen: right button or J." : "Not seen: left button or F. Seen: right button or J."}
    </p>
)

const InstructionsComp = ({ config }: { config: DrmSettings }) => {
    const locale = useLocale()
    const accessible = validateDrmConfig(config).responseWindowS === 10
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Recognising Words</h3>
            {/* the specification's core text (German: its introduction, verbatim) */}
            <p>You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.</p>
            <p>
                <span>Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.</span>{" "}
                <span>{accessible ? "You have up to 10 seconds for each answer." : "You have up to 6 seconds for each answer."}</span>
            </p>
            <p>Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.</p>
            {/* the lists of the page's language; German (drm-de-own-v1) where it has none, with the notice */}
            <MaterialLanguageNotice task="drm_false_recognition" />
            <p className="mt-4 text-sm italic text-muted-foreground">2 practice words, then 2 lists of 12 words and 28 questions</p>
        </div>
    )
}

// --- runner ---------------------------------------------------------------------------

type Phase = "START" | "PRACTICE_STUDY" | "PRACTICE_QUESTION" | "PRACTICE_DONE" | "STUDY" | "TRANSITION" | "QUESTION" | "PAUSED" | "INTERRUPTED" | "THANKS" | "COMPLETE"
type QuestionStep = "fixation" | "word" | "blank"
// what Continue after a pause resumes
type PauseKind = "voided" | "between" | "transition" | "practiceStudy" | "practiceQuestion" | "practiceBetween"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_DONE", "PAUSED", "INTERRUPTED"])
// the phases a hidden page or a lost focus interrupts
const GUARDED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["PRACTICE_STUDY", "PRACTICE_QUESTION", "STUDY", "TRANSITION", "QUESTION"])

interface StudyRun {
    kind: "practice" | "main"
    events: DrmStudyEvent[]
    // performance.now() at the schedule's start
    start: number
    position: number
    timer: number
    // the measured (frame-stamped) onsets of the words and of their blanks
    wordOnsets: Array<number | null>
    blankOnsets: Array<number | null>
    drift: number
}

interface QuestionState {
    practice: boolean
    index: number
    step: QuestionStep
    timedOut: boolean
}

function inputMethodOf(pointerType: string): DrmInputMethod {
    if (pointerType === "touch") return "touch"
    if (pointerType === "pen") return "pen"
    return "mouse"
}

function pageHasFocus(): boolean {
    return typeof document.hasFocus === "function" ? document.hasFocus() : true
}

const RunnerComp = ({ config, assignment, runContext, onComplete }: {
    config: DrmSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: DrmRecord[]) => void
}) => {
    const locale = useLocale()
    // the F / J hints: a fine primary pointer or a key press (useKeyboardLikely)
    const keyboardLikely = useKeyboardLikely()
    const settings = useMemo(() => validateDrmConfig(config), [config])
    // the screen stays on from "Start main task" to the end (where allowed)
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))
    const windowMs = settings.responseWindowS * 1000
    // the themes, their order and the side of "Seen" the server assigned (a draw on /try); kept for the run
    const [design] = useState(() => drmAssignmentFrom(assignment))
    // the lists of the session's material language, else of the page's
    // language (German where it has none; v0.25), frozen for the run
    const materialLocale = useMaterialLocale("drm_false_recognition")
    const [variant] = useState(() => drmVariantFor(materialLocale))
    const material = variant.material
    const practiceItems = useMemo(() => practiceItemsOf(material), [material])
    // the 28 questions, frozen for the run
    const [form] = useState<DrmTestItem[]>(() => buildDrmTestForm(design, Math.random, material))
    const lists = useMemo(() => studyListsOf(design, material), [design, material])
    const markerKey = repeatMarkerKey("drm_false_recognition", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const keyGuard = useKeyPressGuard()

    const [phase, setPhase] = useState<Phase>("START")
    // the study event on screen (practice or main schedule)
    const [studyView, setStudyView] = useState<{ kind: "practice" | "main"; event: DrmStudyEvent; position: number } | null>(null)
    const [question, setQuestion] = useState<QuestionState>({ practice: true, index: 0, step: "word", timedOut: false })
    const [pause, setPause] = useState<PauseKind>("between")
    const [practiceAnswered, setPracticeAnswered] = useState(0)

    const recordsRef = useRef<DrmRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const studyRef = useRef<StudyRun | null>(null)
    const questionRef = useRef<QuestionState>({ practice: true, index: 0, step: "word", timedOut: false })
    // one answer per presentation
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    // the word's onset: performance.now() at the commit, then its first frame
    const onsetRef = useRef<number | null>(null)
    // the event time of the last answer: a practice decision ignores a press
    // within ARM_MS of it (the second press of a slow double click)
    const lastAnswerAtRef = useRef<number | null>(null)
    const armedAtRef = useRef(0)
    const pausesRef = useRef(0)
    const endRef = useRef<Pick<DrmEndRecord, "studyInterrupted" | "interruptReason" | "interruptPhase" | "wordsShown" | "studyWordMs" | "onsetDriftMs">>({
        studyInterrupted: false, interruptReason: null, interruptPhase: null, wordsShown: 0, studyWordMs: [], onsetDriftMs: null
    })
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: DrmInterruptReason) => void>(() => undefined)
    // the schedule's next step (kept current by an effect; the timers call it)
    const advanceRef = useRef<() => void>(() => undefined)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + DRM_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + DRM_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    // the screen's button takes the focus, so keyboard users press Enter
    useEffect(() => {
        if (ARMED_PHASES.has(phase)) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase])

    const setQuestionState = useCallback((next: QuestionState) => {
        questionRef.current = next
        setQuestion(next)
    }, [])

    // --- the end of the run ----------------------------------------------------------------

    const finish = useCallback(() => {
        wakeLock.release()
        const end: DrmEndRecord = {
            kind: "end",
            materialVersion: variant.version,
            themePair: design.themePair,
            studyOrder: design.studyOrder,
            seenSide: design.seenSide,
            responseWindowMs: windowMs,
            uiLanguage: locale,
            completed: recordsRef.current.filter((record) => record.kind === "question" && !record.isPractice).length === DRM_STRUCTURE.QUESTIONS,
            pauses: pausesRef.current,
            repeat,
            ...endRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [design, go, locale, repeat, variant.version, wakeLock, windowMs])

    // --- the study lists (practice and main) on one fixed schedule ---------------------------

    const stopStudy = useCallback(() => {
        const run = studyRef.current
        if (run) window.clearTimeout(run.timer)
    }, [])

    // the measured durations of the study words and the largest onset drift
    const keepStudyTiming = useCallback((run: StudyRun) => {
        const durations: number[] = []
        run.wordOnsets.forEach((onset, index) => {
            const blank = run.blankOnsets[index]
            if (typeof onset === "number" && typeof blank === "number") durations.push(Number((blank - onset).toFixed(1)))
        })
        endRef.current = { ...endRef.current, studyWordMs: durations, onsetDriftMs: Number(run.drift.toFixed(1)) }
    }, [])

    const startQuestion = useCallback((practice: boolean, index: number) => {
        presentationRef.current += 1
        onsetRef.current = null
        const next: QuestionState = { practice, index, step: practice ? "word" : "fixation", timedOut: false }
        setQuestionState(next)
        go(practice ? "PRACTICE_QUESTION" : "QUESTION")
        // a question that begins on a hidden page or without the focus is void (the main test)
        if (!practice && (document.hidden || !pageHasFocus())) interruptRef.current(document.hidden ? "hidden" : "blur")
    }, [go, setQuestionState])

    const advanceStudy = useCallback(() => {
        const run = studyRef.current
        if (!run) return
        const elapsed = performance.now() - run.start
        let position = run.position
        while (position + 1 < run.events.length && run.events[position + 1].at <= elapsed) position++
        if (position !== run.position) {
            const event = run.events[position]
            // a word that comes to a hidden page or a window without focus is
            // not seen: the run ends before it (the main lists)
            if (run.kind === "main" && event.step === "word" && (document.hidden || !pageHasFocus())) {
                interruptRef.current(document.hidden ? "hidden" : "blur")
                return
            }
            run.position = position
            if (event.step === "end") {
                if (run.kind === "practice") {
                    startQuestion(true, 0)
                } else {
                    keepStudyTiming(run)
                    endRef.current = { ...endRef.current, wordsShown: wordsShownAt(run.events, position) }
                    reportTaskProgress(DRM_STRUCTURE.LISTS, PROGRESS_TOTAL)
                    go("TRANSITION")
                }
                return
            }
            if (run.kind === "main" && event.step === "next") reportTaskProgress(1, PROGRESS_TOTAL)
            setStudyView({ kind: run.kind, event, position })
        }
        const nextEvent = run.events[position + 1]
        if (nextEvent) run.timer = window.setTimeout(() => advanceRef.current(), Math.max(0, nextEvent.at - (performance.now() - run.start)))
    }, [go, keepStudyTiming, startQuestion])
    useEffect(() => {
        advanceRef.current = advanceStudy
    }, [advanceStudy])

    const startStudy = useCallback((kind: "practice" | "main") => {
        stopStudy()
        const events = kind === "practice" ? drmPracticeSchedule() : drmStudySchedule()
        const words = events.filter((event) => event.step === "word").length
        const run: StudyRun = { kind, events, start: performance.now(), position: 0, timer: 0, wordOnsets: Array(words).fill(null), blankOnsets: Array(words).fill(null), drift: 0 }
        studyRef.current = run
        setStudyView({ kind, event: events[0], position: 0 })
        go(kind === "practice" ? "PRACTICE_STUDY" : "STUDY")
        run.timer = window.setTimeout(() => advanceRef.current(), Math.max(0, events[1].at))
    }, [go, stopStudy])

    // the first frame of every study word and blank: the measured durations
    useLayoutEffect(() => {
        if ((phase !== "STUDY" && phase !== "PRACTICE_STUDY") || !studyView) return
        const run = studyRef.current
        if (!run || run.kind !== studyView.kind) return
        const event = studyView.event
        if (event.step !== "word" && event.step !== "blank") return
        const slot = wordsShownAt(run.events, studyView.position) - 1
        const frame = requestAnimationFrame((timestamp) => {
            if (event.step === "word") {
                run.wordOnsets[slot] = timestamp
                run.drift = Math.max(run.drift, Math.abs(timestamp - (run.start + event.at)))
            } else {
                run.blankOnsets[slot] = timestamp
            }
        })
        return () => cancelAnimationFrame(frame)
    }, [phase, studyView])

    useEffect(() => stopStudy, [stopStudy])

    // --- the questions -------------------------------------------------------------------------

    const itemOf = useCallback((state: QuestionState) => (state.practice ? practiceItems[state.index] : form[state.index]), [form, practiceItems])

    const record = useCallback((state: QuestionState, outcome: DrmQuestionRecord["outcome"], response: DrmResponse | null, rtMs: number | null, inputMethod: DrmInputMethod | null, invalidReason: DrmInterruptReason | null) => {
        const item = itemOf(state)
        if (!item) return
        recordsRef.current = [...recordsRef.current, {
            kind: "question",
            isPractice: state.practice,
            order: state.index + 1,
            itemId: item.itemId,
            category: item.category,
            outcome,
            response,
            rtMs,
            inputMethod,
            invalidReason,
            timestampIso: new Date().toISOString()
        }]
        if (!state.practice) reportTaskProgress(DRM_STRUCTURE.LISTS + state.index + 1, PROGRESS_TOTAL)
    }, [itemOf])

    // an answer or the time limit ends the word at once; then the blank
    const finishQuestion = useCallback((outcome: "answer" | "timeout", response: DrmResponse | null, atMs: number | null, inputMethod: DrmInputMethod | null) => {
        const state = questionRef.current
        if (answeredRef.current === presentationRef.current || state.step !== "word") return
        // a press before the word's commit answers nothing (the word is not on screen yet)
        if (outcome === "answer" && onsetRef.current === null) return
        answeredRef.current = presentationRef.current
        const onset = onsetRef.current
        let rt = outcome === "answer" && onset !== null && atMs !== null ? Math.max(0, Math.round(atMs - onset)) : null
        let finalOutcome = outcome
        // an answer after the limit (a late event) is no answer
        if (rt !== null && rt > windowMs) {
            finalOutcome = "timeout"
            rt = null
        }
        record(state, finalOutcome, finalOutcome === "answer" ? response : null, rt, finalOutcome === "answer" ? inputMethod : null, null)
        if (finalOutcome === "answer") lastAnswerAtRef.current = atMs
        if (state.practice && finalOutcome === "answer") setPracticeAnswered((count) => count + 1)
        setQuestionState({ ...state, step: "blank", timedOut: finalOutcome === "timeout" })
    }, [record, setQuestionState, windowMs])

    // after the blank: the next question, the end of the practice, or the thanks
    const nextQuestion = useCallback(() => {
        const state = questionRef.current
        if (state.practice) {
            if (state.index + 1 < DRM_STRUCTURE.PRACTICE_QUESTIONS) {
                startQuestion(true, state.index + 1)
                return
            }
            // the frame's practice label goes off now
            reportPracticeEnded()
            go("PRACTICE_DONE")
            return
        }
        if (state.index + 1 < DRM_STRUCTURE.QUESTIONS) {
            startQuestion(false, state.index + 1)
            return
        }
        go("THANKS")
    }, [go, startQuestion])

    // the fixation, the time limit from the word's onset, the blank
    useEffect(() => {
        if (phase !== "QUESTION" && phase !== "PRACTICE_QUESTION") return
        if (question.step === "fixation") {
            const timer = window.setTimeout(() => {
                const state = questionRef.current
                if (phaseRef.current !== "QUESTION" || state.step !== "fixation") return
                setQuestionState({ ...state, step: "word" })
            }, DRM_TIMING.QUESTION_FIXATION_MS)
            return () => window.clearTimeout(timer)
        }
        if (question.step === "word") {
            let timer = 0
            const arm = () => {
                const onset = onsetRef.current ?? performance.now()
                const elapsed = performance.now() - onset
                if (elapsed >= windowMs) {
                    finishQuestion("timeout", null, null, null)
                    return
                }
                timer = window.setTimeout(arm, windowMs - elapsed)
            }
            arm()
            return () => window.clearTimeout(timer)
        }
        const timer = window.setTimeout(() => {
            if (questionRef.current.step === "blank" && (phaseRef.current === "QUESTION" || phaseRef.current === "PRACTICE_QUESTION")) nextQuestion()
        }, DRM_TIMING.QUESTION_BLANK_MS)
        return () => window.clearTimeout(timer)
    }, [finishQuestion, nextQuestion, phase, question, setQuestionState, windowMs])

    // the word's onset: the commit, then its first frame
    useLayoutEffect(() => {
        if ((phase !== "QUESTION" && phase !== "PRACTICE_QUESTION") || question.step !== "word") return
        onsetRef.current = performance.now()
        const presentation = presentationRef.current
        const frame = requestAnimationFrame((timestamp) => {
            if (presentationRef.current === presentation && answeredRef.current !== presentation) onsetRef.current = timestamp
        })
        return () => cancelAnimationFrame(frame)
    }, [phase, question])

    // the transition, then the first question; the thanks, then the end
    useEffect(() => {
        if (phase === "TRANSITION") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "TRANSITION") startQuestion(false, 0)
            }, DRM_TIMING.TRANSITION_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = window.setTimeout(finish, DRM_TIMING.THANKS_MS)
            return () => window.clearTimeout(timer)
        }
    }, [finish, phase, startQuestion])

    // --- interruptions -------------------------------------------------------------------------

    const interrupt = useCallback((reason: DrmInterruptReason) => {
        const now = phaseRef.current
        if (!GUARDED_PHASES.has(now)) return
        if (now === "STUDY") {
            // the study phase ends for good; the lists are never shown again
            const run = studyRef.current
            stopStudy()
            if (run) {
                const event = run.events[run.position]
                keepStudyTiming(run)
                endRef.current = {
                    ...endRef.current,
                    studyInterrupted: true,
                    interruptReason: reason,
                    interruptPhase: event ? studyPhaseOf(event) : "fixation1",
                    wordsShown: wordsShownAt(run.events, run.position)
                }
            }
            wakeLock.release()
            go("INTERRUPTED")
            return
        }
        if (now === "PRACTICE_STUDY") {
            stopStudy()
            setPause("practiceStudy")
            go("PAUSED")
            return
        }
        if (now === "TRANSITION") {
            pausesRef.current += 1
            setPause("transition")
            go("PAUSED")
            return
        }
        const state = questionRef.current
        const unanswered = answeredRef.current !== presentationRef.current && state.step !== "blank"
        if (now === "PRACTICE_QUESTION") {
            // a practice decision on screen is shown again
            if (unanswered) answeredRef.current = presentationRef.current
            setPause(unanswered ? "practiceQuestion" : "practiceBetween")
            go("PAUSED")
            return
        }
        if (unanswered) {
            // the question on screen (or its fixation) is void and never shown again
            answeredRef.current = presentationRef.current
            record(state, "invalid", null, null, null, reason)
            setPause("voided")
        } else {
            pausesRef.current += 1
            setPause("between")
        }
        go("PAUSED")
    }, [go, keepStudyTiming, record, stopStudy, wakeLock])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    useEffect(() => {
        const onVisibility = () => {
            if (document.hidden) interruptRef.current("hidden")
            // back in front during the test: the browser dropped the lock of the hidden page
            else wakeLock.renew()
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target === window) interruptRef.current("blur")
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
        }
    }, [wakeLock])
    // a runner that goes (the student leaves the page) lets the screen sleep
    useEffect(() => () => wakeLock.release(), [wakeLock])

    // --- answers -------------------------------------------------------------------------------

    const respond = useCallback((side: DrmSide, method: DrmInputMethod, timeStamp: number) => {
        const now = phaseRef.current
        if (now !== "QUESTION" && now !== "PRACTICE_QUESTION") return
        if (questionRef.current.step !== "word" || answeredRef.current === presentationRef.current) return
        // nothing before the word's commit, nothing older than its onset
        const onset = onsetRef.current
        if (onset === null || timeStamp < onset - 1) return
        // the second press of a slow double click on the practice decision
        // before (only the 300 ms blank lies between two practice decisions)
        if (now === "PRACTICE_QUESTION" && lastAnswerAtRef.current !== null && timeStamp - lastAnswerAtRef.current < DRM_TIMING.ARM_MS) return
        finishQuestion("answer", responseOfSide(side, design.seenSide), timeStamp, method)
    }, [design.seenSide, finishQuestion])

    // F and J: only a new press (a key held from before must be released first)
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            const fresh = keyGuard.keyDown(event)
            const now = phaseRef.current
            const onStage = now === "QUESTION" || now === "PRACTICE_QUESTION" || now === "STUDY" || now === "PRACTICE_STUDY" || now === "TRANSITION"
            if (!onStage) return
            if (SCROLL_KEYS.has(event.key)) event.preventDefault()
            const side = sideForKey(event)
            if (!side) return
            event.preventDefault()
            if (!fresh) return
            respond(side, "key", event.timeStamp)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [keyGuard, respond])

    // touch, pen and mouse answer on the press itself
    const onButtonPointerDown = (side: DrmSide) => (event: React.PointerEvent<HTMLButtonElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return
        event.preventDefault()
        respond(side, inputMethodOf(event.pointerType), event.timeStamp)
    }
    // a click without a pointer press before it (assistive technology)
    const onButtonClick = (side: DrmSide) => (event: React.MouseEvent<HTMLButtonElement>) => {
        if (event.detail !== 0) return
        respond(side, "key", event.timeStamp)
    }

    // --- the buttons of the screens ------------------------------------------------------------

    const onStartPractice = () => {
        if (!isArmed() || document.hidden) return
        startStudy("practice")
    }
    const onStartMain = () => {
        if (!isArmed() || document.hidden) return
        // from here on the run counts as started on this device
        setRepeatMarker(markerKey)
        wakeLock.request()
        reportTaskProgress(0, PROGRESS_TOTAL)
        startStudy("main")
        if (!pageHasFocus()) interruptRef.current("blur")
    }
    const onContinue = () => {
        if (!isArmed() || document.hidden) return
        const state = questionRef.current
        if (pause === "practiceStudy") {
            startStudy("practice")
            return
        }
        if (pause === "practiceQuestion") {
            startQuestion(true, state.index)
            return
        }
        if (pause === "transition") {
            go("TRANSITION")
            return
        }
        nextQuestion()
    }
    const onFinishInterrupted = () => {
        if (isArmed()) finish()
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const studyEvent = (phase === "STUDY" || phase === "PRACTICE_STUDY") && studyView ? studyView.event : null
    const studyWord = studyEvent && studyEvent.step === "word"
        ? (studyView?.kind === "practice" ? material.practice.study[studyEvent.index] : lists[studyEvent.list]?.words[studyEvent.index])
        : null
    const onQuestion = phase === "QUESTION" || phase === "PRACTICE_QUESTION"
    const onStage = onQuestion || phase === "STUDY" || phase === "PRACTICE_STUDY" || phase === "TRANSITION"
    const currentItem = onQuestion ? itemOf(question) : null
    const showButtons = onQuestion && question.step === "word"
    const practiceStage = phase === "PRACTICE_STUDY" || phase === "PRACTICE_QUESTION" || (phase === "PAUSED" && (pause === "practiceStudy" || pause === "practiceQuestion" || pause === "practiceBetween"))
    const leftResponse: DrmResponse = design.seenSide === "left" ? "seen" : "notSeen"
    const rightResponse: DrmResponse = design.seenSide === "left" ? "notSeen" : "seen"

    const answerButton = (side: DrmSide, response: DrmResponse) => (
        <div key={side} className="flex flex-col items-center gap-1">
            <button
                type="button"
                tabIndex={-1}
                disabled={!showButtons}
                aria-hidden={showButtons ? undefined : true}
                className={cn(
                    "flex min-h-[56px] w-full touch-manipulation select-none items-center justify-center rounded-xl border-2 border-foreground/25 bg-card px-2 text-base font-semibold text-foreground shadow-sm",
                    !showButtons && "invisible"
                )}
                onPointerDown={onButtonPointerDown(side)}
                onClick={onButtonClick(side)}
                data-drm-button={side}
                data-drm-response={response}
            >
                {response === "seen" ? <span>Seen</span> : <span>Not seen</span>}
            </button>
            {/* the key under its button where a keyboard is likely */}
            {keyboardLikely && <kbd className={cn("font-mono text-xs font-bold text-muted-foreground", !showButtons && "invisible")} data-drm-key={side}>{side === "left" ? "F" : "J"}</kbd>}
        </div>
    )

    return (
        <div
            className="flex w-full max-w-2xl flex-col items-center gap-4"
            data-drm-phase={phase}
            data-drm-step={studyEvent ? studyEvent.step : onQuestion ? question.step : undefined}
            data-drm-list={studyEvent && studyView?.kind === "main" ? studyEvent.list + 1 : undefined}
            data-drm-index={studyEvent && studyEvent.index >= 0 ? studyEvent.index + 1 : onQuestion ? question.index + 1 : undefined}
            data-drm-item={onQuestion && !question.practice ? currentItem?.itemId : undefined}
            data-drm-side={design.seenSide}
            data-drm-pair={design.themePair}
            data-drm-order={design.studyOrder}
            data-drm-pause={phase === "PAUSED" ? pause : undefined}
            data-drm-timeout={onQuestion && question.step === "blank" && question.timedOut ? "true" : undefined}
            data-drm-repeat={repeat ? "true" : undefined}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <MaterialLanguageNotice task="drm_false_recognition" className="text-sm text-muted-foreground" />
                    <p className="text-lg font-semibold">First a short practice: two words, then two practice decisions.</p>
                    <MappingLine seenSide={design.seenSide} touch={!keyboardLikely} />
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartPractice} data-drm-start="">Start practice</Button>
                </div>
            )}

            {/* one stage for the lists, the transition and the questions: the
                progress line, the word box and the two buttons keep their
                places throughout, so every study and test word stands at the
                same position (the buttons are visible only with a test word) */}
            {onStage && (
                <div className="flex w-full max-w-[420px] flex-col items-center gap-3" data-drm-stage="">
                    <div role="status" className="h-5 text-sm font-medium text-muted-foreground" data-drm-progress="">
                        {onQuestion && (question.practice
                            ? <span><span>Practice decision </span>{question.index + 1}<span> of 2</span></span>
                            : <span><span>Question </span>{question.index + 1}<span> of 28</span></span>)}
                    </div>
                    <div className={BOX_CLASS} data-drm-box="">
                        {studyEvent?.step === "fixation" && <span aria-hidden="true" className={WORD_CLASS} style={WORD_STYLE}>+</span>}
                        {studyWord && <span lang={materialLangTag(variant.language)} className={WORD_CLASS} style={WORD_STYLE} data-drm-word={studyWord}>{studyWord}</span>}
                        {studyEvent?.step === "next" && <span role="status" className="text-lg font-semibold">Next list</span>}
                        {phase === "TRANSITION" && <p role="status" className="max-w-sm text-lg font-semibold leading-snug" data-drm-transition="">Decide now for each word whether it appeared in the two lists.</p>}
                        {onQuestion && question.step === "fixation" && <span aria-hidden="true" className={WORD_CLASS} style={WORD_STYLE}>+</span>}
                        {onQuestion && question.step === "word" && currentItem && <span lang={materialLangTag(variant.language)} className={WORD_CLASS} style={WORD_STYLE} data-drm-word={currentItem.word}>{currentItem.word}</span>}
                        {onQuestion && question.step === "blank" && question.timedOut && <span className="text-base font-semibold" data-drm-no-answer="">No answer recorded</span>}
                    </div>
                    <div className="grid w-[280px] max-w-full grid-cols-2 gap-3" data-drm-buttons="">
                        {answerButton("left", leftResponse)}
                        {answerButton("right", rightResponse)}
                    </div>
                </div>
            )}

            {phase === "PRACTICE_DONE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-drm-practice-done={practiceAnswered}>
                    <p className="text-lg font-semibold">
                        {practiceAnswered >= DRM_STRUCTURE.PRACTICE_QUESTIONS
                            ? "Both practice answers were recorded."
                            : practiceAnswered === 1 ? "One practice decision was not answered." : "Neither practice decision was answered."}
                    </p>
                    <MappingLine seenSide={design.seenSide} touch={!keyboardLikely} />
                    <p>Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartMain} data-drm-start-main="">Start main task</Button>
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-drm-paused={pause}>
                    <p role="status" className="text-lg font-semibold">
                        {pause === "voided"
                            ? "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready."
                            : pause === "practiceStudy"
                                ? "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready."
                                : pause === "practiceQuestion"
                                    ? "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready."
                                    : "The task paused because the page was in the background or another window was in front. Continue when you are ready."}
                    </p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onContinue} data-drm-continue="">Continue</Button>
                </div>
            )}

            {phase === "INTERRUPTED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-drm-interrupted="">
                    <p role="alert" className="text-lg font-semibold">Run interrupted</p>
                    <p className="text-sm leading-relaxed text-foreground/80">The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onFinishInterrupted} data-drm-finish="">OK</Button>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold" data-drm-thanks="">Done. Thank you.</p>
            )}
        </div>
    )
}

// --- summary ---------------------------------------------------------------------------------

function formatPercent(value: number, locale: string): string {
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 0 }).format(value)
}

function shareOf(yes: number, answered: number): number | null {
    return answered > 0 ? (yes / answered) * 100 : null
}

const Counts = ({ yes, answered }: { yes: number; answered: number }) => (
    answered > 0
        ? <span><span>{yes}</span><span> of </span><span>{answered}</span></span>
        : <span>no valid answer</span>
)

// the studied lists in their order, each with its theme word (the run's material)
const StudiedLists = ({ lists, material, lang }: { lists: DrmResolution["lists"]; material: DrmMaterial; lang: string }) => (
    <>
        {lists.map((list, listIndex) => (
            <div key={list.theme}>
                <div className="text-sm font-medium text-muted-foreground">
                    <span>List </span>{listIndex + 1}<span> · theme word </span><span lang={lang}>{material.themes[list.theme].lure}</span>
                </div>
                <ol className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                    {list.words.map((word, position) => (
                        <li key={word} className="flex items-center gap-1">
                            <span className="font-mono text-xs text-muted-foreground">{position + 1}</span>
                            <span lang={lang}>{word}</span>
                        </li>
                    ))}
                </ol>
            </div>
        ))}
    </>
)

const ANSWER_LABELS = {
    seen: () => <span>Seen</span>,
    notSeen: () => <span>Not seen</span>,
    timeout: () => <span>No answer in time</span>,
    invalid: () => <span>Not counted (interruption)</span>
} as const

const SummaryComp = ({ summary }: { summary: DrmSummary; shared?: boolean }) => {
    const locale = useLocale()
    const percentText = (value: number | null) => (value === null ? NO_VALUE : `${formatPercent(value, locale)}${percentSuffix(locale, { space: " " })}`)
    const signedPoints = (value: number) => `${value > 0 ? "+" : ""}${formatPercent(value, locale)}`
    // the material the run used (its material version), German for older runs
    const variant = drmVariantOfVersion(summary.materialVersion)
    // a complete run: the lists and every question with the own answer; an
    // interrupted run: the lists it was to study and the four theme words
    const resolution = summary.complete || summary.studyInterrupted ? buildDrmResolution(summary, variant.material) : null
    const studiedOrder = resolution?.lists.map((list) => list.theme) ?? []
    const noLureSeen = summary.complete && summary.lureStudiedN === 2 && summary.lureStudiedYes === 0
    const scale = [percentText(0), percentText(50), percentText(100)] as const

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">DRM: semantic lists and false recognition</p>
            {summary.studyInterrupted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-drm-personal="interrupted">Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.</p>
            )}
            {summary.studyInterrupted && resolution && (
                <details className="rounded-xl border border-border/80 bg-muted/30 px-4 py-3" data-drm-resolution="interrupted">
                    <summary className="cursor-pointer text-sm font-medium">Show the lists and theme words</summary>
                    <div className="mt-3 space-y-4">
                        <StudiedLists lists={resolution.lists} material={variant.material} lang={materialLangTag(variant.language)} />
                        <p className="text-sm leading-relaxed text-foreground/85">The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.</p>
                        <ul className="space-y-1 text-sm" data-drm-theme-words="">
                            {resolution.lures.map((lure) => (
                                <li key={lure.theme} className="flex flex-wrap items-baseline gap-x-2 rounded-md bg-amber-50/70 px-2 py-1" data-drm-resolution-lure={lure.theme} data-drm-resolution-category={lure.studied ? "lureStudied" : "lureUnstudied"}>
                                    <span lang={materialLangTag(variant.language)} className="font-semibold">{lure.word}</span>
                                    {lure.studied
                                        ? <span>Theme word, never shown; list studied</span>
                                        : <span>Theme word, never shown; list not studied</span>}
                                </li>
                            ))}
                        </ul>
                    </div>
                </details>
            )}
            {!summary.studyInterrupted && summary.repeat && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-drm-personal="repeat">This run repeats an earlier start on this device. It is counted apart and is not part of the class results.</p>
            )}
            {summary.complete && (
                <>
                    {summary.comparisonComplete && summary.lureEffect !== null ? (
                        <p className="text-sm leading-relaxed text-foreground/85" data-drm-personal="difference">
                            <span>Your difference for the theme words (theme studied minus not studied): </span>
                            <strong className="tabular-nums" data-drm-personal-effect={summary.lureEffect}>{signedPoints(summary.lureEffect)}</strong>
                            <span> points.</span>{" "}
                            <span>With two theme words on each side, this value moves in steps of 50 points and is very uncertain.</span>
                        </p>
                    ) : (
                        // the specification's sentence
                        <p className="text-sm font-medium leading-relaxed text-foreground" data-drm-personal="incomplete">The comparison of the theme words is incomplete; the answers given are shown individually.</p>
                    )}
                    {noLureSeen && (
                        // the specification's neutral sentence
                        <p className="text-sm leading-relaxed text-foreground/85" data-drm-personal="noLureSeen">You did not judge either of the two theme words of the studied lists as seen.</p>
                    )}
                    <ShareBars
                        scaleLabels={scale}
                        items={[
                            { id: "hit", label: <span>Studied words recognised</span>, percent: shareOf(summary.hitsYes, summary.hitsAnswered), valueText: percentText(shareOf(summary.hitsYes, summary.hitsAnswered)), detail: <Counts yes={summary.hitsYes} answered={summary.hitsAnswered} /> },
                            { id: "falseAlarm", label: <span>New control words judged as seen</span>, percent: shareOf(summary.newYes, summary.newAnswered), valueText: percentText(shareOf(summary.newYes, summary.newAnswered)), detail: <Counts yes={summary.newYes} answered={summary.newAnswered} /> },
                            { id: "lures", heading: <span>Never-shown theme words judged as seen</span> },
                            { id: "lureStudied", indent: true, label: <span>Theme studied before</span>, percent: shareOf(summary.lureStudiedYes, summary.lureStudiedN), valueText: percentText(shareOf(summary.lureStudiedYes, summary.lureStudiedN)), detail: <Counts yes={summary.lureStudiedYes} answered={summary.lureStudiedN} /> },
                            { id: "lureUnstudied", indent: true, label: <span>Theme not studied before</span>, percent: shareOf(summary.lureUnstudiedYes, summary.lureUnstudiedN), valueText: percentText(shareOf(summary.lureUnstudiedYes, summary.lureUnstudiedN)), detail: <Counts yes={summary.lureUnstudiedYes} answered={summary.lureUnstudiedN} /> }
                        ]}
                    />
                    <p className="text-xs leading-relaxed text-muted-foreground" data-drm-missing="">
                        <span>No answer in time:</span> {summary.timeoutCount}<span> of 28</span><span>.</span>{" "}
                        <span>Not counted after an interruption:</span> {summary.invalidCount}<span>.</span>
                    </p>
                    {resolution && (
                        <details className="rounded-xl border border-border/80 bg-muted/30 px-4 py-3" data-drm-resolution="">
                            <summary className="cursor-pointer text-sm font-medium">Show the lists and test words</summary>
                            <div className="mt-3 space-y-4">
                                <StudiedLists lists={resolution.lists} material={variant.material} lang={materialLangTag(variant.language)} />
                                <p className="text-sm leading-relaxed text-foreground/85">The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.</p>
                                <div className="overflow-x-auto">
                                    <table className="w-full border-collapse text-sm" data-drm-test-words="">
                                        <thead>
                                            <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                                <th scope="col" className="py-1 pr-3 font-medium">#</th>
                                                <th scope="col" className="py-1 pr-3 font-medium">Word</th>
                                                <th scope="col" className="py-1 pr-3 font-medium">From</th>
                                                <th scope="col" className="py-1 font-medium">Your answer</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {resolution.questions.map((entry) => {
                                                const lure = entry.category === "lureStudied" || entry.category === "lureUnstudied"
                                                const listNumber = studiedOrder.indexOf(entry.theme) + 1
                                                const Answer = entry.outcome === "answer" && entry.response ? ANSWER_LABELS[entry.response] : entry.outcome === "timeout" ? ANSWER_LABELS.timeout : ANSWER_LABELS.invalid
                                                return (
                                                    <tr key={`${entry.order}-${entry.itemId}`} className={cn("border-b border-border/50", lure && "bg-amber-50/70")} data-drm-resolution-item={entry.itemId} data-drm-resolution-category={entry.category}>
                                                        <td className="py-1 pr-3 font-mono text-xs text-muted-foreground">{entry.order}</td>
                                                        <td className={cn("py-1 pr-3", lure ? "font-semibold" : "font-medium")} lang={materialLangTag(variant.language)}>{entry.word}</td>
                                                        <td className="py-1 pr-3">
                                                            {entry.category === "lureStudied"
                                                                ? <span className="font-semibold">Theme word, never shown; list studied</span>
                                                                : entry.category === "lureUnstudied"
                                                                    ? <span className="font-semibold">Theme word, never shown; list not studied</span>
                                                                    : entry.category === "old"
                                                                        ? <span><span>List </span>{listNumber}</span>
                                                                        : <span>New (in neither list)</span>}
                                                        </td>
                                                        <td className="py-1"><Answer /></td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </details>
                    )}
                </>
            )}
        </div>
    )
}

export const drmFalseRecognitionTask: TaskNode<DrmSettings, DrmRecord, DrmSummary> = {
    taskName: "drm_false_recognition",
    taskVersion: DRM_TASK_VERSION,
    displayName: "Recognising Words",
    defaultConfig: { responseWindowS: 6 },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: (records) => computeDrmSummary(records),
    validateConfig: validateDrmConfig
}
