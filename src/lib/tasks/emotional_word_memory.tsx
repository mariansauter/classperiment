"use client"
// Emotional word memory and semantic relatedness, shown to students as
// "Remembering a word list" (v0.18.8). The start screen shows the content
// note and offers the practice and "Skip task". The practice: "Schachtel"
// and "Wiese" (English devices: their own two words), each 1,200 ms with
// 300 ms blank, then 10 s of typed recall in the same panel as later,
// "Finish recall" included. Then a screen that explains the digits
// ("Start the word list"). The list: a 1-s fixation, then the 36 words of
// the device's pool (emotionalWordMemoryMaterials.ts), each 1,200 ms in the
// middle of a fixed box at 32 CSS px with 300 ms blank, on one fixed
// schedule from the first onset (render delays never add up); no group
// heading, no hint of a group. Then the ten digits 8 3 6 1 4 9 2 7 5 6, 3 s
// each on one schedule, to judge as even (left / F) or odd (right / J); the
// first answer of a digit counts and never shortens it; no feedback. Then
// 90 s of free recall (useEwmRecall.ts + the shared FreeRecallPanel): one
// word per entry with Enter or "Add", separated words split at a comma, a
// semicolon or a line break, entries removable until the end, the time left
// visible, no hint of hits or groups; "Finish recall" ends it early after a
// confirmation; at the end the field's text is taken over; the closing line
// names the actual duration of an early finish.
//
// Interruptions: a hidden page from the fixation to the last blank ends the
// list for good (never shown again): "The word list was interrupted; this
// recall is not part of the class comparison." Continue leads to the digits
// and the recall, with an individual result (studyInterrupted, left out of
// the class figures). A word the schedule passed without rendering it (a
// timer more than a word late while the page stayed visible) ends the list
// the same way, and so does a digit for the digits. A hidden page during the
// digits interrupts them the same way (the remaining digits follow after
// Continue). During the recall a hidden page is only counted; a window blur
// is only counted everywhere. "End task" (the platform's EndTaskControl)
// stands below the stage on every screen after the start; during a list
// word or a digit it waits for that unit's end, and its dialog then holds
// the list or the digits at that boundary (the weather precedent): "Continue
// the task" goes on with the next word after a 1-s fixation, or with the
// next digit, on a schedule re-based there, so no word or digit is missed
// and the run stays valid (counted in endPauses); confirmed, the run is sent
// as ended without values. The first fixation marks the device for the
// session run (repeatMarker.ts):
// a later run there is a repeat, kept apart. From "Start the word list" to
// the end of the recall the screen stays on where the browser allows it.
// Records, scoring and the summary: emotionalWordMemoryLogic.ts; numbers:
// taskMetadata.ts (EWM_*).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { ShareBars } from "@/components/tasks/ShareBars"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { EndTaskControl, useEndTask } from "./EndTaskControl"
import { FreeRecallPanel } from "./FreeRecallPanel"
import {
    buildEwmList,
    buildEwmPracticeRecord,
    buildEwmRecallRecord,
    computeEwmSummary,
    drawBlockPerms,
    ewmLoadSeed,
    ewmOffsetFrom,
    ewmRunStorageKey,
    ewmStudySchedule,
    formatBlockPerms,
    parityOfSide,
    sideForKey,
    wordsShownAt,
    wordsSkippedBetween,
    type EwmAbortPhase,
    type EwmEndRecord,
    type EwmInterruptPhase,
    type EwmInterruptReason,
    type EwmParity,
    type EwmParityRecord,
    type EwmRecord,
    type EwmRunStore,
    type EwmSide,
    type EwmStudyEvent,
    type EwmSummary
} from "./emotionalWordMemoryLogic"
import { ewmAllWords, ewmGroupsOfLanguage, ewmLanguageOf, EWM_MATERIALS, isEwmLanguage, type EwmCategory, type EwmLanguage } from "./emotionalWordMemoryMaterials"
import { PracticeBadge } from "./practice"
import { TaskNode, type ProjectorPanelProps } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import { isAssistiveClick } from "./responseFieldsLogic"
import type { TaskRunContext } from "./runContext"
import { NO_VALUE } from "./summaryFormat"
import { EMOTIONAL_WORD_MEMORY_TASK_VERSION, EWM_GENERATOR_VERSION, EWM_STAGE, EWM_STRUCTURE, EWM_TIMING, EWM_WORD_PX, type EmotionalWordMemorySettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { useEwmRecall, type EwmRecallOutcome } from "./useEwmRecall"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useStageFit } from "./useStageFit"
import { numberTag, percentSuffix } from "../locale"
import { takesSingular } from "../locale/plural"

// one font, weight and colour for every study word, in fixed CSS pixels
const WORD_CLASS = "whitespace-nowrap font-sans font-semibold leading-none text-slate-900"
const WORD_STYLE: React.CSSProperties = { fontSize: `${EWM_WORD_PX}px` }
// the stimulus box: the same place for every word, the fixation and the digits
const BOX_WIDTH = "w-full max-w-[420px]"
const BOX_CLASS = `${BOX_WIDTH} flex h-[132px] items-center justify-center overflow-hidden rounded-3xl border border-slate-300 bg-white px-3 text-center text-slate-900 [forced-color-adjust:none]`
// the room the box loses on each side against the probe: the stage's px-2
// (the probe stands outside the stage), the box's px-3 and its 1 px border
const BOX_INSET_PX = 21
const MIN_STAGE = { width: EWM_STAGE.MIN_WIDTH_PX, height: EWM_STAGE.MIN_HEIGHT_PX }
const FIT_SIZES = [EWM_WORD_PX]
// the limits of one recall, one object for the whole life of the module
const EWM_RECALL_LIMITS = { maxEntryChars: EWM_STRUCTURE.MAX_ENTRY_CHARS, maxEntries: EWM_STRUCTURE.MAX_ENTRIES } as const
// keys that would scroll the page: never while the words or the digits are on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
// the progress units: 36 words, 10 digits, the recall
const PROGRESS_TOTAL = EWM_STRUCTURE.STUDY_WORDS + EWM_STRUCTURE.PARITY_DIGITS.length + 1
const DIGITS = EWM_STRUCTURE.PARITY_DIGITS

