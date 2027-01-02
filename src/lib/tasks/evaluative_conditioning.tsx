"use client"
// Evaluative conditioning: names and word pairings, shown to students as
// "Names and Impressions" (v0.17.8). After the start screen ("Start rating",
// "Skip task") one practice rating of the made-up name Daku without a time
// limit, then "Continue" starts the ratings before: the six names one by one
// in a random order, "How pleasant does this name seem to you?" on seven
// buttons from -3 (very unpleasant) over 0 (neutral) to +3 (very pleasant),
// nothing preselected and no button focused, at most 6 s each with a quiet
// time bar; the first choice counts and 200 ms blank follow; after 6 s
// without a choice "No rating recorded" for 1 s, a missing value, never 0.
// Then a screen with "Start pairings" (and "Skip task") and the first block
// of 24 pairings: 400 ms fixation, the name alone 400 ms, the name with its
// word below 1200 ms, 400 ms blank (2.4 s each, 57.6 s per block, switched
// at the screen's frames, useTrialPhases), black text of one size on a light
// box in fixed CSS pixels; the word's place is reserved, so nothing moves.
// A self-ended pause ("Continue", "Skip task"), the second block, the
// sentence before the ratings after, the six names again in a new order,
// the twelve words on the same scale (at most 4 s each), then the six
// questions "Which words appeared mostly with this name?" with "pleasant
// words", "unpleasant words", "neutral words", "don't know" (at most 6 s
// each). Plan, records and scoring: evaluativeConditioningLogic.ts; numbers:
// taskMetadata.ts (EC_*).
//
// Interruptions: a hidden page, another window in front (window blur) or a
// change of the window width, the zoom, the pinch zoom, the orientation or
// the stimulus box during a block ends the run for good (the pairings are
// never shown again; the ratings before are kept; the summary is marked
// interrupted and stays out of the class figures). During a rating or a
// question a hidden page or a window blur pauses; after "Continue" the same
// item is shown once more with a fresh time limit, a second interruption
// voids it (both recorded). In the blank between two items it only pauses;
// on the screens, the practice and the pause nothing happens. The first
// fixation marks the device for the session run (repeatMarker.ts): a later
// run there is a repeat, kept apart by the server. From "Start pairings" to
// the end of the second block the screen stays on where the browser allows
// it (screenWakeLock.ts). Held keys and a double click never answer the next
// rating (the key-press guard; a rating ignores presses within 300 ms of its
// appearance, after the 200 ms blank). The names and words are the set of
// the page's language (v0.23: French, Spanish, Italian and Brazilian
// Portuguese have their own, Batch 11 English too, December 2026 Greek, Polish, Turkish, Chinese and Japanese, January 2027 Arabic, Persian, Hebrew and Hungarian;
// evaluativeConditioningMaterials.ts), resolved once per run and tagged with
// its language; every other page gets the German set (lang="de") and the
// "Task language" notice.
import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { ratingAnchorPlacements } from "./confirmedRatingScaleLogic"
import {
    EC_ANSWERS,
    buildEcRunPlan,
    computeEcSummary,
    decodeEcQuestions,
    drawEcSeed,
    ecAssignmentFrom,
    ecBlockPhases,
    ecChangeOf,
    ecKeyOfSummary,
    ecMeasuredPhaseMs,
    ecNamesPairedInRun,
    ecPairingsShown,
    ecPersonalValues,
    parseEcPhaseId,
    type EcAnswer,
    type EcBlockLog,
    type EcEndRecord,
    type EcInterruptReason,
    type EcItemStatus,
    type EcRecord,
    type EcSkipPoint,
    type EcSummary,
    type EcValence
} from "./evaluativeConditioningLogic"
import { EC_MATERIAL_SPEC, ecMaterialLanguageOfVersion, ecMaterialOfVersion, ecWordOf, type EcWordId } from "./evaluativeConditioningMaterials"
import { materialLangTag, resolveMaterial } from "./material/resolve"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { TaskRunContext } from "./runContext"
import { describeViewport, type StageGeometryInterruption } from "./stageGuard"
import { NO_VALUE } from "./summaryFormat"
import { EC_NAME_IDS, EC_RATING_VALUES, EC_STIMULUS_PX, EC_STRUCTURE, EC_TIMING, EVALUATIVE_CONDITIONING_TASK_VERSION, type EcNameId, type EvaluativeConditioningSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { TimedRatingScale, type RatingInputMode } from "./TimedRatingScale"
import type { KeyPressTracker } from "./keyPressGuard"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useStageGuard } from "./useStageGuard"
import { useTrialPhases } from "./useTrialPhases"
import { numberTag } from "../locale"
import { MaterialLanguageNotice } from "@/components/tasks/MaterialLanguageNotice"

// --- shared pieces ----------------------------------------------------------------------

// one font, size and colour for every name and word, on a light box in
// fixed CSS pixels that never follow the window or the theme
const STIMULUS_CLASS = "whitespace-nowrap font-sans font-semibold leading-none text-slate-900"
const STIMULUS_STYLE: CSSProperties = { fontSize: `${EC_STIMULUS_PX}px` }
const BOX_CLASS = "flex h-[140px] w-[280px] shrink-0 flex-col items-center justify-center overflow-hidden rounded-3xl border border-slate-300 bg-white px-3 text-center text-slate-900 [forced-color-adjust:none] [@media(max-height:480px)]:h-[110px]"
// the two places of a pairing: the name above, the word's place reserved below
const SLOT_CLASS = "flex h-[44px] items-center justify-center [@media(max-height:480px)]:h-[40px]"
// the response area keeps its height while a rating gives way to the blank
const RESPONSE_AREA = "flex min-h-[214px] w-full max-w-[460px] flex-col items-stretch [@media(max-height:480px)]:min-h-[150px]"
const PROGRESS_TOTAL = EC_STRUCTURE.NAMES * 2 + EC_STRUCTURE.PAIRINGS + EC_STRUCTURE.WORDS + EC_STRUCTURE.QUESTIONS
const BLOCK_PHASES = ecBlockPhases()

