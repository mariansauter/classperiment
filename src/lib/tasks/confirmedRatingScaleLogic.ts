// The pure parts of the confirmed rating scale (ConfirmedRatingScale.tsx,
// v0.17.0): the layout of the values, where the anchor texts stand, and the
// keys that confirm. The class strings live here (Tailwind scans src/**/*.ts)
// so the tests can check them against the layout.
//
// Layout: the values stand in one row when the scale's own width (a size
// container) gives every value at least 44 px: 7 values need
// 7 x 44 + 6 x 6 (gap) = 344 px. Narrower, they wrap into two rows of
// ceil(n / 2) (4 + 3 for a 1-7 scale); with an odd count the second row
// starts one column in, so the last value stands at the right end (as in
// TimedRatingScale.tsx). Up to 5 values always fit one row (a 320 px phone
// leaves 288 px); 8 and more always take two rows.
//
// Anchors: in one row each anchor text stands under its value, the first
// value's text left-aligned from the left end, the last value's
// right-aligned to the right end, any other centred under its value; the
// columns between two anchors are split between them, so no two texts
// overlap. In two rows a value no longer has a fixed place, so the anchors
// become a list, each text after its value. The value stays in the text for
// a screen reader in both layouts (the anchors describe the group).

export const RATING_TARGET_PX = 44
export const RATING_GAP_PX = 6
export const RATING_ONE_ROW_MIN_PX = 344
// the largest count that always fits one row, and the largest that fits one
// row from RATING_ONE_ROW_MIN_PX
export const RATING_ALWAYS_ONE_ROW_MAX = 5
export const RATING_ONE_ROW_MAX = 7

export type RatingWrap = "never" | "narrow" | "always"

export interface RatingScaleLayout {
    // the columns of the one-row layout (the number of values)
    columns: number
    // the columns per row of the two-row layout
    wrapColumns: number
    // never: one row; narrow: two rows below RATING_ONE_ROW_MIN_PX; always: two rows
    wrap: RatingWrap
    // the value (1-based child) that starts the second row one column in;
    // null when the rows are equally long or there is one row only
    offsetChild: number | null
}

export function ratingScaleLayout(count: number): RatingScaleLayout {
    const columns = Math.max(1, Math.floor(count))
    const wrapColumns = Math.ceil(columns / 2)
    const wrap: RatingWrap = columns <= RATING_ALWAYS_ONE_ROW_MAX ? "never" : columns <= RATING_ONE_ROW_MAX ? "narrow" : "always"
    const offsetChild = wrap !== "never" && columns % 2 === 1 ? wrapColumns + 1 : null
    return { columns, wrapColumns, wrap, offsetChild }
}

// the width one row of `count` values needs at RATING_TARGET_PX per value
export function ratingOneRowWidth(count: number): number {
    return count * RATING_TARGET_PX + Math.max(0, count - 1) * RATING_GAP_PX
}

export type RatingAnchorAlign = "start" | "center" | "end"

export interface RatingAnchorPlacement<L> {
    value: number
    label: L
    // the value's position in the scale (0-based)
    index: number
    // the grid columns of the one-row layout (1-based start, span)
    columnStart: number
    columnSpan: number
    align: RatingAnchorAlign
}

