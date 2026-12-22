// The scenes of the change blindness task (change_blindness, v0.20.8,
// material version cb-scenes-1): fourteen flat everyday scenes drawn in code
// (two practice scenes p, q and twelve main scenes a-l in two sets of six),
// no photographs, no icon library, no stock or generated pictures, no
// writing of any kind. Every scene is a list of shapes in an 800 x 600
// coordinate system; each shape is either background (sky, ground, walls,
// terrain) or one countable object, drawn as a group. Exactly one object per
// scene is the change object: version A shows the whole scene, version A'
// the same list without that group (whatever lies behind it is drawn in
// full, so nothing leaves a hole). Pure data and pure helpers: the runner,
// the lecturer panel, the contact sheets and the unit tests all read the
// same shapes (ChangeBlindnessScene.tsx renders them). The art types and the
// box helper are copied from schemaSceneArt.ts, never imported (no
// dependency between tasks). Paths use only absolute M, L, Q, C and Z
// commands, so their numbers are coordinate pairs whose box bounds the
// drawn curve.

// --- the material constants -------------------------------------------------------------
// CHB_SCENE (geometry, grid, ladder, the blank's grey, the drawing rules) and
// the material version live in the task's block of taskMetadata.ts; this
// module re-exports them for the renderer, the panel and the tests.
import { CHB_MATERIAL_VERSION, CHB_SCENE } from "./taskMetadata"

export { CHB_MATERIAL_VERSION, CHB_SCENE }

// --- the art types (copied from schemaSceneArt.ts) -----------------------------------------

export interface Paint {
    fill?: string
    stroke?: string
    sw?: number
    opacity?: number
    cap?: "round" | "butt"
    join?: "round" | "miter"
}

// a group's rotation (degrees, clockwise) and optional scale about a centre
export interface GroupTransform {
    deg: number
    cx: number
    cy: number
    scale?: number
}

// the SVG transform of a group: about its centre, scale first, then the rotation
export function groupTransform(transform: GroupTransform): string {
    const scale = transform.scale !== undefined && transform.scale !== 1 ? ` scale(${transform.scale})` : ""
    return `translate(${transform.cx} ${transform.cy}) rotate(${transform.deg})${scale} translate(${-transform.cx} ${-transform.cy})`
}

export type ArtShape =
    | ({ kind: "rect"; x: number; y: number; w: number; h: number; rx?: number } & Paint)
    | ({ kind: "circle"; cx: number; cy: number; r: number } & Paint)
    | ({ kind: "ellipse"; cx: number; cy: number; rx: number; ry: number } & Paint)
    | ({ kind: "line"; x1: number; y1: number; x2: number; y2: number } & Paint)
    | ({ kind: "poly"; points: readonly number[]; closed: boolean } & Paint)
    | ({ kind: "path"; d: string } & Paint)
    | { kind: "group"; rotate?: GroupTransform; children: readonly ArtShape[] }

export type ArtShapes = readonly ArtShape[]

// --- the scene types ----------------------------------------------------------------------

export type ChbSceneId = "p" | "q" | "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l"
export type ChbSceneSetId = 1 | 2 | "practice"
export type ChbInterest = "central" | "marginal"
export type ChbLayer = "background" | "object"
export type ChbVersion = "A" | "Aprime"

// a background shape: sky, ground, walls, terrain (never counted)
export type ChbBackgroundShape = Exclude<ArtShape, { kind: "group" }> & { layer: "background" }

// one countable object: a group; exactly one per scene carries change: true
export interface ChbObjectGroup {
    kind: "group"
    layer: "object"
    children: readonly ArtShape[]
    rotate?: GroupTransform
    change?: true
}

export type ChbSceneShape = ChbBackgroundShape | ChbObjectGroup

export interface ChbText {
    de: string
    en: string
}

export interface ChbSceneDefinition {
    id: ChbSceneId
    name: ChbText
    set: ChbSceneSetId
    interest: ChbInterest
    // the field (0-11) the change object lies in: 4 * row + column
    changeField: number
    // the description of the change (lecturer panel, guide, CSV guide; never the runner)
    change: ChbText
    shapes: readonly ChbSceneShape[]
}

// --- boxes (copied from schemaSceneArt.ts) ----------------------------------------------------

export interface ArtBox {
    minX: number
    minY: number
    maxX: number
    maxY: number
}

function pathPoints(d: string): number[] {
    if (/[^MLQCZ0-9.\s,-]/.test(d)) throw new Error(`unsupported path command in ${d}`)
    const numbers = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
    if (numbers.length % 2 !== 0) throw new Error(`odd coordinate count in ${d}`)
    return numbers
}

function rotatePoint(x: number, y: number, rotate: GroupTransform): [number, number] {
    const angle = (rotate.deg * Math.PI) / 180
    const factor = rotate.scale ?? 1
    const dx = (x - rotate.cx) * factor
    const dy = (y - rotate.cy) * factor
    return [rotate.cx + dx * Math.cos(angle) - dy * Math.sin(angle), rotate.cy + dx * Math.sin(angle) + dy * Math.cos(angle)]
}

// the corner points (with the stroke's half width) of a shape, before a rotation
function shapeCorners(shape: Exclude<ArtShape, { kind: "group" }>): Array<[number, number]> {
    const half = shape.stroke ? (shape.sw ?? 1) / 2 : 0
    const box = (minX: number, minY: number, maxX: number, maxY: number): Array<[number, number]> => [
        [minX - half, minY - half], [maxX + half, minY - half], [maxX + half, maxY + half], [minX - half, maxY + half]
    ]
    const pairs = (values: readonly number[]) => {
        const xs = values.filter((_, index) => index % 2 === 0)
        const ys = values.filter((_, index) => index % 2 === 1)
        return box(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys))
    }
    switch (shape.kind) {
        case "rect": return box(shape.x, shape.y, shape.x + shape.w, shape.y + shape.h)
        case "circle": return box(shape.cx - shape.r, shape.cy - shape.r, shape.cx + shape.r, shape.cy + shape.r)
        case "ellipse": return box(shape.cx - shape.rx, shape.cy - shape.ry, shape.cx + shape.rx, shape.cy + shape.ry)
        case "line": return box(Math.min(shape.x1, shape.x2), Math.min(shape.y1, shape.y2), Math.max(shape.x1, shape.x2), Math.max(shape.y1, shape.y2))
        case "poly": return pairs(shape.points)
        case "path": return pairs(pathPoints(shape.d))
    }
}

// the box around every drawn point, strokes included (a conservative bound:
// a rotated shape counts with its rotated corners)
export function artBox(shapes: readonly ArtShape[], rotate?: GroupTransform): ArtBox {
    const box: ArtBox = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
    const take = ([x, y]: [number, number]) => {
        const [px, py] = rotate ? rotatePoint(x, y, rotate) : [x, y]
        box.minX = Math.min(box.minX, px)
        box.minY = Math.min(box.minY, py)
        box.maxX = Math.max(box.maxX, px)
        box.maxY = Math.max(box.maxY, py)
    }
    for (const shape of shapes) {
        if (shape.kind === "group") {
            const inner = artBox(shape.children, shape.rotate)
            for (const corner of [[inner.minX, inner.minY], [inner.maxX, inner.minY], [inner.maxX, inner.maxY], [inner.minX, inner.maxY]] as Array<[number, number]>) take(corner)
        } else {
            for (const corner of shapeCorners(shape)) take(corner)
        }
    }
    return box
}

// --- the shape helpers ------------------------------------------------------------------------

const OUTLINE = CHB_SCENE.OUTLINE
const OUTLINE_WIDTH = 2.2

const r2 = (value: number) => Math.round(value * 100) / 100

const rect = (x: number, y: number, w: number, h: number, paint: Paint & { rx?: number } = {}): ArtShape => ({ kind: "rect", x, y, w, h, ...paint })
const circle = (cx: number, cy: number, r: number, paint: Paint = {}): ArtShape => ({ kind: "circle", cx, cy, r, ...paint })
const ellipse = (cx: number, cy: number, rx: number, ry: number, paint: Paint = {}): ArtShape => ({ kind: "ellipse", cx, cy, rx, ry, ...paint })
const line = (x1: number, y1: number, x2: number, y2: number, paint: Paint = {}): ArtShape => ({ kind: "line", x1, y1, x2, y2, cap: "round", ...paint })
const poly = (points: readonly number[], paint: Paint = {}): ArtShape => ({ kind: "poly", points, closed: true, join: "round", ...paint })
const polyline = (points: readonly number[], paint: Paint = {}): ArtShape => ({ kind: "poly", points, closed: false, join: "round", cap: "round", ...paint })
const path = (d: string, paint: Paint = {}): ArtShape => ({ kind: "path", d, join: "round", ...paint })
const rotated = (children: readonly ArtShape[], deg: number, cx: number, cy: number): ArtShape => ({ kind: "group", rotate: { deg, cx, cy }, children })
// a filled shape with the dark outline every object has
const outlined = (fill: string, sw = OUTLINE_WIDTH): Paint => ({ fill, stroke: OUTLINE, sw })
// a dark line (handles, hands, wires)
const ink = (sw = OUTLINE_WIDTH): Paint => ({ stroke: OUTLINE, sw })
// a thick line with an outline: the dark line first, the coloured one on top
const outlinedLine = (x1: number, y1: number, x2: number, y2: number, colour: string, width: number): ArtShape[] => [
    line(x1, y1, x2, y2, { stroke: OUTLINE, sw: width + 2 * OUTLINE_WIDTH }),
    line(x1, y1, x2, y2, { stroke: colour, sw: width })
]
// overlapping circles with one outline around their union (clouds, crowns, bushes)
function blob(circles: ReadonlyArray<readonly [number, number, number]>, fill: string): ArtShape[] {
    return [
        ...circles.map(([cx, cy, r]) => circle(cx, cy, r + OUTLINE_WIDTH / 2, { fill: OUTLINE, stroke: OUTLINE, sw: OUTLINE_WIDTH })),
        ...circles.map(([cx, cy, r]) => circle(cx, cy, r, { fill }))
    ]
}

// one shape moved and scaled: x' = fx(x), y' = fy(y), lengths times |scale|
function mapShape(shape: ArtShape, fx: (value: number) => number, fy: (value: number) => number, scale: number, flip: boolean): ArtShape {
    const length = (value: number) => r2(value * Math.abs(scale))
    switch (shape.kind) {
        case "rect": {
            const left = flip ? fx(shape.x + shape.w) : fx(shape.x)
            return { ...shape, x: left, y: fy(shape.y), w: length(shape.w), h: length(shape.h), ...(shape.rx !== undefined ? { rx: length(shape.rx) } : {}) }
        }
        case "circle": return { ...shape, cx: fx(shape.cx), cy: fy(shape.cy), r: length(shape.r) }
        case "ellipse": return { ...shape, cx: fx(shape.cx), cy: fy(shape.cy), rx: length(shape.rx), ry: length(shape.ry) }
        case "line": return { ...shape, x1: fx(shape.x1), y1: fy(shape.y1), x2: fx(shape.x2), y2: fy(shape.y2) }
        case "poly": return { ...shape, points: shape.points.map((value, index) => (index % 2 === 0 ? fx(value) : fy(value))) }
        case "path": {
            let index = 0
            const d = shape.d.replace(/-?\d+(?:\.\d+)?/g, (match) => String(index++ % 2 === 0 ? fx(Number(match)) : fy(Number(match))))
            return { ...shape, d }
        }
        case "group": {
            const children = shape.children.map((child) => mapShape(child, fx, fy, scale, flip))
            if (!shape.rotate) return { kind: "group", children }
            return { kind: "group", children, rotate: { ...shape.rotate, deg: flip ? -shape.rotate.deg : shape.rotate.deg, cx: fx(shape.rotate.cx), cy: fy(shape.rotate.cy) } }
        }
    }
}

// shapes drawn around a local origin, placed at (x, y) with a scale (and a
// horizontal mirror image when flip is set)
function place(shapes: readonly ArtShape[], x: number, y: number, scale = 1, flip = false): ArtShape[] {
    const fx = (value: number) => r2(flip ? x - value * scale : x + value * scale)
    const fy = (value: number) => r2(y + value * scale)
    return shapes.map((shape) => mapShape(shape, fx, fy, scale, flip))
}

// shapes moved so that their box centre lies at (cx, cy)
function centreOn(shapes: readonly ArtShape[], cx: number, cy: number): ArtShape[] {
    const box = artBox(shapes)
    const dx = cx - (box.minX + box.maxX) / 2
    const dy = cy - (box.minY + box.maxY) / 2
    return place(shapes, dx, dy)
}

// a background shape and an object group of a scene
const bg = (shape: ArtShape): ChbBackgroundShape => {
    if (shape.kind === "group") throw new Error("a background shape is never a group")
    return { ...shape, layer: "background" }
}
const obj = (...children: Array<ArtShape | readonly ArtShape[]>): ChbObjectGroup => ({ kind: "group", layer: "object", children: children.flat() })
const changeObj = (...children: Array<ArtShape | readonly ArtShape[]>): ChbObjectGroup => ({ ...obj(...children), change: true })

// --- the palette: muted natural colours in middle tones -------------------------------------
// Large light areas stay at or below a relative luminance of 0.60 (the blank's
// grey sits near the scenes' mean); lighter tones only for small areas.

const SKY = "#93c5fd"
const MEADOW = "#a3c585"
const MEADOW_DARK = "#8fb472"
const SAND = "#cdbb8a"
const SAND_DARK = "#b9a575"
const SNOW = "#b8c4d4"
const SNOW_FAR = "#bfc9d7"
const SNOW_CAP = "#dfe6ef"
const WALL = "#cfc6b4"
const SEA = "#5e93bf"
const SEA_FAR = "#6f9fc7"
const WATER = "#6a9cc4"
const PATH = "#c9b48f"
const PAVING = "#b5aea0"
const ASPHALT = "#7d828a"
const CLOUD = "#e7edf4"
const SUN = "#f0c75e"
const LEAF = "#6f9e52"
const LEAF_DARK = "#5b8a43"
const PINE = "#4f7d4a"
const BARK = "#8b5e3c"
const WOOD = "#a87b50"
const WOOD_DARK = "#7a5535"
const WOOD_LIGHT = "#c9a273"
const FLOOR_WOOD = "#b08d64"
const RED = "#c0504d"
const ROOF_RED = "#b5543c"
const BRICK = "#a65d45"
const ORANGE = "#d9822b"
const YELLOW = "#e3c45a"
const BLUE = "#5a7fb5"
const BLUE_LIGHT = "#8fb0d6"
const TEAL = "#4f9a94"
const GREEN = "#6a9a5b"
const GREY = "#8b929c"
const GREY_LIGHT = "#b4b9c0"
const GREY_DARK = "#5b6370"
const STONE = "#a8a29e"
const CREAM = "#e8e2d4"
const GLASS = "#b9d4e6"
const DARK = "#3f4652"
const PINK = "#d98a9a"
const PURPLE = "#9184bd"
const WICKER = "#b98b52"
const TERRACOTTA = "#c0714f"

// --- generic objects in local coordinates (origin: the middle of the base, y up is negative) ---

// a cloud, about 84 x 44
const cloudArt = (): ArtShape[] => blob([[-26, -14, 14], [-8, -22, 18], [13, -19, 16], [29, -11, 12], [-12, -9, 12], [10, -9, 12]], CLOUD)

// the sun around its centre
function sunArt(r: number): ArtShape[] {
    const rays: ArtShape[] = []
    for (let index = 0; index < 8; index++) {
        const angle = (index * Math.PI) / 4 + Math.PI / 8
        rays.push(...outlinedLine(r2(Math.cos(angle) * (r + 7)), r2(Math.sin(angle) * (r + 7)), r2(Math.cos(angle) * (r + 15)), r2(Math.sin(angle) * (r + 15)), SUN, 4))
    }
    return [...rays, circle(0, 0, r, outlined(SUN))]
}

// a flying bird around its centre, 26 wide
const flyingBirdArt = (): ArtShape[] => [path("M -13 2 Q -7 -7 0 1 Q 7 -7 13 2", { ...ink(2.4), cap: "round" })]

