"use client"
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react"
import { TaskNode } from "./registry"
import { differenceOrNull } from "./taskMath"
import { formatMetric } from "./summaryFormat"
import { reportTaskProgress } from "./taskProgress"
import { clampPracticeTrials, PracticeBadge, PracticeNotice, PracticeTransition } from "./practice"
import {
    computeVisualSearchSummary,
    VISUAL_SEARCH_TASK_VERSION,
    VS_SET_SIZES,
    type VisualSearchSummary,
    type VisualSearchTrial,
    type VSSide
} from "./visualSearchLogic"
import { useCoverPause } from "./useCoverPause"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export type { VisualSearchSummary, VisualSearchTrial, VSSide } from "./visualSearchLogic"

export interface VisualSearchConfig {
    repsPerCell: number // reps per (condition x setSize)
    timeoutMs: number
    practiceTrials: number
}

export type VSCondition = "feature" | "congruent" | "conjunction" // mapping to naming request

const InstructionsComp = ({ config }: { config: VisualSearchConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Visual Search Task</h3>
            <p>You will see two boxes side-by-side filled with colored shapes.</p>
            <p>Your task is to find the <strong>Blue Circle</strong>.</p>
            <p>Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex justify-center gap-8 mt-4 shadow-inner">
                <div className="text-center space-y-2">
                    <div className="font-bold border-b border-primary/20 pb-1">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                    <div className="flex flex-col gap-2 font-mono text-sm mt-2">
                        <div className="flex justify-between w-40">{!isTouchDevice && <span>[F]</span>} <span className="font-bold">&larr; Target is on Left</span></div>
                        <div className="flex justify-between w-40">{!isTouchDevice && <span>[J]</span>} <span className="font-bold">Target is on Right &rarr;</span></div>
                    </div>
                    {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
                </div>
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">
                Total trials: {config.repsPerCell * 2 * 4}
            </p>
        </div>
    )
}

// ---------------------------------------------------------------------------
// SVG Stimulus Generator & Drawer
// ---------------------------------------------------------------------------

type ShapeDef = { id: string, type: "circle" | "square", color: string, x: number, y: number }

// CVD-safe stimulus palette: blue vs orange stays discriminable under red-green
// (protan/deutan) color-vision deficiency and clearly differs in luminance
// (Tailwind blue-600 vs orange-500)
const STIM_BLUE = "#2563eb"
const STIM_ORANGE = "#f97316"

// Box params
const BOX_SIZE = 300
const SHAPE_SIZE = 24
const GRID_CELLS_1D = 6 // 6x6 grid = 36 possible slots > max set size 16
const CELL_SIZE = BOX_SIZE / GRID_CELLS_1D

function generateArrayLayout(setSize: number, hasTarget: boolean, condition: "feature" | "conjunction"): ShapeDef[] {
    const shapes: ShapeDef[] = []

    // Pick unique cells to prevent overlap
    const availableCells = []
    for (let r = 0; r < GRID_CELLS_1D; r++) {
        for (let c = 0; c < GRID_CELLS_1D; c++) {
            availableCells.push({ r, c })
        }
    }

    // Shuffle available cells
    for (let i = availableCells.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [availableCells[i], availableCells[j]] = [availableCells[j], availableCells[i]];
    }

    const selectedCells = availableCells.slice(0, setSize)

    selectedCells.forEach((cell, i) => {
        // Add random jitter within the cell
        const jitterX = (Math.random() - 0.5) * (CELL_SIZE - SHAPE_SIZE - 4)
        const jitterY = (Math.random() - 0.5) * (CELL_SIZE - SHAPE_SIZE - 4)

        const cx = (cell.c * CELL_SIZE) + (CELL_SIZE / 2) + jitterX
        const cy = (cell.r * CELL_SIZE) + (CELL_SIZE / 2) + jitterY

        let type: "circle" | "square" = "circle"
        let color = STIM_ORANGE

        if (hasTarget && i === 0) {
            // Target is always Blue Circle
            type = "circle"
            color = STIM_BLUE
        } else {
            // Distractor logic
            if (condition === "feature") {
                // Feature distractor: Orange Circles
                type = "circle"
                color = STIM_ORANGE
            } else {
                // Conjunction distractor: Mix of Orange Circles and Blue Squares
                if (Math.random() > 0.5) {
                    type = "circle"
                    color = STIM_ORANGE
                } else {
                    type = "square"
                    color = STIM_BLUE
                }
            }
        }

        shapes.push({ id: `s_${i}`, type, color, x: cx, y: cy })
    })

    return shapes
}

const SVGRenderer = ({ shapes }: { shapes: ShapeDef[] }) => {
    return (
        <svg viewBox={`0 0 ${BOX_SIZE} ${BOX_SIZE}`} className="w-full h-full bg-white dark:bg-zinc-900 border-2 rounded">
            {shapes.map((s) => {
                if (s.type === "circle") {
                    return <circle key={s.id} cx={s.x} cy={s.y} r={SHAPE_SIZE / 2} fill={s.color} />
                } else {
                    return <rect key={s.id} x={s.x - SHAPE_SIZE / 2} y={s.y - SHAPE_SIZE / 2} width={SHAPE_SIZE} height={SHAPE_SIZE} fill={s.color} />
                }
            })}
        </svg>
    )
}

// Static example frame for the instructions page: one conjunction array with
// the blue-circle target present, drawn with the runner's own SVG renderer.
const PREVIEW_SHAPES: ShapeDef[] = [
    { id: "p_0", type: "circle", color: STIM_BLUE, x: 80, y: 130 },
    { id: "p_1", type: "circle", color: STIM_ORANGE, x: 170, y: 60 },
    { id: "p_2", type: "square", color: STIM_BLUE, x: 120, y: 30 },
    { id: "p_3", type: "circle", color: STIM_ORANGE, x: 250, y: 110 },
    { id: "p_4", type: "square", color: STIM_BLUE, x: 40, y: 230 },
    { id: "p_5", type: "circle", color: STIM_ORANGE, x: 150, y: 190 },
    { id: "p_6", type: "square", color: STIM_BLUE, x: 230, y: 250 },
    { id: "p_7", type: "circle", color: STIM_ORANGE, x: 60, y: 40 }
]

const PreviewComp = () => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="flex flex-col items-center gap-3">
            <div className="w-[140px] aspect-square">
                <SVGRenderer shapes={PREVIEW_SHAPES} />
            </div>
            <div className="flex justify-center gap-2 font-mono text-xs">
                <div className="rounded-md border border-primary/20 bg-primary/5 px-2 py-1">
                    {!isTouchDevice && "[F] "}
                    <span className="font-bold">Target is on Left</span>
                </div>
                <div className="rounded-md border border-primary/20 bg-primary/5 px-2 py-1">
                    {!isTouchDevice && "[J] "}
                    <span className="font-bold">Target is on Right</span>
                </div>
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Trial Runner
// ---------------------------------------------------------------------------

type Phase = "GET_READY" | "FIXATION" | "STIMULUS" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again with the same
// display (the displays are generated once per run); the practice-complete
// screen and the end hold
const RESTART_PHASES: readonly Phase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

type GeneratedTrial = {
    isPractice: boolean,
    condition: "feature" | "conjunction",
    setSize: number,
    targetSide: VSSide,
    leftShapes: ShapeDef[],
    rightShapes: ShapeDef[]
}

const RunnerComp = ({ config, onComplete }: { config: VisualSearchConfig, onComplete: (trials: VisualSearchTrial[]) => void }) => {
    const [phase, setPhase] = useState<Phase>("GET_READY")
    const [trials, setTrials] = useState<VisualSearchTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // Generation
    const [stimuli, setStimuli] = useState<GeneratedTrial[]>([])

    useEffect(() => {
        // items per box, so a display shows twice as many; shared with the
        // summary, whose per-set-size fields count the items on the screen
        const setSizes = VS_SET_SIZES
        const genTrials: GeneratedTrial[] = []

        const createTrial = (isPractice: boolean, cond: "feature" | "conjunction", sSize: number, side: VSSide): GeneratedTrial => ({
            isPractice,
            condition: cond,
            setSize: sSize,
            targetSide: side,
            leftShapes: generateArrayLayout(sSize, side === "left", cond),
            rightShapes: generateArrayLayout(sSize, side === "right", cond)
        })

        // Practice block: alternating conditions across ascending set sizes so
        // both search types appear at several set sizes; the legacy fallback of
        // 6 preserves the old hardcoded practice block for stored configs
        const practiceCount = clampPracticeTrials(config.practiceTrials, 6)
        const practiceSetSizes = [4, 8, 12]
        const practicePermutations: GeneratedTrial[] = []
        for (let i = 0; i < practiceCount; i++) {
            practicePermutations.push(createTrial(
                true,
                i % 2 === 0 ? "feature" : "conjunction",
                practiceSetSizes[Math.floor(i / 2) % practiceSetSizes.length],
                Math.random() > 0.5 ? "left" : "right"
            ))
        }

        // Shuffle practice
        practicePermutations.sort(() => Math.random() - 0.5)
        genTrials.push(...practicePermutations)

        // Main block
        const mainPermutations: GeneratedTrial[] = []
        for (let i = 0; i < config.repsPerCell; i++) {
            setSizes.forEach(size => {
                // Ensure balanced left/right within reps if possible, or randomize
                const sideDirF: VSSide = Math.random() > 0.5 ? "left" : "right"
                const sideDirC: VSSide = Math.random() > 0.5 ? "left" : "right"

                mainPermutations.push(createTrial(false, "feature", size, sideDirF))
                mainPermutations.push(createTrial(false, "conjunction", size, sideDirC))
            })
        }

        // Shuffle main block
        mainPermutations.sort(() => Math.random() - 0.5)
        genTrials.push(...mainPermutations)

        setStimuli(genTrials)
    }, [config.repsPerCell, config.practiceTrials])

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

        const keyMap: Record<string, VSSide> = { f: 'left', j: 'right' }
        const mappedSide = keyMap[keyVal]
        if (!mappedSide) return

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        const isPractice = stim.isPractice
        const trial: VisualSearchTrial = {
            trialIndex: currentTrialIdx,
            isPractice,
            condition: stim.condition,
            setSize: stim.setSize,
            itemsOnScreen: stim.leftShapes.length + stim.rightShapes.length,
            targetSide: stim.targetSide,
            response: mappedSide,
            correct: mappedSide === stim.targetSide,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 150,
            timestampIso: new Date().toISOString()
        }

        setTrials(prev => [...prev, trial])
        reportTaskProgress(currentTrialIdx + 1, stimuli.length)

        if (currentTrialIdx >= stimuli.length - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
        } else {
            const nextStim = stimuli[currentTrialIdx + 1]
            setPhase(stim.isPractice && nextStim && !nextStim.isPractice ? "PRACTICE_TRANSITION" : "ITI")
            setCurrentTrialIdx(prev => prev + 1)
        }
    }, [phase, isPaused, stimTime, stimuli, currentTrialIdx, trials, onComplete])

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
                const trial: VisualSearchTrial = {
                    trialIndex: currentTrialIdx,
                    isPractice: stim.isPractice,
                    condition: stim.condition,
                    setSize: stim.setSize,
                    itemsOnScreen: stim.leftShapes.length + stim.rightShapes.length,
                    targetSide: stim.targetSide,
                    response: null,
                    correct: false,
                    rtMs: config.timeoutMs,
                    timeout: true,
                    suspectRT: false,
                    timestampIso: new Date().toISOString()
                }
                setTrials(prev => [...prev, trial])
                reportTaskProgress(currentTrialIdx + 1, stimuli.length)

                if (currentTrialIdx >= stimuli.length - 1) {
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
    }, [phase, paused, isPaused, currentTrialIdx, stimuli, config.timeoutMs, trials, onComplete])

    // Phase transitions
    useEffect(() => {
        // covered: no timer; it starts again in full once uncovered
        if (paused) return
        if (phase === "GET_READY") {
            const t = setTimeout(() => setPhase("FIXATION"), 3000)
            return () => clearTimeout(t)
        }
        if (phase === "FIXATION") {
            const t = setTimeout(() => {
                setPhase("STIMULUS")
                setStimTime(performance.now())
            }, 400)
            return () => clearTimeout(t)
        }
        if (phase === "ITI") {
            const t = setTimeout(() => setPhase("FIXATION"), 400)
            return () => clearTimeout(t)
        }
    }, [phase, paused])

    if (phase === "GET_READY") return <div className="text-2xl font-bold text-center">Get Ready...</div>
    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />
    if (phase === "FIXATION") return <div className="text-6xl font-black">+</div>

    if (phase === "STIMULUS") {
        const stim = stimuli[currentTrialIdx]
        if (!stim) return null // defensive: never crash the runner on an out-of-bounds index
        return (
            <div className="relative flex justify-center items-center gap-4 sm:gap-12 w-full max-w-4xl mx-auto px-4">
                {stim.isPractice && <PracticeBadge />}
                <div className="w-[min(300px,32vw,40vh)] aspect-square min-w-0">
                    <SVGRenderer shapes={stim.leftShapes} />
                </div>
                <div className="w-[min(300px,32vw,40vh)] aspect-square min-w-0">
                    <SVGRenderer shapes={stim.rightShapes} />
                </div>
            </div>
        )
    }
    return null
}

