// v0.18.0 (Batch 4 foundation, Lane Q1): two values of the same persons
// against each other (entry 39: D in block 1 against D in block 2, base RT
// block 1 against block 2), one anonymous dot per person. Pure, relative
// imports only, so the unit tests reach it. The builder
// (buildInstructorPresenterDataForDefinition) keeps a task's scatter while
// somebody has both values or the task keeps it empty; PairScatter.tsx draws
// it (dashboard card, projector companion). No correlation coefficient is
// computed anywhere: the class sees the cloud and the sign counts.
// instructorPresenter.ts imports this module and this module imports
// buildPresenterPlotAxis from it: every use on either side is inside a
// function body, so the order in which the two load does not matter (keep
// it so: no top-level call across the pair).

import {
    buildPresenterPlotAxis,
    type PresenterPlotAxis,
    type PresenterScatter,
    type PresenterScatterDefinition,
    type PresenterValueSpec
} from "./tasks/instructorPresenter"

// the dots a snapshot carries at most; above it an evenly spaced sample of
// the sorted pairs (like the other individual values, MAX_GROUP_VALUES)
export const MAX_SCATTER_POINTS = 200
// the persons from whom the cloud is drawn; below it a pair table
export const DEFAULT_SCATTER_MIN_FOR_PLOT = 10

type ValueOf = (summary: Record<string, unknown>) => number | null

const isFiniteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// every row with both values finite, as [x, y], sorted by x, then y (the
// order of arrival never shows)
export function scatterPairs(rows: ReadonlyArray<Record<string, unknown>>, x: ValueOf, y: ValueOf): Array<[number, number]> {
    const pairs: Array<[number, number]> = []
    for (const row of rows) {
        const a = x(row)
        const b = y(row)
        if (isFiniteNumber(a) && isFiniteNumber(b)) pairs.push([a, b])
    }
    return pairs.sort((left, right) => (left[0] - right[0]) || (left[1] - right[1]))
}

// at most `cap` pairs: all of them, or above the cap an evenly spaced
// sample of the sorted pairs (the first and the last always among them)
export function scatterSample(sorted: ReadonlyArray<[number, number]>, cap: number = MAX_SCATTER_POINTS): Array<[number, number]> {
    if (sorted.length <= cap) return sorted.map(([a, b]) => [a, b])
    if (cap <= 1) return cap === 1 ? [[sorted[0][0], sorted[0][1]]] : []
    return Array.from({ length: cap }, (_, index) => {
        const [a, b] = sorted[Math.round((index * (sorted.length - 1)) / (cap - 1))]
        return [a, b] as [number, number]
    })
}

// the same sign in both values (x·y > 0), a changed sign (x·y < 0), a zero
// in either (x = 0 or y = 0: a zero has no sign); by the signs, so two tiny
// values never count as a zero through an underflowing product
export function scatterSignCounts(pairs: ReadonlyArray<readonly [number, number]>): { sameSign: number; changedSign: number; zero: number } {
    let sameSign = 0
    let changedSign = 0
    let zero = 0
    for (const [x, y] of pairs) {
        if (x === 0 || y === 0) zero++
        else if ((x > 0) === (y > 0)) sameSign++
        else changedSign++
    }
    return { sameSign, changedSign, zero }
}

const SYMMETRIC_TICK_MANTISSAS = [1, 2, 2.5, 5]
const TICK_EPSILON = 1e-9

// The shared axis of equal axes with zero lines: -R … R with 0 a tick. R is
// the largest |value| rounded up to a nice step (1, 2, 2.5 or 5 times a
// power of ten), with one to three ticks per side; never 0 (no values, or
// every value 0: R = 1)
export function symmetricScatterAxis(values: readonly number[]): PresenterPlotAxis {
    const largest = values.reduce((max, value) => (isFiniteNumber(value) ? Math.max(max, Math.abs(value)) : max), 0)
    if (!(largest > 0)) return { domainMin: -1, domainMax: 1, ticks: [1, 0, -1] }
    const magnitude = Math.floor(Math.log10(largest))
    for (let exponent = magnitude - 2; exponent <= magnitude + 1; exponent++) {
        for (const mantissa of SYMMETRIC_TICK_MANTISSAS) {
            const step = mantissa * (10 ** exponent)
            const perSide = Math.max(1, Math.ceil((largest / step) - TICK_EPSILON))
            if (perSide <= 3) {
                const half = Number((perSide * step).toPrecision(12))
                const ticks = Array.from({ length: (perSide * 2) + 1 }, (_, index) => Number(((perSide - index) * step).toPrecision(12)))
                return { domainMin: -half, domainMax: half, ticks }
            }
        }
    }
    return { domainMin: -largest, domainMax: largest, ticks: [largest, 0, -largest] }
}