// a small bird sitting, facing right
function sittingBirdArt(colour: string): ArtShape[] {
    return [
        line(-3, -4, -4, 0, ink(1.8)),
        line(3, -4, 4, 0, ink(1.8)),
        poly([-9, -12, -21, -17, -19, -8], outlined(colour)),
        ellipse(0, -11, 12, 8, outlined(colour)),
        poly([13, -22, 21, -20, 13, -17], outlined(ORANGE, 1.6)),
        circle(9, -20, 6.5, outlined(colour)),
        circle(11, -21, 1.3, { fill: OUTLINE })
    ]
}

// a broad-leaved tree, about 100 high
function treeArt(crown = LEAF): ArtShape[] {
    return [
        rect(-7, -52, 14, 52, outlined(BARK)),
        ...blob([[0, -72, 28], [-22, -60, 20], [22, -60, 20], [-13, -88, 19], [13, -88, 19]], crown)
    ]
}

// a fir, 100 high, with or without snow
function firArt(snowy: boolean): ArtShape[] {
    const shapes: ArtShape[] = [
        rect(-5, -14, 10, 14, outlined(BARK)),
        poly([-32, -12, 32, -12, 0, -58], outlined(PINE)),
        poly([-26, -40, 26, -40, 0, -80], outlined(PINE)),
        poly([-19, -64, 19, -64, 0, -100], outlined(PINE))
    ]
    if (snowy) {
        shapes.push(
            poly([-32, -12, 32, -12, 26, -18, 14, -15, 2, -19, -12, -15, -24, -18], outlined(SNOW_CAP, 1.6)),
            poly([-26, -40, 26, -40, 20, -46, 8, -43, -4, -47, -16, -43], outlined(SNOW_CAP, 1.6)),
            poly([0, -100, 9, -86, 3, -88, -3, -85, -9, -86], outlined(SNOW_CAP, 1.6))
        )
    }
    return shapes
}

// a bush, about 72 x 40
const bushArt = (colour = LEAF_DARK): ArtShape[] => blob([[-22, -13, 14], [0, -20, 19], [22, -13, 14], [-9, -9, 10], [11, -9, 10]], colour)

// a flower on a stem, h high
function flowerArt(colour: string, h = 46): ArtShape[] {
    const petals: ArtShape[] = []
    for (let index = 0; index < 5; index++) {
        const angle = (index * 2 * Math.PI) / 5 - Math.PI / 2
        petals.push(circle(r2(Math.cos(angle) * 7), r2(-h + Math.sin(angle) * 7), 6, outlined(colour, 2)))
    }
    return [
        ...outlinedLine(0, 0, 0, -h + 6, LEAF_DARK, 2.5),
        ellipse(6, r2(-h * 0.4), 7, 3.5, outlined(LEAF, 1.6)),
        ...petals,
        circle(0, -h, 4.5, outlined(YELLOW, 1.6))
    ]
}

// a street lamp, h high
function lampArt(h = 160): ArtShape[] {
    return [
        rect(-3, -h, 6, h, outlined(GREY_DARK)),
        rect(-8, -10, 16, 10, outlined(GREY_DARK)),
        poly([-10, -h, 10, -h, 13, -h - 24, -13, -h - 24], outlined("#e9dca8")),
        poly([-16, -h - 24, 16, -h - 24, 0, -h - 34], outlined(GREY_DARK))
    ]
}

// a park bench, about 116 wide
function benchArt(colour = WOOD): ArtShape[] {
    return [
        rect(-48, -14, 6, 14, outlined(GREY_DARK)),
        rect(42, -14, 6, 14, outlined(GREY_DARK)),
        rect(-46, -48, 5, 30, outlined(GREY_DARK)),
        rect(41, -48, 5, 30, outlined(GREY_DARK)),
        rect(-55, -48, 110, 9, { ...outlined(colour), rx: 2 }),
        rect(-55, -36, 110, 8, { ...outlined(colour), rx: 2 }),
        rect(-58, -22, 116, 8, { ...outlined(colour), rx: 2 })
    ]
}

// a litter bin, about 40 x 58
function binArt(colour = GREY): ArtShape[] {
    return [
        poly([-17, -52, 17, -52, 14, 0, -14, 0], outlined(colour)),
        line(-7, -44, -6, -8, ink(1.6)),
        line(7, -44, 6, -8, ink(1.6)),
        rect(-20, -58, 40, 7, { ...outlined(GREY_DARK), rx: 2 })
    ]
}

// a bicycle, about 106 x 62
function bicycleArt(colour = BLUE): ArtShape[] {
    const frame = [-32, -20, -6, -20, 8, -44, -18, -44, -32, -20]
    return [
        circle(-32, -20, 19, { stroke: OUTLINE, sw: 4 }),
        circle(32, -20, 19, { stroke: OUTLINE, sw: 4 }),
        circle(-32, -20, 3, { fill: OUTLINE }),
        circle(32, -20, 3, { fill: OUTLINE }),
        polyline(frame, { stroke: OUTLINE, sw: 7 }),
        line(-6, -20, -18, -44, { stroke: OUTLINE, sw: 7 }),
        line(8, -44, 32, -20, { stroke: OUTLINE, sw: 7 }),
        line(8, -44, 6, -54, { stroke: OUTLINE, sw: 7 }),
        polyline(frame, { stroke: colour, sw: 3 }),
        line(-6, -20, -18, -44, { stroke: colour, sw: 3 }),
        line(8, -44, 32, -20, { stroke: colour, sw: 3 }),
        line(8, -44, 6, -54, { stroke: colour, sw: 3 }),
        line(-18, -44, -21, -52, ink(3)),
        rect(-30, -56, 18, 5, { ...outlined(DARK, 2), rx: 2 }),
        line(0, -55, 13, -55, ink(3.5))
    ]
}

// a wooden crate, w x h
function crateArt(w = 60, h = 40, colour = WOOD_LIGHT): ArtShape[] {
    return [
        rect(-w / 2, -h, w, h, outlined(colour)),
        line(-w / 2 + 3, -h / 2, w / 2 - 3, -h / 2, ink(1.4)),
        line(-w / 2 + 6, -h + 3, -w / 2 + 6, -3, ink(1.4)),
        line(w / 2 - 6, -h + 3, w / 2 - 6, -3, ink(1.4))
    ]
}

// a barrel, about 44 x 58
function barrelArt(colour = WOOD): ArtShape[] {
    return [
        path("M -18 0 Q -24 -29 -18 -58 L 18 -58 Q 24 -29 18 0 Z", outlined(colour)),
        line(-21, -15, 21, -15, ink(2)),
        line(-21, -43, 21, -43, ink(2)),
        line(-6, -56, -7, -2, { stroke: WOOD_DARK, sw: 1.5 }),
        line(6, -56, 7, -2, { stroke: WOOD_DARK, sw: 1.5 })
    ]
}

// a wicker basket, about 80 x 58
function basketArt(colour = WICKER): ArtShape[] {
    return [
        path("M -24 -30 Q 0 -66 24 -30", { stroke: OUTLINE, sw: 7 }),
        path("M -24 -30 Q 0 -66 24 -30", { stroke: colour, sw: 3 }),
        poly([-38, -32, 38, -32, 30, 0, -30, 0], outlined(colour)),
        rect(-40, -36, 80, 7, { ...outlined(colour), rx: 3 }),
        line(-34, -20, 34, -20, { stroke: WOOD_DARK, sw: 1.5 }),
        line(-32, -10, 32, -10, { stroke: WOOD_DARK, sw: 1.5 }),
        line(-14, -29, -12, -2, { stroke: WOOD_DARK, sw: 1.5 }),
        line(0, -29, 0, -2, { stroke: WOOD_DARK, sw: 1.5 }),
        line(14, -29, 12, -2, { stroke: WOOD_DARK, sw: 1.5 })
    ]
}

// a bucket with a handle, w wide at the rim
function bucketArt(colour: string, w = 44, h = 44): ArtShape[] {
    return [
        path(`M ${-w / 2 + 2} ${-h + 4} Q 0 ${-h - 22} ${w / 2 - 2} ${-h + 4}`, { stroke: OUTLINE, sw: 3 }),
        poly([-w / 2, -h, w / 2, -h, w / 2 - 6, 0, -w / 2 + 6, 0], outlined(colour)),
        rect(-w / 2 - 2, -h - 2, w + 4, 7, { ...outlined(colour), rx: 2 })
    ]
}

// a mug, body w x h with a handle on the right
function mugArt(colour: string, w = 28, h = 30): ArtShape[] {
    return [
        path(`M ${w / 2 - 1} ${-h * 0.75} Q ${w / 2 + 12} ${-h * 0.75} ${w / 2 + 12} ${-h * 0.45} Q ${w / 2 + 12} ${-h * 0.2} ${w / 2 - 1} ${-h * 0.25}`, { stroke: OUTLINE, sw: 7 }),
        path(`M ${w / 2 - 1} ${-h * 0.75} Q ${w / 2 + 12} ${-h * 0.75} ${w / 2 + 12} ${-h * 0.45} Q ${w / 2 + 12} ${-h * 0.2} ${w / 2 - 1} ${-h * 0.25}`, { stroke: colour, sw: 3 }),
        rect(-w / 2, -h, w, h, { ...outlined(colour), rx: 3 })
    ]
}

// a drinking glass or jar, w x h
function jarArt(w = 22, h = 32, fill = GLASS, lid?: string): ArtShape[] {
    const shapes: ArtShape[] = [rect(-w / 2, -h, w, h, { ...outlined(fill), rx: 3 }), line(-w / 2 + 5, -h + 6, -w / 2 + 5, -8, { stroke: "#eef4f8", sw: 2.5 })]
    if (lid) shapes.push(rect(-w / 2 - 1, -h - 6, w + 2, 7, { ...outlined(lid, 2), rx: 2 }))
    return shapes
}

// a vase, w x h
function vaseArt(colour: string, w = 26, h = 40): ArtShape[] {
    return [path(`M ${-w * 0.3} 0 Q ${-w * 0.6} ${-h * 0.45} ${-w * 0.2} ${-h * 0.85} L ${-w * 0.25} ${-h} L ${w * 0.25} ${-h} L ${w * 0.2} ${-h * 0.85} Q ${w * 0.6} ${-h * 0.45} ${w * 0.3} 0 Z`, outlined(colour))]
}

// a potted plant: a pot and leaves
function pottedPlantArt(pot = TERRACOTTA, leaf = LEAF, size = 1): ArtShape[] {
    return place([
        ...blob([[-12, -38, 11], [10, -40, 11], [0, -50, 12], [-2, -32, 10]], leaf),
        poly([-15, -26, 15, -26, 11, 0, -11, 0], outlined(pot)),
        rect(-17, -30, 34, 7, { ...outlined(pot), rx: 2 })
    ], 0, 0, size)
}

// a book standing (w x h, origin bottom middle)
function bookArt(colour: string, w = 12, h = 40): ArtShape[] {
    return [rect(-w / 2, -h, w, h, { ...outlined(colour, 2), rx: 1 }), line(-w / 2 + 2, -h + 6, w / 2 - 2, -h + 6, { stroke: CREAM, sw: 1.6 })]
}

// a book lying (w x h)
function lyingBookArt(colour: string, w = 50, h = 12): ArtShape[] {
    return [rect(-w / 2, -h, w, h, { ...outlined(colour, 2), rx: 1 }), rect(-w / 2 + 3, -h + 3, w - 6, h - 6, { fill: CREAM })]
}

// a wall clock without digits around its centre: twelve marks and two hands
function clockArt(r: number, rim = DARK): ArtShape[] {
    const marks: ArtShape[] = []
    for (let index = 0; index < 12; index++) {
        const angle = (index * Math.PI) / 6
        const inner = index % 3 === 0 ? r - 9 : r - 6
        marks.push(line(r2(Math.cos(angle) * inner), r2(Math.sin(angle) * inner), r2(Math.cos(angle) * (r - 3)), r2(Math.sin(angle) * (r - 3)), ink(1.6)))
    }
    return [
        circle(0, 0, r + 3, outlined(rim)),
        circle(0, 0, r, { fill: CREAM }),
        ...marks,
        line(0, 0, r2(r * 0.45), r2(-r * 0.3), ink(2.6)),
        line(0, 0, r2(-r * 0.15), r2(-r * 0.7), ink(2)),
        circle(0, 0, 2.5, { fill: OUTLINE })
    ]
}

// a window from its top left corner, with panes and optional curtains
function windowArt(x: number, y: number, w: number, h: number, curtain?: string, frame = CREAM): ArtShape[] {
    const shapes: ArtShape[] = [
        rect(x, y, w, h, outlined(frame)),
        rect(x + 6, y + 6, w - 12, h - 12, { fill: GLASS, stroke: OUTLINE, sw: 1.4 }),
        line(x + w / 2, y + 6, x + w / 2, y + h - 6, { stroke: frame, sw: 5 }),
        line(x + 6, y + h / 2, x + w - 6, y + h / 2, { stroke: frame, sw: 5 }),
        line(x + 12, y + h / 2 - 10, x + w / 2 - 16, y + 16, { stroke: "#e3eef6", sw: 3 }),
        rect(x - 6, y + h, w + 12, 7, { ...outlined(frame), rx: 2 })
    ]
    if (curtain) {
        shapes.push(
            line(x - 14, y - 7, x + w + 14, y - 7, ink(3)),
            path(`M ${x - 14} ${y - 6} L ${x + w * 0.22} ${y - 6} Q ${x + w * 0.1} ${y + h * 0.5} ${x + w * 0.2} ${y + h + 4} L ${x - 14} ${y + h + 4} Z`, outlined(curtain)),
            path(`M ${x + w + 14} ${y - 6} L ${x + w * 0.78} ${y - 6} Q ${x + w * 0.9} ${y + h * 0.5} ${x + w * 0.8} ${y + h + 4} L ${x + w + 14} ${y + h + 4} Z`, outlined(curtain))
        )
    }
    return shapes
}

// a framed picture from its top left corner
function pictureArt(x: number, y: number, w: number, h: number, motif: "mountains" | "shapes" | "waves"): ArtShape[] {
    const inner: ArtShape[] = []
    const ix = x + 7
    const iy = y + 7
    const iw = w - 14
    const ih = h - 14
    if (motif === "mountains") {
        inner.push(
            rect(ix, iy, iw, ih, { fill: "#a9cbe8" }),
            poly([ix, iy + ih, ix + iw * 0.35, iy + ih * 0.3, ix + iw * 0.6, iy + ih * 0.7, ix + iw * 0.75, iy + ih * 0.45, ix + iw, iy + ih], { fill: "#7c8f9e", stroke: OUTLINE, sw: 1.2 }),
            poly([ix + iw * 0.27, iy + ih * 0.45, ix + iw * 0.35, iy + ih * 0.3, ix + iw * 0.43, iy + ih * 0.45], { fill: CREAM })
        )
    } else if (motif === "shapes") {
        inner.push(rect(ix, iy, iw, ih, { fill: "#ddd2bd" }), circle(ix + iw * 0.35, iy + ih * 0.45, Math.min(iw, ih) * 0.24, { fill: ORANGE, stroke: OUTLINE, sw: 1.2 }), rect(ix + iw * 0.52, iy + ih * 0.3, iw * 0.3, ih * 0.5, { fill: TEAL, stroke: OUTLINE, sw: 1.2 }))
    } else {
        inner.push(rect(ix, iy, iw, ih, { fill: "#cfdbe3" }), path(`M ${ix} ${iy + ih * 0.6} Q ${ix + iw * 0.25} ${iy + ih * 0.35} ${ix + iw * 0.5} ${iy + ih * 0.6} Q ${ix + iw * 0.75} ${iy + ih * 0.85} ${ix + iw} ${iy + ih * 0.6} L ${ix + iw} ${iy + ih} L ${ix} ${iy + ih} Z`, { fill: BLUE, stroke: OUTLINE, sw: 1.2 }))
    }
    return [rect(x, y, w, h, outlined(WOOD_DARK)), ...inner]
}

// a fence of pickets between x1 and x2 standing on baseY
function fenceArt(x1: number, x2: number, baseY: number, h: number, colour = WOOD_LIGHT, gap = 22): ArtShape[] {
    const shapes: ArtShape[] = [
        rect(x1, baseY - h * 0.75, x2 - x1, 7, outlined(colour)),
        rect(x1, baseY - h * 0.35, x2 - x1, 7, outlined(colour))
    ]
    for (let x = x1 + 4; x <= x2 - 12; x += gap) {
        shapes.push(poly([x, baseY, x, baseY - h + 6, x + 6, baseY - h, x + 12, baseY - h + 6, x + 12, baseY], outlined(colour, 2)))
    }
    return shapes
}

