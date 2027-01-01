"use client"
import React, { useState, useEffect, useCallback, useMemo, useRef, type CSSProperties } from "react"
import { useMaterialLocale } from "@/components/tasks/SessionMaterialLanguage"
import { TaskNode } from "./registry"
import { differenceOrNull, medianOrNull, roundOrNull, shuffle } from "./taskMath"
import { formatMetric } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { clampPracticeTrials, filterMainTrials, PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import { useCoverPause } from "./useCoverPause"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"
import { stroopSampleFit, stroopWordFit, stroopWords, type StroopWords } from "./codeCopyWords"
import { materialLangTagFor } from "./material/resolve"

export interface StroopConfig {
    trialsCount: number
    timeoutMs: number
    practiceTrials: number
}

export interface StroopTrial {
    trialIndex: number
    isPractice: boolean
    word: string
    color: string
    congruent: boolean
    response: string | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface StroopSummary {
    // null = no correct trial in that condition (no median, no effect)
    medCongruent: number | null
    medIncongruent: number | null
    errCongruent: string
    errIncongruent: string
    stroopEffect: number | null
    suspectCount: number
    suspectWarning: boolean
    timeoutRate: number
    timeoutWarning: boolean
    directionCorrect: boolean | null
    magnitudeDelta: number | null
}

// The interface copy (v0.23): English, translated by the runtime copy like
// every other task (German: runtimeCopy/de/stroop_short.ts; a further
// language supplies its own block). Until v0.22 the runner picked a German or
// English copy table by material language, so every other language stayed
// wholly English.
const STROOP_COPY = {
    title: "Stroop Task",
    intro: "You will see words appear in the center of the screen.",
    body: "Your task is to identify the ink color of the word as quickly and accurately as possible, ignoring what the word says.",
    responseKeys: "Response Keys",
    touchButtons: "Touch Buttons",
    touchHint: "Tap the matching button beside the task area.",
    red: "Red",
    blue: "Blue",
    totalTrials: "Total trials: ",
    getReady: "Get Ready...",
    stroopEffect: "Stroop Effect",
    congruentRt: "Congr. RT",
    incongruentRt: "Incong. RT",
    error: "Err: ",
    dataQuality: "Data Quality",
    suspect: "Suspect: ",
    timeout: "Timeout: "
} as const

const InstructionsComp = ({ config }: { config: StroopConfig }) => {
    const copy = STROOP_COPY
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">{copy.title}</h3>
            <p>{copy.intro}</p>
            <p>{copy.body}</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? copy.touchButtons : copy.responseKeys}</div>
                    <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                        <div className="flex justify-between w-24">{!isTouchDevice && <span>[R]</span>} <span className="text-red-500 font-bold">{copy.red}</span></div>
                        <div className="flex justify-between w-24">{!isTouchDevice && <span>[B]</span>} <span className="text-blue-500 font-bold">{copy.blue}</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">{copy.touchHint}</div>}
                </div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic"><span>{copy.totalTrials}</span>{config.trialsCount}</p>
        </div>
    )
}