// The seven values in one row once the scale is 326 px wide (7 x 44 px
// with 3 px gaps: a 360 px phone, whose stage card leaves 328 px), with the
// shared 6 px gaps from 344 px on; narrower 4 + 3, the second row one
// column in (the layout of the shared Batch 3 scale, confirmedRatingScaleLogic.ts,
// whose one-row width of 344 px would wrap every phone below 376 px). The
// end texts under -3, 0 and +3 in one row, else as a list. Complete class
// literals, so Tailwind generates them.
const SCALE_GRID = "grid grid-cols-4 gap-1.5 [&>*:nth-child(5)]:col-start-2 [@container(min-width:326px)]:grid-cols-7 [@container(min-width:326px)]:gap-[3px] [@container(min-width:326px)]:[&>*:nth-child(5)]:col-start-auto [@container(min-width:344px)]:gap-1.5"
const SCALE_ANCHORS = {
    row: "flex flex-col gap-1 [@container(min-width:326px)]:grid [@container(min-width:326px)]:grid-cols-7 [@container(min-width:326px)]:gap-x-[3px] [@container(min-width:326px)]:gap-y-0 [@container(min-width:344px)]:gap-x-1.5",
    anchor: "flex items-baseline gap-2 [@container(min-width:326px)]:block",
    align: {
        start: "[@container(min-width:326px)]:text-left",
        center: "[@container(min-width:326px)]:text-center",
        end: "[@container(min-width:326px)]:text-right"
    },
    value: "[@container(min-width:326px)]:sr-only"
} as const
const QUESTION_GRID = "grid grid-cols-2 gap-1.5 sm:grid-cols-4"

type Section = "pre" | "post" | "word" | "question"
type Phase = "START" | "PRACTICE" | "RATE" | "BLANK" | "NOTE" | "PAUSED" | "PAIR_INTRO" | "BLOCK" | "PAUSE" | "POST_INTRO" | "WORD_INTRO" | "QUESTION_INTRO" | "INTERRUPTED" | "DONE" | "COMPLETE"
// what Continue after a pause does: show the item again, go on after a
// voided item, or go on (the blank between two items)
type PauseKind = "again" | "voided" | "plain"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PAUSED", "PAIR_INTRO", "PAUSE", "POST_INTRO", "WORD_INTRO", "QUESTION_INTRO", "INTERRUPTED"])
// where "Skip task" is offered: the start screen, before the pairings and in the pause
const SKIP_POINTS: Partial<Record<Phase, EcSkipPoint>> = { START: "start", PAIR_INTRO: "pairings", PAUSE: "pause" }

// "+3", "0", "−2" (a typographic minus)
export function formatScaleValue(value: number): string {
    return value > 0 ? `+${value}` : value < 0 ? `−${Math.abs(value)}` : "0"
}

function limitOf(section: Section): number {
    return section === "word" ? EC_TIMING.WORD_LIMIT_MS : section === "question" ? EC_TIMING.QUESTION_LIMIT_MS : EC_TIMING.NAME_LIMIT_MS
}

function lengthOf(section: Section): number {
    return section === "word" ? EC_STRUCTURE.WORDS : EC_STRUCTURE.NAMES
}

function pageHasFocus(): boolean {
    return typeof document.hasFocus === "function" ? document.hasFocus() : true
}

const ScaleValue = ({ value }: { value: number }) => <span className="text-base font-bold tabular-nums">{formatScaleValue(value)}</span>

const AnswerLabel = ({ answer }: { answer: EcAnswer }) => (
    <span className="text-sm font-semibold leading-tight">
        {answer === "P" ? "pleasant words" : answer === "U" ? "unpleasant words" : answer === "N" ? "neutral words" : "don't know"}
    </span>
)

// the end texts under -3, 0 and +3, the same on every rating
const ScaleAnchors = ({ idPrefix }: { idPrefix: string }) => {
    const placements = ratingAnchorPlacements<ReactNode>(EC_RATING_VALUES, [
        { value: -3, label: <span>very unpleasant</span> },
        { value: 0, label: <span>neutral</span> },
        { value: 3, label: <span>very pleasant</span> }
    ])
    return (
        <div className={cn("mt-1.5 text-xs font-medium leading-snug text-muted-foreground", SCALE_ANCHORS.row)} data-ec-anchors="">
            {placements.map((placement) => (
                <div
                    key={placement.index}
                    id={`${idPrefix}-anchor-${placement.index}`}
                    className={cn(SCALE_ANCHORS.anchor, SCALE_ANCHORS.align[placement.align])}
                    style={{ gridColumn: `${placement.columnStart} / span ${placement.columnSpan}`, gridRow: "1" }}
                    data-rating-anchor={placement.value}
                >
                    <span className={cn("shrink-0 font-semibold tabular-nums text-foreground/80", SCALE_ANCHORS.value)}>{formatScaleValue(placement.value)}</span>
                    <span>{placement.label}</span>
                </div>
            ))}
        </div>
    )
}

// the ids of the three anchors (they describe the group of values)
function anchorIds(idPrefix: string): string {
    return ratingAnchorPlacements(EC_RATING_VALUES, [{ value: -3, label: "" }, { value: 0, label: "" }, { value: 3, label: "" }]).map((placement) => `${idPrefix}-anchor-${placement.index}`).join(" ")
}

// One rating on the seven buttons with the end texts under them (a fresh
// page per rating: the caller gives it its own key). The group is named by
// the question and described by the name or word and the three end texts.
const EcRatingScale = ({ question, onPick, armMs, limitMs, keyGuard, stimulusId, idPrefix }: {
    question: ReactNode
    onPick: (value: number, mode: RatingInputMode) => void
    armMs: number
    limitMs?: number
    keyGuard: KeyPressTracker
    stimulusId: string
    idPrefix: string
}) => (
    <div className="flex w-full flex-col items-stretch [container-type:inline-size]" data-ec-scale="">
        <TimedRatingScale
            values={EC_RATING_VALUES}
            renderValue={(value) => <ScaleValue value={value} />}
            question={question}
            describedBy={`${stimulusId} ${anchorIds(idPrefix)}`}
            armMs={armMs}
            limitMs={limitMs}
            keyGuard={keyGuard}
            gridClassName={SCALE_GRID}
            buttonClassName="text-base"
            onAnswer={onPick}
        />
        <ScaleAnchors idPrefix={idPrefix} />
    </div>
)