// a house from its bottom left corner: walls, a pitched roof, a door and windows
function houseArt(x: number, baseY: number, w: number, h: number, roofH: number, wall: string, roof: string, windows: ReadonlyArray<readonly [number, number]>, door: number | null, windowSize: readonly [number, number] = [30, 34]): ArtShape[] {
    const shapes: ArtShape[] = [
        rect(x, baseY - h, w, h, outlined(wall)),
        poly([x - 10, baseY - h, x + w / 2, baseY - h - roofH, x + w + 10, baseY - h], outlined(roof))
    ]
    for (const [wx, wy] of windows) {
        shapes.push(rect(x + wx, baseY - wy, windowSize[0], windowSize[1], outlined(CREAM, 2)), rect(x + wx + 4, baseY - wy + 4, windowSize[0] - 8, windowSize[1] - 8, { fill: GLASS }), line(x + wx + windowSize[0] / 2, baseY - wy + 4, x + wx + windowSize[0] / 2, baseY - wy + windowSize[1] - 4, { stroke: CREAM, sw: 3 }))
    }
    if (door !== null) {
        shapes.push(rect(x + door, baseY - 54, 30, 54, outlined(WOOD_DARK)), circle(x + door + 23, baseY - 27, 2, { fill: OUTLINE }))
    }
    return shapes
}

// a cat sitting, facing right, about 46 x 58
function catArt(colour: string): ArtShape[] {
    return [
        path("M -10 -4 Q -32 -4 -26 -26", { stroke: OUTLINE, sw: 8 }),
        path("M -10 -4 Q -32 -4 -26 -26", { stroke: colour, sw: 4 }),
        path("M -14 0 Q -18 -26 -4 -34 Q 8 -37 11 -20 Q 13 -6 11 0 Z", outlined(colour)),
        poly([-1, -45, 0, -57, 7, -49], outlined(colour, 2)),
        poly([9, -49, 15, -57, 16, -44], outlined(colour, 2)),
        circle(7, -41, 10, outlined(colour)),
        circle(12, -42, 1.5, { fill: OUTLINE })
    ]
}

// a hen, facing right, about 40 x 38
function henArt(colour = CREAM): ArtShape[] {
    return [
        line(-2, -6, -3, 0, ink(2)),
        line(4, -6, 5, 0, ink(2)),
        poly([-10, -18, -20, -32, -16, -12], outlined(colour)),
        ellipse(0, -15, 14, 10, outlined(colour)),
        poly([8, -32, 11, -38, 14, -33, 17, -37, 18, -30], outlined(RED, 1.6)),
        poly([18, -27, 24, -25, 18, -22], outlined(ORANGE, 1.6)),
        circle(12, -26, 7, outlined(colour)),
        circle(14, -27, 1.3, { fill: OUTLINE })
    ]
}

// a duck swimming, facing right, about 84 x 50
function duckArt(colour: string): ArtShape[] {
    return [
        poly([-28, -18, -42, -26, -30, -8], outlined(colour)),
        path("M -32 -10 Q -32 -26 -12 -26 L 12 -26 Q 32 -26 32 -12 Q 30 0 12 0 L -20 0 Q -32 0 -32 -10 Z", outlined(colour)),
        path("M -18 -16 Q -6 -24 10 -16 Q -4 -10 -18 -16 Z", { fill: WOOD_DARK, stroke: OUTLINE, sw: 1.4 }),
        rect(12, -46, 13, 26, outlined(colour)),
        circle(20, -47, 11, outlined(colour)),
        poly([29, -50, 42, -46, 29, -42], outlined(ORANGE, 2)),
        circle(23, -50, 1.6, { fill: OUTLINE })
    ]
}

// a cow, facing left, about 92 x 58
function cowArt(body = CREAM, spot = DARK): ArtShape[] {
    return [
        line(36, -44, 41, -24, ink(2.2)),
        ellipse(41, -22, 3, 4, { fill: OUTLINE }),
        rect(-24, -22, 8, 22, outlined(body)),
        rect(-11, -22, 8, 22, outlined(body)),
        rect(16, -22, 8, 22, outlined(body)),
        rect(28, -22, 8, 22, outlined(body)),
        rect(-30, -48, 68, 30, { ...outlined(body), rx: 12 }),
        ellipse(-8, -38, 9, 6, { fill: spot }),
        ellipse(17, -27, 8, 5.5, { fill: spot }),
        ellipse(27, -41, 6, 4, { fill: spot }),
        ellipse(-49, -53, 6, 3.5, outlined(body, 2)),
        rect(-46, -58, 22, 26, { ...outlined(body), rx: 9 }),
        ellipse(-40, -35, 10, 6.5, outlined("#d9a99a", 2)),
        circle(-41, -49, 1.6, { fill: OUTLINE })
    ]
}

// a pigeon sitting, facing right, about 80 x 52
function pigeonArt(colour: string): ArtShape[] {
    return [
        line(-2, -6, -3, 0, ink(2)),
        line(6, -6, 7, 0, ink(2)),
        poly([-20, -22, -40, -28, -36, -14], outlined(colour)),
        ellipse(0, -18, 25, 14, outlined(colour)),
        path("M -16 -20 Q -2 -32 14 -20 Q 0 -12 -16 -20 Z", { fill: GREY_DARK, stroke: OUTLINE, sw: 1.4 }),
        rect(13, -34, 14, 12, outlined(colour)),
        circle(22, -40, 11, outlined(colour)),
        rect(14, -30, 12, 6, { fill: "#7a9a8e" }),
        poly([32, -42, 40, -39, 32, -36], outlined(GREY_DARK, 1.6)),
        circle(25, -42, 1.6, { fill: OUTLINE })
    ]
}

// a crab, about 50 x 30
function crabArt(colour = ORANGE): ArtShape[] {
    return [
        line(-10, -6, -20, 0, ink(2)),
        line(-6, -5, -14, 2, ink(2)),
        line(10, -6, 20, 0, ink(2)),
        line(6, -5, 14, 2, ink(2)),
        line(-10, -14, -18, -22, ink(2.4)),
        line(10, -14, 18, -22, ink(2.4)),
        circle(-20, -24, 6, outlined(colour, 2)),
        circle(20, -24, 6, outlined(colour, 2)),
        ellipse(0, -10, 15, 9, outlined(colour)),
        circle(-5, -17, 1.6, { fill: OUTLINE }),
        circle(5, -17, 1.6, { fill: OUTLINE })
    ]
}

// a sailing boat, about 80 x 92, on its waterline
function sailboatArt(sail = CREAM, hull = BLUE): ArtShape[] {
    return [
        line(0, -12, 0, -90, ink(2.6)),
        poly([3, -86, 3, -18, 36, -18], outlined(sail)),
        poly([-3, -76, -3, -18, -28, -18], outlined(sail)),
        poly([-40, -14, 40, -14, 30, 0, -32, 0], outlined(hull))
    ]
}

// a striped parasol or awning stripe set: alternating colours across a span
function stripes(x: number, y: number, w: number, h: number, count: number, a: string, b: string): ArtShape[] {
    const shapes: ArtShape[] = []
    const step = w / count
    for (let index = 0; index < count; index++) shapes.push(rect(r2(x + index * step), y, r2(step), h, { fill: index % 2 === 0 ? a : b }))
    shapes.push(rect(x, y, w, h, { stroke: OUTLINE, sw: OUTLINE_WIDTH }))
    return shapes
}

// --- the scenes ---------------------------------------------------------------------------
// Fields: 4 * row + column, 200 x 200 units each (0 top left ... 11 bottom
// right). Every scene lists its background first, then its objects in
// drawing order; an object drawn later lies in front.

// p · Tisch / Table (practice 1, without the blank): the cup on the table, field 6
function cupArt(): ArtShape[] {
    const handle = "M 28 -74 Q 52 -74 48 -52 Q 44 -34 22 -34"
    return [
        ellipse(0, -6, 46, 7, outlined(TEAL)),
        path(handle, { stroke: OUTLINE, sw: 10 }),
        path(handle, { stroke: TEAL, sw: 5 }),
        path("M -33 -88 L 33 -88 Q 32 -22 0 -12 Q -32 -22 -33 -88 Z", outlined(TEAL)),
        ellipse(0, -88, 33, 6, outlined("#7a5236", 2)),
        path("M -22 -70 Q -20 -40 -8 -28", { stroke: "#8cc4bf", sw: 4, cap: "round" })
    ]
}

const SCENE_P: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 400, { fill: WALL })),
    bg(rect(0, 400, 800, 200, { fill: FLOOR_WOOD })),
    bg(line(0, 450, 800, 450, { stroke: "#9c7a52", sw: 2, cap: "butt" })),
    bg(line(0, 510, 800, 510, { stroke: "#9c7a52", sw: 2, cap: "butt" })),
    bg(line(0, 570, 800, 570, { stroke: "#9c7a52", sw: 2, cap: "butt" })),
    bg(rect(0, 392, 800, 10, { fill: "#bfb39c", stroke: OUTLINE, sw: 1.2 })),
    obj(windowArt(296, 40, 208, 136, "#a77a95")),
    obj(pictureArt(40, 58, 124, 92, "mountains")),
    obj(place(clockArt(38), 700, 100)),
    obj(
        rect(64, 360, 16, 186, outlined(WOOD_DARK)),
        rect(722, 360, 16, 186, outlined(WOOD_DARK)),
        rect(52, 358, 698, 16, outlined(WOOD_DARK)),
        rect(30, 345, 742, 16, { ...outlined(WOOD), rx: 3 })
    ),
    obj(place(lyingBookArt(BLUE, 76, 15), 118, 345)),
    obj(place(vaseArt(TEAL, 34, 50), 282, 345)),
    obj(place(flowerArt(PINK, 76), 282, 304)),
    obj(
        ellipse(366, 342, 20, 5, outlined(TEAL)),
        rect(358, 284, 16, 56, outlined(CREAM)),
        line(366, 284, 366, 276, ink(1.6)),
        path("M 366 258 Q 374 270 366 276 Q 358 270 366 258 Z", outlined(YELLOW, 1.6))
    ),
    obj(ellipse(690, 340, 52, 8, outlined(CREAM))),
    obj(
        poly([660, 334, 718, 334, 718, 312, 660, 318], outlined("#e3c48a")),
        poly([660, 318, 718, 312, 700, 302], outlined("#efe6d8")),
        circle(700, 300, 6, outlined(RED, 1.8))
    ),
    obj(
        rect(48, 330, 14, 236, outlined(WOOD_DARK)),
        rect(56, 344, 8, 116, { fill: WOOD }),
        rect(48, 462, 128, 14, outlined(WOOD_DARK)),
        rect(160, 476, 12, 90, outlined(WOOD_DARK)),
        rect(62, 476, 12, 90, outlined(WOOD_DARK))
    ),
    obj(ellipse(410, 535, 196, 46, outlined("#9a6f73")), ellipse(410, 535, 168, 34, { stroke: CREAM, sw: 3 })),
    changeObj(place(cupArt(), 500, 345))
]

// q · Garten / Garden (practice 2, with the blank): the watering can on the path, field 9
function wateringCanArt(): ArtShape[] {
    const handle = "M -24 -54 Q -24 -96 10 -84 Q 24 -78 22 -54"
    const grip = "M -30 -46 Q -48 -40 -30 -14"
    return [
        path(handle, { stroke: OUTLINE, sw: 9 }),
        path(handle, { stroke: GREEN, sw: 4.5 }),
        path(grip, { stroke: OUTLINE, sw: 9 }),
        path(grip, { stroke: GREEN, sw: 4.5 }),
        poly([24, -38, 50, -70, 56, -66, 28, -22], outlined(GREEN)),
        poly([46, -78, 62, -66, 58, -60, 42, -72], outlined(GREEN)),
        rect(-30, -56, 60, 56, { ...outlined(GREEN), rx: 6 }),
        line(-30, -44, 30, -44, ink(1.6)),
        path("M -22 -36 Q -20 -18 -12 -8", { stroke: "#9cc58f", sw: 4, cap: "round" })
    ]
}

const SCENE_Q: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 340, { fill: SKY })),
    bg(rect(0, 330, 800, 270, { fill: MEADOW })),
    bg(poly([384, 362, 416, 362, 422, 600, 166, 600], { fill: PATH, stroke: OUTLINE, sw: 1.5 })),
    obj(place(sunArt(30), 715, 72)),
    obj(place(cloudArt(), 100, 98, 1.1)),
    obj(place(cloudArt(), 545, 62, 0.9)),
    obj(houseArt(262, 362, 276, 170, 92, "#d6b98f", ROOF_RED, [[38, 132], [202, 132]], 123, [36, 40]), rect(460, 104, 24, 46, outlined(BRICK))),
    obj(fenceArt(0, 278, 470, 62), fenceArt(430, 800, 470, 62)),
    obj(place(treeArt(), 100, 470, 2.1)),
    obj(place(bushArt(), 700, 372, 1.4)),
    obj(rect(452, 520, 330, 58, { ...outlined("#8b6a4c"), rx: 22 })),
    obj(place(flowerArt(PINK, 58), 488, 556)),
    obj(place(flowerArt(PURPLE, 64), 553, 556)),
    obj(place(flowerArt(RED, 56), 618, 556)),
    obj(place(flowerArt(ORANGE, 62), 683, 556)),
    obj(place(flowerArt(PINK, 58), 745, 556)),
    obj(place(sittingBirdArt("#8a6a52"), 742, 410)),
    changeObj(place(wateringCanArt(), 300, 546))
]

// a · Küche / Kitchen (set 1, central): the red pot on the front hob, field 6
function potArt(): ArtShape[] {
    return [
        rect(-37, -34, 11, 7, { ...outlined(DARK), rx: 2 }),
        rect(26, -34, 11, 7, { ...outlined(DARK), rx: 2 }),
        rect(-28, -40, 56, 40, { ...outlined(RED), rx: 4 }),
        path("M -30 -40 Q 0 -56 30 -40 Z", outlined("#a8423f")),
        rect(-6, -58, 12, 7, { ...outlined(DARK), rx: 2 }),
        line(-20, -30, -20, -8, { stroke: "#d77a77", sw: 4 })
    ]
}

const KITCHEN_FRONT = "#a9b4a0"