// the group headings (held until the resolution)
const GroupHeading = ({ category }: { category: EwmCategory }) => (
    category === "neg" ? <span>Negative / threat</span> : category === "tool" ? <span>Neutral / tools</span> : <span>Neutral / mixed</span>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Remembering a word list</h3>
        {/* the specification's instruction (German verbatim, lower-case du) */}
        <p>You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.</p>
        <p>
            <span>Please do not take notes.</span>{" "}
            <span>First you practise with two words and 10 seconds of typing.</span>
        </p>
        <p>Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">2 practice words, then 36 words, ten digits and 90 seconds of typing</p>
    </div>
)

// a word outside both pools and the field in miniature
const PreviewComp = () => {
    const material = EWM_MATERIALS[ewmLanguageOf(useMaterialLocale("emotional_word_memory"))]
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3" aria-hidden="true">
            <div className="flex h-20 w-full items-center justify-center rounded-2xl border border-slate-300 bg-white text-slate-900 [forced-color-adjust:none]">
                <span lang={material.language} className="text-3xl font-semibold">{material.preview}</span>
            </div>
            <div className="flex w-full gap-2">
                <span className="flex h-9 flex-1 items-center rounded-md border border-input bg-background px-3 text-sm text-muted-foreground">Remembered word</span>
                <span className="flex h-9 items-center rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground">Add</span>
            </div>
        </div>
    )
}

// --- runner ---------------------------------------------------------------------------

type Phase =
    | "START"
    | "PRACTICE_STUDY"
    | "PRACTICE_RECALL"
    | "PRACTICE_RECALL_END"
    | "PRACTICE_PAUSED"
    | "PRACTICE_DONE"
    | "STUDY"
    // "End task" opened at a word boundary: the list waits for the dialog
    | "STUDY_PAUSED"
    | "STUDY_INTERRUPTED"
    | "DIGITS"
    // "End task" opened at a digit boundary (or after the last list word):
    // the digits wait for the dialog
    | "DIGITS_PAUSED"
    | "DIGITS_INTERRUPTED"
    | "RECALL"
    | "RECALL_END"
    | "COMPLETE"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_PAUSED", "PRACTICE_DONE", "STUDY_INTERRUPTED", "DIGITS_INTERRUPTED"])
// the screens "End task" stands on, and the abort phase it names
const END_PHASES: Partial<Record<Phase, EwmAbortPhase>> = {
    PRACTICE_STUDY: "practice",
    PRACTICE_RECALL: "practice",
    PRACTICE_PAUSED: "practice",
    PRACTICE_DONE: "practiceDone",
    STUDY: "list",
    STUDY_PAUSED: "list",
    STUDY_INTERRUPTED: "listInterrupted",
    DIGITS: "digits",
    DIGITS_PAUSED: "digits",
    DIGITS_INTERRUPTED: "digitsInterrupted",
    RECALL: "recall"
}

interface StudyRun {
    kind: "practice" | "main"
    events: EwmStudyEvent[]
    // performance.now() at the schedule's start
    start: number
    position: number
    timer: number
    // the measured (frame-stamped) onsets of the words and of their blanks
    wordOnsets: Array<number | null>
    blankOnsets: Array<number | null>
    drift: number
}

