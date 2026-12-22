"use client"
// Approach–avoidance: word zoom adaptation, shown to students as "Moving
// words" (v0.18.7; version 2.0 in v0.35.0): a fixation cross (400 ms) in an
// invisible square frame on a white stage (260 CSS px, larger where the
// window has room), then a positive or negative word (24 px in the 260 px
// frame, dark grey) until the first answer; there is no limit. Two movement
// fields lie under the frame, one above the other: the upper one (O or E)
// moves the word away (it shrinks evenly to a quarter in 400 ms), the lower
// one (M or C) brings it closer (it grows evenly until it fills the frame's
// width), whichever movement was chosen, also a wrong one, with its centre
// fixed; then 300 ms of empty frame (practice: "Correct", "Other movement"
// or, for a correct answer later than 2000 ms, "Please answer faster" in
// it). The fields and keys mean the same for everyone; the rule order comes
// from the server and stays for the run; only the rule changes between the
// two sections of 64 words. Before each section 8 practice trials (at least
// 6 correct within 2000 ms, else one repeat in a new order; a second
// failure ends the run), a voluntary pause after section 1 and the new
// rule, confirmed before its practice.
//
// Presentation: the steps are switched inside animation-frame callbacks
// (useFrameTiming.ts; after an answer a task-local loop of the same kind
// starts the zoom at the first frame stamped at or after the answer, so the
// time always ends before the zoom); the word's text is set before the
// fixation and only its visibility and transform change during a trial.
// The frame's side is set when a screen's button is pressed (aazFramePx:
// the room below the header) and stays for the block; the word is measured
// at its normal size before the fixation, which gives its own factor for
// "bring closer" (aazApproachScale).
// The answers: the first fresh press of an answer key or of a field after
// the word's frame-stamped onset (useResponseFields.ts, Lane C); a held key
// or a contact from before never answers; presses during the fixation are
// counted as early and ignored. A hidden page, a window that loses the
// focus or a change of the window width, the zoom, the pinch zoom, the
// orientation or the frame-and-fields area from the fixation to the end of
// the zoom voids the trial and pauses the run (Continue checks the room,
// reveals the stage, measures the frames and goes on with the next planned
// trial; nothing is replaced; an interrupted practice trial counts as not
// correct); during the empty frame they only pause. An answer with another
// input class than the previous one (keys, mouse or touchpad, finger, pen)
// makes its trial technical and pauses the run with a request to keep one
// input, naming the input before and now. A measured fixation or zoom more
// than 50 ms off its plan makes the trial technical without a pause.
// First participation per access: the first practice trial marks the device
// for the session run; a later run there is flagged as a repeat
// (repeatMarker.ts). Orders, records and scoring:
// approachAvoidanceZoomLogic.ts; words: approachAvoidanceZoomMaterials.ts;
// numbers: taskMetadata.ts (AAZ_*).
import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { StageFitNotice } from "@/components/tasks/StageFitNotice"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import {
    AAZ_CELLS,
    AAZ_FIELD_KEYS,
    AAZ_MOVES_BY_FIELD,
    aazApproachScale,
    aazAreaWidth,
    aazFixationFontPx,
    aazFontPx,
    aazFramePx,
    aazInputClass,
    aazParsePipe,
    aazPracticeCorrectCount,
    aazPracticeFeedback,
    aazRuleOfSection,
    aazZoomScaleAt,
    buildAazPlan,
    buildAazTrialRecord,
    computeAazSummary,
    drawAazRuleOrder,
    isAazEndRecord,
    isAazRuleOrder,
    type AazCell,
    type AazEndRecord,
    type AazFeedback,
    type AazInputClass,
    type AazInputMethod,
    type AazItem,
    type AazMove,
    type AazRecord,
    type AazRule,
    type AazStage,
    type AazStep,
    type AazSummary,
    type AazTechnical,
    type AazTrial,
    type AazTrialEnd
} from "./approachAvoidanceZoomLogic"
import { aazLanguageOf, aazMainWords, aazPoolOf, aazPracticeWords } from "./approachAvoidanceZoomMaterials"
import { isFrameDue } from "./frameTiming"
import { PracticeBadge } from "./practice"
import { ResponseField } from "./ResponseField"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import type { ResponseMethod } from "./responseFieldsLogic"
import type { TaskRunContext } from "./runContext"
import { captureStage, compareStage, type StageGeometryInterruption, type StageSnapshot } from "./stageGuard"
import { revealArea, stickyHeaderBottom, waitForAreaVisible } from "./stageReveal"
import { NO_VALUE } from "./summaryFormat"
import {
    AAZ_GEOMETRY,
    AAZ_STAGE,
    AAZ_STRUCTURE,
    AAZ_TASK_VERSION,
    AAZ_TIMING,
    type AazRuleOrder,
    type ApproachAvoidanceZoomSettings
} from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed, isSeed } from "./taskSequence"
import { useFrameTiming, type FrameSequenceHandle, type FrameSequenceStep } from "./useFrameTiming"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useResponseFields } from "./useResponseFields"
import { currentOrientation, useStageGuard } from "./useStageGuard"
import { numberTag } from "../locale"
import { keyLabel } from "@/lib/keys"

// assumed until the frames are measured
const FALLBACK_FRAME_MS = 1000 / 60
// the whole stage area with the smallest frame (progress line, rule line,
// frame and the two movement fields, AAZ_STAGE) with the reveal's gap above
// and below it: the height that must be visible below the page's sticky
// header before a start, so the rule line stays in view for the whole block
const AREA_PX = AAZ_STAGE.height + AAZ_STAGE.chrome.height

// --- the run's order --------------------------------------------------------------

const RUN_STORAGE_PREFIX = "classperiment.aaz-run:"

function runStorageKey(): string | null {
    if (typeof window === "undefined") return null
    return `${RUN_STORAGE_PREFIX}${window.location.pathname}${window.location.search}`
}

// the seed stored for this tab and page, else a new one (storage may be
// blocked: then it lives in memory only); a reload rebuilds the same orders
function loadOrDrawSeed(): number {
    const key = runStorageKey()
    try {
        const stored = key ? Number(window.sessionStorage.getItem(key)) : NaN
        if (isSeed(stored)) return stored
    } catch {
        // unreadable: draw afresh
    }
    const seed = drawSeed()
    try {
        if (key) window.sessionStorage.setItem(key, String(seed))
    } catch {
        // blocked: keep it in memory
    }
    return seed
}

function clearStoredSeed() {
    const key = runStorageKey()
    try {
        if (key) window.sessionStorage.removeItem(key)
    } catch {
        // nothing stored
    }
}

// --- texts ------------------------------------------------------------------------

// the specification's rule sentences, in full
const RuleSentence = ({ rule }: { rule: AazRule }) => (
    rule === "A"
        ? <span>Bring positive words closer; move negative words away.</span>
        : <span>Move positive words away; bring negative words closer.</span>
)

// which field (and key) does what, the same for everyone and in both sections
const MappingSentence = ({ keys, className }: { keys: boolean; className?: string }) => (
    <p className={cn("text-base", className)} data-aaz-mapping={keys ? "keys" : "fields"}>
        {keys
            ? <span>Upper field, key O or E: move away. Lower field, key M or C: bring closer.</span>
            : <span>Upper field: move away. Lower field: bring closer.</span>}
    </p>
)

