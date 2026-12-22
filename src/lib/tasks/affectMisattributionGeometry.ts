// The geometry rules of the AMP's own symbols and of its mask (affect_misattribution,
// material version 1), shared by the seeded generator
// (scripts/amp/generateSymbols.cjs, which loads this file) and the unit tests,
// which check the frozen material (affectMisattributionMaterials.ts) again.
//
// A symbol (specification, section 4) is six black open strokes of equal width
// on white in a square field of 160 x 160 CSS px: two horizontal, two vertical
// and two diagonal straight strokes, with two to four crossings, no closed
// outline, ink between 10 % and 20 % of the field, and every stroke completely
// inside the central 80 % (16 to 144 px). The stroke width is fixed at 6 px
// with flat ends (SVG stroke-linecap butt), so a stroke is exactly the
// rectangle around its centre line.
//
// What this module decides, and how:
// - a crossing is a proper crossing of two centre lines at least 10 px from
//   every end of both strokes (no touching ends, no T or L joints);
// - strokes that do not cross keep their centre lines at least 14 px apart
//   (a visible gap of at least 8 px), so nothing closes or merges by touching;
// - two crossings lie at least 12 px apart;
// - no closed outline: straight strokes cross at most once, so a closed
//   outline exists exactly when the graph of strokes (nodes) and crossings
//   (edges) has a cycle; it must be a forest. A gap of a few pixels does not
//   open an outline for the eye, so two strokes whose centre lines come
//   closer than 22 px also count as joined here: the graph of crossings and
//   such near pairs must be a forest too (no box or triangle with small gaps);
// - no frame: a stroke whose two ends are both joined to other strokes (a
//   crossing or a near pair at each end) reads as a bracket, a step or a
//   letter (C, U, Z, N, the box-like CJK radicals), so no stroke may have
//   other strokes near both of its ends;
// - no dominant cross: a horizontal and a vertical stroke, or the two
//   diagonals, that cross each other away from both their ends (between 20 %
//   and 80 % of each length) form a plus, a Latin cross or an x;
// - ink: the exact area of the six rectangles minus their overlaps at the
//   crossings (a parallelogram of width^2 / |sin angle| each), and the share
//   counted on a raster of 4 x 4 samples per CSS pixel (the tests use both);
// - distinct symbols: on a raster of one sample per CSS pixel, two symbols
//   share at most half of their ink (intersection over union <= 0.5).
// Letters, digits, faces, hearts, weapons and known symbols are ruled out by
// the editorial screening of the contact sheet, not by this module.
//
// The mask (section 4): a 16 x 16 grid of 10 x 10 CSS px cells, exactly 128
// black and 128 white, stored as a string of 256 characters "0" (white) and
// "1" (black), row by row from the top left.
//
// No imports: the generator and the unit tests load it directly.

export const AMP_SYMBOL_GEOMETRY = {
    FIELD_PX: 160,
    STROKE_WIDTH_PX: 6,
    // the central 80 % of the field
    INNER_MIN_PX: 16,
    INNER_MAX_PX: 144,
    MIN_CROSSINGS: 2,
    MAX_CROSSINGS: 4,
    // ink share of the field
    MIN_INK: 0.1,
    MAX_INK: 0.2,
    // a crossing at least this far from every end of both strokes
    CROSSING_MARGIN_PX: 10,
    // centre lines of strokes that do not cross at least this far apart
    MIN_GAP_PX: 14,
    // closer than this, two strokes count as joined for the outline and
    // frame rules (a gap of 20 px between the strokes' edges)
    NEAR_PX: 26,
    // two crossings at least this far apart
    MIN_CROSSING_DISTANCE_PX: 12,
    // a cross away from both ends: between these fractions of each length
    MIDDLE_FROM: 0.2,
    MIDDLE_TO: 0.8,
    // diagonals: between these angles to the horizontal (degrees)
    DIAGONAL_MIN_DEG: 25,
    DIAGONAL_MAX_DEG: 65,
    // distinct symbols: at most this share of common ink (raster IoU)
    MAX_OVERLAP: 0.5
} as const

export const AMP_MASK_GEOMETRY = {
    CELLS: 16,
    CELL_PX: 10,
    BLACK: 128
} as const

export type AmpStrokeKind = "H" | "V" | "D"

// one stroke: its centre line from (x1, y1) to (x2, y2) in CSS px of the field
export interface AmpStroke {
    kind: AmpStrokeKind
    x1: number
    y1: number
    x2: number
    y2: number
}

