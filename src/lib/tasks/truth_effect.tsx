"use client"
// Illusory truth: repetition and credibility, shown to students as "Judging
// statements". Three parts after an optional practice ("Practise the
// controls": the off-topic sentence once through all three parts):
//
// 1. Exposure: the 12 statements of the assigned list (form A: list A, form
//    B: list B), each for a fixed 6 s, then 300 ms blank (75.6 s), with the
//    question "How interesting do you find this statement?" and four
//    buttons (digit keys 1-4). Answers count from 1 s after the onset; the
//    choice stays quietly marked, can be changed until the 6 s end and the
//    last one counts. Without an answer the time runs out unchanged.
// 2. Filler: the digits 3, 8, 1, 6, 7, 2, 9, 4, 5, 0, 3 s each, even (F) or
//    odd (J) or two large buttons; no feedback.
// 3. Test: all 24 statements in a new order, each until a choice on the
//    six-step scale (digit keys 1-6, answers from 1 s) or 12 s, then 300 ms
//    blank; after 12 s "No answer recorded" for 1 s, without a solution.
//
// The orders come from truthEffectLogic.ts (no two statements about the
// same planet in a row; in the test at most three equal truth or
// repetition states in a row). A hidden page voids the statement on screen
// (exposure: it drops out of the repetition analysis; test: the question
// is interrupted, missing) and pauses; after Continue the next statement
// follows, nothing is shown twice. A window that loses the focus during an
// exposure statement voids that statement too, without a pause; so does an
// exposure statement that begins without the focus or after a blur in the
// blank before it, and one during which the focus comes back. "End task"
// (with a confirmation) is offered from the first exposure statement on:
// opening it voids the item on screen like a pause; a confirmed end sends
// the run as aborted, and the result page shows that student the facts of
// the statements already seen at once (HeldView). The first exposure
// statement sets a marker on the device for this material version
// (repeatMarker.ts): a later run on the device, in any session or on /try,
// is flagged as a repeat.
//
// The statements come in the material of the page's language, frozen at the
// start of the run (v0.23: a French, Spanish, Italian or Brazilian Portuguese, December 2026: a Greek, Polish, Turkish, Chinese or Japanese, January 2027: an Arabic, Persian, Hebrew or Hungarian
// page gets its own set, every other page the German one, "Astronomie DE 1",
// with the "Task language" notice on English pages); the run records its
// material version, and the result page shows the facts in the run's
// material. One font, size, colour and box for every statement.
import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { cn } from "@/lib/utils"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, materialMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { NO_VALUE } from "./summaryFormat"
import { TE_INTEREST_VALUES, TE_STRUCTURE, TE_TIMING, TE_TRUTH_VALUES, TRUTH_EFFECT_TASK_VERSION, type TruthEffectSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { TimedRatingScale, type RatingInputMode } from "./TimedRatingScale"
import {
    buildTeRunPlan,
    computeTruthEffectSummary,
    exposureVoidAtOnset,
    exposureVoidOnFocusChange,
    isEvenDigit,
    parseTeItems,
    seenStatementIds,
    teAbortPhase,
    teFormForAssignment,
    teMaterialForLocale,
    teMaterialOfSummary,
    type TeEndRecord,
    type TeItemResult,
    type TeRecord,
    type TeRunPhase,
    type TeSummary,
    type TeVoidReason
} from "./truthEffectLogic"
import { TE_MATERIAL, TE_PLANETS, teLangTag, teMaterialVersions, teSourceOf, teStatementIn, type TeMaterial, type TePlanet } from "./truthEffectMaterials"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { localeInfo, numberTag } from "../locale"
import { MaterialLanguageNotice } from "@/components/tasks/MaterialLanguageNotice"
import { keyToken } from "@/lib/keys"

// --- shared pieces ----------------------------------------------------------------

// one font, size and colour for every statement, in the same box: fixed CSS
// pixels that never follow the window, so nothing moves between statements
const STAGE_WIDTH = "w-full max-w-[600px]"
const STATEMENT_BOX_CLASS = `${STAGE_WIDTH} flex h-[150px] items-center justify-center overflow-hidden rounded-3xl border border-slate-300 bg-white px-5 text-center text-slate-900 [@media(max-height:480px)]:h-[120px]`
const STATEMENT_TEXT_CLASS = "text-[20px] font-medium leading-[1.45]"
// the six truth steps: two rows of three on phones, one row from 620 px
const TRUTH_GRID = "grid grid-cols-3 gap-1.5 min-[620px]:grid-cols-6"
const INTEREST_GRID = "grid grid-cols-4 gap-1.5"
const LABELLED_BUTTON = "min-h-[60px] flex-col gap-0.5 px-1 py-1.5 leading-tight"
// the response area keeps its height while a statement gives way to the blank
const RESPONSE_AREA = {
    exposure: "min-h-[132px]",
    filler: "min-h-[132px]",
    test: "min-h-[236px] min-[620px]:min-h-[150px]"
} as const

const PROGRESS_TOTAL = TE_STRUCTURE.EXPOSED + TE_STRUCTURE.FILLER_DIGITS + TE_STRUCTURE.STATEMENTS

// the labels of the scales (English here, German through the runtime copy)
const InterestLabel = ({ value }: { value: number }) => (
    <>
        <span className="text-base font-bold">{value}</span>
        <span className="sr-only"> · </span>
        <span className="text-[12px] font-medium">
            {value === 1 ? "not at all" : value === 2 ? "a little" : value === 3 ? "fairly" : "very"}
        </span>
    </>
)

const TruthLabel = ({ value }: { value: number }) => (
    <>
        <span className="text-base font-bold">{value}</span>
        <span className="sr-only"> · </span>
        <span className="hyphens-auto break-words text-[12px] font-medium">
            <TruthStepText value={value} />
        </span>
    </>
)

const TruthStepText = ({ value }: { value: number }) => (
    <>
        {value === 1 ? "certainly false"
            : value === 2 ? "rather false"
                : value === 3 ? "possibly false"
                    : value === 4 ? "possibly true"
                        : value === 5 ? "rather true"
                            : "certainly true"}
    </>
)

const InstructionsComp = () => {
    const locale = useLocale()
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Judging statements</h3>
            <p>You will see short statements about astronomy. Some are correct, others are false. First you rate how interesting you find the statements. Another rating follows later. Please do not look anything up during the task and answer on your own.</p>
            <p>In a classroom session, the resolution and the results appear after the instructor releases them.</p>
            {/* the statements in the page's language where a set exists (fr, es, it, pt, el, pl, tr, zh, ja, ar, fa, he, hu), else German (Astronomie DE 1) */}
            <MaterialLanguageNotice task="truth_effect" />
            <p className="mt-4 text-sm italic text-muted-foreground">Three parts: interest ratings, a short digit task, a second rating</p>
        </div>
    )
}

