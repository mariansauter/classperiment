"use client"
// Colour-word contingency learning, shown to students as "Quick Colour
// Naming": name the font colour of a four-letter string with four keys or
// buttons. 16 practice trials with ####, then 3 × 48 trials with four neutral
// words, each in one colour in 75 % of its trials; afterwards five short
// awareness questions. Lecture version of Schmidt, Crump, Cheesman & Besner
// (2007), Experiment 1. Stimulus lists and scoring: contingencyLearningLogic.ts;
// timings and thresholds: taskMetadata.ts (CL_TIMING, CL_STRUCTURE, CL_THRESHOLDS).
// 1.1: the string appears in white for the preview (the one setting, 250 ms
// by default, 0 = the 1.0 procedure) before it takes its colour; the reaction
// time counts from the colour, and a key before it does nothing.
//
// A hidden page pauses the run: the trial on screen (or due) is void and is
// shown again after the student continues; nothing runs while hidden. The
// words and the assignment are kept for the tab until the run ends, so a
// remount does not draw new pairings.
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { cn } from "@/lib/utils"
import {
    buildAssignment,
    buildAssignmentFromPairing,
    buildPracticeBlock,
    buildTestBlock,
    CL_COLOURS,
    CL_PRACTICE_STRING,
    colourForKey,
    computeContingencyLearningSummary,
    getColour,
    getWordSet,
    isValidClRun,
    parseAssignment,
    type ClAwarenessAnswer,
    type ClColourId,
    type ClEndRecord,
    type ClNoticed,
    type ClRecord,
    type ClRun,
    type ClStimulus,
    type ClSummary,
    type ClTrial
} from "./contingencyLearningLogic"
import { PracticeBadge } from "./practice"
import { reportPracticeEnded } from "./taskPractice"
import { TaskNode } from "./registry"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { CL_DEFAULT_CONFIG, CL_STRUCTURE, CL_THRESHOLDS, CL_TIMING, CONTINGENCY_LEARNING_TASK_VERSION, validateContingencyLearningConfig, type ContingencyLearningSettings } from "./taskMetadata"
import { reportTaskProgress } from "./taskProgress"
import { shuffle } from "./taskMath"

const TEST_TRIALS = CL_STRUCTURE.BLOCKS * CL_STRUCTURE.TRIALS_PER_BLOCK

// the dark, calm stimulus area; the four colours are chosen for it
const PANEL_CLASS = "flex w-full items-center justify-center rounded-3xl bg-[#121829] px-6 py-8 text-center text-white"
const PANEL_HEIGHT_CLASS = "min-h-[220px] [@media(max-height:480px)]:min-h-[150px]"

// --- the run's words and pairings ------------------------------------------

const RUN_STORAGE_PREFIX = "classperiment.contingency-run:"

function runStorageKey(): string | null {
    if (typeof window === "undefined") return null
    return `${RUN_STORAGE_PREFIX}${window.location.pathname}${window.location.search}`
}

// the pairing the server assigned (balanced across the class), else the
// stored run of this tab and page, else a new draw (storage may be blocked:
// then the run lives in memory only)
function loadOrDrawRun(locale: string, pairingBase?: string, pairingRotation?: string): ClRun {
    const key = runStorageKey()
    const words = [...getWordSet(locale)]
    const assigned = buildAssignmentFromPairing(words, pairingBase, pairingRotation)
    if (assigned) {
        const run: ClRun = { words, assignment: assigned }
        try {
            if (key) window.sessionStorage.setItem(key, JSON.stringify(run))
        } catch {
            // blocked: keep it in memory
        }
        return run
    }
    try {
        const stored = key ? window.sessionStorage.getItem(key) : null
        if (stored) {
            const parsed: unknown = JSON.parse(stored)
            if (isValidClRun(parsed)) return parsed
        }
    } catch {
        // unreadable: draw afresh
    }
    const run: ClRun = { words, assignment: buildAssignment(words) }
    try {
        if (key) window.sessionStorage.setItem(key, JSON.stringify(run))
    } catch {
        // blocked: keep it in memory
    }
    return run
}

