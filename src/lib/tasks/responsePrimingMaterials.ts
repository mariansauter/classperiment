// "Arrows and Patterns" (response_priming, v0.20.7): the material, drawn in
// code (material version rpr-lines-1, the same in every language). All
// lines are black (#000000) on the light stage (#EEEEEE), without fill, with
// mitred joins and butt ends; no text, no picture, no font.
//
// The double chevron is the shape of every arrow: pointing right with depth
// W, half height h and centre M, angle A runs (M.x - W, M.y - h) → (M.x,
// M.y) → (M.x - W, M.y + h) and angle B (M.x, M.y - h) → (M.x + W, M.y) →
// (M.x, M.y + h); its box is 2W x 2h around M; pointing left it is mirrored
// on the vertical axis x = M.x. The prime (small arrow) has W = h = 12 at the
// stage's middle C = (160, 92), the target (large arrow) W = h = 24 above
// (centre y 36) or below (y 148) the middle, 8 px from the mask square.
//
// The 24 line masks (generator rpr-mask-gen-1, a task-local copy after the
// pattern of drawMask in visualMaskingLogic.ts, never imported across tasks)
// come once from the fixed material seed 51 and are the same for everyone:
// per mask 20 strokes, 3 px wide with butt ends, an integer length of 10-20
// px and an integer orientation of 0-179 degrees, the centre on whole pixels
// and the stroke's rectangle wholly inside the 48 x 48 square around C (a
// stroke that sticks out is drawn again). At least 10 of the 20 centre lines
// cross the prime's 24 x 24 square (Liang-Barsky), else the mask is drawn
// again; after 60 draws the strokes without a crossing are moved towards
// the middle in their order until 10 cross, so the generator always ends.
// No arrows are superimposed and no orientation is preferred. Numbers:
// taskMetadata.ts (RPR_GEOMETRY).

import { RPR_GEOMETRY, RPR_MATERIAL_VERSION } from "./taskMetadata"
import type { TaskMaterialSpec } from "./material/types"
import { seededRandom } from "./taskSequence"