// --- runner ---------------------------------------------------------------------------

type Phase = "START" | "BLANK" | "EXPOSURE" | "FILLER_INTRO" | "FILLER" | "TEST_INTRO" | "TEST" | "NO_ANSWER" | "PRACTICE_DONE" | "PAUSED" | "ABORT_CONFIRM" | "DONE" | "COMPLETE"
type Stage = "practice" | "main"
type Section = TeRunPhase

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "FILLER_INTRO", "TEST_INTRO", "PRACTICE_DONE", "PAUSED", "ABORT_CONFIRM"])
// where "End task" is offered (from the first exposure statement on)
const ABORTABLE_PHASES: ReadonlySet<Phase> = new Set<Phase>(["BLANK", "EXPOSURE", "FILLER_INTRO", "FILLER", "TEST_INTRO", "TEST", "NO_ANSWER", "PAUSED"])

interface InterestState {
    value: number | null
    firstMs: number | null
    lastMs: number | null
    changes: number
}

const freshInterest = (): InterestState => ({ value: null, firstMs: null, lastMs: null, changes: 0 })

// the items of a part: the practice has one statement and two digits
function lengthOf(part: Section, practice: boolean): number {
    if (practice) return part === "filler" ? TE_STRUCTURE.PRACTICE_DIGITS : 1
    return part === "exposure" ? TE_STRUCTURE.EXPOSED : part === "filler" ? TE_STRUCTURE.FILLER_DIGITS : TE_STRUCTURE.STATEMENTS
}

function digitAt(practice: boolean, at: number): number {
    return (practice ? TE_MATERIAL.practiceDigits[at] : TE_MATERIAL.fillerDigits[at]) ?? 0
}

function elapsedSince(onset: number | null): number {
    return onset !== null ? performance.now() - onset : 0
}

