// The own material of Points for Actions (operant_fixed_schedules, v0.18.6,
// material version operant-own-v1): the marks of the two machines, a filled
// circle and a filled square, and the separate practice diamond. All three
// are flat shapes of the same area (π · 16² ≈ 804 square units in a 48 × 48
// box) in the same dark grey (#404040) on white, so neither machine stands
// out by size or contrast; the written name ("Circle machine", "Square
// machine", "Practice machine") always stands above the mark, so nothing
// depends on the shape alone. No database, no picture and no colour code:
// the shapes are drawn in code (the runner, the result page and the contact
// fragment use these numbers). The same material in both interface
// languages. No runtime imports (one type import): the unit tests load it
// directly.

export type OpSymbol = "circle" | "square" | "diamond"

import type { TaskMaterialSpec } from "./material/types"

// the material registry's spec (src/lib/tasks/material): shapes without language
// (operant-own-v1, taskMetadata.ts OP_MATERIAL_VERSION)
export const OP_MATERIAL_SPEC: TaskMaterialSpec<null> = {
    taskName: "operant_fixed_schedules",
    kinds: ["neutral"],
    variants: [
        { language: "zxx", version: "operant-own-v1", material: null }
    ],
    fallback: "zxx",
    whenMissing: "fallback-badge",
    pooling: "pooled"
}

export const OP_SYMBOL_VIEWBOX = 48
export const OP_SYMBOL_CENTRE = OP_SYMBOL_VIEWBOX / 2
export const OP_SYMBOL_FILL = "#404040"
export const OP_SYMBOL_RADIUS = 16
// the common area of the three shapes in square units of the 48 × 48 box
export const OP_SYMBOL_AREA = Math.PI * OP_SYMBOL_RADIUS * OP_SYMBOL_RADIUS

const round2 = (value: number) => Number(value.toFixed(2))

// the square's side and the diamond's half diagonal for the same area
export const OP_SQUARE_SIDE = round2(Math.sqrt(OP_SYMBOL_AREA))
export const OP_DIAMOND_HALF_DIAGONAL = round2(Math.sqrt(OP_SYMBOL_AREA / 2))

export type OpSymbolShape =
    | { kind: "circle"; cx: number; cy: number; r: number }
    | { kind: "rect"; x: number; y: number; width: number; height: number }
    | { kind: "polygon"; points: string }

// the SVG element of a mark in the 48 × 48 box
export function opSymbolShape(symbol: OpSymbol): OpSymbolShape {
    const c = OP_SYMBOL_CENTRE
    if (symbol === "circle") return { kind: "circle", cx: c, cy: c, r: OP_SYMBOL_RADIUS }
    if (symbol === "square") {
        const start = round2(c - OP_SQUARE_SIDE / 2)
        return { kind: "rect", x: start, y: start, width: OP_SQUARE_SIDE, height: OP_SQUARE_SIDE }
    }
    const h = OP_DIAMOND_HALF_DIAGONAL
    return { kind: "polygon", points: `${c},${round2(c - h)} ${round2(c + h)},${c} ${c},${round2(c + h)} ${round2(c - h)},${c}` }
}

// the area of a drawn mark (the unit tests compare the three)
export function opSymbolDrawnArea(symbol: OpSymbol): number {
    const shape = opSymbolShape(symbol)
    if (shape.kind === "circle") return Math.PI * shape.r * shape.r
    if (shape.kind === "rect") return shape.width * shape.height
    // the diamond: half the product of its two diagonals
    const values = shape.points.split(" ").map((pair) => pair.split(",").map(Number))
    const xs = values.map(([x]) => x)
    const ys = values.map(([, y]) => y)
    return ((Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys))) / 2
}
