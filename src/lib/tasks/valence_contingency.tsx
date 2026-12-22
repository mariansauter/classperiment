"use client"
// Valence contingency learning: predictable word categories, shown to
// students as "Assigning words quickly" (v0.18.4). Four letter strings
// (nonwords) announce pleasant or unpleasant words with 75/25 frequencies;
// the student classifies the lower word as pleasant or unpleasant with F / J
// or the two answer areas at the bottom (the sides from the server's
// keyMapping; which two letter strings announce pleasant words: its
// predictorSplit). The words follow the device locale at the start (the
// German or the English pool, frozen for the run). Material:
// valenceContingencyMaterials.ts; plan and scoring:
// valenceContingencyLogic.ts; numbers: taskMetadata.ts (VCL_*).
//
// The run: the start screen with the six words under their categories on
// the assigned sides and "Start 12 practice trials"; 12 practice trials
// with XXXX; the practice screen (k of 12 correct and in time, the word
// table, below 10 an explanation with the missed words and the hint that
// skipping is fine; no gate); "Start main task"; 3 blocks of 48 with a
// self-ended pause after the first two; four questions (each at most 6 s).
// A trial: 300 ms fixation cross, 250 ms the letter string alone above the
// word's place, then the word below it (the letter string stays) until the
// answer or 1,800 ms from the word's measured onset; 300 ms feedback
// ("Wrong category", "No answer", nothing after a right answer), 200 ms
// blank. Answers: the first fresh press after the onset (useResponseFields:
// a key held from before must be released first, a finger resting on an
// area never answers, presses before the onset are discarded and counted);
// answers under 200 ms end the trial and are logged apart.
//
// A hidden page, another window in front or a change of the window width,
// zoom or pinch zoom from the fixation to the answer makes the trial
// technically invalid (no replacement trial): the run pauses on a page with
// "Resume", after which the next planned trial follows; the letter string
// alone measured more than 50 ms off its 250 ms makes the trial technical
// without a pause. After the answer such a disturbance keeps the answer and
// only pauses the run. A question disturbed this way is shown again after
// "Resume"; a disturbance in the blank between two questions pauses the run
// before the next one. "Skip task" stands on every screen up to the end
// (EndTaskControl): during a trial or a question its confirmation opens
// after it. "Start main task" sets the session run's repeat marker.
import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { browserScreenWakeLock, createScreenWakeLock } from "@/lib/screenWakeLock"
import { cn } from "@/lib/utils"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { EndTaskControl, useEndTask } from "./EndTaskControl"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import { ResponseField } from "./ResponseField"
import type { ResponseMethod } from "./responseFieldsLogic"
import type { TaskRunContext } from "./runContext"
import type { StageInterruption } from "./stageGuard"
import { NO_VALUE } from "./summaryFormat"
import { VALENCE_CONTINGENCY_TASK_VERSION, VCL_STIMULUS, VCL_STRUCTURE, VCL_THRESHOLDS, VCL_TIMING, type ValenceContingencySettings, type VclKeyMapping } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed, seededRandom } from "./taskSequence"
import { TimedRatingScale } from "./TimedRatingScale"
import { checkPhaseTiming, type PhaseSpec } from "./trialPhases"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useResponseFields } from "./useResponseFields"
import { useStageGuard } from "./useStageGuard"
import { useTrialPhases } from "./useTrialPhases"
import {
    buildVclRunPlan,
    computeValenceContingencySummary,
    isVclTrial,
    vclAssignmentFrom,
    vclAwarenessEntries,
    vclIsCorrect,
    vclParseBlockRts,
    vclParsePair,
    vclPracticeFeedback,
    vclSideOfValence,
    vclValenceOfSide,
    type VclAnswer,
    type VclEndRecord,
    type VclInputMethod,
    type VclItem,
    type VclPracticeFeedback,
    type VclQuestionRecord,
    type VclRecord,
    type VclSide,
    type VclSkipPhase,
    type VclStage,
    type VclSummary,
    type VclTechnical,
    type VclTrialRecord
} from "./valenceContingencyLogic"
import {
    vclLanguageOf,
    vclMaterialOf,
    vclTargetsOf,
    vclTargetWord,
    vclValenceOfTarget,
    type VclLanguage,
    type VclMaterial,
    type VclValence
} from "./valenceContingencyMaterials"
import { numberTag } from "../locale"
import { keyLabel } from "@/lib/keys"

// --- the material on screen ------------------------------------------------------------------

// black system font on a white box in fixed CSS pixels, in both themes
const SYSTEM_FONT = "system-ui, -apple-system, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif"
const NONWORD_STYLE: CSSProperties = { fontFamily: SYSTEM_FONT, fontSize: `${VCL_STIMULUS.NONWORD_PX}px` }
const TARGET_STYLE: CSSProperties = { fontFamily: SYSTEM_FONT, fontSize: `${VCL_STIMULUS.TARGET_PX}px` }
const STIMULUS_CLASS = "whitespace-nowrap font-semibold leading-none text-black [forced-color-adjust:none]"
const BOX_STYLE: CSSProperties = { width: `${VCL_STIMULUS.BOX_WIDTH_PX}px`, height: `${VCL_STIMULUS.BOX_HEIGHT_PX}px` }
const BOX_CLASS = "relative shrink-0 select-none overflow-hidden rounded-2xl border-2 border-slate-300 bg-white text-black [forced-color-adjust:none]"
// the centres of the two rows: the letter string 28 px above the middle, the word 28 px below
const NONWORD_TOP = VCL_STIMULUS.BOX_HEIGHT_PX / 2 - VCL_STIMULUS.ROW_GAP_PX / 2
const TARGET_TOP = VCL_STIMULUS.BOX_HEIGHT_PX / 2 + VCL_STIMULUS.ROW_GAP_PX / 2
const ROW_CLASS = "pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center"

type Step = "fixation" | "nonword" | "target"

const TRIAL_PHASES: readonly PhaseSpec<Step>[] = [
    { id: "fixation", durationMs: VCL_TIMING.FIXATION_MS },
    { id: "nonword", durationMs: VCL_TIMING.NONWORD_MS },
    { id: "target", durationMs: null }
]

// the name of a category as an answer label, a column head and a question option
const CategoryName = ({ valence }: { valence: VclValence }) => (valence === "P" ? <span>Pleasant</span> : <span>Unpleasant</span>)
const CategoryWord = ({ valence }: { valence: VclValence }) => (valence === "P" ? <span>pleasant</span> : <span>unpleasant</span>)