// Anchors in the order of the scale; an anchor whose value is not on the
// scale is dropped, a second anchor for the same value too.
export function ratingAnchorPlacements<L>(values: readonly number[], anchors: ReadonlyArray<{ value: number; label: L }>): Array<RatingAnchorPlacement<L>> {
    const count = values.length
    const seen = new Set<number>()
    const located: Array<{ value: number; label: L; index: number }> = []
    for (const anchor of anchors) {
        const index = values.indexOf(anchor.value)
        if (index < 0 || seen.has(index)) continue
        seen.add(index)
        located.push({ value: anchor.value, label: anchor.label, index })
    }
    located.sort((a, b) => a.index - b.index)
    return located.map((anchor, position) => {
        const previous = position > 0 ? located[position - 1].index : null
        const next = position < located.length - 1 ? located[position + 1].index : null
        // the free columns on each side: all up to the scale's end, or half
        // of those up to the neighbouring anchor
        const leftFree = previous === null ? anchor.index : Math.floor((anchor.index - previous - 1) / 2)
        const rightFree = next === null ? count - 1 - anchor.index : Math.floor((next - anchor.index - 1) / 2)
        if (count > 1 && anchor.index === 0) {
            return { ...anchor, columnStart: 1, columnSpan: 1 + rightFree, align: "start" as const }
        }
        if (count > 1 && anchor.index === count - 1) {
            return { ...anchor, columnStart: anchor.index - leftFree + 1, columnSpan: leftFree + 1, align: "end" as const }
        }
        const reach = Math.min(leftFree, rightFree)
        return { ...anchor, columnStart: anchor.index - reach + 1, columnSpan: 2 * reach + 1, align: "center" as const }
    })
}

// Enter and Space confirm the button in focus (only a fresh press: the
// key-press guard decides)
export function isRatingConfirmKey(key: string): boolean {
    return key === "Enter" || key === " " || key === "Spacebar"
}

// ---- class strings (complete literals, so Tailwind generates them) ----

const COLUMNS = "grid-cols-[repeat(var(--rating-columns),minmax(0,1fr))]"
const WRAP_COLUMNS = "grid-cols-[repeat(var(--rating-wrap-columns),minmax(0,1fr))]"

// the grid of the value buttons (TimedRatingScale's gridClassName)
export const RATING_GRID_CLASS: Record<RatingWrap, string> = {
    never: `grid gap-1.5 ${COLUMNS}`,
    narrow: `grid gap-1.5 ${WRAP_COLUMNS} [@container(min-width:344px)]:grid-cols-[repeat(var(--rating-columns),minmax(0,1fr))]`,
    always: `grid gap-1.5 ${WRAP_COLUMNS}`
}

// the second row one column in (by offsetChild)
export const RATING_OFFSET_CLASS: Record<"narrow" | "always", Record<number, string>> = {
    narrow: {
        5: "[&>*:nth-child(5)]:col-start-2 [@container(min-width:344px)]:[&>*:nth-child(5)]:col-start-auto"
    },
    always: {
        6: "[&>*:nth-child(6)]:col-start-2",
        7: "[&>*:nth-child(7)]:col-start-2",
        8: "[&>*:nth-child(8)]:col-start-2"
    }
}

export function ratingGridClass(layout: RatingScaleLayout): string {
    const base = RATING_GRID_CLASS[layout.wrap]
    if (layout.wrap === "never" || layout.offsetChild === null) return base
    const offset = RATING_OFFSET_CLASS[layout.wrap][layout.offsetChild]
    return offset ? `${base} ${offset}` : base
}

// the anchor row, one anchor, its alignment and its value prefix per layout
export const RATING_ANCHOR_CLASS: Record<RatingWrap, { row: string; anchor: string; align: Record<RatingAnchorAlign, string>; value: string }> = {
    never: {
        row: `grid gap-x-1.5 ${COLUMNS}`,
        anchor: "block",
        align: { start: "text-left", center: "text-center", end: "text-right" },
        value: "sr-only"
    },
    narrow: {
        row: "flex flex-col gap-1 [@container(min-width:344px)]:grid [@container(min-width:344px)]:grid-cols-[repeat(var(--rating-columns),minmax(0,1fr))] [@container(min-width:344px)]:gap-x-1.5 [@container(min-width:344px)]:gap-y-0",
        anchor: "flex items-baseline gap-2 [@container(min-width:344px)]:block",
        align: {
            start: "[@container(min-width:344px)]:text-left",
            center: "[@container(min-width:344px)]:text-center",
            end: "[@container(min-width:344px)]:text-right"
        },
        value: "[@container(min-width:344px)]:sr-only"
    },
    always: {
        row: "flex flex-col gap-1",
        anchor: "flex items-baseline gap-2",
        align: { start: "", center: "", end: "" },
        value: ""
    }
}