const SummaryComp = ({ summary }: { summary: VisualSearchSummary }) => {
    const gapEffect = differenceOrNull(summary.conjunctionSlope ?? null, summary.featureSlope ?? null)

    return (
        <SummaryGrid>
            <SummaryTile
                label="Feature Slope"
                value={formatMetric(summary.featureSlope)}
                unit="ms/item"
                sub={<>Err: {summary.errFeature}%</>}
                emphasis
            />
            <SummaryTile
                label="Conj. Slope"
                value={formatMetric(summary.conjunctionSlope)}
                unit="ms/item"
                sub={<>Err: {summary.errConjunction}%</>}
                emphasis
            />
            <SummaryTile label="Gap Effect" value={formatMetric(gapEffect)} unit="ms/item" />
            {/* two quality numbers, no headline number: small lines in the value slot */}
            <SummaryTile
                label="Data Quality"
                value={
                    <span className="block whitespace-normal text-sm font-semibold">
                        <span className="block">Suspect: {summary.suspectCount}</span>
                        <span className="block">Timeout: {formatMetric(summary.timeoutRate, "%")}</span>
                    </span>
                }
            />
        </SummaryGrid>
    )
}

// The summary (slopes per item on the screen, medians per set size) lives in
// visualSearchLogic.ts, where the unit tests can reach it
export const visualSearchTask: TaskNode<VisualSearchConfig, VisualSearchTrial, VisualSearchSummary> = {
    taskName: "visual_search_2afc",
    taskVersion: VISUAL_SEARCH_TASK_VERSION,
    displayName: "Visual Search (Feature vs Conj)",
    defaultConfig: {
        repsPerCell: 6,
        timeoutMs: 4000,
        practiceTrials: 6
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    Preview: PreviewComp,
    computeSummary: computeVisualSearchSummary,
    validateConfig: (cfg: any) => ({
        repsPerCell: Number(cfg?.repsPerCell) || 6,
        timeoutMs: Number(cfg?.timeoutMs) || 4000,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 6)
    })
}