// the six words under their categories, on the student's sides
const WordTable = ({ material, mapping, keyboardLikely }: { material: VclMaterial; mapping: VclKeyMapping; keyboardLikely: boolean }) => {
    const left: VclValence = vclValenceOfSide("left", mapping)
    const column = (valence: VclValence, side: VclSide) => (
        <div className="flex flex-1 flex-col items-center gap-1 rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-black [forced-color-adjust:none]" data-vcl-table-column={valence} data-vcl-table-side={side}>
            <p className="flex flex-col items-center leading-tight">
                <span className="text-xs font-semibold text-slate-600" data-vcl-table-key="">
                    {keyboardLikely
                        ? <kbd className="font-mono">{side === "left" ? "F" : "J"}</kbd>
                        : side === "left" ? <span>left</span> : <span>right</span>}
                </span>
                <span className="text-sm font-bold"><CategoryName valence={valence} /></span>
            </p>
            <ul className="flex flex-col items-center gap-0.5 text-lg font-semibold" style={{ fontFamily: SYSTEM_FONT }}>
                {vclTargetsOf(valence).map((target) => <li key={target} lang={material.language} data-vcl-table-word={target}>{vclTargetWord(material, target)}</li>)}
            </ul>
        </div>
    )
    return (
        <div className="flex w-full max-w-[320px] gap-2" data-vcl-word-table="">
            {column(left, "left")}
            {column(left === "P" ? "U" : "P", "right")}
        </div>
    )
}

// the specification's mapping, in words
const MappingSentence = ({ mapping, keyboardLikely }: { mapping: VclKeyMapping; keyboardLikely: boolean }) => (
    <p className="text-base font-semibold" data-vcl-mapping-sentence={mapping}>
        {keyboardLikely
            ? mapping === "positiveLeft"
                ? <span>F or the left area: pleasant. J or the right area: unpleasant.</span>
                : <span>F or the left area: unpleasant. J or the right area: pleasant.</span>
            : mapping === "positiveLeft"
                ? <span>Left area: pleasant. Right area: unpleasant.</span>
                : <span>Left area: unpleasant. Right area: pleasant.</span>}
    </p>
)

const InstructionsComp = () => (
    <div className="space-y-4">
        <h3 className="border-b pb-2 text-lg font-bold">Assigning words quickly</h3>
        {/* the specification's introduction (German: verbatim) */}
        <p>Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.</p>
        <p>You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.</p>
        <p>In a classroom session, the explanation and results appear after the instructor releases them.</p>
        <p className="mt-4 text-sm italic text-muted-foreground">12 practice trials, then 3 blocks of 48 trials and 4 short questions</p>
    </div>
)

// a static example: XXXX above a pleasant word, and the answer area of its
// category; never a letter string with a word
const PreviewComp = () => {
    const material = vclMaterialOf(vclLanguageOf(useMaterialLocale("valence_contingency")))
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3" aria-hidden="true">
            <div className={BOX_CLASS} style={BOX_STYLE}>
                <div className={ROW_CLASS} style={{ top: `${NONWORD_TOP}px` }}>
                    <span className={STIMULUS_CLASS} style={NONWORD_STYLE}>{material.practiceSign}</span>
                </div>
                <div className={ROW_CLASS} style={{ top: `${TARGET_TOP}px` }}>
                    <span lang={material.language} className={STIMULUS_CLASS} style={TARGET_STYLE}>{material.targets.P[0]}</span>
                </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span aria-hidden="true">→</span>
                <span className="rounded-xl border-2 border-[#404040] bg-white px-3 py-1 font-semibold text-[#1a1a1a]"><CategoryName valence="P" /></span>
            </div>
        </div>
    )
}

// --- runner ----------------------------------------------------------------------------------

type Phase = "START" | "TRIAL" | "HOLD" | "PAUSED" | "PRACTICE_END" | "BLOCK_PAUSE" | "QUESTION_INTRO" | "QUESTION" | "QUESTION_BLANK" | "DONE" | "COMPLETE"
type After = "feedback" | "blank" | null
// what the pause page says: a trial was disturbed before the answer, after
// it (the answer counts; "timedOut": after "No answer"), during a question
// (shown again) or in the blank before the next question
type PauseKind = "trial" | "answered" | "timedOut" | "question" | "nextQuestion"
type TrialEnd = { kind: "answer"; side: VclSide; method: ResponseMethod; rtMs: number } | { kind: "timeout" } | { kind: "technical"; cause: VclTechnical }

interface Cursor {
    stage: VclStage
    // 0 in the practice, 1 to 3
    block: number
    // 0-based within the practice or the block
    index: number
}

// screens with buttons: a press within ARM_MS of their appearance does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PAUSED", "PRACTICE_END", "BLOCK_PAUSE", "QUESTION_INTRO"])
// keys that would scroll the page: never while the stage is on screen
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar", "PageUp", "PageDown", "Home", "End"])
const FIRST_CURSOR: Cursor = { stage: "practice", block: 0, index: 0 }
// a hidden page this soon after an interruption by "blur" was a tab or app switch
const BLUR_TO_HIDDEN_MS = 1000
const RESPONSE_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["j"]]
// the three answers of a question: 1 pleasant, 2 unpleasant, 3 don't know (digit keys 1-3)
const QUESTION_VALUES = [1, 2, 3] as const
const QUESTION_ANSWERS: Readonly<Record<number, VclAnswer>> = { 1: "P", 2: "U", 3: "D" }

function methodOf(method: ResponseMethod): VclInputMethod {
    return method
}

