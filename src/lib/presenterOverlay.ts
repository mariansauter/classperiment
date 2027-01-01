// v0.18.0 (Batch 4 foundation, Lane P): the geometry and the styles of an
// overlay figure (ConditionsPlot): two or more groups of series drawn as
// lines over the SAME categories (the i-th series of every group sits at
// category slot i), labelled background bands over slots, the mean markers
// (circle, square, triangle; filled or open) and the legend entries. Pure
// helpers with relative imports only, so the node tests load them and
// the builder (instructorPresenter.ts) resolves the same default styles as
// the figure draws.

import { cutCjkLabel, hasCjk, labelChars, wrapCjkLabel } from "./cjkLabel"
import type { InstructorPresenterPlot, PresenterLineStyle, PresenterMarker, PresenterMarkerShape, PresenterPlotBand, PresenterPlotCategory } from "./tasks/instructorPresenter"

export const LINE_STYLES: readonly PresenterLineStyle[] = ["solid", "dashed", "dotted"]
export const MARKER_SHAPES: readonly PresenterMarkerShape[] = ["circle", "square", "triangle"]
export const MARKER_FILLS: ReadonlyArray<NonNullable<PresenterMarker["fill"]>> = ["filled", "open"]

// the mean marker every figure has always drawn
export const DEFAULT_MARKER: PresenterMarker = { shape: "circle", fill: "filled" }
// 42's trained endpoints (PresenterItemDefinition.marker "trained")
export const TRAINED_MARKER: PresenterMarker = { shape: "square", fill: "open" }

// the default style of an overlay group by its index: shape and fill carry
// the difference as well as the dash, never colour alone; repeats after four
export const OVERLAY_GROUP_STYLES: ReadonlyArray<{ lineStyle: PresenterLineStyle; marker: PresenterMarker }> = [
    { lineStyle: "solid", marker: { shape: "circle", fill: "filled" } },
    { lineStyle: "dashed", marker: { shape: "square", fill: "open" } },
    { lineStyle: "dotted", marker: { shape: "triangle", fill: "filled" } },
    { lineStyle: "solid", marker: { shape: "square", fill: "filled" } }
]

// a marker with its fill spelled out ("filled" by default); "trained" is
// the open square
export function resolveMarker(marker: PresenterMarker | "trained"): PresenterMarker {
    if (marker === "trained") return { ...TRAINED_MARKER }
    return { shape: marker.shape, fill: marker.fill ?? "filled" }
}

// the line style and the marker of every group: its own where it sets them,
// else the default of its index
export function resolveOverlayGroupStyles(groups: ReadonlyArray<{ lineStyle?: PresenterLineStyle; marker?: PresenterMarker }>): Array<{ lineStyle: PresenterLineStyle; marker: PresenterMarker }> {
    return groups.map((group, index) => {
        const fallback = OVERLAY_GROUP_STYLES[index % OVERLAY_GROUP_STYLES.length]
        return {
            lineStyle: group.lineStyle ?? fallback.lineStyle,
            marker: group.marker ? resolveMarker(group.marker) : { ...fallback.marker }
        }
    })
}

// the centre of category slot `slot` of `slots` slots in a plot area that
// starts at `left` and is `width` wide (band-centred like every figure)
export function overlaySlotX(slot: number, slots: number, left: number, width: number): number {
    return left + ((width * (slot + 0.5)) / Math.max(slots, 1))
}

// the distance of two neighbouring groups' points within a slot, as a share
// of the slot: 0.16 (two to four groups), less for more groups so that the
// outermost points stay within a quarter slot of the centre
export function overlayOffsetStep(groupCount: number): number {
    return groupCount <= 1 ? 0 : Math.min(0.16, 0.5 / (groupCount - 1))
}

// the x offset of group `groupIndex` of `groupCount` groups from its slot's
// centre: symmetric around it (+-0.08 slot for two groups)
export function overlayGroupOffset(groupIndex: number, groupCount: number, slotWidth: number): number {
    if (groupCount <= 1) return 0
    return (groupIndex - ((groupCount - 1) / 2)) * overlayOffsetStep(groupCount) * slotWidth
}

