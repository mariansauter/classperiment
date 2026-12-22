// v0.17.11: the projector's layout rules that depend on a measurement. The
// rules are pure (the components pass a measuring callback), so the tests
// can drive them with made-up sizes.

// --- a table beside or under a projector figure ------------------------------

// The table's text (title, headers, values) never gets smaller than this
// share of its room-sized font; its note shrinks first, to this share of
// the table's text, before the whole table gets smaller.
export const PROJECTOR_FIT_MIN = 0.6
export const PROJECTOR_FIT_NOTE_MIN = 0.8
export const PROJECTOR_FIT_STEP = 0.04

export interface ProjectorFitState {
    // the table is wider than its box (a column would be cut at the right)
    wide: boolean
    // title, table and note are taller than the box (the note would be cut)
    tall: boolean
}

export interface ProjectorFit {
    // the scale of the table's text, 1 = the room-sized font
    fit: number
    // the extra scale of the note under the table (multiplies fit)
    note: number
    // still too large at the smallest scale: the box keeps the title in view
    // and cuts at the bottom (or the right)
    overflow: boolean
}

function stepDown(value: number, min: number): number {
    return Math.max(min, Math.round((value - PROJECTOR_FIT_STEP) * 100) / 100)
}

// The largest scales at which the table fits its box, in this order: first
// the whole table gets smaller until every column is inside the box (the
// column headers break into lines as before; the row labels stay on one
// line, "120 px" never breaks), then the note gets smaller, then the whole
// table; at the end the note gets back what the smaller table left room
// for. measure(fit, note) applies the scales and reports what still
// overflows. A table that fits keeps scale 1 (nothing changes).
export function fitProjectorTable(measure: (fit: number, note: number) => ProjectorFitState): ProjectorFit {
    let fit = 1
    let note = 1
    let state = measure(fit, note)
    if (!state.wide && !state.tall) return { fit, note, overflow: false }
    while (state.wide && fit > PROJECTOR_FIT_MIN) {
        fit = stepDown(fit, PROJECTOR_FIT_MIN)
        state = measure(fit, note)
    }
    while (state.tall && note > PROJECTOR_FIT_NOTE_MIN) {
        note = stepDown(note, PROJECTOR_FIT_NOTE_MIN)
        state = measure(fit, note)
    }
    while ((state.tall || state.wide) && fit > PROJECTOR_FIT_MIN) {
        fit = stepDown(fit, PROJECTOR_FIT_MIN)
        state = measure(fit, note)
    }
    const overflow = state.wide || state.tall
    while (!overflow && note < 1) {
        const larger = Math.min(1, Math.round((note + PROJECTOR_FIT_STEP) * 100) / 100)
        const next = measure(fit, larger)
        if (next.wide || next.tall) break
        note = larger
    }
    return { fit, note, overflow }
}

// --- the projector's header ----------------------------------------------------

// A long task name next to the badges, the participant count, the session
// code and the TEST DATA badge: the name gets smaller down to this share of
// its size (about the size of the count beside it), then ends with "…".
// The count and the code never shrink and the header stays one row.
export const PROJECTOR_TITLE_MIN = 0.75
const TITLE_STEP = 0.02

// overflows(scale): the name at this scale is wider than its room;
// estimate: room / natural width, the first guess
// min: the smallest share (PROJECTOR_TITLE_MIN; smaller in a phone-wide window)
export function fitProjectorTitle(overflows: (scale: number) => boolean, estimate: number, min: number = PROJECTOR_TITLE_MIN): { scale: number; truncated: boolean } {
    if (!overflows(1)) return { scale: 1, truncated: false }
    let scale = Math.min(1, Math.max(min, Math.floor((Number.isFinite(estimate) ? estimate : min) * 100) / 100))
    let over = overflows(scale)
    while (over && scale > min) {
        scale = Math.max(min, Math.round((scale - TITLE_STEP) * 100) / 100)
        over = overflows(scale)
    }
    return { scale, truncated: over }
}

// v0.31.0 (accessibility finding 14, WCAG 1.4.12): a phone-wide window with a
// reader's own text spacing lost the end of the name. In a window narrower
// than PROJECTOR_TITLE_WRAP_BELOW the name may shrink further on its one row
// (PROJECTOR_TITLE_MIN_NARROW); a name still too wide then goes onto further
// lines at PROJECTOR_TITLE_MIN, word by word, with the badge under it,
// instead of ending with "…". Every added line takes height from the figure,
// hence shrinking first. A projector's window is far wider: there the header
// stays one row as before.
export const PROJECTOR_TITLE_WRAP_BELOW = 480
export const PROJECTOR_TITLE_MIN_NARROW = 0.6