const InstructionsComp = () => {
    const locale = useLocale()
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Names and Impressions</h3>
            {/* the specification's introduction (German: verbatim) */}
            <p>First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.</p>
            <p>You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.</p>
            <p>Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.</p>
            {/* a page without a set of its own gets the German names and words (ec-word-de-v1) and this notice */}
            <MaterialLanguageNotice task="evaluative_conditioning" />
            <p className="mt-4 text-sm italic text-muted-foreground">1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions</p>
        </div>
    )
}

// --- runner ---------------------------------------------------------------------------

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: EvaluativeConditioningSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: EcRecord[]) => void
}) => {
    const locale = useLocale()
    const keyboardLikely = useKeyboardLikely()
    // the material of the session's material language, else of the page's
    // language (the German set where it has none; v0.25), frozen for the
    // run: its names, words, language and version
    // the page tag as it is (review F3): a tag outside the registry (nl, zz, empty) gets the German fallback, as the notice and the recorded material language say
    const materialLocale = useMaterialLocale("evaluative_conditioning")
    const [resolved] = useState(() => resolveMaterial(EC_MATERIAL_SPEC, materialLocale))
    const material = resolved.material
    const materialLang = resolved.materialLanguage
    // the assignment the server gave (a draw on /try) and the whole plan
    // from one seed, frozen for the run before the first rating
    const [plan] = useState(() => buildEcRunPlan(ecAssignmentFrom(assignment), drawEcSeed(), resolved.material))
    const markerKey = repeatMarkerKey("evaluative_conditioning", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))
    const keyGuard = useKeyPressGuard()
    const idPrefix = useId()
    const stimulusId = `${idPrefix}-stimulus`
    const blockSteps = useTrialPhases(BLOCK_PHASES)
    const { start: startSteps, stop: stopSteps, onsets: stepOnsets } = blockSteps

    const [phase, setPhase] = useState<Phase>("START")
    const [section, setSection] = useState<Section>("pre")
    const [index, setIndex] = useState(0)
    const [attempt, setAttempt] = useState(1)
    const [presentation, setPresentation] = useState(0)
    const [block, setBlock] = useState<1 | 2>(1)
    const [pause, setPause] = useState<PauseKind>("plain")
    const [practiceValue, setPracticeValue] = useState<number | null>(null)

    const recordsRef = useRef<EcRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const cursorRef = useRef<{ section: Section; index: number; attempt: number }>({ section: "pre", index: 0, attempt: 1 })
    const presentationRef = useRef(0)
    const recordedRef = useRef(0)
    const onsetRef = useRef<number | null>(null)
    const afterRef = useRef<() => void>(() => undefined)
    const blankMsRef = useRef<number>(EC_TIMING.RATING_BLANK_MS)
    const resumeRef = useRef<() => void>(() => undefined)
    const blockRef = useRef<1 | 2>(1)
    const pauseStartRef = useRef<number | null>(null)
    const pauseMsRef = useRef<number | null>(null)
    const viewportRef = useRef<string | null>(null)
    const blocksRef = useRef<EcBlockLog[]>([])
    const endRef = useRef<Pick<EcEndRecord, "pairingComplete" | "studyInterrupted" | "interruptReason" | "interruptBlock">>({ pairingComplete: false, studyInterrupted: false, interruptReason: null, interruptBlock: null })
    const progressRef = useRef(0)
    const armedAtRef = useRef(0)
    const boxRef = useRef<HTMLDivElement>(null)
    const rootRef = useRef<HTMLDivElement>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + EC_TIMING.ARM_MS
        setPhase(next)
    }, [])
    useEffect(() => {
        armedAtRef.current = performance.now() + EC_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    // On a short phone (320 x 640) the page keeps the scroll offset of the
    // longer screen before (the start screen, the screen before the
    // pairings), which left the name under the sticky site header: whenever
    // a name or a word is shown, the task's top goes just below the header
    // when the box would be covered or the task reaches below the window.
    // Before the paint, so the onsets are unaffected; the stage guard does
    // not watch vertical moves.
    useLayoutEffect(() => {
        if (phase !== "PRACTICE" && phase !== "RATE" && phase !== "BLOCK") return
        const root = rootRef.current
        if (!root) return
        const header = document.querySelector("header.app-header")
        const headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0
        const rect = root.getBoundingClientRect()
        const box = root.querySelector("[data-ec-box]")?.getBoundingClientRect()
        const covered = (box ? box.top : rect.top) < headerBottom + 4
        if (!covered && rect.bottom <= window.innerHeight - 4) return
        window.scrollBy({ top: rect.top - headerBottom - 8, behavior: "instant" })
    }, [phase, section])

    // the screen's main button takes the focus, so keyboard users press Enter
    useEffect(() => {
        if (ARMED_PHASES.has(phase)) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase])

    const advanceProgress = useCallback((units: number) => {
        progressRef.current += units
        reportTaskProgress(progressRef.current, PROGRESS_TOTAL)
    }, [])

    // --- the end of the run ------------------------------------------------------------------

    const finish = useCallback((outcome: { completed: boolean; skippedAt?: EcSkipPoint }) => {
        wakeLock.release()
        const end: EcEndRecord = {
            kind: "end",
            materialVersion: resolved.version,
            valenceOrder: plan.assignment.valenceOrder,
            namePairs: plan.assignment.namePairs,
            seed: plan.seed,
            uiLanguage: locale,
            ...endRef.current,
            skipped: outcome.skippedAt !== undefined,
            skippedAt: outcome.skippedAt ?? null,
            completed: outcome.completed,
            repeat,
            pauseMs: pauseMsRef.current,
            viewport: viewportRef.current,
            blocks: blocksRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        if (outcome.completed) {
            go("DONE")
            return
        }
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, locale, plan, repeat, resolved, wakeLock])

    // --- the ratings and questions -------------------------------------------------------------

    const itemOf = useCallback((part: Section, at: number): string => {
        if (part === "pre") return plan.preOrder[at]
        if (part === "post") return plan.postOrder[at]
        if (part === "word") return plan.wordOrder[at]
        return plan.questionOrder[at]
    }, [plan])

    const blank = useCallback((ms: number, then: () => void) => {
        blankMsRef.current = ms
        afterRef.current = then
        go("BLANK")
    }, [go])

    const present = useCallback((part: Section, at: number, tries: number) => {
        presentationRef.current += 1
        onsetRef.current = null
        cursorRef.current = { section: part, index: at, attempt: tries }
        setSection(part)
        setIndex(at)
        setAttempt(tries)
        setPresentation(presentationRef.current)
        go("RATE")
    }, [go])

    // after an item: the next one, or the screen after the part
    const proceed = useCallback(() => {
        const { section: part, index: at } = cursorRef.current
        if (at + 1 < lengthOf(part)) {
            present(part, at + 1, 1)
            return
        }
        if (part === "pre") go("PAIR_INTRO")
        else if (part === "post") go("WORD_INTRO")
        else if (part === "word") go("QUESTION_INTRO")
        else finish({ completed: true })
    }, [finish, go, present])

    // one record per item: its answer, a timeout, or the second interruption
    const record = useCallback((outcome: { value: number; rtMs: number; mode: RatingInputMode } | { timeout: true } | { interrupted: true }) => {
        if (recordedRef.current === presentationRef.current) return false
        recordedRef.current = presentationRef.current
        const { section: part, index: at, attempt: tries } = cursorRef.current
        const answered = "value" in outcome
        const status: EcItemStatus = answered ? "answered" : "timeout" in outcome ? "timeout" : "interrupted"
        const common = {
            position: at + 1,
            status,
            rtMs: answered ? Math.round(outcome.rtMs) : null,
            mode: answered ? outcome.mode : null,
            attempts: tries,
            timestampIso: new Date().toISOString()
        }
        if (part === "question") {
            recordsRef.current = [...recordsRef.current, { kind: "question", item: itemOf(part, at) as EcNameId, answer: answered ? EC_ANSWERS[outcome.value] ?? null : null, ...common }]
        } else {
            recordsRef.current = [...recordsRef.current, { kind: "rating", phase: part, isPractice: false, item: itemOf(part, at), value: answered ? outcome.value : null, ...common }]
        }
        advanceProgress(1)
        return true
    }, [advanceProgress, itemOf])

    const onAnswer = (value: number, mode: RatingInputMode) => {
        if (phaseRef.current !== "RATE") return
        const onset = onsetRef.current
        const rtMs = onset !== null ? performance.now() - onset : 0
        // a choice after the limit (a late timer) is no answer
        if (rtMs > limitOf(cursorRef.current.section)) {
            if (record({ timeout: true })) go("NOTE")
            return
        }
        if (record({ value, rtMs, mode })) blank(EC_TIMING.RATING_BLANK_MS, proceed)
    }

    // the onset of an item: when it reaches the DOM, again at the start of the frame that paints it
    useLayoutEffect(() => {
        if (phase !== "RATE") return
        const shown = presentation
        onsetRef.current = performance.now()
        const frame = requestAnimationFrame((timestamp) => {
            if (presentationRef.current === shown && recordedRef.current !== shown) onsetRef.current = timestamp
        })
        return () => cancelAnimationFrame(frame)
    }, [phase, presentation])

    // the time limit from the onset; the blank; "No rating recorded"; the closing line
    useEffect(() => {
        if (phase === "RATE") {
            const shown = presentation
            const limit = limitOf(section)
            let timer = 0
            const arm = () => {
                const onset = onsetRef.current
                const elapsed = onset !== null ? performance.now() - onset : 0
                if (elapsed < limit) {
                    timer = window.setTimeout(arm, limit - elapsed)
                    return
                }
                if (presentationRef.current !== shown || phaseRef.current !== "RATE") return
                if (record({ timeout: true })) go("NOTE")
            }
            timer = window.setTimeout(arm, limit)
            return () => window.clearTimeout(timer)
        }
        if (phase === "BLANK") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "BLANK") afterRef.current()
            }, blankMsRef.current)
            return () => window.clearTimeout(timer)
        }
        if (phase === "NOTE") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "NOTE") proceed()
            }, EC_TIMING.NO_RATING_MS)
            return () => window.clearTimeout(timer)
        }
        if (phase === "DONE") {
            const timer = window.setTimeout(() => {
                go("COMPLETE")
                onCompleteRef.current(recordsRef.current)
            }, EC_TIMING.DONE_MS)
            return () => window.clearTimeout(timer)
        }
    }, [go, phase, presentation, proceed, record, section])

    // a hidden page or another window during a rating, a question or the
    // blank between two: the first interruption of an item shows it again
    // after Continue, the second voids it
    const suspendItem = useCallback(() => {
        const now = phaseRef.current
        if (now === "RATE") {
            const { section: part, index: at, attempt: tries } = cursorRef.current
            if (tries < 2) {
                // the presentation on screen ends without a record
                recordedRef.current = presentationRef.current
                resumeRef.current = () => present(part, at, tries + 1)
                setPause("again")
            } else {
                record({ interrupted: true })
                resumeRef.current = () => blank(EC_TIMING.RATING_BLANK_MS, proceed)
                setPause("voided")
            }
            go("PAUSED")
            return
        }
        if (now === "BLANK") {
            const pending = afterRef.current
            resumeRef.current = () => blank(EC_TIMING.RATING_BLANK_MS, pending)
            setPause("plain")
            go("PAUSED")
            return
        }
        if (now === "NOTE") {
            resumeRef.current = () => blank(EC_TIMING.RATING_BLANK_MS, proceed)
            setPause("plain")
            go("PAUSED")
        }
    }, [blank, go, present, proceed, record])

    // --- the pairings ----------------------------------------------------------------------------

    // the stage guard of a block (a hidden page, the width, zoom, pinch
    // zoom, orientation or the stimulus box changed); it reports through
    // interruptRef, which the effect below keeps current
    const interruptRef = useRef<(reason: EcInterruptReason) => void>(() => undefined)
    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>((reason) => interruptRef.current(reason))

    // the block ends for good: the pairings are never shown again
    const interruptBlock = useCallback((reason: EcInterruptReason) => {
        if (phaseRef.current !== "BLOCK") return
        const current = blockRef.current
        const onsets = stepOnsets()
        stopSteps()
        disarmGuard()
        blocksRef.current = [...blocksRef.current, { block: current, complete: false, pairingsShown: ecPairingsShown(onsets), phaseMs: ecMeasuredPhaseMs(onsets) }]
        endRef.current = { pairingComplete: false, studyInterrupted: true, interruptReason: reason, interruptBlock: current }
        wakeLock.release()
        go("INTERRUPTED")
    }, [disarmGuard, go, stepOnsets, stopSteps, wakeLock])
    useEffect(() => {
        interruptRef.current = interruptBlock
    }, [interruptBlock])

    // the block view is in the DOM (flushSync): the guard records it, then the first fixation
    const startBlock = (next: 1 | 2) => {
        blockRef.current = next
        flushSync(() => {
            setBlock(next)
            go("BLOCK")
        })
        if (document.hidden) {
            interruptBlock("hidden")
            return
        }
        if (!pageHasFocus()) {
            interruptBlock("blur")
            return
        }
        armGuard({ element: boxRef.current, orientation: true })
        if (next === 1) {
            // from here on the run counts as started on this device
            setRepeatMarker(markerKey)
            viewportRef.current = `${describeViewport({ width: window.innerWidth, height: window.innerHeight })}@${Number((window.devicePixelRatio || 1).toFixed(2))}`
        }
        startSteps()
    }

    // the terminal step: the block is complete (handled after the commit)
    const stepNow = blockSteps.phase
    useEffect(() => {
        if (phase !== "BLOCK" || stepNow !== "end") return
        const timer = window.setTimeout(() => {
            if (phaseRef.current !== "BLOCK") return
            const current = blockRef.current
            const onsets = stepOnsets()
            stopSteps()
            disarmGuard()
            blocksRef.current = [...blocksRef.current, { block: current, complete: true, pairingsShown: ecPairingsShown(onsets), phaseMs: ecMeasuredPhaseMs(onsets) }]
            advanceProgress(EC_STRUCTURE.PAIRINGS_PER_BLOCK)
            if (current === 1) {
                pauseStartRef.current = performance.now()
                go("PAUSE")
                return
            }
            endRef.current = { pairingComplete: true, studyInterrupted: false, interruptReason: null, interruptBlock: null }
            wakeLock.release()
            go("POST_INTRO")
        }, 0)
        return () => window.clearTimeout(timer)
    }, [advanceProgress, disarmGuard, go, phase, stepNow, stepOnsets, stopSteps, wakeLock])

    // --- interruptions ----------------------------------------------------------------------------

    useEffect(() => {
        const onVisibility = () => {
            if (document.hidden) {
                if (phaseRef.current === "BLOCK") interruptBlock("hidden")
                else suspendItem()
                return
            }
            // back in front: the browser dropped the lock of the hidden page
            wakeLock.renew()
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target !== window) return
            if (phaseRef.current === "BLOCK") interruptBlock("blur")
            else suspendItem()
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
        }
    }, [interruptBlock, suspendItem, wakeLock])
    // a runner that goes (the student leaves the page) lets the screen sleep
    useEffect(() => () => wakeLock.release(), [wakeLock])

    // --- the buttons of the screens ------------------------------------------------------------------

    const onStartRating = () => {
        if (isArmed()) go("PRACTICE")
    }
    const onPracticeAnswer = (value: number, mode: RatingInputMode) => {
        if (phaseRef.current !== "PRACTICE" || practiceValue !== null) return
        recordsRef.current = [...recordsRef.current, { kind: "rating", phase: "practice", isPractice: true, position: 1, item: "D", value, status: "answered", rtMs: null, mode, attempts: 1, timestampIso: new Date().toISOString() }]
        armedAtRef.current = performance.now() + EC_TIMING.ARM_MS
        setPracticeValue(value)
    }
    useEffect(() => {
        if (practiceValue !== null) screenButtonRef.current?.focus({ preventScroll: true })
    }, [practiceValue])
    const onStartPre = () => {
        if (!isArmed() || practiceValue === null) return
        // the frame's practice label goes off now
        reportPracticeEnded()
        reportTaskProgress(0, PROGRESS_TOTAL)
        present("pre", 0, 1)
    }
    const onStartPairings = () => {
        if (!isArmed() || document.hidden) return
        wakeLock.request()
        startBlock(1)
    }
    const onPauseContinue = () => {
        if (!isArmed() || document.hidden) return
        if (pauseStartRef.current !== null) pauseMsRef.current = Math.round(performance.now() - pauseStartRef.current)
        wakeLock.renew()
        startBlock(2)
    }
    const onScreenContinue = () => {
        if (!isArmed()) return
        if (phaseRef.current === "POST_INTRO") present("post", 0, 1)
        else if (phaseRef.current === "WORD_INTRO") present("word", 0, 1)
        else if (phaseRef.current === "QUESTION_INTRO") present("question", 0, 1)
    }
    const onResume = () => {
        if (!isArmed() || document.hidden) return
        resumeRef.current()
    }
    const onSkip = () => {
        const point = SKIP_POINTS[phaseRef.current]
        if (!isArmed() || !point) return
        if (point === "pause" && pauseStartRef.current !== null) pauseMsRef.current = Math.round(performance.now() - pauseStartRef.current)
        finish({ completed: false, skippedAt: point })
    }
    const onFinishInterrupted = () => {
        if (isArmed()) finish({ completed: false })
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const onItem = phase === "RATE" || phase === "BLANK" || phase === "NOTE"
    const item = onItem ? itemOf(section, index) : null
    const itemText = item === null ? null : section === "word" ? ecWordOf(item as EcWordId, material)?.word ?? null : material.names[item as EcNameId] ?? null
    const step = phase === "BLOCK" ? parseEcPhaseId(stepNow) : null
    const pairing = step ? plan.blocks[block - 1][step.index] ?? null : null
    const skipPoint = SKIP_POINTS[phase]

    const skipButton = skipPoint ? (
        <Button variant="outline" size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onSkip} data-ec-skip={skipPoint}>Skip task</Button>
    ) : null

    const progressLine = (
        <div role="status" className="flex h-5 items-center text-sm font-medium text-muted-foreground" data-ec-progress="">
            {phase === "PRACTICE"
                // the frame's practice label says it (PracticeBadge)
                ? null
                : phase === "BLOCK"
                    ? <span><span>Pairings: part </span>{block}<span> of 2</span></span>
                    : !onItem
                        ? null
                        : section === "word"
                            ? <span><span>Word </span>{index + 1}<span> of 12</span></span>
                            : section === "question"
                                ? <span><span>Question </span>{index + 1}<span> of 6</span></span>
                                : <span><span>Name </span>{index + 1}<span> of 6</span></span>}
        </div>
    )

    return (
        // below 640 px the runner takes back the side padding of the stage card
        // and of the task page (12 + 16 px each side), the most that stays
        // inside the task page's overflow clip (v0.21.0; before also 8 px of the
        // main column's, which only the runner's own px-2 kept visible; that
        // padding now applies from 640 px on), so the scale gets the visible
        // width: 328 px on a 360 px phone, one row of seven buttons
        <div
            ref={rootRef}
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center gap-3 sm:mx-0 sm:w-full sm:px-2 [@media(max-height:480px)]:gap-2"
            data-ec-phase={phase}
            data-ec-section={onItem ? section : undefined}
            data-ec-index={onItem ? index + 1 : undefined}
            data-ec-attempt={onItem ? attempt : undefined}
            data-ec-item={onItem && phase === "RATE" ? item ?? undefined : undefined}
            data-ec-block={phase === "BLOCK" ? block : undefined}
            data-ec-step={step?.step}
            data-ec-pairing={step ? step.index + 1 : undefined}
            data-ec-order={plan.assignment.valenceOrder}
            data-ec-pairs={plan.assignment.namePairs}
            data-ec-pause={phase === "PAUSED" ? pause : undefined}
            data-ec-repeat={repeat ? "true" : undefined}
        >
            {phase === "PRACTICE" && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ec-start-screen="">
                    <h2 className="text-xl font-bold">Names and Impressions</h2>
                    <MaterialLanguageNotice task="evaluative_conditioning" className="text-sm text-muted-foreground" />
                    <p className="text-base leading-relaxed text-foreground/85">First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartRating} data-ec-start="">Start rating</Button>
                        {skipButton}
                    </div>
                </div>
            )}

            {(phase === "PRACTICE" || onItem || phase === "BLOCK") && progressLine}

            {/* the box: the item of a rating in the middle; in a pairing the
                name above and its word's place reserved below */}
            {(phase === "PRACTICE" || onItem) && (
                <div className={BOX_CLASS} data-ec-box="">
                    {phase === "PRACTICE" && <span id={stimulusId} lang={materialLangTag(materialLang)} className={STIMULUS_CLASS} style={STIMULUS_STYLE} data-ec-stimulus="practice">{material.practiceName}</span>}
                    {phase === "RATE" && itemText && <span id={stimulusId} lang={materialLangTag(materialLang)} className={STIMULUS_CLASS} style={STIMULUS_STYLE} data-ec-stimulus={item ?? ""}>{itemText}</span>}
                </div>
            )}
            {phase === "BLOCK" && (
                <div ref={boxRef} className={BOX_CLASS} data-ec-box="pairing">
                    <div className={SLOT_CLASS} data-ec-slot="name">
                        {step?.step === "fixation" && <span aria-hidden="true" className={STIMULUS_CLASS} style={STIMULUS_STYLE}>+</span>}
                        {pairing && (step?.step === "name" || step?.step === "word") && <span lang={materialLangTag(materialLang)} className={STIMULUS_CLASS} style={STIMULUS_STYLE} data-ec-name={pairing.name}>{material.names[pairing.name]}</span>}
                    </div>
                    <div className={cn(SLOT_CLASS, "mt-2")} data-ec-slot="word">
                        {pairing && step?.step === "word" && <span lang={materialLangTag(materialLang)} className={STIMULUS_CLASS} style={STIMULUS_STYLE} data-ec-word={pairing.word}>{ecWordOf(pairing.word, material)?.word}</span>}
                    </div>
                </div>
            )}
            {/* the response area's place, so the box stands where it stands for the ratings */}
            {phase === "BLOCK" && <div aria-hidden="true" className={RESPONSE_AREA} />}

            {phase === "PRACTICE" && (
                <div className={RESPONSE_AREA} data-ec-practice={practiceValue === null ? "open" : "done"}>
                    {practiceValue === null ? (
                        <>
                            <EcRatingScale
                                key="practice"
                                question={<span>How pleasant does this name seem to you?</span>}
                                onPick={onPracticeAnswer}
                                armMs={EC_TIMING.ARM_MS}
                                keyGuard={keyGuard}
                                stimulusId={stimulusId}
                                idPrefix={idPrefix}
                            />
                            <p className="mt-3 text-center text-sm text-muted-foreground">
                                <span>Practice rating: this name does not appear again.</span>
                                {keyboardLikely && <>{" "}<span>With the keyboard: arrow keys, then Enter.</span></>}
                            </p>
                        </>
                    ) : (
                        <div className="flex flex-col items-center gap-3 text-center" data-ec-practice-done="">
                            <p role="status" className="text-lg font-semibold"><span>Recorded: </span>{formatScaleValue(practiceValue)}</p>
                            <p className="max-w-md text-sm leading-relaxed text-foreground/80">In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.</p>
                            <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartPre} data-ec-continue="practice">Continue</Button>
                        </div>
                    )}
                </div>
            )}

            {onItem && (
                <div className={RESPONSE_AREA} data-ec-response="">
                    {phase === "RATE" && section !== "question" && (
                        <EcRatingScale
                            key={presentation}
                            question={section === "word" ? <span>How pleasant does this word seem to you?</span> : <span>How pleasant does this name seem to you?</span>}
                            onPick={onAnswer}
                            armMs={EC_TIMING.RATING_ARM_MS}
                            limitMs={limitOf(section)}
                            keyGuard={keyGuard}
                            stimulusId={stimulusId}
                            idPrefix={idPrefix}
                        />
                    )}
                    {phase === "RATE" && section === "question" && (
                        <TimedRatingScale
                            key={presentation}
                            values={[0, 1, 2, 3]}
                            renderValue={(value) => <AnswerLabel answer={EC_ANSWERS[value]} />}
                            question={<span>Which words appeared most often with this name?</span>}
                            describedBy={stimulusId}
                            armMs={EC_TIMING.RATING_ARM_MS}
                            limitMs={EC_TIMING.QUESTION_LIMIT_MS}
                            keyGuard={keyGuard}
                            gridClassName={QUESTION_GRID}
                            buttonClassName="min-h-[52px] px-2"
                            onAnswer={onAnswer}
                        />
                    )}
                    {phase === "NOTE" && (
                        <p role="status" className="flex flex-1 items-center justify-center text-base font-semibold text-foreground/80" data-ec-note="">
                            {section === "question" ? <span>No answer recorded</span> : <span>No rating recorded</span>}
                        </p>
                    )}
                </div>
            )}

            {phase === "PAIR_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ec-pair-intro="">
                    <p className="text-lg font-semibold">In a moment, names appear together with words. Watch the pairings carefully.</p>
                    <p className="text-sm leading-relaxed text-foreground/80">Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onStartPairings} data-ec-start-pairings="">Start pairings</Button>
                        {skipButton}
                    </div>
                </div>
            )}

            {phase === "PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ec-break="">
                    <p className="text-lg font-semibold">Short break. When you are ready, press “Continue”.</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onPauseContinue} data-ec-continue="pause">Continue</Button>
                        {skipButton}
                    </div>
                </div>
            )}

            {(phase === "POST_INTRO" || phase === "WORD_INTRO" || phase === "QUESTION_INTRO") && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ec-intro={phase === "POST_INTRO" ? "post" : phase === "WORD_INTRO" ? "word" : "question"}>
                    <p className="text-lg font-semibold">
                        {phase === "POST_INTRO"
                            ? "How pleasant do the names seem to you now? Rate each name based on your current impression."
                            : phase === "WORD_INTRO"
                                ? "To finish, you rate single words on the same scale."
                                : "Last, a few short questions about the pairings."}
                    </p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onScreenContinue} data-ec-continue="intro">Continue</Button>
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ec-paused={pause}>
                    <p role="status" className="text-lg font-semibold">
                        <span>The task paused because the page was in the background or another window was in front.</span>
                        {pause === "again" && <>{" "}{section === "question" ? <span>This question will be shown again.</span> : <span>This rating will be shown again.</span>}</>}
                        {pause === "voided" && <>{" "}{section === "question" ? <span>This question is not counted.</span> : <span>This rating is not counted.</span>}</>}
                        {" "}<span>Continue when you are ready.</span>
                    </p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onResume} data-ec-resume="">Continue</Button>
                </div>
            )}

            {phase === "INTERRUPTED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-ec-interrupted="">
                    <p role="alert" className="text-lg font-semibold">Round interrupted</p>
                    <p className="text-sm leading-relaxed text-foreground/80">During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onFinishInterrupted} data-ec-finish="">OK</Button>
                </div>
            )}

            {phase === "DONE" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold" data-ec-done="">Done. Thank you.</p>
            )}
        </div>
    )
}

