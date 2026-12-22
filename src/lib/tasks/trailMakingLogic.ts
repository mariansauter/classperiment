// Trail making: board plan and scoring (unit-tested in
// tests/trailMaking.test.ts). The runner (trail_making.tsx) shows the boards;
// nothing here touches the DOM. Pure TypeScript with relative imports only,
// so the unit tests can import it without JSX or the @/ alias.

import { nearestChoice } from "./taskMetadata"
import { differenceOrNull } from "./taskMath"

export type TrailPart = "A" | "B"

export interface TrailNode {
    label: string
    order: number
    x: number
    y: number
}

export interface TrailMakingTrial {
    trialIndex: number
    // v0.25.0: a practice board (missing in runs before it: all scored)
    isPractice?: boolean
    part: TrailPart
    completionTimeMs: number
    meanSegmentMs: number
    errors: number
    completed: boolean
    timeout: boolean
    timestampIso: string
}

export interface TrailMakingSummary {
    completionA: number | null
    completionB: number | null
    switchCost: number | null
    meanSegmentA: number | null
    meanSegmentB: number | null
    errorsA: number
    errorsB: number
    suspectWarning: boolean
    timeoutWarning: boolean
}

// the circles of the two scored boards, in the order they are to be tapped
export const TRAIL_LABELS: Record<TrailPart, string[]> = {
    A: ["1", "2", "3", "4", "5", "6", "7", "8"],
    B: ["1", "A", "2", "B", "3", "C", "4", "D"]
}

// circles placed at random on the board, never closer than minDistance (in
// percent of the board); a circle that finds no free place in 200 attempts
// is left out (the layout of the runner before v0.25.0)
export function buildNodeLayout(labels: string[], random: () => number = Math.random): TrailNode[] {
    const nodes: TrailNode[] = []
    const minDistance = 14

    for (let order = 0; order < labels.length; order++) {
        let attempts = 0
        while (attempts < 200) {
            const candidate = {
                label: labels[order],
                order,
                x: 12 + random() * 76,
                y: 12 + random() * 76
            }

            const overlaps = nodes.some((node) => {
                const dx = node.x - candidate.x
                const dy = node.y - candidate.y
                return Math.sqrt(dx * dx + dy * dy) < minDistance
            })

            if (!overlaps) {
                nodes.push(candidate)
                break
            }

            attempts += 1
        }
    }

    return nodes
}

// v0.25.0: the practice board's circles (the setting practiceTrials): none,
// or 4, 6 or 8 circles. The stepper steps by 2, so a stored 2 counts as 4;
// other values go to the nearest allowed one, garbage to the fallback.
export const TRAIL_PRACTICE_CHOICES = [0, 4, 6, 8] as const

export function clampTrailPracticeCircles(value: unknown, fallback: number): number {
    return nearestChoice(value, TRAIL_PRACTICE_CHOICES, fallback)
}

export interface TrailBoard {
    part: TrailPart
    nodes: TrailNode[]
    isPractice: boolean
}

// The run: part A, then part B (the boards of the runner before v0.25.0,
// laid out first, so with the same random numbers they are the boards of a
// run without practice). v0.25.0: with practiceCircles > 0 a short practice
// board of that many circles (the first ones of the part's order) comes
// before each part.
export function buildTrailMakingPlan(practiceCircles: number, random: () => number = Math.random): TrailBoard[] {
    const mainA: TrailBoard = { part: "A", nodes: buildNodeLayout(TRAIL_LABELS.A, random), isPractice: false }
    const mainB: TrailBoard = { part: "B", nodes: buildNodeLayout(TRAIL_LABELS.B, random), isPractice: false }
    if (practiceCircles <= 0) return [mainA, mainB]
    const practiceA: TrailBoard = { part: "A", nodes: buildNodeLayout(TRAIL_LABELS.A.slice(0, practiceCircles), random), isPractice: true }
    const practiceB: TrailBoard = { part: "B", nodes: buildNodeLayout(TRAIL_LABELS.B.slice(0, practiceCircles), random), isPractice: true }
    return [practiceA, mainA, practiceB, mainB]
}

export function computeTrailMakingSummary(allTrials: TrailMakingTrial[]): TrailMakingSummary {
    // the practice boards are never scored (filterMainTrials in practice.tsx)
    const trials = allTrials.filter((trial) => trial.isPractice !== true)
    const partA = trials.find((trial) => trial.part === "A")
    const partB = trials.find((trial) => trial.part === "B")

    // A part without a recorded trial has no duration (null), not 0 ms, and
    // then there is no switch cost either.
    const durationOrNull = (value: number | undefined) =>
        typeof value === "number" && Number.isFinite(value) ? value : null
    const completionA = durationOrNull(partA?.completionTimeMs)
    const completionB = durationOrNull(partB?.completionTimeMs)

    return {
        completionA,
        completionB,
        switchCost: differenceOrNull(completionB, completionA),
        meanSegmentA: durationOrNull(partA?.meanSegmentMs),
        meanSegmentB: durationOrNull(partB?.meanSegmentMs),
        errorsA: partA?.errors || 0,
        errorsB: partB?.errors || 0,
        suspectWarning: false,
        timeoutWarning: trials.length > 0 && (trials.filter((trial) => trial.timeout).length / trials.length) > 0.1
    }
}
