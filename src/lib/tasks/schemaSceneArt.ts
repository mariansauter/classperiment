// The drawings of the schema-guided scene memory task (schema_scene_memory,
// v0.17.9, material version scm-de-own-v1): our own flat drawings in code,
// no icon library, no stock or generated pictures. One background (a plain
// office: wall, floor, a window, an empty bookcase, a desk and a chair; no
// books, telephones, keyboards or other test objects in it) is shared by
// both forms by construction; each of the 16 test objects and the two size
// examples is drawn in its own 100 x 100 box and placed into one of the eight
// object places (schemaSceneMaterials.ts SCM_SLOTS), so the two pictures
// differ only inside those places. Pure data: the runner, the result view,
// the projector panel (SchemaSceneIllustration.tsx) and the owner's contact
// sheet render the same shapes; the unit tests check that every object stays
// inside its box. Paths use only absolute M, L, Q, C and Z commands, so their
// numbers are coordinate pairs whose box bounds the drawn curve.

import { SCM_SCENE } from "./taskMetadata"
import { SCM_SLOTS, type ScmExampleId, type ScmForm, type ScmObjectId, objectsOfForm } from "./schemaSceneMaterials"

interface Paint {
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

// --- the shape helpers --------------------------------------------------------------

const OUTLINE = "#1f2937"
const OUTLINE_WIDTH = 2.5

const rect = (x: number, y: number, w: number, h: number, paint: Paint & { rx?: number } = {}): ArtShape => ({ kind: "rect", x, y, w, h, ...paint })
const circle = (cx: number, cy: number, r: number, paint: Paint = {}): ArtShape => ({ kind: "circle", cx, cy, r, ...paint })
const ellipse = (cx: number, cy: number, rx: number, ry: number, paint: Paint = {}): ArtShape => ({ kind: "ellipse", cx, cy, rx, ry, ...paint })
const line = (x1: number, y1: number, x2: number, y2: number, paint: Paint = {}): ArtShape => ({ kind: "line", x1, y1, x2, y2, cap: "round", ...paint })
const poly = (points: readonly number[], paint: Paint = {}): ArtShape => ({ kind: "poly", points, closed: true, join: "round", ...paint })
const polyline = (points: readonly number[], paint: Paint = {}): ArtShape => ({ kind: "poly", points, closed: false, join: "round", cap: "round", ...paint })
const path = (d: string, paint: Paint = {}): ArtShape => ({ kind: "path", d, join: "round", ...paint })
const group = (children: readonly ArtShape[], rotate?: GroupTransform): ArtShape => ({ kind: "group", children, ...(rotate ? { rotate } : {}) })
// a filled shape with the dark outline every object has
const outlined = (fill: string, sw = OUTLINE_WIDTH): Paint => ({ fill, stroke: OUTLINE, sw })
// a thick line with an outline: the dark line first, the coloured one on top
const outlinedLine = (x1: number, y1: number, x2: number, y2: number, colour: string, width: number): ArtShape[] => [
    line(x1, y1, x2, y2, { stroke: OUTLINE, sw: width + 2 * OUTLINE_WIDTH * 0.8 }),
    line(x1, y1, x2, y2, { stroke: colour, sw: width })
]

// the points of an arc of a circle (degrees, 0 = right, clockwise on screen)
function arcPoints(cx: number, cy: number, r: number, fromDeg: number, toDeg: number, steps: number): number[] {
    const points: number[] = []
    for (let index = 0; index <= steps; index++) {
        const angle = ((fromDeg + ((toDeg - fromDeg) * index) / steps) * Math.PI) / 180
        points.push(Number((cx + r * Math.cos(angle)).toFixed(2)), Number((cy + r * Math.sin(angle)).toFixed(2)))
    }
    return points
}

// a sector of a ring between two radii
function ringSector(cx: number, cy: number, inner: number, outer: number, fromDeg: number, toDeg: number, paint: Paint): ArtShape {
    const outerArc = arcPoints(cx, cy, outer, fromDeg, toDeg, 8)
    const innerArc = arcPoints(cx, cy, inner, toDeg, fromDeg, 8)
    return poly([...outerArc, ...innerArc], paint)
}

// --- the background: the same office in both forms --------------------------------------

const WALL = "#ece5d8"
const FLOOR = "#cdb99c"
const FLOOR_LINE = "#bba585"
const SKIRTING = "#ddd3c3"
const WOOD = "#a77a4c"
const WOOD_DARK = "#8a6238"
const SHELF_BACK = "#e7d9c3"
const DESK = "#9c8b78"
const DESK_DARK = "#7c6d5c"
const CHAIR = "#4b5563"
const CHAIR_DARK = "#374151"
const LINE_SOFT = "#857865"

export const SCM_BACKGROUND: readonly ArtShape[] = [
    // the wall and the floor
    rect(0, 0, 800, 392, { fill: WALL }),
    rect(0, 392, 800, 108, { fill: FLOOR }),
    line(0, 430, 800, 430, { stroke: FLOOR_LINE, sw: 2, cap: "butt" }),
    line(0, 472, 800, 472, { stroke: FLOOR_LINE, sw: 2, cap: "butt" }),
    rect(0, 384, 800, 10, { fill: SKIRTING, stroke: LINE_SOFT, sw: 1 }),
    // the window: frame, two panes, sill
    rect(300, 38, 220, 148, { fill: "#f7f6f2", stroke: LINE_SOFT, sw: 2, rx: 2 }),
    rect(310, 48, 95, 128, { fill: "#cfe3ee", stroke: LINE_SOFT, sw: 1.5 }),
    rect(415, 48, 95, 128, { fill: "#cfe3ee", stroke: LINE_SOFT, sw: 1.5 }),
    line(318, 70, 345, 56, { stroke: "#eef6fa", sw: 4 }),
    line(423, 70, 450, 56, { stroke: "#eef6fa", sw: 4 }),
    rect(292, 186, 236, 8, { fill: "#e6e0d4", stroke: LINE_SOFT, sw: 1.5, rx: 2 }),
    // the bookcase (empty): back, sides, top, three boards and a plinth
    rect(24, 40, 240, 390, { fill: SHELF_BACK }),
    rect(24, 40, 12, 390, { fill: WOOD, stroke: WOOD_DARK, sw: 1.5 }),
    rect(252, 40, 12, 390, { fill: WOOD, stroke: WOOD_DARK, sw: 1.5 }),
    rect(24, 40, 240, 12, { fill: WOOD, stroke: WOOD_DARK, sw: 1.5 }),
    rect(36, 164, 216, 12, { fill: WOOD, stroke: WOOD_DARK, sw: 1.5 }),
    rect(36, 290, 216, 12, { fill: WOOD, stroke: WOOD_DARK, sw: 1.5 }),
    rect(36, 404, 216, 12, { fill: WOOD, stroke: WOOD_DARK, sw: 1.5 }),
    rect(24, 416, 240, 14, { fill: WOOD_DARK, stroke: WOOD_DARK, sw: 1.5 }),
    // the desk: top, a plain side panel, two legs
    rect(384, 316, 16, 132, { fill: DESK_DARK, stroke: LINE_SOFT, sw: 1 }),
    rect(756, 316, 16, 132, { fill: DESK_DARK, stroke: LINE_SOFT, sw: 1 }),
    rect(400, 316, 356, 30, { fill: DESK_DARK, stroke: LINE_SOFT, sw: 1 }),
    rect(372, 300, 412, 16, { fill: DESK, stroke: LINE_SOFT, sw: 1.5, rx: 2 }),
    // the chair in front of the desk, seen from behind
    rect(484, 328, 112, 60, { fill: CHAIR, stroke: CHAIR_DARK, sw: 2, rx: 14 }),
    rect(472, 394, 136, 18, { fill: CHAIR_DARK, stroke: CHAIR_DARK, sw: 2, rx: 8 }),
    rect(533, 412, 14, 42, { fill: CHAIR_DARK }),
    line(482, 462, 598, 462, { stroke: CHAIR_DARK, sw: 8 }),
    line(540, 454, 540, 470, { stroke: CHAIR_DARK, sw: 8 }),
    circle(482, 470, 6, { fill: "#1f2937" }),
    circle(598, 470, 6, { fill: "#1f2937" }),
    circle(540, 476, 6, { fill: "#1f2937" })
]

// --- the 16 test objects, each in its own 100 x 100 box (the base near y 98) -------------

function keyboardKeys(): ArtShape[] {
    const keys: ArtShape[] = []
    // four rows that follow the keyboard's slanted sides, then the space bar
    for (let row = 0; row < 4; row++) {
        const y = 56 + row * 9
        const inset = 14 - row * 1.6
        const width = 100 - 2 * inset
        const count = 10
        const keyWidth = (width - (count - 1) * 1.8) / count
        for (let index = 0; index < count; index++) {
            keys.push(rect(Number((inset + index * (keyWidth + 1.8)).toFixed(2)), y, Number(keyWidth.toFixed(2)), 6.5, { fill: "#4b5563", rx: 1 }))
        }
    }
    keys.push(rect(32, 92, 36, 4, { fill: "#4b5563", rx: 1 }))
    return keys
}

function calendarDays(): ArtShape[] {
    const days: ArtShape[] = []
    for (let row = 0; row < 4; row++) {
        for (let column = 0; column < 5; column++) {
            const marked = row === 1 && column === 3
            days.push(rect(19 + column * 13.2, 50 + row * 11.5, 10, 8, { fill: marked ? "#fca5a5" : "#cbd5e1", rx: 1 }))
        }
    }
    return days
}

function phoneKeys(): ArtShape[] {
    const keys: ArtShape[] = []
    for (let row = 0; row < 3; row++) {
        for (let column = 0; column < 3; column++) {
            keys.push(rect(44 + column * 11, 66 + row * 9, 8, 6, { fill: "#e5e7eb", rx: 1 }))
        }
    }
    return keys
}

function swimRing(): ArtShape[] {
    const shapes: ArtShape[] = []
    const colours = ["#fde047", "#22d3ee"]
    for (let index = 0; index < 8; index++) {
        shapes.push(ringSector(50, 54, 18, 43, index * 45, (index + 1) * 45, { fill: colours[index % 2] }))
    }
    shapes.push(circle(50, 54, 43, { stroke: OUTLINE, sw: OUTLINE_WIDTH }))
    shapes.push(circle(50, 54, 18, { stroke: OUTLINE, sw: OUTLINE_WIDTH }))
    shapes.push(path("M 22 42 Q 27 26 42 19", { stroke: "#ffffff", sw: 3.5, cap: "round", opacity: 0.75 }))
    // the valve
    shapes.push(rect(82, 32, 7, 6, { ...outlined("#e5e7eb", 1.5), rx: 1 }))
    return shapes
}

export const SCM_OBJECT_ART: Readonly<Record<ScmObjectId, readonly ArtShape[]>> = {
    // a book standing upright, cover and page edge
    T1: [
        poly([66, 12, 80, 6, 80, 90, 66, 96], outlined("#f8fafc")),
        poly([20, 12, 34, 6, 80, 6, 66, 12], outlined("#f8fafc")),
        line(70, 11, 70, 94, { stroke: "#94a3b8", sw: 1 }),
        line(74, 9.5, 74, 92.5, { stroke: "#94a3b8", sw: 1 }),
        line(77.5, 8, 77.5, 91, { stroke: "#94a3b8", sw: 1 }),
        rect(20, 12, 46, 84, { ...outlined("#2563eb"), rx: 1.5 }),
        rect(20, 12, 8, 84, { fill: "#1e40af", stroke: OUTLINE, sw: 1.5 }),
        rect(34, 26, 24, 16, { ...outlined("#fde68a", 1.5), rx: 1 }),
        line(34, 52, 58, 52, { stroke: "#93c5fd", sw: 3 })
    ],
    // a lever-arch binder, spine to the front: label pocket and finger hole
    T2: [
        rect(28, 4, 44, 93, { ...outlined("#15803d"), rx: 3 }),
        rect(34, 12, 32, 38, { ...outlined("#f8fafc", 1.5), rx: 2 }),
        line(38, 22, 62, 22, { stroke: "#64748b", sw: 2 }),
        line(38, 30, 62, 30, { stroke: "#64748b", sw: 2 }),
        line(38, 38, 54, 38, { stroke: "#64748b", sw: 2 }),
        circle(50, 76, 9.5, outlined("#e2e8f0", 2)),
        circle(50, 76, 5.5, { fill: "#111827" }),
        rect(28, 91, 44, 6, { ...outlined("#9ca3af", 1.5), rx: 1 })
    ],
    // a keyboard on the desk, seen from above at an angle
    T3: [
        poly([3, 97, 97, 97, 89, 50, 11, 50], outlined("#d1d5db")),
        ...keyboardKeys()
    ],
    // a desk telephone with the handset on top and a curly cord
    T4: [
        path("M 9 58 Q 3 62 8 67 Q 14 72 8 77 Q 3 82 8 87 Q 13 91 11 96", { stroke: OUTLINE, sw: 2.2, cap: "round" }),
        poly([12, 97, 92, 97, 84, 50, 20, 50], outlined("#6b7280")),
        rect(24, 62, 14, 10, { ...outlined("#a7f3d0", 1.5), rx: 1 }),
        ...phoneKeys(),
        rect(6, 32, 22, 22, { ...outlined("#111827"), rx: 8 }),
        rect(72, 32, 22, 22, { ...outlined("#111827"), rx: 8 }),
        rect(20, 33, 60, 11, { ...outlined("#111827"), rx: 5 })
    ],
    // a desk lamp with two arms and a shade
    T5: [
        rect(12, 88, 42, 9, { ...outlined("#0f766e"), rx: 4 }),
        ...outlinedLine(33, 89, 58, 54, "#0f766e", 5),
        ...outlinedLine(58, 54, 40, 24, "#0f766e", 5),
        circle(58, 54, 5, outlined("#14b8a6", 2)),
        poly([36, 14, 50, 26, 36, 50, 12, 36], outlined("#0f766e")),
        group([ellipse(24, 43, 13, 4.5, outlined("#fef08a", 1.5))], { deg: 30, cx: 24, cy: 43 }),
        circle(41, 22, 4, outlined("#14b8a6", 2))
    ],
    // a standing desk calendar: red header, ring binding, days
    T6: [
        rect(14, 22, 72, 75, { ...outlined("#ffffff"), rx: 2 }),
        rect(14, 22, 72, 22, { ...outlined("#dc2626"), rx: 2 }),
        ...calendarDays(),
        ...[26, 38, 50, 62, 74].map((x) => circle(x, 22, 3.2, outlined("#e5e7eb", 1.5)))
    ],
    // an envelope standing upright, flap and seal
    T7: [
        rect(6, 30, 88, 66, { ...outlined("#fff7e0"), rx: 2 }),
        line(6.5, 95.5, 40, 64, { stroke: "#a8a29e", sw: 1.5 }),
        line(93.5, 95.5, 60, 64, { stroke: "#a8a29e", sw: 1.5 }),
        polyline([7, 31, 50, 66, 93, 31], { stroke: OUTLINE, sw: 2 }),
        circle(50, 66, 5.5, outlined("#dc2626", 1.5))
    ],
    // a pen holder with a pencil and two pens
    T8: [
        group([rect(34, 14, 8, 40, { ...outlined("#facc15", 1.5), rx: 1 }), poly([34, 14, 42, 14, 38, 5], outlined("#fde68a", 1.5)), circle(38, 6.5, 1.4, { fill: OUTLINE })], { deg: -14, cx: 38, cy: 50 }),
        group([rect(48, 8, 7, 46, { ...outlined("#2563eb", 1.5), rx: 2 }), rect(54, 12, 2.5, 16, { fill: "#93c5fd" })], { deg: 4, cx: 51, cy: 50 }),
        group([rect(59, 16, 7, 38, { ...outlined("#dc2626", 1.5), rx: 2 })], { deg: 20, cx: 62, cy: 50 }),
        poly([26, 46, 74, 46, 70, 97, 30, 97], outlined("#7c3aed")),
        ellipse(50, 46, 24, 4, outlined("#6d28d9", 2)),
        line(36, 56, 38, 88, { stroke: "#a78bfa", sw: 3 })
    ],
    // a diving fin lying diagonally: foot pocket with its heel opening and a
    // long blade with side rails and a split tip
    U1: [
        group([
            poly([40, 62, 30, 14, 40, 7, 50, 12, 60, 7, 70, 14, 60, 62], outlined("#2563eb")),
            line(41, 59, 33, 17, { stroke: "#1e3a8a", sw: 3 }),
            line(59, 59, 67, 17, { stroke: "#1e3a8a", sw: 3 }),
            line(50, 57, 50, 19, { stroke: "#93c5fd", sw: 2 }),
            path("M 38 61 C 36 76 38 92 50 94 C 62 92 64 76 62 61 Z", outlined("#111827")),
            ellipse(50, 84, 7, 5, { fill: "#6b7280" })
        ], { deg: 38, cx: 50, cy: 50 })
    ],
    // a cooking pot with lid and handles
    U2: [
        rect(2, 52, 16, 8, { ...outlined("#1f2937", 1.5), rx: 3 }),
        rect(82, 52, 16, 8, { ...outlined("#1f2937", 1.5), rx: 3 }),
        rect(15, 46, 70, 51, { ...outlined("#94a3b8"), rx: 7 }),
        line(26, 58, 26, 86, { stroke: "#e2e8f0", sw: 4 }),
        rect(11, 40, 78, 8, { ...outlined("#cbd5e1"), rx: 3 }),
        path("M 17 40 Q 50 14 83 40 Z", outlined("#cbd5e1")),
        rect(43, 19, 14, 7, { ...outlined("#1f2937", 1.5), rx: 3 })
    ],
    // a boxing glove with its cuff
    U3: [
        ellipse(56, 42, 36, 31, outlined("#dc2626")),
        ellipse(66, 28, 12, 6, { fill: "#f87171" }),
        rect(30, 68, 50, 29, { ...outlined("#dc2626"), rx: 6 }),
        rect(30, 70, 50, 8, { ...outlined("#f8fafc", 1.5), rx: 1 }),
        ellipse(23, 58, 11, 16, outlined("#dc2626")),
        path("M 30 50 Q 36 58 32 68", { stroke: "#991b1b", sw: 2, cap: "round" })
    ],
    // a toy rocket standing on its fins
    U4: [
        poly([36, 66, 20, 97, 40, 90], outlined("#dc2626")),
        poly([64, 66, 80, 97, 60, 90], outlined("#dc2626")),
        rect(42, 88, 16, 8, { ...outlined("#64748b", 1.5), rx: 1 }),
        path("M 50 4 C 70 20 68 60 64 90 L 36 90 C 32 60 30 20 50 4 Z", outlined("#f8fafc")),
        path("M 50 4 C 59 11 63 19 65 28 L 35 28 C 37 19 41 11 50 4 Z", outlined("#dc2626")),
        circle(50, 48, 8.5, outlined("#38bdf8")),
        circle(47, 45, 2.2, { fill: "#e0f2fe" }),
        rect(47, 70, 6, 27, { ...outlined("#dc2626", 1.5), rx: 1 })
    ],
    // a violin leaning slightly
    U5: [
        group([
            path("M 50 30 C 61 30 67 35 67 44 C 67 51 60 55 60 59 C 60 63 72 65 72 78 C 72 90 61 96 50 96 C 39 96 28 90 28 78 C 28 65 40 63 40 59 C 40 55 33 51 33 44 C 33 35 39 30 50 30 Z", outlined("#b45309")),
            path("M 43 63 Q 40 70 44 77", { stroke: OUTLINE, sw: 1.6, cap: "round" }),
            path("M 57 63 Q 60 70 56 77", { stroke: OUTLINE, sw: 1.6, cap: "round" }),
            poly([46.5, 10, 53.5, 10, 54.5, 70, 45.5, 70], { fill: "#1f2937", stroke: OUTLINE, sw: 1 }),
            rect(43, 73, 14, 3.5, { fill: "#fde68a", stroke: OUTLINE, sw: 1 }),
            poly([46, 79, 54, 79, 52.5, 93, 47.5, 93], { fill: "#1f2937" }),
            line(48.5, 10, 48.5, 92, { stroke: "#e5e7eb", sw: 0.7 }),
            line(51.5, 10, 51.5, 92, { stroke: "#e5e7eb", sw: 0.7 }),
            circle(50, 7, 4.5, outlined("#92400e", 1.8)),
            line(44, 13, 56, 13, { stroke: OUTLINE, sw: 2.2 })
        ], { deg: 14, cx: 50, cy: 51, scale: 0.95 })
    ],
    // an inflatable swim ring standing upright
    U6: swimRing(),
    // a hand trowel lying diagonally: handle, shaft and pointed blade
    U7: [
        ...outlinedLine(15, 15, 38, 38, "#16a34a", 12),
        ...outlinedLine(39, 39, 52, 52, "#9ca3af", 4),
        poly([45, 60, 60, 45, 82, 58, 95, 95, 58, 82], outlined("#a3a3a3")),
        line(54, 54, 90, 90, { stroke: "#6b7280", sw: 2.2 }),
        circle(20, 20, 2.5, { fill: "#14532d" })
    ],
    // a sitting teddy bear
    U8: [
        ellipse(50, 72, 24, 22, outlined("#c08457")),
        ellipse(50, 74, 13, 13, { fill: "#e7c29a" }),
        group([ellipse(24, 66, 8, 13, outlined("#c08457"))], { deg: 25, cx: 24, cy: 66 }),
        group([ellipse(76, 66, 8, 13, outlined("#c08457"))], { deg: -25, cx: 76, cy: 66 }),
        ellipse(33, 90, 13, 7, outlined("#c08457")),
        ellipse(67, 90, 13, 7, outlined("#c08457")),
        ellipse(33, 90, 6, 4, { fill: "#e7c29a" }),
        ellipse(67, 90, 6, 4, { fill: "#e7c29a" }),
        circle(31, 15, 9, outlined("#c08457")),
        circle(69, 15, 9, outlined("#c08457")),
        circle(31, 15, 4.5, { fill: "#e7c29a" }),
        circle(69, 15, 4.5, { fill: "#e7c29a" }),
        circle(50, 31, 20, outlined("#c08457")),
        ellipse(50, 39, 9, 7, outlined("#e7c29a", 1.5)),
        ellipse(50, 36, 3.5, 2.5, { fill: OUTLINE }),
        circle(42, 26, 2.5, { fill: OUTLINE }),
        circle(58, 26, 2.5, { fill: OUTLINE })
    ]
}

// --- the two size examples (same style, never tested) ------------------------------------

export const SCM_EXAMPLE_ART: Readonly<Record<ScmExampleId, readonly ArtShape[]>> = {
    apple: [
        line(50, 30, 54, 10, { stroke: "#78350f", sw: 4 }),
        path("M 55 17 Q 66 6 79 12 Q 69 25 55 17 Z", outlined("#16a34a", 1.5)),
        path("M 50 30 C 40 22 18 26 18 53 C 18 79 36 97 50 91 C 64 97 82 79 82 53 C 82 26 60 22 50 30 Z", outlined("#dc2626")),
        ellipse(33, 50, 5, 10, { fill: "#f87171" })
    ],
    key: [
        rect(42, 45, 52, 10, { ...outlined("#eab308"), rx: 2 }),
        rect(70, 54, 7, 14, outlined("#eab308", 2)),
        rect(83, 54, 7, 10, outlined("#eab308", 2)),
        circle(26, 50, 18, outlined("#eab308")),
        circle(26, 50, 7, outlined(WALL, 2))
    ]
}

// --- boxes: what the tests check ------------------------------------------------------------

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

// a place's box in the drawing's coordinates
export function slotBox(slot: number): ArtBox {
    const entry = SCM_SLOTS.find((item) => item.slot === slot)
    if (!entry) throw new Error(`unknown slot ${slot}`)
    return { minX: entry.x, minY: entry.y, maxX: entry.x + SCM_SCENE.SLOT_UNITS, maxY: entry.y + SCM_SCENE.SLOT_UNITS }
}

// --- the scene as placed shapes ------------------------------------------------------------

export interface PlacedArt {
    // the object (null for the background)
    id: ScmObjectId | null
    // translate and scale of the object's 100 x 100 box
    x: number
    y: number
    scale: number
    shapes: readonly ArtShape[]
}

// the background, then the eight objects of the form at their places
export function sceneLayers(form: ScmForm): PlacedArt[] {
    const objects = objectsOfForm(form).map((object): PlacedArt => {
        const box = slotBox(object.slot)
        return { id: object.id, x: box.minX, y: box.minY, scale: SCM_SCENE.SLOT_UNITS / 100, shapes: SCM_OBJECT_ART[object.id] }
    })
    return [{ id: null, x: 0, y: 0, scale: 1, shapes: SCM_BACKGROUND }, ...objects]
}

// --- markup (the owner's contact sheet and the tests) ---------------------------------------

const attr = (name: string, value: string | number | undefined) => (value === undefined ? "" : ` ${name}="${value}"`)

function paintAttrs(shape: Paint): string {
    return attr("fill", shape.fill ?? "none")
        + attr("stroke", shape.stroke)
        + attr("stroke-width", shape.stroke ? shape.sw ?? 1 : undefined)
        + attr("stroke-linecap", shape.stroke ? shape.cap : undefined)
        + attr("stroke-linejoin", shape.stroke ? shape.join : undefined)
        + attr("opacity", shape.opacity)
}

export function shapeMarkup(shape: ArtShape): string {
    switch (shape.kind) {
        case "group": {
            const transform = shape.rotate ? attr("transform", groupTransform(shape.rotate)) : ""
            return `<g${transform}>${shape.children.map(shapeMarkup).join("")}</g>`
        }
        case "rect": return `<rect${attr("x", shape.x)}${attr("y", shape.y)}${attr("width", shape.w)}${attr("height", shape.h)}${attr("rx", shape.rx)}${paintAttrs(shape)}/>`
        case "circle": return `<circle${attr("cx", shape.cx)}${attr("cy", shape.cy)}${attr("r", shape.r)}${paintAttrs(shape)}/>`
        case "ellipse": return `<ellipse${attr("cx", shape.cx)}${attr("cy", shape.cy)}${attr("rx", shape.rx)}${attr("ry", shape.ry)}${paintAttrs(shape)}/>`
        case "line": return `<line${attr("x1", shape.x1)}${attr("y1", shape.y1)}${attr("x2", shape.x2)}${attr("y2", shape.y2)}${paintAttrs({ ...shape, fill: undefined })}/>`
        case "poly": return `<${shape.closed ? "polygon" : "polyline"}${attr("points", shape.points.join(" "))}${paintAttrs(shape.closed ? shape : { ...shape, fill: shape.fill })}/>`
        case "path": return `<path${attr("d", shape.d)}${paintAttrs(shape)}/>`
    }
}

export function layerMarkup(layer: PlacedArt): string {
    const inner = layer.shapes.map(shapeMarkup).join("")
    if (layer.x === 0 && layer.y === 0 && layer.scale === 1) return `<g>${inner}</g>`
    return `<g transform="translate(${layer.x} ${layer.y}) scale(${layer.scale})">${inner}</g>`
}

// a whole picture as SVG markup at a width in CSS pixels
export function sceneMarkup(form: ScmForm, width: number = SCM_SCENE.VIEW_WIDTH): string {
    const height = (width * SCM_SCENE.VIEW_HEIGHT) / SCM_SCENE.VIEW_WIDTH
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCM_SCENE.VIEW_WIDTH} ${SCM_SCENE.VIEW_HEIGHT}" width="${width}" height="${height}">${sceneLayers(form).map(layerMarkup).join("")}</svg>`
}

// one object or size example alone, in its box, at a size in CSS pixels
export function objectMarkup(shapes: readonly ArtShape[], size: number, background?: string): string {
    const fill = background ? `<rect x="0" y="0" width="100" height="100" fill="${background}"/>` : ""
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">${fill}${shapes.map(shapeMarkup).join("")}</svg>`
}

export const SCM_WALL_COLOUR = WALL