const RunnerComp = ({ assignment, onComplete }: {
    config: TruthEffectSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: TeRecord[]) => void
}) => {
    const locale = useLocale()
    // the material of the session's material language, else of the page's
    // language (v0.25), at the start, for the whole run (a German, English,
    // French, Spanish, Italian, Portuguese, Greek, Polish, Turkish, Chinese, Japanese, Arabic, Persian, Hebrew or Hungarian set); the "Task language" notice
    // decides itself whether the page has a set of its own
    // the page tag as it is (review F3): a tag outside the registry (nl, zz, empty) gets the German fallback, as the notice and the recorded material language say
    const materialLocale = useMaterialLocale("truth_effect")
    const [{ material }] = useState(() => teMaterialForLocale(materialLocale))
    const isTouchDevice = useTouchDevice()
    // the material form the server assigned (or a draw on /try) and both
    // orders, kept for the run; the run context is not needed: the repeat
    // marker is per material version, in every session and on /try
    const [plan] = useState(() => buildTeRunPlan(teFormForAssignment(assignment)))
    // this device has seen the exposure of this material before (any session, any run, /try)
    const markerKey = materialMarkerKey("truth_effect", material.version)
    // any set counts: a device that rated the German statements is not naive for the French ones
    const [repeat] = useState(() => teMaterialVersions().some((version) => hasRepeatMarker(materialMarkerKey("truth_effect", version))))
    const keyGuard = useKeyPressGuard()
    // the statement describes the rating group, so a screen reader reads it
    const statementId = useId()

    const [phase, setPhase] = useState<Phase>("START")
    const [stage, setStage] = useState<Stage>("practice")
    const [section, setSection] = useState<Section>("exposure")
    const [index, setIndex] = useState(0)
    const [presentation, setPresentation] = useState(0)
    const [interest, setInterest] = useState<number | null>(null)
    const [fillerAnswer, setFillerAnswer] = useState<"even" | "odd" | null>(null)
    // the pause voided the item on screen
    const [pauseVoided, setPauseVoided] = useState(false)
    const [practiced, setPracticed] = useState(false)
    const [progress, setProgress] = useState(0)

    const recordsRef = useRef<TeRecord[]>([])
    // the state as the event handlers and timers must see it, at once
    const phaseRef = useRef<Phase>("START")
    const stageRef = useRef<Stage>("practice")
    const cursorRef = useRef<{ section: Section; index: number }>({ section: "exposure", index: 0 })
    // every presentation gets a number; one record per number
    const presentationRef = useRef(0)
    const recordedRef = useRef(0)
    const onsetRef = useRef<number | null>(null)
    const interestRef = useRef<InterestState>(freshInterest())
    const fillerRef = useRef<{ answer: "even" | "odd" | null; rtMs: number | null }>({ answer: null, rtMs: null })
    const earlyRef = useRef(0)
    // why the exposure statement on screen does not count (blur: it runs on)
    const voidRef = useRef<TeVoidReason | null>(null)
    // the window lost the focus in the blank before an exposure statement:
    // that statement does not count (cleared at the next onset, at the end
    // of the part and by a pause)
    const pendingBlurRef = useRef(false)
    // the screen "End task" was asked on (the part of an end on an intro screen)
    const abortFromRef = useRef<Phase | null>(null)
    // "Continue the task": the focus returns once the dialog has gone
    const refocusRef = useRef(false)
    // what follows the blank, and what Continue (or "Continue the task") does
    const afterBlankRef = useRef<() => void>(() => undefined)
    const blankMsRef = useRef<number>(TE_TIMING.BLANK_MS)
    const resumeRef = useRef<() => void>(() => undefined)
    const pausesRef = useRef(0)
    const armedAtRef = useRef(0)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const endButtonRef = useRef<HTMLButtonElement>(null)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + TE_TIMING.ARM_MS
        setPhase(next)
    }, [])
    // the first screen arms like the later ones
    useEffect(() => {
        armedAtRef.current = performance.now() + TE_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    // the screen's main button takes the focus, so keyboard users press Enter
    useEffect(() => {
        if (phase === "START" || phase === "PRACTICE_DONE" || phase === "FILLER_INTRO" || phase === "TEST_INTRO" || phase === "PAUSED") {
            screenButtonRef.current?.focus({ preventScroll: true })
        }
    }, [phase])
    // after "Continue the task": the focus returns to "End task" (else the
    // screen's button) once the dialog has left the page
    useEffect(() => {
        if (!refocusRef.current || phase === "ABORT_CONFIRM") return
        refocusRef.current = false
        const target = endButtonRef.current ?? screenButtonRef.current
        target?.focus({ preventScroll: true })
    }, [phase])

    // the statement of a part's place (the practice sentence in the practice)
    const statementAt = useCallback((part: Section, at: number, practice: boolean) => {
        if (practice) return { id: null, text: material.practiceSentence }
        // the plan holds the ids (the same in every set); the text comes from the run's material
        const statement = part === "exposure" ? plan.exposure[at] : plan.test[at]
        return { id: statement?.id ?? null, text: statement ? teStatementIn(material, statement.id)?.text ?? "" : "" }
    }, [material, plan])

    const reportMainProgress = useCallback(() => {
        if (stageRef.current !== "main") return
        const done = recordsRef.current.filter((record) => record.kind !== "end" && !record.isPractice).length
        setProgress(done)
        reportTaskProgress(done, PROGRESS_TOTAL)
    }, [])

    const pushRecord = useCallback((record: TeRecord) => {
        recordsRef.current = [...recordsRef.current, record]
        reportMainProgress()
    }, [reportMainProgress])

    const blank = useCallback((ms: number, then: () => void) => {
        blankMsRef.current = ms
        afterBlankRef.current = then
        go("BLANK")
    }, [go])

    // a statement or a digit appears
    const present = useCallback((part: Section, at: number) => {
        presentationRef.current += 1
        cursorRef.current = { section: part, index: at }
        onsetRef.current = null
        earlyRef.current = 0
        // an exposure statement that begins without the window's focus, or
        // after a blur in the blank before it, does not count as seen
        voidRef.current = part === "exposure"
            ? exposureVoidAtOnset({ hasFocus: typeof document.hasFocus === "function" ? document.hasFocus() : null, pendingBlur: pendingBlurRef.current })
            : null
        pendingBlurRef.current = false
        interestRef.current = freshInterest()
        fillerRef.current = { answer: null, rtMs: null }
        setSection(part)
        setIndex(at)
        setInterest(null)
        setFillerAnswer(null)
        setPresentation(presentationRef.current)
        // the first exposure statement of the run marks the device for this material
        if (part === "exposure" && at === 0 && stageRef.current === "main") setRepeatMarker(markerKey)
        go(part === "exposure" ? "EXPOSURE" : part === "filler" ? "FILLER" : "TEST")
    }, [go, markerKey])

    // the end of the run: complete, or ended with "End task"
    const finish = useCallback((aborted: boolean) => {
        const { section: part } = cursorRef.current
        const end: TeEndRecord = {
            kind: "end",
            form: plan.form,
            orderSeed: plan.seed,
            materialVersion: material.version,
            uiLanguage: locale,
            testComplete: !aborted,
            aborted,
            // on the screen before the filler or the test: the coming part
            abortPhase: aborted ? teAbortPhase(abortFromRef.current, part) : null,
            pauses: pausesRef.current,
            repeat,
            practiced
        }
        recordsRef.current = [...recordsRef.current, end]
        if (aborted) {
            go("COMPLETE")
            onCompleteRef.current(recordsRef.current)
            return
        }
        go("DONE")
    }, [go, locale, material.version, plan, practiced, repeat])

    // after the current item: the next one, the next part or the end
    const proceed = useCallback(() => {
        const { section: part, index: at } = cursorRef.current
        const practice = stageRef.current === "practice"
        if (at + 1 < lengthOf(part, practice)) {
            present(part, at + 1)
            return
        }
        if (part === "exposure") {
            // a blur in the blank after the last statement voids nothing
            pendingBlurRef.current = false
            if (practice) present("filler", 0)
            else go("FILLER_INTRO")
        } else if (part === "filler") {
            if (practice) blank(TE_TIMING.BLANK_MS, () => present("test", 0))
            else go("TEST_INTRO")
        } else if (practice) {
            // the frame's practice label goes off now
            reportPracticeEnded()
            go("PRACTICE_DONE")
        } else {
            finish(false)
        }
    }, [blank, finish, go, present])

    // --- the three kinds of items end ----------------------------------------------------

    const finishExposure = useCallback((voided: TeVoidReason | null) => {
        if (recordedRef.current === presentationRef.current) return false
        recordedRef.current = presentationRef.current
        const onset = onsetRef.current
        const state = interestRef.current
        const { id } = statementAt("exposure", cursorRef.current.index, stageRef.current === "practice")
        pushRecord({
            kind: "exposure",
            isPractice: stageRef.current === "practice",
            position: cursorRef.current.index + 1,
            itemId: id,
            interest: state.value,
            interestFirstMs: state.firstMs,
            interestLastMs: state.lastMs,
            interestChanges: state.changes,
            earlyPresses: earlyRef.current,
            shownMs: onset !== null ? Math.round(performance.now() - onset) : null,
            voided: voided ?? voidRef.current,
            timestampIso: new Date().toISOString()
        })
        return true
    }, [pushRecord, statementAt])

    const finishDigit = useCallback((voided: boolean) => {
        if (recordedRef.current === presentationRef.current) return false
        recordedRef.current = presentationRef.current
        const digit = digitAt(stageRef.current === "practice", cursorRef.current.index)
        const { answer, rtMs } = fillerRef.current
        pushRecord({
            kind: "filler",
            isPractice: stageRef.current === "practice",
            position: cursorRef.current.index + 1,
            digit,
            answer,
            correct: answer === null ? null : (answer === "even") === isEvenDigit(digit),
            rtMs,
            voided,
            timestampIso: new Date().toISOString()
        })
        return true
    }, [pushRecord])

    const finishTest = useCallback((outcome: { rating: number; rtMs: number; mode: RatingInputMode } | { timeout: true } | { interrupted: "hidden" | "abort" }) => {
        if (recordedRef.current === presentationRef.current) return false
        recordedRef.current = presentationRef.current
        const { id } = statementAt("test", cursorRef.current.index, stageRef.current === "practice")
        const answered = "rating" in outcome
        pushRecord({
            kind: "test",
            isPractice: stageRef.current === "practice",
            position: cursorRef.current.index + 1,
            itemId: id,
            rating: answered ? outcome.rating : null,
            rtMs: answered ? Math.round(outcome.rtMs) : null,
            mode: answered ? outcome.mode : null,
            status: answered ? "answered" : "timeout" in outcome ? "timeout" : "interrupted",
            earlyPresses: earlyRef.current,
            interruptReason: "interrupted" in outcome ? outcome.interrupted : null,
            timestampIso: new Date().toISOString()
        })
        return true
    }, [pushRecord, statementAt])

    // --- interruptions: a hidden page, the abort dialog, a window blur --------------------------

    // the item on screen is void (or the screen just waits); returns what
    // Continue does afterwards
    const suspend = useCallback((cause: "hidden" | "abort"): { resume: () => void; voided: boolean } | null => {
        const now = phaseRef.current
        if (now === "EXPOSURE") {
            finishExposure(cause)
            return { resume: () => blank(TE_TIMING.BLANK_MS, proceed), voided: true }
        }
        if (now === "FILLER") {
            finishDigit(true)
            return { resume: proceed, voided: true }
        }
        if (now === "TEST") {
            finishTest({ interrupted: cause })
            return { resume: () => blank(TE_TIMING.BLANK_MS, proceed), voided: true }
        }
        if (now === "BLANK") {
            const pending = afterBlankRef.current
            return { resume: () => blank(TE_TIMING.BLANK_MS, pending), voided: false }
        }
        if (now === "NO_ANSWER") return { resume: () => blank(TE_TIMING.BLANK_MS, proceed), voided: false }
        return null
    }, [blank, finishDigit, finishExposure, finishTest, proceed])

    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) return
            const suspended = suspend("hidden")
            if (!suspended) return
            resumeRef.current = suspended.resume
            pausesRef.current += 1
            // Continue starts afresh: the onset checks the focus again
            pendingBlurRef.current = false
            setPauseVoided(suspended.voided)
            go("PAUSED")
        }
        // the window without focus during an exposure statement: it does not
        // count as seen, but it runs on (no pause); in the blank before an
        // exposure statement the blur voids that statement
        const onBlur = (event: FocusEvent) => {
            if (event.target !== window) return
            if (phaseRef.current === "EXPOSURE") voidRef.current = exposureVoidOnFocusChange(voidRef.current)
            else if (phaseRef.current === "BLANK" && cursorRef.current.section === "exposure") pendingBlurRef.current = true
        }
        // the focus comes back during an exposure statement: it was lost
        // before the onset or during the statement, so the statement is void
        const onFocus = (event: FocusEvent) => {
            if (event.target === window && phaseRef.current === "EXPOSURE") voidRef.current = exposureVoidOnFocusChange(voidRef.current)
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        window.addEventListener("focus", onFocus)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
            window.removeEventListener("focus", onFocus)
        }
    }, [go, suspend])

    // --- timing ------------------------------------------------------------------------------

    // the onset of a statement or digit: when it reaches the DOM, again at the
    // start of the frame that paints it
    useLayoutEffect(() => {
        if (phase !== "EXPOSURE" && phase !== "FILLER" && phase !== "TEST") return
        const shown = presentation
        onsetRef.current = performance.now()
        const frame = requestAnimationFrame((timestamp) => {
            if (presentationRef.current === shown) onsetRef.current = timestamp
        })
        return () => cancelAnimationFrame(frame)
    }, [phase, presentation])

    // the fixed durations, measured from the onset: the exposure ends after
    // 6 s whatever the answer, a digit after 3 s, a truth rating after 12 s
    useEffect(() => {
        const limit = phase === "EXPOSURE" ? TE_TIMING.EXPOSURE_MS : phase === "FILLER" ? TE_TIMING.DIGIT_MS : phase === "TEST" ? TE_TIMING.TRUTH_LIMIT_MS : null
        if (limit === null) return
        const shown = presentation
        let timer = 0
        const arm = () => {
            const onset = onsetRef.current
            const elapsed = onset !== null ? performance.now() - onset : 0
            if (elapsed < limit) {
                timer = window.setTimeout(arm, limit - elapsed)
                return
            }
            if (presentationRef.current !== shown) return
            if (phaseRef.current === "EXPOSURE") {
                if (finishExposure(null)) blank(TE_TIMING.BLANK_MS, proceed)
            } else if (phaseRef.current === "FILLER") {
                if (finishDigit(false)) proceed()
            } else if (phaseRef.current === "TEST") {
                if (finishTest({ timeout: true })) go("NO_ANSWER")
            }
        }
        timer = window.setTimeout(arm, limit)
        return () => window.clearTimeout(timer)
    }, [blank, finishDigit, finishExposure, finishTest, go, phase, presentation, proceed])

    // the blank, "No answer recorded" and the closing line
    useEffect(() => {
        if (phase === "BLANK") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "BLANK") afterBlankRef.current()
            }, blankMsRef.current)
            return () => window.clearTimeout(timer)
        }
        if (phase === "NO_ANSWER") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "NO_ANSWER") blank(TE_TIMING.BLANK_MS, proceed)
            }, TE_TIMING.NO_ANSWER_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "DONE") {
            const timer = window.setTimeout(() => {
                go("COMPLETE")
                onCompleteRef.current(recordsRef.current)
            }, TE_TIMING.DONE_MS)
            return () => window.clearTimeout(timer)
        }
    }, [blank, go, phase, proceed])

    // --- answers ------------------------------------------------------------------------------

    const onInterest = (value: number) => {
        if (phaseRef.current !== "EXPOSURE" || recordedRef.current === presentationRef.current) return
        const at = Math.round(elapsedSince(onsetRef.current))
        const state = interestRef.current
        if (state.value === null) state.firstMs = at
        else if (state.value !== value) state.changes += 1
        state.value = value
        state.lastMs = at
        setInterest(value)
    }

    const onTruth = (value: number, mode: RatingInputMode) => {
        if (phaseRef.current !== "TEST") return
        const rtMs = elapsedSince(onsetRef.current)
        // a choice after the limit (a late timer) is no answer
        if (rtMs > TE_TIMING.TRUTH_LIMIT_MS) {
            if (finishTest({ timeout: true })) go("NO_ANSWER")
            return
        }
        if (finishTest({ rating: value, rtMs, mode })) blank(TE_TIMING.BLANK_MS, proceed)
    }

    const answerDigit = useCallback((answer: "even" | "odd") => {
        if (phaseRef.current !== "FILLER" || recordedRef.current === presentationRef.current) return
        fillerRef.current = { answer, rtMs: Math.round(elapsedSince(onsetRef.current)) }
        setFillerAnswer(answer)
    }, [])

    // F = even, J = odd during the filler (a fresh press only)
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            const key = keyToken(event)
            if (key !== "f" && key !== "j") return
            if (phaseRef.current !== "FILLER") return
            event.preventDefault()
            if (!keyGuard.keyDown(event)) return
            answerDigit(key === "f" ? "even" : "odd")
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [answerDigit, keyGuard])

    // --- the buttons of the screens -------------------------------------------------------------

    // a part begins: its first item after the blank (the progress line and
    // the response area of the blank already belong to it)
    const beginPart = (part: Section) => {
        cursorRef.current = { section: part, index: 0 }
        setSection(part)
        setIndex(0)
        blank(TE_TIMING.BLANK_MS, () => present(part, 0))
    }
    const onStartPractice = () => {
        if (!isArmed()) return
        stageRef.current = "practice"
        setStage("practice")
        setPracticed(true)
        beginPart("exposure")
    }
    const onStartMain = () => {
        if (!isArmed()) return
        stageRef.current = "main"
        setStage("main")
        reportTaskProgress(0, PROGRESS_TOTAL)
        beginPart("exposure")
    }
    const onFillerStart = () => {
        if (isArmed()) beginPart("filler")
    }
    const onTestStart = () => {
        if (isArmed()) beginPart("test")
    }
    const onResume = () => {
        if (!isArmed() || document.hidden) return
        resumeRef.current()
    }
    // "End task": the item on screen is void like in a pause, then the confirmation
    const onAskEnd = () => {
        const now = phaseRef.current
        if (stageRef.current !== "main" || !ABORTABLE_PHASES.has(now)) return
        abortFromRef.current = now
        if (now === "PAUSED") {
            go("ABORT_CONFIRM")
            return
        }
        if (now === "FILLER_INTRO" || now === "TEST_INTRO") {
            resumeRef.current = () => go(now)
        } else {
            const suspended = suspend("abort")
            if (!suspended) return
            resumeRef.current = suspended.resume
        }
        go("ABORT_CONFIRM")
    }
    const onCancelEnd = () => {
        if (!isArmed()) return
        // the "End task" button is back only after the next render
        refocusRef.current = true
        resumeRef.current()
    }
    const onConfirmEnd = () => {
        if (isArmed()) finish(true)
    }

    if (phase === "COMPLETE") return null

    const practice = stage === "practice"
    const onItem = phase === "EXPOSURE" || phase === "FILLER" || phase === "TEST"
    const inParts = onItem || phase === "BLANK" || phase === "NO_ANSWER"
    const current = section !== "filler" ? statementAt(section, index, practice) : null
    const showStatement = (phase === "EXPOSURE" || phase === "TEST") && current
    const digit = phase === "FILLER" ? digitAt(practice, index) : null
    const canEnd = !practice && ABORTABLE_PHASES.has(phase)

    return (
        <div
            className="flex w-full max-w-2xl flex-col items-center gap-3 [@media(max-height:480px)]:gap-2"
            data-te-phase={phase}
            data-te-stage={stage}
            data-te-section={inParts ? section : undefined}
            data-te-index={inParts ? index + 1 : undefined}
            data-te-item={showStatement ? current?.id ?? "practice" : undefined}
            data-te-form={plan.form}
            data-te-repeat={repeat ? "true" : undefined}
            data-te-progress-count={stage === "main" ? progress : undefined}
        >
            {practice && (inParts || phase === "PAUSED") && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center [@media(max-height:480px)]:gap-2">
                    {/* a page without a set of its own, or a session whose material language is not the page's (v0.25) */}
                    <MaterialLanguageNotice task="truth_effect" className="text-sm text-muted-foreground" />
                    <p className="text-base text-foreground/85">Optional: practise the controls once with a sentence that is not part of the task.</p>
                    <div className="flex flex-wrap justify-center gap-2">
                        <Button ref={screenButtonRef} size="lg" onClick={onStartMain} data-te-start="">Start task</Button>
                        <Button variant="outline" size="lg" onClick={onStartPractice} data-te-practice="">Practise the controls</Button>
                    </div>
                </div>
            )}

            {inParts && (
                <div role="status" className="text-sm font-medium text-muted-foreground" data-te-progress="">
                    {practice
                        ? <span>Practice</span>
                        : section === "exposure"
                            ? <><span>Statement </span>{index + 1}<span> of 12</span></>
                            : section === "filler"
                                ? <><span>Digit </span>{index + 1}<span> of 10</span></>
                                : <><span>Statement </span>{index + 1}<span> of 24</span></>}
                </div>
            )}

            {inParts && section !== "filler" && (
                <div className={STATEMENT_BOX_CLASS} data-te-box="">
                    {showStatement && <p id={statementId} lang={teLangTag(material.language)} className={STATEMENT_TEXT_CLASS} data-te-statement="">{current?.text}</p>}
                </div>
            )}

            {inParts && section === "filler" && (
                <div className={STATEMENT_BOX_CLASS} data-te-box="filler">
                    {digit !== null && <span aria-live="off" className="text-[56px] font-bold leading-none tabular-nums" data-te-digit={digit}>{digit}</span>}
                </div>
            )}

            {inParts && (
                <div className={cn(STAGE_WIDTH, "flex flex-col items-stretch", RESPONSE_AREA[section])} data-te-response="">
                    {phase === "EXPOSURE" && (
                        <TimedRatingScale
                            key={presentation}
                            values={TE_INTEREST_VALUES}
                            renderValue={(value) => <InterestLabel value={value} />}
                            question={<span>How interesting do you find this statement?</span>}
                            describedBy={statementId}
                            armMs={TE_TIMING.ANSWER_DELAY_MS}
                            keyGuard={keyGuard}
                            digitKeys
                            changeable
                            selected={interest}
                            gridClassName={INTEREST_GRID}
                            buttonClassName={LABELLED_BUTTON}
                            onEarlyPress={() => {
                                earlyRef.current += 1
                            }}
                            onAnswer={(value) => onInterest(value)}
                        />
                    )}
                    {phase === "FILLER" && (
                        <div className="flex flex-col items-stretch gap-3" data-te-filler="">
                            <p className="text-center text-lg font-semibold">Choose for each digit: even or odd.</p>
                            <div className="grid grid-cols-2 gap-3">
                                {(["even", "odd"] as const).map((answer) => (
                                    <button
                                        key={answer}
                                        type="button"
                                        aria-pressed={fillerAnswer === answer}
                                        onClick={() => answerDigit(answer)}
                                        data-te-filler-answer={answer}
                                        className={cn(
                                            "flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-2xl border border-border bg-card text-lg font-semibold shadow-sm transition-colors [@media(hover:hover)]:hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                                            fillerAnswer === answer && "border-primary bg-primary/15 ring-1 ring-primary"
                                        )}
                                    >
                                        <span>{answer === "even" ? "even" : "odd"}</span>
                                        {!isTouchDevice && <kbd className="font-mono text-xs font-bold text-muted-foreground">{answer === "even" ? "F" : "J"}</kbd>}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    {phase === "TEST" && (
                        <TimedRatingScale
                            key={presentation}
                            values={TE_TRUTH_VALUES}
                            renderValue={(value) => <TruthLabel value={value} />}
                            question={<span>How sure are you that this statement is true?</span>}
                            describedBy={statementId}
                            armMs={TE_TIMING.ANSWER_DELAY_MS}
                            limitMs={TE_TIMING.TRUTH_LIMIT_MS}
                            keyGuard={keyGuard}
                            digitKeys
                            gridClassName={TRUTH_GRID}
                            buttonClassName={LABELLED_BUTTON}
                            onEarlyPress={() => {
                                earlyRef.current += 1
                            }}
                            onAnswer={onTruth}
                        />
                    )}
                </div>
            )}

            {/* the line keeps its height, so nothing moves when the note appears */}
            {inParts && (
                <p role="status" className="min-h-[1.75rem] text-base font-semibold text-foreground/80" data-te-note={phase === "NO_ANSWER" ? "noAnswer" : "off"}>
                    {phase === "NO_ANSWER" ? "No answer recorded" : ""}
                </p>
            )}

            {phase === "FILLER_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-te-filler-intro="">
                    <p className="text-lg font-semibold">Choose for each digit: even or odd.</p>
                    <p className="text-sm text-foreground/80">{isTouchDevice ? <span>Use the two large buttons.</span> : <span>F = even, J = odd, or the two large buttons.</span>}</p>
                    <Button ref={screenButtonRef} size="lg" onClick={onFillerStart}>Continue</Button>
                </div>
            )}

            {phase === "TEST_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-te-test-intro="">
                    <p className="text-lg font-semibold">How sure are you that this statement is true? You have already seen some of the statements; others are new. Use your knowledge and your own judgement.</p>
                    <Button ref={screenButtonRef} size="lg" onClick={onTestStart}>Continue</Button>
                </div>
            )}

            {phase === "PRACTICE_DONE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-te-practice-done="">
                    <p className="text-lg font-semibold">Practice finished. Now the task begins.</p>
                    <Button ref={screenButtonRef} size="lg" onClick={onStartMain} data-te-start="">Start task</Button>
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-te-paused={pauseVoided ? "voided" : "plain"}>
                    <p role="status" className="text-lg font-semibold">
                        {pauseVoided
                            ? "The task paused because the page was in the background. What was on screen is not counted. Continue when you are ready."
                            : "The task paused because the page was in the background. Continue when you are ready."}
                    </p>
                    <Button ref={screenButtonRef} size="lg" onClick={onResume}>Continue</Button>
                </div>
            )}

            {phase === "ABORT_CONFIRM" && (
                <div role="alertdialog" aria-labelledby="te-end-question" className="flex max-w-xl flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-center" data-te-confirm-end="">
                    <p id="te-end-question" className="text-sm font-semibold">End the task now? Your answers so far are saved, but this run gives no comparison. You will then see the facts behind the statements you have already seen.</p>
                    <div className="flex flex-wrap justify-center gap-2">
                        <Button autoFocus variant="outline" size="sm" onClick={onCancelEnd}>Continue the task</Button>
                        <Button variant="destructive" size="sm" onClick={onConfirmEnd} data-te-confirm-end-yes="">Yes, end the task</Button>
                    </div>
                </div>
            )}

            {phase === "DONE" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold">Done. Thank you.</p>
            )}

            {/* a deliberate end stays possible from the first statement on */}
            {canEnd && (
                <Button ref={endButtonRef} variant="ghost" size="sm" className="text-muted-foreground" onClick={onAskEnd} data-te-end-task="">End task</Button>
            )}
        </div>
    )
}