// --- summary ---------------------------------------------------------------------------------

function formatPoints(value: number | null | undefined, locale: string, decimals = 1): string {
    if (typeof value !== "number" || !Number.isFinite(value)) return NO_VALUE
    const text = new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(Math.abs(value))
    return value > 0 ? `+${text}` : value < 0 ? `−${text}` : text
}

function formatRating(value: number | undefined): string {
    return typeof value === "number" ? formatScaleValue(value) : NO_VALUE
}

const GroupName = ({ valence }: { valence: EcValence }) => (
    <>{valence === "P" ? <span>pleasant words</span> : valence === "U" ? <span>unpleasant words</span> : <span>neutral words</span>}</>
)

// the group rows of the names table: the tiles' labels
const GroupHeading = ({ valence }: { valence: EcValence }) => (
    <>{valence === "P" ? <span>Names paired with pleasant words</span> : valence === "U" ? <span>Names paired with unpleasant words</span> : <span>Names paired with neutral words</span>}</>
)

const NAME_TABLE_GROUPS: readonly EcValence[] = ["P", "U", "N"]

const OwnAnswer = ({ answer, status }: { answer: EcAnswer | null; status: EcItemStatus }) => {
    if (answer === "P") return <span>pleasant</span>
    if (answer === "U") return <span>unpleasant</span>
    if (answer === "N") return <span>neutral</span>
    if (answer === "D") return <span>don&apos;t know</span>
    return status === "timeout" ? <span>no answer in time</span> : <span>not counted (interruption)</span>
}