// the tab's sessionStorage (blocked: none, the seed lives in memory only)
function tabStore(): EwmRunStore | null {
    try {
        return typeof window !== "undefined" ? window.sessionStorage : null
    } catch {
        return null
    }
}

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: EmotionalWordMemorySettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: EwmRecord[]) => void
}) => {
    const locale = useLocale()
    const keyboardLikely = useKeyboardLikely()
    // the session's material language, else the device's language, at the
    // start decides the pool, frozen for the run (v0.25)
    const materialLocale = useMaterialLocale("emotional_word_memory")
    const [language] = useState<EwmLanguage>(() => ewmLanguageOf(materialLocale))
    const material = EWM_MATERIALS[language]
    // the offset the server assigned (a draw on /try) and the order seed, kept per tab
    const [offset] = useState(() => ewmOffsetFrom(assignment))
    const [seed] = useState(() => ewmLoadSeed(tabStore(), ewmRunStorageKey(runContext)))
    const perms = useMemo(() => drawBlockPerms(seed), [seed])
    const list = useMemo(() => buildEwmList(material, offset, perms), [material, offset, perms])
    // every word of the pool must fit on one line in the box (one array for the run)
    const fitTexts = useMemo(() => ewmAllWords(material), [material])
    const markerKey = repeatMarkerKey("emotional_word_memory", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))
    const keyGuard = useKeyPressGuard()
    const endTask = useEndTask()
    const { request: requestEnd, trialEnded, cancel: cancelEnd, confirm: confirmEnd, stateRef: endStateRef } = endTask

    const [phase, setPhase] = useState<Phase>("START")
    const [studyView, setStudyView] = useState<{ kind: "practice" | "main"; event: EwmStudyEvent; position: number } | null>(null)
    const [digitIndex, setDigitIndex] = useState(0)
    const [parityChoice, setParityChoice] = useState<EwmParity | null>(null)
    const [finishOpen, setFinishOpen] = useState(false)
    const [recallEnd, setRecallEnd] = useState<{ early: boolean; seconds: number } | null>(null)
    // the digits' interruption page: whether digits remain after it
    const [digitsLeft, setDigitsLeft] = useState(true)
    const keepTypingRef = useRef<HTMLButtonElement>(null)

    const recordsRef = useRef<EwmRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const studyRef = useRef<StudyRun | null>(null)
    const armedAtRef = useRef(0)
    const finishArmedAtRef = useRef(0)
    const probeRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const endRef = useRef<Pick<EwmEndRecord, "studyComplete" | "studyInterrupted" | "interruptPhase" | "interruptReason" | "wordsShown" | "studyWordMs" | "onsetDriftMs" | "blurCount" | "endPauses">>({
        studyComplete: false, studyInterrupted: false, interruptPhase: null, interruptReason: null, wordsShown: 0, studyWordMs: [], onsetDriftMs: null, blurCount: 0, endPauses: 0
    })
    // the digits: the schedule's base, the timer, the digit on screen, the answers, where to go on
    const digitsBaseRef = useRef(0)
    const digitTimerRef = useRef(0)
    const digitIndexRef = useRef(0)
    const parityRef = useRef<Array<{ response: EwmParity | null; rtMs: number | null }>>(DIGITS.map(() => ({ response: null, rtMs: null })))
    const resumeDigitRef = useRef(0)
    // the digit the digits go on with after "Continue the task" (DIGITS_PAUSED)
    const pausedDigitRef = useRef(0)
    // the parity buttons: a pointer press since their last click (the click rule)
    const pointerPressedRef = useRef<Record<EwmSide, boolean>>({ left: false, right: false })
    const recallHiddenRef = useRef(0)
    const advanceRef = useRef<() => void>(() => undefined)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + EWM_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + EWM_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const fit = useStageFit(probeRef, {
        enabled: phase === "START" || phase === "PRACTICE_DONE",
        texts: fitTexts,
        sizesPx: FIT_SIZES,
        minStage: MIN_STAGE,
        paddingPx: BOX_INSET_PX,
        textClassName: WORD_CLASS
    })

    // the screen's button takes the focus once it can be used, so keyboard users press Enter
    const screenButtonReady = ARMED_PHASES.has(phase) && !endTask.state.open && ((phase !== "START" && phase !== "PRACTICE_DONE") || fit.status === "fits")
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, screenButtonReady])

    // --- the end of the run -------------------------------------------------------------------

    const finish = useCallback((outcome: { skipped?: boolean; aborted?: boolean; abortPhase?: EwmAbortPhase | null }) => {
        wakeLock.release()
        const end: EwmEndRecord = {
            kind: "end",
            language,
            materialVersion: material.materialVersion,
            generatorVersion: EWM_GENERATOR_VERSION,
            offset,
            orderSeed: seed,
            blockPerms: formatBlockPerms(perms),
            skipped: outcome.skipped === true,
            aborted: outcome.aborted === true,
            abortPhase: outcome.aborted === true ? outcome.abortPhase ?? null : null,
            repeat,
            ...endRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, language, material.materialVersion, offset, perms, repeat, seed, wakeLock])

    // --- the recall (practice and main) ---------------------------------------------------------

    const onRecallEnd = useCallback((outcome: EwmRecallOutcome) => {
        const now = phaseRef.current
        if (now === "PRACTICE_RECALL") {
            recordsRef.current = [...recordsRef.current, buildEwmPracticeRecord(material, outcome.entries, outcome.recallMs, outcome.endedEarly)]
            setFinishOpen(false)
            setRecallEnd({ early: outcome.endedEarly, seconds: Math.max(0, Math.round(outcome.recallMs / 1000)) })
            go("PRACTICE_RECALL_END")
            return
        }
        if (now !== "RECALL") return
        recordsRef.current = [...recordsRef.current, buildEwmRecallRecord(material, outcome.entries, { ...outcome, hiddenCount: recallHiddenRef.current })]
        wakeLock.release()
        setFinishOpen(false)
        setRecallEnd({ early: outcome.endedEarly, seconds: Math.max(0, Math.round(outcome.recallMs / 1000)) })
        reportTaskProgress(PROGRESS_TOTAL, PROGRESS_TOTAL)
        go("RECALL_END")
    }, [go, material, wakeLock])
    const recall = useEwmRecall({ limits: EWM_RECALL_LIMITS, onEnd: onRecallEnd })
    const { reset: resetRecall, begin: beginRecall, finishNow: finishRecallNow, abandon: abandonRecall } = recall

    const startRecall = useCallback((kind: "practice" | "main") => {
        resetRecall()
        setFinishOpen(false)
        if (kind === "main") recallHiddenRef.current = 0
        beginRecall(kind === "practice" ? EWM_TIMING.PRACTICE_RECALL_MS : EWM_TIMING.RECALL_MS)
        go(kind === "practice" ? "PRACTICE_RECALL" : "RECALL")
    }, [beginRecall, go, resetRecall])

    // the closing line of a recall, then the next screen or the end
    useEffect(() => {
        if (phase === "PRACTICE_RECALL_END") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current !== "PRACTICE_RECALL_END") return
                // the frame's practice label goes off now
                reportPracticeEnded()
                go("PRACTICE_DONE")
            }, EWM_TIMING.PRACTICE_RECALL_END_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "RECALL_END") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "RECALL_END") finish({})
            }, EWM_TIMING.RECALL_END_MS)
            return () => window.clearTimeout(timer)
        }
    }, [finish, go, phase])

    // --- the digits: 10 x 3 s on one schedule ---------------------------------------------------

    const startDigits = useCallback((from: number) => {
        if (from >= DIGITS.length) {
            recordsRef.current = [...recordsRef.current, ...DIGITS.map((digit, index): EwmParityRecord => ({ kind: "parity", index: index + 1, digit, response: parityRef.current[index]?.response ?? null, rtMs: parityRef.current[index]?.rtMs ?? null }))]
            startRecall("main")
            return
        }
        digitsBaseRef.current = performance.now() - from * EWM_TIMING.DIGIT_MS
        digitIndexRef.current = from
        setDigitIndex(from)
        setParityChoice(parityRef.current[from]?.response ?? null)
        go("DIGITS")
    }, [go, startRecall])

    // the digits stop: a hidden page or a late timer (an interruption of the digits)
    const interruptDigits = useCallback((reason: EwmInterruptReason, resumeAt: number) => {
        window.clearTimeout(digitTimerRef.current)
        if (!endRef.current.studyInterrupted) {
            endRef.current = { ...endRef.current, studyInterrupted: true, interruptPhase: "digits", interruptReason: reason }
        }
        resumeDigitRef.current = Math.min(DIGITS.length, resumeAt)
        setDigitsLeft(resumeDigitRef.current < DIGITS.length)
        go("DIGITS_INTERRUPTED")
    }, [go])

    useEffect(() => {
        if (phase !== "DIGITS") return
        const step = () => {
            if (phaseRef.current !== "DIGITS") return
            const elapsed = performance.now() - digitsBaseRef.current
            const index = Math.floor(elapsed / EWM_TIMING.DIGIT_MS)
            if (index !== digitIndexRef.current) {
                // a timer more than a digit late: a digit never came on screen
                if (Math.min(index, DIGITS.length) > digitIndexRef.current + 1) {
                    trialEnded()
                    interruptDigits("timing", index)
                    return
                }
                // a digit ended: "End task" requested during it opens its
                // dialog now; the digits wait at this boundary
                if (trialEnded()) {
                    pausedDigitRef.current = Math.min(DIGITS.length, index)
                    go("DIGITS_PAUSED")
                    return
                }
                if (index >= DIGITS.length) {
                    reportTaskProgress(EWM_STRUCTURE.STUDY_WORDS + DIGITS.length, PROGRESS_TOTAL)
                    startDigits(DIGITS.length)
                    return
                }
                digitIndexRef.current = index
                setDigitIndex(index)
                setParityChoice(parityRef.current[index]?.response ?? null)
                reportTaskProgress(EWM_STRUCTURE.STUDY_WORDS + index, PROGRESS_TOTAL)
            }
            digitTimerRef.current = window.setTimeout(step, Math.max(0, (index + 1) * EWM_TIMING.DIGIT_MS - elapsed))
        }
        step()
        return () => window.clearTimeout(digitTimerRef.current)
    }, [go, interruptDigits, phase, startDigits, trialEnded])

    const answerDigit = useCallback((side: EwmSide, timeStamp: number) => {
        if (phaseRef.current !== "DIGITS") return
        const elapsed = timeStamp - digitsBaseRef.current
        const index = Math.floor(elapsed / EWM_TIMING.DIGIT_MS)
        // only the digit on screen; the first answer counts and never shortens its 3 s
        if (index !== digitIndexRef.current || index < 0 || index >= DIGITS.length) return
        const slot = parityRef.current[index]
        if (!slot || slot.response !== null) return
        const response = parityOfSide(side)
        parityRef.current[index] = { response, rtMs: Math.max(0, Math.round(elapsed - index * EWM_TIMING.DIGIT_MS)) }
        setParityChoice(response)
    }, [])

    // --- the study lists (practice and main) on one fixed schedule -----------------------------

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

    // the list stops for good (a hidden page or a late timer); the words shown so far
    const interruptStudy = useCallback((reason: EwmInterruptReason) => {
        const run = studyRef.current
        stopStudy()
        if (!run || run.kind !== "main") return
        keepStudyTiming(run)
        const shown = wordsShownAt(run.events, run.position)
        const phaseOfStop: EwmInterruptPhase = shown > 0 ? "list" : "fixation"
        endRef.current = { ...endRef.current, studyComplete: false, studyInterrupted: true, interruptPhase: phaseOfStop, interruptReason: reason, wordsShown: shown }
        resumeDigitRef.current = 0
        go("STUDY_INTERRUPTED")
    }, [go, keepStudyTiming, stopStudy])

    // the list's end: complete only when every word got a frame on screen
    // (a word without its first frame was never seen: the list is then
    // incomplete, as after a hidden page); false = interrupted
    const completeStudy = useCallback((run: StudyRun): boolean => {
        keepStudyTiming(run)
        const unseen = run.wordOnsets.filter((onset) => onset === null).length
        if (unseen > 0) {
            stopStudy()
            endRef.current = { ...endRef.current, studyComplete: false, studyInterrupted: true, interruptPhase: "list", interruptReason: "timing", wordsShown: EWM_STRUCTURE.STUDY_WORDS - unseen }
            resumeDigitRef.current = 0
            go("STUDY_INTERRUPTED")
            return false
        }
        endRef.current = { ...endRef.current, studyComplete: true, wordsShown: EWM_STRUCTURE.STUDY_WORDS }
        reportTaskProgress(EWM_STRUCTURE.STUDY_WORDS, PROGRESS_TOTAL)
        return true
    }, [go, keepStudyTiming, stopStudy])

    const studyEnded = useCallback((run: StudyRun) => {
        if (run.kind === "practice") {
            startRecall("practice")
            return
        }
        if (completeStudy(run)) startDigits(0)
    }, [completeStudy, startDigits, startRecall])

    const advanceStudy = useCallback(() => {
        const run = studyRef.current
        if (!run) return
        const elapsed = performance.now() - run.start
        let position = run.position
        while (position + 1 < run.events.length && run.events[position + 1].at <= elapsed) position++
        if (position !== run.position) {
            const event = run.events[position]
            // a timer more than a word late: a word passed without coming on
            // screen, so the list is incomplete (a pending "End task" opens
            // on the interruption page)
            if (run.kind === "main" && wordsSkippedBetween(run.events, run.position, position) > 0) {
                trialEnded()
                interruptStudy("timing")
                return
            }
            // a word ended: "End task" requested during it opens its dialog now
            if ((event.step === "word" || event.step === "end") && trialEnded()) {
                stopStudy()
                if (run.kind === "practice") {
                    go("PRACTICE_PAUSED")
                    return
                }
                if (event.step === "end") {
                    // all 36 words were shown: the dialog holds the digits back
                    if (completeStudy(run)) {
                        pausedDigitRef.current = 0
                        go("DIGITS_PAUSED")
                    }
                    return
                }
                // the list waits before this word (run.position stays on the
                // blank before it); "Continue the task" shows it
                go("STUDY_PAUSED")
                return
            }
            // a word that comes to a hidden page is not seen: the list ends before it
            if (run.kind === "main" && event.step === "word" && document.hidden) {
                interruptStudy("hidden")
                return
            }
            run.position = position
            if (event.step === "end") {
                studyEnded(run)
                return
            }
            if (run.kind === "main" && event.step === "word") reportTaskProgress(event.index, PROGRESS_TOTAL)
            setStudyView({ kind: run.kind, event, position })
        }
        const nextEvent = run.events[position + 1]
        if (nextEvent) run.timer = window.setTimeout(() => advanceRef.current(), Math.max(0, nextEvent.at - (performance.now() - run.start)))
    }, [completeStudy, go, interruptStudy, stopStudy, studyEnded, trialEnded])
    useEffect(() => {
        advanceRef.current = advanceStudy
    }, [advanceStudy])

    const startStudy = useCallback((kind: "practice" | "main") => {
        stopStudy()
        const events = kind === "practice" ? ewmStudySchedule(EWM_STRUCTURE.PRACTICE_WORDS, 0) : ewmStudySchedule(EWM_STRUCTURE.STUDY_WORDS, EWM_TIMING.FIXATION_MS)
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
        const slot = event.index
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

    // "Continue the task" on a held list: a 1-s fixation, then the next word,
    // on the schedule re-based there (the words after it keep their rhythm)
    const resumeStudy = useCallback(() => {
        const run = studyRef.current
        const next = run ? run.events[run.position + 1] : undefined
        if (!run || !next) return
        endRef.current = { ...endRef.current, endPauses: endRef.current.endPauses + 1 }
        run.start = performance.now() + EWM_TIMING.FIXATION_MS - next.at
        setStudyView({ kind: run.kind, event: { at: next.at - EWM_TIMING.FIXATION_MS, step: "fixation", index: -1 }, position: run.position })
        go("STUDY")
        run.timer = window.setTimeout(() => advanceRef.current(), EWM_TIMING.FIXATION_MS)
    }, [go])

    // "Continue the task" on held digits: the next digit at once (after the
    // last one, or before the first: the recall or the first digit)
    const resumeDigits = useCallback(() => {
        endRef.current = { ...endRef.current, endPauses: endRef.current.endPauses + 1 }
        const from = pausedDigitRef.current
        if (from >= DIGITS.length) reportTaskProgress(EWM_STRUCTURE.STUDY_WORDS + DIGITS.length, PROGRESS_TOTAL)
        startDigits(from)
    }, [startDigits])

    // --- hidden page and window blur -------------------------------------------------------------

    useEffect(() => {
        const onVisibility = () => {
            const now = phaseRef.current
            if (!document.hidden) {
                // back in front: the browser dropped the lock of the hidden page
                wakeLock.renew()
                return
            }
            if (now === "PRACTICE_STUDY") {
                // the practice words are shown again after Continue
                stopStudy()
                trialEnded()
                go("PRACTICE_PAUSED")
            } else if (now === "STUDY") {
                // a pending "End task" opens on the interruption page
                trialEnded()
                interruptStudy("hidden")
            } else if (now === "DIGITS") {
                trialEnded()
                interruptDigits("hidden", digitIndexRef.current + 1)
            } else if (now === "RECALL") {
                // recorded only: the time keeps running
                recallHiddenRef.current += 1
            }
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target !== window) return
            const now = phaseRef.current
            if (now === "STUDY" || now === "DIGITS") endRef.current = { ...endRef.current, blurCount: endRef.current.blurCount + 1 }
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
        }
    }, [go, interruptDigits, interruptStudy, stopStudy, trialEnded, wakeLock])
    // a runner that goes (the student leaves the page) lets the screen sleep
    useEffect(() => () => wakeLock.release(), [wakeLock])

    // --- keys: F and J answer the digits; no scrolling on the stage -----------------------------

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            const fresh = keyGuard.keyDown(event)
            const now = phaseRef.current
            if (now !== "STUDY" && now !== "PRACTICE_STUDY" && now !== "DIGITS") return
            if (SCROLL_KEYS.has(event.key) && !(event.target instanceof HTMLButtonElement)) event.preventDefault()
            if (now !== "DIGITS") return
            const side = sideForKey(event)
            if (!side) return
            event.preventDefault()
            if (fresh) answerDigit(side, event.timeStamp)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [answerDigit, keyGuard])

    // touch, pen and mouse answer on the press itself; a click without a
    // pointer press before it is assistive technology (Lane C's click rule)
    const onParityPointerDown = (side: EwmSide) => (event: React.PointerEvent<HTMLButtonElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return
        event.preventDefault()
        pointerPressedRef.current[side] = true
        answerDigit(side, event.timeStamp)
    }
    const onParityClick = (side: EwmSide) => (event: React.MouseEvent<HTMLButtonElement>) => {
        const pressed = pointerPressedRef.current[side]
        pointerPressedRef.current[side] = false
        if (isAssistiveClick({ detail: event.detail, pointerType: (event.nativeEvent as PointerEvent).pointerType }, pressed)) answerDigit(side, event.timeStamp)
    }

    // --- the buttons of the screens ---------------------------------------------------------------

    const onStartPractice = () => {
        if (!isArmed() || document.hidden || fit.status !== "fits") return
        startStudy("practice")
    }
    const onSkip = () => {
        if (!isArmed()) return
        finish({ skipped: true })
    }
    const onStartList = () => {
        if (!isArmed() || document.hidden || fit.status !== "fits" || endStateRef.current.open) return
        // from here on the run counts as started on this device
        setRepeatMarker(markerKey)
        wakeLock.request()
        reportTaskProgress(0, PROGRESS_TOTAL)
        startStudy("main")
    }
    const onContinuePractice = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        startStudy("practice")
    }
    const onContinueAfterInterruption = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        startDigits(resumeDigitRef.current)
    }
    // "Finish recall": the confirmation (its "Keep typing" takes the focus), then the early end
    useEffect(() => {
        if (finishOpen) keepTypingRef.current?.focus({ preventScroll: true })
    }, [finishOpen])
    const onAskFinish = () => {
        finishArmedAtRef.current = performance.now() + EWM_TIMING.ARM_MS
        setFinishOpen(true)
    }
    const onKeepTyping = () => {
        if (performance.now() < finishArmedAtRef.current) return
        setFinishOpen(false)
        document.getElementById(recall.inputId)?.focus()
    }
    const onConfirmFinish = () => {
        if (performance.now() < finishArmedAtRef.current) return
        finishRecallNow()
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    // "End task": during a list word or a digit it waits for that unit's end
    const endPhase = END_PHASES[phase] ?? null
    const onRequestEnd = () => {
        const now = phaseRef.current
        const named = END_PHASES[now]
        if (!named) return
        requestEnd(now === "STUDY" || now === "PRACTICE_STUDY" || now === "DIGITS", named)
    }
    const onCancelEnd = () => {
        cancelEnd()
        // a held list or held digits go on where they stopped
        const now = phaseRef.current
        if (now === "STUDY_PAUSED") resumeStudy()
        else if (now === "DIGITS_PAUSED") resumeDigits()
    }
    const onConfirmEnd = () => {
        const current = endStateRef.current
        if (!current.open || current.confirmed) return
        confirmEnd()
        stopStudy()
        window.clearTimeout(digitTimerRef.current)
        abandonRecall()
        finish({ aborted: true, abortPhase: (current.phase as EwmAbortPhase | null) ?? END_PHASES[phaseRef.current] ?? null })
    }

    if (phase === "COMPLETE") return null

    const practice = phase === "PRACTICE_STUDY" || phase === "PRACTICE_RECALL" || phase === "PRACTICE_RECALL_END" || phase === "PRACTICE_PAUSED"
    const onStudy = phase === "STUDY" || phase === "PRACTICE_STUDY"
    const studyEvent = onStudy && studyView ? studyView.event : null
    const studyWord = studyEvent && studyEvent.step === "word"
        ? (studyView?.kind === "practice" ? material.practice[studyEvent.index] : list[studyEvent.index]?.word)
        : null
    const onDigits = phase === "DIGITS"
    // held by the end dialog: the stage stays, its box empty
    const held = phase === "STUDY_PAUSED" || phase === "DIGITS_PAUSED"
    const digit = onDigits ? DIGITS[Math.min(digitIndex, DIGITS.length - 1)] : null
    const recalling = phase === "PRACTICE_RECALL" || phase === "RECALL" || phase === "PRACTICE_RECALL_END" || phase === "RECALL_END"
    const remainingSeconds = Math.max(0, Math.ceil(recall.remainingMs / 1000))
    const dialogOpen = endTask.state.open

    const parityButton = (side: EwmSide, parity: EwmParity) => (
        <div key={side} className="flex flex-col items-center gap-1">
            <button
                type="button"
                tabIndex={-1}
                className={cn(
                    "flex min-h-[56px] w-full touch-manipulation select-none items-center justify-center rounded-xl border-2 border-foreground/25 bg-card px-2 text-base font-semibold text-foreground shadow-sm",
                    parityChoice === parity && "border-primary bg-primary/10 ring-2 ring-primary"
                )}
                onPointerDown={onParityPointerDown(side)}
                onClick={onParityClick(side)}
                data-ewm-parity={parity}
                data-ewm-parity-chosen={parityChoice === parity ? "true" : undefined}
            >
                {parity === "even" ? <span>even</span> : <span>odd</span>}
            </button>
            {keyboardLikely && <kbd className="font-mono text-xs font-bold text-muted-foreground" data-ewm-key={side}>{side === "left" ? "F" : "J"}</kbd>}
        </div>
    )

    return (
        // below 640 px the runner takes the padding of the stage and of the
        // task page back (28 px each side), so a 320 px phone still offers a
        // runner of 288 px and a word box of 272 px inside the stage's px-2
        // (taskRoom.ts STAGE_CHROME)
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-2xl flex-col items-center gap-4 pb-16 sm:mx-0 sm:w-full sm:pb-6"
            data-ewm-phase={phase}
            data-ewm-language={language}
            data-ewm-offset={offset}
            data-ewm-seed={seed}
            data-ewm-fit={fit.status}
            data-ewm-repeat={repeat ? "true" : undefined}
        >
            {practice && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-ewm-start-screen="">
                    {/* the specification's sentence before the start */}
                    <p className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm" data-ewm-content-note="">Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.</p>
                    <p className="text-lg font-semibold">First a short practice: two words, then 10 seconds to type them.</p>
                    {/* a stage too small replaces only the start: the skip needs no stage (the AMP precedent) */}
                    {fit.status === "tooSmall" && <StageFitNotice />}
                    <div className="flex flex-wrap justify-center gap-3">
                        {fit.status !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "fits"} onKeyDown={ignoreRepeat} onClick={onStartPractice} data-ewm-start="">Start practice</Button>}
                        <Button size="lg" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-ewm-skip="">Skip task</Button>
                    </div>
                </div>
            )}

            {(onStudy || onDigits || held) && (
                // one stage for the words and the digits: the question line,
                // the box and the two buttons keep their places
                <div className="flex w-full max-w-[420px] flex-col items-center gap-3 px-2" data-ewm-stage="">
                    <div className="h-7 text-center text-base font-semibold" data-ewm-question="">
                        {onDigits && <span>Even or odd?</span>}
                    </div>
                    <div className={BOX_CLASS} data-ewm-box="" data-ewm-step={studyEvent?.step ?? (onDigits ? "digit" : undefined)}>
                        {studyEvent?.step === "fixation" && <span aria-hidden="true" className={WORD_CLASS} style={WORD_STYLE} data-ewm-fixation="">+</span>}
                        {studyWord && (
                            <span lang={language} className={WORD_CLASS} style={WORD_STYLE} data-ewm-word={studyWord} data-ewm-position={studyEvent ? studyEvent.index + 1 : undefined} data-ewm-practice={studyView?.kind === "practice" ? "true" : undefined}>{studyWord}</span>
                        )}
                        {digit !== null && <span className={WORD_CLASS} style={{ fontSize: "48px" }} data-ewm-digit={digit} data-ewm-digit-index={digitIndex + 1}>{digit}</span>}
                    </div>
                    <div className={cn("grid w-[300px] max-w-full grid-cols-2 gap-3", !onDigits && "invisible")} aria-hidden={onDigits ? undefined : true} data-ewm-parity-buttons="">
                        {parityButton("left", "even")}
                        {parityButton("right", "odd")}
                    </div>
                </div>
            )}

            {recalling && (
                <div className="flex w-full max-w-xl flex-col gap-3 px-2" data-ewm-recall={practice ? "practice" : "main"}>
                    <FreeRecallPanel
                        recall={recall}
                        // the time left on its own line, then the hint: on a phone with
                        // its keyboard open the field stays close to the top
                        heading={<div role="timer" aria-live="off" className="whitespace-nowrap text-base font-semibold tabular-nums text-foreground" data-ewm-remaining={remainingSeconds}><span>Time left: </span>{remainingSeconds}{" "}<span>s</span></div>}
                        timer={null}
                        // the specification's hint (German verbatim, lower-case du)
                        description={<p className="text-sm leading-relaxed text-foreground/85 sm:text-base">Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.</p>}
                        inputLabel="Remembered word"
                        showInputLabel
                        addLabel="Add"
                        removeLabel="Remove"
                        listLabel="Your entries"
                        endText="Your entries have been recorded."
                        addedText="Added: "
                        severalWordsText="Please enter one word per entry."
                        tooLongText="At most 40 characters per entry."
                        duplicateText="This word is already in your list."
                        limitText="Input limit reached: 40 entries."
                    />
                    {(phase === "RECALL" || phase === "PRACTICE_RECALL") && !finishOpen && (
                        <div className="flex justify-center">
                            <Button type="button" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onAskFinish} data-ewm-finish="">Finish recall</Button>
                        </div>
                    )}
                    {(phase === "RECALL" || phase === "PRACTICE_RECALL") && finishOpen && (
                        <div role="alertdialog" aria-labelledby="ewm-finish-question" className="flex flex-col items-center gap-3 rounded-2xl border border-border/80 bg-muted/40 px-4 py-3 text-center" data-ewm-finish-dialog="">
                            <p id="ewm-finish-question" className="text-base font-semibold">Finish the recall now? You cannot enter more words afterwards.</p>
                            <div className="flex flex-wrap justify-center gap-2">
                                <Button ref={keepTypingRef} type="button" variant="outline" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onKeepTyping} data-ewm-finish-continue="">Keep typing</Button>
                                <Button type="button" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onConfirmFinish} data-ewm-finish-confirm="">Finish</Button>
                            </div>
                        </div>
                    )}
                    {(phase === "RECALL_END" || phase === "PRACTICE_RECALL_END") && (
                        <p role="status" className="text-center text-base font-semibold" data-ewm-recall-end={recallEnd?.early ? "early" : "time"} data-ewm-recall-seconds={recallEnd?.seconds}>
                            {recallEnd?.early
                                ? <><span>Your recall took</span>{" "}{recallEnd.seconds}{takesSingular(recallEnd.seconds, locale) ? <span> second</span> : <span> seconds</span>}<span>.</span></>
                                : <span>Time is up.</span>}
                        </p>
                    )}
                </div>
            )}

            {phase === "PRACTICE_PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-ewm-practice-paused="">
                    <p role="status" className="text-lg font-semibold">The practice was paused. The two practice words are shown again. Continue when you are ready.</p>
                    {!dialogOpen && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onContinuePractice} data-ewm-continue="practice">Continue</Button>}
                </div>
            )}

            {phase === "PRACTICE_DONE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-ewm-practice-done="">
                    <p className="text-lg font-semibold">The practice is over. The word list follows now.</p>
                    <p>Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.</p>
                    <p className="text-base font-semibold" data-ewm-parity-mapping="">
                        {keyboardLikely ? <span>Even: left button or F. Odd: right button or J.</span> : <span>Even: left button. Odd: right button.</span>}
                    </p>
                    <p className="text-sm leading-relaxed text-foreground/80">Keep this page in front while the words and the digits are shown.</p>
                    {fit.status === "tooSmall"
                        ? <StageFitNotice />
                        : !dialogOpen && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit.status !== "fits"} onKeyDown={ignoreRepeat} onClick={onStartList} data-ewm-start-list="">Start the word list</Button>}
                </div>
            )}

            {(phase === "STUDY_INTERRUPTED" || phase === "DIGITS_INTERRUPTED") && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-2 text-center" data-ewm-interrupted={phase === "STUDY_INTERRUPTED" ? "list" : "digits"}>
                    {/* the specification's sentence for a missing study phase (lower-case du) */}
                    <p role="alert" className="text-lg font-semibold">
                        {phase === "STUDY_INTERRUPTED"
                            ? <span>The word list was interrupted; this recall is not part of the class comparison.</span>
                            : <span>The digit task was interrupted; this recall is not part of the class comparison.</span>}
                    </p>
                    <p className="text-sm leading-relaxed text-foreground/80">
                        {phase === "STUDY_INTERRUPTED"
                            ? <span>The list is not shown again. The digits and the recall follow; you will see your own result.</span>
                            : digitsLeft
                                ? <span>The remaining digits and the recall follow; you will see your own result.</span>
                                : <span>The recall follows; you will see your own result.</span>}
                    </p>
                    {!dialogOpen && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onContinueAfterInterruption} data-ewm-continue="interrupted">Continue</Button>}
                </div>
            )}

            {/* "End task" below the stage and the buttons on every screen after the start */}
            <EndTaskControl
                hidden={endPhase === null}
                label={<span>End task</span>}
                question={<span>End the task now? Your answers so far are then not evaluated.</span>}
                continueLabel={<span>Continue the task</span>}
                confirmLabel={<span>End the task</span>}
                pendingNote={<span>The task ends after the current word or digit.</span>}
                state={endTask.state}
                onRequest={onRequestEnd}
                onCancel={onCancelEnd}
                onConfirm={onConfirmEnd}
                armMs={EWM_TIMING.ARM_MS}
                keyGuard={keyGuard}
            />

            {/* the fit check measures this box: the runner's width up to the word
                box's 420 px (the stage's px-2 and the box's inset are BOX_INSET_PX), no height */}
            {(phase === "START" || phase === "PRACTICE_DONE") && (
                <div ref={probeRef} aria-hidden="true" className={cn(BOX_WIDTH, "invisible relative h-0 overflow-hidden")} data-ewm-probe="" />
            )}
        </div>
    )
}

