// Mere exposure: repetition and liking (mere_exposure, v0.17.3), shown to
// students as "Looking at shapes": the specification's own shape package,
// frozen as material version "shapes-12 v1". Twelve single-colour dark-grey
// closed polygons on white, drawn in a field of 200 x 200 CSS px around the
// centre (100, 100): eight vertices on rays 45 degrees apart, the first
// straight up, then clockwise, at the eight distances of the table below
// (CSS px), joined by straight edges and filled. No outline, shadow, face,
// text or other colour. The geometry is the stimulus: a changed radius is a
// new material version. The shapes carry no language, so German and English
// runs share them.
//
// The fixed subsets G1 (F01-F04), G2 (F05-F08) and G3 (F09-F12) change their
// frequency across persons by the three rotations (a material
// counterbalancing, not three groups): R0 shows G1 never, G2 twice and G3
// eight times; R1 G1 eight times, G2 never, G3 twice; R2 G1 twice, G2 eight
// times, G3 never.
//
// The triangle of the scale explanation (the transition page) is no main
// shape: it is never rated and never mixed into the exposure or the rating.
//
// Pure TypeScript without runtime imports beyond taskMetadata's constants, so the
// unit tests, the presenter and the runner share it.

import { ME_GEOMETRY, ME_MATERIAL_VERSION, type MeRotation } from "./taskMetadata"
import type { TaskMaterialSpec } from "./material/types"

export type MeShapeGroup = "G1" | "G2" | "G3"
export type MeLevel = 0 | 2 | 8

export interface MeShape {
    id: string
    group: MeShapeGroup
    // the distances of the eight vertices from the centre, from the ray
    // straight up clockwise, in CSS px
    radii: readonly number[]
}

// the specification's table, verbatim
export const ME_SHAPES: readonly MeShape[] = [
    { id: "F01", group: "G1", radii: [80, 45, 65, 55, 70, 40, 60, 50] },
    { id: "F02", group: "G1", radii: [60, 75, 40, 70, 50, 80, 55, 45] },
    { id: "F03", group: "G1", radii: [45, 60, 80, 50, 65, 55, 40, 70] },
    { id: "F04", group: "G1", radii: [70, 50, 55, 80, 40, 65, 45, 60] },
    { id: "F05", group: "G2", radii: [80, 60, 45, 70, 55, 40, 65, 50] },
    { id: "F06", group: "G2", radii: [55, 40, 70, 60, 80, 50, 45, 65] },
    { id: "F07", group: "G2", radii: [65, 80, 50, 40, 60, 70, 55, 45] },
    { id: "F08", group: "G2", radii: [40, 55, 60, 75, 45, 65, 80, 50] },
    { id: "F09", group: "G3", radii: [75, 45, 55, 65, 40, 80, 50, 60] },
    { id: "F10", group: "G3", radii: [50, 70, 40, 60, 80, 45, 65, 55] },
    { id: "F11", group: "G3", radii: [60, 40, 75, 50, 45, 65, 55, 80] },
    { id: "F12", group: "G3", radii: [45, 65, 50, 80, 60, 55, 70, 40] }
]

export const ME_GROUPS: readonly MeShapeGroup[] = ["G1", "G2", "G3"]

// how often each group is shown before the rating, per rotation
export const ME_ROTATION_TABLE: Readonly<Record<MeRotation, Readonly<Record<MeShapeGroup, MeLevel>>>> = {
    R0: { G1: 0, G2: 2, G3: 8 },
    R1: { G1: 8, G2: 0, G3: 2 },
    R2: { G1: 2, G2: 8, G3: 0 }
}

// The material registry's spec (src/lib/tasks/material): shapes without
// language; the class result counts the runs per interface language (pooled)
export const ME_MATERIAL_SPEC: TaskMaterialSpec<null> = {
    taskName: "mere_exposure",
    kinds: ["neutral"],
    variants: [
        { language: "de", version: ME_MATERIAL_VERSION, material: null },
        { language: "en", version: ME_MATERIAL_VERSION, material: null }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "pooled"
}

export function meShapeById(id: string): MeShape | undefined {
    return ME_SHAPES.find((shape) => shape.id === id)
}

// the planned frequency of a shape under a rotation
export function meLevelOf(shape: Pick<MeShape, "group">, rotation: MeRotation): MeLevel {
    return ME_ROTATION_TABLE[rotation][shape.group]
}

export interface MeVertex {
    x: number
    y: number
}

function roundCoordinate(value: number): number {
    // three decimals; -0 reads 0
    const rounded = Math.round(value * 1000) / 1000
    return Object.is(rounded, -0) ? 0 : rounded
}

// vertex k at the angle k x 45 degrees, measured clockwise from straight up:
// x = 100 + r sin(angle), y = 100 - r cos(angle) (screen y grows downwards)
export function meVertices(radii: readonly number[], centre: number = ME_GEOMETRY.CENTRE_PX): MeVertex[] {
    const step = (2 * Math.PI) / radii.length
    return radii.map((radius, index) => ({
        x: roundCoordinate(centre + radius * Math.sin(index * step)),
        y: roundCoordinate(centre - radius * Math.cos(index * step))
    }))
}

// the closed path through the vertices with straight edges ("M x,y L ... Z")
export function mePathOf(radii: readonly number[], centre: number = ME_GEOMETRY.CENTRE_PX): string {
    const vertices = meVertices(radii, centre)
    return vertices.map((vertex, index) => `${index === 0 ? "M" : "L"}${vertex.x},${vertex.y}`).join(" ") + " Z"
}

// the polygon's area in square CSS px (shoelace formula), for the tests
export function meAreaOf(radii: readonly number[]): number {
    const vertices = meVertices(radii, 0)
    let twice = 0
    for (let index = 0; index < vertices.length; index++) {
        const a = vertices[index]
        const b = vertices[(index + 1) % vertices.length]
        twice += a.x * b.y - b.x * a.y
    }
    return Math.abs(twice) / 2
}

// The scale explanation's equilateral triangle (side 120 px) in a field of
// 140 x 140 CSS px, in the shapes' grey; never a main shape
export const ME_TRIANGLE = {
    FIELD_PX: 140,
    PATH: "M70,18 L130,121.923 L10,121.923 Z"
} as const