const SCENE_A: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 520, { fill: "#cbc9b5" })),
    bg(rect(190, 284, 610, 46, { fill: "#dcdccf" })),
    ...[210, 250, 290, 330, 370, 410, 450, 490, 530, 570, 610, 650, 690, 730, 770].map((x) => bg(line(x, 284, x, 330, { stroke: "#b9b9aa", sw: 1.5 }))),
    bg(line(190, 307, 800, 307, { stroke: "#b9b9aa", sw: 1.5 })),
    bg(rect(0, 520, 800, 80, { fill: "#b7a688" })),
    bg(line(0, 560, 800, 560, { stroke: "#9f8f71", sw: 1.5 })),
    bg(rect(190, 344, 610, 180, { fill: KITCHEN_FRONT, stroke: OUTLINE, sw: 2 })),
    bg(line(330, 344, 330, 524, { stroke: OUTLINE, sw: 1.5 })),
    bg(line(740, 344, 740, 524, { stroke: OUTLINE, sw: 1.5 })),
    bg(rect(186, 330, 614, 16, { fill: "#8d8a84", stroke: OUTLINE, sw: 2 })),
    obj(rect(24, 118, 164, 10, outlined(WOOD)), rect(40, 128, 8, 16, outlined(WOOD_DARK, 2)), rect(164, 128, 8, 16, outlined(WOOD_DARK, 2))),
    obj(place(jarArt(22, 32), 50, 118)),
    obj(place(jarArt(22, 36), 86, 118)),
    obj(place(jarArt(22, 32), 122, 118)),
    obj(place(jarArt(22, 30), 158, 118)),
    obj(windowArt(228, 36, 144, 116, "#b0745a")),
    obj(place(pottedPlantArt(TERRACOTTA, LEAF, 0.9), 300, 152)),
    obj(poly([458, 0, 542, 0, 542, 58, 580, 108, 420, 108, 458, 58], outlined(GREY_LIGHT)), line(424, 100, 576, 100, ink(1.6))),
    obj(place(clockArt(17), 588, 160)),
    obj(rect(614, 20, 58, 112, outlined(KITCHEN_FRONT)), circle(662, 120, 3, { fill: OUTLINE })),
    obj(rect(672, 20, 58, 112, outlined(KITCHEN_FRONT)), circle(682, 120, 3, { fill: OUTLINE })),
    obj(rect(730, 20, 58, 112, outlined(KITCHEN_FRONT)), circle(740, 120, 3, { fill: OUTLINE })),
    obj(line(626, 150, 650, 150, ink(2.4)), place(mugArt(BLUE_LIGHT, 22, 24), 638, 184)),
    obj(line(686, 150, 710, 150, ink(2.4)), place(mugArt(YELLOW, 22, 24), 698, 184)),
    obj(line(746, 150, 770, 150, ink(2.4)), place(mugArt(TEAL, 22, 24), 758, 184)),
    obj(
        rect(14, 180, 128, 345, { ...outlined("#c2c8cc"), rx: 6 }),
        line(14, 300, 142, 300, ink(2)),
        rect(122, 206, 8, 70, { ...outlined(GREY_DARK, 2), rx: 3 }),
        rect(122, 320, 8, 90, { ...outlined(GREY_DARK, 2), rx: 3 })
    ),
    obj(
        path("M 340 330 Q 336 290 352 282 L 384 282 Q 398 290 394 330 Z", outlined(BLUE_LIGHT)),
        path("M 350 284 Q 367 266 386 284", { stroke: OUTLINE, sw: 6 }),
        poly([340, 300, 326, 290, 324, 296, 338, 312], outlined(BLUE_LIGHT, 2))
    ),
    obj(
        rect(208, 327, 112, 6, outlined(DARK, 2)),
        path("M 262 330 L 262 294 Q 262 284 274 284 L 290 284", { stroke: OUTLINE, sw: 8 }),
        path("M 262 330 L 262 294 Q 262 284 274 284 L 290 284", { stroke: GREY_LIGHT, sw: 4 })
    ),
    obj(
        rect(430, 330, 280, 206, outlined(GREY_LIGHT)),
        rect(430, 320, 280, 12, outlined(DARK)),
        ellipse(500, 324, 34, 4, { fill: "#5b6370" }),
        ellipse(650, 324, 30, 4, { fill: "#5b6370" }),
        ...[470, 510, 550, 590, 630, 670].map((x) => circle(x, 352, 6, outlined(DARK, 2))),
        rect(452, 374, 236, 140, outlined("#9aa1a9")),
        rect(474, 404, 192, 90, { ...outlined("#4b5260", 2), rx: 4 }),
        rect(462, 382, 216, 8, { ...outlined(GREY_DARK, 2), rx: 3 })
    ),
    obj(rect(612, 300, 84, 20, { ...outlined(DARK), rx: 5 }), rect(694, 306, 52, 7, { ...outlined(DARK), rx: 3 })),
    obj(
        rect(764, 254, 6, 22, outlined(DARK, 2)),
        rect(776, 250, 6, 26, outlined(DARK, 2)),
        poly([754, 330, 792, 330, 788, 274, 758, 278], outlined(WOOD))
    ),
    changeObj(place(potArt(), 500, 320)),
    obj(rect(522, 386, 38, 72, outlined(RED)), line(522, 404, 560, 404, { stroke: CREAM, sw: 3 }), line(522, 440, 560, 440, { stroke: CREAM, sw: 3 })),
    obj(place(binArt(GREY), 170, 588, 0.9)),
    obj(rect(726, 392, 56, 82, outlined(WOOD_DARK)), rect(736, 404, 36, 58, { fill: WOOD, stroke: OUTLINE, sw: 1.4 })),
    obj(rect(200, 470, 592, 16, { ...outlined(WOOD), rx: 3 }), rect(220, 486, 14, 110, outlined(WOOD_DARK)), rect(758, 486, 14, 110, outlined(WOOD_DARK))),
    obj(rect(222, 458, 112, 12, { ...outlined(WOOD_LIGHT), rx: 4 })),
    obj(poly([236, 451, 292, 444, 292, 456], outlined(ORANGE, 2)), line(292, 450, 304, 442, { stroke: LEAF_DARK, sw: 3 }), line(292, 450, 304, 456, { stroke: LEAF_DARK, sw: 3 })),
    obj(circle(316, 446, 11, outlined(RED)), line(316, 435, 316, 440, { stroke: LEAF_DARK, sw: 3 })),
    obj(path("M 340 452 Q 344 470 370 470 Q 396 470 400 452 Z", outlined(CREAM))),
    obj(circle(356, 442, 10.5, outlined(RED)), line(356, 431, 358, 427, ink(2))),
    obj(circle(381, 442, 10.5, outlined(RED)), line(381, 431, 383, 427, ink(2))),
    obj(circle(368, 424, 10.5, outlined(RED)), line(368, 413, 370, 409, ink(2))),
    obj(place(vaseArt(BLUE, 28, 46), 690, 470), place(flowerArt(YELLOW, 40), 690, 432))
]

// b · Hafen / Harbour (set 1, central): the red and white lighthouse on the cliff, field 0
// muted: the red of the house roof on the hill, not a signal red (pop-out tuning)
const LIGHTHOUSE_BAND = ROOF_RED

function lighthouseArt(): ArtShape[] {
    const half = (y: number) => r2(15 - (5 * -y) / 58)
    const band = (top: number, bottom: number) => poly([-half(bottom), bottom, half(bottom), bottom, half(top), top, -half(top), top], { fill: LIGHTHOUSE_BAND })
    return [
        rect(-26, -8, 52, 8, outlined(STONE)),
        poly([-15, -8, 15, -8, half(-58), -58, -half(-58), -58], { fill: CREAM }),
        band(-26, -16),
        band(-46, -36),
        poly([-15, -8, 15, -8, half(-58), -58, -half(-58), -58], { stroke: OUTLINE, sw: OUTLINE_WIDTH }),
        rect(-14, -63, 28, 5, outlined(DARK, 2)),
        rect(-8, -75, 16, 12, outlined("#d6cc9e", 2)),
        line(0, -75, 0, -63, ink(1.6)),
        poly([-11, -75, 11, -75, 0, -84], outlined(LIGHTHOUSE_BAND))
    ]
}

function bollardArt(): ArtShape[] {
    return [rect(-8, -20, 16, 20, outlined(DARK)), ellipse(0, -22, 11, 4, outlined(DARK))]
}

function buoyArt(colour: string, band?: string): ArtShape[] {
    const shapes: ArtShape[] = [line(0, -12, 0, -26, ink(2.4)), circle(0, -26, 3, outlined(colour, 1.6)), circle(0, 0, 12, outlined(colour))]
    if (band) shapes.push(rect(-11, -4, 22, 8, { fill: band }), circle(0, 0, 12, { stroke: OUTLINE, sw: OUTLINE_WIDTH }))
    return shapes
}

const SCENE_B: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 266, { fill: SKY })),
    bg(rect(0, 262, 800, 214, { fill: SEA })),
    bg(rect(0, 262, 800, 26, { fill: SEA_FAR })),
    bg(line(230, 310, 270, 310, { stroke: "#8fb6d6", sw: 2 })),
    bg(line(600, 360, 650, 360, { stroke: "#8fb6d6", sw: 2 })),
    bg(line(330, 425, 380, 425, { stroke: "#8fb6d6", sw: 2 })),
    bg(line(660, 415, 700, 415, { stroke: "#8fb6d6", sw: 2 })),
    bg(poly([556, 290, 610, 236, 690, 210, 800, 204, 800, 292], { fill: MEADOW_DARK, stroke: OUTLINE, sw: 2 })),
    bg(path("M 0 146 L 150 146 Q 172 150 176 190 L 186 300 Q 190 380 214 476 L 0 476 Z", { fill: "#9a8f80", stroke: OUTLINE, sw: 2 })),
    bg(line(40, 230, 90, 260, { stroke: "#857a6b", sw: 2 })),
    bg(line(110, 330, 150, 380, { stroke: "#857a6b", sw: 2 })),
    bg(path("M 0 140 L 154 140 Q 162 142 164 152 L 0 152 Z", { fill: MEADOW_DARK, stroke: OUTLINE, sw: 1.5 })),
    bg(rect(0, 470, 800, 130, { fill: STONE })),
    bg(rect(0, 470, 800, 12, { fill: "#8f8a85", stroke: OUTLINE, sw: 1.5 })),
    ...[80, 230, 380, 530, 680].map((x) => bg(line(x, 482, x - 30, 600, { stroke: "#958f8a", sw: 1.5 }))),
    bg(line(0, 540, 800, 540, { stroke: "#958f8a", sw: 1.5 })),
    changeObj(place(lighthouseArt(), 100, 146)),
    obj(place(sunArt(26), 722, 60)),
    obj(place(cloudArt(), 282, 76)),
    obj(place(cloudArt(), 470, 48, 0.9)),
    obj(place(cloudArt(), 572, 132, 0.8)),
    obj(place(flyingBirdArt(), 336, 124, 1.15)),
    obj(place(flyingBirdArt(), 522, 150, 1.15)),
    obj(place(flyingBirdArt(), 468, 236, 1.15)),
    obj(place(flyingBirdArt(), 640, 254, 1.15)),
    obj(houseArt(658, 214, 118, 72, 44, CREAM, ROOF_RED, [[12, 64], [86, 64], [12, 30], [86, 30]], 44, [20, 20])),
    obj(place(sailboatArt(CREAM, BLUE), 306, 284, 0.75)),
    obj(
        line(330, 336, 330, 246, ink(2.6)),
        line(330, 262, 392, 290, ink(2)),
        rect(400, 280, 92, 56, outlined(CREAM)),
        rect(408, 292, 24, 20, { fill: GLASS, stroke: OUTLINE, sw: 1.4 }),
        rect(394, 272, 104, 10, outlined(RED)),
        poly([248, 334, 572, 334, 546, 396, 274, 396], outlined(BLUE)),
        line(258, 350, 562, 350, { stroke: CREAM, sw: 4 })
    ),
    obj(circle(468, 310, 13, outlined(ORANGE)), circle(468, 310, 6, outlined(CREAM, 2))),
    obj(poly([428, 442, 562, 442, 546, 464, 444, 464], outlined(WOOD)), line(432, 446, 558, 446, { stroke: WOOD_DARK, sw: 2 }), line(470, 440, 452, 470, ink(3))),
    obj(place(buoyArt(ORANGE), 262, 444)),
    obj(place(buoyArt(ORANGE), 584, 424)),
    obj(place(buoyArt(CREAM, RED), 694, 444)),
    obj(place(bollardArt(), 60, 500)),
    obj(place(bollardArt(), 196, 500)),
    obj(place(bollardArt(), 380, 500)),
    obj(place(bollardArt(), 560, 500)),
    obj(place(bollardArt(), 750, 500)),
    obj(place(crateArt(56, 40), 250, 582)),
    obj(place(crateArt(56, 40), 308, 582)),
    obj(place(crateArt(56, 40), 280, 542)),
    obj(place(barrelArt(), 648, 586)),
    obj(place(barrelArt(), 700, 586)),
    obj(ellipse(482, 562, 36, 13, outlined(WICKER)), ellipse(482, 560, 24, 8, { stroke: OUTLINE, sw: 1.6 }), ellipse(482, 558, 12, 4, { stroke: OUTLINE, sw: 1.6 })),
    obj(place(lampArt(150), 776, 592))
]

// c · Park / Park (set 1, central): the middle one of three ducks on the pond, field 10
const DUCK = "#a8865f"

const SCENE_C: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 266, { fill: SKY })),
    bg(rect(0, 262, 800, 338, { fill: MEADOW })),
    bg(poly([0, 392, 800, 372, 800, 412, 0, 432], { fill: PATH })),
    bg(line(0, 392, 800, 372, { stroke: OUTLINE, sw: 1.5 })),
    bg(line(0, 432, 800, 412, { stroke: OUTLINE, sw: 1.5 })),
    bg(ellipse(470, 516, 256, 72, { fill: WATER, stroke: OUTLINE, sw: 2 })),
    bg(line(280, 560, 330, 560, { stroke: "#94bcd9", sw: 2 })),
    bg(line(560, 565, 620, 565, { stroke: "#94bcd9", sw: 2 })),
    bg(line(420, 470, 460, 470, { stroke: "#94bcd9", sw: 2 })),
    bg(ellipse(98, 542, 86, 34, { fill: "#8b6a4c", stroke: OUTLINE, sw: 2 })),
    obj(place(cloudArt(), 72, 56, 0.9)),
    obj(place(cloudArt(), 300, 78)),
    obj(place(sunArt(28), 722, 66)),
    obj(poly([500, 40, 530, 82, 500, 128, 470, 82], outlined(ORANGE)), line(500, 40, 500, 128, ink(1.6)), line(470, 82, 530, 82, ink(1.6)), path("M 500 128 Q 482 160 500 186 Q 516 210 494 236", { stroke: OUTLINE, sw: 2 }), poly([492, 156, 504, 150, 500, 162], outlined(TEAL, 1.6)), poly([494, 200, 506, 196, 502, 208], outlined(TEAL, 1.6))),
    obj(place(treeArt(), 455, 264, 0.9)),
    obj(place(treeArt(), 642, 264, 0.85)),
    obj(place(treeArt(), 652, 330, 0.75)),
    obj(place(treeArt(), 96, 402, 2.4), outlinedLine(112, 300, 172, 276, BARK, 7)),
    obj(place(sittingBirdArt("#8a6a52"), 166, 274)),
    obj(place(bushArt(), 34, 402, 0.9)),
    obj(fenceArt(598, 692, 390, 46)),
    obj(place(bushArt(), 742, 392, 0.85)),
    obj(place(lampArt(150), 300, 398)),
    obj(circle(430, 386, 13, outlined(RED)), path("M 420 378 Q 432 386 424 397", { stroke: CREAM, sw: 3 })),
    obj(place(binArt(GREEN), 560, 392)),
    obj(place(benchArt(), 290, 426, 0.9)),
    obj(place(bushArt(), 178, 468, 0.85)),
    obj(place(flowerArt(PINK, 40), 38, 552)),
    obj(place(flowerArt(YELLOW, 48), 64, 552)),
    obj(place(flowerArt(PURPLE, 42), 90, 552)),
    obj(place(flowerArt(RED, 48), 116, 552)),
    obj(place(flowerArt(PINK, 42), 142, 552)),
    obj(place(flowerArt(ORANGE, 46), 166, 552)),
    obj(place(bushArt(), 766, 578, 0.7)),
    obj(place(duckArt(DUCK), 330, 528, 0.88)),
    changeObj(place(duckArt(DUCK), 496, 526, 0.88)),
    obj(place(duckArt(DUCK), 664, 518, 0.88))
]

// d · Straße / Street (set 1, marginal): the TV antenna on the right house, field 3
// (all three houses have the same chimney; the right house's chimney stands
// left of the antenna, on the left slope of its roof)
const FLUE_BRICK = BRICK
const FLUE_CAP = "#8c4a37"

// a chimney from its left edge: the body down to the roof line (left and right ends) and a cap
function chimneyArt(x: number, top: number, roofLeft: number, roofRight: number): ArtShape[] {
    return [
        poly([x, top, x + 45, top, x + 45, roofRight, x, roofLeft], outlined(FLUE_BRICK)),
        line(x + 2, top + 16, x + 43, top + 16, { stroke: FLUE_CAP, sw: 2 }),
        rect(x - 5, top - 8, 55, 9, { ...outlined(FLUE_CAP), rx: 1 })
    ]
}

// a TV antenna from the foot of its mast: a mast, three cross bars and a bracket, about 54 x 80
function antennaArt(): ArtShape[] {
    return [
        rect(-2.5, -78, 5, 76, outlined(GREY_DARK, 2)),
        rect(-27, -74, 54, 5, outlined(GREY_DARK, 2)),
        rect(-21, -59, 42, 5, outlined(GREY_DARK, 2)),
        rect(-15, -44, 30, 5, outlined(GREY_DARK, 2)),
        ...[-27, 22].map((x) => rect(x, -78, 5, 9, outlined(GREY_DARK, 2))),
        rect(-9, -6, 18, 8, { ...outlined(DARK, 2), rx: 1 })
    ]
}