const MoveLabel = ({ move }: { move: AazMove }) => (move === "approach" ? <span>Bring closer</span> : <span>Move away</span>)

// the four input classes the switch rule tells apart (a touchpad reports as a mouse)
const InputClassName = ({ inputClass }: { inputClass: AazInputClass }) => (
    inputClass === "key"
        ? <span>the keys</span>
        : inputClass === "mouse"
            ? <span>the mouse or touchpad</span>
            : inputClass === "touch"
                ? <span>your finger</span>
                : <span>a pen</span>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Moving words</h3>
        {/* the specification's introduction (its last sentence stands on the runner's start screen in a session) */}
        <p>You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.</p>
        <p>The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">2 × 8 practice words and 2 sections of 64 words</p>
    </div>
)

// a static miniature of one trial: the empty frame with its cross and the two fields
const PreviewComp = () => (
    <div className="flex w-full max-w-sm flex-col items-center gap-2" aria-hidden="true">
        <div className="flex flex-col items-center gap-2 rounded-xl bg-white p-3 shadow-[0_0_0_1px_#d4d4d4] [forced-color-adjust:none]">
            <div className="flex h-[58px] w-[96px] items-center justify-center text-[24px] font-bold leading-none" style={{ color: AAZ_GEOMETRY.TEXT_COLOR }}>+</div>
            {/* one above the other: the upper field moves away, the lower one brings closer */}
            <div className="flex w-[160px] flex-col gap-1.5">
                <div className="rounded-lg border-2 border-[#404040] bg-white px-1 py-1.5 text-center text-xs font-semibold text-[#1a1a1a]"><span>Move away</span></div>
                <div className="rounded-lg border-2 border-[#404040] bg-white px-1 py-1.5 text-center text-xs font-semibold text-[#1a1a1a]"><span>Bring closer</span></div>
            </div>
        </div>
    </div>
)

// --- runner -----------------------------------------------------------------------

type Phase =
    | "START"
    | "MEASURE"
    | "TRIAL"
    | "PRACTICE_RETRY"
    | "PRACTICE_END"
    | "PRACTICE_PASSED"
    | "BREAK"
    | "RULE_CHANGE"
    | "PAUSED"
    | "THANKS"
    | "COMPLETE"

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_RETRY", "PRACTICE_END", "PRACTICE_PASSED", "BREAK", "RULE_CHANGE", "PAUSED"])
// screens that check the room before their button (they lead to the stage)
const FIT_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PRACTICE_RETRY", "PRACTICE_PASSED", "RULE_CHANGE", "PAUSED"])
// the steps from the fixation to the end of the zoom: the guarded part
const GUARDED_STEPS: ReadonlySet<AazStep> = new Set<AazStep>(["fixation", "word", "zoom"])
// keys that would scroll the page: never while a trial is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])

interface Presented {
    item: AazItem
    stage: AazStage
    section: 1 | 2
    attempt: number | null
    index: number
    word: string
}

interface Pause {
    reason: "hidden" | "geometry" | "input"
    voided: boolean
    practice: boolean
    // an input switch: the input class of the previous answer and of this one
    switched?: InputSwitch | null
}

interface InputSwitch {
    from: AazInputClass
    to: AazInputClass
}

interface Answer {
    move: AazMove
    stamp: number
    method: AazInputMethod
}

// the view the run compares with: window width, pixel ratio, pinch zoom, orientation
function currentView(): StageSnapshot {
    return captureStage(window, { orientation: currentOrientation() })
}

