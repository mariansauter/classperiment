"use client"
// Posner cueing (posner_cueing), shown as "Spatial Attention (Posner
// Cueing)": two boxes left and right of a fixation cross, a peripheral
// flash (the cue) in one box or in both, then the target in one box. 1.1
// (v0.18.20): the target is a triangle pointing up or down, and the student
// answers its direction (F up, J down, or the two side buttons on a phone),
// never its location, so the cue cannot prime the response; the cue-target
// SOA and the share of valid directional cues are settings. The deck, the
// records and the scoring live in posnerCueingLogic.ts; the timing and the
// settings in taskMetadata.ts (POSNER_TIMING, PosnerCueingSettings).
// v0.25.0: a turned phone pauses the run (useCoverPause.ts).
// 1.2 (v0.29.0): the setting cueType. The peripheral flash (the default)
// renders exactly as 1.1. The central arrow takes the place of the cross at
// the cue's onset and stays until the answer (no flash, no neutral trial);
// the target follows the arrow's onset after the SOA. The arrow is a shape
// (SVG), not a font glyph, so it looks the same on every device.
import React, { useState, useEffect, useCallback, useRef } from "react"
import { TaskNode } from "./registry"
import { formatMetric } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import { POSNER_CUE_TYPE, POSNER_CUEING_TASK_VERSION, POSNER_DEFAULT_CONFIG, POSNER_TIMING, validatePosnerCueingConfig, type PosnerCueingSettings } from "./taskMetadata"
import {
    buildPosnerDeck,
    buildPosnerPractice,
    computePosnerSummary,
    posnerCentralRule,
    posnerShapeForKey,
    type PosnerShape,
    type PosnerSide,
    type PosnerStimulus,
    type PosnerSummary,
    type PosnerTrial
} from "./posnerCueingLogic"
import { useCoverPause } from "./useCoverPause"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export type PosnerConfig = PosnerCueingSettings
export type { PosnerSummary, PosnerTrial } from "./posnerCueingLogic"

// the target: a triangle pointing up or down, drawn the same size either way
const Triangle = ({ shape, className }: { shape: PosnerShape; className?: string }) => (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} data-posner-shape={shape}>
        <polygon points={shape === "up" ? "50,8 94,88 6,88" : "50,92 94,12 6,12"} fill="currentColor" />
    </svg>
)

// 1.2: the central cue, a filled arrow pointing left or right, drawn in the
// colour of the cross it replaces (currentColor) and mirrored for the left
const Arrow = ({ direction, className }: { direction: PosnerSide; className?: string }) => (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} data-posner-arrow={direction}>
        <polygon points={direction === "right" ? "6,38 52,38 52,14 96,50 52,86 52,62 6,62" : "94,38 48,38 48,14 4,50 48,86 48,62 94,62"} fill="currentColor" />
    </svg>
)

// 1.2: the rule of the central arrow, true for the session's deck
// (posnerCentralRule: "3 out of 4" at 75 %, "half" at 50 %, else "about" a
// percentage)
const CentralRule = ({ trialsCount, validPct }: { trialsCount: number; validPct: number }) => {
    const rule = posnerCentralRule(trialsCount, validPct)
    if (rule.kind === "threeOfFour") return <p className="font-medium">In 3 out of 4 trials, the arrow points to the box in which the triangle appears.</p>
    if (rule.kind === "half") return <p className="font-medium">The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.</p>
    return <p className="font-medium">In about {rule.percent} % of the trials, the arrow points to the box in which the triangle appears.</p>
}