function carArt(): ArtShape[] {
    return [
        path("M 0 86 L 0 56 Q 2 44 20 42 L 52 40 L 84 10 Q 90 4 100 4 L 168 4 Q 178 4 184 12 L 206 40 L 222 42 Q 236 46 236 60 L 236 86 Z", outlined(TEAL)),
        poly([62, 40, 92, 14, 132, 14, 132, 40], { fill: GLASS, stroke: OUTLINE, sw: 1.6 }),
        poly([142, 40, 142, 14, 172, 14, 194, 40], { fill: GLASS, stroke: OUTLINE, sw: 1.6 }),
        line(137, 44, 137, 80, ink(1.6)),
        rect(150, 52, 14, 4, { fill: OUTLINE }),
        rect(226, 52, 10, 10, outlined(YELLOW, 1.6)),
        circle(52, 86, 20, outlined(DARK)),
        circle(52, 86, 8, outlined(GREY_LIGHT, 1.6)),
        circle(186, 86, 20, outlined(DARK)),
        circle(186, 86, 8, outlined(GREY_LIGHT, 1.6))
    ]
}

const SCENE_D: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 470, { fill: SKY })),
    bg(path("M 0 40 Q 400 76 800 40", { stroke: OUTLINE, sw: 1.6 })),
    bg(rect(0, 456, 800, 66, { fill: PAVING })),
    ...[60, 180, 300, 420, 540, 660, 780].map((x) => bg(line(x, 458, x - 14, 520, { stroke: "#9d968a", sw: 1.5 }))),
    bg(rect(0, 518, 800, 82, { fill: ASPHALT })),
    bg(rect(0, 516, 800, 6, { fill: "#9a958c", stroke: OUTLINE, sw: 1.2 })),
    ...[40, 200, 360, 520, 680].map((x) => bg(rect(x, 560, 80, 6, { fill: "#d9d4c4" }))),
    obj(place(cloudArt(), 456, 130, 0.75)),
    obj(place(cloudArt(), 268, 70, 0.7)),
    obj(place(cloudArt(), 586, 106, 0.7)),
    obj(houseArt(10, 458, 240, 278, 70, "#d9b38c", ROOF_RED, [[25, 245], [105, 245], [185, 245], [25, 165], [105, 165], [185, 165]], 105, [32, 40])),
    obj(chimneyArt(52, 82, 152.3, 128)),
    obj(houseArt(262, 458, 266, 258, 80, "#b9c4b0", "#6b7a8f", [[30, 225], [118, 225], [206, 225], [206, 140]], 168, [32, 40]), rect(290, 370, 110, 80, outlined(CREAM, 2)), rect(296, 376, 98, 68, { fill: GLASS })),
    obj(chimneyArt(318, 96, 163.2, 138)),
    obj(houseArt(540, 458, 250, 268, 80, "#d7c08f", "#7d5a4a", [[25, 225], [105, 225], [185, 225], [25, 140], [185, 140]], 110, [32, 40])),
    obj(chimneyArt(600, 80, 148.5, 121.9)),
    changeObj(place(antennaArt(), 712, 138)),
    obj(place(sittingBirdArt(DARK), 436, 58, 0.9)),
    obj(place(sittingBirdArt(DARK), 478, 58, 0.9)),
    obj(place(sittingBirdArt(DARK), 520, 57, 0.9)),
    obj(rect(30, 256, 46, 10, outlined(WOOD_DARK, 2)), ...[38, 53, 68].map((x) => circle(x, 251, 6, outlined(PINK, 1.8)))),
    obj(place(catArt(GREY_DARK), 126, 336, 0.9)),
    obj(...stripes(282, 338, 128, 22, 8, RED, CREAM), poly([282, 360, 410, 360, 402, 368, 290, 368], outlined(RED, 2))),
    obj(place(pottedPlantArt(TERRACOTTA, LEAF, 0.9), 416, 458)),
    obj(place(pottedPlantArt(TERRACOTTA, LEAF, 0.9), 476, 458)),
    obj(rect(617, 330, 6, 172, outlined(GREY_DARK)), rect(606, 268, 28, 66, { ...outlined(DARK), rx: 4 }), circle(620, 284, 7, { fill: "#8a4a44" }), circle(620, 301, 7, { fill: "#8a7a44" }), circle(620, 318, 7, { fill: "#4a7a54" })),
    obj(place(treeArt(), 748, 502, 1.6)),
    obj(place(lampArt(214), 30, 504)),
    obj(place(bicycleArt(BLUE), 114, 506)),
    obj(rect(184, 470, 7, 36, outlined(GREY_DARK, 2)), rect(170, 440, 36, 32, { ...outlined(YELLOW), rx: 4 }), line(176, 450, 200, 450, ink(2))),
    obj(place(binArt(GREY), 226, 506, 0.8)),
    obj(place(benchArt(), 548, 470, 0.85)),
    obj(place(carArt(), 250, 490))
]

// e · Markt / Market (set 1, marginal): the middle one of three baskets on the ground, field 9
function stallArt(x: number, w: number, a: string, b: string, cloth: string): ArtShape[] {
    const scallops: number[] = [x, 246]
    const count = 8
    for (let index = 0; index <= count; index++) {
        scallops.push(r2(x + (index * w) / count), index % 2 === 0 ? 246 : 256)
    }
    scallops.push(x + w, 246)
    return [
        rect(x + 6, 246, 8, 154, outlined(WOOD_DARK)),
        rect(x + w - 14, 246, 8, 154, outlined(WOOD_DARK)),
        rect(x, 330, w, 70, outlined(cloth)),
        rect(x - 4, 326, w + 8, 8, outlined(WOOD)),
        ...stripes(x - 6, 206, w + 12, 40, 8, a, b),
        poly(scallops, outlined(a, 2))
    ]
}

function pumpkinArt(): ArtShape[] {
    return [ellipse(-9, -15, 13, 15, outlined(ORANGE)), ellipse(9, -15, 13, 15, outlined(ORANGE)), ellipse(0, -15, 10, 15, outlined(ORANGE)), rect(-2, -36, 5, 8, outlined(LEAF_DARK, 2))]
}

function fruitCrate(cx: number, fruit: (x: number, y: number) => ArtShape[]): ChbObjectGroup[] {
    const crate = obj(place(crateArt(62, 40), cx, 522))
    const spots: Array<[number, number]> = [[cx - 20, 482], [cx, 482], [cx + 20, 482], [cx - 10, 466], [cx + 10, 466], [cx, 450]]
    return [crate, ...spots.map(([x, y]) => obj(fruit(x, y)))]
}

const apple = (x: number, y: number): ArtShape[] => [circle(x, y, 10, outlined(RED)), line(x, y - 10, x + 2, y - 14, ink(2))]
const pear = (x: number, y: number): ArtShape[] => [circle(x, y + 2, 9.5, outlined("#b5c25a")), circle(x, y - 7, 6, outlined("#b5c25a")), line(x, y - 13, x + 2, y - 16, ink(2))]
const lemon = (x: number, y: number): ArtShape[] => [ellipse(x, y, 11, 8.5, outlined(YELLOW))]

function bunting(): ArtShape[] {
    const shapes: ArtShape[] = [path("M 0 96 Q 400 156 800 96", { stroke: OUTLINE, sw: 1.8 })]
    const colours = [RED, YELLOW, TEAL, BLUE, ORANGE]
    for (let index = 1; index < 20; index++) {
        const t = index / 20
        const x = r2(800 * t)
        const y = r2(96 + 120 * t * (1 - t))
        shapes.push(poly([x - 9, y, x + 9, y, x, y + 20], outlined(colours[index % colours.length], 2)))
    }
    return shapes
}

const SCENE_E: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 220, { fill: SKY })),
    bg(rect(0, 112, 172, 290, { fill: "#d6b48c", stroke: OUTLINE, sw: 2 })),
    bg(rect(172, 84, 192, 318, { fill: "#b9c4b0", stroke: OUTLINE, sw: 2 })),
    bg(rect(364, 104, 196, 298, { fill: "#d9a98f", stroke: OUTLINE, sw: 2 })),
    bg(rect(560, 92, 240, 310, { fill: "#c9c1a8", stroke: OUTLINE, sw: 2 })),
    ...[[18, 136], [70, 136], [122, 136], [192, 116], [248, 116], [304, 116], [384, 130], [444, 130], [504, 130], [584, 118], [646, 118], [708, 118], [758, 118]].map(([x, y]) => bg(rect(x, y + 24, 30, 36, { fill: "#8fa9bf", stroke: OUTLINE, sw: 1.4 }))),
    bg(rect(0, 400, 800, 200, { fill: PAVING })),
    ...[440, 490, 545].map((y) => bg(line(0, y, 800, y, { stroke: "#9d968a", sw: 1.5 }))),
    // the paving stones between the joints (staggered rows) and a drain cover
    ...[[400, 440, 0], [440, 490, 40], [490, 545, 0], [545, 600, 40]].flatMap(([top, bottom, shift]) => Array.from({ length: 11 }, (_, index) => bg(line(shift + index * 80, top, shift + index * 80 - 6, bottom, { stroke: "#9d968a", sw: 1.5 })))),
    ...[[118, 518, 22, 9], [236, 578, 26, 10], [372, 470, 20, 8], [418, 586, 24, 9], [604, 516, 22, 9], [690, 470, 26, 10], [548, 594, 20, 8], [30, 476, 20, 8]].map(([cx, cy, rx, ry]) => bg(ellipse(cx, cy, rx, ry, { fill: "#a59e91", stroke: "#8f887c", sw: 1.4 }))),
    bg(rect(150, 562, 52, 30, { fill: "#6f7377", stroke: OUTLINE, sw: 1.6 })),
    ...[158, 168, 178, 188].map((x) => bg(line(x + 2, 566, x + 2, 588, { stroke: "#4c5056", sw: 2.4 }))),
    obj(place(cloudArt(), 300, 58, 0.8)),
    obj(place(cloudArt(), 520, 54, 0.85)),
    obj(place(treeArt(), 60, 236, 1.4)),
    obj(place(treeArt(), 742, 236, 1.4)),
    obj(bunting()),
    obj(stallArt(12, 184, RED, CREAM, "#9a8db8")),
    obj(stallArt(208, 184, TEAL, CREAM, "#c7a56c")),
    obj(stallArt(404, 184, ORANGE, CREAM, "#8fa98a")),
    obj(line(178, 256, 178, 274, ink(2)), poly([166, 274, 190, 274, 194, 304, 162, 304], outlined("#e9dca8")), rect(160, 302, 36, 6, outlined(DARK, 2)), poly([164, 274, 192, 274, 178, 266], outlined(DARK, 2))),
    obj(place(pumpkinArt(), 60, 328)),
    obj(place(pumpkinArt(), 104, 328, 0.85)),
    obj(rect(258, 320, 34, 8, outlined(GREY_DARK, 2)), rect(272, 282, 6, 40, outlined(GREY_DARK, 2)), line(240, 286, 310, 286, ink(3)), path("M 232 300 Q 244 314 256 300 Z", outlined(GREY_LIGHT, 2)), path("M 294 300 Q 306 314 318 300 Z", outlined(GREY_LIGHT, 2)), line(244, 288, 244, 300, ink(1.4)), line(306, 288, 306, 300, ink(1.4))),
    obj(rect(430, 296, 86, 30, outlined(WOOD_LIGHT)), ellipse(452, 294, 18, 9, outlined("#c58b4f", 2)), ellipse(492, 292, 18, 9, outlined("#c58b4f", 2)), ellipse(472, 286, 18, 9, outlined("#c58b4f", 2))),
    obj(line(700, 238, 700, 400, ink(4)), path("M 612 270 Q 700 214 788 270 Z", outlined(YELLOW)), line(656, 270, 700, 230, ink(1.6)), line(744, 270, 700, 230, ink(1.6)), rect(660, 330, 80, 8, outlined(WOOD)), rect(674, 338, 6, 62, outlined(WOOD_DARK, 2)), rect(720, 338, 6, 62, outlined(WOOD_DARK, 2)), place(vaseArt(BLUE, 22, 30), 700, 330)),
    obj(place(bicycleArt(GREEN), 140, 470)),
    obj(place(basketArt(), 70, 562, 0.92)),
    changeObj(place(basketArt(), 300, 532, 0.92)),
    ...fruitCrate(434, apple),
    ...fruitCrate(500, pear),
    ...fruitCrate(566, lemon),
    obj(place(basketArt(), 650, 562, 0.92)),
    obj(place(bucketArt(GREY, 40, 42), 742, 568), place(flowerArt(PINK, 40), 732, 526), place(flowerArt(YELLOW, 48), 746, 526), place(flowerArt(PURPLE, 36), 758, 526))
]

// f · Wohnzimmer / Living room (set 1, marginal): the small plant pot on the wall shelf, field 5
function smallPlantArt(): ArtShape[] {
    return [
        ...blob([[-18, -44, 12], [18, -44, 12], [0, -56, 13], [-8, -40, 10], [8, -40, 10]], LEAF),
        line(-10, -48, -4, -38, { stroke: LEAF_DARK, sw: 2 }),
        line(10, -48, 4, -38, { stroke: LEAF_DARK, sw: 2 }),
        poly([-16, -28, 16, -28, 12, 0, -12, 0], outlined(TERRACOTTA)),
        rect(-18, -32, 36, 7, { ...outlined(TERRACOTTA), rx: 2 })
    ]
}

const BOOK_COLOURS = [RED, BLUE, GREEN, YELLOW, TEAL, PURPLE, ORANGE, "#8a6a52", BLUE_LIGHT, RED, GREEN, CREAM]

const SCENE_F: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 440, { fill: "#cdc4b0" })),
    bg(rect(0, 440, 800, 160, { fill: FLOOR_WOOD })),
    bg(line(0, 490, 800, 490, { stroke: "#9c7a52", sw: 2, cap: "butt" })),
    bg(line(0, 545, 800, 545, { stroke: "#9c7a52", sw: 2, cap: "butt" })),
    bg(rect(0, 432, 800, 10, { fill: "#bfb39c", stroke: OUTLINE, sw: 1.2 })),
    obj(
        rect(10, 40, 140, 522, outlined(WOOD)),
        rect(20, 50, 120, 500, { fill: "#8a6a4a" }),
        ...[175, 310, 445].map((y) => rect(20, y, 120, 10, outlined(WOOD, 2)))
    ),
    ...BOOK_COLOURS.map((colour, index) => {
        const board = [175, 310, 445][Math.floor(index / 4)]
        const slot = index % 4
        const heights = [62, 54, 68, 58]
        return obj(place(bookArt(colour, 18, heights[(slot + index) % 4]), 36 + slot * 28 + (Math.floor(index / 4) === 1 ? 6 : 0), board))
    }),
    obj(windowArt(300, 40, 170, 140, "#7f9fbf")),
    obj(place(clockArt(22), 236, 82)),
    obj(pictureArt(510, 58, 80, 104, "shapes")),
    obj(pictureArt(640, 50, 112, 82, "waves")),
    obj(rect(612, 205, 6, 352, outlined(GREY_DARK)), ellipse(615, 560, 22, 5, outlined(GREY_DARK)), poly([583, 206, 647, 206, 634, 158, 596, 158], outlined("#e3d3a8"))),
    obj(rect(656, 440, 138, 90, outlined(WOOD)), line(725, 444, 725, 526, ink(1.6)), rect(664, 530, 8, 14, outlined(WOOD_DARK, 2)), rect(778, 530, 8, 14, outlined(WOOD_DARK, 2))),
    obj(rect(664, 362, 92, 64, { ...outlined(DARK), rx: 3 }), rect(670, 368, 80, 52, { fill: "#2f3540" }), rect(700, 426, 20, 14, outlined(DARK, 2))),
    obj(place(vaseArt(BLUE, 22, 34), 776, 440), place(flowerArt(PINK, 44), 770, 410), place(flowerArt(YELLOW, 52), 782, 410)),
    obj(rect(218, 335, 344, 10, outlined(WOOD)), poly([236, 345, 252, 345, 236, 362], outlined(WOOD_DARK, 2)), poly([544, 345, 528, 345, 544, 362], outlined(WOOD_DARK, 2))),
    changeObj(place(smallPlantArt(), 300, 335)),
    obj(place(vaseArt(TEAL, 26, 44), 440, 335)),
    obj(place(bookArt(RED, 16, 46), 498, 335)),
    obj(place(bookArt(YELLOW, 16, 40), 516, 335)),
    obj(
        rect(222, 380, 376, 80, { ...outlined("#8f7f9f"), rx: 14 }),
        rect(222, 446, 376, 42, { ...outlined("#8f7f9f"), rx: 8 }),
        rect(204, 420, 38, 96, { ...outlined("#8f7f9f"), rx: 12 }),
        rect(578, 420, 38, 96, { ...outlined("#8f7f9f"), rx: 12 }),
        rect(226, 516, 10, 14, outlined(WOOD_DARK, 2)),
        rect(584, 516, 10, 14, outlined(WOOD_DARK, 2))
    ),
    obj(rect(250, 398, 62, 52, { ...outlined(GREEN), rx: 12 })),
    obj(rect(330, 398, 62, 52, { ...outlined(GREEN), rx: 12 })),
    obj(rect(410, 398, 62, 52, { ...outlined(GREEN), rx: 12 })),
    obj(place(catArt(GREY), 520, 448)),
    obj(ellipse(420, 566, 204, 30, outlined("#9a7f6a")), ellipse(420, 566, 176, 20, { stroke: CREAM, sw: 3 })),
    obj(rect(370, 520, 200, 12, { ...outlined(WOOD), rx: 3 }), rect(384, 532, 10, 50, outlined(WOOD_DARK, 2)), rect(546, 532, 10, 50, outlined(WOOD_DARK, 2))),
    obj(place(mugArt(RED, 22, 24), 410, 520)),
    obj(place(lyingBookArt(BLUE, 54, 11), 500, 520)),
    obj(rect(156, 468, 54, 10, { ...outlined(WOOD), rx: 2 }), rect(178, 478, 10, 76, outlined(WOOD_DARK, 2)), rect(162, 552, 42, 8, { ...outlined(WOOD_DARK, 2), rx: 2 }))
]

