"use client"
// Emotional Stroop task, shown to students as "Words in Colour" (v0.18.2):
// name the font colour of words with the four fields Blue, Green, Orange,
// Violet (keys F G H J, or a tap on the field). The run: a colour legend
// and check ("Yes, start practice" / "Skip today"), 12 practice trials with
// "####" (each colour three times; feedback in the 500 ms blank), one
// repeat offer below 9 correct, then four blocks of 24 words, each block one
// set of six words (every word once in each colour), in the block order the
// server assigned, with an automatic 10-s pause after blocks 1 to 3 (a
// neutral cross and the block progress; visible time only). A trial: the
// cross 400 ms at the word's centre, the word until the first answer or
// 1800 ms from its painted onset, 500 ms blank. The words follow the device
// locale at the start (German pool on German devices, the English pool on
// all others; frozen for the run). Plan, scoring and codes:
// emotionalStroopLogic.ts; words and colours: emotionalStroopMaterials.ts;
// numbers: taskMetadata.ts (ES_*).
//
// Answers: the first fresh press after the onset (useResponseFields: a key
// held from before or an auto-repeat never answers; pointerdown on a field;
// presses before the word are ignored and counted). A hidden page or another
// window in front between the fixation onset and the answer makes the trial
// technically invalid (never shown again in the main part; a practice trial
// is shown again); the run pauses with "Continue" and goes on with the next
// planned trial. During the blank or the block pause an interruption only
// pauses. "End task" (EndTaskControl) stands on every screen after the
// colour check; pressed during a trial its question follows after that
// trial. Confirming sends an aborted run with its phase. The first main
// word sets the session run's repeat marker on the device: a later start
// in the same session run is a repeat, kept apart.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useKeyboardLikely } from "@/lib/useKeyboardLikely"
import { cn } from "@/lib/utils"
import { EndTaskControl, useEndTask } from "./EndTaskControl"
import {
    buildEsRunPlan,
    classifyEsTrial,
    computeEmotionalStroopSummary,
    drawEsBlockOrder,
    esPipeNumbers,
    isEsBlockOrder,
    parseEsBlockOrder,
    type EsAbortPhase,
    type EsEndRecord,
    type EsItem,
    type EsMethod,
    type EsRecord,
    type EsSummary,
    type EsTechnicalReason,
    type EsTrialRecord
} from "./emotionalStroopLogic"
import { ES_COLOURS, ES_FIELD_KEYS, ES_PRACTICE_STRING, esCategoryOf, esLanguageOf, getEsColour, getEsMaterial } from "./emotionalStroopMaterials"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "./repeatMarker"
import { ResponseField } from "./ResponseField"
import { revealArea } from "./stageReveal"
import type { TaskRunContext } from "./runContext"
import { NO_VALUE } from "./summaryFormat"
import { EMOTIONAL_STROOP_TASK_VERSION, ES_COLOUR_IDS, ES_STRUCTURE, ES_TIMING, ES_WORD_PX, type EmotionalStroopSettings, type EsColourId } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed } from "./taskSequence"
import type { PhaseSpec } from "./trialPhases"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useResponseFields } from "./useResponseFields"
import { useTrialPhases } from "./useTrialPhases"
import { numberTag } from "../locale"
import { keyLabel } from "@/lib/keys"

const NB = " "
// the answer window and the time limit end half a millisecond after
// 1800 ms: every press whose time rounds to 1800 ms or less counts, as the
// scoring decides every boundary on the whole-ms value (a later press is a
// timeout); the word's display still ends at the first frame after it
const ANSWER_CLOSES_MS = ES_TIMING.WORD_LIMIT_MS + 0.5
// a tab or app switch blurs the window just before the page is hidden
// (Chromium: blur, then visibilitychange): a trial made technical by that
// blur takes the cause "page hidden" when the page hides within this time
const BLUR_THEN_HIDDEN_MS = 1000

// --- shared pieces ------------------------------------------------------------------------------

// the light, neutral stimulus panel: the same in both themes and under forced colours
const PANEL_CLASS = "relative flex w-full max-w-[420px] items-center justify-center overflow-hidden rounded-2xl border border-[#d4d4d4] bg-white text-[#1a1a1a] [forced-color-adjust:none]"
const PANEL_HEIGHT_CLASS = "h-[160px]"
// every word, the cross and "####" in the same font, weight and size (CSS px, never scaled)
const STIMULUS_CLASS = "whitespace-nowrap font-semibold leading-none"
const STIMULUS_STYLE: React.CSSProperties = { fontSize: `${ES_WORD_PX}px`, textTransform: "none", letterSpacing: "normal" }

const ColourSwatch = ({ colour, className }: { colour: EsColourId; className?: string }) => (
    <span aria-hidden="true" className={cn("inline-block h-5 w-5 shrink-0 rounded-full border border-black/20 [forced-color-adjust:none]", className)} style={{ backgroundColor: getEsColour(colour).hex }} />
)

