// The three schematic face symbols of the emotional face search
// (emotional_face_search, v0.18.10, material efs-faces-1) as data: the
// complete recipe of the specification, drawn in code (inline SVG; no
// image files, no emoji, no font glyphs). Coordinates in CSS pixels
// relative to the symbol's centre, x to the right and y downwards.
//
// Shared by all three types: the outline circle of radius 20 (diameter 40),
// stroke width 2, black on #EEEEEE; filled eyes of radius 1.8 at (-7, -4) and
// (7, -4); the nose from (0, 0) to (0, 4).
// "Friendly-looking": mouth M -9 6 Q 0 16 9 6; brows (-11, -8) -> (-3, -12) and
// (3, -12) -> (11, -8). "Angry-looking": the mirrored mouth M -9 12 Q 0 2 9 12
// (the same length); brows (-11, -12) -> (-3, -8) and (3, -8) -> (11, -12).
// Neutral: mouth from (-9, 9) to (9, 9); horizontal brows at y = -10,
// centred on x = -7 and x = 7, length sqrt(80) each. Every open stroke has
// the same width and the same (butt) end, so the angry mouth's apex (y = 7)
// stays 2 px below the nose's end (y = 4). No teeth, hair, colour, shadow or
// identities. "Friendly-looking" and "angry-looking" are working labels; the
// drawing is unnormed, and equal stroke lengths do not remove differences of
// salience: the mouth's curvature and the brows' direction are exactly the
// visible distinguishing features.
//
// The eight positions of a search field: centres on an invisible circle of
// radius 95 around the middle of the 320 x 320 field, index 0 at the top,
// then clockwise in 45-degree steps; rounded to whole CSS pixels (the
// diagonals move by less than 0.2 px from the circle) so the faces are drawn
// on the same pixel grid at DPR 1. No imports: the unit tests load it
// directly.

export type EfsFaceType = "friendly" | "angry" | "neutral"

export const EFS_FACE_TYPES: readonly EfsFaceType[] = ["friendly", "angry", "neutral"]

export interface EfsLine {
    x1: number
    y1: number
    x2: number
    y2: number
}

export interface EfsFaceRecipe {
    // the mouth: a quadratic curve (an SVG path) or a straight line
    mouth: { kind: "curve"; d: string; from: [number, number]; control: [number, number]; to: [number, number] } | { kind: "line"; line: EfsLine }
    // left brow, right brow
    brows: readonly [EfsLine, EfsLine]
}

export const EFS_FACE = {
    RADIUS: 20,
    STROKE: 2,
    EYE_RADIUS: 1.8,
    EYES: [[-7, -4], [7, -4]] as ReadonlyArray<readonly [number, number]>,
    NOSE: { x1: 0, y1: 0, x2: 0, y2: 4 } as EfsLine,
    // the paths' ends: the same for every open stroke
    LINECAP: "butt",
    FILL: "#EEEEEE",
    INK: "#000000"
} as const

// half of sqrt(80): the neutral brows' half length
const NEUTRAL_BROW_HALF = Math.sqrt(80) / 2

function quadratic(from: [number, number], control: [number, number], to: [number, number]): { kind: "curve"; d: string; from: [number, number]; control: [number, number]; to: [number, number] } {
    return { kind: "curve", d: `M ${from[0]} ${from[1]} Q ${control[0]} ${control[1]} ${to[0]} ${to[1]}`, from, control, to }
}

export const EFS_FACE_RECIPES: Readonly<Record<EfsFaceType, EfsFaceRecipe>> = {
    friendly: {
        mouth: quadratic([-9, 6], [0, 16], [9, 6]),
        brows: [{ x1: -11, y1: -8, x2: -3, y2: -12 }, { x1: 3, y1: -12, x2: 11, y2: -8 }]
    },
    angry: {
        mouth: quadratic([-9, 12], [0, 2], [9, 12]),
        brows: [{ x1: -11, y1: -12, x2: -3, y2: -8 }, { x1: 3, y1: -8, x2: 11, y2: -12 }]
    },
    neutral: {
        mouth: { kind: "line", line: { x1: -9, y1: 9, x2: 9, y2: 9 } },
        brows: [
            { x1: -7 - NEUTRAL_BROW_HALF, y1: -10, x2: -7 + NEUTRAL_BROW_HALF, y2: -10 },
            { x1: 7 - NEUTRAL_BROW_HALF, y1: -10, x2: 7 + NEUTRAL_BROW_HALF, y2: -10 }
        ]
    }
}

export const EFS_FIELD = {
    SIZE: 320,
    CENTRE: 160,
    RING_RADIUS: 95,
    POSITIONS: 8
} as const

// the exact (unrounded) centre of position `index` (0 = top, clockwise)
export function exactPositionCentre(index: number): [number, number] {
    const angle = (index * Math.PI) / 4
    return [EFS_FIELD.CENTRE + EFS_FIELD.RING_RADIUS * Math.sin(angle), EFS_FIELD.CENTRE - EFS_FIELD.RING_RADIUS * Math.cos(angle)]
}

// the drawn centres, rounded to whole CSS pixels:
// (160,65) (227,93) (255,160) (227,227) (160,255) (93,227) (65,160) (93,93)
export const EFS_POSITION_CENTRES: ReadonlyArray<readonly [number, number]> = Array.from({ length: EFS_FIELD.POSITIONS }, (_, index) => {
    const [x, y] = exactPositionCentre(index)
    return [Math.round(x), Math.round(y)] as const
})

// the length of a straight stroke
export function lineLength(line: EfsLine): number {
    return Math.hypot(line.x2 - line.x1, line.y2 - line.y1)
}

// the arc length of a quadratic Bezier curve, numerically (n segments)
export function quadraticLength(from: readonly [number, number], control: readonly [number, number], to: readonly [number, number], segments = 2000): number {
    let length = 0
    let previous: [number, number] = [from[0], from[1]]
    for (let step = 1; step <= segments; step++) {
        const t = step / segments
        const u = 1 - t
        const point: [number, number] = [
            u * u * from[0] + 2 * u * t * control[0] + t * t * to[0],
            u * u * from[1] + 2 * u * t * control[1] + t * t * to[1]
        ]
        length += Math.hypot(point[0] - previous[0], point[1] - previous[1])
        previous = point
    }
    return length
}

// the y of a quadratic curve's vertex (t = 0.5) for a symmetric curve
export function quadraticApexY(from: readonly [number, number], control: readonly [number, number], to: readonly [number, number]): number {
    return 0.25 * from[1] + 0.5 * control[1] + 0.25 * to[1]
}