// g · Bauernhof / Farm (set 2, central): the front cow in the pasture, field 4
function tractorArt(): ArtShape[] {
    return [
        rect(76, 0, 54, 64, outlined("#5f8f4e")),
        rect(84, 8, 38, 30, { fill: GLASS, stroke: OUTLINE, sw: 1.6 }),
        rect(70, -6, 66, 10, outlined(DARK, 2)),
        rect(0, 40, 112, 44, { ...outlined("#5f8f4e"), rx: 6 }),
        line(26, 40, 26, 10, ink(4)),
        circle(150, 80, 40, outlined(DARK)),
        circle(150, 80, 16, outlined(YELLOW)),
        circle(28, 98, 24, outlined(DARK)),
        circle(28, 98, 9, outlined(YELLOW))
    ]
}

const SCENE_G: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 236, { fill: SKY })),
    bg(rect(0, 230, 800, 370, { fill: MEADOW })),
    bg(poly([570, 362, 612, 362, 470, 600, 380, 600], { fill: PATH, stroke: OUTLINE, sw: 1.5 })),
    bg(ellipse(226, 552, 112, 34, { fill: WATER, stroke: OUTLINE, sw: 2 })),
    obj(place(sunArt(20), 40, 42)),
    obj(place(cloudArt(), 252, 62, 0.9)),
    obj(place(cloudArt(), 380, 112, 0.75)),
    obj(place(treeArt(), 122, 234, 1.5)),
    obj(place(flyingBirdArt(), 442, 62)),
    obj(place(flyingBirdArt(), 498, 88)),
    obj(
        poly([468, 200, 502, 128, 600, 92, 698, 128, 732, 200], outlined("#7d4a3a")),
        rect(480, 196, 240, 166, outlined(ROOF_RED)),
        rect(584, 148, 32, 32, outlined(CREAM, 2)),
        rect(560, 268, 80, 94, outlined("#9c4a36")),
        line(564, 272, 636, 358, { stroke: CREAM, sw: 3 }),
        line(636, 272, 564, 358, { stroke: CREAM, sw: 3 }),
        line(600, 268, 600, 362, ink(1.6))
    ),
    obj(rect(734, 96, 54, 266, outlined(GREY_LIGHT)), path("M 734 96 Q 761 62 788 96 Z", outlined(GREY)), line(734, 160, 788, 160, ink(1.6)), line(734, 230, 788, 230, ink(1.6)), line(734, 300, 788, 300, ink(1.6))),
    obj(place(cowArt(), 340, 266, 0.56)),
    obj(place(catArt("#c58b4f"), 420, 374, 0.85)),
    obj(poly([442, 374, 528, 374, 518, 400, 452, 400], outlined(GREY)), line(450, 380, 520, 380, { stroke: WATER, sw: 3 })),
    obj(circle(668, 380, 22, outlined("#d9b85c")), path("M 668 368 Q 680 372 678 382 Q 674 392 664 388", { stroke: WOOD_DARK, sw: 1.6 })),
    obj(circle(716, 384, 22, outlined("#d9b85c")), path("M 716 372 Q 728 376 726 386 Q 722 396 712 392", { stroke: WOOD_DARK, sw: 1.6 })),
    obj(rect(388, 362, 26, 36, { ...outlined(GREY_LIGHT), rx: 3 }), rect(392, 352, 18, 12, outlined(GREY_LIGHT, 2)), line(388, 374, 414, 374, ink(1.6))),
    obj(fenceArt(0, 382, 454, 46)),
    obj(place(treeArt(), 52, 590, 1.3)),
    obj(place(duckArt(CREAM), 196, 556, 0.5)),
    obj(place(duckArt(CREAM), 266, 560, 0.5)),
    obj(place(henArt(), 168, 496)),
    obj(place(henArt(), 332, 482)),
    obj(place(henArt(), 452, 522)),
    obj(place(bucketArt(GREY, 34, 32), 276, 512)),
    obj(place(tractorArt(), 490, 452)),
    obj(rect(696, 494, 96, 42, outlined(WOOD)), line(700, 515, 788, 515, ink(1.4)), line(680, 524, 696, 524, ink(3)), circle(744, 552, 17, outlined(DARK)), circle(744, 552, 6, outlined(WOOD_LIGHT, 1.6))),
    changeObj(centreOn(place(cowArt(), 0, 0, 0.89), 100, 300))
]

// h · Werkstatt / Workshop (set 2, marginal): the drill on the pegboard, field 7
function drillArt(): ArtShape[] {
    return [
        line(34, -40, 46, -40, ink(3)),
        rect(20, -47, 14, 14, { ...outlined(GREY_DARK), rx: 2 }),
        poly([-14, -30, 4, -30, 8, -4, -12, -4], outlined(ORANGE)),
        rect(-20, -6, 34, 10, { ...outlined(DARK), rx: 2 }),
        rect(-30, -54, 52, 26, { ...outlined(ORANGE), rx: 8 }),
        line(-22, -46, -10, -46, ink(1.6)),
        line(-22, -40, -10, -40, ink(1.6)),
        rect(4, -28, 6, 8, outlined(DARK, 1.6))
    ]
}

const SCENE_H: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 432, { fill: "#c8c0ae" })),
    bg(rect(0, 430, 800, 170, { fill: "#aaa59c" })),
    bg(line(0, 500, 800, 500, { stroke: "#938e86", sw: 1.5 })),
    bg(line(0, 560, 800, 560, { stroke: "#938e86", sw: 1.5 })),
    bg(rect(0, 426, 800, 8, { fill: "#a39a88", stroke: OUTLINE, sw: 1.2 })),
    obj(rect(22, 60, 8, 196, outlined(WOOD_DARK, 2)), rect(172, 60, 8, 196, outlined(WOOD_DARK, 2)), rect(16, 118, 170, 9, outlined(WOOD)), rect(16, 238, 170, 9, outlined(WOOD))),
    ...[48, 82, 116, 150].map((x) => obj(place(jarArt(22, 30, GLASS, GREY_DARK), x, 118))),
    obj(rect(48, 204, 36, 34, outlined(BLUE)), ellipse(66, 204, 18, 4, outlined(GREY_LIGHT, 2)), path("M 56 206 Q 58 220 56 226", { stroke: CREAM, sw: 3 })),
    obj(rect(108, 204, 36, 34, outlined(RED)), ellipse(126, 204, 18, 4, outlined(GREY_LIGHT, 2)), path("M 136 206 Q 134 218 136 224", { stroke: CREAM, sw: 3 })),
    obj(windowArt(214, 40, 118, 110)),
    obj(line(372, 0, 372, 44, ink(2)), poly([348, 66, 396, 66, 384, 42, 360, 42], outlined(GREEN)), circle(372, 70, 6, outlined("#efe0a0", 1.6))),
    obj(rect(420, 50, 370, 300, outlined("#c8a77a")), ...Array.from({ length: 54 }, (_, index) => circle(442 + (index % 9) * 41, 70 + Math.floor(index / 9) * 50, 2.2, { fill: "#8e7350" }))),
    obj(rect(476, 96, 10, 76, outlined(WOOD_LIGHT)), rect(456, 80, 50, 18, { ...outlined(GREY_DARK), rx: 2 })),
    obj(poly([560, 98, 690, 102, 690, 118, 560, 136], outlined(GREY_LIGHT)), path("M 530 96 L 562 96 L 562 140 L 530 140 Q 524 118 530 96 Z", outlined(WOOD)), rect(538, 108, 14, 18, { fill: "#c8a77a", stroke: OUTLINE, sw: 1.4 })),
    obj(rect(722, 96, 12, 86, outlined(GREY_LIGHT)), circle(728, 90, 15, outlined(GREY_LIGHT)), rect(723, 74, 10, 14, { fill: "#c8a77a" }), circle(728, 186, 10, outlined(GREY_LIGHT))),
    obj(rect(438, 214, 14, 40, { ...outlined(RED), rx: 4 }), rect(442, 254, 6, 40, outlined(GREY_LIGHT, 2))),
    obj(rect(470, 214, 14, 40, { ...outlined(YELLOW), rx: 4 }), rect(474, 254, 6, 34, outlined(GREY_LIGHT, 2))),
    obj(polyline([512, 296, 522, 250, 530, 222], { stroke: OUTLINE, sw: 8 }), polyline([540, 296, 530, 250, 522, 222], { stroke: OUTLINE, sw: 8 }), polyline([512, 296, 522, 250], { stroke: BLUE, sw: 4 }), polyline([540, 296, 530, 250], { stroke: BLUE, sw: 4 }), circle(526, 248, 4, outlined(GREY_LIGHT, 2))),
    obj(poly([562, 236, 600, 236, 600, 258, 562, 258], outlined(ORANGE)), poly([566, 258, 584, 258, 580, 292, 568, 292], outlined(ORANGE)), line(600, 247, 612, 247, ink(3)), rect(552, 240, 12, 14, outlined(GREY_DARK, 2))),
    changeObj(centreOn(drillArt(), 700, 300)),
    obj(...outlinedLine(40, 584, 84, 276, GREY_LIGHT, 6), ...outlinedLine(108, 584, 140, 276, GREY_LIGHT, 6), ...[330, 390, 450, 510].flatMap((y) => outlinedLine(r2(84 - ((y - 276) * 44) / 308 + 2), y, r2(140 - ((y - 276) * 32) / 308 - 2), y, GREY_LIGHT, 4))),
    obj(rect(220, 360, 570, 20, { ...outlined(WOOD), rx: 2 }), rect(236, 380, 16, 182, outlined(WOOD_DARK)), rect(758, 380, 16, 182, outlined(WOOD_DARK)), rect(236, 500, 538, 10, outlined(WOOD_DARK, 2))),
    obj(rect(256, 330, 50, 30, outlined(GREY_DARK)), rect(250, 320, 62, 12, outlined(GREY_DARK, 2)), line(236, 345, 256, 345, ink(3)), circle(234, 345, 4, outlined(DARK, 1.6))),
    obj(place(bicycleArt(TEAL), 390, 586, 1.85)),
    obj(rect(208, 498, 52, 10, { ...outlined(WOOD), rx: 3 }), line(214, 508, 210, 586, ink(4)), line(254, 508, 258, 586, ink(4)), line(212, 550, 256, 550, ink(2.4))),
    obj(rect(512, 540, 82, 42, outlined(ORANGE)), rect(512, 532, 82, 10, outlined(ORANGE, 2)), path("M 536 532 L 536 522 L 570 522 L 570 532", { stroke: OUTLINE, sw: 3 })),
    obj(place(bucketArt(GREY, 40, 40), 172, 586)),
    obj(poly([120, 586, 134, 586, 158, 420, 144, 420], outlined(WOOD_LIGHT)), poly([136, 586, 150, 586, 168, 432, 154, 432], outlined(WOOD_LIGHT))),
    obj(...outlinedLine(784, 376, 762, 520, WOOD_LIGHT, 5), poly([748, 518, 776, 522, 784, 584, 738, 578], outlined(YELLOW))),
    obj(circle(690, 546, 36, outlined(ORANGE)), circle(690, 546, 26, { fill: DARK }), circle(690, 546, 9, outlined(ORANGE, 2)))
]

// i · Winter / Winter (set 2, central): the snowman with hat and scarf on top of the hill, field 2
function snowmanArt(): ArtShape[] {
    return [
        line(-11, -50, -26, -62, ink(2.4)),
        line(11, -50, 26, -62, ink(2.4)),
        circle(0, -19, 19, outlined(SNOW_CAP)),
        path("M 6 -36 Q 22 -26 12 -4 Q 16 -22 6 -36 Z", { fill: SNOW }),
        circle(0, -47, 13, outlined(SNOW_CAP)),
        path("M 4 -58 Q 16 -50 8 -36 Q 10 -48 4 -58 Z", { fill: SNOW }),
        circle(0, -66, 9.5, outlined(SNOW_CAP)),
        rect(-11, -60, 22, 6, { ...outlined(RED, 2), rx: 2 }),
        rect(4, -58, 6, 16, { ...outlined(RED, 2), rx: 1 }),
        circle(-3, -68, 1.4, { fill: OUTLINE }),
        circle(3, -68, 1.4, { fill: OUTLINE }),
        poly([0, -65, 9, -63, 0, -61], outlined(ORANGE, 1.4)),
        circle(0, -44, 1.8, { fill: OUTLINE }),
        circle(0, -36, 1.8, { fill: OUTLINE }),
        rect(-11, -76, 22, 4, outlined(DARK, 2)),
        rect(-7, -86, 14, 10, outlined(DARK, 2))
    ]
}

function snowRoof(x: number, baseY: number, w: number, h: number, roofH: number): ArtShape {
    const top = baseY - h
    const apexX = x + w / 2
    const apexY = top - roofH
    return poly([x - 12, top + 2, apexX, apexY - 4, x + w + 12, top + 2, x + w + 2, top + 2, apexX, apexY + 8, x - 2, top + 2], outlined(SNOW_CAP, 1.8))
}

function smokeArt(x: number, y: number): ArtShape[] {
    return [circle(x, y, 7, { fill: "#d5dae1", stroke: OUTLINE, sw: 1.2 }), circle(x - 6, y - 16, 9, { fill: "#d5dae1", stroke: OUTLINE, sw: 1.2 }), circle(x + 2, y - 34, 11, { fill: "#d5dae1", stroke: OUTLINE, sw: 1.2 })]
}