// a band's rectangle: from the left edge of its first slot to the right
// edge of its last one (0-based slots, inclusive)
export function bandSpan(band: Pick<PresenterPlotBand, "fromIndex" | "toIndex">, slots: number, left: number, width: number): { x: number; width: number } {
    const slotWidth = width / Math.max(slots, 1)
    return { x: left + (band.fromIndex * slotWidth), width: (band.toIndex - band.fromIndex + 1) * slotWidth }
}

const twoDecimals = (value: number) => String(Math.round(value * 100) / 100)

// the stroke-dasharray of a line style for round-capped lines of this width
// (a round cap adds half the width at each end of a dash): dashed shows
// dashes of 3.5 widths with gaps of 1.5, dotted round dots one width across
// with gaps of 1.2; solid has none
export function dashArray(style: PresenterLineStyle, strokeWidth: number): string | undefined {
    const width = Math.max(strokeWidth, 0.5)
    if (style === "dashed") return `${twoDecimals(width * 2.5)} ${twoDecimals(width * 2.5)}`
    if (style === "dotted") return `0 ${twoDecimals(width * 2.2)}`
    return undefined
}

// The layout of an overlay snapshot, or null when the plot is no overlay or
// its groups do not share the slots (the figure then draws the groups side
// by side): per series its slot and group, per group its series in slot
// order, the categories and the groups' styles. One group is enough here (a
// device column can leave a single group of an overlay)
export interface OverlayLayout {
    slots: number
    groupCount: number
    slotOf: number[]
    groupOf: number[]
    members: number[][]
    categories: PresenterPlotCategory[]
    styles: Array<{ lineStyle: PresenterLineStyle; marker: PresenterMarker }>
}

export function overlayLayoutOf(plot: Pick<InstructorPresenterPlot, "overlay" | "series" | "groups" | "categories">): OverlayLayout | null {
    if (plot.overlay !== true) return null
    const groups = Array.isArray(plot.groups) ? plot.groups : []
    const categories = Array.isArray(plot.categories) ? plot.categories : []
    const slots = categories.length
    if (groups.length === 0 || slots === 0) return null
    const indexOf = new Map(plot.series.map((item, index) => [item.id, index] as const))
    const slotOf = plot.series.map(() => -1)
    const groupOf = plot.series.map(() => -1)
    const members: number[][] = []
    for (const [groupIndex, group] of groups.entries()) {
        const ids = Array.isArray(group.seriesIds) ? group.seriesIds : []
        if (ids.length !== slots) return null
        const block: number[] = []
        for (const [slot, id] of ids.entries()) {
            const index = indexOf.get(id)
            if (index === undefined || groupOf[index] !== -1) return null
            slotOf[index] = slot
            groupOf[index] = groupIndex
            block.push(index)
        }
        members.push(block)
    }
    if (groupOf.some((group) => group === -1)) return null
    return { slots, groupCount: groups.length, slotOf, groupOf, members, categories, styles: resolveOverlayGroupStyles(groups) }
}

export interface OverlayLegendEntry {
    id: string
    label: string
    labelKey?: string
    lineStyle?: PresenterLineStyle
    marker: PresenterMarker
    // the persons behind the entry's group (the smallest and the largest n
    // of its series), only when shown
    count: { min: number; max: number } | null
    kind: "group" | "marker"
}

const countOf = (item: { metric: { count?: unknown } | null }) => {
    const count = item.metric ? item.metric.count : 0
    return typeof count === "number" && Number.isFinite(count) ? count : 0
}

