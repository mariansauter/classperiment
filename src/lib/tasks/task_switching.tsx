"use client"
import React, { useState, useEffect, useCallback, useRef } from "react"
import { TaskNode } from "./registry"
import { differenceOrNull, medianOrNull, roundOrNull } from "./taskMath"
import { formatMetric } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { clampPracticeTrials, filterMainTrials, PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import { useCoverPause } from "./useCoverPause"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface TaskSwitchConfig {
    trialsCount: number
    timeoutMs: number
    practiceTrials: number
}

export interface TaskSwitchTrial {
    trialIndex: number
    isPractice: boolean
    stimulus: string
    taskType: "letter" | "number"
    switchCondition: "repeat" | "switch"
    response: "cat1" | "cat2" | null // cat1 = Vowel/Odd, cat2 = Consonant/Even
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface TaskSwitchSummary {
    accOverall: number
    // null = no correct trial of that kind (no median, no switch cost)
    medRtRepeat: number | null
    medRtSwitch: number | null
    switchCostMs: number | null
    suspectCount: number
    suspectWarning: boolean
    timeoutWarning: boolean
}

const TASK_SWITCH_VOWELS = ["A", "E", "I", "U"]
const TASK_SWITCH_CONSONANTS = ["G", "K", "M", "R"]
const TASK_SWITCH_ODDS = ["3", "5", "7", "9"]
const TASK_SWITCH_EVENS = ["2", "4", "6", "8"]

// Deterministic pair order by trial parity — must match what is rendered AND what is logged
const getDisplayString = (idx: number, stim: { letter: string, num: string }) =>
    idx % 2 === 0 ? `${stim.letter}${stim.num}` : `${stim.num}${stim.letter}`

const InstructionsComp = ({ config }: { config: TaskSwitchConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Task Switching</h3>
            <p>You will see a letter and a number paired together (e.g., <strong>A4</strong> or <strong>2G</strong>).</p>
            <p>The pair will be presented on a colored background which tells you which of the two tasks to perform:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
                <li><span className="font-bold text-blue-600 dark:text-blue-400">BLUE BACKGROUND:</span> Ignore the number. Identify the <strong>Letter</strong> (Vowel vs Consonant).</li>
                <li><span className="font-bold text-amber-600 dark:text-amber-500">ORANGE BACKGROUND:</span> Ignore the letter. Identify the <strong>Number</strong> (Odd vs Even).</li>
            </ul>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex flex-col items-center gap-4 mt-4 shadow-inner">
                <div className="font-bold border-b border-primary/20 pb-1 w-full text-center">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                <div className="flex justify-around w-full max-w-sm font-mono text-sm mt-2">
                    <div className="flex flex-col items-center gap-1 text-center">
                        {!isTouchDevice && <span className="text-xl font-black bg-background px-3 py-2 rounded border shadow-sm">F</span>}
                        <div className="flex flex-col text-xs mt-1">
                            <span className="font-bold">Vowel <span className="text-muted-foreground font-normal text-[10px]">(A, E, I...)</span></span>
                            <span className="text-muted-foreground">OR</span>
                            <span className="font-bold">Odd <span className="text-muted-foreground font-normal text-[10px]">(1, 3, 5...)</span></span>
                        </div>
                    </div>
                    <div className="flex flex-col items-center gap-1 text-center">
                        {!isTouchDevice && <span className="text-xl font-black bg-background px-3 py-2 rounded border shadow-sm">J</span>}
                        <div className="flex flex-col text-xs mt-1">
                            <span className="font-bold">Consonant <span className="text-muted-foreground font-normal text-[10px]">(B, C, D...)</span></span>
                            <span className="text-muted-foreground">OR</span>
                            <span className="font-bold">Even <span className="text-muted-foreground font-normal text-[10px]">(2, 4, 6...)</span></span>
                        </div>
                    </div>
                </div>
                {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {config.trialsCount}</p>
        </div>
    )
}

const PreviewComp = () => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-4">
            <div className="flex h-24 w-40 items-center justify-center rounded border bg-blue-100 dark:bg-blue-950/50">
                <div className="text-4xl font-mono font-black tracking-[0.2em]">A4</div>
            </div>
            <div className="flex gap-3 font-mono text-xs">
                <div className="flex items-center gap-2 rounded border bg-background px-2 py-1">
                    {!isTouchDevice && <span>[F]</span>}
                    <span className="font-bold">Vowel</span>
                </div>
                <div className="flex items-center gap-2 rounded border bg-background px-2 py-1">
                    {!isTouchDevice && <span>[J]</span>}
                    <span className="font-bold">Consonant</span>
                </div>
            </div>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again (its switch or
// repeat follows the trial before it in the plan, so the sequence stays the
// same); the practice-complete screen and the end hold
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: TaskSwitchConfig, onComplete: (trials: TaskSwitchTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<TaskSwitchTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    type StimulusDef = { letter: string, num: string, taskType: "letter" | "number", isPractice: boolean }
    const [stimuli, setStimuli] = useState<StimulusDef[]>([])

    useEffect(() => {
        const generated: StimulusDef[] = []
        const taskTypes: ("letter" | "number")[] = ["letter", "number"]

        const createStimulus = (taskType: "letter" | "number", isPractice: boolean): StimulusDef => {
            const letter = Math.random() > 0.5
                ? TASK_SWITCH_VOWELS[Math.floor(Math.random() * TASK_SWITCH_VOWELS.length)]
                : TASK_SWITCH_CONSONANTS[Math.floor(Math.random() * TASK_SWITCH_CONSONANTS.length)]
            const num = Math.random() > 0.5
                ? TASK_SWITCH_ODDS[Math.floor(Math.random() * TASK_SWITCH_ODDS.length)]
                : TASK_SWITCH_EVENS[Math.floor(Math.random() * TASK_SWITCH_EVENS.length)]

            return { letter, num, taskType, isPractice }
        }

        // Practice block: ABBA cue pattern so both rules appear and the deck
        // contains switch and repeat transitions; generated separately so the
        // main sequence below is untouched
        const practiceCount = clampPracticeTrials(config.practiceTrials, 0)
        for (let i = 0; i < practiceCount; i++) {
            generated.push(createStimulus(taskTypes[Math.floor((i + 1) / 2) % 2], true))
        }

        // Randomly generate the main sequence
        for (let i = 0; i < config.trialsCount; i++) {
            const taskType = taskTypes[Math.floor(Math.random() * taskTypes.length)]
            generated.push(createStimulus(taskType, false))
        }

        setStimuli(generated)
    }, [config.trialsCount, config.practiceTrials])

    const totalTrials = stimuli.length
    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    const handleInput = useCallback((keyVal: string) => {
        if (phase !== "STIMULUS" || isPaused()) return

        const rt = performance.now() - stimTime
        const stim = stimuli[currentTrialIdx]

        const keyMap: Record<string, "cat1" | "cat2"> = { f: 'cat1', j: 'cat2' }
        const response = keyMap[keyVal]
        if (!response) return

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        let correct = false
        if (stim.taskType === "letter") {
            const isVowel = TASK_SWITCH_VOWELS.includes(stim.letter)
            correct = (isVowel && response === "cat1") || (!isVowel && response === "cat2")
        } else {
            const isOdd = TASK_SWITCH_ODDS.includes(stim.num)
            correct = (isOdd && response === "cat1") || (!isOdd && response === "cat2")
        }

        // Block boundaries (first trial, practice-to-main) default to "repeat"
        const prevStim = currentTrialIdx > 0 ? stimuli[currentTrialIdx - 1] : null
        const switchCondition = !prevStim || prevStim.isPractice !== stim.isPractice ? "repeat" : (prevStim.taskType === stim.taskType ? "repeat" : "switch")

        const displayString = getDisplayString(currentTrialIdx, stim)

        const trial: TaskSwitchTrial = {
            trialIndex: currentTrialIdx,
            isPractice: stim.isPractice,
            stimulus: displayString,
            taskType: stim.taskType,
            switchCondition,
            response,
            correct,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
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
    }, [phase, isPaused, stimTime, stimuli, currentTrialIdx, totalTrials, trials, onComplete])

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

                const stim = stimuli[currentTrialIdx]
                const prevStim = currentTrialIdx > 0 ? stimuli[currentTrialIdx - 1] : null
                const switchCondition = !prevStim || prevStim.isPractice !== stim.isPractice ? "repeat" : (prevStim.taskType === stim.taskType ? "repeat" : "switch")
                const displayString = getDisplayString(currentTrialIdx, stim)

                const trial: TaskSwitchTrial = {
                    trialIndex: currentTrialIdx,
                    isPractice: stim.isPractice,
                    stimulus: displayString,
                    taskType: stim.taskType,
                    switchCondition,
                    response: null,
                    correct: false,
                    rtMs: config.timeoutMs,
                    timeout: true,
                    suspectRT: false,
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
            }, config.timeoutMs)
            return () => clearTimeout(timer)
        }
    }, [phase, paused, isPaused, currentTrialIdx, stimuli, totalTrials, config.timeoutMs, trials, onComplete])

    // Phase transitions
    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const t = setTimeout(() => setPhase("FIXATION"), 1000)
            return () => clearTimeout(t)
        }
        if (phase === "FIXATION") {
            const t = setTimeout(() => {
                // To create cue lead time before the letters appear, we just show the background color here
                // We'll manage this by making the stimulus background consistent across Fixation -> Stimulus
                setPhase("STIMULUS")
                setStimTime(performance.now())
            }, 500)
            return () => clearTimeout(t)
        }
        if (phase === "ITI") {
            const t = setTimeout(() => setPhase("FIXATION"), 300)
            return () => clearTimeout(t)
        }
    }, [phase, paused])

    if (phase === "GET_READY") return <div className="text-2xl font-bold">Get Ready...</div>
    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />

    const stim = stimuli[currentTrialIdx]
    const bgColorClass = stim?.taskType === "letter" ? "bg-blue-100 dark:bg-blue-950/50" : "bg-amber-100 dark:bg-amber-950/50"

    // We deterministically render the order for visual stability
    // e.g. Letter Num or Num Letter based on parity of index
    const displayStr = stim ? getDisplayString(currentTrialIdx, stim) : ""

    return (
        <div className={`w-full max-w-2xl h-64 md:h-96 rounded border flex items-center justify-center transition-colors duration-200 select-none ${phase !== "ITI" ? bgColorClass : "bg-background"}`}>
            {stim?.isPractice && <PracticeBadge />}
            {phase === "FIXATION" && <div className="text-6xl font-black text-foreground/50">+</div>}
            {phase === "STIMULUS" && stim && (
                <div className="text-7xl font-mono font-black tracking-[0.2em]">{displayStr}</div>
            )}
        </div>
    )
}

