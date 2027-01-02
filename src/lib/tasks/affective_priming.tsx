"use client"
// Affective / evaluative priming, shown to students as "Classifying words":
// two words in quick succession, the first (the prime) for 200 ms, then an
// empty word area for 100 ms, then the target, which the student classifies
// as positive or negative with F and J or the two side buttons. The key
// mapping (positive on the left or on the right) comes from the server,
// balanced across the class. 12 practice trials with feedback (at least 8
// correct in time, else one repeat), then 3 sections of 32 trials with a
// pause after 32 and 64. Material: affectivePrimingMaterials.ts; trial
// lists and scoring: affectivePrimingLogic.ts; timings: taskMetadata.ts
// (AFP_TIMING, AFP_STRUCTURE, AFP_THRESHOLDS).
//
// A hidden page, a window without focus or keys and side buttons both used
// within one trial (from the fixation to the answer) make the trial
// technically invalid and pause the run; after Continue the next planned
// trial follows, nothing is repeated. A prime or blank phase measured more
// than 50 ms off its plan makes the trial technically invalid without a
// pause. Presses before the target are ignored and counted; a held key never
// answers. The order of the trials is drawn once per run from a seed kept
// for the tab, so a reload rebuilds the same order.
//
// A phone turned to portrait (v0.25.0, useCoverPause.ts) is none of these
// interruptions: the trial on screen is dropped without a record (no
// technical trial), nothing runs while the phone is upright, and once it is
// back in landscape the same trial starts again from its fixation.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"

import { Button } from "@/components/ui/button"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { cn } from "@/lib/utils"
import {
    buildRunPlan,
    computeAffectivePrimingSummary,
    countsAsPracticeCorrect,
    drawKeyMapping,
    isAfpEndRecord,
    isKeyMapping,
    sideForKey,
    sideForValence,
    valenceForSide,
    type AfpEndRecord,
    type AfpItem,
    type AfpRecord,
    type AfpSide,
    type AfpSummary,
    type AfpTrial
} from "./affectivePrimingLogic"
import { afpMaterialFor } from "./affectivePrimingMaterials"
import { materialLangTag } from "./material/resolve"
import { PracticeBadge } from "./practice"
import { TaskNode } from "./registry"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import { AFFECTIVE_PRIMING_TASK_VERSION, AFP_STRUCTURE, AFP_TIMING, type AffectivePrimingSettings, type AfpKeyMapping } from "./taskMetadata"
import { reportPracticeEnded } from "./taskPractice"
import { reportTaskProgress } from "./taskProgress"
import { drawSeed, isSeed } from "./taskSequence"
import { checkPhaseTiming, type PhaseSpec } from "./trialPhases"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { useTrialPhases } from "./useTrialPhases"
import { isTaskCovered } from "./taskCover"
import { useCoverPause } from "./useCoverPause"
import { MaterialLanguageNotice } from "@/components/tasks/MaterialLanguageNotice"

// --- the run's order --------------------------------------------------------

const RUN_STORAGE_PREFIX = "classperiment.affective-run:"

function runStorageKey(): string | null {
    if (typeof window === "undefined") return null
    return `${RUN_STORAGE_PREFIX}${window.location.pathname}${window.location.search}`
}

// the seed stored for this tab and page, else a new one (storage may be
// blocked: then it lives in memory only)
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

// --- shared pieces ------------------------------------------------------------

type TrialStep = "fixation" | "prime" | "blank" | "target"

const TRIAL_PHASES: readonly PhaseSpec<TrialStep>[] = [
    { id: "fixation", durationMs: AFP_TIMING.FIXATION_MS },
    { id: "prime", durationMs: AFP_TIMING.PRIME_MS },
    { id: "blank", durationMs: AFP_TIMING.BLANK_MS },
    { id: "target", durationMs: null }
]

// The mapping sentence of the specification; never colour alone
const MappingSentence = ({ mapping, className }: { mapping: AfpKeyMapping; className?: string }) => (
    <p className={cn("text-lg font-semibold [@media(max-height:480px)]:text-base", className)} data-afp-mapping-sentence={mapping}>
        {mapping === "positiveLeft"
            ? "F / left means positive; J / right means negative."
            : "F / left means negative; J / right means positive."}
    </p>
)