export function projectorTitleMin(windowWidth: number): number {
    return windowWidth < PROJECTOR_TITLE_WRAP_BELOW ? PROJECTOR_TITLE_MIN_NARROW : PROJECTOR_TITLE_MIN
}

export function projectorTitleOverflow(truncated: boolean, windowWidth: number): "none" | "ellipsis" | "wrap" {
    if (!truncated) return "none"
    return windowWidth < PROJECTOR_TITLE_WRAP_BELOW ? "wrap" : "ellipsis"
}

// --- the tick labels of a figure's value axis ----------------------------------

// Every k-th tick keeps its label so neighbouring labels stand at least
// minGap tick fonts apart (v0.17.0 in the projector's two-row figures,
// v0.17.11 in every projector figure). 1: every tick is labelled; 2: every
// other one (the first, the third, …); a larger step is one that divides
// the number of intervals, so the first and the last tick keep their label.
// tickSpan: the height between the first and the last tick as drawn (the
// plot height only when the ticks reach both ends of the plot).
export function tickLabelStep(tickSpan: number, tickCount: number, tickFont: number, minGap = 1.3): number {
    if (tickCount <= 2 || !(tickSpan > 0) || !(tickFont > 0)) return 1
    const spacing = tickSpan / (tickCount - 1)
    if (spacing >= tickFont * minGap) return 1
    const needed = Math.ceil((tickFont * minGap) / spacing)
    if (needed <= 2) return 2
    const intervals = tickCount - 1
    for (let step = needed; step < intervals; step++) {
        if (intervals % step === 0) return step
    }
    return intervals
}

// Which ticks of an axis keep their label: those whose index % step equals
// offset. tickLabelStep's every other one (v0.17.0), except that a zero on
// the axis (the neutral point of a two-sided scale, "no difference", the
// middle of a deviation) keeps its label: on a two-sided scale the smallest
// larger step through both ends and the zero (+3 … -3 at 720p reads
// +3 / 0 / -3, not +3 / +1 / -1 / -3); else, on an even number of ticks
// (where every other one leaves one end without its label anyway), every
// other one counted from the zero (+1 / 0 / -1 / -2 reads 0 / -2). An odd
// number keeps both ends (+1 / -1, not a lone 0); a larger step (a very
// short axis) keeps its two ends.
export interface TickLabelGrid {
    step: number
    offset: number
}

export function axisTickLabelGrid(tickSpan: number, ticks: readonly number[], tickFont: number, minGap = 1.3): TickLabelGrid {
    const step = tickLabelStep(tickSpan, ticks.length, tickFont, minGap)
    const intervals = ticks.length - 1
    if (step === 1 || intervals < 2) return { step, offset: 0 }
    const range = Math.abs(ticks[intervals] - ticks[0]) || 1
    const zero = ticks.findIndex((tick) => Math.abs(tick) <= range * 1e-9)
    if (zero < 0 || zero % step === 0) return { step, offset: 0 }
    for (let candidate = step + 1; candidate <= Math.min(zero, intervals - zero); candidate++) {
        if (zero % candidate === 0 && (intervals - zero) % candidate === 0) return { step: candidate, offset: 0 }
    }
    return step === 2 && intervals % 2 === 1 ? { step, offset: zero % 2 } : { step, offset: 0 }
}

// --- the label of a dot figure's reference line ----------------------------------

export interface LabelBox {
    left: number
    right: number
    top: number
    bottom: number
}

export interface DotPosition {
    x: number
    y: number
    r: number
}

// the box of a one-line label: right-aligned at `right`, its baseline at
// `baseline`, ~0.58 em per character of the UI font
export function referenceLabelBox(text: string, right: number, baseline: number, fontSize: number): LabelBox {
    const width = text.length * fontSize * 0.58
    return { left: right - width, right, top: baseline - (fontSize * 0.8), bottom: baseline + (fontSize * 0.22) }
}

function dotTouches(box: LabelBox, dot: DotPosition): boolean {
    const nearestX = Math.min(box.right, Math.max(box.left, dot.x))
    const nearestY = Math.min(box.bottom, Math.max(box.top, dot.y))
    return ((dot.x - nearestX) ** 2) + ((dot.y - nearestY) ** 2) < dot.r ** 2
}