// --- the facts ------------------------------------------------------------------------------

const PlanetName = ({ planet }: { planet: TePlanet }) => (
    <>
        {planet === "mercury" ? "Mercury"
            : planet === "venus" ? "Venus"
                : planet === "mars" ? "Mars"
                    : planet === "jupiter" ? "Jupiter"
                        : planet === "saturn" ? "Saturn"
                            : "Neptune"}
    </>
)

// the person's own mark for a statement (the result page after the end
// only); a planned statement the run never reached is "not shown"
const OwnMark = ({ item }: { item: TeItemResult }) => {
    if (item.status === "u" && item.outcome === "notReached") {
        return <span className="text-xs text-muted-foreground" data-te-own={item.status}><span>not shown</span></span>
    }
    return (
        <span className="text-xs text-muted-foreground" data-te-own={item.status}>
            {item.status === "N" ? <span>new</span> : item.status === "R" ? <span>shown before</span> : item.status === "u" ? <span>not shown</span> : <span>shown before, not counted</span>}
            <span> · </span>
            {item.outcome === "answered" && item.rating !== null
                ? <><span>your rating: </span>{item.rating}<span> (</span><TruthStepText value={item.rating} /><span>)</span></>
                : item.outcome === "timeout" ? <span>no answer</span> : item.outcome === "interrupted" ? <span>interrupted</span> : <span>not reached</span>}
        </span>
    )
}