function clearStoredRun() {
    const key = runStorageKey()
    try {
        if (key) window.sessionStorage.removeItem(key)
    } catch {
        // nothing stored
    }
}

// --- shared pieces --------------------------------------------------------

const ColourSwatch = ({ colour, className }: { colour: ClColourId; className?: string }) => (
    <span aria-hidden="true" className={cn("inline-block h-6 w-6 shrink-0 rounded-full", className)} style={{ backgroundColor: getColour(colour).hex }} />
)

// the four response buttons, always in the same order
const ColourButtons = ({ onSelect, showKeys, size = "normal" }: { onSelect: (colour: ClColourId) => void; showKeys: boolean; size?: "normal" | "compact" }) => (
    <div role="group" className="grid w-full grid-cols-4 gap-2 sm:gap-3">
        {CL_COLOURS.map((colour) => (
            <button
                key={colour.id}
                type="button"
                onClick={() => onSelect(colour.id)}
                data-cl-button={colour.id}
                className={cn(
                    "flex flex-col items-center justify-center gap-1 rounded-2xl border-2 bg-card font-semibold text-foreground shadow-sm transition active:scale-95",
                    size === "compact" ? "px-1 py-2 text-xs sm:text-sm" : "px-2 py-3 text-sm sm:text-base [@media(max-height:480px)]:py-2"
                )}
                style={{ borderColor: colour.hex }}
            >
                <ColourSwatch colour={colour.id} className={size === "compact" ? "h-4 w-4" : undefined} />
                <span>{colour.name}</span>
                {showKeys && <span className="font-mono text-xs text-muted-foreground">{colour.key}</span>}
            </button>
        ))}
    </div>
)

// the key list, used before the start and after a failed practice
const KeyMapping = ({ showKeys }: { showKeys: boolean }) => (
    <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-medium">
        {CL_COLOURS.map((colour) => (
            <li key={colour.id} className="flex items-center gap-2">
                {showKeys && <kbd className="rounded border border-border bg-muted px-1.5 font-mono text-xs">{colour.key}</kbd>}
                <ColourSwatch colour={colour.id} className="h-4 w-4" />
                <span>{colour.name}</span>
            </li>
        ))}
    </ul>
)

// --- instructions and preview ----------------------------------------------

const InstructionsComp = ({ config }: { config: ContingencyLearningSettings }) => {
    const isTouchDevice = useTouchDevice()
    const { previewMs } = validateContingencyLearningConfig(config)

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Quick Colour Naming</h3>
            <p>A string of characters appears in the middle in one of four colours. Decide by its font colour. What the string says does not matter for your answer. Respond as fast and as accurately as you can. The four colours and their keys always stay the same.</p>
            {previewMs > 0 && <p>Each string first appears in white for a moment and then takes its colour. Respond to the colour.</p>}
            {isTouchDevice
                ? <p>Tap the matching colour button.</p>
                : <p>S = Blue, D = Green, J = Orange, K = Violet. Place your fingers on these keys before you start.</p>}
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-inner">
                <KeyMapping showKeys={!isTouchDevice} />
            </div>
            <p>We first practise 16 responses with ####. Then three short blocks with words follow.</p>
            <p className="mt-4 text-sm italic text-muted-foreground">Total trials: 144 in 3 blocks</p>
        </div>
    )
}

const PreviewComp = () => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <div className={cn(PANEL_CLASS, "min-h-[96px] py-4")}>
                <span aria-hidden="true" className="font-mono text-4xl font-black tracking-[0.2em]" style={{ color: getColour("orange").hex }}>{CL_PRACTICE_STRING}</span>
            </div>
            <ColourButtons onSelect={() => undefined} showKeys={!isTouchDevice} size="compact" />
        </div>
    )
}

// --- runner ----------------------------------------------------------------