export interface AmpCrossing {
    a: number
    b: number
    x: number
    y: number
    // the crossing's place along each stroke (0 at the start, 1 at the end)
    ta: number
    tb: number
}

const { STROKE_WIDTH_PX: W } = AMP_SYMBOL_GEOMETRY

export function strokeLength(stroke: AmpStroke): number {
    return Math.hypot(stroke.x2 - stroke.x1, stroke.y2 - stroke.y1)
}

// the angle to the horizontal in degrees, -90 to 90
export function strokeAngleDeg(stroke: AmpStroke): number {
    const dx = stroke.x2 - stroke.x1
    const dy = stroke.y2 - stroke.y1
    let angle = (Math.atan2(dy, dx) * 180) / Math.PI
    if (angle > 90) angle -= 180
    if (angle <= -90) angle += 180
    return angle
}

// the four corners of the stroke's rectangle (flat ends)
export function strokeCorners(stroke: AmpStroke): Array<[number, number]> {
    const length = strokeLength(stroke)
    const ux = (stroke.x2 - stroke.x1) / length
    const uy = (stroke.y2 - stroke.y1) / length
    const px = -uy * (W / 2)
    const py = ux * (W / 2)
    return [
        [stroke.x1 + px, stroke.y1 + py],
        [stroke.x2 + px, stroke.y2 + py],
        [stroke.x2 - px, stroke.y2 - py],
        [stroke.x1 - px, stroke.y1 - py]
    ]
}

export function isInsideCentral(stroke: AmpStroke): boolean {
    const { INNER_MIN_PX: low, INNER_MAX_PX: high } = AMP_SYMBOL_GEOMETRY
    return strokeCorners(stroke).every(([x, y]) => x >= low - 1e-9 && x <= high + 1e-9 && y >= low - 1e-9 && y <= high + 1e-9)
}

// does the stroke have the direction of its kind?
export function hasKindDirection(stroke: AmpStroke): boolean {
    if (stroke.kind === "H") return stroke.y1 === stroke.y2 && stroke.x1 !== stroke.x2
    if (stroke.kind === "V") return stroke.x1 === stroke.x2 && stroke.y1 !== stroke.y2
    const angle = Math.abs(strokeAngleDeg(stroke))
    return angle >= AMP_SYMBOL_GEOMETRY.DIAGONAL_MIN_DEG && angle <= AMP_SYMBOL_GEOMETRY.DIAGONAL_MAX_DEG
}

// the crossing of two centre lines strictly inside both, or null
export function centreLineCrossing(a: AmpStroke, b: AmpStroke): { x: number; y: number; ta: number; tb: number } | null {
    const rx = a.x2 - a.x1
    const ry = a.y2 - a.y1
    const sx = b.x2 - b.x1
    const sy = b.y2 - b.y1
    const denominator = rx * sy - ry * sx
    if (Math.abs(denominator) < 1e-12) return null
    const qx = b.x1 - a.x1
    const qy = b.y1 - a.y1
    const ta = (qx * sy - qy * sx) / denominator
    const tb = (qx * ry - qy * rx) / denominator
    if (ta <= 0 || ta >= 1 || tb <= 0 || tb >= 1) return null
    return { x: a.x1 + ta * rx, y: a.y1 + ta * ry, ta, tb }
}

function pointSegmentDistance(px: number, py: number, s: AmpStroke): number {
    const dx = s.x2 - s.x1
    const dy = s.y2 - s.y1
    const lengthSquared = dx * dx + dy * dy
    const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - s.x1) * dx + (py - s.y1) * dy) / lengthSquared))
    return Math.hypot(px - (s.x1 + t * dx), py - (s.y1 + t * dy))
}

// the least distance between two centre lines (0 when they cross)
export function centreLineDistance(a: AmpStroke, b: AmpStroke): number {
    if (centreLineCrossing(a, b)) return 0
    return Math.min(
        pointSegmentDistance(a.x1, a.y1, b),
        pointSegmentDistance(a.x2, a.y2, b),
        pointSegmentDistance(b.x1, b.y1, a),
        pointSegmentDistance(b.x2, b.y2, a)
    )
}

export function listCrossings(strokes: readonly AmpStroke[]): AmpCrossing[] {
    const crossings: AmpCrossing[] = []
    for (let a = 0; a < strokes.length; a++) {
        for (let b = a + 1; b < strokes.length; b++) {
            const hit = centreLineCrossing(strokes[a], strokes[b])
            if (hit) crossings.push({ a, b, ...hit })
        }
    }
    return crossings
}

