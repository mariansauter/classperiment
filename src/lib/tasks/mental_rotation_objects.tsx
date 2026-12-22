"use client"
import React, { useState, useEffect, useCallback, useRef } from "react"
import { TaskNode } from "./registry"
import { formatMetric, NO_VALUE } from "./summaryFormat"
import {
    buildRotationObjectsTrialPlan,
    computeRotationObjectsSummary,
    MR_ANGLES,
    rotationErrorsByAngle,
    type RotationObjectsStimulus,
    type RotationObjectsSummary,
    type RotationObjectsTrial
} from "./mentalRotationLogic"
import { reportTaskProgress } from "./taskProgress"
import {
    clampPracticeTrials,
    getPracticeFeedbackMs,
    PracticeBadge,
    PracticeFeedback,
    PracticeFeedbackAnnouncer,
    PracticeFeedbackNotice,
    PracticeNotice,
    PracticeTransition,
    type PracticeFeedbackOutcome
} from "./practice"
import { useCoverPause } from "./useCoverPause"
import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
import { useTouchDevice } from "@/lib/useTouchDevice"
import { keyToken } from "@/lib/keys"

export interface RotationObjectsConfig {
    trialsCount: number
    timeoutMs: number
    // missing in sessions created before v0.25.0: those run without practice
    practiceTrials?: number
}

// shown and announced after a wrong practice answer
const PRACTICE_REMINDER = "Same if the right shape is only turned, Mirror if it is a mirror image."

// the trial record and the summary live in mentalRotationLogic.ts (shared with the tests)
export type { RotationObjectsSummary, RotationObjectsTrial }

// ------------------------------------------------------------------
// 3D Rendering Math & Data for "Shepard & Metzler" style blocks
// Since no external libs (Three.js) are allowed, we write a tiny isometric projecting 3D engine.
// ------------------------------------------------------------------

type Vec3 = [number, number, number]

// A classic S&M shape is an L-shape block of cubes
const createShape = (): { verts: Vec3[], faces: number[][] } => {
    // We define centers of a few adjoining cubes
    const cubes = [
        [0, 0, 0],   // center
        [1, 0, 0],   // right
        [2, 0, 0],   // far right
        [0, 1, 0],   // up
        [0, 1, 1],   // up front
        [0, 1, 2],   // up front forward
        [0, -1, 0],  // down
        [0, -2, 0]   // down down
    ]

    const verts: Vec3[] = []
    const faces: number[][] = []

    // For each small cube, add its 8 vertices
    cubes.forEach((center, cIdx) => {
        const [cx, cy, cz] = center
        const s = 0.5 // half-size
        const baseV = verts.length

        verts.push(
            [cx - s, cy - s, cz - s], [cx + s, cy - s, cz - s], [cx + s, cy + s, cz - s], [cx - s, cy + s, cz - s], // front face 0,1,2,3
            [cx - s, cy - s, cz + s], [cx + s, cy - s, cz + s], [cx + s, cy + s, cz + s], [cx - s, cy + s, cz + s]  // back face 4,5,6,7
        )

        faces.push(
            [baseV + 0, baseV + 1, baseV + 2, baseV + 3], // front
            [baseV + 5, baseV + 4, baseV + 7, baseV + 6], // back
            [baseV + 4, baseV + 0, baseV + 3, baseV + 7], // left
            [baseV + 1, baseV + 5, baseV + 6, baseV + 2], // right
            [baseV + 4, baseV + 5, baseV + 1, baseV + 0], // top
            [baseV + 3, baseV + 2, baseV + 6, baseV + 7]  // bottom
        )
    })

    return { verts, faces }
}

const SHAPE_DATA = createShape()

// Rotation matrices
const rotateY = (v: Vec3, angleDeg: number): Vec3 => {
    const a = angleDeg * Math.PI / 180
    const [x, y, z] = v
    return [
        x * Math.cos(a) - z * Math.sin(a),
        y,
        x * Math.sin(a) + z * Math.cos(a)
    ]
}

const rotateX = (v: Vec3, angleDeg: number): Vec3 => {
    const a = angleDeg * Math.PI / 180
    const [x, y, z] = v
    return [
        x,
        y * Math.cos(a) - z * Math.sin(a),
        y * Math.sin(a) + z * Math.cos(a)
    ]
}

const mirrorX = (v: Vec3): Vec3 => {
    return [-v[0], v[1], v[2]]
}