const RunnerComp = ({ assignment, runContext, onComplete }: { config: ApproachAvoidanceZoomSettings; assignment?: Record<string, string>; runContext?: TaskRunContext; onComplete: (records: AazRecord[]) => void }) => {
    const locale = useMaterialLocale("approach_avoidance_zoom")
    const keyboardLikely = useKeyboardLikely()
    // the session's material language, else the device language, at the
    // start decides the word pool, for the whole run (v0.25)
    const [language] = useState(() => aazLanguageOf(locale))
    const pool = aazPoolOf(language)
    const mainWords = useMemo(() => aazMainWords(pool), [pool])
    const practiceWords = useMemo(() => aazPracticeWords(pool), [pool])
    // assigned by the server (balanced in blocks of two), drawn on /try;
    // kept for the run
    const [ruleOrder] = useState<AazRuleOrder>(() => (isAazRuleOrder(assignment?.ruleOrder) ? assignment.ruleOrder : drawAazRuleOrder()))
    const [seed] = useState(loadOrDrawSeed)
    const plan = useMemo(() => buildAazPlan(seed), [seed])
    const { startSequence, measure, cancelMeasure } = useFrameTiming()
    const keyGuard = useKeyPressGuard()
    const inSession = runContext?.kind === "session"
    // the first practice trial was started on this device in this session
    // run before: this run is a repeat (the first participation counts); none on /try
    const markerKey = repeatMarkerKey("approach_avoidance_zoom", runContext)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))

    const [phase, setPhase] = useState<Phase>("START")
    const [current, setCurrent] = useState<Presented | null>(null)
    const [presentation, setPresentation] = useState(0)
    // the section the run is in (the rule line and the screens follow it)
    const [section, setSection] = useState<1 | 2>(1)
    const [part, setPart] = useState<AazStage>("practice")
    const [pause, setPause] = useState<Pause>({ reason: "hidden", voided: false, practice: false })
    const [fit, setFit] = useState<"checking" | "ok" | "tooSmall">("checking")
    // the stage could not be shown fully below the header before a start
    const [notVisible, setNotVisible] = useState(false)
    const [mainDone, setMainDone] = useState(0)
    // the practice feedback, announced to screen readers
    const [announced, setAnnounced] = useState<AazFeedback | null>(null)
    // the frame's side: set from the room when a screen's button is pressed,
    // the same until the next screen
    const [framePx, setFramePx] = useState<number>(AAZ_GEOMETRY.FRAME_PX)

    const recordsRef = useRef<AazRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<AazStep | null>(null)
    const presentedRef = useRef<Presented | null>(null)
    const presentationRef = useRef(0)
    // the presentation whose answer came, and whose record is written
    const answeredRef = useRef(0)
    const recordedRef = useRef(0)
    // the presentation whose frames were started
    const startedRef = useRef(0)
    const answerRef = useRef<Answer | null>(null)
    // the frame the room offers (the room check) and the frame in use
    const roomFrameRef = useRef<number>(AAZ_GEOMETRY.FRAME_PX)
    const framePxRef = useRef<number>(AAZ_GEOMETRY.FRAME_PX)
    // the current word's factor for "bring closer" (measured before its fixation)
    const approachScaleRef = useRef<number>(AAZ_GEOMETRY.APPROACH_FALLBACK_SCALE)
    const inputSwitchRef = useRef(false)
    const lastClassRef = useRef<AazInputClass | null>(null)
    // the last switch: which input before, which now (named on the pause)
    const switchRef = useRef<InputSwitch | null>(null)
    const earlyRef = useRef(0)
    const onsetsRef = useRef<Partial<Record<AazStep, number>>>({})
    const sequenceRef = useRef<FrameSequenceHandle<AazStep> | null>(null)
    const answerLoopRef = useRef<{ stop: () => void } | null>(null)
    const partRef = useRef<AazStage>("practice")
    const practiceCorrectRef = useRef<{ A: number[]; B: number[] }>({ A: [], B: [] })
    const failedRuleRef = useRef<AazRule | null>(null)
    const frameMsRef = useRef<number | null>(null)
    const frameMeasurementsRef = useRef<Array<number | null>>([])
    const pausesRef = useRef(0)
    // what follows the frame measurement, and what Continue after a pause resumes
    const afterMeasureRef = useRef<() => void>(() => undefined)
    const pausedFromRef = useRef<"next" | "restart" | "measure">("next")
    // the screen a start came from (back to it when the stage is not fully visible)
    const returnPhaseRef = useRef<Phase>("START")
    // the view when a screen's button was pressed; a trial that would start
    // in another view pauses first
    const layoutLockRef = useRef<StageSnapshot | null>(null)
    const armedAtRef = useRef(0)
    const onCompleteRef = useRef(onComplete)
    const areaRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const frameRef = useRef<HTMLDivElement>(null)
    const fieldsRef = useRef<HTMLDivElement>(null)
    // the progress and rule lines above the frame: in view with it before a start
    const progressRef = useRef<HTMLDivElement>(null)
    const ruleLineRef = useRef<HTMLParagraphElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    const fixationRef = useRef<HTMLDivElement>(null)
    const wordLayerRef = useRef<HTMLDivElement>(null)
    const wordRef = useRef<HTMLSpanElement>(null)
    const feedbackRefs = useRef<Partial<Record<AazFeedback, HTMLDivElement | null>>>({})
    const shownRef = useRef<HTMLElement | null>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(reason: StageGeometryInterruption | "blur") => void>(() => undefined)
    const answerHandlerRef = useRef<(fieldIndex: number, method: ResponseMethod, stamp: number) => void>(() => undefined)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    useEffect(() => {
        armedAtRef.current = performance.now() + AAZ_TIMING.ARM_MS
    }, [])

    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageGeometryInterruption>(useCallback((reason: StageGeometryInterruption) => interruptRef.current(reason), []))

    // the two movement fields: the first fresh press after the word's onset
    const fields = useResponseFields({
        keys: AAZ_FIELD_KEYS,
        keyMode: "physicalAlso",
        keyGuard,
        onAnswer: (fieldIndex, method, stamp) => answerHandlerRef.current(fieldIndex, method, stamp),
        // a new press during the fixation: counted, ignored
        onEarly: () => {
            if (phaseRef.current === "TRIAL" && stepRef.current === "fixation") earlyRef.current += 1
        }
    })

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + AAZ_TIMING.ARM_MS
        setPhase(next)
    }, [])
    const isArmed = useCallback(() => performance.now() >= armedAtRef.current, [])

    // one layer of the frame visible at a time, switched without React
    const show = useCallback((element: HTMLElement | null) => {
        if (shownRef.current && shownRef.current !== element) shownRef.current.style.visibility = "hidden"
        if (element) element.style.visibility = "visible"
        shownRef.current = element
    }, [])

    const setScale = useCallback((scale: number) => {
        const word = wordRef.current
        if (!word) return
        word.style.transform = `scale(${scale.toFixed(4)})`
        word.dataset.aazScale = scale.toFixed(3)
    }, [])

    const markStep = useCallback((id: AazStep | null) => {
        stepRef.current = id
        const stage = stageRef.current
        if (stage) stage.dataset.aazStep = id ?? "none"
    }, [])

    const stopTrialFrames = useCallback(() => {
        sequenceRef.current?.stop()
        sequenceRef.current = null
        answerLoopRef.current?.stop()
        answerLoopRef.current = null
    }, [])

    useEffect(() => () => {
        answerLoopRef.current?.stop()
    }, [])

    // --- the room before a button ---------------------------------------------------

    const fitEnabled = FIT_PHASES.has(phase)
    useEffect(() => {
        if (!fitEnabled) return
        const check = () => {
            const box = probeRef.current
            if (!box) return
            // a working area of 320 px, and the whole area (progress and
            // rule line, frame, both fields) fitting below the sticky header;
            // more room gives a larger frame
            const width = box.getBoundingClientRect().width
            const room = window.innerHeight - stickyHeaderBottom()
            const fits = width >= AAZ_STAGE.width && room >= AREA_PX
            roomFrameRef.current = aazFramePx(width, room)
            setFit(fits ? "ok" : "tooSmall")
        }
        check()
        const viewport = window.visualViewport ?? null
        window.addEventListener("resize", check)
        viewport?.addEventListener("resize", check)
        // the page hides its header on short windows once the task runs
        // (task focus, set after the runner's first check): check again
        // whenever the header appears, disappears or changes its height
        const header = document.querySelector<HTMLElement>(".app-header")
        const headerObserver = header && typeof ResizeObserver !== "undefined" ? new ResizeObserver(check) : null
        if (header) headerObserver?.observe(header)
        return () => {
            window.removeEventListener("resize", check)
            viewport?.removeEventListener("resize", check)
            headerObserver?.disconnect()
        }
    }, [fitEnabled, phase])

    const screenButtonReady = fitEnabled && fit === "ok"
    useEffect(() => {
        if (screenButtonReady) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase, screenButtonReady])

    // --- the run --------------------------------------------------------------------

    const finish = useCallback((endReason: AazEndRecord["endReason"]) => {
        const end: AazEndRecord = {
            kind: "end",
            endReason,
            failedRule: endReason === "practiceFailed" ? failedRuleRef.current : null,
            ruleOrder,
            seed: plan.seed,
            generatorVersion: plan.generatorVersion,
            materialVersion: pool.version,
            language,
            framePx: framePxRef.current,
            practiceCorrect: { A: [...practiceCorrectRef.current.A], B: [...practiceCorrectRef.current.B] },
            frameMeasurements: frameMeasurementsRef.current,
            pauses: pausesRef.current,
            devicePixelRatio: typeof window !== "undefined" ? Number((window.devicePixelRatio || 1).toFixed(3)) : null,
            repeat
        }
        recordsRef.current = [...recordsRef.current, end]
        clearStoredSeed()
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, language, plan, pool.version, repeat, ruleOrder])

    const startTrial = useCallback((stage: AazStage, trialSection: 1 | 2, attempt: number | null, index: number) => {
        const item = stage === "practice" ? plan.practice[trialSection - 1][Math.max(0, (attempt ?? 1) - 1)]?.[index] : plan.sections[trialSection - 1]?.[index]
        if (!item) return
        // the first practice trial marks this device for this session run
        if (stage === "practice" && trialSection === 1 && attempt === 1 && index === 0) setRepeatMarker(markerKey)
        presentationRef.current += 1
        const presented: Presented = {
            item,
            stage,
            section: trialSection,
            attempt,
            index,
            word: stage === "practice" ? practiceWords[item.index] : mainWords[item.index]
        }
        presentedRef.current = presented
        answerRef.current = null
        inputSwitchRef.current = false
        earlyRef.current = 0
        onsetsRef.current = {}
        stepRef.current = null
        setCurrent(presented)
        setAnnounced(null)
        go("TRIAL")
        setPresentation(presentationRef.current)
    }, [go, mainWords, markerKey, plan, practiceWords])

    // the record of the current trial (once): an answer or an interruption
    const recordTrial = useCallback((end: AazTrialEnd): AazTrial | null => {
        const presented = presentedRef.current
        if (!presented || recordedRef.current === presentationRef.current) return null
        recordedRef.current = presentationRef.current
        const trial = buildAazTrialRecord({
            item: presented.item,
            stage: presented.stage,
            section: presented.section,
            rule: aazRuleOfSection(ruleOrder, presented.section),
            attempt: presented.attempt,
            index: presented.index,
            end,
            onsets: onsetsRef.current,
            frameMs: frameMsRef.current,
            earlyPresses: earlyRef.current,
            inputSwitch: inputSwitchRef.current,
            timestampIso: new Date().toISOString()
        })
        recordsRef.current = [...recordsRef.current, trial]
        if (presented.stage === "main") {
            const done = recordsRef.current.filter((record) => !isAazEndRecord(record) && record.stage === "main").length
            setMainDone(done)
            reportTaskProgress(done, AAZ_STRUCTURE.MAIN_TRIALS)
        }
        return trial
    }, [ruleOrder])

    // the empty frame: the guarded part is over, the record is written; the
    // practice shows its feedback word in the frame
    const enterBlank = useCallback(() => {
        show(null)
        disarmGuard()
        // the empty frame follows the zoom, so there is always an answer
        const answer = answerRef.current
        const trial = answer ? recordTrial({ kind: "answer", move: answer.move, stamp: answer.stamp, method: answer.method }) : null
        const stage = stageRef.current
        if (stage && trial) {
            // hooks for the browser check: how the trial ended
            stage.dataset.aazOutcome = trial.move === null ? "none" : trial.move === trial.correctMove ? "correct" : "wrong"
            stage.dataset.aazTechnical = trial.technical ?? "none"
            stage.dataset.aazEarly = String(trial.earlyPresses)
        }
        if (trial && trial.isPractice) {
            const feedback = aazPracticeFeedback(trial)
            show(feedbackRefs.current[feedback] ?? null)
            setAnnounced(feedback)
        }
    }, [disarmGuard, recordTrial, show])

    // the next trial, screen or the end
    const advance = useCallback(() => {
        const presented = presentedRef.current
        if (!presented) return
        const next = presented.index + 1
        if (presented.stage === "practice") {
            if (next < AAZ_STRUCTURE.PRACTICE_TRIALS) {
                startTrial("practice", presented.section, presented.attempt, next)
                return
            }
            const attempt = presented.attempt ?? 1
            const rule = aazRuleOfSection(ruleOrder, presented.section)
            const trials = recordsRef.current.filter((record): record is AazTrial => !isAazEndRecord(record))
            const correct = aazPracticeCorrectCount(trials, presented.section, attempt)
            practiceCorrectRef.current = { ...practiceCorrectRef.current, [rule]: [...practiceCorrectRef.current[rule], correct] }
            if (correct >= AAZ_STRUCTURE.PRACTICE_PASS) {
                reportPracticeEnded()
                go("PRACTICE_PASSED")
            } else if (attempt < AAZ_STRUCTURE.PRACTICE_ATTEMPTS) {
                go("PRACTICE_RETRY")
            } else {
                reportPracticeEnded()
                failedRuleRef.current = rule
                go("PRACTICE_END")
            }
            return
        }
        if (next < AAZ_STRUCTURE.TRIALS_PER_SECTION) {
            startTrial("main", presented.section, null, next)
            return
        }
        go(presented.section === 1 ? "BREAK" : "THANKS")
    }, [go, ruleOrder, startTrial])

    // the end of a trial (after its empty frame): an input switch pauses
    // before the next trial, else the run goes on
    const endTrial = useCallback((presentationId: number) => {
        if (presentationRef.current !== presentationId || phaseRef.current !== "TRIAL") return
        stopTrialFrames()
        show(null)
        markStep(null)
        setAnnounced(null)
        const last = recordsRef.current[recordsRef.current.length - 1]
        if (last && !isAazEndRecord(last) && last.technical === "inputSwitch") {
            pausesRef.current += 1
            pausedFromRef.current = "next"
            setPause({ reason: "input", voided: last.stage === "main", practice: last.stage === "practice", switched: switchRef.current })
            go("PAUSED")
            return
        }
        advance()
    }, [advance, go, markStep, show, stopTrialFrames])

    // After an answer: the chosen movement from the first frame stamped at or
    // after the answer (so the time always ends before the zoom), for
    // ZOOM_MS at the frame boundary nearest to its plan, the scale growing or
    // shrinking evenly (each frame shows the scale reached by its end, so the
    // last frame of the zoom shows the word filling the frame or at a
    // quarter), then the empty frame and the end of the trial. The steps'
    // frame timestamps go into the record.
    const startAnswerLoop = useCallback((presentationId: number, move: AazMove, stamp: number) => {
        const frameMs = frameMsRef.current ?? FALLBACK_FRAME_MS
        const approachScale = approachScaleRef.current
        const stage = stageRef.current
        let zoomAt: number | null = null
        let blankAt: number | null = null
        let frame = 0
        let stopped = false
        const tick = (timestamp: number) => {
            if (stopped || presentationRef.current !== presentationId) return
            if (zoomAt === null) {
                if (timestamp < stamp) {
                    frame = requestAnimationFrame(tick)
                    return
                }
                zoomAt = timestamp
                onsetsRef.current = { ...onsetsRef.current, zoom: timestamp }
                if (stage) {
                    // hooks for the browser check: the movement played and its lag after the answer
                    stage.dataset.aazZoom = move
                    stage.dataset.aazZoomLag = (timestamp - stamp).toFixed(1)
                }
                markStep("zoom")
                setScale(aazZoomScaleAt(move, frameMs, approachScale))
            } else if (blankAt === null) {
                if (isFrameDue(zoomAt, timestamp, frameMs, AAZ_TIMING.ZOOM_MS)) {
                    blankAt = timestamp
                    onsetsRef.current = { ...onsetsRef.current, blank: timestamp }
                    markStep("blank")
                    enterBlank()
                } else {
                    setScale(aazZoomScaleAt(move, timestamp - zoomAt + frameMs, approachScale))
                }
            } else if (isFrameDue(blankAt, timestamp, frameMs, AAZ_TIMING.BLANK_MS)) {
                onsetsRef.current = { ...onsetsRef.current, end: timestamp }
                stopped = true
                endTrial(presentationId)
                return
            }
            frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        answerLoopRef.current = {
            stop: () => {
                stopped = true
                cancelAnimationFrame(frame)
            }
        }
    }, [endTrial, enterBlank, markStep, setScale])

    // the first fresh press after the word's onset, however late: the
    // movement of the pressed field, also a wrong one
    const handleAnswer = useCallback((fieldIndex: number, method: ResponseMethod, stamp: number) => {
        if (phaseRef.current !== "TRIAL" || stepRef.current !== "word") return
        const presented = presentedRef.current
        if (!presented || answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current
        fields.close()
        const move = AAZ_MOVES_BY_FIELD[fieldIndex] ?? "avoid"
        const inputClass = aazInputClass(method)
        // another input than the previous accepted answer of the run
        const previousClass = lastClassRef.current
        inputSwitchRef.current = previousClass !== null && previousClass !== inputClass
        if (previousClass !== null && previousClass !== inputClass) switchRef.current = { from: previousClass, to: inputClass }
        lastClassRef.current = inputClass
        answerRef.current = { move, stamp, method }
        const log = sequenceRef.current?.log()
        sequenceRef.current?.stop()
        sequenceRef.current = null
        onsetsRef.current = { ...(log?.onsets ?? {}) }
        const wordOnset = log?.onsets.word
        if (stageRef.current && typeof wordOnset === "number") stageRef.current.dataset.aazRt = (stamp - wordOnset).toFixed(1)
        startAnswerLoop(presentationRef.current, move, stamp)
    }, [fields, startAnswerLoop])
    useEffect(() => {
        answerHandlerRef.current = handleAnswer
    }, [handleAnswer])

    // the trial's frames: started once React has rendered the trial (its word
    // is in the hidden layer already)
    useLayoutEffect(() => {
        // once per presentation
        if (presentation === 0 || startedRef.current === presentation) return
        startedRef.current = presentation
        const presented = presentedRef.current
        const stage = stageRef.current
        if (!presented || !stage) return
        // the view changed since the screen's button: pause before this
        // trial, which starts again from its fixation after Continue
        const locked = layoutLockRef.current
        if (locked && compareStage(locked, currentView()) !== null) {
            pausesRef.current += 1
            pausedFromRef.current = "restart"
            setPause({ reason: "geometry", voided: false, practice: presented.stage === "practice" })
            go("PAUSED")
            return
        }
        const presentationId = presentationRef.current
        const frameMs = frameMsRef.current ?? FALLBACK_FRAME_MS
        for (const key of ["aazZoom", "aazZoomLag", "aazRt", "aazOutcome", "aazTechnical", "aazEarly"]) delete stage.dataset[key]
        stage.dataset.aazStep = "wait"
        setScale(1)
        show(null)
        // the word at its normal size (hidden, but laid out): its own factor
        // for "bring closer", until it fills the frame's width
        const wordElement = wordRef.current
        approachScaleRef.current = aazApproachScale(framePxRef.current, wordElement?.offsetWidth ?? 0, wordElement?.offsetHeight ?? 0)
        stage.dataset.aazApproachScale = approachScaleRef.current.toFixed(3)
        const steps: FrameSequenceStep<AazStep>[] = [
            {
                id: "fixation",
                durationMs: AAZ_TIMING.FIXATION_MS,
                enter: () => {
                    show(fixationRef.current)
                    // from the fixation to the end of the zoom the stage must not change
                    armGuard({ element: stage, orientation: true })
                }
            },
            // the word stays until the first answer (no limit): the
            // open-ended last step; the answer starts the zoom, the empty
            // frame and the end of the trial (startAnswerLoop)
            {
                id: "word",
                enter: (timestamp) => {
                    show(wordLayerRef.current)
                    fields.open(timestamp)
                }
            }
        ]
        sequenceRef.current = startSequence(steps, frameMs, (id) => {
            if (presentationRef.current !== presentationId) return
            markStep(id)
        })
    }, [presentation, armGuard, fields, go, markStep, setScale, show, startSequence])

    // an interruption from the fixation to the end of the zoom voids the
    // trial; during the empty frame it only pauses
    const interrupt = useCallback((reason: StageGeometryInterruption | "blur") => {
        const now = phaseRef.current
        const focus = reason === "hidden" || reason === "blur"
        if (now === "MEASURE" && focus) {
            cancelMeasure()
            pausesRef.current += 1
            pausedFromRef.current = "measure"
            setPause({ reason: "hidden", voided: false, practice: partRef.current === "practice" })
            go("PAUSED")
            return
        }
        if (now !== "TRIAL") return
        const step = stepRef.current
        const presented = presentedRef.current
        if (step !== null && GUARDED_STEPS.has(step)) {
            // the onsets so far: the trial's sequence, and after an answer the zoom
            const sequenceOnsets = sequenceRef.current?.log().onsets
            if (sequenceOnsets) onsetsRef.current = { ...sequenceOnsets, ...onsetsRef.current }
            stopTrialFrames()
            fields.close()
            disarmGuard()
            const answer = answerRef.current
            recordTrial({ kind: "technical", reason: reason as AazTechnical, answer })
            show(null)
            markStep(null)
            pausesRef.current += 1
            pausedFromRef.current = "next"
            setPause({ reason: focus ? "hidden" : "geometry", voided: true, practice: presented?.stage === "practice" })
            go("PAUSED")
            return
        }
        if (!focus) return
        // the empty frame (the trial counts), or the trial's first frame not come yet
        const started = step === "blank"
        stopTrialFrames()
        disarmGuard()
        show(null)
        markStep(null)
        setAnnounced(null)
        pausesRef.current += 1
        pausedFromRef.current = started ? "next" : "restart"
        setPause({ reason: "hidden", voided: false, practice: presented?.stage === "practice" })
        go("PAUSED")
    }, [cancelMeasure, disarmGuard, fields, go, markStep, recordTrial, show, stopTrialFrames])
    useEffect(() => {
        interruptRef.current = interrupt
    }, [interrupt])

    // a hidden page and a window without focus (the guard watches the view)
    useEffect(() => {
        const onVisibility = () => {
            if (document.hidden) interruptRef.current("hidden")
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
    }, [])

    // every keydown goes to the fields (the one caller of the held-key
    // guard); keys that would scroll do nothing while a trial is on screen
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            fields.onKeyDown(event)
            if ((phaseRef.current === "TRIAL" || phaseRef.current === "MEASURE") && SCROLL_KEYS.has(event.key)) event.preventDefault()
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [fields])

    // before every practice, every section and after a pause: the whole
    // frame and both fields in view below the header (stageReveal, Lane C),
    // then the frame measurement
    useEffect(() => {
        if (phase !== "MEASURE") return
        let cancelled = false
        const run = async () => {
            const area = areaRef.current
            const frame = frameRef.current
            if (area && frame) revealArea(area, { prefer: frame })
            const fieldElements = fieldsRef.current ? Array.from(fieldsRef.current.querySelectorAll<HTMLElement>("[data-response-field]")) : []
            // the frame, both fields and the progress and rule lines above (the rule stays in view for the block)
            const visible = frame ? await waitForAreaVisible(frame, { also: [fieldElements[0] ?? null, fieldElements[1] ?? null, progressRef.current, ruleLineRef.current] }) : false
            if (cancelled) return
            if (!visible) {
                // a hidden page pauses through its own handler
                if (document.hidden) return
                setNotVisible(true)
                go(returnPhaseRef.current)
                return
            }
            setNotVisible(false)
            let frameMs: number | null = null
            for (let attempt = 0; attempt < 5 && frameMs === null; attempt++) {
                const result = await measure()
                if (cancelled) return
                frameMs = result.frameMs
            }
            if (cancelled) return
            frameMsRef.current = frameMs
            frameMeasurementsRef.current = [...frameMeasurementsRef.current, frameMs === null ? null : Number(frameMs.toFixed(3))]
            afterMeasureRef.current()
        }
        void run()
        return () => {
            cancelled = true
            cancelMeasure()
        }
    }, [cancelMeasure, go, measure, phase])

    // the closing line
    useEffect(() => {
        if (phase !== "THANKS") return
        const timer = window.setTimeout(() => finish("completed"), AAZ_TIMING.THANKS_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase])

    // --- the buttons of the screens ---------------------------------------------------

    const lockLayout = () => {
        layoutLockRef.current = currentView()
        // the frame for the block that starts now: what the room offers
        framePxRef.current = roomFrameRef.current
        setFramePx(roomFrameRef.current)
    }
    const measureThen = (from: Phase, next: () => void) => {
        returnPhaseRef.current = from
        afterMeasureRef.current = next
        go("MEASURE")
    }
    const beginPractice = (practiceSection: 1 | 2, attempt: number) => {
        if (!isArmed() || fit !== "ok") return
        lockLayout()
        partRef.current = "practice"
        setSection(practiceSection)
        setPart("practice")
        measureThen(phase, () => startTrial("practice", practiceSection, attempt, 0))
    }
    const beginSection = (mainSection: 1 | 2) => {
        if (!isArmed() || fit !== "ok") return
        lockLayout()
        partRef.current = "main"
        setSection(mainSection)
        setPart("main")
        reportTaskProgress(mainSection === 1 ? 0 : AAZ_STRUCTURE.TRIALS_PER_SECTION, AAZ_STRUCTURE.MAIN_TRIALS)
        measureThen(phase, () => startTrial("main", mainSection, null, 0))
    }
    const onResume = () => {
        if (!isArmed() || document.hidden || fit !== "ok") return
        lockLayout()
        const from = pausedFromRef.current
        if (from === "measure") {
            returnPhaseRef.current = "PAUSED"
            go("MEASURE")
            return
        }
        const presented = presentedRef.current
        measureThen("PAUSED", () => {
            if (from === "restart" && presented) startTrial(presented.stage, presented.section, presented.attempt, presented.index)
            else advance()
        })
    }
    const onBreakDone = () => {
        if (!isArmed()) return
        setSection(2)
        go("RULE_CHANGE")
    }
    const onPracticeEnd = () => {
        if (isArmed()) finish("practiceFailed")
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    if (phase === "COMPLETE") return null

    const onStage = phase === "TRIAL" || phase === "MEASURE"
    const practiceStage = (onStage && part === "practice") || (phase === "PAUSED" && pause.practice)
    const currentRule = aazRuleOfSection(ruleOrder, section)
    const nextRule = aazRuleOfSection(ruleOrder, 2)
    const fitNotice = fit === "tooSmall" ? <StageFitNotice /> : null
    const visibilityNote = notVisible && fit !== "tooSmall"
        ? <p role="alert" className="max-w-md text-sm font-medium" data-aaz-not-visible=""><span>The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.</span></p>
        : null

    const progress = (
        <div ref={progressRef} className="flex h-5 items-center text-sm font-medium" style={{ color: "#555555" }} data-aaz-progress="">
            {phase === "MEASURE" || !current || current.stage !== part
                ? <span>Get ready …</span>
                : current.stage === "practice"
                    // one inline run: a flex item would drop the spaces at its edges
                    ? <span><span>Practice</span><span> · </span><span>Trial </span>{current.index + 1}<span> of 8</span></span>
                    : <span><span>Section </span>{current.section}<span> of 2</span><span> · </span>{Math.min(mainDone + 1, 128)}<span> of 128</span></span>}
        </div>
    )

    // label and keys side by side, so two fields fit one above the other;
    // the hint names both keys of the field ("O / E", "M / C")
    const field = (fieldIndex: 0 | 1) => {
        const hint = AAZ_FIELD_KEYS[fieldIndex].map((token) => keyLabel(token)).join(" / ")
        return (
            <ResponseField
                key={fieldIndex}
                {...fields.fieldProps(fieldIndex)}
                label={<MoveLabel move={AAZ_MOVES_BY_FIELD[fieldIndex]} />}
                keyHint={hint}
                showKeyHint={keyboardLikely}
                className="min-h-[44px] w-full flex-row gap-3"
            />
        )
    }

    return (
        // below 640 px the runner takes back the side padding of the stage and
        // of the task page (12 + 16 px each side), the most that stays inside
        // the task page's overflow clip (v0.21.0; before also the 16 px of the
        // main column's, which the clip cut off at the runner's edges), so a
        // 352 px window offers the 320 px working area; a narrower one gets the
        // room notice (AAZ_STAGE). The texts keep a padding of their own
        <div
            className="-mx-7 flex w-[calc(100%+3.5rem)] max-w-3xl flex-col items-center gap-4 sm:mx-0 sm:w-full"
            data-aaz-phase={phase}
            data-aaz-part={current?.stage}
            data-aaz-section={section}
            data-aaz-index={current ? current.index + 1 : undefined}
            data-aaz-presentation={presentation}
            data-aaz-rule-order={ruleOrder}
            data-aaz-frame-px={framePx}
            data-aaz-language={language}
            data-aaz-fit={fitEnabled ? fit : undefined}
            data-aaz-seed={plan.seed}
            data-aaz-main-done={mainDone}
            data-aaz-repeat={repeat ? "true" : undefined}
        >
            {practiceStage && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center">
                    {/* the specification's last sentence of the introduction, in a session only */}
                    {inSession && <p className="text-base" data-aaz-release-note="">The explanation and the results follow after the joint release.</p>}
                    <p className="text-base"><span>Section 1 of 2 follows this rule:</span></p>
                    <p className="text-lg font-semibold" data-aaz-rule={currentRule}><RuleSentence rule={currentRule} /></p>
                    <MappingSentence keys={keyboardLikely} />
                    <p className="text-sm text-muted-foreground"><span>Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.</span></p>
                    <p className="text-base"><span>First you practise with 8 words, then section 1 follows with 64 words.</span></p>
                    {fitNotice}
                    {visibilityNote}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginPractice(1, 1)} data-aaz-start="">Start practice</Button>}
                </div>
            )}

            {onStage && (
                <div ref={areaRef} className="flex flex-col items-center gap-1 rounded-2xl bg-white px-[20px] pb-3 pt-2 shadow-[0_0_0_1px_#d4d4d4] [forced-color-adjust:none]" style={{ color: AAZ_GEOMETRY.TEXT_COLOR, width: aazAreaWidth(framePx) }} data-aaz-area="">
                    {progress}
                    {/* the current rule, in full, during the practice and the sections */}
                    <p ref={ruleLineRef} className="flex min-h-[40px] items-center text-center text-sm font-semibold leading-snug" data-aaz-rule-line={currentRule}><RuleSentence rule={currentRule} /></p>
                    <div ref={stageRef} className="flex flex-col items-center gap-3" data-aaz-stage="">
                        {/* the frame: a square fixed for the block, white whatever the theme, no border */}
                        <div
                            ref={frameRef}
                            className="relative shrink-0 overflow-hidden bg-white"
                            style={{ width: framePx, height: framePx }}
                            data-aaz-frame=""
                        >
                            <div ref={fixationRef} className="absolute inset-0 flex items-center justify-center font-bold leading-none" style={{ visibility: "hidden", fontSize: aazFixationFontPx(framePx) }} aria-hidden="true" data-aaz-layer="fixation">+</div>
                            <div ref={wordLayerRef} className="absolute inset-0 flex items-center justify-center" style={{ visibility: "hidden" }} aria-hidden="true" data-aaz-layer="word">
                                {/* the word's text is set before the fixation; only its visibility and transform change */}
                                <span
                                    ref={wordRef}
                                    lang={language}
                                    className="inline-block origin-center whitespace-nowrap font-semibold leading-none"
                                    style={{ fontSize: aazFontPx(framePx), color: AAZ_GEOMETRY.TEXT_COLOR }}
                                    data-aaz-word=""
                                >
                                    {current?.word ?? ""}
                                </span>
                            </div>
                            {(["correct", "otherMove", "faster"] as const).map((feedback) => (
                                <div
                                    key={feedback}
                                    ref={(element) => {
                                        feedbackRefs.current[feedback] = element
                                    }}
                                    className="absolute inset-0 flex items-center justify-center px-4 text-center text-base font-semibold"
                                    style={{ visibility: "hidden" }}
                                    aria-hidden="true"
                                    data-aaz-feedback={feedback}
                                >
                                    {feedback === "correct" ? <span>Correct</span> : feedback === "otherMove" ? <span>Other movement</span> : <span>Please answer faster</span>}
                                </div>
                            ))}
                        </div>
                        {/* the two movement fields, one above the other, keep their place and meaning for the whole run: away above, closer below */}
                        <div ref={fieldsRef} className="flex flex-col" style={{ width: framePx + AAZ_GEOMETRY.FIELDS_EXTRA_PX, gap: AAZ_GEOMETRY.FIELD_GAP_PX }} data-aaz-fields="">
                            {field(0)}
                            {field(1)}
                        </div>
                    </div>
                </div>
            )}
            {/* the practice feedback, announced */}
            <div role="status" aria-live="polite" className="sr-only">
                {announced === "correct" ? <span>Correct</span> : announced === "otherMove" ? <span>Other movement</span> : announced === "faster" ? <span>Please answer faster</span> : null}
            </div>

            {phase === "PRACTICE_RETRY" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center">
                    <p className="text-lg font-semibold"><span>Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.</span></p>
                    <p className="text-lg font-semibold" data-aaz-rule={currentRule}><RuleSentence rule={currentRule} /></p>
                    <MappingSentence keys={keyboardLikely} />
                    {fitNotice}
                    {visibilityNote}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginPractice(section, 2)} data-aaz-start="">Repeat practice</Button>}
                </div>
            )}

            {phase === "PRACTICE_END" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center" data-aaz-practice-end="">
                    <p role="status" className="text-lg font-semibold"><span>Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.</span>{inSession && !repeat && <>{" "}<span>Your participation is counted.</span></>}</p>
                    <Button autoFocus size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onPracticeEnd} data-aaz-continue="">Continue</Button>
                </div>
            )}

            {phase === "PRACTICE_PASSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center">
                    <p className="text-lg font-semibold">
                        {section === 1
                            ? <span>The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.</span>
                            : <span>The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.</span>}
                    </p>
                    <p className="text-lg font-semibold" data-aaz-rule={currentRule}><RuleSentence rule={currentRule} /></p>
                    <MappingSentence keys={keyboardLikely} />
                    {fitNotice}
                    {visibilityNote}
                    {fit !== "tooSmall" && (
                        <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginSection(section)} data-aaz-start="">
                            {section === 1 ? "Start section 1 of 2" : "Start section 2 of 2"}
                        </Button>
                    )}
                </div>
            )}

            {phase === "BREAK" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center" data-aaz-break="">
                    <p className="text-lg font-semibold"><span>Section 1 of 2 is done. Take a short break if you like and continue when you are ready.</span></p>
                    <Button autoFocus size="lg" className="min-h-[44px]" onKeyDown={ignoreRepeat} onClick={onBreakDone} data-aaz-continue="">Continue</Button>
                </div>
            )}

            {phase === "RULE_CHANGE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center" data-aaz-rule-change="">
                    <p className="text-base"><span>New rule for section 2:</span></p>
                    <p className="text-lg font-semibold" data-aaz-rule={nextRule}><RuleSentence rule={nextRule} /></p>
                    <p className="text-base"><span>The movement fields keep their meaning; the word rule changes.</span></p>
                    <MappingSentence keys={keyboardLikely} />
                    <p className="text-base"><span>First you practise the new rule with 8 words.</span></p>
                    {fitNotice}
                    {visibilityNote}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={() => beginPractice(2, 1)} data-aaz-start="">New rule read – start practice</Button>}
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 px-4 text-center" data-aaz-paused={pause.reason} data-aaz-voided={pause.voided ? "yes" : "no"}>
                    <p role="status" className="text-lg font-semibold">
                        {pause.reason === "input"
                            ? (pause.practice
                                ? "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready."
                                : "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.")
                            : pause.reason === "geometry"
                                ? (pause.voided
                                    ? (pause.practice
                                        ? "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready."
                                        : "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.")
                                    : "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.")
                                : (pause.voided
                                    ? (pause.practice
                                        ? "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready."
                                        : "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.")
                                    : "The task paused because the page was in the background or not in focus. Continue when you are ready.")}
                        {/* which input before and which now, so the student knows what to keep (announced with the pause) */}
                        {pause.reason === "input" && pause.switched && (
                            <span className="mt-3 block text-base font-normal" data-aaz-input-switch={`${pause.switched.from}-${pause.switched.to}`}>
                                <span>Before:</span> <InputClassName inputClass={pause.switched.from} /><span>. Now:</span> <InputClassName inputClass={pause.switched.to} /><span>.</span>
                            </span>
                        )}
                    </p>
                    <p className="text-base font-semibold" data-aaz-rule={currentRule}><RuleSentence rule={currentRule} /></p>
                    {fitNotice}
                    {visibilityNote}
                    {fit !== "tooSmall" && <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={fit !== "ok"} onKeyDown={ignoreRepeat} onClick={onResume} data-aaz-continue="">Continue</Button>}
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl px-4 text-center text-lg font-semibold" data-aaz-thanks="">
                    {inSession ? "You are done. Please wait for the joint evaluation." : "Done. Thank you."}
                </p>
            )}

            {/* the room check measures this box: the runner's width, no height */}
            {fitEnabled && <div ref={probeRef} aria-hidden="true" className="invisible h-0 w-full overflow-hidden" data-aaz-probe="" />}
        </div>
    )
}