// --- summary ---------------------------------------------------------------------------------

function formatNumber(value: number, locale: string, digits = 1): string {
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: digits }).format(value)
}

// a sign only on a value that does not round to zero
function signedPoints(value: number | null, locale: string): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    const rounded = Number(value.toFixed(1))
    if (rounded === 0) return formatNumber(0, locale)
    return `${rounded > 0 ? "+" : "−"}${formatNumber(Math.abs(rounded), locale)}`
}

// the words of a pool under their group headings; the own hits marked (✓ and bold)
const WordGroups = ({ language, hits, large }: { language: EwmLanguage; hits?: boolean[]; large?: boolean }) => (
    <div className={cn("grid gap-4", large ? "grid-cols-3 gap-x-[2vmin]" : "sm:grid-cols-3")} data-ewm-word-groups={language}>
        {ewmGroupsOfLanguage(language).map((group, groupIndex) => (
            <div key={group.category} className="min-w-0" data-ewm-group={group.category}>
                <div className={cn("font-semibold", large ? "text-[clamp(1rem,2.2vmin,1.6rem)]" : "text-sm")}><GroupHeading category={group.category} /></div>
                <ul className={cn("mt-1 space-y-0.5", large ? "text-[clamp(0.95rem,2vmin,1.45rem)]" : "text-sm")}>
                    {group.words.map((word, index) => {
                        const hit = hits?.[groupIndex * EWM_STRUCTURE.WORDS_PER_GROUP + index] === true
                        return (
                            <li key={word} className={cn("flex items-baseline gap-1", hit && "font-semibold")} data-ewm-group-word={word} data-ewm-hit={hits ? String(hit) : undefined}>
                                <span aria-hidden="true" className="inline-block w-4 shrink-0 text-center">{hit ? "✓" : ""}</span>
                                <span lang={language}>{word}</span>
                                {hit && <span className="sr-only">(recalled)</span>}
                            </li>
                        )
                    })}
                </ul>
            </div>
        ))}
    </div>
)

