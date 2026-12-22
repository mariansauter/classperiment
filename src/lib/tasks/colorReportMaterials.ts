// The colour report's material (color_report, v0.16.2): the palette of 180
// hues. The geometry of the stimulus field lives in taskMetadata.ts
// (CCR_GEOMETRY). No runtime imports (one type import): the unit tests load
// it directly.
//
// Palette: 180 hues h = 0, 2, ..., 358 degrees on a CIELAB circle with
// L* = 65, a* = 35 cos h, b* = 35 sin h (chroma 35) and the D65 white
// point, converted to sRGB with the standard transfer function and rounded
// to the nearest 8-bit step per channel. The constants are those of CSS
// Color 4 (D65 from the chromaticity 0.3127 / 0.3290, epsilon 216/24389,
// kappa 24389/27, its XYZ to linear sRGB matrix): the common constant sets
// differ in up to 9 of the 180 entries by one 8-bit step, so the table is
// frozen here and tests/colorReport.test.ts re-derives it with
// deriveColorReportPalette(). Every linear channel lies strictly inside
// (0, 1) (from about 0.011 to 0.715): no value is clipped, and all 180
// rounded colours are distinct. The nominally constant lightness does not
// guarantee equal luminance on uncalibrated screens, and equal angle steps
// are not exactly equal perceived differences.
//
// The palette never follows the page's theme (light, dark, forced colours):
// the runner draws it with fixed fills and forced-color-adjust: none.

import type { TaskMaterialSpec } from "./material/types"

// the material registry's spec (src/lib/tasks/material): colours carry no
// language (the slider's spoken texts are interface copy)
export const COLOR_REPORT_MATERIAL_SPEC: TaskMaterialSpec<null> = {
    taskName: "color_report",
    kinds: ["neutral"],
    variants: [{ language: "zxx", version: "", material: null }],
    fallback: "zxx",
    whenMissing: "fallback-badge",
    pooling: "pooled"
}

export const CCR_PALETTE_LIGHTNESS = 65
export const CCR_PALETTE_CHROMA = 35

// index i holds hue h = 2 i
export const CCR_PALETTE: readonly string[] = [
    "#d8859f", "#d9859d", "#d9859b", "#da8599", "#da8596", "#db8594",  // h = 0 to 10
    "#db8692", "#db8690", "#db868e", "#db868c", "#db868a", "#db8788",  // h = 12 to 22
    "#db8786", "#db8784", "#da8882", "#da8880", "#d9887e", "#d9897c",  // h = 24 to 34
    "#d8897a", "#d78a79", "#d78b77", "#d68b75", "#d58c74", "#d48c72",  // h = 36 to 46
    "#d38d71", "#d28e6f", "#d18e6e", "#d08f6c", "#ce906b", "#cd906a",  // h = 48 to 58
    "#cc9168", "#ca9267", "#c99266", "#c79365", "#c69464", "#c49563",  // h = 60 to 70
    "#c39562", "#c19662", "#bf9761", "#be9761", "#bc9860", "#ba9960",  // h = 72 to 82
    "#b89a5f", "#b69a5f", "#b49b5f", "#b29c5f", "#b09d5f", "#ae9d5f",  // h = 84 to 94
    "#ac9e5f", "#aa9f5f", "#a89f5f", "#a6a060", "#a4a160", "#a2a161",  // h = 96 to 106
    "#a0a261", "#9da262", "#9ba363", "#99a463", "#96a464", "#94a565",  // h = 108 to 118
    "#92a566", "#8fa668", "#8da669", "#8ba76a", "#88a76b", "#86a86d",  // h = 120 to 130
    "#83a86e", "#81a970", "#7ea971", "#7ca973", "#79aa74", "#77aa76",  // h = 132 to 142
    "#74ab78", "#72ab7a", "#6fab7c", "#6dac7d", "#6aac7f", "#67ac81",  // h = 144 to 154
    "#65ac83", "#62ad85", "#5fad87", "#5cad89", "#5aad8b", "#57ae8e",  // h = 156 to 166
    "#54ae90", "#51ae92", "#4eae94", "#4bae96", "#49ae98", "#46ae9a",  // h = 168 to 178
    "#43ae9d", "#40af9f", "#3dafa1", "#3aafa3", "#37afa5", "#34afa8",  // h = 180 to 190
    "#31afaa", "#2eafac", "#2bafae", "#29aeb0", "#26aeb2", "#24aeb4",  // h = 192 to 202
    "#21aeb6", "#1faeb8", "#1eaeba", "#1caebc", "#1baebe", "#1badc0",  // h = 204 to 214
    "#1badc2", "#1cadc3", "#1dadc5", "#1facc7", "#21acc8", "#23acca",  // h = 216 to 226
    "#26abcb", "#29abcd", "#2cabce", "#2faad0", "#33aad1", "#36aad2",  // h = 228 to 238
    "#3aa9d3", "#3da9d4", "#41a8d5", "#45a8d6", "#48a7d7", "#4ca7d8",  // h = 240 to 250
    "#50a6d9", "#53a6d9", "#57a5da", "#5ba5da", "#5fa4db", "#62a3db",  // h = 252 to 262
    "#66a3dc", "#69a2dc", "#6da1dc", "#71a1dc", "#74a0dc", "#789fdc",  // h = 264 to 274
    "#7b9fdc", "#7e9edb", "#829ddb", "#859cdb", "#899cda", "#8c9bda",  // h = 276 to 286
    "#8f9ad9", "#9299d8", "#9599d8", "#9898d7", "#9b97d6", "#9e96d5",  // h = 288 to 298
    "#a196d4", "#a495d3", "#a794d2", "#aa93d0", "#ac93cf", "#af92ce",  // h = 300 to 310
    "#b191cc", "#b490cb", "#b690c9", "#b98fc8", "#bb8ec6", "#bd8dc5",  // h = 312 to 322
    "#bf8dc3", "#c18cc1", "#c38cbf", "#c58bbe", "#c78abc", "#c98aba",  // h = 324 to 334
    "#ca89b8", "#cc89b6", "#ce88b4", "#cf88b2", "#d087b0", "#d287ae",  // h = 336 to 346
    "#d387ac", "#d486aa", "#d586a7", "#d686a5", "#d786a3", "#d886a1"  // h = 348 to 358
]