// The axes of a scatter. equalAxes + zeroLines: one axis -R … R
// (symmetricScatterAxis); equalAxes alone: one padded "tight" axis over x
// and y together (buildPresenterPlotAxis), so the diagonal runs corner to
// corner; otherwise two tight axes (with zeroLines each one reaches 0)
export function scatterAxes(points: ReadonlyArray<readonly [number, number]>, options: { equalAxes?: true; zeroLines?: true; value: PresenterValueSpec }): { x: PresenterPlotAxis; y: PresenterPlotAxis } {
    const xs = points.map((point) => point[0]).filter(isFiniteNumber)
    const ys = points.map((point) => point[1]).filter(isFiniteNumber)
    if (options.equalAxes && options.zeroLines) {
        const axis = symmetricScatterAxis([...xs, ...ys])
        return { x: axis, y: axis }
    }
    const tight = (values: number[]): PresenterPlotAxis => {
        const all = options.zeroLines ? [...values, 0] : values
        if (all.length === 0) return buildPresenterPlotAxis(0, 0, "tight", options.value)
        return buildPresenterPlotAxis(Math.min(...all), Math.max(...all), "tight", options.value)
    }
    if (options.equalAxes) {
        const axis = tight([...xs, ...ys])
        return { x: axis, y: axis }
    }
    return { x: tight(xs), y: tight(ys) }
}

// the decimals that show every tick exactly (0 to 2), or null for ticks
// that are not round (a padded tight axis): then the value's own format
export function scatterTickDecimals(ticks: readonly number[]): number | null {
    for (let decimals = 0; decimals <= 2; decimals++) {
        const factor = 10 ** decimals
        if (ticks.every((tick) => Math.abs((tick * factor) - Math.round(tick * factor)) < 1e-6)) return decimals
    }
    return null
}

export type ScatterMode = "plot" | "table" | "empty"

// what a scatter shows: the cloud from minForPlot persons, the anonymous
// pair table below it, the empty text while nobody has both values
export function scatterMode(scatter: Pick<PresenterScatter, "count" | "minForPlot">): ScatterMode {
    if (scatter.count <= 0) return "empty"
    return scatter.count >= scatter.minForPlot ? "plot" : "table"
}

// the projector's column groups of the pair table (the companion row is
// short and wide): one group up to three pairs, else up to three groups of
// equal size (the last may be shorter)
export function scatterColumnGroups<T>(rows: readonly T[]): T[][] {
    if (rows.length <= 3) return [rows.slice()]
    const count = Math.min(3, Math.ceil(rows.length / 3))
    const size = Math.ceil(rows.length / count)
    return Array.from({ length: count }, (_, index) => rows.slice(index * size, (index + 1) * size)).filter((group) => group.length > 0)
}

// The rows of the projector's figure box with a scatter companion (review
// fix, v0.18.0): equal while each half holds the conditions figure of the
// top row at its smallest drawing with 13 px text (ConditionsPlot's compact
// minimum of 110 px plus its card in the two-row size: border 2, padding
// 16, gap 8 and a title line of clamp(1rem, 2vmin, 1.5rem) at line height
// 1.5); in a shorter box the top row keeps that first, the scatter row at
// least SCATTER_ROW_MIN_SHARE of the room. In px, without the 1.2vmin gap.
export const SCATTER_ROW_MIN_SHARE = 0.38

export function scatterCompanionRows(height: number, viewportMin: number): { top: number; bottom: number } {
    const room = Math.max(0, height - (viewportMin * 0.012))
    const half = room / 2
    const title = Math.min(24, Math.max(16, viewportMin * 0.02))
    const mainMinimum = 110 + 2 + 16 + 8 + (title * 1.5)
    const top = half >= mainMinimum ? half : Math.min(mainMinimum, room * (1 - SCATTER_ROW_MIN_SHARE))
    return { top, bottom: room - top }
}

// The text column beside the projector's companion square (title · n, the
// axis names, the sign counts, the notes) fitted to the row's height
// (review fix, v0.18.0): first the sign counts on one line instead of
// three, then the text smaller in steps down to SCATTER_TEXT_FIT_MIN (each
// line keeps at least 12 px in PairScatter); what is still too tall is
// clipped by the card at its border (overflow), never drawn over it.
// tall(inline, scale): whether the column is taller than its room with the
// sign counts on one line (inline) and the text at that scale. The state
// measured last is the result.
export const SCATTER_TEXT_FIT_MIN = 0.75
const SCATTER_TEXT_FIT_STEP = 0.05

