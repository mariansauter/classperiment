// The material of "Square or Diamond?" (oddball, v0.20.3): two shapes drawn
// in code (material oddball-shapes-1, without a language), shared by the
// runner, the preview and the unit tests. A filled square with an edge of
// 56 CSS px centred on the stimulus centre (160, 110) of the 320 x 300
// stage, and the same square turned by 45 degrees about that centre (a
// diamond standing on its tip): the same area (3136 px²) and edge length,
// so the two differ only in orientation, never in size, luminance or
// colour. Pure, no runtime imports beyond the numbers.
import { ODD_GEOMETRY, ODD_MATERIAL_VERSION } from "./taskMetadata"
import type { TaskMaterialSpec } from "./material/types"

// the square: its top-left corner and its size, (132, 82) to (188, 138)
// The material registry's spec (src/lib/tasks/material): the shapes carry no
// language, but the runner freezes the interface language at the start (its
// texts in code) and records it; the class pools both
export const ODDBALL_MATERIAL_SPEC: TaskMaterialSpec<null> = {
    taskName: "oddball",
    kinds: ["neutral"],
    variants: [
        { language: "de", version: ODD_MATERIAL_VERSION, material: null },
        { language: "en", version: ODD_MATERIAL_VERSION, material: null }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "pooled"
}

export function squareRect(): { x: number; y: number; width: number; height: number } {
    const half = ODD_GEOMETRY.SHAPE_EDGE_PX / 2
    return {
        x: ODD_GEOMETRY.CENTRE_X - half,
        y: ODD_GEOMETRY.CENTRE_Y - half,
        width: ODD_GEOMETRY.SHAPE_EDGE_PX,
        height: ODD_GEOMETRY.SHAPE_EDGE_PX
    }
}

// the diamond: the square turned by 45 degrees about the centre, its
// vertices top, right, bottom, left (half the diagonal, 56 / √2 = 39.598 px,
// from the centre; to 0.1 px: (160, 70.4), (199.6, 110), (160, 149.6),
// (120.4, 110)), unrounded, so its area equals the square's exactly
export function diamondPoints(): Array<[number, number]> {
    const reach = ODD_GEOMETRY.SHAPE_EDGE_PX / Math.SQRT2
    const cx = ODD_GEOMETRY.CENTRE_X
    const cy = ODD_GEOMETRY.CENTRE_Y
    return [
        [cx, cy - reach],
        [cx + reach, cy],
        [cx, cy + reach],
        [cx - reach, cy]
    ]
}

// the area of a polygon (shoelace), for the tests: the diamond's equals the square's
export function polygonArea(points: ReadonlyArray<readonly [number, number]>): number {
    let twice = 0
    points.forEach(([x, y], index) => {
        const [nx, ny] = points[(index + 1) % points.length]
        twice += x * ny - nx * y
    })
    return Math.abs(twice) / 2
}
