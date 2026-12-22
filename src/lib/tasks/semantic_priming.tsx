"use client"
// Semantic priming, shown to students as "Word or Nonword?": a lexical
// decision on the second of two strings, the first (the prime) shown for
// 200 ms. 12 practice trials with feedback, then 3 × 32 test trials with 24
// related, 24 unrelated and 48 nonword targets; keys F (word) and J
// (nonword), or the two side buttons of the shared pad. Material and
// scoring: semanticPrimingMaterials.ts, semanticPrimingLogic.ts; timings
// and thresholds: taskMetadata.ts (SPM_TIMING, SPM_STRUCTURE, SPM_THRESHOLDS).
//
// A hidden page pauses the run: the trial on screen (or due) is void; after
// Continue a test run goes on with the next trial (a target is never shown
// twice), a practice round shows the voided pair again. Nothing runs while
// hidden. The material version is kept for the tab until the run ends.
//
// A phone turned to portrait (v0.25.0, useCoverPause.ts) is not a hidden
// page: the trial on screen is dropped without a record and starts again
// from its fixation once the phone is back in landscape; no Continue screen.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { cn } from "@/lib/utils"
import {
    buildBlocks,
    buildPractice,
    buildVersion,
    computeSemanticPrimingSummary,
    drawVersion,
    getMaterial,
    isValidVersion,
    responseForKey,
    type SpmEndRecord,
    type SpmRecord,
    type SpmResponse,
    type SpmStimulus,
    type SpmSummary,
    type SpmTrial
} from "./semanticPrimingLogic"
import { PracticeBadge } from "./practice"
import { materialLangTagFor } from "./material/resolve"
import { TaskNode } from "./registry"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { SEMANTIC_PRIMING_TASK_VERSION, SPM_STRUCTURE, SPM_THRESHOLDS, SPM_TIMING, type SemanticPrimingSettings } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { useCoverPause } from "./useCoverPause"
import { MaterialLanguageNotice } from "@/components/tasks/MaterialLanguageNotice"

const TEST_TRIALS = SPM_STRUCTURE.BLOCKS * SPM_STRUCTURE.TRIALS_PER_BLOCK

// --- the run's material version ---------------------------------------------

const RUN_STORAGE_PREFIX = "classperiment.priming-run:"

function runStorageKey(): string | null {
    if (typeof window === "undefined") return null
    return `${RUN_STORAGE_PREFIX}${window.location.pathname}${window.location.search}`
}

// the version the server assigned (balanced across the class), else the one
// stored for this tab and page, else a new draw (storage may be blocked:
// then it lives in memory only)
function loadOrDrawVersion(assigned?: string): 1 | 2 {
    const key = runStorageKey()
    const assignedVersion = Number(assigned)
    if (assigned !== undefined && isValidVersion(assignedVersion)) {
        try {
            if (key) window.sessionStorage.setItem(key, String(assignedVersion))
        } catch {
            // blocked: keep it in memory
        }
        return assignedVersion
    }
    try {
        const stored = key ? Number(window.sessionStorage.getItem(key)) : NaN
        if (isValidVersion(stored)) return stored
    } catch {
        // unreadable: draw afresh
    }
    const version = drawVersion()
    try {
        if (key) window.sessionStorage.setItem(key, String(version))
    } catch {
        // blocked: keep it in memory
    }
    return version
}

function clearStoredVersion() {
    const key = runStorageKey()
    try {
        if (key) window.sessionStorage.removeItem(key)
    } catch {
        // nothing stored
    }
}

// --- shared pieces ------------------------------------------------------------

const KeyHint = ({ isTouchDevice }: { isTouchDevice: boolean }) => (
    <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 font-mono text-sm">
        <div className="flex items-center gap-2 rounded border border-border bg-background px-3 py-1">
            {!isTouchDevice && <kbd className="font-bold">F</kbd>}
            {isTouchDevice && <span className="text-xs text-muted-foreground">Left</span>}
            <span className="font-semibold">Word</span>
        </div>
        <div className="flex items-center gap-2 rounded border border-border bg-background px-3 py-1">
            {!isTouchDevice && <kbd className="font-bold">J</kbd>}
            {isTouchDevice && <span className="text-xs text-muted-foreground">Right</span>}
            <span className="font-semibold">Nonword</span>
        </div>
    </div>
)