// no cycle in the graph of strokes and crossings (union-find)
export function isForest(nodeCount: number, edges: ReadonlyArray<{ a: number; b: number }>): boolean {
    const parent = Array.from({ length: nodeCount }, (_, index) => index)
    const find = (node: number): number => {
        let root = node
        while (parent[root] !== root) root = parent[root]
        let current = node
        while (parent[current] !== root) {
            const next = parent[current]
            parent[current] = root
            current = next
        }
        return root
    }
    for (const edge of edges) {
        const ra = find(edge.a)
        const rb = find(edge.b)
        if (ra === rb) return false
        parent[ra] = rb
    }
    return true
}

// the exact ink area: the rectangles minus the overlaps at the crossings
export function exactInkArea(strokes: readonly AmpStroke[]): number {
    const rectangles = strokes.reduce((sum, stroke) => sum + strokeLength(stroke) * W, 0)
    const overlaps = listCrossings(strokes).reduce((sum, crossing) => {
        const a = strokes[crossing.a]
        const b = strokes[crossing.b]
        const cross = Math.abs((a.x2 - a.x1) * (b.y2 - b.y1) - (a.y2 - a.y1) * (b.x2 - b.x1)) / (strokeLength(a) * strokeLength(b))
        return sum + (W * W) / cross
    }, 0)
    return rectangles - overlaps
}

function insideRectangle(x: number, y: number, stroke: AmpStroke, length: number, ux: number, uy: number): boolean {
    const along = (x - stroke.x1) * ux + (y - stroke.y1) * uy
    if (along < 0 || along > length) return false
    const across = (x - stroke.x1) * -uy + (y - stroke.y1) * ux
    return Math.abs(across) <= W / 2
}

// the ink on a raster of samples x samples points per CSS pixel, row by row
export function rasterInk(strokes: readonly AmpStroke[], samples: number): Uint8Array {
    const size = AMP_SYMBOL_GEOMETRY.FIELD_PX * samples
    const ink = new Uint8Array(size * size)
    const prepared = strokes.map((stroke) => {
        const length = strokeLength(stroke)
        return { stroke, length, ux: (stroke.x2 - stroke.x1) / length, uy: (stroke.y2 - stroke.y1) / length }
    })
    for (const { stroke, length, ux, uy } of prepared) {
        // only the samples inside the rectangle's bounding box
        const corners = strokeCorners(stroke)
        const xs = corners.map(([x]) => x)
        const ys = corners.map(([, y]) => y)
        const fromX = Math.max(0, Math.floor(Math.min(...xs) * samples))
        const toX = Math.min(size - 1, Math.ceil(Math.max(...xs) * samples))
        const fromY = Math.max(0, Math.floor(Math.min(...ys) * samples))
        const toY = Math.min(size - 1, Math.ceil(Math.max(...ys) * samples))
        for (let row = fromY; row <= toY; row++) {
            const y = (row + 0.5) / samples
            for (let column = fromX; column <= toX; column++) {
                if (ink[row * size + column]) continue
                if (insideRectangle((column + 0.5) / samples, y, stroke, length, ux, uy)) ink[row * size + column] = 1
            }
        }
    }
    return ink
}

export function rasterInkShare(strokes: readonly AmpStroke[], samples = 4): number {
    const ink = rasterInk(strokes, samples)
    let count = 0
    for (let index = 0; index < ink.length; index++) count += ink[index]
    return count / ink.length
}

// the share of common ink of two rasters of the same size
export function rasterOverlap(a: Uint8Array, b: Uint8Array): number {
    let both = 0
    let either = 0
    for (let index = 0; index < a.length; index++) {
        if (a[index] && b[index]) both++
        if (a[index] || b[index]) either++
    }
    return either === 0 ? 0 : both / either
}

export interface AmpSymbolCheck {
    valid: boolean
    // the rules the symbol breaks (empty when valid)
    faults: string[]
    crossings: number
    // the exact ink share of the field
    ink: number
}

// the strokes joined for the outline rule: crossings and near pairs
export function joinedPairs(strokes: readonly AmpStroke[]): Array<{ a: number; b: number }> {
    const pairs: Array<{ a: number; b: number }> = []
    for (let a = 0; a < strokes.length; a++) {
        for (let b = a + 1; b < strokes.length; b++) {
            if (centreLineDistance(strokes[a], strokes[b]) < AMP_SYMBOL_GEOMETRY.NEAR_PX) pairs.push({ a, b })
        }
    }
    return pairs
}