// The place of a reference line's label (its line at lineY): just above
// the line (gap 5, as before) unless a dot lies under the text; then above
// the line with a gap that clears a dot sitting on the line; then under the
// line. Where every place has dots (a class crowded around the reference),
// the one with the fewest, and crowded: the label then lies under the dots
// as before v0.17.11 (the dots are drawn over it, half transparent), so no
// person's dot is ever hidden by a label.
export function placeReferenceLabel(text: string, right: number, lineY: number, fontSize: number, dots: readonly DotPosition[], dotRadius: number): { baseline: number; crowded: boolean } {
    const gap = 3
    const candidates = [
        lineY - 5,
        lineY - dotRadius - gap - (fontSize * 0.22),
        lineY + dotRadius + gap + (fontSize * 0.8)
    ]
    let best = candidates[0]
    let fewest = Infinity
    for (const baseline of candidates) {
        const box = referenceLabelBox(text, right, baseline, fontSize)
        const hits = dots.filter((dot) => dotTouches(box, dot)).length
        if (hits === 0) return { baseline, crowded: false }
        if (hits < fewest) {
            fewest = hits
            best = baseline
        }
    }
    return { baseline: best, crowded: true }
}

// --- figure rows: the height floor and the companion's place (v0.21.0) -----------

// A projector figure draws its axis text at the room size, never under 13 px
// (ConditionsPlot's fill geometry); in a row lower than its drawing the SVG
// is scaled down, and with it the text. The floor is the height a figure row
// needs on this screen so that does not happen: about 26 % of the shorter
// screen side (187 px at 1280 x 720, 281 px at 1920 x 1080), never under
// 180 px.
export const PROJECTOR_FIGURE_FLOOR_SHARE = 0.26
export const PROJECTOR_FIGURE_FLOOR_MIN = 180

export function projectorFigureFloor(viewportMin: number): number {
    if (!(viewportMin > 0)) return PROJECTOR_FIGURE_FLOOR_MIN
    return Math.max(PROJECTOR_FIGURE_FLOOR_MIN, Math.round(viewportMin * PROJECTOR_FIGURE_FLOOR_SHARE))
}

// The companion figure of a task that asks for "beside"
// (PresenterTaskDefinition.projectorCompanionLayout): on a projector at least
// this wide it stands beside the main figure (a second column); narrower, it
// stays under the main figure, as the standard two rows place it. Only a
// task whose sentence carries the companion's numbers (narrow "alone":
// oddball's wrong-key means in A2) gives the box to the main figure alone
// when the companion's row (9 of 20 parts of the figure box) would fall
// under the figure floor. A task without the layout keeps the companion
// under the main figure, as before. An unmeasured box (the first render)
// counts as high enough.
export const PROJECTOR_BESIDE_MIN_WIDTH = 1600
export const PROJECTOR_COMPANION_ROW_SHARE = 9 / 20

export type ProjectorCompanionPlacement = "beside" | "under" | "alone"

export function projectorCompanionPlacement(input: { layout?: "beside"; narrow?: "alone"; viewportWidth: number; viewportMin: number; boxHeight: number | null }): ProjectorCompanionPlacement {
    if (input.layout !== "beside") return "under"
    if (input.viewportWidth >= PROJECTOR_BESIDE_MIN_WIDTH) return "beside"
    if (input.narrow !== "alone") return "under"
    if (input.boxHeight === null || !(input.boxHeight > 0)) return "under"
    return input.boxHeight * PROJECTOR_COMPANION_ROW_SHARE >= projectorFigureFloor(input.viewportMin) ? "under" : "alone"
}

// The two columns of "beside" in fr parts (main figure, companion). A main
// cell that already holds a table beside its figure (the class totals per
// category, the breakdown per item, the vertical hero dots) keeps the larger
// share, so its figure stays about as wide as under the 1200-px box of the
// two rows (habituation at 1920 x 1080: about 800 px, not 650 px)
export function projectorCompanionColumns(sideTable: boolean): [number, number] {
    return sideTable ? [13, 7] : [11, 9]
}

// The group view of a task that asks for the floor
// (PresenterGroupsDefinition.projectorFigureFloor): the figure box keeps at
// least the figure floor, and the lines around it (the group line, the
// direction sentence, the small-group line) never get smaller than this
// (px), so a short screen moves the lines closer instead of shrinking the
// figure's text below its floor.
export const PROJECTOR_GROUP_TEXT_FLOOR_PX = 15

// the CSS font size of a group-view line: the room size, never under the floor
export function projectorGroupTextSize(roomSize: string): string {
    return `max(${PROJECTOR_GROUP_TEXT_FLOOR_PX}px, ${roomSize})`
}
