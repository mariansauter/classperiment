// v0.18.0 (Batch 4 foundation, Lane Q3): the markup of the paired-measures
// header (PairedMeasuresHeader) by its data and its place. Pure, so the
// unit tests can reach it.
// - "grid": no leading measure: the measures side by side with equal weight
//   (the font-size task)
// - "column": a leading measure on the dashboard or in a compact device
//   column: the lead large, every other measure under it (the truth effect)
// - "leadFollow": a leading measure on the projector: the lead in the wider
//   cell, every other measure in a cell of its own beside it (v0.16.4)
// - "leadStack" (opt-in, followLayout "stack"): a leading measure on the
//   projector with every other measure stacked in ONE column beside it, so a
//   third measure never wraps under the lead (entry 38: one lead and two
//   descriptive comparisons); the stack stands beside the lead while it fits
//   there (pairedStackArrangement), else under it; headers side by side (the
//   device columns) decide together (pairedStackGroupArrangement)

import { hasCjk, wrapCjkLabel } from "./cjkLabel"

export type PairedMeasuresLayout = "leadFollow" | "leadStack" | "column" | "grid"

export type PairedMeasuresVariant = "dashboard" | "compact" | "projector" | "projectorColumn"

export function pairedMeasuresLayout(
    data: { emphasis?: "first"; followLayout?: "stack"; measures: { length: number } },
    variant: PairedMeasuresVariant
): PairedMeasuresLayout {
    if (data.emphasis !== "first" || data.measures.length === 0) return "grid"
    const projector = variant === "projector" || variant === "projectorColumn"
    if (!projector) return "column"
    return data.followLayout === "stack" ? "leadStack" : "leadFollow"
}

// The stack of follow measures may be this much taller than the lead block
// (rounding of the measured boxes) and still stand beside it.
export const STACK_HEIGHT_TOLERANCE_PX = 4

export type PairedStackArrangement = "beside" | "under"

// v0.18.0 (Lane Q3, review fix): where the stack of follow measures stands,
// measured in the "beside" layout: beside the lead while it is no taller
// than the lead block (+ the tolerance) and nothing overflows its cell (a
// number never breaks); else under the lead, where the names and the
// interval lines have the full width (a device column on a 1280 x 720
// projector with entry 38's long names). The figure under the header then
// gives up the stack's height instead of the text becoming unreadable.
export interface PairedStackMeasurement { leadHeight: number; stackHeight: number; overflows: boolean }

export function pairedStackArrangement(measured: PairedStackMeasurement): PairedStackArrangement {
    if (measured.overflows) return "under"
    if (!(measured.leadHeight > 0) || !Number.isFinite(measured.stackHeight)) return "beside"
    return measured.stackHeight <= measured.leadHeight + STACK_HEIGHT_TOLERANCE_PX ? "beside" : "under"
}

// v0.18.0 (Lane Q3, fixer): one arrangement for the stacked headers that
// stand side by side (the projector's device columns): under the lead as
// soon as one of them needs it, so both columns keep one layout and their
// figures one height (their shared extent is there to compare them by eye).
// Hysteresis: once "under", a header group stays under for as long as the
// window keeps its size (previous "under"), so a live update whose interval
// line happens to fit again does not move the stack back beside the lead and
// the figure up and down; a new window size, the loaded web font or a new
// header decides afresh (previous null). The main projector's single header
// is a group of one.
export function pairedStackGroupArrangement(measured: readonly PairedStackMeasurement[], previous: PairedStackArrangement | null = null): PairedStackArrangement {
    if (previous === "under") return "under"
    return measured.some((item) => pairedStackArrangement(item) === "under") ? "under" : "beside"
}

// v0.18.0 (Lane Q3): the dashboard's dot plot of the personal differences
// (DifferenceDotPlot) names every column under it in 14-px type. The names
// wrap by this width per character of the app's sans-serif (about 0.49 em
// measured on the truth effect's names; 0.52 leaves room for wider letters).
export const DOT_PLOT_LABEL_EM = 0.52

export function dotPlotLabelChars(columnWidth: number, fontSize = 14): number {
    return Math.max(8, Math.floor(columnWidth / (fontSize * DOT_PLOT_LABEL_EM)))
}

// a dash between two words ("repeated − new") stays with the word after it
const LABEL_DASH = /^[−–-]$/u

function labelUnits(words: readonly string[]): string[] {
    const units: string[] = []
    for (let index = 0; index < words.length; index += 1) {
        if (LABEL_DASH.test(words[index]) && index + 1 < words.length) {
            units.push(`${words[index]} ${words[index + 1]}`)
            index += 1
        } else {
            units.push(words[index])
        }
    }
    return units
}

// by words, at most maxChars characters a line (a single longer unit keeps
// its line)
function greedyLabelLines(units: readonly string[], maxChars: number): string[] {
    const lines: string[] = []
    let line = ""
    for (const unit of units) {
        if (line && line.length + 1 + unit.length > maxChars) {
            lines.push(line)
            line = unit
        } else {
            line = line ? `${line} ${unit}` : unit
        }
    }
    if (line) lines.push(line)
    return lines
}

// the lines when the name breaks after its first colon ("False
// statements:" / "repeated − new"); null for a name without one inside
function colonLabelLines(words: readonly string[], maxChars: number): string[] | null {
    const colon = words.findIndex((word, index) => word.endsWith(":") && index < words.length - 1)
    if (colon < 0) return null
    return [...greedyLabelLines(labelUnits(words.slice(0, colon + 1)), maxChars), ...greedyLabelLines(labelUnits(words.slice(colon + 1)), maxChars)]
}

// the same for a Chinese or Japanese name, whose colon has no space after it
function cjkColonLines(text: string, maxChars: number): string[] | null {
    const parts = /^(.*?[\uff1a:])\s*(\S.*)$/.exec(text.trim())
    return parts ? parts.slice(1).flatMap((part) => wrapCjkLabel(part, maxChars, DOT_PLOT_LABEL_EM)) : null
}

// v0.18.0 (Lane Q3, fixer): the columns' names in lines of at most maxChars
// characters. A name that fits keeps one line (the renderer then draws the
// name as before); a longer one breaks by words, never directly after a dash,
// and after its colon where that takes no more lines; once one name needs
// more lines, every name with a colon breaks there too (as long as it takes no
// more lines than the longest), so the columns read alike.
export function dotPlotLabelLines(texts: readonly string[], maxChars: number): string[][] {
    const words = texts.map((text) => text.split(/\s+/).filter(Boolean))
    const colon = words.map((list, index) => (hasCjk(texts[index]) ? cjkColonLines(texts[index], maxChars) : colonLabelLines(list, maxChars)))
    const lines = words.map((list, index) => {
        if (list.length === 0) return [texts[index]]
        const greedy = hasCjk(texts[index]) ? wrapCjkLabel(texts[index], maxChars, DOT_PLOT_LABEL_EM) : greedyLabelLines(labelUnits(list), maxChars)
        const atColon = colon[index]
        return greedy.length > 1 && atColon && atColon.length <= greedy.length ? atColon : greedy
    })
    const most = Math.max(1, ...lines.map((entry) => entry.length))
    if (most === 1) return lines
    return lines.map((entry, index) => {
        const atColon = colon[index]
        return entry.length === 1 && atColon && atColon.length <= most ? atColon : entry
    })
}