const SummaryComp = ({ summary }: { summary: TaskSwitchSummary }) => {
    return (
        <SummaryGrid>
            <SummaryTile
                label="Switch Cost"
                value={formatMetric(summary.switchCostMs, "", { signed: true })}
                unit="ms"
                sub="Switch RT - Repeat RT"
                title="Time taken longer to execute a rule switch over repeating a rule"
                emphasis
            />
            <SummaryTile label="Repeat Task RT" value={formatMetric(summary.medRtRepeat)} unit="ms" />
            <SummaryTile label="Switch Task RT" value={formatMetric(summary.medRtSwitch)} unit="ms" sub="(Slower)" />
            <SummaryTile label="Accuracy" value={formatMetric(summary.accOverall)} unit="%" />
        </SummaryGrid>
    )
}

function computeSwitchSummary(trials: TaskSwitchTrial[], meta?: any): TaskSwitchSummary {
    const mainTrials = filterMainTrials(trials)
    const valid = mainTrials.filter(t => t.correct && !t.timeout && !t.suspectRT)

    // The first main trial is always categorized as "repeat" by default to prevent undefined, but we discard it
    // because switch costs usually discard the boundary condition.
    const firstMainIndex = mainTrials.length ? mainTrials[0].trialIndex : 0
    const validTaskTrials = valid.filter(t => t.trialIndex > firstMainIndex)

    const repeatRts = validTaskTrials.filter(t => t.switchCondition === "repeat").map(t => t.rtMs)
    const switchRts = validTaskTrials.filter(t => t.switchCondition === "switch").map(t => t.rtMs)

    // no correct repeat/switch trial means no median (null, not 0 ms)
    const medRtRepeat = roundOrNull(medianOrNull(repeatRts))
    const medRtSwitch = roundOrNull(medianOrNull(switchRts))

    const accOverall = mainTrials.length ? Math.round((mainTrials.filter(t => t.correct).length / mainTrials.length) * 100) : 0

    return {
        accOverall,
        medRtRepeat,
        medRtSwitch,
        switchCostMs: differenceOrNull(medRtSwitch, medRtRepeat),
        suspectCount: mainTrials.filter(t => t.suspectRT).length,
        suspectWarning: (mainTrials.filter(t => t.suspectRT).length / mainTrials.length) > 0.1,
        timeoutWarning: (mainTrials.filter(t => t.timeout).length / mainTrials.length) > 0.1
    }
}

export const taskSwitchingParadigm: TaskNode<TaskSwitchConfig, TaskSwitchTrial, TaskSwitchSummary> = {
    taskName: "task_switching",
    taskVersion: "1.0",
    displayName: "Task Switching Paradigm",
    defaultConfig: {
        trialsCount: 50,
        timeoutMs: 2000,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: computeSwitchSummary,
    validateConfig: (cfg: any) => ({
        trialsCount: Number(cfg?.trialsCount) || 50,
        timeoutMs: Number(cfg?.timeoutMs) || 2000,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 4)
    })
}