const project = (v: Vec3, scale: number, w: number, h: number): [number, number] => {
    // Orthographic projection with slight isometric tilt
    const tilted = rotateX(v, 20)
    const tiltedIso = rotateY(tilted, -30)

    // Z sorting hack is done at the face level, but projection is simple
    return [
        tiltedIso[0] * scale + w / 2,
        tiltedIso[1] * scale + h / 2
    ]
}

const drawShape = (ctx: CanvasRenderingContext2D, w: number, h: number, rotZDeg: number, isMirror: boolean) => {
    ctx.clearRect(0, 0, w, h)

    // Scale object to fit
    const scale = Math.min(w, h) / 8

    // Pre-transform all vertices
    const transformed = SHAPE_DATA.verts.map(v => {
        let tv = v
        if (isMirror) tv = mirrorX(tv)
        // Apply target rot
        tv = rotateY(tv, rotZDeg)
        return tv
    })

    // Painters algorithm: sort faces by average Z depth
    const projectedFaces = SHAPE_DATA.faces.map(faceInfo => {
        const vts = faceInfo.map(idx => transformed[idx])
        const avgZ = vts.reduce((acc, v) => acc + v[2], 0) / 4

        // Also compute normal to determine basic lighting/shading
        // Just use first 3 vertices for plane normal
        const p1 = vts[0], p2 = vts[1], p3 = vts[2]
        const ux = p2[0] - p1[0], uy = p2[1] - p1[1], uz = p2[2] - p1[2]
        const vx = p3[0] - p1[0], vy = p3[1] - p1[1], vz = p3[2] - p1[2]
        const nx = uy * vz - uz * vy
        const ny = uz * vx - ux * vz
        const nz = ux * vy - uy * vx

        // Normalize
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1

        // Light dir (rough from top left)
        const lx = -0.5, ly = -0.7, lz = -0.5
        const lLen = Math.sqrt(lx * lx + ly * ly + lz * lz)

        // dot product
        const dot = ((nx / len) * (lx / lLen) + (ny / len) * (ly / lLen) + (nz / len) * (lz / lLen))
        // clamp 0 to 1
        const intensity = Math.max(0.1, dot)

        // Face color base
        const baseR = 70, baseG = 130, baseB = 220
        const color = `rgb(${baseR * intensity + 40}, ${baseG * intensity + 40}, ${baseB * intensity + 40})`

        return {
            pts: vts.map(v => project(v, scale, w, h)),
            z: avgZ,
            color
        }
    })

    // Sort farthest first
    projectedFaces.sort((a, b) => b.z - a.z)

    // Draw
    projectedFaces.forEach(f => {
        ctx.fillStyle = f.color
        ctx.strokeStyle = "#1e293b" // slate 800 borders
        ctx.lineWidth = 1.5
        ctx.lineJoin = "round"

        ctx.beginPath()
        ctx.moveTo(f.pts[0][0], f.pts[0][1])
        f.pts.forEach((p, i) => {
            if (i > 0) ctx.lineTo(p[0], p[1])
        })
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
    })
}

const InstructionsComp = ({ config }: { config: RotationObjectsConfig }) => {
    const isTouchDevice = useTouchDevice()

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg border-b pb-2">Mental Rotation (3D Objects)</h3>
            <p>You will see a pair of three-dimensional shapes.</p>
            <p>The shape on the right will be rotated. It might be the <strong>Exact Same</strong> object, just turned in space, or it might be a backward <strong>Mirror-Image</strong> of the shape on the left.</p>
            <p>Identify whether the two shapes are the SAME or MIRROR versions.</p>
            <p>Respond as accurately as you can, and quickly.</p>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex flex-col items-center gap-4 mt-4 shadow-inner">
                <div className="font-bold border-b border-primary/20 pb-1 w-full text-center">{isTouchDevice ? "Touch Buttons" : "Response Keys"}</div>
                <div className="flex justify-around w-full max-w-sm font-mono text-sm mt-2">
                    <div className="flex flex-col items-center gap-1">
                        {!isTouchDevice && <span className="text-xl font-black bg-background px-3 py-2 rounded border shadow-sm">F</span>}
                        <span className="font-bold">Same Object</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        {!isTouchDevice && <span className="text-xl font-black bg-background px-3 py-2 rounded border shadow-sm">J</span>}
                        <span className="font-bold">Mirror Object</span>
                    </div>
                </div>
                {isTouchDevice && <div className="text-xs text-muted-foreground">Tap the matching button beside the task area.</div>}
            </div>
            <PracticeNotice practiceTrials={config.practiceTrials} />
            <PracticeFeedbackNotice practiceTrials={config.practiceTrials} />
            <p className="text-sm text-muted-foreground mt-4 italic">Total trials: {config.trialsCount}</p>
        </div>
    )
}