// the colour legend: key (where a keyboard is likely), swatch and name, in field order
const KeyLegend = ({ showKeys }: { showKeys: boolean }) => (
    <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-medium" data-es-legend="">
        {ES_COLOURS.map((colour) => (
            <li key={colour.id} className="flex items-center gap-2">
                {showKeys && <kbd className="rounded border border-border bg-muted px-1.5 font-mono text-xs">{colour.key}</kbd>}
                <ColourSwatch colour={colour.id} className="h-4 w-4" />
                <span>{colour.name}</span>
            </li>
        ))}
    </ul>
)

// --- instructions and preview -------------------------------------------------------------------

const InstructionsComp = () => {
    const keyboardLikely = useKeyboardLikely()

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Words in Colour</h3>
            {/* the specification's instruction */}
            <p>Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.</p>
            <p>Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.</p>
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
                <KeyLegend showKeys={keyboardLikely} />
            </div>
            <p>First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.</p>
            <p>In a classroom session, the explanation and results appear after the instructor releases them.</p>
            <p className="mt-4 text-sm italic text-muted-foreground">Total trials: 12 practice trials, then 96 in 4 blocks</p>
        </div>
    )
}

// "####" in one colour and the four fields; never a pool word
const PreviewComp = () => {
    const keyboardLikely = useKeyboardLikely()

    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <div className={cn(PANEL_CLASS, "h-[96px]")}>
                <span aria-hidden="true" className={STIMULUS_CLASS} style={{ ...STIMULUS_STYLE, color: getEsColour("orange").hex }}>{ES_PRACTICE_STRING}</span>
            </div>
            <div className="grid w-full grid-cols-4 gap-2" aria-hidden="true">
                {ES_COLOURS.map((colour) => (
                    <div key={colour.id} className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-[#404040] bg-white px-1 py-1.5 text-sm font-semibold text-[#1a1a1a] [forced-color-adjust:none]">
                        <ColourSwatch colour={colour.id} className="h-4 w-4" />
                        <span>{colour.name}</span>
                        {keyboardLikely && <span className="font-mono text-xs font-bold text-[#404040]">{colour.key}</span>}
                    </div>
                ))}
            </div>
        </div>
    )
}

// --- runner -------------------------------------------------------------------------------------

type Phase =
    | "COLOUR_CHECK"
    | "TRIAL"
    // a trial ended while "End task" waited: its question is open, nothing runs
    | "HOLD"
    | "PAUSED"
    | "PRACTICE_PASSED"
    | "PRACTICE_FAILED"
    // the second practice round ended below 9: start or end
    | "PRACTICE_SECOND"
    | "BLOCK_PAUSE"
    | "THANKS"
    | "COMPLETE"

type Stage = "practice" | "main"
type TrialStep = "fixation" | "word"
type Feedback = "correct" | "other" | "slow"
type TrialEnd = { response: EsColourId; method: EsMethod; rtMs: number } | { timeout: true } | { technical: EsTechnicalReason }

const TRIAL_PHASES: readonly PhaseSpec<TrialStep>[] = [
    { id: "fixation", durationMs: ES_TIMING.FIXATION_MS },
    { id: "word", durationMs: null }
]

// screens with buttons: a click within ES_TIMING.ARM_MS of their appearance
// is the second click of a double click on the screen before and does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["COLOUR_CHECK", "PAUSED", "PRACTICE_PASSED", "PRACTICE_FAILED", "PRACTICE_SECOND"])

interface Presented {
    item: EsItem
    at: number
    stage: Stage
    round: number
}