// The legend of a figure: one entry per group of an overlay (its line, its
// marker, its label and, with showCounts or counts that differ between the
// series, its n), then the entry of the special marker (markerLegend) while
// a drawn series carries a marker. A plot without both has none
export function overlayLegendEntries(plot: InstructorPresenterPlot, showCounts: boolean): OverlayLegendEntry[] {
    const entries: OverlayLegendEntry[] = []
    const layout = overlayLayoutOf(plot)
    if (layout && plot.groups) {
        const ranges = layout.members.map((block) => {
            const counts = block.map((index) => countOf(plot.series[index]))
            return { min: Math.min(...counts), max: Math.max(...counts) }
        })
        const all = ranges.flatMap((range) => [range.min, range.max])
        const show = showCounts || all.some((count) => count !== all[0])
        plot.groups.forEach((group, index) => {
            entries.push({
                id: group.id,
                label: group.label,
                ...(group.labelKey ? { labelKey: group.labelKey } : {}),
                lineStyle: layout.styles[index].lineStyle,
                marker: layout.styles[index].marker,
                count: show ? ranges[index] : null,
                kind: "group"
            })
        })
    }
    const legend = plot.markerLegend
    if (legend && plot.series.some((item) => item.marker)) {
        const marker = legend.marker ? resolveMarker(legend.marker) : resolveMarker(plot.series.find((item) => item.marker)!.marker!)
        entries.push({ id: "marker", label: legend.label, ...(legend.labelKey ? { labelKey: legend.labelKey } : {}), marker, count: null, kind: "marker" })
    }
    return entries
}

function wrapWords(text: string, maxChars: number): string[] {
    const lines: string[] = []
    let line = ""
    for (const word of text.split(/\s+/).filter(Boolean)) {
        if (line && line.length + 1 + word.length > maxChars) {
            lines.push(line)
            line = word
        } else {
            line = line ? `${line} ${word}` : word
        }
    }
    if (line) lines.push(line)
    return lines
}

// two markers that look the same (shape and fill, "filled" by default)
export function sameMarker(a: PresenterMarker, b: PresenterMarker): boolean {
    return a.shape === b.shape && (a.fill ?? "filled") === (b.fill ?? "filled")
}

// how far a mean marker of this radius reaches above its mean: a circle its
// radius, a square half its side (0.9 radii), a triangle (point up, centred
// on its centroid) two thirds of its height (1.27 radii); an open marker's
// outer edge is the filled shape's
export function markerTopReach(marker: PresenterMarker, radius: number): number {
    if (marker.shape === "square") return radius * 0.9
    if (marker.shape === "triangle") return radius * 2.2 * (Math.sqrt(3) / 2) * (2 / 3)
    return radius
}

// the share of the font size the semibold UI font reaches below its
// baseline (the descenders of g, p, y)
export const BAND_LABEL_DESCENT = 0.24

// a line cut to maxChars characters, the last one an ellipsis
function ellipsize(line: string, maxChars: number): string {
    return line.length <= maxChars ? line : `${line.slice(0, Math.max(0, maxChars - 1)).trimEnd()}\u2026`
}

export interface FittedBandLabel {
    lines: string[]
    // cut with an ellipsis (the figure names it in full in a tooltip)
    truncated: boolean
}