const SummaryComp = ({ summary }: { summary: EwmSummary; shared?: boolean }) => {
    const locale = useLocale()
    const language: EwmLanguage = isEwmLanguage(summary.language) ? summary.language : "de"
    const percentText = (value: number | null) => (value === null ? NO_VALUE : `${formatNumber(value, locale)}${percentSuffix(locale)}`)
    const scale = [percentText(0), percentText(50), percentText(100)] as const
    const hasValues = summary.negRecalled !== null && summary.toolRecalled !== null && summary.mixedRecalled !== null
    const hits = typeof summary.hitsBase === "string" ? summary.hitsBase.split("|").map((item) => item === "1") : undefined
    const others = (summary.unknownEntries ?? 0) + (summary.practiceWordEntries ?? 0)
    const recallSeconds = summary.recallMs === null ? null : Math.round(summary.recallMs / 1000)
    const count = (recalled: number | null) => <span><span>{recalled ?? NO_VALUE}</span><span> of 12</span></span>

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Emotional word memory and semantic relatedness</p>
            {summary.skipped && <p className="text-sm font-medium leading-relaxed text-foreground" data-ewm-personal="skipped">You skipped the task.</p>}
            {summary.aborted && <p className="text-sm font-medium leading-relaxed text-foreground" data-ewm-personal="aborted">You ended the task early. No result was computed.</p>}
            {summary.studyInterrupted && !summary.aborted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-ewm-personal="interrupted">
                    {summary.interruptPhase === "digits"
                        ? <span>The digit task was interrupted; this recall is not part of the class comparison.</span>
                        : <span>The word list was interrupted; this recall is not part of the class comparison.</span>}
                </p>
            )}
            {!summary.studyInterrupted && summary.repeat && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-ewm-personal="repeat">This run repeats an earlier start on this device. It is counted apart and is not part of the class results.</p>
            )}
            {hasValues && (
                <>
                    <p className="text-sm leading-relaxed text-foreground/85" data-ewm-personal="difference">
                        <span>Your difference, negative minus tool words: </span>
                        <strong className="tabular-nums" data-ewm-personal-effect={summary.diffNegTool ?? ""}>{signedPoints(summary.diffNegTool, locale)}</strong>
                        <span> points.</span>{" "}
                        <span>Descriptive comparisons: negative minus mixed words</span>{" "}{signedPoints(summary.diffNegMixed, locale)}<span> points, tool minus mixed words</span>{" "}{signedPoints(summary.diffToolMixed, locale)}<span> points.</span>{" "}
                        <span>With twelve words per group, each value moves in steps of about 8 points.</span>
                    </p>
                    <ShareBars
                        scaleLabels={scale}
                        items={[
                            { id: "neg", label: <GroupHeading category="neg" />, percent: summary.negPct, valueText: percentText(summary.negPct), detail: count(summary.negRecalled) },
                            { id: "tool", label: <GroupHeading category="tool" />, percent: summary.toolPct, valueText: percentText(summary.toolPct), detail: count(summary.toolRecalled) },
                            { id: "mixed", label: <GroupHeading category="mixed" />, percent: summary.mixedPct, valueText: percentText(summary.mixedPct), detail: count(summary.mixedRecalled) }
                        ]}
                    />
                    <p className="text-xs leading-relaxed text-muted-foreground" data-ewm-personal="entries">
                        <span>Your recall took</span>{" "}{recallSeconds}{takesSingular(recallSeconds, locale) ? <span> second</span> : <span> seconds</span>}{summary.recallEndedEarly && <span> (finished early)</span>}<span>.</span>{" "}
                        <span>Other entries (counted, not kept):</span>{" "}{others}<span>; repeated entries of a word:</span>{" "}{summary.repetitions ?? 0}<span>.</span>
                    </p>
                    {summary.entryCount === 0 && <p className="text-sm leading-relaxed text-foreground/85" data-ewm-personal="emptyRecall">You did not enter any words. Your recall counts as 0 %.</p>}
                </>
            )}
            {(hasValues || summary.studyInterrupted) && (
                <details className="rounded-xl border border-border/80 bg-muted/30 px-4 py-3" data-ewm-resolution="" open>
                    <summary className="cursor-pointer text-sm font-medium">The three word groups</summary>
                    <div className="mt-3 space-y-3">
                        <WordGroups language={language} hits={hasValues ? hits : undefined} />
                        {hasValues && <p className="text-xs text-muted-foreground">Ticked and bold: the words you recalled.</p>}
                    </div>
                </details>
            )}
            {/* the specification's resolution (on /try too, where no result hint is shown) */}
            <p className="text-sm leading-relaxed text-foreground/85" data-ewm-resolution-note="">A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.</p>
            {/* the specification: the immediate recall is named as a short version of its own */}
            <p className="text-sm leading-relaxed text-foreground/85" data-ewm-short-version="">This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.</p>
        </div>
    )
}