// --- summary --------------------------------------------------------------------------

// one decimal with a sign ("+12.3", "−8.0"; a value that rounds to 0.0 shows no
// sign), the precision of the C and I tiles beside it (v0.18.13)
function formatSignedMs(value: number | null, locale: string): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    const rounded = Math.round(value * 10) / 10
    return new Intl.NumberFormat(numberTag(locale), { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: rounded === 0 ? "never" : "exceptZero" }).format(rounded === 0 ? 0 : rounded)
}

// at most one decimal in the language of the page ("612,5" in German)
function formatNumber(value: number | null, locale: string): string {
    if (value === null || !Number.isFinite(value)) return NO_VALUE
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 1 }).format(value)
}

const CELL_KEYS: Record<AazCell, { rt: keyof AazSummary; acc: keyof AazSummary }> = {
    PA: { rt: "paRt", acc: "paAcc" },
    PV: { rt: "pvRt", acc: "pvAcc" },
    NA: { rt: "naRt", acc: "naAcc" },
    NV: { rt: "nvRt", acc: "nvAcc" }
}

const CellName = ({ cell }: { cell: AazCell }) => (
    cell === "PA" ? <span>Positive · bring closer</span>
        : cell === "PV" ? <span>Positive · move away</span>
            : cell === "NA" ? <span>Negative · bring closer</span>
                : <span>Negative · move away</span>
)