const SCENE_I: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 300, { fill: SKY })),
    bg(rect(0, 290, 800, 310, { fill: SNOW_FAR })),
    bg(path("M 0 600 L 0 520 Q 200 470 330 300 Q 420 160 500 146 Q 600 140 800 330 L 800 600 Z", { fill: SNOW, stroke: OUTLINE, sw: 2 })),
    bg(path("M 380 260 Q 440 200 500 190", { stroke: "#a7b4c6", sw: 3 })),
    bg(path("M 560 230 Q 640 250 700 320", { stroke: "#a7b4c6", sw: 3 })),
    obj(place(cloudArt(), 252, 58, 0.9)),
    obj(place(cloudArt(), 352, 104, 0.7)),
    obj(place(flyingBirdArt(), 310, 152)),
    obj(place(flyingBirdArt(), 392, 40)),
    obj(place(sunArt(20), 640, 48)),
    obj(houseArt(30, 300, 140, 110, 52, "#c9a27a", "#7d5a4a", [[18, 88], [92, 88]], 55, [26, 28]), rect(124, 150, 16, 30, outlined(BRICK, 2)), snowRoof(30, 300, 140, 110, 52), smokeArt(132, 138)),
    obj(houseArt(642, 330, 118, 100, 46, "#b9a07c", "#6b5a4f", [[14, 80], [76, 80]], 44, [26, 28]), rect(726, 196, 14, 26, outlined(BRICK, 2)), snowRoof(642, 330, 118, 100, 46), smokeArt(733, 186)),
    obj(rect(40, 318, 120, 36, outlined(WOOD_DARK)), ...[[58, 330], [86, 330], [114, 330], [142, 330], [72, 344], [100, 344], [128, 344]].map(([x, y]) => circle(x, y, 9, outlined(WOOD_LIGHT, 1.8))), poly([38, 318, 162, 318, 150, 310, 50, 310], outlined(SNOW_CAP, 1.6))),
    obj(place(lampArt(112), 300, 362)),
    obj(place(firArt(true), 440, 300, 0.95)),
    obj(place(firArt(true), 604, 214, 0.7)),
    obj(rect(706, 334, 8, 70, outlined(WOOD_DARK, 2)), rect(692, 304, 36, 32, outlined(WOOD)), circle(710, 320, 5, { fill: OUTLINE }), poly([686, 306, 710, 286, 734, 306], outlined(SNOW_CAP, 1.8))),
    obj(place(sittingBirdArt(RED), 712, 292, 0.85)),
    obj(place(firArt(true), 780, 404, 0.6)),
    obj(fenceArt(0, 204, 524, 44, WOOD)),
    obj(rect(170, 470, 8, 58, outlined(WOOD_DARK, 2)), rect(154, 448, 40, 26, { ...outlined(BLUE), rx: 4 }), rect(152, 442, 44, 8, { ...outlined(SNOW_CAP, 1.6), rx: 3 })),
    obj(place(firArt(true), 62, 592)),
    obj(place(firArt(true), 252, 470, 0.6)),
    obj(path("M 246 556 L 356 556 Q 370 556 372 540", { stroke: OUTLINE, sw: 7 }), path("M 246 556 L 356 556 Q 370 556 372 540", { stroke: RED, sw: 3 }), rect(252, 530, 96, 10, outlined(WOOD)), line(266, 540, 266, 556, ink(3)), line(334, 540, 334, 556, ink(3))),
    obj(place(benchArt(WOOD), 560, 520, 0.8), rect(514, 494, 92, 6, { ...outlined(SNOW_CAP, 1.6), rx: 3 })),
    obj(place(firArt(true), 470, 594, 0.9)),
    obj(...outlinedLine(650, 470, 668, 556, WOOD_LIGHT, 4), poly([654, 552, 684, 548, 690, 584, 660, 588], outlined(GREY))),
    obj(place(firArt(true), 748, 592)),
    obj(place(firArt(true), 446, 160, 0.46)),
    obj(place(firArt(true), 558, 150, 0.5)),
    changeObj(place(snowmanArt(), 500, 146))
]

// j · Bahnhof / Station (set 2, marginal): the left one of two pigeons on the roof edge, field 1
const PIGEON = "#8f98a6"

function trainArt(): ArtShape[] {
    const windows = [272, 362, 452, 542, 632, 722].map((x) => rect(x, 284, 58, 48, { ...outlined(GLASS, 2), rx: 6 }))
    return [
        rect(250, 438, 550, 14, { fill: DARK }),
        circle(300, 446, 12, outlined(DARK)),
        circle(360, 446, 12, outlined(DARK)),
        circle(620, 446, 12, outlined(DARK)),
        circle(680, 446, 12, outlined(DARK)),
        path("M 800 252 L 280 252 Q 234 256 232 310 L 232 436 L 800 436 Z", outlined("#c2614a")),
        rect(232, 360, 568, 14, { fill: CREAM }),
        line(232, 360, 800, 360, ink(1.4)),
        line(232, 374, 800, 374, ink(1.4)),
        ...windows
    ]
}

// a vent hood on the roof edge, about 30 x 26
function roofVentArt(): ArtShape[] {
    return [
        rect(-11, -18, 22, 18, outlined(PIGEON, 2)),
        rect(-15, -24, 30, 7, { ...outlined(GREY_DARK, 2), rx: 2 }),
        line(-6, -12, 6, -12, ink(1.4)),
        line(-6, -6, 6, -6, ink(1.4))
    ]
}

const SCENE_J: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 170, { fill: SKY })),
    obj(place(cloudArt(), 222, 48, 0.8)),
    obj(place(cloudArt(), 424, 62, 0.9)),
    obj(place(treeArt(), 56, 176, 1.15)),
    obj(place(treeArt(), 566, 176, 1.1)),
    obj(fenceArt(604, 800, 140, 36)),
    obj(place(treeArt(), 704, 176, 1.15)),
    bg(rect(0, 160, 800, 284, { fill: "#cbc3b0" })),
    bg(line(0, 250, 800, 250, { stroke: "#b5ad99", sw: 2 })),
    bg(rect(0, 438, 800, 32, { fill: "#8f877c" })),
    bg(line(0, 452, 800, 452, { stroke: GREY_DARK, sw: 3 })),
    bg(rect(0, 468, 800, 132, { fill: PAVING })),
    bg(rect(0, 476, 800, 6, { fill: "#d8c27a" })),
    bg(line(0, 468, 800, 468, { stroke: OUTLINE, sw: 1.6 })),
    ...[92, 392, 692].map((x) => bg(rect(x, 162, 16, 306, { fill: "#6f7884", stroke: OUTLINE, sw: 2 }))),
    bg(rect(0, 128, 800, 34, { fill: "#7d8794", stroke: OUTLINE, sw: 2 })),
    bg(rect(0, 162, 800, 8, { fill: "#5f6874", stroke: OUTLINE, sw: 1.4 })),
    obj(line(100, 170, 100, 176, ink(3)), place(clockArt(20), 100, 198)),
    ...[160, 300, 470].map((x) => obj(line(x, 170, x, 210, ink(1.8)), poly([x - 18, 232, x + 18, 232, x + 10, 210, x - 10, 210], outlined(GREEN)), circle(x, 234, 5, outlined("#efe0a0", 1.4)))),
    obj(trainArt()),
    obj(rect(18, 300, 62, 170, outlined(BLUE)), rect(28, 314, 42, 34, { fill: "#2f3540", stroke: OUTLINE, sw: 1.4 }), rect(30, 362, 38, 8, { fill: DARK }), rect(40, 400, 18, 30, outlined(GREY_LIGHT, 1.6))),
    obj(place(binArt(PIGEON), 110, 470, 0.8)),
    obj(rect(144, 432, 48, 38, outlined(STONE)), blob([[156, 424, 10], [172, 418, 12], [184, 426, 9]], LEAF)),
    obj(rect(770, 92, 8, 376, outlined(GREY_DARK)), rect(758, 92, 32, 62, { ...outlined(DARK), rx: 6 }), circle(774, 110, 8, { fill: "#8a4a44" }), circle(774, 136, 8, { fill: "#4a7a54" })),
    obj(place(pigeonArt(PIGEON), 526, 128, 0.96)),
    obj(place(roofVentArt(), 236, 128)),
    obj(place(roofVentArt(), 372, 128)),
    changeObj(place(pigeonArt(PIGEON), 300, 128, 0.96)),
    obj(place(benchArt(), 70, 548, 0.8)),
    obj(place(bicycleArt(GREEN), 146, 550, 0.85)),
    obj(rect(40, 536, 44, 52, { ...outlined(PURPLE), rx: 5 }), path("M 54 536 L 54 526 L 70 526 L 70 536", { stroke: OUTLINE, sw: 3 })),
    obj(rect(268, 520, 54, 62, { ...outlined(TEAL), rx: 5 }), path("M 284 520 L 284 506 L 306 506 L 306 520", { stroke: OUTLINE, sw: 3 }), circle(278, 586, 4, { fill: OUTLINE }), circle(312, 586, 4, { fill: OUTLINE })),
    obj(rect(334, 548, 40, 38, { ...outlined(ORANGE), rx: 9 }), rect(342, 562, 24, 14, { ...outlined(ORANGE, 1.6), rx: 3 })),
    obj(...outlinedLine(486, 586, 500, 530, GREY_DARK, 2.5), poly([488, 546, 506, 486, 522, 492, 510, 552], outlined(RED)), line(500, 540, 512, 494, { stroke: "#9c3f3c", sw: 2 }), path("M 486 586 Q 480 594 474 588", { stroke: OUTLINE, sw: 3 })),
    obj(place(binArt(PIGEON), 600, 470, 0.8))
]

// k · Strand / Beach (set 2, central): the sandcastle with a tower and a plain triangular flag, field 11
const SANDCASTLE = "#d2b77c"

function sandcastleArt(): ArtShape[] {
    const crenels = (x: number, y: number, w: number) => [rect(x, y - 5, w / 3, 5, outlined(SANDCASTLE, 1.8)), rect(x + (2 * w) / 3, y - 5, w / 3, 5, outlined(SANDCASTLE, 1.8))]
    return [
        line(0, -50, 0, -65, ink(2)),
        poly([1, -66, 15, -61, 1, -56], outlined("#b88a6c", 1.8)),
        rect(-36, -40, 18, 18, outlined(SANDCASTLE)),
        ...crenels(-36, -40, 18),
        rect(18, -40, 18, 18, outlined(SANDCASTLE)),
        ...crenels(18, -40, 18),
        rect(-36, -24, 72, 24, outlined(SANDCASTLE)),
        rect(-11, -50, 22, 30, outlined(SANDCASTLE)),
        ...crenels(-11, -50, 22),
        path("M -6 0 L -6 -10 Q 0 -16 6 -10 L 6 0 Z", { fill: SAND_DARK, stroke: OUTLINE, sw: 1.6 })
    ]
}

function shellArt(): ArtShape[] {
    return [path("M -12 0 Q -14 -14 0 -18 Q 14 -14 12 0 Z", outlined("#e2c3ad", 2)), line(0, -1, 0, -16, { stroke: OUTLINE, sw: 1.2 }), line(-5, -1, -8, -13, { stroke: OUTLINE, sw: 1.2 }), line(5, -1, 8, -13, { stroke: OUTLINE, sw: 1.2 })]
}

function palmArt(): ArtShape[] {
    const leaf = (deg: number) => rotated([ellipse(170, 290, 46, 10, outlined(LEAF_DARK))], deg, 128, 290)
    return [
        poly([82, 578, 108, 578, 138, 296, 122, 292], outlined(BARK)),
        line(96, 520, 112, 524, { stroke: WOOD_DARK, sw: 2 }),
        line(102, 460, 118, 464, { stroke: WOOD_DARK, sw: 2 }),
        line(108, 400, 124, 404, { stroke: WOOD_DARK, sw: 2 }),
        line(114, 340, 130, 344, { stroke: WOOD_DARK, sw: 2 }),
        leaf(-160), leaf(-120), leaf(-60), leaf(-20), leaf(25), leaf(155),
        circle(124, 300, 8, outlined(WOOD_DARK, 2)),
        circle(138, 304, 8, outlined(WOOD_DARK, 2))
    ]
}

const SCENE_K: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 224, { fill: SKY })),
    bg(rect(0, 218, 800, 160, { fill: SEA })),
    bg(rect(0, 218, 800, 24, { fill: SEA_FAR })),
    bg(line(120, 280, 170, 280, { stroke: "#8fb6d6", sw: 2 })),
    bg(line(420, 300, 470, 300, { stroke: "#8fb6d6", sw: 2 })),
    bg(path("M 0 372 Q 100 356 200 370 Q 300 384 400 368 Q 500 352 600 368 Q 700 384 800 366 L 800 600 L 0 600 Z", { fill: SAND, stroke: OUTLINE, sw: 2 })),
    bg(path("M 0 380 Q 100 364 200 378 Q 300 392 400 376 Q 500 360 600 376 Q 700 392 800 374", { stroke: "#e2d6b4", sw: 3 })),
    obj(place(sunArt(30), 90, 72)),
    obj(place(cloudArt(), 300, 72)),
    obj(place(cloudArt(), 690, 60, 0.9)),
    obj(place(flyingBirdArt(), 622, 134, 1.15)),
    obj(place(flyingBirdArt(), 362, 142, 1.1)),
    obj(place(sailboatArt(CREAM, RED), 500, 228, 0.7)),
    obj(poly([650, 352, 668, 320, 700, 308, 738, 318, 754, 352], outlined(STONE)), line(640, 354, 764, 354, { stroke: "#d6e4ee", sw: 3 })),
    obj(poly([560, 344, 572, 326, 594, 322, 606, 344], outlined(GREY))),
    obj(palmArt()),
    obj(place(bucketArt(SANDCASTLE, 40, 40), 142, 548)),
    obj(rotated([rect(176, 470, 6, 60, outlined(WOOD_LIGHT, 2)), poly([170, 526, 188, 526, 192, 552, 166, 552], outlined(SANDCASTLE))], 18, 179, 512)),
    obj(poly([220, 500, 376, 500, 392, 544, 236, 544], outlined(TEAL)), ...[252, 284, 316, 348].map((x) => poly([x, 500, x + 16, 500, x + 30, 544, x + 14, 544], { fill: CREAM }))),
    obj(ellipse(320, 574, 11, 6, outlined("#7a5236", 2)), ellipse(346, 576, 11, 6, outlined("#7a5236", 2)), line(314, 572, 326, 572, { stroke: RED, sw: 3 }), line(340, 574, 352, 574, { stroke: RED, sw: 3 })),
    obj(line(500, 300, 500, 560, ink(4)), poly([500, 282, 420, 324, 460, 324], { fill: RED }), poly([500, 282, 460, 324, 500, 324], { fill: CREAM }), poly([500, 282, 500, 324, 540, 324], { fill: RED }), poly([500, 282, 540, 324, 580, 324], { fill: CREAM }), poly([500, 282, 420, 324, 580, 324], { stroke: OUTLINE, sw: OUTLINE_WIDTH })),
    obj(line(420, 560, 470, 440, ink(4)), line(500, 560, 452, 470, ink(4)), poly([432, 450, 470, 440, 492, 520, 450, 530], outlined(BLUE)), line(440, 470, 478, 462, { stroke: CREAM, sw: 4 }), line(446, 494, 484, 486, { stroke: CREAM, sw: 4 })),
    obj(rect(520, 522, 64, 44, { ...outlined(BLUE), rx: 4 }), rect(516, 512, 72, 12, { ...outlined(CREAM, 2), rx: 3 }), line(540, 512, 540, 504, ink(3)), line(564, 512, 564, 504, ink(3)), line(540, 504, 564, 504, ink(3))),
    obj(place(crabArt(ORANGE), 448, 592)),
    obj(circle(584, 470, 20, outlined(CREAM)), path("M 566 462 Q 584 470 602 462 Q 596 478 584 490 Q 572 478 566 462 Z", { fill: RED, stroke: OUTLINE, sw: 1.2 }), path("M 584 450 Q 594 458 600 470", { stroke: BLUE, sw: 5 })),
    obj(place(shellArt(), 60, 586)),
    obj(place(shellArt(), 252, 586)),
    obj(place(shellArt(), 770, 582)),
    obj(poly([630, 590, 636, 576, 624, 566, 640, 566, 646, 552, 652, 566, 668, 566, 656, 576, 662, 590, 646, 582], outlined(ORANGE, 2))),
    changeObj(place(sandcastleArt(), 700, 532))
]

// l · Spielplatz / Playground (set 2, marginal): the bucket with a spade in the sandpit, field 8
const TOY_RED = "#c8553d"

function spadeBucketArt(): ArtShape[] {
    return [
        path("M -22 -42 Q 0 -64 22 -42", { stroke: OUTLINE, sw: 3 }),
        ...outlinedLine(10, -44, 27, -66, WOOD_LIGHT, 3.5),
        poly([20, -66, 31, -80, 38, -74, 28, -60], outlined(YELLOW, 2)),
        poly([-25, -44, 25, -44, 18, 0, -18, 0], outlined(TOY_RED)),
        rect(-27, -48, 54, 7, { ...outlined(TOY_RED), rx: 2 })
    ]
}