type Phase =
    | "COLOUR_CHECK"
    | "FIXATION"
    // the string in white, before its colour (1.1; left out at 0 ms)
    | "PREVIEW"
    | "STIMULUS"
    | "FEEDBACK"
    | "ITI"
    | "PAUSED"
    | "PRACTICE_PASSED"
    | "PRACTICE_FAILED"
    | "SKIPPED"
    | "BLOCK_PAUSE"
    | "TEST_DONE"
    | "NOTICED"
    | "WORD"
    | "CONFIDENCE"
    | "THANKS"
    | "COMPLETE"

// screens with buttons: a click within CL_TIMING.ARM_MS of their appearance
// is the second click of a double-click on the screen before and does nothing
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["COLOUR_CHECK", "PAUSED", "PRACTICE_PASSED", "PRACTICE_FAILED", "BLOCK_PAUSE", "TEST_DONE", "NOTICED", "WORD", "CONFIDENCE"])

type Feedback = { outcome: "correct" | "wrong" | "timeout"; colour: ClColourId }

const CONFIDENCE_LABELS = ["Guessed", "Rather unsure", "Rather sure", "Very sure"] as const

const RunnerComp = ({ config, assignment: assigned, onComplete }: { config: ContingencyLearningSettings; assignment?: Record<string, string>; onComplete: (records: ClRecord[]) => void }) => {
    // v0.25: the words of the session's material language, else of the page's
    const locale = useMaterialLocale("contingency_learning")
    const isTouchDevice = useTouchDevice()
    // the raw stored config: clamped here
    const { previewMs } = validateContingencyLearningConfig(config)
    // the server's pairing, or drawn once per run; kept for the tab (see loadOrDrawRun)
    const [run] = useState<ClRun>(() => loadOrDrawRun(locale, assigned?.pairingBase, assigned?.pairingRotation))
    const { words, assignment } = run

    const [phase, setPhase] = useState<Phase>("COLOUR_CHECK")
    const [stage, setStage] = useState<"practice" | "test">("practice")
    const [stimuli, setStimuli] = useState<ClStimulus[]>([])
    const [index, setIndex] = useState(0)
    const [practiceRound, setPracticeRound] = useState(0)
    const [feedback, setFeedback] = useState<Feedback | null>(null)
    const [questionOrder, setQuestionOrder] = useState<string[]>([])
    const [questionIndex, setQuestionIndex] = useState(0)
    const [pendingChoice, setPendingChoice] = useState<ClColourId | null>(null)

    const recordsRef = useRef<ClRecord[]>([])
    const practiceCorrectRef = useRef<number[]>([])
    const practiceRoundsRef = useRef(0)
    const noticedRef = useRef<ClNoticed | null>(null)
    const answersRef = useRef<ClAwarenessAnswer[]>([])
    // the phase as the event handlers must see it, at once: a key that
    // arrives before React has re-rendered after the time limit finds ITI here
    const phaseRef = useRef<Phase>("COLOUR_CHECK")
    // every presentation of a stimulus gets a number; a trial record is made
    // once per number
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    // after a pause: show the voided stimulus again, or go on with the next
    const resumeRef = useRef<"same" | "next">("same")
    const armedAtRef = useRef(0)
    const shownAtRef = useRef(0)
    const lastColourRef = useRef<ClColourId | null>(null)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    // the first screen arms like the later ones (the start button of the
    // instructions sits where the colour check's button appears)
    useEffect(() => {
        armedAtRef.current = performance.now() + CL_TIMING.ARM_MS
    }, [])

    const stimulus = stimuli[index]
    const block = stage === "test" ? Math.floor(index / CL_STRUCTURE.TRIALS_PER_BLOCK) + 1 : 0
    const totalTrials = Math.max(1, practiceRound) * CL_STRUCTURE.PRACTICE_TRIALS + TEST_TRIALS

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + CL_TIMING.ARM_MS
        setPhase(next)
    }, [])

    // false within CL_TIMING.ARM_MS of a button screen's appearance
    const isArmed = () => performance.now() >= armedAtRef.current

    const finish = useCallback((skipped: boolean) => {
        const end: ClEndRecord = {
            kind: "end",
            skipped,
            practiceRounds: practiceRoundsRef.current,
            practiceCorrect: practiceCorrectRef.current,
            assignment,
            noticed: noticedRef.current,
            answers: answersRef.current
        }
        recordsRef.current = [...recordsRef.current, end]
        clearStoredRun()
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [assignment, go])

    // a new presentation: the fixation, then the stimulus at position `at`
    const startTrial = useCallback((at: number) => {
        presentationRef.current += 1
        setIndex(at)
        go("FIXATION")
    }, [go])

    const startPractice = useCallback(() => {
        practiceRoundsRef.current += 1
        setPracticeRound(practiceRoundsRef.current)
        setStage("practice")
        setStimuli(buildPracticeBlock(lastColourRef.current))
        startTrial(0)
    }, [startTrial])

    const startTest = useCallback(() => {
        const blocks: ClStimulus[] = []
        let previous = lastColourRef.current
        for (let blockIndex = 0; blockIndex < CL_STRUCTURE.BLOCKS; blockIndex++) {
            const list = buildTestBlock(words, assignment, previous)
            blocks.push(...list)
            previous = list[list.length - 1]?.colour ?? previous
        }
        setStage("test")
        setStimuli(blocks)
        startTrial(0)
    }, [assignment, startTrial, words])

    // one presentation ends: by a response, the time limit, or a hidden page
    // (invalid: out of every count, and the run pauses)
    const finishTrial = useCallback((response: ClColourId | null, options: { timeout?: boolean; invalid?: boolean } = {}) => {
        if (!stimulus) return
        if (answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current

        const invalid = options.invalid === true
        let answer = invalid ? null : response
        let rt = answer ? Math.round(performance.now() - shownAtRef.current) : null
        let timeout = !invalid && options.timeout === true
        // an answer after the limit (the timer fired late) is a timeout
        if (rt !== null && rt > CL_TIMING.STIMULUS_LIMIT_MS) {
            answer = null
            rt = null
            timeout = true
        }
        const premature = rt !== null && rt < CL_THRESHOLDS.RT_MIN_MS
        const trial: ClTrial = {
            trialIndex: recordsRef.current.length,
            block,
            isPractice: stage === "practice",
            practiceRound: stage === "practice" ? practiceRound : null,
            word: stimulus.word,
            colour: stimulus.colour,
            dominant: stimulus.dominant,
            response: answer,
            correct: answer !== null && answer === stimulus.colour,
            rtMs: rt,
            timeout,
            premature,
            invalid,
            timestampIso: new Date().toISOString()
        }
        recordsRef.current = [...recordsRef.current, trial]
        lastColourRef.current = stimulus.colour
        const shown = recordsRef.current.filter((record) => !("kind" in record) && !record.invalid).length
        reportTaskProgress(shown, totalTrials)

        if (invalid) {
            resumeRef.current = "same"
            go("PAUSED")
            return
        }
        if (stage === "practice") {
            setFeedback({ outcome: trial.timeout ? "timeout" : trial.correct ? "correct" : "wrong", colour: stimulus.colour })
            go("FEEDBACK")
            return
        }
        go("ITI")
    }, [block, go, practiceRound, stage, stimulus, totalTrials])

    // after the feedback or the pause between trials: the next trial, the
    // practice verdict, a block pause or the end of the test
    const advance = useCallback(() => {
        const next = index + 1
        if (stage === "practice") {
            if (next < stimuli.length) {
                startTrial(next)
                return
            }
            const correct = recordsRef.current.filter((record) => !("kind" in record) && record.isPractice && record.practiceRound === practiceRound && record.correct).length
            practiceCorrectRef.current = [...practiceCorrectRef.current, correct]
            // the frame's practice label goes off now, not after its grace time
            reportPracticeEnded()
            if (correct >= CL_STRUCTURE.PRACTICE_PASS) go("PRACTICE_PASSED")
            else if (practiceRoundsRef.current < CL_STRUCTURE.PRACTICE_ATTEMPTS) go("PRACTICE_FAILED")
            else go("SKIPPED")
            return
        }
        if (next >= stimuli.length) {
            go("TEST_DONE")
            return
        }
        if (next % CL_STRUCTURE.TRIALS_PER_BLOCK === 0) {
            setIndex(next)
            go("BLOCK_PAUSE")
            return
        }
        startTrial(next)
    }, [go, index, practiceRound, stage, startTrial, stimuli.length])

    // the response: keys S D J K or the four buttons, only while the stimulus
    // is on in its colour (a press during the preview does nothing)
    const respond = useCallback((colour: ClColourId) => {
        if (phaseRef.current !== "STIMULUS") return
        finishTrial(colour)
    }, [finishTrial])

    useEffect(() => {
        const keydown = (event: KeyboardEvent) => {
            if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
            const colour = colourForKey(event)
            if (!colour || phaseRef.current !== "STIMULUS") return
            event.preventDefault()
            finishTrial(colour)
        }
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [finishTrial])

    // a hidden page pauses the run: the presentation on screen or due is
    // void and comes again; after feedback or the pause between trials the
    // run goes on with the next trial. Nothing is shown or timed while hidden.
    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden) return
            const current = phaseRef.current
            if (current === "FIXATION" || current === "PREVIEW" || current === "STIMULUS") {
                finishTrial(null, { invalid: true })
            } else if (current === "FEEDBACK" || current === "ITI") {
                resumeRef.current = "next"
                setFeedback(null)
                go("PAUSED")
            }
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [finishTrial, go])

    const resume = useCallback(() => {
        if (!isArmed() || document.hidden) return
        if (resumeRef.current === "same") startTrial(index)
        else advance()
    }, [advance, index, startTrial])

    // the onset of the stimulus: stamped before the paint, then again at the
    // start of the frame that paints it (the first stamp stays if the frame
    // callback does not run)
    useLayoutEffect(() => {
        if (phase !== "STIMULUS") return
        shownAtRef.current = performance.now()
        const frame = requestAnimationFrame(() => {
            shownAtRef.current = performance.now()
        })
        return () => cancelAnimationFrame(frame)
    }, [phase])

    // the timers of one trial
    useEffect(() => {
        if (phase === "FIXATION") {
            const timer = setTimeout(() => {
                // never a stimulus for a hidden page
                if (document.hidden) finishTrial(null, { invalid: true })
                else go(previewMs > 0 ? "PREVIEW" : "STIMULUS")
            }, CL_TIMING.FIXATION_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "PREVIEW") {
            // the string in white; then its colour, from which the time counts
            const timer = setTimeout(() => {
                if (document.hidden) finishTrial(null, { invalid: true })
                else go("STIMULUS")
            }, previewMs)
            return () => clearTimeout(timer)
        }
        if (phase === "STIMULUS") {
            const timer = setTimeout(() => finishTrial(null, document.hidden ? { invalid: true } : { timeout: true }), CL_TIMING.STIMULUS_LIMIT_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "FEEDBACK") {
            const timer = setTimeout(() => {
                setFeedback(null)
                go("ITI")
            }, CL_TIMING.PRACTICE_FEEDBACK_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "ITI") {
            const timer = setTimeout(advance, CL_TIMING.ITI_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = setTimeout(() => finish(false), CL_TIMING.THANKS_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "SKIPPED") {
            const timer = setTimeout(() => finish(true), CL_TIMING.THANKS_MS)
            return () => clearTimeout(timer)
        }
    }, [advance, finish, finishTrial, go, phase, previewMs])

    // the buttons of the screens between trials
    const onStartPractice = () => {
        if (isArmed()) startPractice()
    }
    const onStartTest = () => {
        if (isArmed()) startTest()
    }
    const onSkip = () => {
        if (isArmed()) finish(true)
    }
    const onContinueBlock = () => {
        if (isArmed()) startTrial(index)
    }

    // the awareness questions
    const startQuestions = () => {
        if (!isArmed()) return
        setQuestionOrder(shuffle(words))
        setQuestionIndex(0)
        go("NOTICED")
    }

    const answerNoticed = (noticed: ClNoticed) => {
        if (!isArmed()) return
        noticedRef.current = noticed
        go("WORD")
    }

    const chooseColour = (colour: ClColourId) => {
        if (!isArmed()) return
        setPendingChoice(colour)
        go("CONFIDENCE")
    }

    const answerConfidence = (confidence: number) => {
        if (!isArmed()) return
        const word = questionOrder[questionIndex]
        if (word && pendingChoice) {
            answersRef.current = [...answersRef.current, { word, chosen: pendingChoice, correct: assignment[word] === pendingChoice, confidence }]
        }
        setPendingChoice(null)
        if (questionIndex + 1 < questionOrder.length) {
            setQuestionIndex(questionIndex + 1)
            go("WORD")
        } else {
            go("THANKS")
        }
    }

    if (phase === "COMPLETE") return null

    const inTrial = phase === "FIXATION" || phase === "PREVIEW" || phase === "STIMULUS" || phase === "FEEDBACK" || phase === "ITI"
    const showButtons = inTrial || phase === "WORD"
    const trialNumber = index + 1

    return (
        <div
            className="flex w-full max-w-3xl flex-col items-center gap-3 sm:gap-4"
            data-cl-phase={phase}
            data-cl-stage={stage}
            data-cl-block={stage === "test" ? block : undefined}
            data-cl-trial={inTrial ? trialNumber : undefined}
            data-cl-preview={previewMs}
            data-cl-colour={phase === "STIMULUS" ? stimulus?.colour : undefined}
            data-cl-word={phase === "STIMULUS" || phase === "PREVIEW" ? stimulus?.word : phase === "WORD" ? questionOrder[questionIndex] : undefined}
        >
            {/* also through a pause: the frame keeps its practice label */}
            {stage === "practice" && (inTrial || phase === "PAUSED") && <PracticeBadge />}

            {/* the position in the run */}
            {inTrial && (
                <div role="status" className="text-sm font-medium text-muted-foreground">
                    {stage === "test"
                        ? <><span>Block </span>{block}<span> of 3</span><span> · </span><span>Trial </span>{trialNumber}<span> of 144</span></>
                        : <><span>Practice</span><span> · </span><span>Trial </span>{trialNumber}<span> of 16</span></>}
                </div>
            )}

            {phase === "COLOUR_CHECK" && (
                <>
                    <div className={cn(PANEL_CLASS, PANEL_HEIGHT_CLASS, "flex-wrap gap-x-8 gap-y-4")}>
                        {CL_COLOURS.map((colour) => (
                            <span key={colour.id} aria-hidden="true" className="font-mono text-4xl font-black tracking-[0.2em] sm:text-5xl" style={{ color: colour.hex }}>{CL_PRACTICE_STRING}</span>
                        ))}
                    </div>
                    <p className="text-center text-lg font-semibold">Can you tell the four font colours apart here?</p>
                    <KeyMapping showKeys={!isTouchDevice} />
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button size="lg" onClick={onStartPractice}>Yes, start practice</Button>
                        <Button variant="outline" size="lg" onClick={onSkip}>Skip today</Button>
                    </div>
                </>
            )}

            {inTrial && (
                <div className={cn(PANEL_CLASS, PANEL_HEIGHT_CLASS)}>
                    {phase === "FIXATION" && <span aria-hidden="true" className="text-5xl font-black text-slate-300">+</span>}
                    {/* the preview (1.1) and the stimulus are one element: the colour arrives as a style change alone */}
                    {(phase === "PREVIEW" || phase === "STIMULUS") && stimulus && (
                        <span aria-hidden="true" className="font-mono text-6xl font-black uppercase tracking-[0.2em] sm:text-7xl md:text-8xl" style={{ color: phase === "STIMULUS" ? getColour(stimulus.colour).hex : "#FFFFFF" }}>
                            {stimulus.word}
                        </span>
                    )}
                    {phase === "FEEDBACK" && feedback && (
                        <div className="flex flex-col items-center gap-2">
                            <span className={cn("text-3xl font-bold", feedback.outcome === "correct" ? "text-emerald-300" : "text-rose-300")}>
                                {feedback.outcome === "correct" ? "Correct" : feedback.outcome === "wrong" ? "Wrong" : "Too slow"}
                            </span>
                            {feedback.outcome === "wrong" && (
                                <span className="flex items-center gap-2 text-base text-slate-200">
                                    <span>The right colour was</span>
                                    <ColourSwatch colour={feedback.colour} className="h-4 w-4" />
                                    <span style={{ color: getColour(feedback.colour).hex }}>{getColour(feedback.colour).name}</span>
                                </span>
                            )}
                        </div>
                    )}
                </div>
            )}
            {/* the feedback for screen readers, kept mounted through the trial phases */}
            {inTrial && (
                <div role="status" aria-live="polite" className="sr-only">
                    {phase === "FEEDBACK" && feedback && (
                        <span>{feedback.outcome === "correct" ? "Correct" : feedback.outcome === "wrong" ? "Wrong" : "Too slow"}</span>
                    )}
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p role="status" className="text-lg font-semibold">The task paused while the page was in the background. Continue when you are ready.</p>
                    <Button autoFocus size="lg" onClick={resume}>Continue</Button>
                </div>
            )}

            {phase === "PRACTICE_PASSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-lg font-semibold">The practice is over. Now words will appear. Keep responding by the font colour. In the test there is no feedback after single answers.</p>
                    <Button autoFocus size="lg" onClick={onStartTest}>Start test</Button>
                </div>
            )}

            {phase === "PRACTICE_FAILED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-lg font-semibold">Please check the colour keys again. You can repeat the practice once.</p>
                    <KeyMapping showKeys={!isTouchDevice} />
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button autoFocus size="lg" onClick={onStartPractice}>Repeat practice</Button>
                        <Button variant="outline" size="lg" onClick={onSkip}>Skip today</Button>
                    </div>
                </div>
            )}

            {phase === "SKIPPED" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold">This run ends here. You can still take part in the discussion.</p>
            )}

            {phase === "BLOCK_PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-lg font-semibold">Short break. Continue when you are ready.</p>
                    <Button autoFocus size="lg" onClick={onContinueBlock}>Continue</Button>
                </div>
            )}

            {phase === "TEST_DONE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-lg font-semibold">The colour task is complete. A few short questions about your impression follow.</p>
                    <Button autoFocus size="lg" onClick={startQuestions}>Continue</Button>
                </div>
            )}

            {/* no answer button has the focus: Enter pressed twice must not answer */}
            {phase === "NOTICED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-sm font-medium text-muted-foreground"><span>Question </span>1<span> of 5</span></p>
                    <p className="text-lg font-semibold">Did you notice during the task that certain words appeared more often in a certain colour?</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button variant="outline" size="lg" onClick={() => answerNoticed("yes")}>Yes</Button>
                        <Button variant="outline" size="lg" onClick={() => answerNoticed("no")}>No</Button>
                        <Button variant="outline" size="lg" onClick={() => answerNoticed("unsure")}>Unsure</Button>
                    </div>
                </div>
            )}

            {phase === "WORD" && (
                <div className="flex w-full max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-sm font-medium text-muted-foreground"><span>Question </span>{questionIndex + 2}<span> of 5</span></p>
                    <p className="text-lg font-semibold">
                        <span>Which font colour do you remember appearing most often with </span>
                        <span className="font-mono tracking-widest">{questionOrder[questionIndex]}</span>
                        <span>? Choose a colour even if you have to guess.</span>
                    </p>
                </div>
            )}

            {phase === "CONFIDENCE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-lg font-semibold">How sure are you?</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        {CONFIDENCE_LABELS.map((label, level) => (
                            <Button key={label} variant="outline" size="lg" onClick={() => answerConfidence(level)}>{label}</Button>
                        ))}
                    </div>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold">Done. Thank you.</p>
            )}

            {showButtons && (
                <ColourButtons onSelect={phase === "WORD" ? chooseColour : respond} showKeys={!isTouchDevice && phase !== "WORD"} />
            )}
        </div>
    )
}