// The statements with "True" or "False" and the short correct information
// (highlighted for false statements), grouped by planet with the NASA page
// of each planet. ids: only these statements (the facts after an aborted
// run); items: the person's marks (the own result after the end); material:
// the set whose sentences and corrections are shown (the run's, v0.23)
const FactsList = ({ material, ids, items, variant = "page" }: { material: TeMaterial; ids?: readonly string[]; items?: readonly TeItemResult[]; variant?: "page" | "projector" }) => {
    const shown = ids ? new Set(ids) : null
    const lang = teLangTag(material.language)
    // the projector: the six planets side by side from 1280 px, so the 24
    // statements fit a 1366 x 768 projector without scrolling
    const projector = variant === "projector"
    return (
        <div className={cn("grid gap-3", projector ? "grid-cols-2 lg:grid-cols-3 xl:grid-cols-6" : "sm:grid-cols-2")} data-te-facts-list="">
            {TE_PLANETS.map((planet) => {
                const statements = material.statements.filter((statement) => statement.planet === planet && (!shown || shown.has(statement.id)))
                if (statements.length === 0) return null
                const source = teSourceOf(planet, material)
                return (
                    <section key={planet} className={cn("space-y-2 rounded-2xl border border-border/80 bg-card p-3 text-foreground", projector && "border-slate-200 bg-white text-slate-900")} data-te-planet={planet}>
                        <h4 className={cn("font-semibold", projector ? "text-[clamp(0.95rem,1.9vmin,1.4rem)]" : "text-sm")}><PlanetName planet={planet} /></h4>
                        <ul className="space-y-2">
                            {statements.map((statement) => {
                                const item = items?.find((entry) => entry.id === statement.id)
                                return (
                                    <li key={statement.id} className="space-y-0.5" data-te-fact={statement.id} data-te-truth={statement.truth ? "true" : "false"}>
                                        <p lang={lang} className={cn("leading-snug", projector ? "text-[clamp(0.8rem,1.6vmin,1.15rem)]" : "text-sm")}>{statement.text}</p>
                                        <p className={cn("leading-snug", projector ? "text-[clamp(0.8rem,1.6vmin,1.15rem)]" : "text-sm")}>
                                            {statement.truth
                                                ? <span className="font-semibold text-emerald-700">True</span>
                                                : <span className="font-semibold text-destructive">False</span>}
                                            <span> · </span>
                                            <span lang={lang} className={cn(!statement.truth && "rounded bg-amber-100 px-1 font-semibold text-amber-950")} data-te-correction={statement.truth ? undefined : ""}>{statement.fact}</span>
                                        </p>
                                        {item && <OwnMark item={item} />}
                                    </li>
                                )
                            })}
                        </ul>
                        <p className={cn(projector ? "text-[clamp(0.7rem,1.3vmin,0.95rem)] text-slate-600" : "text-xs text-muted-foreground")}>
                            <span>Source: </span>
                            <a href={source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2" data-te-source={planet}>{source.title}</a>
                        </p>
                    </section>
                )
            })}
        </div>
    )
}

// --- summary --------------------------------------------------------------------------------

// two decimals in the language of the page ("+0,50" in German), "+" for a
// positive difference
function formatPoints(value: number | null, locale: string, signed = false): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    const text = new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
    return signed && value > 0 ? `+${text}` : text
}