const CellRow = ({ summary, cell, index, locale }: { summary: AazSummary; cell: AazCell; index: number; locale: string }) => {
    const rt = summary[CELL_KEYS[cell].rt] as number | null
    const accuracy = summary[CELL_KEYS[cell].acc] as number | null
    const count = (key: "usableByCell" | "correctByCell" | "wrongByCell" | "timeoutByCell" | "fastByCell" | "technicalByCell") => {
        // (a result saved before v0.33.1 names the usable times rtByCell)
        const pipe = key === "usableByCell" ? summary.usableByCell ?? (summary as unknown as Record<string, unknown>).rtByCell : summary[key]
        const value = aazParsePipe(pipe)[index]
        return value === null ? NO_VALUE : String(value)
    }
    return (
        <tr className="border-b border-border/60" data-aaz-cell-row={cell}>
            <th scope="row" className="py-1.5 pr-3 text-left font-semibold"><CellName cell={cell} /></th>
            <td className="whitespace-nowrap py-1.5 pr-3 tabular-nums">{rt === null ? NO_VALUE : `${formatNumber(rt, locale)} ms`}</td>
            <td className="whitespace-nowrap py-1.5 pr-3 tabular-nums">{accuracy === null ? NO_VALUE : `${formatNumber(accuracy, locale)} %`}</td>
            <td className="py-1.5 pr-3 tabular-nums">{count("usableByCell")}</td>
            <td className="py-1.5 pr-3 tabular-nums">{count("wrongByCell")}</td>
            <td className="py-1.5 pr-3 tabular-nums">{count("timeoutByCell")}</td>
            <td className="py-1.5 pr-3 tabular-nums">{count("fastByCell")}</td>
            <td className="py-1.5 tabular-nums">{count("technicalByCell")}</td>
        </tr>
    )
}