// the colour of a palette angle (an even number of degrees, any turn)
export function paletteColor(angle: number): string {
    const index = Math.round((((angle % 360) + 360) % 360) / 2) % 180
    return CCR_PALETTE[index]
}

// --- the derivation (used by the tests to check the frozen table) ---------

const D65 = [0.3127 / 0.3290, 1, (1 - 0.3127 - 0.3290) / 0.3290] as const
const LAB_EPSILON = 216 / 24389
const LAB_KAPPA = 24389 / 27
const XYZ_TO_LINEAR_SRGB = [
    [12831 / 3959, -329 / 214, -1974 / 3959],
    [-851781 / 878810, 1648619 / 878810, 36519 / 878810],
    [705 / 12673, -2585 / 12673, 705 / 667]
] as const

// the linear sRGB channels of one hue (before the transfer function)
export function linearSrgbOfHue(hueDeg: number): [number, number, number] {
    const radians = (hueDeg * Math.PI) / 180
    const lightness = CCR_PALETTE_LIGHTNESS
    const a = CCR_PALETTE_CHROMA * Math.cos(radians)
    const b = CCR_PALETTE_CHROMA * Math.sin(radians)
    const fy = (lightness + 16) / 116
    const fx = fy + a / 500
    const fz = fy - b / 200
    const xr = fx ** 3 > LAB_EPSILON ? fx ** 3 : (116 * fx - 16) / LAB_KAPPA
    const yr = lightness > LAB_KAPPA * LAB_EPSILON ? fy ** 3 : lightness / LAB_KAPPA
    const zr = fz ** 3 > LAB_EPSILON ? fz ** 3 : (116 * fz - 16) / LAB_KAPPA
    const xyz = [xr * D65[0], yr * D65[1], zr * D65[2]]
    const row = (index: number) => XYZ_TO_LINEAR_SRGB[index][0] * xyz[0] + XYZ_TO_LINEAR_SRGB[index][1] * xyz[1] + XYZ_TO_LINEAR_SRGB[index][2] * xyz[2]
    return [row(0), row(1), row(2)]
}

function encodeSrgb(linear: number): number {
    return linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055
}

// the palette computed afresh: "#rrggbb" per hue 0, 2, ..., 358
export function deriveColorReportPalette(): string[] {
    return Array.from({ length: 180 }, (_, index) => {
        const channels = linearSrgbOfHue(index * 2).map((linear) => Math.round(encodeSrgb(linear) * 255))
        return `#${channels.map((value) => value.toString(16).padStart(2, "0")).join("")}`
    })
}