const SummaryComp = ({ summary }: { summary: TeSummary }) => {
    const locale = useLocale()
    const points = (value: number | null, signed = false) => formatPoints(value, locale, signed)
    const items = parseTeItems(summary.items)
    // the facts in the run's own material (its recorded version)
    const material = teMaterialOfSummary(summary as unknown as Record<string, unknown>) ?? TE_MATERIAL
    const complete = summary.testComplete === true
    return (
        <div className="space-y-5">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Illusory truth: repetition and credibility</p>

            {/* the specification: "Check the facts" comes first */}
            <section className="space-y-3" data-te-facts="">
                <h3 className="text-base font-semibold">Check the facts</h3>
                <p className="text-sm leading-relaxed text-foreground/85">All 24 statements with the correct information. Several statements were deliberately false; their correction is highlighted. Each planet links to its source.</p>
                <FactsList material={material} items={items} />
            </section>

            <section className="space-y-3" data-te-personal="">
                <h3 className="text-base font-semibold">Your ratings</h3>
                {summary.repeat === true && (
                    <p className="text-sm font-medium leading-relaxed text-foreground" data-te-personal-note="repeat">This device has seen these statements before. In a session such a run is counted separately and is not part of the class results.</p>
                )}
                {summary.aborted === true && (
                    <p className="text-sm font-medium leading-relaxed text-foreground" data-te-personal-note="aborted">You ended the task early. This run gives no comparison.</p>
                )}
                {complete && summary.truthEffectFalse === null && (
                    <p className="text-sm leading-relaxed text-foreground/85" data-te-personal-note="tooFew">There are not enough ratings of new and repeated false statements for the comparison.</p>
                )}
                <SummaryGrid>
                    <SummaryTile label="False statements: repeated − new" value={points(summary.truthEffectFalse, true)} unit="scale points" emphasis sub="mean truth rating, scale 1 to 6" />
                    <SummaryTile label="True statements: repeated − new" value={points(summary.truthEffectTrue, true)} unit="scale points" emphasis sub="mean truth rating, scale 1 to 6" />
                    <SummaryTile label="False, new" value={points(summary.falseNewMean)} sub={<><span>valid ratings: </span>{summary.nFalseNew}<span> of 6</span></>} />
                    <SummaryTile label="False, repeated" value={points(summary.falseRepeatedMean)} sub={<><span>valid ratings: </span>{summary.nFalseRepeated}<span> of 6</span></>} />
                    <SummaryTile label="True, new" value={points(summary.trueNewMean)} sub={<><span>valid ratings: </span>{summary.nTrueNew}<span> of 6</span></>} />
                    <SummaryTile label="True, repeated" value={points(summary.trueRepeatedMean)} sub={<><span>valid ratings: </span>{summary.nTrueRepeated}<span> of 6</span></>} />
                </SummaryGrid>
                {complete && (
                    <p className="text-xs leading-relaxed text-muted-foreground" data-te-counts="">
                        <span>Without an answer within 12 s: </span>{summary.missingTest}<span> · interrupted: </span>{summary.interruptedTest}<span> · statements shown before but not counted: </span>{summary.repeatedDropped}
                    </p>
                )}
                <p className="text-sm leading-relaxed text-foreground/85">A positive difference means higher truth ratings for statements you had seen before. With six statements per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.</p>
            </section>
        </div>
    )
}