const RunnerComp = ({ assignment, runContext, onComplete }: {
    config: EmotionalStroopSettings
    assignment?: Record<string, string>
    runContext?: TaskRunContext
    onComplete: (records: EsRecord[]) => void
}) => {
    const locale = useMaterialLocale("emotional_stroop")
    const keyboardLikely = useKeyboardLikely()
    const keyGuard = useKeyPressGuard()
    // the material language: the session's, else the device locale, at the
    // start, frozen for the run (v0.25)
    const [language] = useState(() => esLanguageOf(locale))
    // the server's block order (balanced in hidden blocks of four), else drawn here
    const [blockOrder] = useState(() => (isEsBlockOrder(assignment?.blockOrder) ? assignment.blockOrder : drawEsBlockOrder()))
    // every order of the run from one seed
    const [seed] = useState(() => drawSeed())
    const plan = useMemo(() => buildEsRunPlan(seed, blockOrder, language), [blockOrder, language, seed])
    const mainItems = useMemo(() => plan.blocks.flat(), [plan])
    const markerKey = repeatMarkerKey("emotional_stroop", runContext)
    // a later start on this device in the same session run (/try: never)
    const [repeat] = useState(() => hasRepeatMarker(markerKey))
    const { phase: step, run: stepRun, start: startSteps, stop: stopSteps, onsets: stepOnsets } = useTrialPhases(TRIAL_PHASES)
    const { request: requestEnd, trialEnded, cancel: cancelEnd, confirm: confirmEnd, stateRef: endStateRef, state: endState } = useEndTask()

    const [phase, setPhase] = useState<Phase>("COLOUR_CHECK")
    const [stage, setStage] = useState<Stage>("practice")
    const [round, setRound] = useState(0)
    const [index, setIndex] = useState(0)
    const [blank, setBlank] = useState(false)
    const [feedback, setFeedback] = useState<Feedback | null>(null)
    const [pauseSeconds, setPauseSeconds] = useState(Math.ceil(ES_TIMING.PAUSE_MS / 1000))

    const recordsRef = useRef<EsRecord[]>([])
    const phaseRef = useRef<Phase>("COLOUR_CHECK")
    const stageRef = useRef<Stage>("practice")
    const roundRef = useRef(0)
    const indexRef = useRef(0)
    const stepRef = useRef<TrialStep | null>(null)
    const blankRef = useRef(false)
    const blankTimerRef = useRef(0)
    // one record per presentation
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    const presentedRef = useRef<Presented | null>(null)
    // the trial a window blur just made technical (its cause may still turn into "hidden")
    const blurTechnicalRef = useRef<{ record: EsTrialRecord; at: number } | null>(null)
    const earlyRef = useRef(0)
    const practiceCorrectRef = useRef<number[]>([])
    const practiceRoundsRef = useRef(0)
    const armedAtRef = useRef(0)
    const mainStartRef = useRef<number | null>(null)
    const markerSetRef = useRef(false)
    const finishedRef = useRef(false)
    // what "Continue" on the interruption screen does
    const pausedActionRef = useRef<() => void>(() => undefined)
    // what follows when the end question is answered with "Continue"
    const holdActionRef = useRef<() => void>(() => undefined)
    // the block pause's visible time still to run
    const pauseRemainingRef = useRef(ES_TIMING.PAUSE_MS)
    const startButtonRef = useRef<HTMLButtonElement>(null)
    // the panel and the four fields, kept in view below the sticky header
    const stageAreaRef = useRef<HTMLDivElement>(null)
    const previousPhaseRef = useRef<Phase>("COLOUR_CHECK")
    // the latest finishTrial for the answer fields and the timers
    const finishTrialRef = useRef<(end: TrialEnd) => void>(() => undefined)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    useLayoutEffect(() => {
        stepRef.current = step
    }, [step])
    // the first screen arms like the later ones; its button takes the focus
    useEffect(() => {
        armedAtRef.current = performance.now() + ES_TIMING.ARM_MS
        startButtonRef.current?.focus({ preventScroll: true })
    }, [])
    useEffect(() => () => window.clearTimeout(blankTimerRef.current), [])

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + ES_TIMING.ARM_MS
        setPhase(next)
    }, [])
    const isArmed = () => performance.now() >= armedAtRef.current

    const setBlankState = useCallback((value: boolean, nextFeedback: Feedback | null) => {
        blankRef.current = value
        setBlank(value)
        setFeedback(nextFeedback)
    }, [])

    // the answer fields F G H J (the hook is the key guard's only caller)
    const fields = useResponseFields({
        keys: ES_FIELD_KEYS,
        keyGuard,
        onAnswer: (fieldIndex, method, _stamp, rtMs) => {
            if (phaseRef.current !== "TRIAL" || stepRef.current !== "word" || blankRef.current) return
            const response = ES_COLOUR_IDS[fieldIndex]
            if (response) finishTrialRef.current({ response, method, rtMs: Math.round(rtMs) })
        },
        // a press before the word (or before its first painted frame): ignored, counted
        onEarly: () => {
            if (phaseRef.current === "TRIAL" && !blankRef.current) earlyRef.current += 1
        }
    })

    // --- the end of the run ----------------------------------------------------------------------

    const finish = useCallback((outcome: { skipped?: boolean; aborted?: boolean; abortPhase?: EsAbortPhase | null }) => {
        if (finishedRef.current) return
        finishedRef.current = true
        window.clearTimeout(blankTimerRef.current)
        fields.close()
        stopSteps()
        const mainStarted = mainStartRef.current !== null
        const end: EsEndRecord = {
            kind: "end",
            language,
            materialVersion: getEsMaterial(language).version,
            blockOrder,
            orderSeed: seed,
            skipped: outcome.skipped === true,
            aborted: outcome.aborted === true,
            abortPhase: outcome.aborted === true ? outcome.abortPhase ?? null : null,
            repeat,
            practiceRounds: practiceRoundsRef.current,
            practiceCorrect: [...practiceCorrectRef.current],
            durationSec: mainStarted ? Math.round((performance.now() - (mainStartRef.current as number)) / 1000) : null,
            ...(mainStarted ? { plannedBlocks: plan.blocks.map((block) => block.map((item) => ({ colour: item.colour, wordIndex: item.wordIndex }))) } : {})
        }
        recordsRef.current = [...recordsRef.current, end]
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [blockOrder, fields, go, language, plan, repeat, seed, stopSteps])

    // --- the trials ------------------------------------------------------------------------------

    const startTrial = useCallback((at: number) => {
        const trialStage = stageRef.current
        const list = trialStage === "practice" ? plan.practice[Math.max(0, roundRef.current - 1)] ?? [] : mainItems
        const item = list[at]
        if (!item) return
        presentationRef.current += 1
        presentedRef.current = { item, at, stage: trialStage, round: roundRef.current }
        blurTechnicalRef.current = null
        earlyRef.current = 0
        indexRef.current = at
        setIndex(at)
        setBlankState(false, null)
        fields.close()
        go("TRIAL")
        startSteps()
    }, [fields, go, mainItems, plan, setBlankState, startSteps])

    const startBlockPause = useCallback((next: number) => {
        indexRef.current = next
        setIndex(next)
        pauseRemainingRef.current = ES_TIMING.PAUSE_MS
        setPauseSeconds(Math.ceil(ES_TIMING.PAUSE_MS / 1000))
        go("BLOCK_PAUSE")
    }, [go])

    // where the next step would begin: never on a hidden page (the
    // interruption screen first), and not while "End task" waits (its
    // question opens now; "Continue" there takes this step)
    const proceed = useCallback((action: () => void) => {
        if (document.hidden) {
            pausedActionRef.current = action
            go("PAUSED")
            return
        }
        if (trialEnded()) {
            holdActionRef.current = action
            go("HOLD")
            return
        }
        action()
    }, [go, trialEnded])

    // after a trial: the next trial, the practice verdict, a block pause or the end
    const advance = useCallback((at: number) => {
        const next = at + 1
        if (stageRef.current === "practice") {
            if (next < ES_STRUCTURE.PRACTICE_TRIALS) {
                proceed(() => startTrial(next))
                return
            }
            const own = recordsRef.current.filter((record): record is EsTrialRecord => record.kind === "trial" && record.isPractice && record.practiceRound === roundRef.current)
            const correct = own.filter((trial) => classifyEsTrial(trial).correctColour).length
            practiceCorrectRef.current = [...practiceCorrectRef.current, correct]
            // the frame's practice label goes off now
            reportPracticeEnded()
            const verdict: Phase = correct >= ES_STRUCTURE.PRACTICE_PASS
                ? "PRACTICE_PASSED"
                : practiceRoundsRef.current < ES_STRUCTURE.PRACTICE_ATTEMPTS ? "PRACTICE_FAILED" : "PRACTICE_SECOND"
            proceed(() => go(verdict))
            return
        }
        if (next >= ES_STRUCTURE.MAIN_TRIALS) {
            // the run ends here anyway: a waiting end request is moot
            cancelEnd()
            go("THANKS")
            return
        }
        if (next % ES_STRUCTURE.TRIALS_PER_BLOCK === 0) {
            proceed(() => startBlockPause(next))
            return
        }
        proceed(() => startTrial(next))
    }, [cancelEnd, go, proceed, startBlockPause, startTrial])

    // one presentation ends: an answer, the time limit or an interruption
    const finishTrial = useCallback((end: TrialEnd) => {
        const presented = presentedRef.current
        if (!presented) return
        if (answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current
        fields.close()
        stopSteps()
        const technical = "technical" in end ? end.technical : null
        let response: EsColourId | null = "response" in end ? end.response : null
        let rtMs: number | null = "response" in end ? end.rtMs : null
        // an answer after the limit (the timer fired late) is a timeout
        if (rtMs !== null && rtMs > ES_TIMING.WORD_LIMIT_MS) {
            response = null
            rtMs = null
        }
        const { item, at, stage: trialStage, round: trialRound } = presented
        const isPractice = trialStage === "practice"
        const trial: EsTrialRecord = {
            kind: "trial",
            isPractice,
            practiceRound: isPractice ? trialRound : null,
            block: isPractice ? 0 : Math.floor(at / ES_STRUCTURE.TRIALS_PER_BLOCK) + 1,
            position: isPractice ? at + 1 : (at % ES_STRUCTURE.TRIALS_PER_BLOCK) + 1,
            set: item.set,
            wordIndex: item.wordIndex,
            word: item.word,
            colour: item.colour,
            response: technical === null ? response : null,
            rtMs: technical === null && response !== null ? rtMs : null,
            technical,
            method: technical === null && response !== null && "method" in end ? end.method : null,
            earlyPresses: earlyRef.current
        }
        // a practice trial shown again replaces its interrupted attempt
        recordsRef.current = [
            ...recordsRef.current.filter((record) => !(isPractice && record.kind === "trial" && record.isPractice && record.practiceRound === trial.practiceRound && record.position === trial.position)),
            trial
        ]
        if (!isPractice) {
            const done = recordsRef.current.filter((record) => record.kind === "trial" && !record.isPractice).length
            reportTaskProgress(done, ES_STRUCTURE.MAIN_TRIALS)
        }
        if (technical !== null) {
            blurTechnicalRef.current = technical === "blur" ? { record: trial, at: performance.now() } : null
            // the practice trial comes again; in the main part the next planned trial follows
            pausedActionRef.current = isPractice ? () => startTrial(at) : () => advance(at)
            setBlankState(false, null)
            go("PAUSED")
            return
        }
        const classified = classifyEsTrial(trial)
        setBlankState(true, isPractice ? (classified.outcome === "timeout" ? "slow" : classified.correctColour ? "correct" : "other") : null)
        const presentation = presentationRef.current
        window.clearTimeout(blankTimerRef.current)
        blankTimerRef.current = window.setTimeout(() => {
            // paused or ended meanwhile
            if (phaseRef.current !== "TRIAL" || !blankRef.current || presentationRef.current !== presentation) return
            setBlankState(false, null)
            advance(at)
        }, ES_TIMING.BLANK_MS)
    }, [advance, fields, go, setBlankState, startTrial, stopSteps])
    useLayoutEffect(() => {
        finishTrialRef.current = finishTrial
    }, [finishTrial])

    // the stage comes back after a screen (the start of the practice or the
    // main part, an interruption, the end question) and at the start of a
    // block after its pause (the end question or a scroll during the pause
    // may have moved the panel away): on a short phone the page may still be
    // scrolled elsewhere, so the panel and the fields are scrolled below the
    // sticky header before the cross is painted (an instant scroll, only
    // when they are not in view; never between two trials or during a word)
    useLayoutEffect(() => {
        const previous = previousPhaseRef.current
        previousPhaseRef.current = phase
        const returns = phase === "TRIAL" ? previous !== "TRIAL" : phase === "BLOCK_PAUSE" && previous !== "TRIAL" && previous !== "BLOCK_PAUSE"
        if (returns && stageAreaRef.current) revealArea(stageAreaRef.current)
    }, [phase])

    // the word's onset: the answer window opens at the frame that paints
    // it (the same frame stamp as the phase onset) and closes 1800.5 ms later
    useLayoutEffect(() => {
        if (phase !== "TRIAL" || step !== "word" || blank) return
        const presentation = presentationRef.current
        if (stageRef.current === "main" && !markerSetRef.current) {
            // the first main word: later starts in this session run are repeats
            markerSetRef.current = true
            setRepeatMarker(markerKey)
        }
        const frame = requestAnimationFrame((timestamp) => {
            if (presentationRef.current !== presentation || answeredRef.current === presentation) return
            fields.open(timestamp, { closesAt: timestamp + ANSWER_CLOSES_MS })
        })
        return () => cancelAnimationFrame(frame)
    }, [blank, fields, markerKey, phase, step, stepRun])

    // the time limit counts from the word's measured onset (and ends with the answer window)
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "word" || blank) return
        let timer = 0
        const arm = () => {
            const onset = stepOnsets().word
            const elapsed = typeof onset === "number" ? performance.now() - onset : 0
            if (elapsed >= ANSWER_CLOSES_MS) {
                finishTrialRef.current(document.hidden ? { technical: "hidden" } : { timeout: true })
                return
            }
            timer = window.setTimeout(arm, ANSWER_CLOSES_MS - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [blank, phase, step, stepOnsets, stepRun])

    // every keydown reaches the fields (the hook tells fresh presses apart);
    // the screen buttons keep Enter and Space
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (finishedRef.current) return
            fields.onKeyDown(event)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [fields])

    // a hidden page or another window in front: the trial on screen is
    // technically invalid and the run pauses; in the blank or the block
    // pause it only pauses
    useEffect(() => {
        const interrupt = (reason: EsTechnicalReason) => {
            const now = phaseRef.current
            if (now === "TRIAL") {
                const presented = presentedRef.current
                if (blankRef.current && presented) {
                    window.clearTimeout(blankTimerRef.current)
                    setBlankState(false, null)
                    const at = presented.at
                    pausedActionRef.current = () => advance(at)
                    go("PAUSED")
                    return
                }
                finishTrialRef.current({ technical: reason })
            } else if (now === "BLOCK_PAUSE") {
                const next = indexRef.current
                pausedActionRef.current = () => startBlockPause(next)
                go("PAUSED")
            }
        }
        const onVisibility = () => {
            if (!document.hidden) return
            // the blur of a tab or app switch came first: its trial was
            // hidden, not covered by another window
            const blurred = blurTechnicalRef.current
            blurTechnicalRef.current = null
            if (blurred && phaseRef.current === "PAUSED" && performance.now() - blurred.at <= BLUR_THEN_HIDDEN_MS) {
                recordsRef.current = recordsRef.current.map((record) => (record === blurred.record ? { ...blurred.record, technical: "hidden" } : record))
                return
            }
            interrupt("hidden")
        }
        const onBlur = (event: FocusEvent) => {
            if (event.target === window) interrupt("blur")
        }
        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("blur", onBlur)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("blur", onBlur)
        }
    }, [advance, go, setBlankState, startBlockPause])

    // the block pause: 10 s of visible time, frozen while the end question is open
    const endOpen = endState.open
    useEffect(() => {
        if (phase !== "BLOCK_PAUSE" || endOpen) return
        let last = performance.now()
        const timer = window.setInterval(() => {
            const now = performance.now()
            if (!document.hidden) pauseRemainingRef.current -= now - last
            last = now
            if (pauseRemainingRef.current <= 0) {
                window.clearInterval(timer)
                if (phaseRef.current === "BLOCK_PAUSE" && !endStateRef.current.open) startTrial(indexRef.current)
                return
            }
            setPauseSeconds(Math.max(1, Math.ceil(pauseRemainingRef.current / 1000)))
        }, 100)
        return () => window.clearInterval(timer)
    }, [endOpen, endStateRef, phase, startTrial])

    // the closing line, then the result
    useEffect(() => {
        if (phase !== "THANKS") return
        const timer = window.setTimeout(() => finish({}), ES_TIMING.THANKS_MS)
        return () => window.clearTimeout(timer)
    }, [finish, phase])

    // --- the screens' buttons ------------------------------------------------------------------------

    const startPractice = () => {
        if (!isArmed() || endStateRef.current.open) return
        proceed(() => {
            practiceRoundsRef.current += 1
            roundRef.current = practiceRoundsRef.current
            setRound(practiceRoundsRef.current)
            stageRef.current = "practice"
            setStage("practice")
            startTrial(0)
        })
    }
    const startMain = () => {
        if (!isArmed() || endStateRef.current.open) return
        proceed(() => {
            stageRef.current = "main"
            setStage("main")
            mainStartRef.current = performance.now()
            reportTaskProgress(0, ES_STRUCTURE.MAIN_TRIALS)
            startTrial(0)
        })
    }
    const skip = () => {
        if (isArmed()) finish({ skipped: true })
    }
    const resume = () => {
        if (!isArmed() || document.hidden || endStateRef.current.open) return
        proceed(pausedActionRef.current)
    }

    // "End task": the part of the run it belongs to
    const abortPhaseNow = (): EsAbortPhase => {
        const now = phaseRef.current
        if (now === "PRACTICE_PASSED" || now === "PRACTICE_FAILED" || now === "PRACTICE_SECOND") return "afterPractice"
        if (now === "BLOCK_PAUSE") return "blockPause"
        return stageRef.current === "practice" ? "practice" : "main"
    }
    const onEndRequest = () => requestEnd(phaseRef.current === "TRIAL", abortPhaseNow())
    const onEndCancel = () => {
        cancelEnd()
        if (phaseRef.current === "HOLD") holdActionRef.current()
    }
    const onEndConfirm = () => {
        confirmEnd()
        finish({ aborted: true, abortPhase: (endStateRef.current.phase as EsAbortPhase | null) ?? abortPhaseNow() })
    }

    if (phase === "COMPLETE") return null

    const inTrial = phase === "TRIAL" || phase === "HOLD"
    const presentedItem = stage === "practice" ? plan.practice[Math.max(0, round - 1)]?.[index] : mainItems[index]
    const block = stage === "main" ? Math.floor(index / ES_STRUCTURE.TRIALS_PER_BLOCK) + 1 : 0
    const showWord = phase === "TRIAL" && !blank && step === "word" && presentedItem
    const showFixation = phase === "TRIAL" && !blank && step === "fixation"
    const showFields = inTrial || phase === "BLOCK_PAUSE"
    const feedbackText = feedback === "correct" ? "Correct" : feedback === "other" ? "Other colour" : feedback === "slow" ? "Please answer faster" : null
    const endHidden = phase === "COLOUR_CHECK" || phase === "THANKS"
    const buttonsDisabled = endState.open

    return (
        <div
            className="flex w-full max-w-2xl flex-col items-center gap-3 [@media(max-height:480px)]:gap-2"
            data-es-phase={phase}
            data-es-stage={stage}
            data-es-language={language}
            data-es-round={stage === "practice" && round > 0 ? round : undefined}
            data-es-block={stage === "main" && (inTrial || phase === "BLOCK_PAUSE" || phase === "PAUSED") ? block : undefined}
            data-es-trial={inTrial ? index + 1 : undefined}
            data-es-step={phase === "TRIAL" ? (blank ? "blank" : step ?? undefined) : undefined}
            data-es-repeat={repeat ? "true" : undefined}
        >
            {/* also through a pause: the frame keeps its practice label */}
            {stage === "practice" && round > 0 && (inTrial || phase === "PAUSED") && <PracticeBadge />}

            {inTrial && (
                <div role="status" className="text-sm font-medium text-muted-foreground" data-es-progress="">
                    {stage === "main"
                        ? <><span>Block </span>{block}<span> of 4</span></>
                        : <><span>Practice</span><span> · </span><span>Trial </span>{index + 1}<span> of 12</span></>}
                </div>
            )}

            {phase === "COLOUR_CHECK" && (
                <div className="flex w-full max-w-xl flex-col items-center gap-3 text-center">
                    <div className={cn(PANEL_CLASS, "grid grid-cols-2 justify-items-center gap-y-3 px-4 py-5")} data-es-colour-check="">
                        {ES_COLOURS.map((colour) => (
                            <span key={colour.id} aria-hidden="true" className={STIMULUS_CLASS} style={{ ...STIMULUS_STYLE, color: colour.hex }}>{ES_PRACTICE_STRING}</span>
                        ))}
                    </div>
                    <KeyLegend showKeys={keyboardLikely} />
                    <p className="w-full rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm" data-es-content-note="">This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.</p>
                    <p className="text-sm text-foreground/85">First 12 practice trials with ####, then four blocks with words.</p>
                    <p className="text-lg font-semibold">Can you tell the four font colours apart here?</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button ref={startButtonRef} size="lg" onClick={startPractice} data-es-start-practice="">Yes, start practice</Button>
                        <Button variant="outline" size="lg" onClick={skip} data-es-skip="">Skip today</Button>
                    </div>
                </div>
            )}

            {(inTrial || phase === "BLOCK_PAUSE") && (
                <div ref={stageAreaRef} className="flex w-full flex-col items-center gap-3 [@media(max-height:480px)]:gap-2" data-es-stage-area="">
                <div className={cn(PANEL_CLASS, PANEL_HEIGHT_CLASS)} data-es-panel="">
                    {showFixation && <span aria-hidden="true" className={cn(STIMULUS_CLASS, "text-[#404040]")} style={STIMULUS_STYLE} data-es-fixation="">+</span>}
                    {showWord && presentedItem && (
                        <span
                            aria-hidden="true"
                            lang={presentedItem.set ? language : undefined}
                            className={STIMULUS_CLASS}
                            style={{ ...STIMULUS_STYLE, color: getEsColour(presentedItem.colour).hex }}
                            data-es-word={presentedItem.word}
                            data-es-colour={presentedItem.colour}
                        >
                            {presentedItem.word}
                        </span>
                    )}
                    {phase === "TRIAL" && blank && feedbackText && (
                        <span className="text-[22px] font-bold leading-tight text-[#1a1a1a]" data-es-feedback={feedback ?? undefined}>{feedbackText}</span>
                    )}
                    {phase === "BLOCK_PAUSE" && <span aria-hidden="true" className={cn(STIMULUS_CLASS, "text-[#404040]")} style={STIMULUS_STYLE} data-es-pause-cross="">+</span>}
                </div>
                {phase === "BLOCK_PAUSE" && (
                    <div className="flex flex-col items-center gap-1 text-center" data-es-block-pause="">
                        <p role="status" className="text-base font-semibold"><span>Block </span>{block - 1}<span> of 4 done</span></p>
                        <p className="text-sm text-muted-foreground"><span>The next block starts in</span>{" "}<span className="tabular-nums" data-es-pause-seconds="">{pauseSeconds}</span>{NB}<span>s</span></p>
                    </div>
                )}
                {showFields && (
                    <div role="group" aria-label="Font colour" className="grid w-full max-w-[420px] grid-cols-4 gap-2" data-es-fields="">
                        {ES_COLOURS.map((colour, fieldIndex) => (
                            <ResponseField
                                key={colour.id}
                                {...fields.fieldProps(fieldIndex)}
                                label={colour.name}
                                keyHint={keyLabel(colour.key)}
                                showKeyHint={keyboardLikely}
                                className="w-full px-0.5 text-[13px] min-[360px]:px-1 min-[360px]:text-sm sm:text-base"
                            >
                                <ColourSwatch colour={colour.id} className="h-4 w-4" />
                            </ResponseField>
                        ))}
                    </div>
                )}
                </div>
            )}
            {inTrial && (
                <div role="status" aria-live="polite" className="sr-only">
                    {phase === "TRIAL" && blank && feedbackText && <span>{feedbackText}</span>}
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-es-paused="">
                    <p role="status" className="text-lg font-semibold">The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.</p>
                    <Button autoFocus size="lg" onClick={resume} disabled={buttonsDisabled} data-es-resume="">Continue</Button>
                </div>
            )}

            {phase === "PRACTICE_PASSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-es-practice-verdict="passed">
                    <p className="text-lg font-semibold">The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.</p>
                    <Button autoFocus size="lg" onClick={startMain} disabled={buttonsDisabled} data-es-start-main="">Start main part</Button>
                </div>
            )}

            {phase === "PRACTICE_FAILED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-es-practice-verdict="failed">
                    <p className="text-lg font-semibold">Please check the colour keys again. You can repeat the practice once.</p>
                    <KeyLegend showKeys={keyboardLikely} />
                    <Button autoFocus size="lg" onClick={startPractice} disabled={buttonsDisabled} data-es-repeat-practice="">Repeat practice</Button>
                </div>
            )}

            {phase === "PRACTICE_SECOND" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center" data-es-practice-verdict="second">
                    <p className="text-lg font-semibold">Please check the colour keys again before you start.</p>
                    <KeyLegend showKeys={keyboardLikely} />
                    <p>The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.</p>
                    <Button autoFocus size="lg" onClick={startMain} disabled={buttonsDisabled} data-es-start-main="">Start main part</Button>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold">Done. Thank you.</p>
            )}

            {/* below the stage and the fields, never between them */}
            <EndTaskControl
                className="pt-1"
                label={<span>End task</span>}
                question={<span>The run will remain incomplete and is not part of the comparison. End the task?</span>}
                continueLabel={<span>Continue</span>}
                confirmLabel={<span>End task</span>}
                pendingNote={<span>The question about ending follows after this trial.</span>}
                state={endState}
                onRequest={onEndRequest}
                onCancel={onEndCancel}
                onConfirm={onEndConfirm}
                keyGuard={keyGuard}
                hidden={endHidden}
            />
        </div>
    )
}