export interface ScatterTextFit {
    inline: boolean
    scale: number
    overflow: boolean
}

export function fitScatterText(tall: (inline: boolean, scale: number) => boolean): ScatterTextFit {
    if (!tall(false, 1)) return { inline: false, scale: 1, overflow: false }
    if (!tall(true, 1)) return { inline: true, scale: 1, overflow: false }
    let scale = 1
    while (scale > SCATTER_TEXT_FIT_MIN) {
        scale = Math.max(SCATTER_TEXT_FIT_MIN, Math.round((scale - SCATTER_TEXT_FIT_STEP) * 100) / 100)
        if (!tall(true, scale)) return { inline: true, scale, overflow: false }
    }
    return { inline: true, scale: SCATTER_TEXT_FIT_MIN, overflow: true }
}

// A task's scatter over the counted runs: null when nobody has both values
// and the task does not keep it empty (keepEmpty over the counted runs)
export function buildScatterSnapshot(definition: PresenterScatterDefinition, summaries: ReadonlyArray<Record<string, unknown>>): PresenterScatter | null {
    const rows = definition.qualifies ? summaries.filter(definition.qualifies) : summaries
    const pairs = scatterPairs(rows, definition.x.getValue, definition.y.getValue)
    const count = pairs.length
    if (count === 0 && !definition.keepEmpty?.([...summaries])) return null
    const minForPlot = isFiniteNumber(definition.minForPlot) && definition.minForPlot >= 1 ? Math.floor(definition.minForPlot) : DEFAULT_SCATTER_MIN_FOR_PLOT
    const signs = scatterSignCounts(pairs)
    return {
        id: definition.id,
        title: definition.title,
        ...(definition.titleKey ? { titleKey: definition.titleKey } : {}),
        ...(definition.descriptionKey ? { descriptionKey: definition.descriptionKey } : {}),
        xLabel: definition.x.label,
        ...(definition.x.labelKey ? { xLabelKey: definition.x.labelKey } : {}),
        yLabel: definition.y.label,
        ...(definition.y.labelKey ? { yLabelKey: definition.y.labelKey } : {}),
        value: definition.value,
        ...(definition.equalAxes ? { equalAxes: true as const } : {}),
        ...(definition.zeroLines ? { zeroLines: true as const } : {}),
        ...(definition.diagonal ? { diagonal: true as const } : {}),
        minForPlot,
        points: scatterSample(pairs),
        ...(count > MAX_SCATTER_POINTS ? { sampled: true as const } : {}),
        count,
        ...signs,
        ...(definition.belowMinKey ? { belowMinKey: definition.belowMinKey } : {}),
        ...(count === 0 && definition.emptyKey ? { emptyKey: definition.emptyKey } : {}),
        ...(definition.disclosure ? { disclosure: { ...definition.disclosure } } : {})
    }
}

// The figure ids of a definition that cannot work: an id used twice across
// the further figures and the scatters (the dashboard's grouping and the
// projector's companion find a figure by its id), and a projector companion
// that names neither a further figure without a disclosure nor a scatter.
// Empty while everything is in order. Not run on the registry by itself:
// a task with scatters or a companion calls it in its own test, and
// tests/presenterScatter.test.ts runs it over every registered task once
// Lane P's getPresenterDefinition is there (before that, over the tasks
// with a companion today)
export function presenterFigureIdProblems(definition: {
    supplementary?: ReadonlyArray<{ id: string; disclosure?: unknown }>
    scatters?: ReadonlyArray<{ id: string }>
    projectorCompanion?: string
}): string[] {
    const problems: string[] = []
    const seen = new Set<string>()
    for (const id of [...(definition.supplementary ?? []).map((item) => item.id), ...(definition.scatters ?? []).map((item) => item.id)]) {
        if (seen.has(id)) problems.push(`duplicate figure id ${id}`)
        seen.add(id)
    }
    const companion = definition.projectorCompanion
    if (companion !== undefined) {
        const supplementary = (definition.supplementary ?? []).some((item) => item.id === companion && !item.disclosure)
        const scatter = (definition.scatters ?? []).some((item) => item.id === companion)
        if (!supplementary && !scatter) problems.push(`projector companion ${companion} names no further figure without a disclosure and no scatter`)
    }
    return problems
}