// a stroke with other strokes near both of its ends (a frame, a step, a letter)
export function framingStroke(strokes: readonly AmpStroke[]): number | null {
    const near = AMP_SYMBOL_GEOMETRY.NEAR_PX
    for (let index = 0; index < strokes.length; index++) {
        const stroke = strokes[index]
        const ends: Array<[number, number]> = [[stroke.x1, stroke.y1], [stroke.x2, stroke.y2]]
        const joined = ends.map(([x, y]) => strokes.some((other, at) => at !== index && pointSegmentDistance(x, y, other) < near))
        if (joined[0] && joined[1]) return index
    }
    return null
}

// the rules that already hold for part of a symbol (the generator places
// the strokes one by one): directions, the central area, at most four
// crossings, joints, a dominant cross, close crossings, touching strokes,
// the two outline rules and the frame rule
export function partialFaults(strokes: readonly AmpStroke[]): string[] {
    const faults: string[] = []
    const g = AMP_SYMBOL_GEOMETRY
    if (!strokes.every(hasKindDirection)) faults.push("direction")
    if (!strokes.every(isInsideCentral)) faults.push("outside")
    const crossings = listCrossings(strokes)
    if (crossings.length > g.MAX_CROSSINGS) faults.push("crossingCount")
    for (const crossing of crossings) {
        const a = strokes[crossing.a]
        const b = strokes[crossing.b]
        const la = strokeLength(a)
        const lb = strokeLength(b)
        const margin = Math.min(crossing.ta * la, (1 - crossing.ta) * la, crossing.tb * lb, (1 - crossing.tb) * lb)
        if (margin < g.CROSSING_MARGIN_PX) faults.push("joint")
        const middle = (t: number) => t >= g.MIDDLE_FROM && t <= g.MIDDLE_TO
        const pair = [a.kind, b.kind].sort().join("")
        if ((pair === "HV" || pair === "DD") && middle(crossing.ta) && middle(crossing.tb)) faults.push("dominantCross")
    }
    for (let i = 0; i < crossings.length; i++) {
        for (let j = i + 1; j < crossings.length; j++) {
            if (Math.hypot(crossings[i].x - crossings[j].x, crossings[i].y - crossings[j].y) < g.MIN_CROSSING_DISTANCE_PX) faults.push("crossingsClose")
        }
    }
    for (let a = 0; a < strokes.length; a++) {
        for (let b = a + 1; b < strokes.length; b++) {
            if (centreLineCrossing(strokes[a], strokes[b])) continue
            if (centreLineDistance(strokes[a], strokes[b]) < g.MIN_GAP_PX) faults.push("touching")
        }
    }
    if (!isForest(strokes.length, crossings)) faults.push("closedOutline")
    if (!isForest(strokes.length, joinedPairs(strokes))) faults.push("nearOutline")
    if (framingStroke(strokes) !== null) faults.push("frame")
    if (exactInkArea(strokes) / (g.FIELD_PX * g.FIELD_PX) > g.MAX_INK) faults.push("ink")
    return Array.from(new Set(faults))
}

// every rule of a single symbol (the raster share is the tests' cross-check)
export function checkSymbol(strokes: readonly AmpStroke[]): AmpSymbolCheck {
    const g = AMP_SYMBOL_GEOMETRY
    const faults = partialFaults(strokes)
    const kinds = strokes.map((stroke) => stroke.kind)
    if (strokes.length !== 6) faults.push("strokes")
    if (kinds.filter((kind) => kind === "H").length !== 2 || kinds.filter((kind) => kind === "V").length !== 2 || kinds.filter((kind) => kind === "D").length !== 2) faults.push("kinds")
    const crossings = listCrossings(strokes)
    if (crossings.length < g.MIN_CROSSINGS && !faults.includes("crossingCount")) faults.push("crossingCount")
    const ink = exactInkArea(strokes) / (g.FIELD_PX * g.FIELD_PX)
    if (ink < g.MIN_INK && !faults.includes("ink")) faults.push("ink")
    return { valid: faults.length === 0, faults: Array.from(new Set(faults)), crossings: crossings.length, ink }
}

export interface AmpMaskCheck {
    valid: boolean
    cells: number
    black: number
}

export function checkMask(mask: string): AmpMaskCheck {
    const cells = AMP_MASK_GEOMETRY.CELLS * AMP_MASK_GEOMETRY.CELLS
    const black = Array.from(mask).filter((cell) => cell === "1").length
    const valid = mask.length === cells && /^[01]+$/.test(mask) && black === AMP_MASK_GEOMETRY.BLACK
    return { valid, cells: mask.length, black }
}
