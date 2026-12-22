// The material of Classical conditioning: differential expectancy learning
// (classical_expectancy, v0.18.5), shown to students as "Shapes announce
// events": the two main shapes (a black circle and a black upright
// triangle), the grey practice square and the material version by the
// device's language. Own geometric shapes, no pictures, sounds or third-party
// material; the gold star of the outcome is Lane C's ExpectancyStar
// (ExpectancyTrial.tsx), never a copy. The shapes are the same in both
// interface languages; only the outcome texts ("Star appeared" / "No star",
// German "Stern erschienen" / "Kein Stern") follow the language, so the
// class pools both material versions. A changed shape or text is a new
// material version. No React, no DOM: the runner, the contact sheet and the
// unit tests share it.
import { CE_BOX_PX, CE_MATERIAL_VERSIONS, CE_SHAPE_PX, CE_SHAPES } from "./taskMetadata"
import { materialLanguage } from "../locale"
import { defineMaterialSpec, variantOf } from "./material/resolve"

export type CeShape = (typeof CE_SHAPES)[number]
// the practice shape is no third main stimulus
export type CeAnyShape = CeShape | "square"

export function isCeShape(value: unknown): value is CeShape {
    return value === "circle" || value === "triangle"
}

// The material registry's spec (src/lib/tasks/material): the shapes are the
// same in both languages, only the version (and the outcome texts) follow
// the interface language, so the class pools both
export const CE_MATERIAL_SPEC = defineMaterialSpec<null>({
    taskName: "classical_expectancy",
    kinds: ["neutral"],
    variants: [
        { language: "de", version: CE_MATERIAL_VERSIONS.de, material: null },
        { language: "en", version: CE_MATERIAL_VERSIONS.en, material: null }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "pooled"
})

const CE_LANGUAGES = CE_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the material version of a run: German on a German device, else English
export function ceMaterialVersion(locale: string | null | undefined): string {
    return variantOf(CE_MATERIAL_SPEC, materialLanguage(locale, CE_LANGUAGES)).version
}

// The shapes in fixed CSS px, each drawn in its own SVG of its exact size and
// centred by the cue box (96 x 96). Black #000 on the light box, the square
// mid grey; told apart by shape alone.
export const CE_SHAPE_FILL = { circle: "#000000", triangle: "#000000", square: "#808080" } as const

export interface CeShapeGeometry {
    width: number
    height: number
    // the SVG element: a circle, a polygon or a rect in its own viewBox
    kind: "circle" | "polygon" | "rect"
    points?: string
}

export function ceShapeGeometry(shape: CeAnyShape): CeShapeGeometry {
    if (shape === "circle") return { width: CE_SHAPE_PX.circle, height: CE_SHAPE_PX.circle, kind: "circle" }
    if (shape === "triangle") {
        const base = CE_SHAPE_PX.triangleBase
        const height = CE_SHAPE_PX.triangleHeight
        // upright: the apex at the top centre, the base along the bottom
        return { width: base, height, kind: "polygon", points: `${base / 2},0 ${base},${height} 0,${height}` }
    }
    return { width: CE_SHAPE_PX.square, height: CE_SHAPE_PX.square, kind: "rect" }
}

// the black (or grey) area of a shape in px^2: about equal for the two main
// shapes (circle 3,848, triangle 3,872) and the square (3,844)
export function ceShapeArea(shape: CeAnyShape): number {
    if (shape === "circle") return Math.PI * (CE_SHAPE_PX.circle / 2) ** 2
    if (shape === "triangle") return (CE_SHAPE_PX.triangleBase * CE_SHAPE_PX.triangleHeight) / 2
    return CE_SHAPE_PX.square ** 2
}

// every shape fits its box with room to spare
export function ceShapeFits(shape: CeAnyShape): boolean {
    const geometry = ceShapeGeometry(shape)
    return geometry.width <= CE_BOX_PX && geometry.height <= CE_BOX_PX
}