const InputModeText = ({ mode }: { mode: AazSummary["inputMode"] }) => (
    mode === "key" ? <span>keys</span>
        : mode === "touch" ? <span>touch</span>
            : mode === "mouse" ? <span>mouse</span>
                : mode === "pen" ? <span>pen</span>
                    : mode === "mixed" ? <span>mixed</span>
                        : <span>none</span>
)

const SummaryComp = ({ summary, shared }: { summary: AazSummary; shared?: boolean }) => {
    const locale = useLocale()
    const captionId = useId()
    const valid = summary.validContrast === true && typeof summary.delta === "number"
    // a repeated run reaches the class only as a count
    const counted = shared === true && summary.repeat !== true
    const failedSection = summary.contrastReason === "practiceFailedA" || summary.contrastReason === "practiceFailedB"
        ? (aazRuleOfSection(summary.ruleOrder === "BA" ? "BA" : "AB", 1) === (summary.contrastReason === "practiceFailedA" ? "A" : "B") ? 1 : 2)
        : null
    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Approach–avoidance: word zoom adaptation</p>
            {summary.repeat === true && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-aaz-repeat-note=""><span>This run repeats an earlier start on this device. It is counted apart and is not part of the class results.</span></p>
            )}
            {failedSection !== null ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-aaz-personal="practiceFailed">
                    {failedSection === 1
                        ? <span>In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.</span>
                        : <span>In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.</span>}
                    {counted && <>{" "}<span>Your participation is counted.</span></>}
                </p>
            ) : (
                <p className="text-sm leading-relaxed text-foreground/85" data-aaz-personal={valid ? "valid" : summary.contrastReason ?? "missing"}>
                    {valid ? (
                        <>
                            {/* the specification's personal text */}
                            <span>Your observed mapping difference is </span>
                            <strong className="tabular-nums" data-aaz-personal-delta="">{formatSignedMs(summary.delta, locale)}</strong>{" "}<span>ms</span><span>.</span>{" "}
                            <span>This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.</span>
                        </>
                    ) : summary.contrastReason === "incomplete" ? (
                        <span>Not all 128 main trials were completed, so no comparison value is calculated for your run.</span>
                    ) : (
                        <span>In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.</span>
                    )}
                </p>
            )}
            {failedSection === null && (
                <>
                    <SummaryGrid>
                        <SummaryTile label="Difference I − C" value={valid ? formatSignedMs(summary.delta, locale) : NO_VALUE} unit="ms" emphasis sub="non-matching minus matching rule" />
                        <SummaryTile label="Matching rule (C)" value={formatNumber(summary.cRt, locale)} unit="ms" sub="positive closer, negative away" />
                        <SummaryTile label="Non-matching rule (I)" value={formatNumber(summary.iRt, locale)} unit="ms" sub="positive away, negative closer" />
                        <SummaryTile label="Main trials" value={String(summary.mainTrials)} sub="of 128" />
                    </SummaryGrid>
                    {/* the table's title stands above its scroll box, so a phone shows it whole */}
                    <p id={captionId} className="text-xs text-muted-foreground">Your four conditions: median of the usable times, correct first answers and the trials per reason</p>
                    <div className="-mt-3 overflow-x-auto">
                        <table className="w-full border-collapse text-sm" aria-labelledby={captionId} data-aaz-cells="">
                            <thead>
                                <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                    <th scope="col" className="py-1.5 pr-3 font-medium">Condition</th>
                                    <th scope="col" className="py-1.5 pr-3 font-medium">Median</th>
                                    <th scope="col" className="py-1.5 pr-3 font-medium">Correct</th>
                                    <th scope="col" className="py-1.5 pr-3 font-medium">Usable</th>
                                    <th scope="col" className="py-1.5 pr-3 font-medium">Other movement</th>
                                    <th scope="col" className="py-1.5 pr-3 font-medium">{"Over 2000 ms"}</th>
                                    <th scope="col" className="py-1.5 pr-3 font-medium">{"Under 200 ms"}</th>
                                    <th scope="col" className="py-1.5 font-medium">Technical</th>
                                </tr>
                            </thead>
                            <tbody>
                                {AAZ_CELLS.map((cell, index) => <CellRow key={cell} summary={summary} cell={cell} index={index} locale={locale} />)}
                            </tbody>
                        </table>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                        <span>{"Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed."}</span>{" "}
                        <span>Correct: correct first answers of the technically valid trials, whatever their time.</span>{" "}
                        <span>Presses during the cross (ignored):</span> {summary.earlyPresses}<span>.</span>{" "}
                        <span>Input:</span> <InputModeText mode={summary.inputMode} /><span>.</span>
                    </p>
                </>
            )}
        </div>
    )
}

export const approachAvoidanceZoomTask: TaskNode<ApproachAvoidanceZoomSettings, AazRecord, AazSummary> = {
    taskName: "approach_avoidance_zoom",
    taskVersion: AAZ_TASK_VERSION,
    displayName: "Moving words",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeAazSummary(records),
    validateConfig: () => ({})
}