const KeyHint = ({ mapping, isTouchDevice }: { mapping: AfpKeyMapping; isTouchDevice: boolean }) => {
    const leftPositive = sideForValence("positive", mapping) === "F"
    return (
        <div className="flex justify-center gap-6 font-mono text-sm">
            <div className="flex items-center gap-2 rounded border border-border bg-background px-3 py-1">
                {!isTouchDevice && <kbd className="font-bold">F</kbd>}
                {isTouchDevice && <span className="text-xs text-muted-foreground">Left</span>}
                <span className="font-semibold">{leftPositive ? "Positive" : "Negative"}</span>
            </div>
            <div className="flex items-center gap-2 rounded border border-border bg-background px-3 py-1">
                {!isTouchDevice && <kbd className="font-bold">J</kbd>}
                {isTouchDevice && <span className="text-xs text-muted-foreground">Right</span>}
                <span className="font-semibold">{leftPositive ? "Negative" : "Positive"}</span>
            </div>
        </div>
    )
}

// a category beside the word area (devices without the side buttons)
const CategoryLabel = ({ side, mapping }: { side: AfpSide; mapping: AfpKeyMapping }) => (
    <div className="flex min-w-[64px] flex-1 flex-col items-center justify-center rounded-2xl border border-border/80 bg-card px-2 text-center" data-afp-label={side}>
        <kbd className="font-mono text-sm font-bold text-muted-foreground">{side}</kbd>
        <span className="mt-1 text-base font-semibold text-foreground">{valenceForSide(side, mapping) === "positive" ? "Positive" : "Negative"}</span>
    </div>
)

// every word in one font, size and colour; fixed pixel sizes that never follow the window
const WORD_CLASS = "text-[40px] font-semibold leading-none text-foreground"

const InstructionsComp = () => {
    // the word set of the page's language (en, fr, es, it, pt, el, pl, tr, zh, ja, ar, fa, he, hu), else the German one (de-1)
    const material = afpMaterialFor(useMaterialLocale("affective_priming"))
    return (
        <div className="space-y-4">
            <h3 className="border-b pb-2 text-lg font-bold">Classifying words</h3>
            <p>You will see two words in quick succession. Classify the second word as positive or negative as quickly and accurately as possible. Ignore the first word.</p>
            <p>Use the keys F and J or, on a touch screen, the two side buttons. Your response keys stay the same throughout.</p>
            <p>You will practise before three short sections. In a classroom session, the explanation and results appear after the instructor releases them.</p>
            {/* the practice words, marked with the material's language for screen readers */}
            <p>Example: <span lang={materialLangTag(material.language)}>{material.practice.targets.positive[0]}</span> = positive, <span lang={materialLangTag(material.language)}>{material.practice.targets.negative[0]}</span> = negative.</p>
            <MaterialLanguageNotice task="affective_priming" />
            <p className="mt-4 text-sm italic text-muted-foreground">Total trials: 12 practice trials, then 96 in 3 sections</p>
        </div>
    )
}

// The two practice examples with their category; never a prime-target pair
// and never a main word, and no side (the mapping comes at the start)
const PreviewComp = () => {
    const material = afpMaterialFor(useMaterialLocale("affective_priming"))
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <div className="flex items-center gap-3">
                <span lang={materialLangTag(material.language)} className="text-2xl font-semibold">{material.practice.targets.positive[0]}</span>
                <span aria-hidden="true" className="text-base text-muted-foreground/60">→</span>
                <span className="text-base font-semibold text-muted-foreground">positive</span>
            </div>
            <div className="flex items-center gap-3">
                <span lang={materialLangTag(material.language)} className="text-2xl font-semibold">{material.practice.targets.negative[0]}</span>
                <span aria-hidden="true" className="text-base text-muted-foreground/60">→</span>
                <span className="text-base font-semibold text-muted-foreground">negative</span>
            </div>
        </div>
    )
}

// --- runner -------------------------------------------------------------------

type Phase =
    | "START"
    | "TRIAL"
    | "FEEDBACK"
    | "ITI"
    | "PAUSED"
    | "PRACTICE_PASSED"
    | "PRACTICE_FAILED"
    | "PRACTICE_END"
    | "SECTION_PAUSE"
    | "THANKS"
    | "COMPLETE"

