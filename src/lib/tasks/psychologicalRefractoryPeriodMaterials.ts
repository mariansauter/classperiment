// The material of "Shape and Arrow" (psychological_refractory_period,
// v0.19.4): own shapes drawn in code as SVG, without text and without a
// language (material version prp-visual-1), in fixed CSS pixels that never
// scale with the window, on a light field in both themes. The shape (a
// filled circle of 56 px or a filled square of 50 px, areas 2,463 and
// 2,500 px²) stands in the left frame, the arrow (a filled polygon of
// 56 x 40 px) in the right one; the four answer fields carry the same
// shapes, smaller. Shape and direction carry every difference, never a
// colour; black on white is above 15:1. Pure: the runner, the preview and
// the unit tests read it.
import { PRP_MATERIAL_VERSION } from "./taskMetadata"
import type { TaskMaterialSpec } from "./material/types"

export { PRP_MATERIAL_VERSION }

export type PrpArrowDirection = "l" | "r"

// The material registry's spec (src/lib/tasks/material): the shapes carry no
// language, but the runner freezes the interface language at the start (its
// texts in code) and records it; the class pools both
export const PSYCHOLOGICAL_REFRACTORY_PERIOD_MATERIAL_SPEC: TaskMaterialSpec<null> = {
    taskName: "psychological_refractory_period",
    kinds: ["neutral"],
    variants: [
        { language: "de", version: PRP_MATERIAL_VERSION, material: null },
        { language: "en", version: PRP_MATERIAL_VERSION, material: null }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "pooled"
}

export const PRP_GEOMETRY = {
    // the field (stage coordinates: x 0-320, y 0-136)
    STAGE_WIDTH_PX: 320,
    STAGE_HEIGHT_PX: 136,
    STAGE_BACKGROUND: "#F2F2F2",
    STAGE_RADIUS_PX: 8,
    // two frames of 96 x 96 with a 2 px border, always visible during the blocks
    FRAME_SIZE_PX: 96,
    FRAME_BORDER_PX: 2,
    FRAME_BORDER: "#8A8A8A",
    FRAME_FILL: "#FFFFFF",
    // the frames' centres: the shape on the left, the arrow on the right
    FRAME_CENTRES_X: [80, 240],
    CENTRE_Y: 68,
    // the fixation cross: 16 x 16, two lines of 2 px, in the middle
    FIXATION_X: 160,
    FIXATION_SIZE_PX: 16,
    FIXATION_STROKE_PX: 2,
    INK: "#111111",
    // stimulus 1: a filled circle or square of (almost) equal area
    CIRCLE_DIAMETER_PX: 56,
    SQUARE_SIDE_PX: 50,
    // stimulus 2: the arrow polygon
    ARROW_WIDTH_PX: 56,
    ARROW_HEIGHT_PX: 40,
    // the key row under the field (only where a keyboard is likely)
    KEY_ROW_HEIGHT_PX: 20,
    KEY_ROW_FONT_PX: 14,
    KEY_ROW_INK: "#333333",
    KEY_ICON_PX: 14,
    // the reserved feedback line between the key row and the fields: the
    // longest feedback text in either language takes three lines of 16 px
    // at 320 px (measured in the browser check), so the line keeps that
    // height and the layout never moves
    FEEDBACK_HEIGHT_PX: 64,
    FEEDBACK_FONT_PX: 16,
    FEEDBACK_INK: "#111111",
    // the four answer fields: two pairs under their frames (x 12-148 and
    // 172-308), 8 px inside a pair, 24 px between the pairs
    FIELD_WIDTH_PX: 64,
    FIELD_HEIGHT_PX: 56,
    FIELD_LEFT_PX: [12, 84, 172, 244],
    FIELD_CIRCLE_PX: 24,
    FIELD_SQUARE_PX: 22,
    FIELD_ARROW_WIDTH_PX: 28,
    FIELD_ARROW_HEIGHT_PX: 20,
    // the vertical gap between the parts of the guarded area
    GAP_PX: 4
} as const

// the right-pointing arrow in its own 56 x 40 box (the specification's points)
const ARROW_RIGHT: ReadonlyArray<readonly [number, number]> = [[0, 14], [32, 14], [32, 0], [56, 20], [32, 40], [32, 26], [0, 26]]

// the arrow's polygon points, centred on (centreX, centreY) and scaled to
// width x height; the left arrow is the mirror image of the right one
export function prpArrowPoints(direction: PrpArrowDirection, centreX: number, centreY: number, width: number = PRP_GEOMETRY.ARROW_WIDTH_PX, height: number = PRP_GEOMETRY.ARROW_HEIGHT_PX): string {
    const scaleX = width / 56
    const scaleY = height / 40
    const left = centreX - width / 2
    const top = centreY - height / 2
    return ARROW_RIGHT.map(([x, y]) => {
        const px = direction === "r" ? left + x * scaleX : left + width - x * scaleX
        return `${Number(px.toFixed(3))},${Number((top + y * scaleY).toFixed(3))}`
    }).join(" ")
}

// the frame rectangle of a 2 px border drawn on its centre line (outer edge
// FRAME_SIZE_PX wide)
export function prpFrameRect(centreX: number, centreY: number): { x: number; y: number; size: number } {
    const inset = PRP_GEOMETRY.FRAME_BORDER_PX / 2
    return { x: centreX - PRP_GEOMETRY.FRAME_SIZE_PX / 2 + inset, y: centreY - PRP_GEOMETRY.FRAME_SIZE_PX / 2 + inset, size: PRP_GEOMETRY.FRAME_SIZE_PX - PRP_GEOMETRY.FRAME_BORDER_PX }
}

// the touch rule of the guarded area (fields, field row, feedback line and
// the stage wrapper): no pinch zoom and no double-tap zoom from two thumbs
// resting there; the rest of the page keeps its scrolling and zooming
export const PRP_TOUCH_NONE_CLASS = "touch-none"