function lengthOf(stage: VclStage): number {
    return stage === "practice" ? VCL_STRUCTURE.PRACTICE_TRIALS : VCL_STRUCTURE.TRIALS_PER_BLOCK
}

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: ValenceContingencySettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: VclRecord[]) => void
}) => {
    const locale = useMaterialLocale("valence_contingency")
    // the material of the run: the session's material language, else the
    // device locale, at the start, frozen (v0.25)
    const [language] = useState<VclLanguage>(() => vclLanguageOf(locale))
    const material = vclMaterialOf(language)
    const keyboardLikely = useKeyboardLikely()
    const keyGuard = useKeyPressGuard()
    const endTask = useEndTask()
    const idPrefix = useId()
    const questionStimulusId = `${idPrefix}-question-stimulus`
    // the seed of the prepared run; the server's split and side (a runner without them draws them from the seed)
    const [seed] = useState(() => drawSeed())
    const [design] = useState(() => vclAssignmentFrom(assignment, seededRandom(seed ^ 0x2545f491)))
    const [plan] = useState(() => buildVclRunPlan(seed, design.predictorSplit))
    const markerKey = repeatMarkerKey("valence_contingency", runContext)
    // a later start on this device in the same session run (/try: never)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const [wakeLock] = useState(() => createScreenWakeLock(browserScreenWakeLock))
    const { phase: step, start: startSteps, stop: stopSteps, onsets: stepOnsets } = useTrialPhases(TRIAL_PHASES)

    const [phase, setPhase] = useState<Phase>("START")
    const [cursor, setCursor] = useState<Cursor>(FIRST_CURSOR)
    const [after, setAfter] = useState<After>(null)
    const [feedback, setFeedback] = useState<"wrong" | "timeout" | null>(null)
    const [pauseKind, setPauseKind] = useState<PauseKind>("trial")
    const [nextBlock, setNextBlock] = useState(2)
    const [question, setQuestion] = useState<{ index: number; presentation: number }>({ index: 0, presentation: 0 })
    // the practice screen: trials correct and in time; the words with a wrong
    // category or no answer in time; right answers under 200 ms and disturbed
    // trials named apart
    const [practiceResult, setPracticeResult] = useState<VclPracticeFeedback>({ correct: 0, missed: [], early: false, disturbed: false })

    const recordsRef = useRef<VclRecord[]>([])
    const phaseRef = useRef<Phase>("START")
    const cursorRef = useRef<Cursor>(FIRST_CURSOR)
    const afterRef = useRef<After>(null)
    // one number per trial presentation; the trial is finished when finishedRef holds it
    const presentationRef = useRef(0)
    const finishedRef = useRef(0)
    const earlyRef = useRef(0)
    // the word's measured onset (the frame that painted it)
    const onsetRef = useRef<number | null>(null)
    const fixationAtRef = useRef<number | null>(null)
    const limitTimerRef = useRef(0)
    const partStartRef = useRef<number | null>(null)
    const mainStartRef = useRef<number | null>(null)
    const blockStartsRef = useRef<Array<number | null>>([null, null, null])
    const resumeRef = useRef<() => void>(() => undefined)
    const armedAtRef = useRef(0)
    const questionRef = useRef({ index: 0, presentation: 0 })
    const questionOnsetRef = useRef<number | null>(null)
    const questionDoneRef = useRef(0)
    const questionResetsRef = useRef<number[]>([0, 0, 0, 0])
    const blurRef = useRef<{ record: VclTrialRecord; at: number } | null>(null)
    const screenButtonRef = useRef<HTMLButtonElement>(null)
    const interruptRef = useRef<(cause: VclTechnical) => void>(() => undefined)
    const finishTrialRef = useRef<(end: TrialEnd) => void>(() => undefined)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    // the window keeps its width, zoom and pinch zoom from a fixation to its answer
    const { arm: armGuard, disarm: disarmGuard } = useStageGuard<StageInterruption>(useCallback((reason: StageInterruption) => interruptRef.current(reason === "hidden" ? "hidden" : "window"), []))

    const fields = useResponseFields({
        keys: RESPONSE_KEYS,
        keyGuard,
        onAnswer: (index, method, _stamp, rtMs) => finishTrialRef.current({ kind: "answer", side: index === 0 ? "left" : "right", method, rtMs }),
        // a press before the word's onset: discarded, counted
        onEarly: () => {
            if (phaseRef.current === "TRIAL" && finishedRef.current !== presentationRef.current) earlyRef.current += 1
        }
    })

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + VCL_TIMING.ARM_MS
        setPhase(next)
    }, [])
    // the first screen arms like the later ones
    useEffect(() => {
        armedAtRef.current = performance.now() + VCL_TIMING.ARM_MS
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current && !endTask.stateRef.current.open && !endTask.stateRef.current.confirmed

    // the screen's main button takes the focus, so keyboard users press Enter
    useEffect(() => {
        if (ARMED_PHASES.has(phase)) screenButtonRef.current?.focus({ preventScroll: true })
    }, [phase])

    const setAfterStep = useCallback((next: After) => {
        afterRef.current = next
        setAfter(next)
    }, [])

    const itemAt = useCallback((at: Cursor): VclItem | null => (at.stage === "practice" ? plan.practice[at.index] : plan.blocks[at.block - 1]?.[at.index]) ?? null, [plan])

    // --- the end of the run --------------------------------------------------------------------

    const finish = useCallback((outcome: { skipped: boolean; skipPhase?: VclSkipPhase | null }) => {
        window.clearTimeout(limitTimerRef.current)
        disarmGuard()
        fields.close()
        stopSteps()
        wakeLock.release()
        const end: VclEndRecord = {
            kind: "end",
            language,
            materialVersion: material.version,
            predictorSplit: design.predictorSplit,
            keyMapping: design.keyMapping,
            seed,
            practice: plan.practice,
            blocks: plan.blocks,
            questionOrder: plan.questionOrder,
            skipped: outcome.skipped,
            skipPhase: outcome.skipped ? outcome.skipPhase ?? null : null,
            repeat,
            durationSec: mainStartRef.current !== null ? Math.round((performance.now() - mainStartRef.current) / 1000) : null,
            blockStarts: blockStartsRef.current
        }
        recordsRef.current = [...recordsRef.current.filter((record) => record.kind !== "end"), end]
        if (outcome.skipped) {
            go("COMPLETE")
            onCompleteRef.current(recordsRef.current)
            return
        }
        go("DONE")
    }, [design, disarmGuard, fields, go, language, material, plan, repeat, seed, stopSteps, wakeLock])

    // the closing line, then the result
    useEffect(() => {
        if (phase !== "DONE") return
        const timer = window.setTimeout(() => {
            go("COMPLETE")
            onCompleteRef.current(recordsRef.current)
        }, VCL_TIMING.DONE_MS)
        return () => window.clearTimeout(timer)
    }, [go, phase])

    // --- the trials ---------------------------------------------------------------------------

    const startTrial = useCallback((at: Cursor) => {
        presentationRef.current += 1
        onsetRef.current = null
        earlyRef.current = 0
        cursorRef.current = at
        setCursor(at)
        setAfterStep(null)
        setFeedback(null)
        const now = performance.now()
        if (partStartRef.current === null) partStartRef.current = now
        fixationAtRef.current = now - partStartRef.current
        if (at.stage === "main" && at.index === 0 && mainStartRef.current !== null) {
            blockStartsRef.current = blockStartsRef.current.map((value, index) => (index === at.block - 1 ? (now - (mainStartRef.current as number)) / 1000 : value))
        }
        go("TRIAL")
        armGuard()
        startSteps()
        if (document.hidden) interruptRef.current("hidden")
    }, [armGuard, go, setAfterStep, startSteps])

    // where the next trial or question would start: the skip question first,
    // if it was asked during the one before (the HOLD stage waits for it)
    const startNext = useCallback((start: () => void) => {
        if (endTask.trialEnded()) {
            resumeRef.current = start
            setAfterStep(null)
            go("HOLD")
            return
        }
        start()
    }, [endTask, go, setAfterStep])

    // a screen follows: a skip question asked during the last trial opens on it
    const showScreen = useCallback((next: Phase) => {
        go(next)
        endTask.trialEnded()
    }, [endTask, go])

    const startQuestion = useCallback((index: number) => {
        const next = { index, presentation: questionRef.current.presentation + 1 }
        questionRef.current = next
        questionOnsetRef.current = null
        setQuestion(next)
        go("QUESTION")
        // a hidden page pauses at once (the question is shown again after "Resume")
        if (document.hidden) interruptRef.current("hidden")
    }, [go])

    // after a trial: the next one, the practice screen, a pause or the questions
    const advance = useCallback(() => {
        const at = cursorRef.current
        if (at.index + 1 < lengthOf(at.stage)) {
            startNext(() => startTrial({ ...at, index: at.index + 1 }))
            return
        }
        if (at.stage === "practice") {
            setPracticeResult(vclPracticeFeedback(recordsRef.current.filter(isVclTrial)))
            // the frame's practice label goes off now
            reportPracticeEnded()
            showScreen("PRACTICE_END")
            return
        }
        wakeLock.release()
        if (at.block < VCL_STRUCTURE.BLOCKS) {
            setNextBlock(at.block + 1)
            showScreen("BLOCK_PAUSE")
            return
        }
        showScreen("QUESTION_INTRO")
    }, [showScreen, startNext, startTrial, wakeLock])
    const advanceRef = useRef(advance)
    useEffect(() => {
        advanceRef.current = advance
    }, [advance])

    // the run pauses on the page with "Resume"
    const pause = useCallback((kind: PauseKind, resume: () => void) => {
        window.clearTimeout(limitTimerRef.current)
        disarmGuard()
        setAfterStep(null)
        resumeRef.current = resume
        setPauseKind(kind)
        go("PAUSED")
    }, [disarmGuard, go, setAfterStep])

    // one trial ends: by an answer, the 1,800 ms limit or a disturbance before the answer
    const finishTrial = useCallback((end: TrialEnd) => {
        if (phaseRef.current !== "TRIAL") return
        const presentation = presentationRef.current
        if (finishedRef.current === presentation) return
        finishedRef.current = presentation
        window.clearTimeout(limitTimerRef.current)
        fields.close()
        disarmGuard()
        const onsets = stepOnsets()
        stopSteps()
        const at = cursorRef.current
        const item = itemAt(at)
        if (!item) return
        const timing = checkPhaseTiming(TRIAL_PHASES, onsets, ["nonword"], VCL_TIMING.TIMING_TOLERANCE_MS)
        const onset = onsetRef.current
        let response: VclValence | null = null
        let rtMs: number | null = null
        let method: VclInputMethod | null = null
        if (end.kind === "answer") {
            const rounded = Math.round(end.rtMs)
            // an answer after the limit (a late event) is no answer
            if (rounded <= VCL_TIMING.TARGET_LIMIT_MS) {
                response = vclValenceOfSide(end.side, design.keyMapping)
                rtMs = rounded
                method = methodOf(end.method)
            }
        }
        const technical: VclTechnical | null = end.kind === "technical" ? end.cause : (onset !== null && !timing.withinTolerance ? "timing" : null)
        const partStart = partStartRef.current ?? 0
        const record: VclTrialRecord = {
            kind: "trial",
            stage: at.stage,
            isPractice: at.stage === "practice",
            block: at.block,
            position: at.index + 1,
            nonword: item.nonword,
            target: item.target,
            frequent: item.frequent,
            // a disturbance before the answer leaves no answer
            response: end.kind === "technical" ? null : response,
            rtMs: end.kind === "technical" ? null : rtMs,
            method: end.kind === "technical" ? null : method,
            technical,
            earlyPresses: earlyRef.current,
            nonwordMs: timing.measured.nonword ?? null,
            fixationAt: fixationAtRef.current,
            targetAt: onset !== null ? onset - partStart : null,
            answerAt: onset !== null && rtMs !== null ? onset - partStart + rtMs : null
        }
        recordsRef.current = [...recordsRef.current, record]
        if (at.stage === "main") {
            const done = recordsRef.current.filter((entry) => isVclTrial(entry) && entry.stage === "main").length
            reportTaskProgress(done, VCL_STRUCTURE.MAIN_TRIALS)
        }
        if (end.kind === "technical") {
            blurRef.current = end.cause === "blur" ? { record, at: performance.now() } : null
            pause("trial", () => advanceRef.current())
            return
        }
        setFeedback(record.response === null ? "timeout" : vclIsCorrect(record) ? null : "wrong")
        setAfterStep("feedback")
    }, [design, disarmGuard, fields, itemAt, pause, setAfterStep, stepOnsets, stopSteps])
    useEffect(() => {
        finishTrialRef.current = finishTrial
    }, [finishTrial])

    // the word's onset: the frame that paints it opens the answer areas and
    // starts the 1,800 ms limit
    useLayoutEffect(() => {
        if (phase !== "TRIAL" || step !== "target") return
        const presentation = presentationRef.current
        const frame = requestAnimationFrame((timestamp) => {
            if (presentationRef.current !== presentation || finishedRef.current === presentation) return
            onsetRef.current = timestamp
            fields.open(timestamp, { closesAt: timestamp + VCL_TIMING.TARGET_LIMIT_MS + 0.5 })
            const arm = () => {
                if (presentationRef.current !== presentation || finishedRef.current === presentation) return
                const elapsed = performance.now() - timestamp
                if (elapsed >= VCL_TIMING.TARGET_LIMIT_MS) {
                    finishTrialRef.current(document.hidden ? { kind: "technical", cause: "hidden" } : { kind: "timeout" })
                    return
                }
                limitTimerRef.current = window.setTimeout(arm, VCL_TIMING.TARGET_LIMIT_MS - elapsed)
            }
            arm()
        })
        return () => cancelAnimationFrame(frame)
    }, [fields, phase, step])

    // the feedback and the blank; armed once per step (a re-render of the
    // page never restarts them)
    useEffect(() => {
        if (phase !== "TRIAL" || after === null) return
        const presentation = presentationRef.current
        if (after === "feedback") {
            const timer = window.setTimeout(() => {
                if (phaseRef.current === "TRIAL" && presentationRef.current === presentation && afterRef.current === "feedback") setAfterStep("blank")
            }, VCL_TIMING.FEEDBACK_MS)
            return () => window.clearTimeout(timer)
        }
        const timer = window.setTimeout(() => {
            if (phaseRef.current === "TRIAL" && presentationRef.current === presentation && afterRef.current === "blank") advanceRef.current()
        }, VCL_TIMING.BLANK_MS)
        return () => window.clearTimeout(timer)
    }, [after, phase, setAfterStep])

    // --- the questions --------------------------------------------------------------------------

    const recordQuestion = useCallback((answer: VclAnswer | null, rtMs: number | null) => {
        const current = questionRef.current
        if (phaseRef.current !== "QUESTION" || questionDoneRef.current === current.presentation) return
        questionDoneRef.current = current.presentation
        const nonword = plan.questionOrder[current.index]
        const record: VclQuestionRecord = { kind: "question", nonword, position: current.index + 1, answer, rtMs, resets: questionResetsRef.current[current.index] ?? 0 }
        recordsRef.current = [...recordsRef.current, record]
        go("QUESTION_BLANK")
    }, [go, plan])

    const onQuestionAnswer = (value: number) => {
        if (phaseRef.current !== "QUESTION") return
        const onset = questionOnsetRef.current
        const rtMs = onset !== null ? Math.round(performance.now() - onset) : null
        // a choice after the limit (a late timer) is no answer
        if (rtMs !== null && rtMs > VCL_TIMING.QUESTION_LIMIT_MS) {
            recordQuestion(null, null)
            return
        }
        recordQuestion(QUESTION_ANSWERS[value] ?? null, rtMs)
    }

    // the question's onset, then its 6 s
    useLayoutEffect(() => {
        if (phase !== "QUESTION") return
        const shown = question.presentation
        questionOnsetRef.current = performance.now()
        const frame = requestAnimationFrame((timestamp) => {
            if (questionRef.current.presentation === shown && questionDoneRef.current !== shown) questionOnsetRef.current = timestamp
        })
        return () => cancelAnimationFrame(frame)
    }, [phase, question])
    useEffect(() => {
        if (phase !== "QUESTION") return
        const shown = question.presentation
        let timer = 0
        const arm = () => {
            if (questionRef.current.presentation !== shown || phaseRef.current !== "QUESTION") return
            const onset = questionOnsetRef.current
            const elapsed = onset !== null ? performance.now() - onset : 0
            if (elapsed >= VCL_TIMING.QUESTION_LIMIT_MS) {
                recordQuestion(null, null)
                return
            }
            timer = window.setTimeout(arm, VCL_TIMING.QUESTION_LIMIT_MS - elapsed)
        }
        timer = window.setTimeout(arm, VCL_TIMING.QUESTION_LIMIT_MS)
        return () => window.clearTimeout(timer)
    }, [phase, question, recordQuestion])
    // the 200 ms blank after a question, then the next one or the end
    useEffect(() => {
        if (phase !== "QUESTION_BLANK") return
        const timer = window.setTimeout(() => {
            if (phaseRef.current !== "QUESTION_BLANK") return
            const index = questionRef.current.index
            if (index + 1 < VCL_STRUCTURE.QUESTIONS) startNext(() => startQuestion(index + 1))
            else startNext(() => finish({ skipped: false }))
        }, VCL_TIMING.QUESTION_BLANK_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase, startNext, startQuestion])

    // --- interruptions --------------------------------------------------------------------------

    const onInterruption = useCallback((cause: VclTechnical) => {
        const now = phaseRef.current
        if (now === "TRIAL") {
            // before the answer: the trial is technically invalid
            if (finishedRef.current !== presentationRef.current) {
                finishTrial({ kind: "technical", cause })
                return
            }
            // after the answer (or the 1,800 ms limit): the trial stays as it ended, the run pauses
            if (cause === "hidden" || cause === "blur") {
                const last = recordsRef.current[recordsRef.current.length - 1]
                pause(last !== undefined && isVclTrial(last) && last.response === null ? "timedOut" : "answered", () => advanceRef.current())
            }
            return
        }
        if (cause !== "hidden" && cause !== "blur") return
        if (now === "QUESTION") {
            const index = questionRef.current.index
            questionResetsRef.current = questionResetsRef.current.map((value, at) => (at === index ? value + 1 : value))
            // the question on screen ends without an answer and is shown again
            // (a skip asked during it opens first)
            questionDoneRef.current = questionRef.current.presentation
            pause("question", () => startNext(() => startQuestion(index)))
            return
        }
        // in the blank after a question: the next one waits for "Resume"
        if (now === "QUESTION_BLANK") {
            const next = questionRef.current.index + 1
            if (next < VCL_STRUCTURE.QUESTIONS) pause("nextQuestion", () => startNext(() => startQuestion(next)))
        }
    }, [finishTrial, pause, startNext, startQuestion])
    useEffect(() => {
        interruptRef.current = onInterruption
    }, [onInterruption])

    // a tab or app switch blurs the window just before the page is hidden: a
    // hidden page right after a trial ended by "blur" makes its cause "hidden"
    const hiddenAfterBlur = useCallback(() => {
        const blurred = blurRef.current
        blurRef.current = null
        if (!blurred || phaseRef.current !== "PAUSED" || performance.now() - blurred.at > BLUR_TO_HIDDEN_MS) return
        recordsRef.current = recordsRef.current.map((record) => (record === blurred.record ? { ...blurred.record, technical: "hidden" } : record))
    }, [])

    useEffect(() => {
        const onVisibility = () => {
            if (document.hidden) {
                interruptRef.current("hidden")
                hiddenAfterBlur()
            } else {
                // back in front: the browser dropped the lock of the hidden page
                wakeLock.renew()
            }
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
    }, [hiddenAfterBlur, wakeLock])
    useEffect(() => () => wakeLock.release(), [wakeLock])

    // F and J through the answer areas' hook (the runner's one key listener);
    // the question's scale records its own keys (digits 1-3, arrows, Enter)
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            const now = phaseRef.current
            if (now === "QUESTION") return
            if (now === "TRIAL" || now === "HOLD") {
                // Space keeps its press on a focused button ("Skip task"); the answer areas never take a key
                const spaceOnButton = (event.key === " " || event.key === "Spacebar") && event.target instanceof Element && event.target.closest("button") !== null && event.target.closest("[data-response-field]") === null
                if (SCROLL_KEYS.has(event.key) && !spaceOnButton) event.preventDefault()
            }
            fields.onKeyDown(event)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [fields])

    // --- the buttons of the screens ---------------------------------------------------------------

    const onStartPractice = () => {
        if (!isArmed() || document.hidden) return
        partStartRef.current = performance.now()
        startTrial({ stage: "practice", block: 0, index: 0 })
    }
    const onStartMain = () => {
        if (!isArmed() || document.hidden) return
        // from here on the run counts as started on this device
        setRepeatMarker(markerKey)
        const now = performance.now()
        mainStartRef.current = now
        partStartRef.current = now
        wakeLock.request()
        reportTaskProgress(0, VCL_STRUCTURE.MAIN_TRIALS)
        startTrial({ stage: "main", block: 1, index: 0 })
    }
    const onContinueBlock = () => {
        if (!isArmed() || document.hidden) return
        wakeLock.request()
        startTrial({ stage: "main", block: nextBlock, index: 0 })
    }
    const onStartQuestions = () => {
        if (!isArmed() || document.hidden) return
        startQuestion(0)
    }
    const onResume = () => {
        if (!isArmed() || document.hidden) return
        resumeRef.current()
    }
    // a key held from the screen before never presses a button
    const ignoreRepeat = (event: React.KeyboardEvent) => {
        if (event.repeat) event.preventDefault()
    }

    // "Skip task": the part of the run it belongs to
    const skipPhaseNow = (): VclSkipPhase => {
        const now = phaseRef.current
        if (now === "START") return "start"
        if (now === "PRACTICE_END") return "practiceEnd"
        if (now === "BLOCK_PAUSE") return "pause"
        if (now === "QUESTION_INTRO" || now === "QUESTION" || now === "QUESTION_BLANK") return "questions"
        if (now === "PAUSED" && (pauseKind === "question" || pauseKind === "nextQuestion")) return "questions"
        const at = cursorRef.current
        return at.stage === "practice" ? "practice" : (`block${Math.min(3, Math.max(1, at.block))}` as VclSkipPhase)
    }
    const onSkipRequest = () => {
        const now = phaseRef.current
        if (now === "DONE" || now === "COMPLETE") return
        endTask.request(now === "TRIAL" || now === "QUESTION" || now === "QUESTION_BLANK", skipPhaseNow())
    }
    const onSkipCancel = () => {
        endTask.cancel()
        // the next trial or question waited for the answer
        if (phaseRef.current === "HOLD") resumeRef.current()
    }
    const onSkipConfirm = () => {
        endTask.confirm()
        finish({ skipped: true, skipPhase: (endTask.stateRef.current.phase as VclSkipPhase | null) ?? skipPhaseNow() })
    }

    if (phase === "COMPLETE") return null

    // the stage of the trials, or the place of the questions (a HOLD between two questions)
    const inQuestions = question.presentation > 0
    const onStage = phase === "TRIAL" || (phase === "HOLD" && !inQuestions)
    const onQuestions = phase === "QUESTION" || phase === "QUESTION_BLANK" || (phase === "HOLD" && inQuestions)
    const item = onStage ? itemAt(cursor) : null
    const shownStep = phase === "TRIAL" ? (after ?? step) : null
    const nonwordText = item ? (item.nonword === null ? material.practiceSign : material.nonwords[item.nonword]) : null
    const showNonword = shownStep === "nonword" || shownStep === "target"
    const showTarget = shownStep === "target"
    const practice = cursor.stage === "practice"
    const dialogOpen = endTask.state.open || endTask.state.confirmed
    const leftValence = vclValenceOfSide("left", design.keyMapping)
    const rightValence = vclValenceOfSide("right", design.keyMapping)
    const mainPosition = cursor.stage === "main" ? (cursor.block - 1) * VCL_STRUCTURE.TRIALS_PER_BLOCK + cursor.index + 1 : undefined

    const practiceCorrect = practiceResult.correct
    const missedTargets = practiceResult.missed

    return (
        <div
            className="flex w-full max-w-2xl flex-col items-center gap-4 [@media(max-height:480px)]:gap-2"
            data-vcl-phase={phase}
            data-vcl-stage={onStage || phase === "PAUSED" ? cursor.stage : undefined}
            data-vcl-step={phase === "HOLD" ? "hold" : shownStep ?? undefined}
            data-vcl-block={onStage ? cursor.block : phase === "BLOCK_PAUSE" ? nextBlock : undefined}
            data-vcl-index={onStage ? cursor.index + 1 : undefined}
            data-vcl-main-index={onStage ? mainPosition : undefined}
            data-vcl-nonword={onStage && showNonword && item ? item.nonword ?? "x" : undefined}
            data-vcl-target={onStage && showTarget && item ? item.target : undefined}
            data-vcl-cell={onStage && showTarget && item && item.nonword !== null ? (item.frequent ? "frequent" : "rare") : undefined}
            data-vcl-mapping={design.keyMapping}
            data-vcl-split={design.predictorSplit}
            data-vcl-language={language}
            data-vcl-pause-kind={phase === "PAUSED" ? pauseKind : undefined}
            data-vcl-question={onQuestions ? question.index + 1 : undefined}
            data-vcl-repeat={repeat ? "true" : undefined}
        >
            {practice && (onStage || phase === "PAUSED") && <PracticeBadge />}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-vcl-start-screen="">
                    <p className="text-base leading-relaxed text-foreground/85">These six words appear. Sort each one into its category:</p>
                    <WordTable material={material} mapping={design.keyMapping} keyboardLikely={keyboardLikely} />
                    <MappingSentence mapping={design.keyMapping} keyboardLikely={keyboardLikely} />
                    <p className="text-sm leading-relaxed text-foreground/80">First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={dialogOpen} onKeyDown={ignoreRepeat} onClick={onStartPractice} data-vcl-start="">Start 12 practice trials</Button>
                </div>
            )}

            {onStage && (
                <div className="flex flex-col items-center gap-3" data-vcl-stage-area="">
                    <div role="status" className="flex min-h-[1.5rem] items-end justify-center text-center text-sm font-medium text-muted-foreground" data-vcl-progress="">
                        {practice
                            ? <span><span>Practice</span><span> · </span><span>Trial </span>{cursor.index + 1}<span> of 12</span></span>
                            : <span><span>Block </span>{cursor.block}<span> of 3</span><span> · </span><span>Trial </span>{cursor.index + 1}<span> of 48</span></span>}
                    </div>
                    <div className={BOX_CLASS} style={BOX_STYLE} aria-hidden="true" data-vcl-box="">
                        {shownStep === "fixation" && (
                            <div className={ROW_CLASS} style={{ top: `${VCL_STIMULUS.BOX_HEIGHT_PX / 2}px` }}>
                                <span className={STIMULUS_CLASS} style={{ ...NONWORD_STYLE, fontSize: "28px" }} data-vcl-fixation="">+</span>
                            </div>
                        )}
                        {showNonword && nonwordText !== null && (
                            <div className={ROW_CLASS} style={{ top: `${NONWORD_TOP}px` }}>
                                <span lang={item?.nonword === null ? undefined : material.language} className={STIMULUS_CLASS} style={NONWORD_STYLE} data-vcl-nonword-text="">{nonwordText}</span>
                            </div>
                        )}
                        {showTarget && item && (
                            <div className={ROW_CLASS} style={{ top: `${TARGET_TOP}px` }}>
                                <span lang={material.language} className={STIMULUS_CLASS} style={TARGET_STYLE} data-vcl-target-text="">{vclTargetWord(material, item.target)}</span>
                            </div>
                        )}
                        {shownStep === "feedback" && feedback !== null && (
                            <div className={ROW_CLASS} style={{ top: `${VCL_STIMULUS.BOX_HEIGHT_PX / 2}px` }}>
                                <span className="text-lg font-semibold text-[#4a4a4a]" style={{ fontFamily: SYSTEM_FONT }} data-vcl-feedback={feedback}>
                                    {feedback === "wrong" ? <span>Wrong category</span> : <span>No answer</span>}
                                </span>
                            </div>
                        )}
                    </div>
                    {/* the feedback for screen readers */}
                    <div role="status" aria-live="polite" className="sr-only">
                        {shownStep === "feedback" && feedback === "wrong" && <span>Wrong category</span>}
                        {shownStep === "feedback" && feedback === "timeout" && <span>No answer</span>}
                    </div>
                    <div className="grid grid-cols-2 gap-2" style={{ width: `${VCL_STIMULUS.BOX_WIDTH_PX}px` }} data-vcl-areas="">
                        <ResponseField {...fields.fieldProps(0)} label={<CategoryName valence={leftValence} />} keyHint={keyLabel(RESPONSE_KEYS[0][0])} showKeyHint={keyboardLikely} className="min-h-[60px] w-full" data-vcl-area="left" data-vcl-area-valence={leftValence} />
                        <ResponseField {...fields.fieldProps(1)} label={<CategoryName valence={rightValence} />} keyHint={keyLabel(RESPONSE_KEYS[1][0])} showKeyHint={keyboardLikely} className="min-h-[60px] w-full" data-vcl-area="right" data-vcl-area-valence={rightValence} />
                    </div>
                </div>
            )}

            {phase === "PRACTICE_END" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-vcl-practice-end={practiceCorrect}>
                    <p className="text-lg font-semibold">The practice is over.</p>
                    <p role="status" className="text-base font-semibold" data-vcl-practice-tally={practiceCorrect}>{practiceCorrect}<span> of 12 correct and in time</span></p>
                    {practiceCorrect < VCL_THRESHOLDS.PRACTICE_GOOD && (
                        <div className="flex flex-col items-center gap-2 rounded-xl border border-border/80 bg-muted/40 px-4 py-3 text-sm leading-relaxed" data-vcl-practice-help="">
                            {missedTargets.length > 0 && (
                                <>
                                    <p>For these words the answer did not fit or came too late:</p>
                                    <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1 font-semibold" data-vcl-practice-missed="">
                                        {missedTargets.map((target) => (
                                            <li key={target} data-vcl-practice-missed-word={target}>
                                                <span lang={material.language}>{vclTargetWord(material, target)}</span><span> (</span><CategoryWord valence={vclValenceOfTarget(target)} /><span>)</span>
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            )}
                            {practiceResult.early && <p data-vcl-practice-early="">{"Some answers came in under 200\u00a0ms, too fast to count. Answer once you have read the lower word."}</p>}
                            {practiceResult.disturbed && <p data-vcl-practice-disturbed="">Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.</p>}
                            {/* the hint only where wrong or late answers fell short, not for disturbed trials */}
                            {missedTargets.length > 0 && <p data-vcl-practice-skip-hint="">If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.</p>}
                        </div>
                    )}
                    <p className="text-sm font-medium text-foreground/80">The words and their categories:</p>
                    <WordTable material={material} mapping={design.keyMapping} keyboardLikely={keyboardLikely} />
                    <p className="text-sm leading-relaxed text-foreground/80">In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={dialogOpen} onKeyDown={ignoreRepeat} onClick={onStartMain} data-vcl-start-main="">Start main task</Button>
                </div>
            )}

            {phase === "BLOCK_PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-vcl-pause={nextBlock}>
                    <p role="status" className="text-lg font-semibold">Pause. When you are ready, continue with “Continue”.</p>
                    <p className="text-base text-foreground/85"><span>Next: block </span>{nextBlock}<span> of 3.</span></p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={dialogOpen} onKeyDown={ignoreRepeat} onClick={onContinueBlock} data-vcl-continue="">Continue</Button>
                </div>
            )}

            {phase === "QUESTION_INTRO" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-vcl-question-intro="">
                    <p className="text-lg font-semibold">Finally, four short questions about the letter strings follow, each for at most 6 seconds.</p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={dialogOpen} onKeyDown={ignoreRepeat} onClick={onStartQuestions} data-vcl-start-questions="">Continue</Button>
                </div>
            )}

            {onQuestions && (
                <div className="flex w-full max-w-[460px] flex-col items-center gap-3" data-vcl-question-area="">
                    <div role="status" className="text-sm font-medium text-muted-foreground" data-vcl-question-progress="">
                        <span>Question </span>{question.index + 1}<span> of 4</span>
                    </div>
                    <div className={BOX_CLASS} style={{ ...BOX_STYLE, height: "96px" }} data-vcl-question-box="">
                        {phase === "QUESTION" && (
                            <div className={ROW_CLASS} style={{ top: "48px" }}>
                                <span id={questionStimulusId} lang={material.language} className={STIMULUS_CLASS} style={NONWORD_STYLE} data-vcl-question-nonword={plan.questionOrder[question.index]}>{material.nonwords[plan.questionOrder[question.index]]}</span>
                            </div>
                        )}
                    </div>
                    <div className="flex min-h-[150px] w-full flex-col items-stretch">
                        {phase === "QUESTION" && (
                            <TimedRatingScale
                                key={question.presentation}
                                values={QUESTION_VALUES}
                                renderValue={(value) => (value === 1 ? <CategoryWord valence="P" /> : value === 2 ? <CategoryWord valence="U" /> : <span>don&apos;t know</span>)}
                                question={<span>Which kind of word followed more often?</span>}
                                describedBy={questionStimulusId}
                                armMs={VCL_TIMING.QUESTION_ARM_MS}
                                limitMs={VCL_TIMING.QUESTION_LIMIT_MS}
                                keyGuard={keyGuard}
                                digitKeys
                                gridClassName="grid grid-cols-3 gap-1.5"
                                buttonClassName="min-h-[52px] px-2 text-base"
                                hint={keyboardLikely ? <p className="text-center text-xs text-muted-foreground" data-vcl-question-hint=""><span>Keys 1 to 3, or the arrow keys and Enter.</span></p> : undefined}
                                onAnswer={onQuestionAnswer}
                            />
                        )}
                    </div>
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-vcl-paused={pauseKind}>
                    <p role="status" className="text-lg font-semibold">
                        {pauseKind === "trial"
                            ? <span>The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.</span>
                            : pauseKind === "answered"
                                ? <span>The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.</span>
                                : pauseKind === "timedOut"
                                    ? <span>The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.</span>
                                    : pauseKind === "nextQuestion"
                                        ? <span>The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.</span>
                                        : <span>The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.</span>}
                    </p>
                    <Button ref={screenButtonRef} size="lg" className="min-h-[44px]" disabled={dialogOpen} onKeyDown={ignoreRepeat} onClick={onResume} data-vcl-resume="">Resume</Button>
                </div>
            )}

            {phase === "DONE" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold" data-vcl-done="">Done. Thank you.</p>
            )}

            {/* "Skip task" on every screen up to the end, below the stage and the answer areas */}
            <EndTaskControl
                label={<span>Skip task</span>}
                question={<span>Skip the task? Your run is then not part of the class results.</span>}
                continueLabel={<span>Back to the task</span>}
                confirmLabel={<span>Skip task</span>}
                pendingNote={endTask.state.phase === "questions" ? <span>You can confirm skipping after this question.</span> : <span>The question follows after this trial.</span>}
                state={endTask.state}
                onRequest={onSkipRequest}
                onCancel={onSkipCancel}
                onConfirm={onSkipConfirm}
                keyGuard={keyGuard}
                hidden={phase === "DONE"}
                className="mt-2"
            />
        </div>
    )
}