// screens with buttons: a click within AFP_TIMING.ARM_MS of their appearance
// does nothing (the second click of a double-click on the screen before)
const ARMED_PHASES: ReadonlySet<Phase> = new Set<Phase>(["START", "PAUSED", "PRACTICE_PASSED", "PRACTICE_FAILED", "PRACTICE_END", "SECTION_PAUSE"])

// Rotated phone (useCoverPause): a trial on screen (fixation, prime, blank,
// target) is dropped and starts again. FEEDBACK and ITI hold: they follow the
// trial's record and the index moves on only at the end of the ITI (a restart
// there would record the trial twice). The screens with buttons wait; THANKS
// runs again in full.
const RESTART_PHASES: readonly Phase[] = ["TRIAL"]

type Feedback = "correct" | "other" | "slow"
type Interruption = "hidden" | "blur" | "inputChange"
type TrialEnd = { side: AfpSide; mode: "key" | "rail" } | { timeout: true } | { technical: Interruption }

const RunnerComp = ({ assignment, onComplete }: { config: AffectivePrimingSettings; assignment?: Record<string, string>; onComplete: (records: AfpRecord[]) => void }) => {
    const locale = useLocale()
    const isTouchDevice = useTouchDevice()
    // assigned by the server (balanced), drawn on /try; kept for the run
    const [keyMapping] = useState<AfpKeyMapping>(() => (isKeyMapping(assignment?.keyMapping) ? assignment.keyMapping : drawKeyMapping()))
    // the word set of the session's material language, else of the page's
    // language (v0.25), frozen for the run (its version is recorded)
    const materialLocale = useMaterialLocale("affective_priming")
    const [material] = useState(() => afpMaterialFor(materialLocale))
    // the whole order of the run, from one seed kept for the tab
    const [seed] = useState(loadOrDrawSeed)
    const plan = useMemo(() => buildRunPlan(seed, material), [seed, material])
    const mainItems = useMemo(() => plan.sections.flat(), [plan])
    const { phase: step, start: startSteps, stop: stopSteps, onsets: stepOnsets } = useTrialPhases(TRIAL_PHASES)
    const keyGuard = useKeyPressGuard()

    const [phase, setPhase] = useState<Phase>("START")
    const [stage, setStage] = useState<"practice" | "main">("practice")
    const [practiceRound, setPracticeRound] = useState(0)
    const [index, setIndex] = useState(0)
    const [mainDone, setMainDone] = useState(0)
    const [feedback, setFeedback] = useState<Feedback | null>(null)
    const [pauseReason, setPauseReason] = useState<"interrupted" | "inputChange">("interrupted")

    const recordsRef = useRef<AfpRecord[]>([])
    const practiceCorrectRef = useRef<number[]>([])
    const practiceRoundsRef = useRef(0)
    // the phase and step as the event handlers must see them, at once
    const phaseRef = useRef<Phase>("START")
    const stepRef = useRef<TrialStep | null>(null)
    // every presentation gets a number; a trial record is made once per number
    const presentationRef = useRef(0)
    const answeredRef = useRef(0)
    // the stage of the run as startTrial must see it, at once
    const stageRef = useRef<"practice" | "main">("practice")
    // what is on screen, set in the same step as the presentation number: an
    // interruption before React commits the new index still records the
    // item shown, not the one before it
    const presentedRef = useRef<{ item: AfpItem; index: number; stage: "practice" | "main"; practiceRound: number } | null>(null)
    // presses before the target and the input modes seen in the trial
    const trialInputRef = useRef<{ early: number; modes: Set<"key" | "rail"> }>({ early: 0, modes: new Set() })
    const armedAtRef = useRef(0)
    const startButtonRef = useRef<HTMLButtonElement>(null)
    const onCompleteRef = useRef(onComplete)
    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])
    useLayoutEffect(() => {
        stepRef.current = step
    }, [step])
    // the first screen arms like the later ones; its button takes the focus
    useEffect(() => {
        armedAtRef.current = performance.now() + AFP_TIMING.ARM_MS
        startButtonRef.current?.focus({ preventScroll: true })
    }, [])

    const items = stage === "practice" ? plan.practice[Math.max(0, practiceRound - 1)] ?? [] : mainItems
    const current = items[index]
    const section = stage === "main" ? Math.floor(index / AFP_STRUCTURE.TRIALS_PER_SECTION) + 1 : 0

    const go = useCallback((next: Phase) => {
        phaseRef.current = next
        if (ARMED_PHASES.has(next)) armedAtRef.current = performance.now() + AFP_TIMING.ARM_MS
        setPhase(next)
    }, [])

    const isArmed = () => performance.now() >= armedAtRef.current

    const finish = useCallback(() => {
        const end: AfpEndRecord = {
            kind: "end",
            practiceRounds: practiceRoundsRef.current,
            practiceCorrect: practiceCorrectRef.current,
            keyMapping,
            orderSeed: seed,
            materialVersion: material.version,
            uiLanguage: locale
        }
        recordsRef.current = [...recordsRef.current, end]
        clearStoredSeed()
        go("COMPLETE")
        onCompleteRef.current(recordsRef.current)
    }, [go, keyMapping, locale, material, seed])

    const startTrial = useCallback((at: number) => {
        const trialStage = stageRef.current
        const round = practiceRoundsRef.current
        const list = trialStage === "practice" ? plan.practice[Math.max(0, round - 1)] ?? [] : mainItems
        const item = list[at]
        presentationRef.current += 1
        presentedRef.current = item ? { item, index: at, stage: trialStage, practiceRound: round } : null
        trialInputRef.current = { early: 0, modes: new Set() }
        setIndex(at)
        setFeedback(null)
        go("TRIAL")
        startSteps()
    }, [go, mainItems, plan, startSteps])

    // On cover the steps stop at once (nothing runs under the cover; the
    // phase stays TRIAL, so the uncover restarts too); on uncover the same
    // trial starts again from its fixation as a new presentation, so the
    // dropped one can never be recorded (answeredRef counts presentations)
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => {
        stopSteps()
        if (!isTaskCovered()) startTrial(index)
    })

    const startPractice = useCallback(() => {
        practiceRoundsRef.current += 1
        stageRef.current = "practice"
        setPracticeRound(practiceRoundsRef.current)
        setStage("practice")
        startTrial(0)
    }, [startTrial])

    const startMain = useCallback(() => {
        stageRef.current = "main"
        setStage("main")
        setMainDone(0)
        reportTaskProgress(0, AFP_STRUCTURE.MAIN_TRIALS)
        startTrial(0)
    }, [startTrial])

    // one presentation ends: by an answer, the time limit, or an interruption
    // (technically invalid, and the run pauses)
    const finishTrial = useCallback((end: TrialEnd) => {
        const presented = presentedRef.current
        // covered: nothing is recorded, not even a technical trial (the cover drops it)
        if (!presented || isPaused()) return
        if (answeredRef.current === presentationRef.current) return
        answeredRef.current = presentationRef.current
        const { item, index: at, stage: trialStage, practiceRound: round } = presented

        const now = performance.now()
        const onsets = stepOnsets()
        stopSteps()
        const timing = checkPhaseTiming(TRIAL_PHASES, onsets, ["prime", "blank"], AFP_TIMING.TIMING_TOLERANCE_MS)
        const interruption = "technical" in end ? end.technical : null
        let side: AfpSide | null = "side" in end ? end.side : null
        let rt = side !== null && typeof onsets.target === "number" ? Math.round(now - onsets.target) : null
        let timeout = "timeout" in end
        // an answer after the limit (the timer fired late) is a timeout
        if (rt !== null && rt > AFP_TIMING.TARGET_LIMIT_MS) {
            side = null
            rt = null
            timeout = true
        }
        const response = interruption === null && side !== null ? valenceForSide(side, keyMapping) : null
        const reachedTarget = typeof onsets.target === "number"
        const trial: AfpTrial = {
            ...item,
            trialIndex: recordsRef.current.length,
            section: trialStage === "main" ? Math.floor(at / AFP_STRUCTURE.TRIALS_PER_SECTION) + 1 : 0,
            isPractice: trialStage === "practice",
            practiceRound: trialStage === "practice" ? round : null,
            position: trialStage === "main" ? (at % AFP_STRUCTURE.TRIALS_PER_SECTION) + 1 : at + 1,
            side: interruption === null ? side : null,
            response,
            correct: response !== null && response === item.targetValence,
            rtMs: interruption === null ? rt : null,
            timeout: interruption === null && timeout,
            technical: interruption ?? (reachedTarget && !timing.withinTolerance ? "timing" : null),
            inputMode: "mode" in end ? end.mode : null,
            earlyPresses: trialInputRef.current.early,
            primeMs: timing.measured.prime ?? null,
            blankMs: timing.measured.blank ?? null,
            timestampIso: new Date().toISOString()
        }
        recordsRef.current = [...recordsRef.current, trial]
        if (trialStage === "main") {
            const done = recordsRef.current.filter((record) => !isAfpEndRecord(record) && !record.isPractice).length
            setMainDone(done)
            reportTaskProgress(done, AFP_STRUCTURE.MAIN_TRIALS)
        }

        if (interruption !== null) {
            setPauseReason(interruption === "inputChange" ? "inputChange" : "interrupted")
            go("PAUSED")
            return
        }
        if (trialStage === "practice") {
            setFeedback(trial.timeout ? "slow" : trial.correct ? "correct" : "other")
            go("FEEDBACK")
            return
        }
        go("ITI")
    }, [go, isPaused, keyMapping, stepOnsets, stopSteps])

    const advance = useCallback(() => {
        const next = index + 1
        if (stage === "practice") {
            if (next < items.length) {
                startTrial(next)
                return
            }
            const correct = recordsRef.current.filter((record): record is AfpTrial => !isAfpEndRecord(record) && record.isPractice && record.practiceRound === practiceRound && countsAsPracticeCorrect(record)).length
            practiceCorrectRef.current = [...practiceCorrectRef.current, correct]
            reportPracticeEnded()
            if (correct >= AFP_STRUCTURE.PRACTICE_PASS) go("PRACTICE_PASSED")
            else if (practiceRoundsRef.current < AFP_STRUCTURE.PRACTICE_ATTEMPTS) go("PRACTICE_FAILED")
            else go("PRACTICE_END")
            return
        }
        if (next >= mainItems.length) {
            go("THANKS")
            return
        }
        if (next % AFP_STRUCTURE.TRIALS_PER_SECTION === 0) {
            setIndex(next)
            go("SECTION_PAUSE")
            return
        }
        startTrial(next)
    }, [go, index, items.length, mainItems.length, practiceRound, stage, startTrial])

    // F and J (the shared pad sends the same keys). Only a new press answers,
    // and only once the target is on; earlier presses are counted. Keys and
    // side buttons both within one trial make it technically invalid.
    useEffect(() => {
        const keydown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            const fresh = keyGuard.keyDown(event)
            const side = sideForKey(event)
            if (!side || phaseRef.current !== "TRIAL") return
            event.preventDefault()
            // covered: no answer, no early press, no input mode is counted
            if (isPaused() || answeredRef.current === presentationRef.current) return
            const mode = event.isTrusted ? "key" : "rail"
            const input = trialInputRef.current
            input.modes.add(mode)
            if (input.modes.size > 1) {
                finishTrial({ technical: "inputChange" })
                return
            }
            if (!fresh) return
            if (stepRef.current !== "target") {
                input.early += 1
                return
            }
            finishTrial({ side, mode })
        }
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [finishTrial, isPaused, keyGuard])

    // a hidden page or a window without focus: the trial on screen is void
    // and the run pauses; between trials it only pauses. Under the rotate
    // cover the run is paused already and its trial dropped: an
    // interruption meanwhile changes nothing (no technical trial, no Continue)
    useEffect(() => {
        const interrupt = (reason: "hidden" | "blur") => {
            if (isPaused()) return
            const now = phaseRef.current
            if (now === "TRIAL") {
                finishTrial({ technical: reason })
            } else if (now === "FEEDBACK" || now === "ITI") {
                setFeedback(null)
                setPauseReason("interrupted")
                go("PAUSED")
            }
        }
        const onVisibility = () => {
            if (document.hidden) interrupt("hidden")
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
    }, [finishTrial, go, isPaused])

    // the time limit counts from the target's measured onset
    useEffect(() => {
        if (phase !== "TRIAL" || step !== "target" || paused) return
        let timer = 0
        const arm = () => {
            const onset = stepOnsets().target
            const elapsed = typeof onset === "number" ? performance.now() - onset : AFP_TIMING.TARGET_LIMIT_MS
            if (elapsed >= AFP_TIMING.TARGET_LIMIT_MS) {
                finishTrial(document.hidden ? { technical: "hidden" } : { timeout: true })
                return
            }
            timer = window.setTimeout(arm, AFP_TIMING.TARGET_LIMIT_MS - elapsed)
        }
        arm()
        return () => window.clearTimeout(timer)
    }, [finishTrial, phase, paused, step, stepOnsets])

    // the timers between trials
    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "FEEDBACK") {
            const timer = setTimeout(() => {
                // paused meanwhile (the cleanup comes only after the next render)
                if (phaseRef.current !== "FEEDBACK") return
                setFeedback(null)
                go("ITI")
            }, AFP_TIMING.PRACTICE_FEEDBACK_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "ITI") {
            // 500 ms from the answer; in practice the feedback took the first 300
            const timer = setTimeout(() => {
                if (phaseRef.current !== "ITI") return
                advance()
            }, stage === "practice" ? AFP_TIMING.ITI_MS - AFP_TIMING.PRACTICE_FEEDBACK_MS : AFP_TIMING.ITI_MS)
            return () => clearTimeout(timer)
        }
        if (phase === "THANKS") {
            const timer = setTimeout(finish, AFP_TIMING.THANKS_MS)
            return () => clearTimeout(timer)
        }
    }, [advance, finish, go, paused, phase, stage])

    // the buttons of the screens between trials
    const onStartPractice = () => {
        if (isArmed()) startPractice()
    }
    const onStartMain = () => {
        if (isArmed()) startMain()
    }
    const onContinueSection = () => {
        if (isArmed()) startTrial(index)
    }
    const onResume = () => {
        if (!isArmed() || document.hidden) return
        advance()
    }
    const onPracticeEnd = () => {
        if (isArmed()) finish()
    }

    if (phase === "COMPLETE") return null

    const inTrial = phase === "TRIAL" || phase === "FEEDBACK" || phase === "ITI"
    const word = phase === "TRIAL" && current ? (step === "prime" ? current.prime : step === "target" ? current.target : null) : null

    return (
        <div
            className="flex w-full max-w-2xl flex-col items-center gap-4 [@media(max-height:480px)]:gap-2"
            data-afp-phase={phase}
            data-afp-step={phase === "TRIAL" ? step ?? undefined : undefined}
            data-afp-stage={stage}
            data-afp-mapping={keyMapping}
            data-afp-section={stage === "main" ? section : undefined}
            data-afp-trial={inTrial ? index + 1 : undefined}
            data-afp-round={stage === "practice" && practiceRound > 0 ? practiceRound : undefined}
            data-afp-main-done={stage === "main" ? mainDone : undefined}
            data-afp-cell={phase === "TRIAL" && step === "target" ? current?.cell : undefined}
            data-afp-target-valence={phase === "TRIAL" && step === "target" ? current?.targetValence : undefined}
        >
            {/* also through a pause: the frame keeps its practice label */}
            {stage === "practice" && (inTrial || phase === "PAUSED") && <PracticeBadge />}

            {inTrial && (
                <div role="status" className="text-sm font-medium text-muted-foreground" data-afp-progress="">
                    {stage === "main"
                        ? <><span>Section </span>{section}<span> of 3</span><span> · </span>{mainDone}<span> of 96 done</span></>
                        : <><span>Practice</span><span> · </span><span>Trial </span>{index + 1}<span> of 12</span></>}
                </div>
            )}

            {phase === "START" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center [@media(max-height:480px)]:gap-2">
                    <MaterialLanguageNotice task="affective_priming" className="[@media(max-height:480px)]:text-sm" />
                    <MappingSentence mapping={keyMapping} />
                    <KeyHint mapping={keyMapping} isTouchDevice={isTouchDevice} />
                    <p className="[@media(max-height:480px)]:text-sm">First 12 practice trials with feedback, then three sections of 32 trials.</p>
                    <Button ref={startButtonRef} size="lg" onClick={onStartPractice}>Start practice</Button>
                </div>
            )}

            {inTrial && (
                <div className="flex w-full max-w-[640px] items-stretch justify-center gap-3" data-afp-stage-area="">
                    {/* the categories stay on both sides; on touch devices the side buttons are them */}
                    {!isTouchDevice && <CategoryLabel side="F" mapping={keyMapping} />}
                    <div className="flex h-[160px] w-[300px] shrink-0 items-center justify-center rounded-3xl border border-border bg-background px-2 text-center [@media(max-height:480px)]:h-[140px]">
                        {phase === "TRIAL" && step === "fixation" && <span aria-hidden="true" className="text-[40px] font-black leading-none">+</span>}
                        {word !== null && <span aria-hidden="true" lang={materialLangTag(material.language)} className={WORD_CLASS} data-afp-word="">{word}</span>}
                        {phase === "FEEDBACK" && feedback && (
                            <span className={cn("text-[24px] font-bold leading-tight", feedback === "correct" ? "text-success" : "text-destructive")}>
                                {feedback === "correct" ? "Correct" : feedback === "other" ? "Other category" : "Please answer faster"}
                            </span>
                        )}
                    </div>
                    {!isTouchDevice && <CategoryLabel side="J" mapping={keyMapping} />}
                </div>
            )}
            {inTrial && (
                <div role="status" aria-live="polite" className="sr-only">
                    {phase === "FEEDBACK" && feedback && <span>{feedback === "correct" ? "Correct" : feedback === "other" ? "Other category" : "Please answer faster"}</span>}
                </div>
            )}

            {phase === "PAUSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p role="status" className="text-lg font-semibold">
                        {pauseReason === "inputChange"
                            ? "The task paused: please use either the keys or the side buttons within a trial. Continue when you are ready."
                            : "The task paused because the page was in the background or not in focus. Continue when you are ready."}
                    </p>
                    <Button autoFocus size="lg" onClick={onResume}>Continue</Button>
                </div>
            )}

            {phase === "PRACTICE_PASSED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-lg font-semibold">The practice is over. In the sections there is no feedback after individual answers. The mapping stays the same.</p>
                    <MappingSentence mapping={keyMapping} className="text-base" />
                    <Button autoFocus size="lg" onClick={onStartMain}>Section 1 of 3 – Start</Button>
                </div>
            )}

            {phase === "PRACTICE_FAILED" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-lg font-semibold">Please check the mapping once more.</p>
                    <MappingSentence mapping={keyMapping} className="text-base" />
                    <KeyHint mapping={keyMapping} isTouchDevice={isTouchDevice} />
                    <Button autoFocus size="lg" onClick={onStartPractice}>Repeat practice</Button>
                </div>
            )}

            {phase === "PRACTICE_END" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p role="status" className="text-lg font-semibold">The mapping was not yet secure enough during the practice, so the task ends here without the main part. Your participation is counted.</p>
                    <Button autoFocus size="lg" onClick={onPracticeEnd}>Continue</Button>
                </div>
            )}

            {phase === "SECTION_PAUSE" && (
                <div className="flex max-w-xl flex-col items-center gap-4 text-center">
                    <p className="text-lg font-semibold">
                        {section === 2 ? "Pause – continue with section 2 of 3" : "Pause – continue with section 3 of 3"}
                    </p>
                    <Button autoFocus size="lg" onClick={onContinueSection}>Continue</Button>
                </div>
            )}

            {phase === "THANKS" && (
                <p role="status" className="max-w-xl text-center text-lg font-semibold">Done. Thank you.</p>
            )}
        </div>
    )
}