const SummaryComp = ({ summary }: { summary: EcSummary; shared?: boolean }) => {
    const locale = useLocale()
    // the names of the run's own material version (the German set for an unknown one)
    const material = ecMaterialOfVersion(summary.materialVersion)
    const materialLang = ecMaterialLanguageOfVersion(summary.materialVersion)
    const key = ecKeyOfSummary(summary as unknown as Record<string, unknown>)
    const values = ecPersonalValues(summary.preLog, summary.postLog)
    const questions = decodeEcQuestions(summary.questionLog)
    const points = (value: number | null | undefined) => formatPoints(value, locale)
    const complete = summary.complete === true
    // the word groups only once every name appeared with words of its group;
    // a run skipped before the pairings or interrupted early lists the
    // ratings before without them
    const grouped = key !== null && ecNamesPairedInRun(summary as unknown as Record<string, unknown>).length === EC_NAME_IDS.length
    return (
        <div className="space-y-5">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Evaluative conditioning: names and word pairings</p>
            {summary.studyInterrupted && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-ec-personal="interrupted">Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.</p>
            )}
            {summary.skipped && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-ec-personal="skipped">You skipped the task.</p>
            )}
            {!summary.studyInterrupted && summary.repeat && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-ec-personal="repeat">This run repeats an earlier start on this device. It is counted apart and is not part of the class results.</p>
            )}
            {complete && (
                <section className="space-y-3" data-ec-personal-result="">
                    <SummaryGrid>
                        <SummaryTile label="Your difference: pleasantly − unpleasantly paired names" value={points(summary.ecContrast)} unit="scale points" emphasis sub="change after minus before, mean of the two names in each group" />
                        <SummaryTile label="Names paired with pleasant words" value={points(summary.posChange)} unit="scale points" sub="mean change" />
                        <SummaryTile label="Names paired with unpleasant words" value={points(summary.negChange)} unit="scale points" sub="mean change" />
                        <SummaryTile label="Names paired with neutral words" value={points(summary.neuChange)} unit="scale points" sub="mean change" />
                    </SummaryGrid>
                    {summary.ecContrast === null && (
                        // the specification's sentence
                        <p className="text-sm leading-relaxed text-foreground/85" data-ec-personal="missing">For the before-and-after comparison, ratings of the same names are missing.</p>
                    )}
                </section>
            )}
            {key && grouped && summary.preLog && (
                <section className="space-y-2" data-ec-names="">
                    <h3 className="text-base font-semibold">Your names</h3>
                    {/* grouped by the own key (pleasant, unpleasant, neutral), so
                        that four narrow columns fit a phone in German too */}
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                    <th scope="col" className="py-1 pr-2 font-medium">Name</th>
                                    <th scope="col" className="py-1 pr-2 text-right font-medium">Before</th>
                                    <th scope="col" className="py-1 pr-2 text-right font-medium">After</th>
                                    <th scope="col" className="py-1 text-right font-medium">Change</th>
                                </tr>
                            </thead>
                            {NAME_TABLE_GROUPS.map((valence) => (
                                <tbody key={valence} data-ec-name-table-group={valence}>
                                    <tr>
                                        <th scope="rowgroup" colSpan={4} className="pb-0.5 pt-2.5 text-left text-xs font-semibold text-foreground/80"><GroupHeading valence={valence} /></th>
                                    </tr>
                                    {EC_NAME_IDS.filter((name) => key[name] === valence).map((name) => {
                                        const change = ecChangeOf(values, name)
                                        return (
                                            <tr key={name} className="border-b border-border/50" data-ec-name-row={name} data-ec-name-group={key[name]}>
                                                <td className="py-1 pr-2 font-semibold" lang={materialLangTag(materialLang)}>{material.names[name]}</td>
                                                <td className="py-1 pr-2 text-right tabular-nums">{formatRating(values.pre[name])}</td>
                                                <td className="py-1 pr-2 text-right tabular-nums">{formatRating(values.post[name])}</td>
                                                <td className="py-1 text-right font-semibold tabular-nums">{change === null ? NO_VALUE : formatScaleValue(change)}</td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            ))}
                        </table>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.</p>
                </section>
            )}
            {!grouped && summary.preLog && (
                <section className="space-y-2" data-ec-names-plain="">
                    <h3 className="text-base font-semibold">Your ratings of the names</h3>
                    <p className="text-sm leading-relaxed text-foreground/85">The pairings did not run for every name, so the names are shown without word groups.</p>
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                    <th scope="col" className="py-1 pr-2 font-medium">Name</th>
                                    <th scope="col" className="py-1 text-right font-medium">Rating</th>
                                </tr>
                            </thead>
                            <tbody>
                                {EC_NAME_IDS.map((name) => (
                                    <tr key={name} className="border-b border-border/50" data-ec-name-row={name}>
                                        <td className="py-1 pr-2 font-semibold" lang={materialLangTag(materialLang)}>{material.names[name]}</td>
                                        <td className="py-1 text-right tabular-nums">{formatRating(values.pre[name])}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.</p>
                </section>
            )}
            {complete && (
                <section className="space-y-2" data-ec-words="">
                    <h3 className="text-base font-semibold">Your word ratings</h3>
                    <ul className="space-y-1 text-sm">
                        <li className="flex justify-between gap-4" data-ec-word-group="P"><span>Pleasant words</span><span className="font-semibold tabular-nums">{formatPoints(summary.wordPosMean, locale, 2)}</span></li>
                        <li className="flex justify-between gap-4" data-ec-word-group="U"><span>Unpleasant words</span><span className="font-semibold tabular-nums">{formatPoints(summary.wordNegMean, locale, 2)}</span></li>
                        <li className="flex justify-between gap-4" data-ec-word-group="N"><span>Neutral words</span><span className="font-semibold tabular-nums">{formatPoints(summary.wordNeuMean, locale, 2)}</span></li>
                    </ul>
                    <p className="text-xs leading-relaxed text-muted-foreground">The mean of the four words of a group, with at least three of them rated.</p>
                </section>
            )}
            {complete && key && questions.length > 0 && (
                <section className="space-y-2" data-ec-questions="">
                    <h3 className="text-base font-semibold">Which words appeared most often with each name?</h3>
                    {/* hyphenation lets "unangenehmen Wörtern" wrap on a 320 px phone */}
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm hyphens-auto">
                            <thead>
                                <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                    <th scope="col" className="py-1 pr-2 font-medium">Name</th>
                                    <th scope="col" className="py-1 pr-2 font-medium">Your answer</th>
                                    <th scope="col" className="py-1 font-medium">Paired with</th>
                                </tr>
                            </thead>
                            <tbody>
                                {questions.map((entry) => (
                                    <tr key={entry.item} className="border-b border-border/50" data-ec-question-row={entry.item}>
                                        <td className="py-1 pr-2 font-semibold" lang={materialLangTag(materialLang)}>{material.names[entry.item]}</td>
                                        <td className="py-1 pr-2"><OwnAnswer answer={entry.answer} status={entry.status} /></td>
                                        <td className="py-1"><GroupName valence={key[entry.item]} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
            {complete && (
                <p className="text-xs leading-relaxed text-muted-foreground" data-ec-counts="">
                    <span>No rating in time: </span>{summary.timeoutsPre + summary.timeoutsPost}<span> of 12 names, </span>{summary.timeoutsWord}<span> of 12 words; questions without an answer in time: </span>{summary.timeoutsQuestion}<span> of 6.</span>
                </p>
            )}
            {complete && (
                <p className="text-sm leading-relaxed text-foreground/85">A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.</p>
            )}
        </div>
    )
}

export const evaluativeConditioningTask: TaskNode<EvaluativeConditioningSettings, EcRecord, EcSummary> = {
    taskName: "evaluative_conditioning",
    taskVersion: EVALUATIVE_CONDITIONING_TASK_VERSION,
    displayName: "Names and Impressions",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: (records) => computeEcSummary(records),
    validateConfig: () => ({})
}