type RunnerPhase = "GET_READY" | "FIXATION" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"

// Rotated phone (useCoverPause): in these phases the run goes back to
// GET_READY and the trial at currentTrialIdx starts again. FEEDBACK holds
// (its trial is recorded and the index moves on only when it ends; it is
// shown again in full), as do the practice-complete screen and the end.
const RESTART_PHASES: readonly RunnerPhase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

const RunnerComp = ({ config, onComplete }: { config: RotationObjectsConfig, onComplete: (trials: RotationObjectsTrial[]) => void }) => {
    const [phase, setPhase] = useState<RunnerPhase>("GET_READY")
    const [trials, setTrials] = useState<RotationObjectsTrial[]>([])
    const [currentTrialIdx, setCurrentTrialIdx] = useState(0)
    const [feedback, setFeedback] = useState<PracticeFeedbackOutcome>("correct")
    const { paused, isPaused } = useCoverPause(phase, RESTART_PHASES, () => setPhase("GET_READY"))

    // A config without practiceTrials (session created before v0.25.0)
    // gets no practice: the run of that session stays what it was
    const practiceCount = clampPracticeTrials(config.practiceTrials, 0)

    // Practice first, then the scored deck (mentalRotationLogic.ts)
    const [stimuli, setStimuli] = useState<RotationObjectsStimulus[]>([])

    const canvasLeftRef = useRef<HTMLCanvasElement>(null)
    const canvasRightRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        setStimuli(buildRotationObjectsTrialPlan(config.trialsCount, practiceCount))
    }, [config.trialsCount, practiceCount])

    const totalTrials = stimuli.length
    const [stimTime, setStimTime] = useState(0)

    // Re-entrancy guard: React batches state updates from native listeners, so
    // multiple keydowns (or a keydown racing the timeout) within one event-loop
    // task all see the stale phase === "STIMULUS". The ref is set synchronously
    // before any state update, making trial finalization idempotent per trial.
    const answeredTrialRef = useRef(-1)

    // after a recorded trial: the end, the practice feedback, or the pause
    // before the next trial
    const finishTrial = useCallback((trial: RotationObjectsTrial) => {
        setTrials(prev => [...prev, trial])
        reportTaskProgress(currentTrialIdx + 1, totalTrials)

        if (currentTrialIdx >= totalTrials - 1) {
            setPhase("COMPLETE")
            onComplete([...trials, trial])
        } else if (trial.isPractice) {
            // the FEEDBACK timer moves on to the next trial
            setFeedback(trial.timeout ? "timeout" : trial.correct ? "correct" : "wrong")
            setPhase("FEEDBACK")
        } else {
            setPhase("ITI")
            setCurrentTrialIdx(prev => prev + 1)
        }
    }, [currentTrialIdx, totalTrials, trials, onComplete])

    const handleInput = useCallback((keyVal: string) => {
        if (phase !== "STIMULUS" || isPaused()) return

        const rt = performance.now() - stimTime
        const stim = stimuli[currentTrialIdx]

        const keyMap: Record<string, "same" | "mirror"> = { f: 'same', j: 'mirror' }
        const response = keyMap[keyVal]
        if (!response) return

        if (answeredTrialRef.current === currentTrialIdx) return
        answeredTrialRef.current = currentTrialIdx

        const correct = (response === "same" && !stim.isMirrored) || (response === "mirror" && stim.isMirrored)

        finishTrial({
            trialIndex: currentTrialIdx,
            // only practice trials carry the flag: a main trial is stored as before
            ...(stim.isPractice ? { isPractice: true } : {}),
            angle: stim.angle,
            isMirrored: stim.isMirrored,
            response,
            correct,
            rtMs: Math.round(rt),
            timeout: false,
            suspectRT: rt < 250, // 3D processing takes longer
            timestampIso: new Date().toISOString()
        })
    }, [phase, isPaused, stimTime, stimuli, currentTrialIdx, finishTrial])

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
                finishTrial({
                    trialIndex: currentTrialIdx,
                    ...(stim.isPractice ? { isPractice: true } : {}),
                    angle: stim.angle,
                    isMirrored: stim.isMirrored,
                    response: null,
                    correct: false,
                    rtMs: config.timeoutMs,
                    timeout: true,
                    suspectRT: false,
                    timestampIso: new Date().toISOString()
                })
            }, config.timeoutMs)
            return () => clearTimeout(timer)
        }
    }, [phase, paused, isPaused, currentTrialIdx, stimuli, config.timeoutMs, finishTrial])

    // Practice feedback, then the next practice trial, or the
    // "Start the real task" screen after the last one
    useEffect(() => {
        if (phase !== "FEEDBACK" || paused) return

        const timer = setTimeout(() => {
            const next = stimuli[currentTrialIdx + 1]
            // never empty: the scored deck follows the practice block, and
            // the last trial of a run ends it before any feedback
            if (!next) return
            setCurrentTrialIdx(currentTrialIdx + 1)
            setPhase(next.isPractice ? "ITI" : "PRACTICE_TRANSITION")
        }, getPracticeFeedbackMs(feedback))
        return () => clearTimeout(timer)
    }, [phase, paused, currentTrialIdx, feedback, stimuli])

    // Draw Canvases
    useEffect(() => {
        if (phase === "STIMULUS" && canvasLeftRef.current && canvasRightRef.current) {
            const stim = stimuli[currentTrialIdx]
            if (!stim) return // defensive: never crash the runner on an out-of-bounds index
            const ctxL = canvasLeftRef.current.getContext('2d')
            const ctxR = canvasRightRef.current.getContext('2d')

            if (ctxL && ctxR) {
                // Reference Obj
                drawShape(ctxL, canvasLeftRef.current.width, canvasLeftRef.current.height, stim.baseRot, false)
                // Target Obj
                drawShape(ctxR, canvasRightRef.current.width, canvasRightRef.current.height, stim.baseRot + stim.angle, stim.isMirrored)
            }
        }
    }, [phase, currentTrialIdx, stimuli])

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
                setPhase("STIMULUS")
                setStimTime(performance.now())
            }, 600)
            return () => clearTimeout(t)
        }
        if (phase === "ITI") {
            const t = setTimeout(() => setPhase("FIXATION"), 500)
            return () => clearTimeout(t)
        }
    }, [phase, paused])

    if (phase === "PRACTICE_TRANSITION") return <PracticeTransition onContinue={() => setPhase("FIXATION")} />

    const stim = stimuli[currentTrialIdx]
    // Practice only: the badge (a frame label, draws nothing here) and the
    // feedback announcer, which stays mounted through every trial phase. A
    // run without practice renders exactly what it did before v0.25.0.
    const practiceMarks = (
        <>
            {phase !== "COMPLETE" && stim?.isPractice && <PracticeBadge />}
            {practiceCount > 0 && <PracticeFeedbackAnnouncer outcome={phase === "FEEDBACK" ? feedback : null} reminder={PRACTICE_REMINDER} />}
        </>
    )

    if (phase === "GET_READY") return <><div className="text-2xl font-bold">Get Ready...</div>{practiceMarks}</>
    if (phase === "FIXATION") return <><div className="text-6xl font-black">+</div>{practiceMarks}</>
    if (phase === "FEEDBACK") return <><PracticeFeedback outcome={feedback} reminder={PRACTICE_REMINDER} />{practiceMarks}</>

    // STIMULUS; the canvases stay hidden in the pause between trials and at the end
    return (
        <>
            <div className={`relative flex items-center justify-center gap-4 md:gap-16 select-none ${phase === "STIMULUS" ? "opacity-100" : "opacity-0 invisible"}`}>
                <canvas ref={canvasLeftRef} width={250} height={250} className="w-[min(250px,34vw,40vh)] h-[min(250px,34vw,40vh)] bg-slate-50 dark:bg-slate-900 rounded-xl shadow-inner border" />
                <canvas ref={canvasRightRef} width={250} height={250} className="w-[min(250px,34vw,40vh)] h-[min(250px,34vw,40vh)] bg-slate-50 dark:bg-slate-900 rounded-xl shadow-inner border" />
            </div>
            {practiceMarks}
        </>
    )
}