// --- summary ------------------------------------------------------------------

type CellPrefix = "pp" | "nn" | "pn" | "np"

// one number of a cell from the summary (ppRt, ppUsable, ...)
function cellNumber(summary: AfpSummary, prefix: CellPrefix, field: "Rt" | "Technical" | "Timeout" | "Fast" | "Error" | "Usable" | "Correct"): number | null {
    const value = (summary as unknown as Record<string, unknown>)[`${prefix}${field}`]
    return typeof value === "number" && Number.isFinite(value) ? value : null
}

// the technically valid trials of a cell: the accuracy's denominator
function validOf(summary: AfpSummary, prefix: CellPrefix): number {
    return (["Timeout", "Fast", "Error", "Usable"] as const).reduce((sum, field) => sum + (cellNumber(summary, prefix, field) ?? 0), 0)
}

const CellRow = ({ summary, prefix, children }: { summary: AfpSummary; prefix: CellPrefix; children: React.ReactNode }) => {
    const median = cellNumber(summary, prefix, "Rt")
    const count = (field: "Technical" | "Timeout" | "Fast" | "Error" | "Usable" | "Correct") => cellNumber(summary, prefix, field) ?? NO_VALUE
    return (
        <tr className="border-b border-border/60" data-afp-cell-row={prefix}>
            <th scope="row" className="py-1.5 pr-3 text-left font-semibold">{children}</th>
            <td className="py-1.5 pr-3 tabular-nums">{formatMetric(median)}{typeof median === "number" ? " ms" : ""}</td>
            <td className="py-1.5 pr-3 tabular-nums">{count("Correct")} / {validOf(summary, prefix)}</td>
            <td className="py-1.5 pr-3 tabular-nums">{count("Usable")}</td>
            <td className="py-1.5 pr-3 tabular-nums">{count("Error")}</td>
            <td className="py-1.5 pr-3 tabular-nums">{count("Timeout")}</td>
            <td className="py-1.5 pr-3 tabular-nums">{count("Fast")}</td>
            <td className="py-1.5 tabular-nums">{count("Technical")}</td>
        </tr>
    )
}

