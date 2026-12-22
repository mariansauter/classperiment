// v0.21.0 (platform round, owner's decision "live preview in setup mode"):
// what the three previews whose picture depends on a setting draw, by the
// settings they are given (TaskNode.Preview's config; undefined draws the
// defaults). The previews in sperling_partial_report.tsx,
// cancellation_task.tsx and line_bisection.tsx render these models, and
// the tests check them (the test compiler has no JSX setting).
//
// Relative imports only: the unit tests import this without the @/ alias.

import { CT_DEFAULT_VARIANT, CT_DISTRACTORS, variantOf, type CtCellType, type CtVariant } from "./cancellationTaskLogic"
import { lineEndpoints, markingOf, type LbMarking } from "./lineBisectionLogic"
import { CT_GEOMETRY, SPR_DEFAULT_CONFIG, SPR_STRUCTURE, validateCancellationConfig, validateLineBisectionConfig, validateSperlingConfig } from "./taskMetadata"

// --- Sperling: the 3 x 4 field, or 3 x 3 with Letters per Row 3 ---------------------

const SPR_PREVIEW_LETTERS = "KTBMRHZDVGLC"

export interface SperlingPreviewModel {
    // the field's letters row by row (12, or 9 for three per row)
    letters: string
    columns: number
}

export function sperlingPreviewModel(config?: unknown): SperlingPreviewModel {
    const columns = validateSperlingConfig(config ?? SPR_DEFAULT_CONFIG).rowLength
    const letters = Array.from({ length: SPR_STRUCTURE.ROWS }, (_, row) => SPR_PREVIEW_LETTERS.slice(row * SPR_STRUCTURE.COLUMNS, row * SPR_STRUCTURE.COLUMNS + columns)).join("")
    return { letters, columns }
}

// --- cancellation: the circle set and the field's format ---------------------------

export interface CancellationPreviewModel {
    variant: CtVariant
    // the target first, then the two distractors of the set
    types: readonly CtCellType[]
    // the search field's grid: 6 x 10 upright, 10 x 6 wide
    cols: number
    rows: number
}

// fallback: the variant the page knows without a config (the store's active
// session on the instructions page), the defaults otherwise
export function cancellationPreviewModel(config?: unknown, fallback: CtVariant = CT_DEFAULT_VARIANT): CancellationPreviewModel {
    const variant = config ? variantOf(validateCancellationConfig(config)) : fallback
    const wide = variant.fieldFormat === "wide"
    return {
        variant,
        types: ["t", ...CT_DISTRACTORS[variant.stimulusSet]],
        cols: wide ? CT_GEOMETRY.WIDE_COLS : CT_GEOMETRY.COLS,
        rows: wide ? CT_GEOMETRY.WIDE_ROWS : CT_GEOMETRY.ROWS
    }
}

// --- line bisection: the Ready button, or the marker and "Confirm" -----------------

// the preview's line: 180 px, centred at 176 (one of the task's lengths and midpoints)
export const LB_PREVIEW_ITEM = { length: 180, midpoint: 176 } as const
// the marker stands this far right of the line's middle: an estimate, never the answer
export const LB_PREVIEW_MARKER_OFFSET_PX = 7

export interface LineBisectionPreviewModel {
    // the session's marking; null without settings (a page that passes none)
    marking: LbMarking | null
    // the marker's x in the field (only with Marking 1, "adjust")
    markerX: number | null
    // the button the picture shows: Ready in the field, or "Confirm" under it
    button: "ready" | "confirm"
}

// Marking 1 ("adjust", the default of 1.1): the marker a little off the
// middle and "Confirm"; Marking 0 ("first"): the line and Ready, no mark.
// Without settings the picture both markings share (the line and Ready), as
// before v0.21.0, so a page that passes none never shows the wrong one
export function lineBisectionPreviewModel(config?: unknown): LineBisectionPreviewModel {
    const marking = config ? markingOf(validateLineBisectionConfig(config)) : null
    if (marking !== "adjust") return { marking, markerX: null, button: "ready" }
    const ends = lineEndpoints(LB_PREVIEW_ITEM)
    return { marking, markerX: (ends.left + ends.right) / 2 + LB_PREVIEW_MARKER_OFFSET_PX, button: "confirm" }
}