// the projector's panel after the reveal: the three word groups of every
// material language with counted runs (Lane Q2 panel data), before any run
// the interface language; no answers, no shares
// (two languages stand side by side, so both fit a 1280 x 720 projector)
const WordGroupsPanelComp = ({ data }: ProjectorPanelProps) => {
    const locale = useMaterialLocale("emotional_word_memory")
    const fromData = Array.isArray(data?.languages) ? (data.languages as unknown[]).filter(isEwmLanguage) : []
    const languages: EwmLanguage[] = fromData.length > 0 ? fromData : [ewmLanguageOf(locale)]
    const both = languages.length > 1
    return (
        <div className={cn(both ? "grid grid-cols-2 gap-x-[3vmin] gap-y-6" : "space-y-6")} data-ewm-panel={languages.join(" ")}>
            {languages.map((language) => (
                <section key={language} className={cn("min-w-0 space-y-3", both && language !== languages[0] && "border-l border-slate-300 pl-[3vmin]")} data-ewm-panel-language={language}>
                    {both && (
                        <h3 className="text-[clamp(1rem,2.2vmin,1.6rem)] font-bold">
                            {language === "de" ? <span>German word list</span> : <span>English word list</span>}
                        </h3>
                    )}
                    <WordGroups language={language} large />
                </section>
            ))}
        </div>
    )
}

export const emotionalWordMemoryTask: TaskNode<EmotionalWordMemorySettings, EwmRecord, EwmSummary> = {
    taskName: "emotional_word_memory",
    taskVersion: EMOTIONAL_WORD_MEMORY_TASK_VERSION,
    displayName: "Remembering a word list",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    ProjectorPanel: { label: "Show the word groups", labelKey: "pages.instructorSession.projector.taskPanel.emotional_word_memory", Component: WordGroupsPanelComp },
    computeSummary: (records) => computeEwmSummary(records),
    validateConfig: () => ({})
}