// The labels of one figure's bands (maxWidths: each band's room, in the
// order of the labels), all in ONE font: the largest size from `font` down
// to `minFont` (0.5 steps, then minFont itself) at which every label fits
// its band in at most `maxLines` word-wrapped lines (~charEm em per
// character of the semibold UI font). When that fails: minFont with up to
// `fallbackLines` lines (default maxLines; the projector passes 3, since a
// cut label's tooltip is of no use to a room). The last resort: a label
// that does not fit even then keeps the lines that fit and ends in an
// ellipsis inside its band. No line is ever wider than its band
export function fitBandLabels(texts: readonly string[], maxWidths: readonly number[], font: number, options: { charEm?: number; maxLines?: number; minFont?: number; fallbackLines?: number } = {}): { font: number; labels: FittedBandLabel[] } {
    const charEm = options.charEm ?? 0.62
    const maxLines = Math.max(1, options.maxLines ?? 2)
    const fallbackLines = Math.max(maxLines, options.fallbackLines ?? maxLines)
    const minFont = Math.min(font, options.minFont ?? font)
    const charsAt = (size: number, index: number) => Math.max(1, Math.floor((maxWidths[index] ?? 0) / (size * charEm)))
    const fitsIn = (wrapped: string[][], size: number, lines: number) => wrapped.every((label, index) => label.length <= lines && label.every((line) => labelChars(line, charEm) <= charsAt(size, index)))
    // Chinese and Japanese labels break between characters (cjkLabel.ts)
    const wrapAt = (text: string, maxChars: number, lines?: number) => (hasCjk(text) ? wrapCjkLabel(text, maxChars, charEm, lines) : wrapWords(text, maxChars))
    const sizes: number[] = []
    for (let size = font; size > minFont + 1e-9; size -= 0.5) sizes.push(size)
    sizes.push(minFont)
    for (const size of sizes) {
        const wrapped = texts.map((text, index) => wrapAt(text, charsAt(size, index)))
        if (fitsIn(wrapped, size, maxLines)) return { font: size, labels: wrapped.map((lines) => ({ lines, truncated: false })) }
    }
    // the floor with the extra lines (the row grows by them, the font stays the floor)
    if (fallbackLines > maxLines) {
        const wrapped = texts.map((text, index) => wrapAt(text, charsAt(minFont, index)))
        if (fitsIn(wrapped, minFont, fallbackLines)) return { font: minFont, labels: wrapped.map((lines) => ({ lines, truncated: false })) }
    }
    return {
        font: minFont,
        labels: texts.map((text, index) => {
            const maxChars = charsAt(minFont, index)
            const wrapped = wrapAt(text, maxChars, fallbackLines)
            const candidate = wrapped.length > fallbackLines ? [...wrapped.slice(0, fallbackLines - 1), wrapped.slice(fallbackLines - 1).join(" ")] : wrapped
            const lines: string[] = []
            for (const line of candidate) {
                if (labelChars(line, charEm) > maxChars) {
                    // the first line that does not fit is cut and ends the label
                    lines.push(hasCjk(line) ? cutCjkLabel(line, maxChars, charEm) : ellipsize(line, maxChars))
                    return { lines, truncated: true }
                }
                lines.push(line)
            }
            return { lines, truncated: false }
        })
    }
}

export interface BandLabelRow {
    font: number
    labels: FittedBandLabel[]
    lineHeight: number
    // the first line's baseline
    baseline: number
    // the lowest descender of the last line
    textBottom: number
    // the plot area's top under the row
    plotTop: number
}

// The row of band labels between the axis title and the plot area. It
// starts under the axis title's descenders (at most at the figure's top
// margin), its labels fitted into their bands in one font
// (fitBandLabels); the plot area starts `clearance` under the labels'
// lowest descender, so that a mean marker at the top of the axis (its
// reach and half a whisker) never touches a label
export function bandLabelRow(texts: readonly string[], maxWidths: readonly number[], options: { tickFont: number; minFont: number; marginTop: number; axisTitleBaseline: number; clearance: number; compact?: boolean; charEm?: number; maxLines?: number; fallbackLines?: number }): BandLabelRow {
    const fitted = fitBandLabels(texts, maxWidths, options.tickFont, {
        minFont: options.minFont,
        ...(options.charEm !== undefined ? { charEm: options.charEm } : {}),
        ...(options.maxLines !== undefined ? { maxLines: options.maxLines } : {}),
        ...(options.fallbackLines !== undefined ? { fallbackLines: options.fallbackLines } : {})
    })
    const lines = Math.max(1, ...fitted.labels.map((label) => label.lines.length))
    const top = Math.min(options.marginTop, options.axisTitleBaseline + (options.tickFont * (BAND_LABEL_DESCENT + 0.11)))
    const gap = options.tickFont * (options.compact ? 0.15 : 0.3)
    const lineHeight = fitted.font * (options.compact ? 1.1 : 1.15)
    const baseline = top + gap + (fitted.font * 0.85)
    const textBottom = baseline + ((lines - 1) * lineHeight) + (fitted.font * BAND_LABEL_DESCENT)
    return { font: fitted.font, labels: fitted.labels, lineHeight, baseline, textBottom, plotTop: Math.ceil(textBottom + options.clearance) }
}