const SummaryComp = ({ summary }: { summary: RotationObjectsSummary }) => {
    // Generate a miniature graph for the rotation slope
    const validRts = [summary.medRt0, summary.medRt60, summary.medRt120, summary.medRt180].filter((rt): rt is number => rt !== null)
    const maxRt = Math.max(...validRts, 1)
    const errors = rotationErrorsByAngle(summary)
    const maxErr = Math.max(...errors.filter((value): value is number => value !== null), 1)

    // the RT-by-disparity chart is not a tile: it sits below the grid, not in it
    return (
        <div className="space-y-3">
            <SummaryGrid>
                <SummaryTile
                    label="3D Rotation Slope"
                    value={formatMetric(summary.rotationSlopeMsPerDegree, "", { signed: true })}
                    unit="ms/deg"
                    title="Increase in RT per degree of rotation (Mental Rotation Engine Speed)"
                    emphasis
                />
            </SummaryGrid>

            <div className="bg-muted/50 border rounded-lg p-4 text-center">
                <div className="text-xs text-muted-foreground font-bold uppercase mb-4 text-left">RT by Disparity (ms)</div>
                <div className="flex h-16 items-end justify-between px-4">
                    {[
                        { angle: 0, rt: summary.medRt0 },
                        { angle: 60, rt: summary.medRt60 },
                        { angle: 120, rt: summary.medRt120 },
                        { angle: 180, rt: summary.medRt180 }
                    ].map(point => {
                        // an angle without a valid trial has no bar, only a stub (same as the letters task)
                        const rt = point.rt
                        const h = rt !== null ? Math.max(10, (rt / maxRt) * 100) + "%" : "2px"
                        // the bar's percentage height needs a parent with a definite height
                        // (full-height column, flex-1 bar area); without it every bar was 0px
                        return (
                            <div key={point.angle} className="flex h-full flex-col items-center gap-1 group w-1/4">
                                <span className="text-[10px] font-mono absolute -mt-4">{formatMetric(rt)}</span>
                                <div className="flex w-full flex-1 items-end justify-center">
                                    <div className={rt !== null ? "w-4 bg-primary rounded-t-sm" : "w-4 bg-muted-foreground/30 rounded-t-sm"} style={{ height: h }}></div>
                                </div>
                                <div className="text-[10px] font-bold mt-1 text-muted-foreground">{point.angle}°</div>
                            </div>
                        )
                    })}
                </div>
            </div>
            {/* v0.18.18: the errors per angle (a missing answer counts as an error) */}
            <div className="bg-muted/50 border rounded-lg p-4 text-center" data-mr-errors="">
                <div className="text-xs text-muted-foreground font-bold uppercase mb-4 text-left">Errors by Disparity (%)</div>
                <div className="flex h-16 items-end justify-between px-4">
                    {MR_ANGLES.map((angle, index) => {
                        const err = errors[index]
                        const h = err !== null ? Math.max(4, (err / maxErr) * 100) + "%" : "2px"
                        return (
                            <div key={angle} className="flex h-full flex-col items-center gap-1 w-1/4">
                                <span className="text-[10px] font-mono text-muted-foreground">{err === null ? NO_VALUE : `${formatMetric(err)} %`}</span>
                                <div className="flex w-full flex-1 items-end justify-center">
                                    <div className={err !== null ? "w-4 bg-destructive/70 rounded-t-sm" : "w-4 bg-muted-foreground/30 rounded-t-sm"} style={{ height: h }}></div>
                                </div>
                                <div className="text-[10px] font-bold mt-1 text-muted-foreground">{angle}°</div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

export const mentalRotationObjectsTask: TaskNode<RotationObjectsConfig, RotationObjectsTrial, RotationObjectsSummary> = {
    taskName: "mental_rotation_objects",
    taskVersion: "1.0",
    displayName: "Mental Rotation (3D Objects)",
    defaultConfig: {
        trialsCount: 32,
        timeoutMs: 7000,
        practiceTrials: 4
    },
    Instructions: InstructionsComp,
    Runner: RunnerComp,
    SummaryView: SummaryComp,
    computeSummary: (trials) => computeRotationObjectsSummary(trials),
    validateConfig: (cfg: any) => ({
        trialsCount: Number(cfg?.trialsCount) || 32,
        timeoutMs: Number(cfg?.timeoutMs) || 7000,
        practiceTrials: clampPracticeTrials(cfg?.practiceTrials, 4)
    })
}
