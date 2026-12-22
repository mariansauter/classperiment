// Discrimination and generalization (discrimination_generalization,
// v0.18.12): the material. Seven own black circle outlines with the outer
// diameters 40, 55, 70, 85, 100, 115 and 130 CSS px, a 3-px stroke and one
// fixed centre, drawn in code on a light 200 x 200 px stimulus box; the
// practice uses an 80-px square outline with the same stroke at the same
// centre (never one of the main circles). The outcome's star is the shared
// ExpectancyStar of the Batch 4 expectancy trial (the same drawing as entry
// 35). No external database, picture, sound or licence. The nominal steps of
// 15 px are not proven equal perceptual distances; circumference and area
// change with the diameter and belong to the size manipulation.
//
// The circles carry no words, so the material is the same in both
// languages; only the interface texts follow the device locale. The two
// material versions (generalization-circle-de-v1 / -en-v1) are pooled in
// the class result, uiLanguage is recorded (the weather precedent).
// Relative imports only: the unit tests load this module in node.

import { DG_DIAMETERS, DG_GEOMETRY, DG_MATERIAL_VERSIONS } from "./taskMetadata"
import { materialLanguage } from "../locale"
import { defineMaterialSpec, isMaterialVersionOf, variantOf } from "./material/resolve"

export type DgCsPlusSize = "small" | "large"

// the outer diameter of physical index 0 to 6 (40 to 130 CSS px)
export function dgDiameterOf(physical: number): number | null {
    return Number.isInteger(physical) && physical >= 0 && physical < DG_DIAMETERS.length ? DG_DIAMETERS[physical] : null
}

// the physical index of an outer diameter, or -1
export function dgPhysicalOf(diameterPx: number): number {
    return (DG_DIAMETERS as readonly number[]).indexOf(diameterPx)
}

// The geometry of a circle inside the stimulus box: an SVG circle of the
// box's size, centred at the box's centre, whose stroke is centred on the
// radius r = (outer diameter − stroke) / 2, so the outer edge of the drawn
// line lies exactly at half the outer diameter. Every size shares the same
// centre (the box's centre); nothing scales with the window.
export interface DgCircleGeometry {
    physical: number
    diameterPx: number
    // the centre line of the stroke
    radiusPx: number
    centrePx: number
    strokePx: number
}

export function dgCircleGeometry(physical: number): DgCircleGeometry | null {
    const diameterPx = dgDiameterOf(physical)
    if (diameterPx === null) return null
    return {
        physical,
        diameterPx,
        radiusPx: (diameterPx - DG_GEOMETRY.STROKE_PX) / 2,
        centrePx: DG_GEOMETRY.BOX_PX / 2,
        strokePx: DG_GEOMETRY.STROKE_PX
    }
}

// the practice square: its outer edge 80 px, the stroke centred inside it
export interface DgSquareGeometry {
    // the top-left corner of the stroke's centre line
    offsetPx: number
    sidePx: number
    strokePx: number
    outerPx: number
}

export function dgPracticeSquareGeometry(): DgSquareGeometry {
    const outer = DG_GEOMETRY.PRACTICE_SQUARE_PX
    const stroke = DG_GEOMETRY.STROKE_PX
    return {
        offsetPx: (DG_GEOMETRY.BOX_PX - outer) / 2 + stroke / 2,
        sidePx: outer - stroke,
        strokePx: stroke,
        outerPx: outer
    }
}

// The material registry's spec (src/lib/tasks/material): the circles are the
// same in both languages, only the version follows the interface language,
// and the class pools both
export const DG_MATERIAL_SPEC = defineMaterialSpec<null>({
    taskName: "discrimination_generalization",
    kinds: ["neutral"],
    variants: [
        { language: "de", version: DG_MATERIAL_VERSIONS.de, material: null },
        { language: "en", version: DG_MATERIAL_VERSIONS.en, material: null }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "pooled"
})

const DG_LANGUAGES = DG_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the material version of a run: the interface language at its start
// (German devices the de version, every other locale the en version)
export function dgMaterialVersion(locale: string | null | undefined): string {
    return variantOf(DG_MATERIAL_SPEC, materialLanguage(locale, DG_LANGUAGES)).version
}

export function isDgMaterialVersion(value: unknown): value is string {
    return isMaterialVersionOf(DG_MATERIAL_SPEC, value)
}