// --- summary ------------------------------------------------------------------------------------

// a number of the personal view in the page's language (German: decimal
// comma), at most one decimal; no sign on a value that rounds to zero
function formatEsNumber(value: number | null | undefined, locale: string, options: { signed?: boolean } = {}): string {
    if (typeof value !== "number" || !Number.isFinite(value)) return NO_VALUE
    const rounded = Math.round(value * 10) / 10
    const text = new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 1, useGrouping: false }).format(Math.abs(rounded))
    if (rounded === 0) return text
    return `${rounded < 0 ? "-" : options.signed ? "+" : ""}${text}`
}

const PercentText = ({ value, locale }: { value: number | null; locale: string }) => (value === null ? <>{NO_VALUE}</> : <>{formatEsNumber(value, locale)}{NB}<span>%</span></>)

const SummaryComp = ({ summary }: { summary: EsSummary }) => {
    const locale = useLocale()
    const material = getEsMaterial(summary.language === "de" ? "de" : "en")
    const order = parseEsBlockOrder(summary.blockOrder) ?? []
    const correct = esPipeNumbers(summary.correctByBlock)
    const valid = esPipeNumbers(summary.validByBlock)
    const hasContrast = typeof summary.contrastMs === "number" && Number.isFinite(summary.contrastMs)
    const medianOf = (set: string): number | null => {
        const value = (summary as unknown as Record<string, unknown>)[`med${set}`]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    }

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Emotional Stroop task: naming colours</p>
            {summary.skipped ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-es-personal="skipped">You skipped the task today. You can still take part in the discussion.</p>
            ) : summary.aborted ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-es-personal="aborted">You ended the task early. This run is incomplete and is not part of the comparison.</p>
            ) : hasContrast ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-es-personal="valid">
                    <span>Your observed difference is</span>{" "}<strong className="tabular-nums">{formatEsNumber(summary.contrastMs, locale, { signed: true })}{NB}<span>ms</span></strong><span>: negative minus neutral words.</span>{" "}
                    <span>A single run varies a lot; it is not a test result.</span>
                </p>
            ) : (
                <p className="text-sm leading-relaxed text-foreground/85" data-es-personal="quality">Too few correct and timely usable answers for this comparison.</p>
            )}
            {summary.repeat && (
                <p className="text-sm font-medium leading-relaxed text-foreground" data-es-personal="repeat">This run follows an earlier start on this device. It is counted apart and is not part of the class results.</p>
            )}
            {!summary.skipped && (
                <SummaryGrid>
                    <SummaryTile label="Difference" value={hasContrast ? formatEsNumber(summary.contrastMs, locale, { signed: true }) : NO_VALUE} unit="ms" emphasis sub="negative minus neutral words" />
                    <SummaryTile label="Negative words" value={formatEsNumber(summary.negMs, locale)} unit="ms" sub={<><span>Errors:</span> <PercentText value={summary.errNegPct} locale={locale} /></>} />
                    <SummaryTile label="Neutral words" value={formatEsNumber(summary.neuMs, locale)} unit="ms" sub={<><span>Errors:</span> <PercentText value={summary.errNeuPct} locale={locale} /></>} />
                </SummaryGrid>
            )}
            {summary.mainTrials > 0 && order.length === 4 && (
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm" data-es-blocks="">
                        <caption className="pb-1 text-left text-xs font-medium text-muted-foreground">Your four blocks in the order shown</caption>
                        <thead>
                            <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                                <th scope="col" className="py-1.5 pr-3 font-medium">Block</th>
                                <th scope="col" className="py-1.5 pr-3 font-medium">Words</th>
                                <th scope="col" className="py-1.5 pr-3 font-medium">Median</th>
                                <th scope="col" className="py-1.5 pr-3 font-medium">Correct of 24</th>
                                <th scope="col" className="py-1.5 font-medium">Usable times</th>
                            </tr>
                        </thead>
                        <tbody>
                            {order.map((set, position) => {
                                const median = medianOf(set)
                                const negative = esCategoryOf(set) === "neg"
                                // an ended run: the blocks it never reached
                                const shown = summary.mainTrials > position * ES_STRUCTURE.TRIALS_PER_BLOCK
                                return (
                                    <tr key={set} className="border-b border-border/60 align-top" data-es-block-row={position + 1}>
                                        <td className="py-1.5 pr-3 tabular-nums">{position + 1}</td>
                                        <td className="py-1.5 pr-3">
                                            <span className="block font-semibold">{negative ? "Negative words" : "Neutral words"}</span>
                                            <span lang={material.language} className="block text-xs text-muted-foreground">{material.sets[set].join(", ")}</span>
                                        </td>
                                        {shown ? (
                                            <>
                                                <td className="whitespace-nowrap py-1.5 pr-3 tabular-nums">{median === null ? NO_VALUE : <>{formatEsNumber(median, locale)}{NB}<span>ms</span></>}</td>
                                                <td className="py-1.5 pr-3 tabular-nums">{correct[position] ?? NO_VALUE}</td>
                                                <td className="py-1.5 tabular-nums">{valid[position] ?? NO_VALUE}</td>
                                            </>
                                        ) : (
                                            <td colSpan={3} className="py-1.5 text-muted-foreground" data-es-block-not-shown="">Not shown</td>
                                        )}
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
            {!summary.skipped && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                    <span>{"Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks."}</span>{" "}
                    <span>Errors: another colour or no answer in time.</span>
                </p>
            )}
        </div>
    )
}

export const emotionalStroopTask: TaskNode<EmotionalStroopSettings, EsRecord, EsSummary> = {
    taskName: "emotional_stroop",
    taskVersion: EMOTIONAL_STROOP_TASK_VERSION,
    displayName: "Words in Colour",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeEmotionalStroopSummary(records),
    validateConfig: () => ({})
}