// a deliberately ended run in a session before the reveal: the facts of the
// statements already seen, at once (the specification)
const HeldComp = ({ summary }: { summary: TeSummary }) => {
    const ids = seenStatementIds(summary)
    const material = teMaterialOfSummary(summary as unknown as Record<string, unknown>) ?? TE_MATERIAL
    return (
        <div className="space-y-3" data-te-held-facts="">
            <p className="text-sm font-medium leading-relaxed text-foreground">You ended the task early. Here are the facts behind the statements you have seen.</p>
            {ids.length > 0
                ? <FactsList material={material} ids={ids} />
                : <p className="text-sm text-foreground/80">You have not seen any statement yet.</p>}
            <p className="text-sm font-semibold leading-relaxed text-foreground" data-te-held-note="">Please discuss the statements only after the shared resolution.</p>
        </div>
    )
}

// the projector after the reveal: every statement with its correction, no
// ratings, in the material of the lecturer's page language (German on de
// pages, as before; English on en pages since Batch 11)
const ProjectorFactsComp = () => {
    // v0.25: the session's material language where the session fixes one
    const material = teMaterialForLocale(localeInfo(useMaterialLocale("truth_effect")).code).material
    return (
        <div className="space-y-3" data-te-projector-facts="">
            <FactsList material={material} variant="projector" />
        </div>
    )
}

export const truthEffectTask: TaskNode<TruthEffectSettings, TeRecord, TeSummary> = {
    taskName: "truth_effect",
    taskVersion: TRUTH_EFFECT_TASK_VERSION,
    displayName: "Judging statements",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    HeldView: HeldComp,
    heldViewFor: (summary) => summary.aborted === true,
    ProjectorPanel: { label: "Check the facts", labelKey: "pages.instructorSession.projector.taskPanel.truth_effect", Component: ProjectorFactsComp },
    computeSummary: (records) => computeTruthEffectSummary(records),
    validateConfig: () => ({})
}