// 1.2: the response paragraph and the keys, the same for both cue types
const ResponseInstructions = ({ isTouchDevice }: { isTouchDevice: boolean }) => (
    <>
        <p className="mt-4">{isTouchDevice
            ? "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter."
            : "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter."}</p>
        <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
            <div className="text-center space-y-2">
                <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                    <div className="flex justify-between gap-4 w-32">{!isTouchDevice && <span>[F]</span>} <span className="font-bold">▲ Up</span></div>
                    <div className="flex justify-between gap-4 w-32">{!isTouchDevice && <span>[J]</span>} <span className="font-bold">▼ Down</span></div>
                </div>
                {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
            </div>
        </div>
    </>
)

const InstructionsComp = ({ config }: { config: PosnerConfig }) => {
    const isTouchDevice = useTouchDevice()
    const settings = validatePosnerCueingConfig(config)

    if (settings.cueType === POSNER_CUE_TYPE.CENTRAL) {
        return (
            <div className="space-y-4">
                <h3 className="font-bold text-lg border-b pb-2">Posner Cueing Task</h3>
                <p>Keep your eyes on the center of the screen the whole time, also while the arrow is shown.</p>
                <p>Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.</p>
                <CentralRule trialsCount={settings.trialsCount} validPct={settings.validPct} />
                <ResponseInstructions isTouchDevice={isTouchDevice} />
                <PracticeNotice practiceTrials={settings.practiceTrials} />
                <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {settings.trialsCount}</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Posner Cueing Task</h3>
            <p>Keep your eyes on the center cross <strong>(+)</strong>.</p>
            <p>Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).</p>
            <ul className="list-disc pl-5 mt-2 text-sm text-muted-foreground space-y-1">
                <li>Sometimes the left or right box will flash.</li>
                <li>Sometimes both boxes will flash at the same time.</li>
            </ul>
            <p className="mt-4">{isTouchDevice
                ? "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter."
                : "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter."}</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                        <div className="flex justify-between gap-4 w-32">{!isTouchDevice && <span>[F]</span>} <span className="font-bold">▲ Up</span></div>
                        <div className="flex justify-between gap-4 w-32">{!isTouchDevice && <span>[J]</span>} <span className="font-bold">▼ Down</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
                </div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {config.trialsCount}</p>
        </div>
    )
}

// 1.2: the central arrow's preview shows a valid arrow and its target, in
// the same box as the flash's (previewSizes.ts)
const PreviewComp = ({ config }: { config?: PosnerConfig }) => (config !== undefined && validatePosnerCueingConfig(config).cueType === POSNER_CUE_TYPE.CENTRAL ? (
    <div className="flex w-full max-w-sm justify-between items-center relative h-24">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <Arrow direction="left" className="block w-7 h-7" />
        </div>
        <div className="w-20 h-20 border-2 flex items-center justify-center border-border">
            <Triangle shape="up" className="w-11 h-11 text-foreground" />
        </div>
        <div className="w-20 h-20 border-2 flex items-center justify-center border-border" />
    </div>
) : (
    <div className="flex w-full max-w-sm justify-between items-center relative h-24">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl font-black">+</div>
        <div className="w-20 h-20 border-2 flex items-center justify-center border-primary shadow-[0_0_15px_rgba(0,0,0,0.3)] shadow-primary/50">
            <Triangle shape="up" className="w-11 h-11 text-foreground" />
        </div>
        <div className="w-20 h-20 border-2 flex items-center justify-center border-border" />
    </div>
))

type Phase = "GET_READY" | "FIXATION" | "CUE" | "DELAY" | "STIMULUS" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again from its fixation
// (a new jitter, then cue and target again); the practice-complete screen
// and the end hold
const RESTART_PHASES: readonly Phase[] = ["GET_READY", "FIXATION", "CUE", "DELAY", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: PosnerConfig, onComplete: (trials: PosnerTrial[]) => void }) => {
    // the raw stored config (a 1.0 session has no SOA or validity): clamped here
    const { trialsCount, timeoutMs, practiceTrials, soaMs, validPct, cueType } = validatePosnerCueingConfig(config)
    // 1.2: the central arrow (a stored central session's SOA is at least 300 ms: the validator)
    const central = cueType === POSNER_CUE_TYPE.CENTRAL
    const [phase, setPhase] = useState<Phase>("GET_READY")
    const [trials, setTrials] = useState<PosnerTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [stimuli, setStimuli] = useState<PosnerStimulus[]>([])
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    useEffect(() => {
        // the practice first (every cue once in turn), then the shuffled main deck
        setStimuli([...buildPosnerPractice(practiceTrials, Math.random, cueType, validPct), ...buildPosnerDeck(trialsCount, validPct, Math.random, cueType)])
    }, [trialsCount, validPct, practiceTrials, cueType])

    const totalTrials = stimuli.length
    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    const finishTrial = useCallback((response: PosnerShape | null, rt: number, timeout: boolean) => {
        const stim = stimuli[currentTrialIdx]
        if (!stim) return
        const trial: PosnerTrial = {
            trialIndex: currentTrialIdx,
            isPractice: stim.isPractice,
            condition: stim.condition,
            cueDirection: stim.cueDirection,
            targetDirection: stim.targetDirection,
            targetShape: stim.targetShape,
            response,
            correct: response !== null && response === stim.targetShape,
            rtMs: Math.round(rt),
            timeout,
            suspectRT: !timeout && rt < 150,
            timestampIso: new Date().toISOString()
        }
        setTrials(prev => [...prev, trial])
        reportTaskProgress(currentTrialIdx + 1, totalTrials)

        if (currentTrialIdx >= totalTrials - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
        } else {
            const nextStim = stimuli[currentTrialIdx + 1]
            setPhase(stim.isPractice && nextStim && !nextStim.isPractice ? "PRACTICE_TRANSITION" : "ITI")
            setCurrentTrialIdx(prev => prev + 1)
        }
    }, [currentTrialIdx, onComplete, stimuli, totalTrials, trials])

    // the answer: F or J (the side buttons send the same keys), only while the target is on
    const handleInput = useCallback((keyVal: string) => {
        if (phase !== "STIMULUS" || isPaused()) return
        const shape = posnerShapeForKey(keyVal)
        if (!shape) return
        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx
        finishTrial(shape, performance.now() - stimTime, false)
    }, [currentTrialIdx, finishTrial, isPaused, phase, stimTime])

    useEffect(() => {
        const keydown = (e: KeyboardEvent) => handleInput(keyToken(e) ?? "")
        window.addEventListener("keydown", keydown)
        return () => window.removeEventListener("keydown", keydown)
    }, [handleInput])

    // Timeout logic
    useEffect(() => {
        if (phase === "STIMULUS" && !paused) {
            const timer = setTimeout(() => {
                if (isPaused() || answeredTrialRef.current === currentTrialIdx) return
                answeredTrialRef.current = currentTrialIdx
                finishTrial(null, timeoutMs, true)
            }, timeoutMs)
            return () => clearTimeout(timer)
        }
    }, [phase, paused, isPaused, currentTrialIdx, finishTrial, timeoutMs])

    // Phase transitions: the flash lasts POSNER_TIMING.CUE_MS, the blank up to
    // the SOA follows (none when the SOA equals the flash). 1.2: the central
    // arrow stays, so its cue phase lasts the whole SOA and leads straight
    // to the target (one timer, no blank phase)
    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        let t: ReturnType<typeof setTimeout>
        switch (phase) {
            case "GET_READY":
                t = setTimeout(() => setPhase("FIXATION"), POSNER_TIMING.GET_READY_MS)
                break
            case "FIXATION":
                // Foreperiod jitter: uniform 400-800 ms
                t = setTimeout(() => setPhase("CUE"), POSNER_TIMING.FIXATION_MIN_MS + Math.random() * (POSNER_TIMING.FIXATION_MAX_MS - POSNER_TIMING.FIXATION_MIN_MS))
                break
            case "CUE":
                t = central
                    ? setTimeout(() => {
                        setPhase("STIMULUS")
                        setStimTime(performance.now())
                    }, soaMs)
                    : setTimeout(() => setPhase("DELAY"), POSNER_TIMING.CUE_MS)
                break
            case "DELAY":
                t = setTimeout(() => {
                    setPhase("STIMULUS")
                    setStimTime(performance.now())
                }, Math.max(0, soaMs - POSNER_TIMING.CUE_MS))
                break
            case "ITI":
                t = setTimeout(() => setPhase("FIXATION"), POSNER_TIMING.ITI_MS)
                break
        }
        return () => clearTimeout(t)
    }, [phase, paused, soaMs, central])

    if (phase === "GET_READY") return <div>Get Ready...</div>
    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />

    // Boxes rendering for Fixation, Cue, Delay, Stimulus
    const renderBoxes = () => {
        const stim = stimuli[currentTrialIdx]
        // the flash (the peripheral layout below)
        const isLeftCue = phase === "CUE" && (stim?.cueDirection === "left" || stim?.cueDirection === "both")
        const isRightCue = phase === "CUE" && (stim?.cueDirection === "right" || stim?.cueDirection === "both")
        // 1.2: the arrow, from the cue's onset until the answer
        const arrow: PosnerSide | null = central && (phase === "CUE" || phase === "DELAY" || phase === "STIMULUS") && (stim?.cueDirection === "left" || stim?.cueDirection === "right")
            ? stim.cueDirection
            : null
        const showLeftTarget = phase === "STIMULUS" && stim?.targetDirection === "left"
        const showRightTarget = phase === "STIMULUS" && stim?.targetDirection === "right"
        const shape = stim?.targetShape ?? "up"

        // 1.2: the central arrow gets its own column between the boxes, so it
        // never covers a box: on a narrow screen (down to 320 px) the boxes
        // shrink and stay square, the arrow keeps its gap. The flash keeps
        // 1.1's layout unchanged
        if (central) {
            return (
                <div
                    className="flex w-full max-w-2xl items-center justify-between gap-2 relative h-64"
                    data-posner-phase={phase}
                    data-posner-trial={currentTrialIdx + 1}
                    data-posner-target={phase === "STIMULUS" ? shape : undefined}
                    data-posner-side={phase === "STIMULUS" ? stim?.targetDirection : undefined}
                    data-posner-cue={arrow ?? undefined}
                >
                    {stim?.isPractice && <PracticeBadge />}
                    <div className="w-36 min-w-0 shrink aspect-square border-4 border-border flex items-center justify-center">
                        {showLeftTarget && <Triangle shape={shape} className="w-20 h-20 max-w-[85%] max-h-[85%] text-foreground" />}
                    </div>
                    <div className="flex w-10 sm:w-12 shrink-0 items-center justify-center">
                        {arrow
                            ? <Arrow direction={arrow} className="block w-10 h-10 sm:w-12 sm:h-12" />
                            : <div className="text-4xl font-black">+</div>}
                    </div>
                    <div className="w-36 min-w-0 shrink aspect-square border-4 border-border flex items-center justify-center">
                        {showRightTarget && <Triangle shape={shape} className="w-20 h-20 max-w-[85%] max-h-[85%] text-foreground" />}
                    </div>
                </div>
            )
        }

        return (
            <div
                className="flex w-full max-w-2xl justify-between items-center relative h-64"
                data-posner-phase={phase}
                data-posner-trial={currentTrialIdx + 1}
                data-posner-target={phase === "STIMULUS" ? shape : undefined}
                data-posner-side={phase === "STIMULUS" ? stim?.targetDirection : undefined}
            >
                {stim?.isPractice && <PracticeBadge />}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl font-black">+</div>

                {/* Left Box */}
                <div className={`w-36 h-36 border-4 flex items-center justify-center transition-colors duration-75 ${isLeftCue ? 'border-primary shadow-[0_0_30px_rgba(0,0,0,0.3)] shadow-primary/50' : 'border-border'}`}>
                    {showLeftTarget && <Triangle shape={shape} className="w-20 h-20 text-foreground" />}
                </div>

                {/* Right Box */}
                <div className={`w-36 h-36 border-4 flex items-center justify-center transition-colors duration-75 ${isRightCue ? 'border-primary shadow-[0_0_30px_rgba(0,0,0,0.3)] shadow-primary/50' : 'border-border'}`}>
                    {showRightTarget && <Triangle shape={shape} className="w-20 h-20 text-foreground" />}
                </div>
            </div>
        )
    }

    if (["FIXATION", "CUE", "DELAY", "STIMULUS"].includes(phase)) {
        return renderBoxes()
    }

    return null
}