const SCENE_L: readonly ChbSceneShape[] = [
    bg(rect(0, 0, 800, 264, { fill: SKY })),
    bg(rect(0, 258, 800, 342, { fill: MEADOW })),
    obj(place(sunArt(24), 330, 66)),
    obj(place(cloudArt(), 222, 104, 0.8)),
    obj(place(cloudArt(), 500, 62)),
    obj(place(flyingBirdArt(), 560, 132)),
    obj(place(treeArt(), 96, 362, 2.0)),
    obj(fenceArt(0, 800, 444, 50)),
    obj(
        line(626, 124, 606, 392, ink(6)), line(626, 124, 646, 392, ink(6)), line(774, 124, 754, 392, ink(6)), line(774, 124, 794, 392, ink(6)),
        line(626, 124, 606, 392, { stroke: BLUE, sw: 3 }), line(626, 124, 646, 392, { stroke: BLUE, sw: 3 }), line(774, 124, 754, 392, { stroke: BLUE, sw: 3 }), line(774, 124, 794, 392, { stroke: BLUE, sw: 3 }),
        rect(606, 116, 188, 10, outlined(BLUE))
    ),
    obj(line(660, 126, 660, 310, ink(1.8)), line(696, 126, 696, 310, ink(1.8)), rect(652, 308, 52, 9, { ...outlined(TOY_RED, 2), rx: 2 })),
    obj(line(714, 126, 714, 296, ink(1.8)), line(750, 126, 750, 296, ink(1.8)), rect(706, 294, 52, 9, { ...outlined(TOY_RED, 2), rx: 2 })),
    obj(
        ...outlinedLine(234, 472, 234, 230, GREY_LIGHT, 4), ...outlinedLine(266, 472, 266, 230, GREY_LIGHT, 4),
        ...[270, 310, 350, 390, 430].flatMap((y) => outlinedLine(234, y, 266, y, GREY_LIGHT, 3)),
        rect(228, 222, 72, 10, outlined(GREY_LIGHT)),
        poly([292, 226, 314, 226, 412, 462, 386, 474], outlined(YELLOW)),
        line(386, 474, 420, 474, ink(4))
    ),
    obj(polyline([500, 398, 490, 390, 510, 382, 490, 374, 510, 366, 500, 358], { stroke: OUTLINE, sw: 3 }), ellipse(500, 400, 18, 4, outlined(GREY_DARK)), ellipse(500, 344, 28, 15, outlined(TEAL)), path("M 518 340 Q 532 312 546 318 Q 550 330 532 344 Z", outlined(TEAL)), poly([532, 316, 536, 304, 541, 316], outlined(TEAL, 1.8)), circle(540, 322, 1.6, { fill: OUTLINE }), line(510, 330, 510, 318, ink(3))),
    obj(place(binArt(GREEN), 640, 402, 0.8)),
    obj(poly([20, 462, 380, 462, 396, 586, 4, 586], outlined(WOOD)), poly([34, 474, 366, 474, 378, 574, 20, 574], { fill: SAND, stroke: OUTLINE, sw: 1.6 })),
    obj(path("M 222 552 Q 230 530 248 538 Q 266 530 274 552 Z", outlined(YELLOW, 2))),
    obj(place(bucketArt(TOY_RED, 36, 32), 322, 548)),
    obj(circle(258, 500, 14, outlined(BLUE)), path("M 246 494 Q 258 500 270 494", { stroke: CREAM, sw: 3 })),
    obj(poly([492, 522, 520, 522, 506, 494], outlined(GREY_DARK)), rotated([rect(420, 486, 172, 10, { ...outlined(TEAL), rx: 3 }), line(440, 486, 440, 470, ink(3)), line(572, 486, 572, 470, ink(3))], -8, 506, 492)),
    obj(place(flowerArt(PINK, 40), 744, 476)),
    obj(place(flowerArt(YELLOW, 46), 766, 476)),
    obj(place(flowerArt(PURPLE, 40), 788, 476)),
    obj(place(benchArt(), 690, 490, 0.75)),
    obj(path("M 640 586 L 640 552 Q 640 540 652 540 Q 664 540 664 552 L 664 586", { stroke: OUTLINE, sw: 6 }), path("M 700 586 L 700 552 Q 700 540 712 540 Q 724 540 724 552 L 724 586", { stroke: OUTLINE, sw: 6 }), path("M 760 586 L 760 552 Q 760 540 772 540 Q 784 540 784 552 L 784 586", { stroke: OUTLINE, sw: 6 }), line(630, 586, 794, 586, ink(4))),
    obj(place(bicycleArt(BLUE_LIGHT), 712, 588, 0.9)),
    changeObj(place(spadeBucketArt(), 100, 536, 0.96))
]

// --- the scene table ------------------------------------------------------------------------

export const CHB_SCENE_IDS: readonly ChbSceneId[] = ["p", "q", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"]
export const CHB_PRACTICE_SCENE_IDS: readonly ChbSceneId[] = ["p", "q"]
export const CHB_MAIN_SCENE_IDS: readonly ChbSceneId[] = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"]
export const CHB_SET_SCENES: Readonly<Record<1 | 2, readonly ChbSceneId[]>> = {
    1: ["a", "b", "c", "d", "e", "f"],
    2: ["g", "h", "i", "j", "k", "l"]
}

const scene = (id: ChbSceneId, de: string, en: string, set: ChbSceneSetId, interest: ChbInterest, changeField: number, changeDe: string, changeEn: string, shapes: readonly ChbSceneShape[]): ChbSceneDefinition => ({
    id,
    name: { de, en },
    set,
    interest,
    changeField,
    change: { de: changeDe, en: changeEn },
    shapes
})

export const CHB_SCENES: Readonly<Record<ChbSceneId, ChbSceneDefinition>> = {
    p: scene("p", "Tisch", "Table", "practice", "central", 6, "Tasse auf dem Tisch", "cup on the table", SCENE_P),
    q: scene("q", "Garten", "Garden", "practice", "central", 9, "Gießkanne auf dem Weg", "watering can on the path", SCENE_Q),
    a: scene("a", "Küche", "Kitchen", 1, "central", 6, "Kochtopf auf dem Herd", "pot on the stove", SCENE_A),
    b: scene("b", "Hafen", "Harbour", 1, "central", 0, "Leuchtturm auf der Klippe", "lighthouse on the cliff", SCENE_B),
    c: scene("c", "Park", "Park", 1, "central", 10, "Ente auf dem Teich", "duck on the pond", SCENE_C),
    // d: the antenna, not the specification's first object of field 3 (the
    // owner's decision of 2026-11-06: that object's English word belongs to
    // the word pools of paired_associate_interference)
    d: scene("d", "Straße", "Street", 1, "marginal", 3, "Antenne auf dem rechten Haus", "antenna on the right house", SCENE_D),
    e: scene("e", "Markt", "Market", 1, "marginal", 9, "Korb am Boden", "basket on the ground", SCENE_E),
    f: scene("f", "Wohnzimmer", "Living room", 1, "marginal", 5, "Topfpflanze auf dem Wandregal", "plant pot on the wall shelf", SCENE_F),
    g: scene("g", "Bauernhof", "Farm", 2, "central", 4, "Kuh auf der Weide", "cow in the pasture", SCENE_G),
    h: scene("h", "Werkstatt", "Workshop", 2, "marginal", 7, "Bohrmaschine an der Lochwand", "drill on the pegboard", SCENE_H),
    i: scene("i", "Winter", "Winter", 2, "central", 2, "Schneemann auf dem Hügel", "snowman on the hill", SCENE_I),
    j: scene("j", "Bahnhof", "Station", 2, "marginal", 1, "Taube auf dem Dach", "pigeon on the roof", SCENE_J),
    k: scene("k", "Strand", "Beach", 2, "central", 11, "Sandburg", "sandcastle", SCENE_K),
    l: scene("l", "Spielplatz", "Playground", 2, "marginal", 8, "Eimer im Sandkasten", "bucket in the sandpit", SCENE_L)
}

export function isChbSceneId(value: unknown): value is ChbSceneId {
    return typeof value === "string" && (CHB_SCENE_IDS as readonly string[]).includes(value)
}

// --- the grid -------------------------------------------------------------------------------

export const fieldColumn = (field: number) => field % CHB_SCENE.GRID_COLUMNS
export const fieldRow = (field: number) => Math.floor(field / CHB_SCENE.GRID_COLUMNS)

// the field of a point of the drawing (points on the right or bottom edge belong to the last field)
export function fieldOf(x: number, y: number): number {
    const column = Math.min(CHB_SCENE.GRID_COLUMNS - 1, Math.max(0, Math.floor(x / CHB_SCENE.BOX_UNITS)))
    const row = Math.min(CHB_SCENE.GRID_ROWS - 1, Math.max(0, Math.floor(y / CHB_SCENE.BOX_UNITS)))
    return CHB_SCENE.GRID_COLUMNS * row + column
}

// the field mirrored about the vertical middle: 0 <-> 3, 1 <-> 2, 4 <-> 7, ...
export function mirrorField(field: number): number {
    return CHB_SCENE.GRID_COLUMNS * fieldRow(field) + (CHB_SCENE.GRID_COLUMNS - 1 - fieldColumn(field))
}

export function fieldBox(field: number): ArtBox {
    const minX = fieldColumn(field) * CHB_SCENE.BOX_UNITS
    const minY = fieldRow(field) * CHB_SCENE.BOX_UNITS
    return { minX, minY, maxX: minX + CHB_SCENE.BOX_UNITS, maxY: minY + CHB_SCENE.BOX_UNITS }
}

export function fieldCentre(field: number): { x: number; y: number } {
    const box = fieldBox(field)
    return { x: (box.minX + box.maxX) / 2, y: (box.minY + box.maxY) / 2 }
}

// whether a field lies in the middle columns (1, 2) rather than the outer ones (0, 3)
export const isMiddleColumn = (field: number) => fieldColumn(field) === 1 || fieldColumn(field) === 2

// --- boxes, areas and luminance ---------------------------------------------------------------

export const boxWidth = (box: ArtBox) => box.maxX - box.minX
export const boxHeight = (box: ArtBox) => box.maxY - box.minY
export const boxArea = (box: ArtBox) => boxWidth(box) * boxHeight(box)
export const boxCentre = (box: ArtBox) => ({ x: (box.minX + box.maxX) / 2, y: (box.minY + box.maxY) / 2 })

// the area of a polygon from its corner coordinates (shoelace formula)
export function polygonArea(points: readonly number[]): number {
    let twice = 0
    const count = Math.floor(points.length / 2)
    for (let index = 0; index < count; index++) {
        const next = (index + 1) % count
        twice += points[2 * index] * points[2 * next + 1] - points[2 * next] * points[2 * index + 1]
    }
    return Math.abs(twice) / 2
}

// the filled area of one shape (an estimate: a closed path counts by its
// coordinate pairs, overlaps are not subtracted, lines and open shapes have none)
export function shapeArea(shape: ArtShape): number {
    switch (shape.kind) {
        case "rect": return shape.w * shape.h
        case "circle": return Math.PI * shape.r * shape.r
        case "ellipse": return Math.PI * shape.rx * shape.ry
        case "line": return 0
        case "poly": return shape.closed ? polygonArea(shape.points) : 0
        case "path": return /Z/.test(shape.d) ? polygonArea(pathPoints(shape.d)) : 0
        case "group": return shape.children.reduce((sum, child) => sum + shapeArea(child), 0)
    }
}

// the WCAG relative luminance of a colour #rrggbb
export function relativeLuminance(hex: string): number {
    const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex)
    if (!match) throw new Error(`not a colour: ${hex}`)
    const [red, green, blue] = match.slice(1).map((part) => {
        const channel = parseInt(part, 16) / 255
        return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

// the grey #vvvvvv whose relative luminance is closest to a value
export function greyOfLuminance(luminance: number): string {
    let best = 0
    for (let value = 0; value <= 255; value++) {
        const hex = `#${value.toString(16).padStart(2, "0").repeat(3)}`
        const bestHex = `#${best.toString(16).padStart(2, "0").repeat(3)}`
        if (Math.abs(relativeLuminance(hex) - luminance) < Math.abs(relativeLuminance(bestHex) - luminance)) best = value
    }
    return `#${best.toString(16).padStart(2, "0").repeat(3)}`
}

// the estimated luminance of a scene's background: the area-weighted mean
// luminance of the filled background shapes (rectangles, polygons, ellipses,
// closed paths; overlaps are not subtracted). The screenshot measurement of
// the rendered scene stays the reference.
export function estimatedBackgroundLuminance(definition: ChbSceneDefinition): number {
    let weighted = 0
    let total = 0
    for (const shape of definition.shapes) {
        if (shape.layer !== "background" || !shape.fill || shape.fill === "none") continue
        const area = shapeArea(shape)
        weighted += area * relativeLuminance(shape.fill)
        total += area
    }
    return total > 0 ? weighted / total : 0
}

// --- objects and versions ---------------------------------------------------------------------

export function sceneObjects(definition: ChbSceneDefinition): ChbObjectGroup[] {
    return definition.shapes.filter((shape): shape is ChbObjectGroup => shape.layer === "object")
}

export const objectCount = (definition: ChbSceneDefinition) => sceneObjects(definition).length

export function objectBox(group: ChbObjectGroup): ArtBox {
    return artBox(group.children, group.rotate)
}

export function changeObject(definition: ChbSceneDefinition): ChbObjectGroup {
    const changes = sceneObjects(definition).filter((group) => group.change === true)
    if (changes.length !== 1) throw new Error(`scene ${definition.id} has ${changes.length} change objects`)
    return changes[0]
}

export const changeBox = (definition: ChbSceneDefinition) => objectBox(changeObject(definition))

// version A: the whole scene; version A': the same shapes without the change object
export function versionA(definition: ChbSceneDefinition): readonly ChbSceneShape[] {
    return definition.shapes
}

export function versionAprime(definition: ChbSceneDefinition): readonly ChbSceneShape[] {
    return definition.shapes.filter((shape) => !(shape.layer === "object" && shape.change === true))
}

export function versionShapes(definition: ChbSceneDefinition, version: ChbVersion): readonly ChbSceneShape[] {
    return version === "A" ? versionA(definition) : versionAprime(definition)
}

export function changeDescription(id: ChbSceneId, language: "de" | "en"): string {
    return CHB_SCENES[id].change[language]
}

// the filled shapes of an object with their areas (for the colour checks)
export function objectFills(group: ChbObjectGroup): Array<{ fill: string; area: number }> {
    const fills: Array<{ fill: string; area: number }> = []
    const walk = (shapes: readonly ArtShape[]) => {
        for (const shape of shapes) {
            if (shape.kind === "group") walk(shape.children)
            else if (shape.fill && shape.fill !== "none" && shape.fill !== OUTLINE) fills.push({ fill: shape.fill, area: shapeArea(shape) })
        }
    }
    walk(group.children)
    return fills
}

// the colour that covers the largest area of an object
export function dominantFill(group: ChbObjectGroup): string | null {
    const totals = new Map<string, number>()
    for (const { fill, area } of objectFills(group)) totals.set(fill, (totals.get(fill) ?? 0) + area)
    let best: string | null = null
    for (const [fill, area] of totals) if (best === null || area > (totals.get(best) ?? 0)) best = fill
    return best
}

// the area-weighted mean luminance of an object's fills
export function objectLuminance(group: ChbObjectGroup): number {
    const fills = objectFills(group)
    const total = fills.reduce((sum, item) => sum + item.area, 0)
    if (total === 0) return relativeLuminance(OUTLINE)
    return fills.reduce((sum, item) => sum + item.area * relativeLuminance(item.fill), 0) / total
}

// --- sizes ------------------------------------------------------------------------------------

export function sceneHeightOf(width: number): number {
    return (width * CHB_SCENE.VIEW_HEIGHT) / CHB_SCENE.VIEW_WIDTH
}

// the largest ladder width that fits a box width and an available height for the picture
export function chooseSceneWidth(boxWidth: number, availableHeight: number, ladder: readonly number[] = CHB_SCENE.LADDER_WIDTHS): number | null {
    if (!Number.isFinite(boxWidth) || !Number.isFinite(availableHeight)) return null
    for (const width of [...ladder].sort((a, b) => b - a)) {
        if (width <= boxWidth && sceneHeightOf(width) <= availableHeight) return width
    }
    return null
}

// --- the measured luminance ---------------------------------------------------------------------
// The mean relative luminance per scene (version A rendered at 640 px,
// WCAG formula per pixel, averaged), measured from browser screenshots for
// cb-scenes-1 after the pop-out tuning of 2026-11-06 (mean 0.4198); the
// blank's grey is the grey nearest to their mean. Every change to a drawing
// needs a new measurement; after publication it is a new material version.
export const CHB_MEASURED_LUMINANCE: Readonly<Record<ChbSceneId, number>> = {
    p: 0.4189,
    q: 0.4446,
    a: 0.4421,
    b: 0.3797,
    c: 0.4333,
    d: 0.4031,
    e: 0.4119,
    f: 0.3771,
    g: 0.4135,
    h: 0.4066,
    i: 0.4886,
    j: 0.3754,
    k: 0.4374,
    l: 0.4451
}