// the strings of a trial: wide enough for the longest word at 320 px
const STIMULUS_CLASS = "text-[clamp(1.75rem,10vw,3.75rem)] font-semibold tracking-wide"

const InstructionsComp = () => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Word or Nonword?</h3>
            <p>You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.</p>
            <p>Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.</p>
            {isTouchDevice
                ? <p>Use the left button for Word and the right button for Nonword.</p>
                : <p>Place one finger on F for Word and one on J for Nonword.</p>}
            <KeyHint isTouchDevice={isTouchDevice} />
            {/* the task language (material registry; German pages name German) */}
            <MaterialLanguageNotice task="semantic_priming" />
            <p>First come 12 practice trials with feedback. Then 96 test trials follow.</p>
            <p className="mt-4 text-sm italic text-muted-foreground">Total trials: 96 in 3 blocks</p>
        </div>
    )
}

// A neutral example: a word, then a nonword (neither is in the material).
// A related pair here would give the point of the task away.
const PreviewComp = () => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <div className="flex items-center gap-3 text-2xl font-semibold">
                <span className="font-black">+</span>
                <span aria-hidden="true" className="text-base text-muted-foreground/60">→</span>
                <span className="text-muted-foreground">pillow</span>
                <span aria-hidden="true" className="text-base text-muted-foreground/60">→</span>
                <span>marpel</span>
            </div>
            <KeyHint isTouchDevice={isTouchDevice} />
        </div>
    )
}

// --- runner -------------------------------------------------------------------

type Phase =
    | "START"
    | "FIXATION"
    | "PRIME"
    | "TARGET"
    | "FEEDBACK"
    | "ITI"
    | "PAUSED"
    | "PRACTICE_PASSED"
    | "PRACTICE_FAILED"
    | "SKIPPED"
    | "BLOCK_PAUSE"
    | "THANKS"
    | "COMPLETE"

// screens with buttons: a click within SPM_TIMING.ARM_MS of their appearance
// does nothing (the second click of a double-click on the screen before)
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PAUSED", "PRACTICE_PASSED", "PRACTICE_FAILED", "BLOCK_PAUSE"])

// Rotated phone (useCoverPause): in these phases the trial at `index` is
// dropped without a record and starts again from its fixation. FEEDBACK and
// ITI hold: they follow the trial's record and the index moves on only at the
// end of the ITI (a restart there would record the trial twice). The screens
// with buttons wait; THANKS and SKIPPED run again in full.
const RESTART_PHASES: readonly Phase[] = ["FIXATION", "PRIME", "TARGET"]

type Feedback = { outcome: "correct" | "wrong" | "timeout"; isWord: boolean }

function feedbackText(feedback: Feedback): string {
    if (feedback.outcome === "correct") return "Correct"
    if (feedback.outcome === "timeout") return "Too slow"
    return feedback.isWord ? "Wrong – word" : "Wrong – nonword"
}