const SummaryComp = ({ summary }: { summary: AfpSummary }) => {
    const valid = typeof summary.primingEffect === "number"
    const reason = summary.effectReason === "practiceFailed"
        ? "practice not passed: no main part"
        : summary.effectReason === "incomplete"
            ? "not all 96 trials completed"
            : summary.effectReason === "tooFewTrials"
                ? "fewer than 12 usable answers in a condition"
                : "mismatching minus matching"

    return (
        <div className="space-y-4">
            {/* the task's real name, held back until the result */}
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Affective / evaluative priming</p>
            {valid ? (
                <p className="text-sm leading-relaxed text-foreground/85" data-afp-personal="valid">
                    <span>Your observed difference is</span>{" "}<strong className="tabular-nums">{formatMetric(summary.primingEffect, "", { signed: true })} ms</strong><span>: mismatching minus matching word pairs.</span>{" "}
                    <span>This describes this run. A single run does not show a stable trait of yours.</span>
                </p>
            ) : (
                <p className="text-sm leading-relaxed text-foreground/85" data-afp-personal="missing">For your run, there are not enough valid answers in at least one condition. Your participation is counted in the progress.</p>
            )}
            <SummaryGrid>
                <SummaryTile label="Difference" value={summary.primingEffect === null ? NO_VALUE : formatMetric(summary.primingEffect, "", { signed: true })} unit="ms" emphasis sub={reason} />
                <SummaryTile label="Evaluation matches" value={formatMetric(summary.matchRt)} unit="ms" sub="mean of two medians" />
                <SummaryTile label="Evaluation does not match" value={formatMetric(summary.mismatchRt)} unit="ms" sub="mean of two medians" />
                <SummaryTile label="Accuracy" value={typeof summary.accuracy === "number" ? summary.accuracy : NO_VALUE} unit="%" sub="all valid trials" />
            </SummaryGrid>
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm" data-afp-cells="">
                    <thead>
                        <tr className="border-b border-border/80 text-left text-xs text-muted-foreground">
                            <th scope="col" className="py-1.5 pr-3 font-medium">First word → second word</th>
                            <th scope="col" className="py-1.5 pr-3 font-medium">Median</th>
                            <th scope="col" className="py-1.5 pr-3 font-medium">Correct / valid</th>
                            <th scope="col" className="py-1.5 pr-3 font-medium">Usable</th>
                            <th scope="col" className="py-1.5 pr-3 font-medium">Errors</th>
                            <th scope="col" className="py-1.5 pr-3 font-medium">Timeouts</th>
                            <th scope="col" className="py-1.5 pr-3 font-medium">Under 200 ms</th>
                            <th scope="col" className="py-1.5 font-medium">Technical</th>
                        </tr>
                    </thead>
                    <tbody>
                        <CellRow summary={summary} prefix="pp">positive → positive</CellRow>
                        <CellRow summary={summary} prefix="nn">negative → negative</CellRow>
                        <CellRow summary={summary} prefix="pn">positive → negative</CellRow>
                        <CellRow summary={summary} prefix="np">negative → positive</CellRow>
                    </tbody>
                </table>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
                <span>Usable: correct answers from 200 to 1800 ms in valid trials; at least 12 per condition are needed.</span>{" "}
                <span>Presses before the second word:</span> {summary.earlyPresses}<span>.</span>
            </p>
        </div>
    )
}

export const affectivePrimingTask: TaskNode<AffectivePrimingSettings, AfpRecord, AfpSummary> = {
    taskName: "affective_priming",
    taskVersion: AFFECTIVE_PRIMING_TASK_VERSION,
    displayName: "Classifying words",
    defaultConfig: {},
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (records) => computeAffectivePrimingSummary(records),
    validateConfig: () => ({})
}