// --- summary ---------------------------------------------------------------

const SummaryComp = ({ summary }: { summary: ClSummary }) => {
    const reason = summary.effectReason === "skipped"
        ? "run skipped"
        : summary.effectReason === "practiceFailed"
            ? "practice not passed"
            : summary.effectReason === "tooFewTrials"
                ? "too few usable responses"
                : summary.effectReason === "lowAccuracy"
                    ? "accuracy below 75 %"
                    : "rare − frequent"
    const noticed = summary.noticed === "yes" ? "Yes" : summary.noticed === "no" ? "No" : summary.noticed === "unsure" ? "Unsure" : NO_VALUE
    // the own pairings, once words were shown (class aggregates have none)
    const pairings = summary.testTrials > 0 ? parseAssignment(summary.assignment) : null

    return (
        <div className="space-y-3">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Colour-word contingency learning</p>
            <SummaryGrid>
                <SummaryTile label="Contingency effect" value={summary.contingencyEffect === null ? NO_VALUE : formatMetric(summary.contingencyEffect, "", { signed: true })} unit="ms" emphasis sub={reason} />
                <SummaryTile label="Frequent pairing" value={formatMetric(summary.frequentRt)} unit="ms" sub={<><span>Errors:</span> {summary.errFrequent === null ? NO_VALUE : `${summary.errFrequent} %`}</>} />
                <SummaryTile label="Rare pairing" value={formatMetric(summary.rareRt)} unit="ms" sub={<><span>Errors:</span> {summary.errRare === null ? NO_VALUE : `${summary.errRare} %`}</>} />
                <SummaryTile
                    label="Noticed a regularity"
                    value={
                        <span className="block whitespace-normal text-sm font-semibold">
                            <span className="block">{noticed}</span>
                            <span className="block">{summary.awarenessCorrect === null || summary.awarenessCorrect === undefined ? NO_VALUE : summary.awarenessCorrect}<span> of 4 colours named</span></span>
                            <span className="block font-normal text-muted-foreground"><span>Guessing alone: about </span>1<span> of 4</span></span>
                        </span>
                    }
                />
                {/* the effect split by the questions (1.1) */}
                <SummaryTile
                    label="Effect, words named correctly"
                    value={summary.namedEffect === null || summary.namedEffect === undefined ? NO_VALUE : formatMetric(summary.namedEffect, "", { signed: true })}
                    unit="ms"
                    sub={<>{summary.awarenessCorrect === null || summary.awarenessCorrect === undefined ? NO_VALUE : summary.awarenessCorrect}<span> of 4 words</span></>}
                />
                <SummaryTile
                    label="Effect, words named incorrectly"
                    value={summary.notNamedEffect === null || summary.notNamedEffect === undefined ? NO_VALUE : formatMetric(summary.notNamedEffect, "", { signed: true })}
                    unit="ms"
                    sub={<>{summary.awarenessCorrect === null || summary.awarenessCorrect === undefined ? NO_VALUE : CL_STRUCTURE.WORDS - summary.awarenessCorrect}<span> of 4 words</span></>}
                />
                {pairings && (
                    <SummaryTile
                        label="Your frequent pairings"
                        value={
                            <span className="block whitespace-normal text-sm font-semibold">
                                {pairings.map(({ word, colour }) => (
                                    <span key={word} className="flex items-center gap-2">
                                        <span className="font-mono tracking-widest">{word}</span>
                                        <ColourSwatch colour={colour} className="h-3.5 w-3.5" />
                                        <span>{getColour(colour).name}</span>
                                    </span>
                                ))}
                            </span>
                        }
                    />
                )}
            </SummaryGrid>
        </div>
    )
}

export const contingencyLearningTask: TaskNode<ContingencyLearningSettings, ClRecord, ClSummary> = {
    taskName: "contingency_learning",
    taskVersion: CONTINGENCY_LEARNING_TASK_VERSION,
    displayName: "Quick Colour Naming",
    defaultConfig: { ...CL_DEFAULT_CONFIG },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeContingencyLearningSummary(records),
    validateConfig: validateContingencyLearningConfig
}