// 1.2: the central arrow's runs have no neutral trial, so its result has no
// Neutral tile (the page passes the session's settings; without them the
// view stays 1.1's)
const SummaryComp = ({ summary, config }: { summary: PosnerSummary; config?: PosnerConfig }) => {
    const central = config !== undefined && validatePosnerCueingConfig(config).cueType === POSNER_CUE_TYPE.CENTRAL
    return (
        <SummaryGrid>
            <SummaryTile label="Cueing Effect" value={formatMetric(summary.cueingEffect)} unit="ms" sub="Invalid - Valid" emphasis />
            <SummaryTile label="Valid RT" value={formatMetric(summary.medValid)} unit="ms" sub={<>Err: {summary.errValid}%</>} />
            <SummaryTile label="Invalid RT" value={formatMetric(summary.medInvalid)} unit="ms" sub={<>Err: {summary.errInvalid}%</>} />
            {!central && <SummaryTile label="Neutral RT" value={formatMetric(summary.medNeutral)} unit="ms" sub={<>Err: {summary.errNeutral}%</>} />}
        </SummaryGrid>
    )
}

export const posnerCueingTask: TaskNode<PosnerConfig, PosnerTrial, PosnerSummary> = {
    taskName: "posner_cueing",
    taskVersion: POSNER_CUEING_TASK_VERSION,
    displayName: "Posner Cueing Task",
    defaultConfig: { ...POSNER_DEFAULT_CONFIG },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: (trials) => computePosnerSummary(trials),
    validateConfig: validatePosnerCueingConfig
}