const RunnerComp = ({ assignment, onComplete }: { config: SemanticPrimingSettings; assignment?: Record<string, string>; onComplete: (records: SpmRecord[]) => void }) => {
    // v0.25: the words of the session's material language, else of the page's
    const locale = useMaterialLocale("semantic_priming")
    const isTouchDevice = useTouchDevice()
    const material = useMemo(() => getMaterial(locale), [locale])
    // LANG-8: the language of the prime and target words (English on a French page)
    const lang = materialLangTagFor("semantic_priming", locale)
    // assigned by the server or drawn once per run, kept for the tab (see loadOrDrawVersion)
    const [version] = useState<1 | 2>(() => loadOrDrawVersion(assignment?.version))

    const [phase, setPhase] = useState<Phase>("START")
    const [stage, setStage] = useState<"practice" | "test">("practice")
    const [stimuli, setStimuli] = useState<SpmStimulus[]>([])
    const [index, setIndex] = useState(0)
    const [practiceRound, setPracticeRound] = useState(0)
    const [feedback, setFeedback] = useState<Feedback | null>(null)

    const recordsRef = useRef<SpmRecord[]>([])
    const practiceCorrectRef = useRef<number[]>([])
    const practiceRoundsRef = useRef(0)
    // the phase as the event handlers must see it, at once
    const phaseRef = useRef<Phase>("START")
    // every presentation gets a number; a trial record is made once per number
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    const resumeRef = useRef<"same" | "next">("next")
    const armedAtRef = useRef(0)
    const primeShownAtRef = useRef(0)
    const shownAtRef = useRef(0)
    const startButtonRef = useRef<HTMLButtonElement>(null)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    // the first screen arms like the later ones; its button takes the focus
    // without scrolling the language note out of a short landscape screen
    useEffect(() => {
        armedAtRef.current = performance.now() + SPM_TIMING.ARM_MS
        startButtonRef.current?.focus({ preventScroll: true })
    }, [])

    const stimulus = stimuli[index]
    const block = stage === "test" ? Math.floor(index / SPM_STRUCTURE.TRIALS_PER_BLOCK) + 1 : 0
    const totalTrials = Math.max(1, practiceRound) * SPM_STRUCTURE.PRACTICE_TRIALS + TEST_TRIALS

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + SPM_TIMING.ARM_MS
        setPhase(next)
    }, [])

    const isArmed = () => performance.now() >= armedAtRef.current

    const finish = useCallback((skipped: boolean) => {
        const end: SpmEndRecord = {
            kind: "end",
            skipped,
            practiceRounds: practiceRoundsRef.current,
            practiceCorrect: practiceCorrectRef.current,
            version
        }
        recordsRef.current = [...recordsRef.current, end]
        clearStoredVersion()
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, version])

    const startTrial = useCallback((at: number) => {
        presentationRef.current += 1
        setIndex(at)
        go("FIXATION")
    }, [go])

    // the restart is a new presentation of the same trial: the dropped one
    // can never be recorded (answeredRef counts presentations)
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => startTrial(index))

    const startPractice = useCallback(() => {
        practiceRoundsRef.current += 1
        setPracticeRound(practiceRoundsRef.current)
        setStage("practice")
        setStimuli(buildPractice(material, practiceRoundsRef.current))
        startTrial(0)
    }, [material, startTrial])

    const startTest = useCallback(() => {
        setStage("test")
        setStimuli(buildBlocks(buildVersion(material, version)).flat())
        startTrial(0)
    }, [material, startTrial, version])

    // one presentation ends: by a response, the time limit, or a hidden page
    // (invalid: out of every count, and the run pauses)
    const finishTrial = useCallback((response: SpmResponse | null, options: { timeout?: boolean; invalid?: boolean } = {}) => {
        // covered: nothing is recorded, not even a void trial (the cover drops it)
        if (!stimulus || isPaused()) return
        if (answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current

        const invalid = options.invalid === true
        const targetShown = phaseRef.current === "TARGET"
        let answer = invalid ? null : response
        let rt = answer ? Math.round(performance.now() - shownAtRef.current) : null
        let timeout = !invalid && options.timeout === true
        // an answer after the limit (the timer fired late) is a timeout
        if (rt !== null && rt > SPM_TIMING.TARGET_LIMIT_MS) {
            answer = null
            rt = null
            timeout = true
        }
        const trial: SpmTrial = {
            trialIndex: recordsRef.current.length,
            block,
            isPractice: stage === "practice",
            practiceRound: stage === "practice" ? practiceRound : null,
            prime: stimulus.prime,
            target: stimulus.target,
            condition: stimulus.condition,
            isWord: stimulus.isWord,
            response: answer,
            correct: answer !== null && (answer === "word") === stimulus.isWord,
            rtMs: rt,
            timeout,
            premature: rt !== null && rt < SPM_THRESHOLDS.RT_MIN_MS,
            invalid,
            primeMs: targetShown || !invalid ? Math.round(shownAtRef.current - primeShownAtRef.current) : null,
            timestampIso: new Date().toISOString()
        }
        recordsRef.current = [...recordsRef.current, trial]
        const shown = recordsRef.current.filter((record) => !("kind" in record) && !record.invalid).length
        reportTaskProgress(shown, totalTrials)

        if (invalid) {
            // a practice pair comes again; a test target is never shown twice
            resumeRef.current = stage === "practice" ? "same" : "next"
            go("PAUSED")
            return
        }
        if (stage === "practice") {
            setFeedback({ outcome: trial.timeout ? "timeout" : trial.correct ? "correct" : "wrong", isWord: stimulus.isWord })
            go("FEEDBACK")
            return
        }
        go("ITI")
    }, [block, go, isPaused, practiceRound, stage, stimulus, totalTrials])

    const advance = useCallback(() => {
        const next = index + 1
        if (stage === "practice") {
            if (next < stimuli.length) {
                startTrial(next)
                return
            }
            const correct = recordsRef.current.filter((record) => !("kind" in record) && record.isPractice && record.practiceRound === practiceRound && record.correct).length
            practiceCorrectRef.current = [...practiceCorrectRef.current, correct]
            reportPracticeEnded()
            if (correct >= SPM_STRUCTURE.PRACTICE_PASS) go("PRACTICE_PASSED")
            else if (practiceRoundsRef.current < SPM_STRUCTURE.PRACTICE_ATTEMPTS) go("PRACTICE_FAILED")
            else go("SKIPPED")
            return
        }
        if (next >= stimuli.length) {
            go("THANKS")
            return
        }
        if (next % SPM_STRUCTURE.TRIALS_PER_BLOCK === 0) {
            setIndex(next)
            go("BLOCK_PAUSE")
            return
        }
        startTrial(next)
    }, [go, index, practiceRound, stage, startTrial, stimuli.length])

    const respond = useCallback((response: SpmResponse) => {
        if (phaseRef.current !== "TARGET" || isPaused()) return
        finishTrial(response)
    }, [finishTrial, isPaused])

    // F = word, J = nonword (the shared pad sends the same keys); only while
    // the target is on, nothing carries over from the prime
    useEffect(() => {
        const keydown = (event: KeyboardEvent) => {
            if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
            const response = responseForKey(event)
            if (!response || phaseRef.current !== "TARGET") return
            event.preventDefault()
            respond(response)
        }
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [respond])

    // a hidden page pauses the run; nothing is shown or timed while hidden.
    // Under the rotate cover the run is paused already and its trial dropped:
    // a page hidden meanwhile changes nothing (no void trial, no Continue)
    useEffect(() => {
        const onVisibility = () => {
            if (!document.hidden || isPaused()) return
            const current = phaseRef.current
            if (current === "FIXATION" || current === "PRIME" || current === "TARGET") {
                finishTrial(null, { invalid: true })
            } else if (current === "FEEDBACK" || current === "ITI") {
                resumeRef.current = "next"
                setFeedback(null)
                go("PAUSED")
            }
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [finishTrial, go, isPaused])

    const resume = useCallback(() => {
        if (!isArmed() || document.hidden) return
        if (resumeRef.current === "same") startTrial(index)
        else advance()
    }, [advance, index, startTrial])

    // The prime: stamped at its paint; the target replaces it once 200 ms
    // have passed, checked every frame one frame ahead (the state change
    // paints a frame later). The target's onset: stamped at its paint, again
    // at the start of the frame that paints it.
    useLayoutEffect(() => {
        // covered: no frame loop; the trial starts again from its fixation
        if (paused) return
        if (phase === "PRIME") {
            primeShownAtRef.current = performance.now()
            let previous = primeShownAtRef.current
            let frame = requestAnimationFrame(function check(now) {
                const frameMs = Math.min(50, Math.max(4, now - previous))
                previous = now
                if (document.hidden) {
                    finishTrial(null, { invalid: true })
                    return
                }
                if (performance.now() - primeShownAtRef.current + frameMs >= SPM_TIMING.PRIME_MS) {
                    go("TARGET")
                    return
                }
                frame = requestAnimationFrame(check)
            })
            return () => cancelAnimationFrame(frame)
        }
        if (phase === "TARGET") {
            shownAtRef.current = performance.now()
            const frame = requestAnimationFrame(() => {
                shownAtRef.current = performance.now()
            })
            return () => cancelAnimationFrame(frame)
        }
    }, [finishTrial, go, phase, paused])

    // the other timers of one trial
    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "FIXATION") {
            const timer = setTimeout(() => {
                // never a prime for a hidden page
                if (document.hidden) finishTrial(null, { invalid: true })
                else go("PRIME")
            }, SPM_TIMING.FIXATION_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "TARGET") {
            // the limit counts from the target's onset
            const timer = setTimeout(() => finishTrial(null, document.hidden ? { invalid: true } : { timeout: true }), Math.max(0, SPM_TIMING.TARGET_LIMIT_MS - (performance.now() - shownAtRef.current)))
            return () => clearTimeout(timer)
        }
        if (phase === "FEEDBACK") {
            const timer = setTimeout(() => {
                setFeedback(null)
                go("ITI")
            }, SPM_TIMING.PRACTICE_FEEDBACK_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "ITI") {
            const timer = setTimeout(advance, SPM_TIMING.ITI_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = setTimeout(() => finish(false), SPM_TIMING.THANKS_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "SKIPPED") {
            const timer = setTimeout(() => finish(true), SPM_TIMING.THANKS_MS)
            return () => clearTimeout(timer)
        }
    }, [advance, finish, finishTrial, go, phase, paused])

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

    if (phase === "COMPLETE") return null

    const inTrial = phase === "FIXATION" || phase === "PRIME" || phase === "TARGET" || phase === "FEEDBACK" || phase === "ITI"
    const trialNumber = index + 1

    return (
        <div
            className="flex w-full max-w-2xl flex-col items-center gap-4 [@media(max-height:480px)]:gap-2"
            data-spm-phase={phase}
            data-spm-stage={stage}
            data-spm-block={stage === "test" ? block : undefined}
            data-spm-trial={inTrial ? trialNumber : undefined}
            data-spm-condition={phase === "TARGET" ? stimulus?.condition : undefined}
            data-spm-target={phase === "TARGET" ? stimulus?.target : undefined}
            data-spm-prime={phase === "PRIME" ? stimulus?.prime : undefined}
        >
            {/* also through a pause: the frame keeps its practice label */}
            {stage === "practice" && (inTrial || phase === "PAUSED") && <PracticeBadge />}

            {inTrial && (
                <div role="status" className="text-sm font-medium text-muted-foreground">
                    {stage === "test"
                        ? <><span>Block </span>{block}<span> of 3</span><span> · </span><span>Trial </span>{trialNumber}<span> of 96</span></>
                        : <><span>Practice</span><span> · </span><span>Trial </span>{trialNumber}<span> of 12</span></>}
                </div>
            )}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center [@media(max-height:480px)]:gap-2">
                    <MaterialLanguageNotice task="semantic_priming" className="text-lg font-semibold [@media(max-height:480px)]:text-base" />
                    <p className="[@media(max-height:480px)]:text-sm">First come 12 practice trials with feedback. Then 96 test trials follow.</p>
                    <KeyHint isTouchDevice={isTouchDevice} />
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button ref={startButtonRef} size="lg" onClick={onStartPractice}>Start practice</Button>
                        <Button variant="outline" size="lg" onClick={onSkip}>Skip today</Button>
                    </div>
                </div>
            )}

            {inTrial && (
                <div className="flex min-h-[200px] w-full items-center justify-center rounded-3xl border border-border bg-background px-2 text-center [@media(max-height:480px)]:min-h-[140px]">
                    {phase === "FIXATION" && <span aria-hidden="true" className="text-5xl font-black">+</span>}
                    {(phase === "PRIME" || phase === "TARGET") && stimulus && (
                        <span aria-hidden="true" lang={lang} className={STIMULUS_CLASS}>{phase === "PRIME" ? stimulus.prime : stimulus.target}</span>
                    )}
                    {phase === "FEEDBACK" && feedback && (
                        <span className={cn("text-3xl font-bold", feedback.outcome === "correct" ? "text-success" : "text-destructive")}>{feedbackText(feedback)}</span>
                    )}
                </div>
            )}
            {inTrial && (
                <div role="status" aria-live="polite" className="sr-only">
                    {phase === "FEEDBACK" && feedback && <span>{feedbackText(feedback)}</span>}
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
                    <p className="text-lg font-semibold">The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.</p>
                    <Button autoFocus size="lg" onClick={onStartTest}>Start test</Button>
                </div>
            )}

            {phase === "PRACTICE_FAILED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-lg font-semibold">Please check the mapping: F / left means Word; J / right means Nonword.</p>
                    <KeyHint isTouchDevice={isTouchDevice} />
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button autoFocus size="lg" onClick={onStartPractice}>Repeat practice once</Button>
                        <Button variant="outline" size="lg" onClick={onSkip}>Skip today</Button>
                    </div>
                </div>
            )}

            {phase === "SKIPPED" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold">The task does not fit safely today. You can follow the class discussion.</p>
            )}

            {phase === "BLOCK_PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-lg font-semibold">Short break. Continue when you are ready.</p>
                    <Button autoFocus size="lg" onClick={onContinueBlock}>Continue</Button>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold">Done. Thank you.</p>
            )}
        </div>
    )
}