const PreviewComp = () => {
    const materialLocale = useMaterialLocale("stroop_short")
    const words = stroopWords(materialLocale)
    const sampleFit = stroopSampleFit(words)
    const copy = STROOP_COPY
    const isTouchDevice = useTouchDevice()

    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-4">
            <div className="flex items-center gap-4">
                <span className="text-3xl font-black">+</span>
                <span aria-hidden="true" className="text-xl text-muted-foreground/60">→</span>
                <span lang={materialLangTagFor("stroop_short", materialLocale)} className={`text-5xl font-black text-blue-500 uppercase tracking-widest ${sampleFit ? "stimulus-word-fit" : ""}`} style={(sampleFit ?? undefined) as CSSProperties | undefined}>{words.RED}</span>
            </div>
            <div className="flex gap-3 font-mono text-xs">
                <div className="flex items-center gap-2 rounded border bg-background px-2 py-1">
                    {!isTouchDevice && <span>[R]</span>}
                    <span className="font-bold text-red-500">{copy.red}</span>
                </div>
                <div className="flex items-center gap-2 rounded border bg-background px-2 py-1">
                    {!isTouchDevice && <span>[B]</span>}
                    <span className="font-bold text-blue-500">{copy.blue}</span>
                </div>
            </div>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again; the
// practice-complete screen and the end hold
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: StroopConfig, onComplete: (trials: StroopTrial[]) => void }) => {
    const materialLocale = useMaterialLocale("stroop_short")
    const words = stroopWords(materialLocale)
    const copy = STROOP_COPY
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<StroopTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // Internal Trial Gen: exact balanced deck (congruency 50/50, word identity balanced within each condition)
    const stimuli = useMemo(() => {
        const cells: { word: string, color: string, congruent: boolean, isPractice: boolean }[] = [
            { word: "RED", color: "RED", congruent: true, isPractice: false },
            { word: "RED", color: "BLUE", congruent: false, isPractice: false },
            { word: "BLUE", color: "BLUE", congruent: true, isPractice: false },
            { word: "BLUE", color: "RED", congruent: false, isPractice: false }
        ]
        // Practice block: alternating congruent/incongruent with randomized word
        // identities; generated separately so the exact balanced main deck below
        // is untouched
        const practiceCount = clampPracticeTrials(config.practiceTrials, 0)
        const practice = Array.from({ length: practiceCount }, (_, index) => {
            const congruent = index % 2 === 0
            const word = Math.random() > 0.5 ? "RED" : "BLUE"
            return { word, color: congruent ? word : (word === "RED" ? "BLUE" : "RED"), congruent, isPractice: true }
        })
        const expanded = Array.from({ length: config.trialsCount }, (_, index) => cells[index % cells.length])
        return [...practice, ...shuffle(expanded)]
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

        // Define correct mappings directly here for pure task encapsulation
        const keyMap: Record<string, string> = { r: 'RED', b: 'BLUE' }
        const mappedColor = keyMap[keyVal]
        if (!mappedColor) return // Ignore invalid keys

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        const rt = performance.now() - stimTime
        const stim = stimuli[currentTrialIdx]

        const trial: StroopTrial = {
            trialIndex: currentTrialIdx,
            isPractice: stim.isPractice,
            word: stim.word,
            color: stim.color,
            congruent: stim.congruent,
            response: mappedColor,
            correct: mappedColor === stim.color,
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
                const trial: StroopTrial = {
                    trialIndex: currentTrialIdx,
                    isPractice: stim.isPractice,
                    word: stim.word,
                    color: stim.color,
                    congruent: stim.congruent,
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
            const t = setTimeout(() => setPhase("FIXATION"), 2000)
            return () => clearTimeout(t)
        }
        if (phase === "FIXATION") {
            const t = setTimeout(() => {
                setPhase("STIMULUS")
                setStimTime(performance.now())
            }, 300)
            return () => clearTimeout(t)
        }
        if (phase === "ITI") {
            const t = setTimeout(() => setPhase("FIXATION"), 300)
            return () => clearTimeout(t)
        }
    }, [phase, paused])

    if (phase === "GET_READY") return <div>{copy.getReady}</div>
    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />
    if (phase === "COMPLETE") return null

    const stim = stimuli[currentTrialIdx]
    const textColorMap: Record<string, string> = { "RED": "text-red-500", "BLUE": "text-blue-500" }
    // a language with longer colour words: the word scales with the stage (.stimulus-word-fit in globals.css)
    const fit = stroopWordFit(words)
    return (
        <div className={`relative flex w-full items-center justify-center self-stretch ${fit ? "[container-type:inline-size]" : ""}`}>
            {stim?.isPractice && <PracticeBadge />}
            {phase === "FIXATION" && <div className="text-6xl font-black">+</div>}
            {phase === "STIMULUS" && stim && (
                <div lang={materialLangTagFor("stroop_short", materialLocale)} className={`text-8xl font-black ${textColorMap[stim.color]} uppercase tracking-widest ${fit ? "stimulus-word-fit" : ""}`} style={(fit ?? undefined) as CSSProperties | undefined}>{words[stim.word as keyof StroopWords]}</div>
            )}
        </div>
    )
}

const SummaryComp = ({ summary }: { summary: StroopSummary }) => {
    const copy = STROOP_COPY

    return (
        <SummaryGrid>
            <SummaryTile label={copy.stroopEffect} value={formatMetric(summary.stroopEffect)} unit="ms" emphasis />
            <SummaryTile
                label={copy.congruentRt}
                value={formatMetric(summary.medCongruent)}
                unit="ms"
                sub={<><span>{copy.error}</span>{summary.errCongruent}%</>}
            />
            <SummaryTile
                label={copy.incongruentRt}
                value={formatMetric(summary.medIncongruent)}
                unit="ms"
                sub={<><span>{copy.error}</span>{summary.errIncongruent}%</>}
            />
            {/* two quality numbers, no headline number: small lines in the value slot */}
            <SummaryTile
                label={copy.dataQuality}
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block"><span>{copy.suspect}</span>{summary.suspectCount}</span>
                        <span className="block"><span>{copy.timeout}</span>{formatMetric(summary.timeoutRate, "%")}</span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}

function computeStroopSummary(trials: StroopTrial[], meta?: any): StroopSummary {
    const mainTrials = filterMainTrials(trials)
    const valid = mainTrials.filter(t => t.correct && !t.timeout && !t.suspectRT)
    const cong = valid.filter(t => t.congruent)
    const incong = valid.filter(t => !t.congruent)
    const congAll = mainTrials.filter(t => t.congruent)
    const incongAll = mainTrials.filter(t => !t.congruent)

    // a condition without a single correct trial has no median (null, not 0 ms)
    const cRt = roundOrNull(medianOrNull(cong.map(t => t.rtMs)))
    const iRt = roundOrNull(medianOrNull(incong.map(t => t.rtMs)))

    return {
        medCongruent: cRt,
        medIncongruent: iRt,
        errCongruent: congAll.length ? ((congAll.filter(t => !t.correct).length / congAll.length) * 100).toFixed(1) : "0.0",
        errIncongruent: incongAll.length ? ((incongAll.filter(t => !t.correct).length / incongAll.length) * 100).toFixed(1) : "0.0",
        stroopEffect: differenceOrNull(iRt, cRt),
        suspectCount: mainTrials.filter(t => t.suspectRT).length,
        suspectWarning: (mainTrials.filter(t => t.suspectRT).length / mainTrials.length) > 0.1,
        timeoutRate: Math.round((mainTrials.filter(t => t.timeout).length / mainTrials.length) * 100),
        timeoutWarning: (mainTrials.filter(t => t.timeout).length / mainTrials.length) > 0.1,
        directionCorrect: null,
        magnitudeDelta: null
    }
}

export const stroopTask: TaskNode<StroopConfig, StroopTrial, StroopSummary> = {
    taskName: "stroop_short",
    taskVersion: "1.0",
    displayName: "Classic Stroop (2 Color)",
    defaultConfig: {
        trialsCount: 24,
        timeoutMs: 2000,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: computeStroopSummary,
    validateConfig: (cfg: any) => ({
        trialsCount: Number(cfg?.trialsCount) || 24,
        timeoutMs: Number(cfg?.timeoutMs) || 2000,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 4)
    })
}