// --- summary ---------------------------------------------------------------------------------

function formatNumber(value: number | null | undefined, locale: string, digits = 0): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return NO_VALUE
    return new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: digits }).format(value)
}

// a signed whole number with the platform's ASCII minus; no sign at 0
function formatSigned(value: number | null | undefined, locale: string, digits = 0): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return NO_VALUE
    const text = formatNumber(Math.abs(value), locale, digits)
    if (Number(Math.abs(value).toFixed(digits)) === 0) return text
    return value > 0 ? `+${text}` : `-${text}`
}

const AnswerName = ({ answer }: { answer: VclAnswer | null }) => (
    answer === "P" ? <span>pleasant</span> : answer === "U" ? <span>unpleasant</span> : answer === "D" ? <span>don&apos;t know</span> : <span>no answer</span>
)

const FitName = ({ fits, answer }: { fits: boolean | null; answer: VclAnswer | null }) => (
    answer === null ? <span>no answer</span> : answer === "D" ? <span>don&apos;t know</span> : fits ? <span>fits</span> : <span>does not fit</span>
)

const SummaryComp = ({ summary }: { summary: VclSummary; shared?: boolean }) => {
    const locale = useLocale()
    const materialLocale = useMaterialLocale("valence_contingency")
    const material = vclMaterialOf(summary.language ?? vclLanguageOf(materialLocale))
    const awareness = vclAwarenessEntries(summary.awarenessAnswers)
    const blocks = vclParseBlockRts(summary.blockRts)
    const timeouts = vclParsePair(summary.timeoutsFR)
    const early = vclParsePair(summary.earlyFR)
    const sumOf = (pair: [number | null, number | null]) => (pair[0] !== null && pair[1] !== null ? pair[0] + pair[1] : null)
    const technicalExcluded = summary.technicalCount > VCL_THRESHOLDS.MAX_TECHNICAL

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Valence contingency learning: predictable word categories</p>

            {summary.skipped && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-vcl-personal="skipped">You skipped the task. This run gives no values and is not part of the class results.</p>
            )}
            {summary.repeat && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-vcl-personal="repeat">This run follows an earlier start on this device. It is counted apart and is not part of the class results.</p>
            )}
            {!summary.skipped && technicalExcluded && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-vcl-personal="technical">More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.</p>
            )}

            {!summary.skipped && (
                summary.rtContrast !== null ? (
                    <div className="space-y-1" data-vcl-personal="value">
                        <p className="text-base font-semibold text-foreground">
                            <span>Additional time for rare combinations: </span><strong className="tabular-nums" data-vcl-own-contrast="">{formatSigned(summary.rtContrast, locale, 1)}{" "}<span>ms</span></strong>
                        </p>
                        <p className="text-sm leading-relaxed text-foreground/85">Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.</p>
                    </div>
                ) : (
                    // the specification's empty text
                    <p className="text-sm leading-relaxed text-foreground/85" data-vcl-personal="missing">For a complete RT comparison, there are not enough correct answers for all four letter strings.</p>
                )
            )}

            <SummaryGrid>
                <SummaryTile label="Frequent combination" value={formatNumber(summary.frequentRt, locale, 1)} unit="ms" sub={<span>mean of four medians</span>} />
                <SummaryTile label="Rare combination" value={formatNumber(summary.rareRt, locale, 1)} unit="ms" sub={<span>mean of four medians</span>} />
                <SummaryTile label="Errors, frequent" value={summary.errEvaluable ? formatNumber(summary.errFrequent, locale, 1) : NO_VALUE} unit="%" sub={<span>blocks 2 and 3</span>} />
                <SummaryTile label="Errors, rare" value={summary.errEvaluable ? formatNumber(summary.errRare, locale, 1) : NO_VALUE} unit="%" sub={<span>blocks 2 and 3</span>} />
                <SummaryTile label="No answer in time" value={formatNumber(sumOf(timeouts), locale)} sub={<span>blocks 2 and 3, of 96</span>} />
                <SummaryTile label={"Under 200 ms"} value={formatNumber(sumOf(early), locale)} sub={<span>logged, not scored</span>} />
                {/* the contrast split by the questions (v0.18.17) */}
                <SummaryTile label="Rare − frequent, category named" value={formatSigned(summary.rtContrastNamed, locale, 1)} unit="ms" sub={<>{formatNumber(summary.namedStrings, locale)}<span> of 4 letter strings</span></>} />
                <SummaryTile label="Rare − frequent, category not named" value={formatSigned(summary.rtContrastNotNamed, locale, 1)} unit="ms" sub={<>{formatNumber(summary.notNamedStrings, locale)}<span> of 4 letter strings</span></>} />
            </SummaryGrid>

            <ul className="space-y-0.5 text-sm text-foreground/85" data-vcl-own-blocks="">
                {[1, 2, 3].map((block) => (
                    <li key={block} className="tabular-nums" data-vcl-own-block={block}>
                        {block === 1 ? <span>Block 1 (lead-in, not in the main value): </span> : block === 2 ? <span>Block 2: </span> : <span>Block 3: </span>}
                        <span>frequent </span>{formatNumber(blocks[(block - 1) * 2], locale, 1)}
                        {blocks[(block - 1) * 2] !== null && <>{" "}<span>ms</span></>}
                        <span> · rare </span>{formatNumber(blocks[(block - 1) * 2 + 1], locale, 1)}
                        {blocks[(block - 1) * 2 + 1] !== null && <>{" "}<span>ms</span></>}
                    </li>
                ))}
            </ul>

            {awareness.length > 0 && (
                <div className="space-y-2" data-vcl-resolution="">
                    <p className="text-base font-semibold text-foreground">Your four letter strings</p>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[300px] border-collapse text-sm">
                            <thead>
                                <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                    <th scope="col" className="py-1 pr-2 font-medium">Letter string</th>
                                    <th scope="col" className="px-2 py-1 font-medium">Mostly followed by</th>
                                    <th scope="col" className="px-2 py-1 font-medium">Your answer</th>
                                    <th scope="col" className="py-1 pl-2 font-medium">Fits?</th>
                                </tr>
                            </thead>
                            <tbody>
                                {awareness.map((entry) => (
                                    <tr key={entry.nonword} className="border-b border-border/40" data-vcl-resolution-row={entry.nonword} data-vcl-resolution-fits={entry.fits === null ? "none" : String(entry.fits)}>
                                        <td className="py-1.5 pr-2 font-semibold" lang={material.language}>{material.nonwords[entry.nonword]}</td>
                                        <td className="px-2 py-1.5">{entry.trained === "P" ? <span>pleasant words</span> : entry.trained === "U" ? <span>unpleasant words</span> : NO_VALUE}</td>
                                        <td className="px-2 py-1.5"><AnswerName answer={entry.answer} /></td>
                                        <td className="py-1.5 pl-2"><FitName fits={entry.fits} answer={entry.answer} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* the specification's sentence */}
                    <p className="text-xs leading-relaxed text-muted-foreground">Missing or wrong answers do not show that you learned without awareness.</p>
                </div>
            )}

            <p className="text-sm leading-relaxed text-foreground/85">These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.</p>
        </div>
    )
}

export const valenceContingencyTask: TaskNode<ValenceContingencySettings, VclRecord, VclSummary> = {
    taskName: "valence_contingency",
    taskVersion: VALENCE_CONTINGENCY_TASK_VERSION,
    displayName: "Assigning words quickly",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Preview: PreviewComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: (records) => computeValenceContingencySummary(records),
    validateConfig: () => ({})
}