// --- summary ------------------------------------------------------------------

const SummaryComp = ({ summary }: { summary: SpmSummary }) => {
    const reason = summary.effectReason === "skipped"
        ? "run skipped"
        : summary.effectReason === "practiceFailed"
            ? "practice not passed"
            : summary.effectReason === "tooFewTrials"
                ? "too few usable responses"
                : summary.effectReason === "lowAccuracy"
                    ? "accuracy below 80 %"
                    : "unrelated − related"
    const accuracy = (value: number | null | undefined) => (typeof value === "number" ? `${value} %` : NO_VALUE)

    return (
        <div className="space-y-3">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Semantic priming</p>
            <SummaryGrid>
                <SummaryTile label="Priming effect" value={summary.primingEffect === null ? NO_VALUE : formatMetric(summary.primingEffect, "", { signed: true })} unit="ms" emphasis sub={reason} />
                <SummaryTile label="Related" value={formatMetric(summary.relatedRt)} unit="ms" sub={<><span>Accuracy:</span> {accuracy(summary.accRelated)}</>} />
                <SummaryTile label="Unrelated" value={formatMetric(summary.unrelatedRt)} unit="ms" sub={<><span>Accuracy:</span> {accuracy(summary.accUnrelated)}</>} />
                <SummaryTile label="Nonwords" value={typeof summary.accNonword === "number" ? summary.accNonword : NO_VALUE} unit="%" sub={<span>Accuracy</span>} />
                <SummaryTile
                    label="Overall accuracy"
                    value={typeof summary.accuracy === "number" ? summary.accuracy : NO_VALUE}
                    unit="%"
                    sub={<><span>Timeouts: </span>{typeof summary.timeoutCount === "number" ? summary.timeoutCount : NO_VALUE}</>}
                />
            </SummaryGrid>
        </div>
    )
}

export const semanticPrimingTask: TaskNode<SemanticPrimingSettings, SpmRecord, SpmSummary> = {
    taskName: "semantic_priming",
    taskVersion: SEMANTIC_PRIMING_TASK_VERSION,
    displayName: "Word or Nonword?",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeSemanticPrimingSummary(records),
    validateConfig: () => ({})
}