// The material registry's spec (src/lib/tasks/material): the shapes carry no
// language, but the runner freezes the interface language at the start (its
// texts in code) and records it; the class pools both
export const RESPONSE_PRIMING_MATERIAL_SPEC: TaskMaterialSpec<null> = {
    taskName: "response_priming",
    kinds: ["neutral"],
    variants: [
        { language: "de", version: RPR_MATERIAL_VERSION, material: null },
        { language: "en", version: RPR_MATERIAL_VERSION, material: null }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "pooled"
}

const G = RPR_GEOMETRY

export type RprArrowDirection = "l" | "r"
export type RprTargetPlace = "a" | "b"

export interface RprPoint {
    x: number
    y: number
}

// the two angles of a double chevron as point lists (each a polyline of three points)
export function chevronAngles(centreX: number, centreY: number, half: number, direction: RprArrowDirection): [RprPoint[], RprPoint[]] {
    const sign = direction === "r" ? 1 : -1
    const x = (offset: number) => centreX + sign * offset
    return [
        [{ x: x(-half), y: centreY - half }, { x: x(0), y: centreY }, { x: x(-half), y: centreY + half }],
        [{ x: x(0), y: centreY - half }, { x: x(half), y: centreY }, { x: x(0), y: centreY + half }]
    ]
}

// an angle as the points attribute of an SVG polyline
export function pointsAttribute(points: readonly RprPoint[]): string {
    return points.map((point) => `${point.x},${point.y}`).join(" ")
}

// the prime: 24 x 24 around the middle
export function primeAngles(direction: RprArrowDirection): [RprPoint[], RprPoint[]] {
    return chevronAngles(G.CENTRE_X, G.CENTRE_Y, G.PRIME_HALF_PX, direction)
}

// the target: 48 x 48 above (a) or below (b) the middle
export function targetAngles(direction: RprArrowDirection, place: RprTargetPlace): [RprPoint[], RprPoint[]] {
    return chevronAngles(G.CENTRE_X, G.TARGET_Y[place], G.TARGET_HALF_PX, direction)
}

// the box of an arrow (for the tests: tips, size, distance to the mask square)
export function chevronBox(centreX: number, centreY: number, half: number): { left: number; right: number; top: number; bottom: number } {
    return { left: centreX - half, right: centreX + half, top: centreY - half, bottom: centreY + half }
}

// the cross: two 12-px strokes, 2 px wide, around the middle
export function fixationStrokes(): Array<{ x1: number; y1: number; x2: number; y2: number }> {
    const half = G.FIXATION_HALF_PX
    return [
        { x1: G.CENTRE_X - half, y1: G.CENTRE_Y, x2: G.CENTRE_X + half, y2: G.CENTRE_Y },
        { x1: G.CENTRE_X, y1: G.CENTRE_Y - half, x2: G.CENTRE_X, y2: G.CENTRE_Y + half }
    ]
}

// --- the masks --------------------------------------------------------------------

export interface RprStroke {
    // the centre in CSS px from the middle C (whole pixels)
    x: number
    y: number
    // whole px, 10-20
    length: number
    // whole degrees, 0-179
    angle: number
}

export interface RprMask {
    strokes: RprStroke[]
    // centre lines that cross the prime's 24 x 24 square
    crossings: number
}

// the two ends of a stroke's centre line (relative to C)
export function rprStrokeEnds(stroke: RprStroke): { x1: number; y1: number; x2: number; y2: number } {
    const half = stroke.length / 2
    const radians = (stroke.angle * Math.PI) / 180
    const dx = Math.cos(radians) * half
    const dy = Math.sin(radians) * half
    return { x1: stroke.x - dx, y1: stroke.y - dy, x2: stroke.x + dx, y2: stroke.y + dy }
}

// the four corners of a stroke's rectangle (butt ends: exactly its length; relative to C)
export function rprStrokeCorners(stroke: RprStroke): RprPoint[] {
    const { x1, y1, x2, y2 } = rprStrokeEnds(stroke)
    const radians = (stroke.angle * Math.PI) / 180
    const width = G.MASK_STROKE_PX / 2
    const nx = -Math.sin(radians) * width
    const ny = Math.cos(radians) * width
    return [
        { x: x1 + nx, y: y1 + ny },
        { x: x1 - nx, y: y1 - ny },
        { x: x2 + nx, y: y2 + ny },
        { x: x2 - nx, y: y2 - ny }
    ]
}

// every corner inside the 48 x 48 square around C
export function rprStrokeInside(stroke: RprStroke, half: number = G.MASK_HALF_PX): boolean {
    return rprStrokeCorners(stroke).every((corner) => Math.abs(corner.x) <= half + 1e-9 && Math.abs(corner.y) <= half + 1e-9)
}

// Liang-Barsky: does the segment touch the square [-half, half]^2? (a copy
// of segmentCrossesSquare in visualMaskingLogic.ts)
export function rprSegmentCrossesSquare(x1: number, y1: number, x2: number, y2: number, half: number): boolean {
    const dx = x2 - x1
    const dy = y2 - y1
    let t0 = 0
    let t1 = 1
    const edges: Array<[number, number]> = [
        [-dx, x1 + half],
        [dx, half - x1],
        [-dy, y1 + half],
        [dy, half - y1]
    ]
    for (const [p, q] of edges) {
        if (p === 0) {
            if (q < 0) return false
            continue
        }
        const t = q / p
        if (p < 0) {
            if (t > t1) return false
            if (t > t0) t0 = t
        } else {
            if (t < t0) return false
            if (t < t1) t1 = t
        }
    }
    return t0 <= t1
}

export function rprStrokeCrossesPrime(stroke: RprStroke): boolean {
    const { x1, y1, x2, y2 } = rprStrokeEnds(stroke)
    return rprSegmentCrossesSquare(x1, y1, x2, y2, G.PRIME_HALF_PX)
}

export function rprCountCrossings(strokes: readonly RprStroke[]): number {
    return strokes.filter(rprStrokeCrossesPrime).length
}

// a whole number from min to max (inclusive), uniform
function integerBetween(random: () => number, min: number, max: number): number {
    return Math.min(max, min + Math.floor(random() * (max - min + 1)))
}

// One stroke: length, orientation and centre drawn again while its
// rectangle sticks out of the 48 x 48 square; after STROKE_ATTEMPTS draws
// (a random source that only gives edge values) the last stroke moves to the
// middle, where every stroke of at most 20 px fits
function drawStroke(random: () => number): RprStroke {
    let stroke: RprStroke = { x: 0, y: 0, length: G.MASK_LENGTH_PX.min, angle: 0 }
    for (let attempt = 0; attempt < G.STROKE_ATTEMPTS; attempt++) {
        stroke = {
            length: integerBetween(random, G.MASK_LENGTH_PX.min, G.MASK_LENGTH_PX.max),
            angle: integerBetween(random, 0, 179),
            x: integerBetween(random, -G.MASK_HALF_PX, G.MASK_HALF_PX),
            y: integerBetween(random, -G.MASK_HALF_PX, G.MASK_HALF_PX)
        }
        if (rprStrokeInside(stroke)) return stroke
    }
    return { ...stroke, x: 0, y: 0 }
}

// One mask: 20 strokes, drawn again while fewer than 10 centre lines cross
// the prime's square; after MASK_ATTEMPTS draws the last draw is completed
// deterministically: a stroke that crosses nothing has its centre halved
// (towards the middle, into the prime's square, still inside the mask
// square), in its order, until 10 cross
export function drawRprMask(random: () => number): RprMask {
    let strokes: RprStroke[] = []
    for (let attempt = 0; attempt < G.MASK_ATTEMPTS; attempt++) {
        strokes = Array.from({ length: G.MASK_STROKES }, () => drawStroke(random))
        const crossings = rprCountCrossings(strokes)
        if (crossings >= G.MIN_CROSSINGS) return { strokes, crossings }
    }
    for (let index = 0; index < strokes.length && rprCountCrossings(strokes) < G.MIN_CROSSINGS; index++) {
        const stroke = strokes[index]
        if (rprStrokeCrossesPrime(stroke)) continue
        strokes[index] = { ...stroke, x: Math.round(stroke.x / 2), y: Math.round(stroke.y / 2) }
    }
    return { strokes, crossings: rprCountCrossings(strokes) }
}

// the 24 masks of the material, from one stream of the material seed (a
// random source can be given for the tests)
export function generateRprMasks(random: () => number = seededRandom(G.MASK_SEED), count = 24): RprMask[] {
    return Array.from({ length: count }, () => drawRprMask(random))
}

// the material's masks, computed once
let cachedMasks: RprMask[] | null = null
export function rprMasks(): RprMask[] {
    if (cachedMasks === null) cachedMasks = generateRprMasks()
    return cachedMasks
}

// a stroke's ends in stage coordinates (for the SVG line)
export function rprStrokeOnStage(stroke: RprStroke): { x1: number; y1: number; x2: number; y2: number } {
    const { x1, y1, x2, y2 } = rprStrokeEnds(stroke)
    const round = (value: number) => Number(value.toFixed(3))
    return { x1: round(G.CENTRE_X + x1), y1: round(G.CENTRE_Y + y1), x2: round(G.CENTRE_X + x2), y2: round(G.CENTRE_Y + y2) }
}
