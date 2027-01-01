"use client"

// Per-condition class means + 95% CIs as an SVG point/line plot. Extracted
// from the instructor dashboard so the public rankings compare page can render
// the same plot from a published presenter snapshot.

import { useCallback, useId, useMemo, useState, useSyncExternalStore } from "react"
import { useLocale, useTranslations } from "next-intl"

import {
    axisTitleReferenceClearance,
    buildPresenterPlotAxis,
    fittedLineSlopeSpec,
    formatPresenterNumber,
    hasPresenterInterval,
    individualsWidenAxis,
    joinPresenterUnit,
    plotGroupIndices,
    presenterFittedLineLayout,
    presenterTickLabels,
    type InstructorPresenterPlot,
    type PresenterFittedLine,
    type PresenterValueSpec
} from "@/lib/tasks/instructorPresenter"
import { getSeriesCountsToShow } from "@/lib/presenterPlotCounts"
import { hasCjk, labelChars, wrapCjkLabel } from "@/lib/cjkLabel"
import { bandLabelRow, bandSpan, dashArray, DEFAULT_MARKER, markerTopReach, overlayGroupOffset, overlayLayoutOf, overlayLegendEntries, overlayOffsetStep, overlaySlotX, type OverlayLegendEntry } from "@/lib/presenterOverlay"
import { axisTickLabelGrid } from "@/lib/projectorLayout"
import type { PresenterLineStyle, PresenterMarker } from "@/lib/tasks/instructorPresenter"
import { cn } from "@/lib/utils"

// A message by key when the catalog has it, else the fallback. The check
// comes first: in production a missing key does not throw, it logs an error
// and returns the key path, which would then be shown as text.
// values (Batch 11): the parameters of the message ({version}); without them the call is the one it always was
export function translateMaybe(translate: ReturnType<typeof useTranslations>, key: string | undefined, fallback: string, values?: Readonly<Record<string, string>>) {
    if (!key) return fallback

    try {
        if (typeof translate.has === "function" && !translate.has(key as never)) return fallback
        return values ? translate(key as never, values as never) : translate(key as never)
    } catch {
        return fallback
    }
}

// translate: the root translator, for a unit with a message key (percentage
// points); without it the English unitLabel is shown
export function getMetricUnit(spec: PresenterValueSpec, translate?: ReturnType<typeof useTranslations>) {
    if (spec.unitLabelKey && translate) return translateMaybe(translate, spec.unitLabelKey, spec.unitLabel ?? "")
    if (spec.unitLabel) return spec.unitLabel
    if (spec.format === "ms") return "ms"
    if (spec.format === "percent") return "%"
    return ""
}

// the format rules live in instructorPresenter.ts (unit-tested there);
// locale: the language of the page (useLocale()): the decimal comma and
// the thousands separators in German (v0.21.0: every rendered number gets
// it; without it the English notation). A negative number has a real minus
// sign in both languages
export function formatMetricNumber(value: number, spec: PresenterValueSpec, locale?: string) {
    return formatPresenterNumber(value, spec, locale)
}

// the number with its unit after a no-break space; degrees follow the
// number without a space (v0.16.2: "+23.4°")
export function formatMetricValue(value: number, spec: PresenterValueSpec, translate?: ReturnType<typeof useTranslations>, locale?: string) {
    return joinPresenterUnit(formatMetricNumber(value, spec, locale), getMetricUnit(spec, translate))
}

function getAxisLabel(spec: PresenterValueSpec, t: ReturnType<typeof useTranslations>) {
    if (spec.axisLabelKey) return t(spec.axisLabelKey as never)
    if (spec.format === "ms") return t("axes.ms")
    if (spec.format === "percent") return t("axes.percent")
    if (spec.format === "count") return t("axes.count")

    const unit = getMetricUnit(spec)
    return unit
        ? t("axes.numberWithUnit", { unit })
        : t("axes.number")
}

interface PlotGeometry {
    width: number
    height: number
    margin: { top: number; right: number; bottom: number; left: number }
    tickFont: number
    labelFont: number
    // distance of the tick text from the plot's left edge / its baseline shift
    tickGap: number
    tickBaselineShift: number
    // baseline of the condition labels below the x-axis / of the axis label
    labelOffset: number
    // baseline of the "n = k" line under a condition label (only drawn when
    // the conditions' n differ)
    countOffset: number
    axisLabelY: number
    pointRadius: number
    ciStroke: number
    lineStroke: number
    capHalf: number
}

// Dashboard and compare page: fixed coordinate system that scales with the
// card's width. These are the values the plot has always used.
const DEFAULT_GEOMETRY: PlotGeometry = {
    width: 820,
    height: 360,
    margin: { top: 24, right: 24, bottom: 72, left: 84 },
    tickFont: 12,
    labelFont: 14,
    tickGap: 12,
    tickBaselineShift: 4,
    labelOffset: 32,
    // fits the 72 px bottom margin as it is, so the layout never changes
    countOffset: 48,
    axisLabelY: 20,
    pointRadius: 9,
    ciStroke: 3,
    lineStroke: 4,
    capHalf: 10
}

const clamp = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value))

// v0.16.7: the runs [first, last] of neighbouring series marked as one
// person's value
function runsOfSingleSeries(series: ReadonlyArray<{ singleObservation?: boolean }>): Array<[number, number]> {
    const runs: Array<[number, number]> = []
    series.forEach((item, index) => {
        if (item.singleObservation !== true) return
        const last = runs[runs.length - 1]
        if (last && last[1] === index - 1) last[1] = index
        else runs.push([index, index])
    })
    return runs
}

// v0.16.5: the labels of reference lines stand in a column right of the
// plot area, at the height of their line, word-wrapped to this many
// characters per line, so they never cover a point or a line
const REFERENCE_LABEL_CHARS = 22
// ~0.55 em per character of the medium UI font
const REFERENCE_CHAR_EM = 0.55

// v0.21.0: the fitted class line's dash (dash-dot), apart from the
// reference lines' even dashes; its caption's swatch draws the same. The
// dashboard's figure scales with its card (to about 0.4 on a phone), so
// there the line keeps its width and dash on screen (non-scaling stroke)
const FITTED_DASH = "10 5 2 5"
const FITTED_SCREEN_STROKE = 2.5

// the stroke of a dashed reference line (and of the fitted class line)
function referenceStrokeWidth(g: Pick<PlotGeometry, "ciStroke">): number {
    return Math.max(2, g.ciStroke * 0.7)
}

export function wrapReferenceLabel(text: string, maxChars: number = REFERENCE_LABEL_CHARS): string[] {
    if (hasCjk(text)) return wrapCjkLabel(text, maxChars, REFERENCE_CHAR_EM)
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

// the width of the label column for wrapped labels of this many characters
function referenceColumnWidth(longestChars: number, font: number): number {
    return longestChars > 0 ? Math.round((longestChars * font * REFERENCE_CHAR_EM) + (font * 0.8)) : 0
}

export interface FillBox {
    width: number
    height: number
    // min(viewport width, viewport height): font sizes follow the screen the
    // room is looking at, like every other projector element (vmin units)
    viewportMin: number
}

// the projector's text sizes in px for a screen: the tick and axis text and
// the wanted size of the category labels (v0.16.9: shared with the
// subgroup figure, which stands beside this one)
export function fillFontSizes(viewportMin: number): { tickFont: number; labelFont: number } {
    const vmin = viewportMin / 100
    return { tickFont: clamp(15, 2.1 * vmin, 30), labelFont: clamp(17, 2.5 * vmin, 36) }
}

// v0.17.0: the room-sized text of a figure in one of two rows of the
// projector's figure box, smaller by the scale but never under 13/14 px
export function scaledFillFontSizes(viewportMin: number, scale = 1): { tickFont: number; labelFont: number } {
    const sizes = fillFontSizes(viewportMin)
    if (scale === 1) return sizes
    return { tickFont: Math.max(13, sizes.tickFont * scale), labelFont: Math.max(14, sizes.labelFont * scale) }
}

// Projector: the coordinate system IS the measured pixel box (scale 1), so
// font sizes are real pixels chosen for a room. The former fixed 820x360
// viewBox was scaled down by the available height, which left ~10 px axis
// text on a 1280x800 beamer.
// fontScale (v0.17.0): below 1 for a figure that shares the projector's
// figure box with a second row (the hero-dots strip or the companion
// figure), with a floor that stays readable
// bandLabelEms (v0.18.0): the plot width, in tick-font ems, that the band
// labels need to stand on one line (0 without bands: nothing changes)
function buildFillGeometry(box: FillBox, seriesCount: number, longestLabelChars: number, longestTickChars: number, showCounts: boolean, referenceChars = 0, fontScale = 1, bandLabelEms = 0): PlotGeometry {
    const { tickFont, labelFont: wantedLabelFont } = scaledFillFontSizes(box.viewportMin, fontScale)
    const tickGap = tickFont * 0.7
    // a figure in one of two rows (fontScale below 1) is short: tighter rows
    const compact = fontScale < 1
    const height = Math.max(box.height, compact ? 110 : 140)
    const left = Math.round(tickGap + (longestTickChars * tickFont * 0.62) + (tickFont * 0.4))
    // v0.16.5: the label column of reference lines takes its room before the bands are set
    const right = Math.round(tickFont * 1.2) + referenceColumnWidth(referenceChars, tickFont)
    // ~0.6 em per character for the semibold UI font
    const labelWidthPerEm = Math.max(longestLabelChars * 0.6, 1)
    // a very wide card would push two conditions far apart (focus group 1:
    // "spaced too far apart"): cap the drawing width, the SVG centres itself.
    // Long condition labels may claim more of the card before they shrink.
    const widthForLabels = left + right + (seriesCount * labelWidthPerEm * wantedLabelFont)
    // v0.18.0: band labels may claim more of the card before they wrap
    const widthForBands = bandLabelEms > 0 ? left + right + (bandLabelEms * tickFont) : 0
    const width = Math.max(260, Math.min(box.width, Math.max(height * 2.4, seriesCount * 170, widthForLabels, widthForBands)))
    const band = (width - left - right) / Math.max(seriesCount, 1)
    // condition labels shrink only as far as needed to fit their band
    const labelFont = clamp(12, Math.min(wantedLabelFont, band / labelWidthPerEm), 36)

    return {
        width,
        height,
        // the "n = k" line takes its own row under the labels
        margin: compact
            ? { top: Math.round(tickFont * 1.5), right, bottom: Math.round((labelFont * 1.8) + (showCounts ? tickFont * 1.4 : 0)), left }
            : { top: Math.round(tickFont * 2), right, bottom: Math.round((labelFont * 2.2) + (showCounts ? tickFont * 1.5 : 0)), left },
        tickFont,
        labelFont,
        tickGap,
        tickBaselineShift: tickFont * 0.34,
        labelOffset: labelFont * (compact ? 1.3 : 1.45),
        countOffset: (labelFont * (compact ? 1.3 : 1.45)) + (tickFont * (compact ? 1.2 : 1.3)),
        axisLabelY: tickFont * (compact ? 1 : 1.1),
        pointRadius: clamp(8, tickFont * 0.6, 16),
        ciStroke: clamp(3, tickFont * 0.2, 6),
        lineStroke: clamp(4, tickFont * 0.26, 8),
        capHalf: clamp(10, tickFont * 0.7, 20)
    }
}

// Pixel size of the box the figure may use, read as an external store: React
// re-reads the snapshot right after the commit, so the first measurement does
// not wait for a ResizeObserver callback (which only fires with a rendered
// frame) and the figure is there in the first paint. Later size changes come
// in through the observer and the window resize event.
// The element lives in state (callback ref), not in a ref object: the measured
// box is absent while the "no metric" note is shown, and its later arrival has
// to re-create the subscription — otherwise the figure would stay blank when
// the first data comes in with the projector already open.
export function useFillBox(enabled: boolean) {
    const [element, setElement] = useState<HTMLDivElement | null>(null)

    const subscribe = useCallback((onChange: () => void) => {
        if (!enabled || !element) return () => {}

        window.addEventListener("resize", onChange)
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onChange)
        observer?.observe(element)
        return () => {
            window.removeEventListener("resize", onChange)
            observer?.disconnect()
        }
    }, [enabled, element])

    // a primitive snapshot keeps the store referentially stable between reads
    const getSnapshot = useCallback(() => {
        if (!enabled || !element) return ""

        const rect = element.getBoundingClientRect()
        return `${Math.round(rect.width)}x${Math.round(rect.height)}x${Math.min(window.innerWidth, window.innerHeight)}`
    }, [enabled, element])

    const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "")

    const box = useMemo<FillBox | null>(() => {
        const [width, height, viewportMin] = snapshot.split("x").map(Number)
        return width > 0 && height > 0 && viewportMin > 0 ? { width, height, viewportMin } : null
    }, [snapshot])

    return { ref: setElement, box }
}

// v0.18.0 (Lane P): a mean marker. The default (a filled circle of the
// point radius) is the element every figure has always drawn; a square is
// 1.8 radii wide, a triangle (point up, centred on its centroid) 2.2 radii;
// an open marker is the card colour inside a primary stroke whose outer edge
// matches the filled shape (the same visual weight). The hook
// data-plot-marker="<shape>-<fill>" marks the drawn mean markers only; a
// legend swatch's marker carries data-plot-legend-swatch instead, so a
// query for the hook counts the figure's points
function MeanMarker({ marker, x, y, radius, stroke, swatch = false }: { marker: PresenterMarker; x: number; y: number; radius: number; stroke: number; swatch?: boolean }) {
    const open = marker.fill === "open"
    const hookValue = `${marker.shape}-${open ? "open" : "filled"}`
    const hook = swatch ? { "data-plot-legend-swatch": hookValue } : { "data-plot-marker": hookValue }
    const paint = open
        ? { fill: "hsl(var(--card))", stroke: "hsl(var(--primary))", strokeWidth: stroke }
        : { fill: "hsl(var(--primary))" }
    if (marker.shape === "square") {
        const half = (radius * 0.9) - (open ? stroke / 2 : 0)
        return <rect x={x - half} y={y - half} width={half * 2} height={half * 2} {...paint} {...hook} />
    }
    if (marker.shape === "triangle") {
        const side = (radius * 2.2) - (open ? Math.sqrt(3) * stroke : 0)
        const h = side * (Math.sqrt(3) / 2)
        const points = [[x, y - (h * 2 / 3)], [x - (side / 2), y + (h / 3)], [x + (side / 2), y + (h / 3)]]
        return <polygon points={points.map(([px, py]) => `${px},${py}`).join(" ")} {...paint} {...hook} />
    }
    if (open) return <circle cx={x} cy={y} r={radius - (stroke / 2)} {...paint} {...hook} />
    return <circle cx={x} cy={y} r={radius} fill="hsl(var(--primary))" {...hook} />
}

// v0.18.0 (Lane P): the legend's 40 x 14 swatch: the line in its dash with
// the marker in the middle (a marker entry: the marker only). The marker
// fills most of the swatch's height (radius 6 of 7), so its shape reads at a
// distance; on the projector the swatch grows with the legend text but
// never below 40 x 14 px
function LegendSwatch({ lineStyle, marker, fill }: { lineStyle?: PresenterLineStyle; marker: PresenterMarker; fill: boolean }) {
    return (
        <svg width={40} height={14} viewBox="0 0 40 14" aria-hidden="true" className="shrink-0 overflow-visible" style={fill ? { width: "max(40px, 2.6em)", height: "max(14px, 0.91em)" } : undefined}>
            {lineStyle && <line x1={3} x2={37} y1={7} y2={7} stroke="hsl(var(--primary))" strokeWidth={2.5} strokeLinecap="round" strokeDasharray={dashArray(lineStyle, 2.5)} />}
            <MeanMarker marker={marker} x={20} y={7} radius={6} stroke={1.8} swatch />
        </svg>
    )
}

// the legend's text in fill mode: room-sized, smaller by the fill scale in
// a two-row box, never under 13 px
function legendFontSize(fillScale: number): string {
    const base = "clamp(0.85rem, 1.9vmin, 1.35rem)"
    return fillScale === 1 ? base : `max(13px, calc(${base} * ${fillScale}))`
}

// v0.18.0 (Lane P): the legend row between the title block and the figure:
// per overlay group its line, label and n; the special marker's entry
function PlotLegend({ entries, fill, fillScale }: { entries: OverlayLegendEntry[]; fill: boolean; fillScale: number }) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const translate = useTranslations()
    return (
        <ul
            aria-label={t("plotLegend")}
            data-plot-legend=""
            className={fill
                ? "keep-ltr flex min-w-0 max-w-full flex-wrap items-center gap-x-[2.4vmin] gap-y-[0.3vmin] leading-snug text-foreground"
                : "keep-ltr mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-foreground"}
            style={fill ? { fontSize: legendFontSize(fillScale) } : undefined}
        >
            {entries.map((entry) => (
                <li
                    key={`${entry.kind}_${entry.id}`}
                    className="flex min-w-0 items-center gap-[0.5em]"
                    data-plot-legend-entry={entry.kind === "group" ? entry.id : undefined}
                    data-plot-legend-marker={entry.kind === "marker" ? "" : undefined}
                >
                    <LegendSwatch lineStyle={entry.kind === "group" ? entry.lineStyle : undefined} marker={entry.marker} fill={fill} />
                    <span className="font-medium">{translateMaybe(translate, entry.labelKey, entry.label)}</span>
                    {entry.count && (
                        <span className="whitespace-nowrap tabular-nums text-muted-foreground">
                            {entry.count.min === entry.count.max
                                ? t("seriesCount", { count: entry.count.min })
                                : t("seriesCountRange", { min: entry.count.min, max: entry.count.max })}
                        </span>
                    )}
                </li>
            ))}
        </ul>
    )
}

// v0.21.0: the fitted line's caption ("Fitted line: 2.63 ms per degree")
// with a swatch in the line's dash; on the projector in the title row
function FittedLineCaption({ text, fill, fillScale }: { text: string; fill: boolean; fillScale: number }) {
    return (
        <p
            className={fill ? "flex min-w-0 items-center gap-[0.5em] leading-snug text-muted-foreground" : "flex items-center gap-2 text-sm text-muted-foreground"}
            style={fill ? { fontSize: legendFontSize(fillScale) } : undefined}
            data-plot-fitted-caption=""
        >
            <svg width={40} height={14} viewBox="0 0 40 14" aria-hidden="true" className="shrink-0 overflow-visible" style={fill ? { width: "max(40px, 2.6em)", height: "max(14px, 0.91em)" } : undefined}>
                <line x1={3} x2={37} y1={7} y2={7} stroke="hsl(var(--muted-foreground))" strokeWidth={2.5} strokeLinecap="round" strokeDasharray="7 3.5 1.4 3.5" className="forced-colors:stroke-[CanvasText]" />
            </svg>
            <span>{text}</span>
        </p>
    )
}

export function ConditionsPlot({
    plot,
    title,
    description,
    sharedExtent,
    fill = false,
    showIndividuals = false,
    fillScale = 1,
    fittedLine
}: {
    plot: InstructorPresenterPlot
    // optional overrides; the dashboard uses the default presenter copy
    title?: string
    description?: string
    // raw joint value extent (e.g. CI bounds pooled across two compared
    // publications); padding and domain rules still apply, so paired plots
    // share one y-axis and effect sizes stay visually comparable
    sharedExtent?: { min: number; max: number } | null
    // projector mode: the figure fills the box its container offers (no inner
    // scroll area, always fully visible) and uses room-sized text
    fill?: boolean
    // v0.16.2: draw every person's two values (plot.individuals) as faint
    // lines under the class means; only the dashboard and the projector
    // pass it, never the compare page
    showIndividuals?: boolean
    // v0.17.0, projector only: the text scale of a figure that shares the
    // figure box with a second row (1: the figure has the box alone)
    fillScale?: number
    // v0.21.0: the fitted class line of the task's main figure, from its
    // definition (getPresenterDefinition(task)?.plot?.fittedLine); the
    // dashboard, the projector and the compare page pass it for the main
    // figure only. It is never part of the snapshot, so nothing of it is
    // published; a figure that does not qualify ignores it
    fittedLine?: PresenterFittedLine | null
}) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const translate = useTranslations()
    const locale = useLocale()
    // the clip path of the fitted line, unique per figure on the page
    const clipId = `plot-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
    const { ref: fillRef, box: fillBox } = useFillBox(fill)
    const series = plot.series
    const availableSeries = series.filter((item) => item.metric)
    // no series with two values: no whiskers, so the title names no interval
    const showsInterval = availableSeries.some((item) => hasPresenterInterval(item.metric))

    if (availableSeries.length === 0) {
        return (
            <div
                className={fill
                    ? "flex h-full items-center justify-center rounded-3xl border border-border/80 bg-card p-6 text-center text-[clamp(1rem,2.4vmin,1.75rem)] text-muted-foreground"
                    : "rounded-3xl border border-border/80 bg-card p-6 text-sm text-muted-foreground"}
            >
                {t("noMetric")}
            </div>
        )
    }

    // v0.16.5: labelled reference lines (always inside the axis) and a
    // title under the categories
    const references = plot.references ?? []
    // one person's values (v0.16.2): the line is that person's, titled and
    // described as a single observation, never as class means
    const singleObservation = plot.singleObservation === true
    // the individual lines (v0.16.2), only where they are drawn; v0.17.0:
    // rows over any number of series (one entry per series)
    const individualRows = !singleObservation && showIndividuals && plot.individuals ? plot.individuals.filter((row) => row.length === series.length) : []
    const individuals = individualRows.length > 0 ? individualRows : null
    // v0.17.0: a plot whose axis follows its data (not a fixed range, a
    // scale or 0-100 %) keeps every drawn individual value inside it
    const individualValues = individuals && individualsWidenAxis(plot.domain)
        ? individuals.flatMap((row) => row.filter((value): value is number => typeof value === "number" && Number.isFinite(value)))
        : []
    const values = [...availableSeries.flatMap((item) => [item.metric!.ciLow, item.metric!.ciHigh]), ...references.map((reference) => reference.value).filter((value) => Number.isFinite(value)), ...individualValues]
    const xAxisTitle = plot.xAxisLabel ? translateMaybe(translate, plot.xAxisLabelKey, plot.xAxisLabel) : null
    const referenceTexts = references.map((reference) => wrapReferenceLabel(translateMaybe(translate, reference.labelKey, reference.label)))
    const referenceChars = Math.max(0, ...referenceTexts.flat().map((line) => labelChars(line, REFERENCE_CHAR_EM)))
    // own CI bounds stay included so a stale/partial shared extent can widen
    // the domain but never clip this plot's data
    const rawMin = sharedExtent ? Math.min(sharedExtent.min, ...values) : Math.min(...values)
    const rawMax = sharedExtent ? Math.max(sharedExtent.max, ...values) : Math.max(...values)
    // padding and domain rules; count plots get whole-number (or opt-in
    // decimal) ticks, so every label sits at the value it names; a fixed
    // range (v0.16.2) is the same for every class and both device groups
    const { domainMin, domainMax, ticks } = buildPresenterPlotAxis(rawMin, rawMax, plot.domain, plot.value, plot.range)
    // v0.21.0: in the page's notation ("30,0" in German) with a real minus sign
    const tickLabels = presenterTickLabels(ticks, plot.value, locale)
    const seriesLabels = series.map((item) => translateMaybe(translate, item.labelKey, item.label))
    // v0.18.0 (Lane P): an overlay draws its groups over the same category
    // slots (null: the groups side by side, as every figure before)
    const overlay = overlayLayoutOf(plot)
    const categoryLabels = overlay ? overlay.categories.map((category) => translateMaybe(translate, category.labelKey, category.label)) : []
    // the mean marker of a series: its own, in an overlay its group's, else
    // the filled circle
    const markerOfSeries = (index: number) => series[index].marker ?? (overlay ? overlay.styles[overlay.groupOf[index]].marker : DEFAULT_MARKER)
    // n per condition, only when it differs between conditions (always for
    // the groups of a between-subjects session); an overlay names its n in
    // the legend instead
    const seriesCounts = overlay ? null : plot.showCounts ? series.map((item) => item.metric?.count ?? 0) : getSeriesCountsToShow(series)

    // series grouped by measure (v0.16.1): the group of every series (in
    // the order of the series), a gap between two groups, a label row
    const groups = plot.groups && plot.groups.length > 0 ? plot.groups : null
    // the groups set side by side (not those of an overlay)
    const sideGroups = overlay ? null : groups
    const groupOfSeries = series.map((item) => groups ? groups.findIndex((group) => group.seriesIds.includes(item.id)) : -1)
    const groupLabels = groups ? groups.map((group) => translateMaybe(translate, group.labelKey, group.label)) : []
    // v0.17.0: a person's line runs within each plot group (the whole plot
    // without groups); a group of one series gets a dot; v0.18.0: in an
    // overlay along its group's slots
    const individualBlocks = individuals ? overlay ? overlay.members : plotGroupIndices(series.map((item) => item.id), groups ?? undefined) : []
    // v0.18.0 (Lane P): the legend (the overlay's groups, the special
    // marker), the bands over the slots (an overlay's, or one per series of
    // a plot without groups) and their labels
    const legendEntries = overlayLegendEntries(plot, plot.showCounts === true)
    const bandSlots = overlay ? overlay.slots : groups ? 0 : series.length
    const bands = bandSlots > 0 && plot.bands
        ? plot.bands.filter((band) => Number.isInteger(band.fromIndex) && Number.isInteger(band.toIndex) && band.fromIndex >= 0 && band.fromIndex <= band.toIndex && band.toIndex < bandSlots)
        : []
    const bandLabels = bands.map((band) => translateMaybe(translate, band.labelKey, band.label))
    // the plot width (in tick-font ems) at which every band label stands on one line
    const bandLabelEms = bands.length > 0
        ? Math.max(...bands.map((band, index) => ((labelChars(bandLabels[index], 0.62) * 0.62) / 0.92) * (bandSlots / (band.toIndex - band.fromIndex + 1))))
        : 0
    const overlayAria = overlay
        ? [
            t("plotOverlayAria", { lines: groupLabels.join(", "), categories: categoryLabels.join(", ") }),
            ...(bands.length > 0 ? [t("plotBandsAria", { bands: bandLabels.join(", ") })] : [])
        ].join(". ")
        : null
    // v0.26 (A11Y-10): without an overlay the figure is one image named by its
    // title and each condition's mean and n, as GroupDotPlot does (the
    // conditions of a group under the group's label). "label: value" is the
    // shared message of labelText.ts (LABEL_VALUE_KEY), so the colon is the
    // page language's
    const labelValue = (label: string, value: string) => translateMaybe(translate, "pages.instructorSession.labelValue", `${label}: ${value}`, { label, value })
    const seriesAria = (index: number) => {
        const metric = series[index].metric
        if (!metric) return `${seriesLabels[index]} –`
        const value = `${seriesLabels[index]} ${formatMetricValue(metric.mean, plot.value, translate, locale)}`
        return singleObservation ? value : `${value} (${t("seriesCount", { count: metric.count })})`
    }
    const valuesAria = overlay
        ? null
        : labelValue(
            title ?? (plot.title ? translateMaybe(translate, plot.titleKey, plot.title) : t(singleObservation ? "plotTitleSingleObservation" : showsInterval ? "plotTitle" : "plotTitleNoInterval")),
            groups
                ? [
                    ...groups.map((_, groupIndex) => labelValue(groupLabels[groupIndex], series.flatMap((__, index) => (groupOfSeries[index] === groupIndex ? [seriesAria(index)] : [])).join(", "))),
                    ...series.flatMap((_, index) => (groupOfSeries[index] === -1 ? [seriesAria(index)] : []))
                ].join("; ")
                : series.map((_, index) => seriesAria(index)).join(", ")
        )
    // v0.16.7: the runs of neighbouring series that hold one person's value
    // beside class means (DRM's two theme-word bars): one "single
    // observation" line under their counts
    const singleRuns = seriesCounts ? runsOfSingleSeries(series) : []

    // v0.21.0: the fitted class line (plot.fittedLine) over a numeric domain
    // of at least three series, in the reference lines' muted colour, with
    // its slope in the plot's unit per x-unit as a caption; a figure that
    // does not qualify (presenterFittedLineLayout) shows nothing of it
    const fittedOption = fittedLine ?? null
    const fitted = fittedOption && !singleObservation ? presenterFittedLineLayout(plot, fittedOption) : null
    const fittedCaption = fitted && fittedOption
        ? (() => {
            const slope = joinPresenterUnit(formatPresenterNumber(fitted.line.slope, fittedLineSlopeSpec(plot.value, fittedOption), locale), getMetricUnit(plot.value, translate))
            return typeof fittedOption === "object"
                ? t("fittedLine", { slope, unit: translateMaybe(translate, fittedOption.perLabelKey, fittedOption.perLabel) })
                : t("fittedLineSlope", { slope })
        })()
        : null

    // fill mode draws nothing until the box is measured (right after mount)
    const baseGeometry = !fill
        ? DEFAULT_GEOMETRY
        : fillBox
            ? buildFillGeometry(
                fillBox,
                // v0.18.0: an overlay counts its category slots
                overlay ? overlay.slots : series.length,
                Math.max(...(overlay ? categoryLabels : seriesLabels).map((label) => labelChars(label, 0.6))),
                Math.max(...tickLabels.map((label) => label.length)),
                seriesCounts !== null,
                referenceChars,
                fillScale,
                bandLabelEms
            )
            : null
    // a grouped plot takes one more row under the labels for the group
    // names, a plot with an x-axis title one for the title (v0.16.5)
    const singleRow = singleRuns.length > 0 && baseGeometry ? Math.round(baseGeometry.tickFont * 1.4) : 0
    // v0.17.0: a figure in one of two rows of the projector's box keeps its rows tight
    const compactFill = fill && fillScale < 1
    const extraRows = (sideGroups ? Math.round(baseGeometry ? baseGeometry.labelFont * 1.9 : 0) : 0) + (xAxisTitle && baseGeometry ? Math.round(baseGeometry.tickFont * (compactFill ? 1.75 : 2)) : 0) + singleRow
    // the label column of the reference lines (the fill geometry has it already)
    const extraRight = !fill && baseGeometry ? referenceColumnWidth(referenceChars, baseGeometry.tickFont) : 0
    const widenedGeometry = baseGeometry && (extraRows > 0 || extraRight > 0)
        ? { ...baseGeometry, margin: { ...baseGeometry.margin, bottom: baseGeometry.margin.bottom + extraRows, right: baseGeometry.margin.right + extraRight } }
        : baseGeometry
    // v0.18.0 (Lane P): the band labels take their own row between the axis
    // title and the plot area, all in one font (the tick font, shrinking to
    // 0.75 of it; on the projector never under 13 px in the figure's own
    // units, which a figure scaled into a short box renders smaller, like its
    // ticks), fitted into their bands (at most two lines; on the projector a
    // third line at the floor before a label is cut, since its tooltip is of
    // no use to a room; else cut with an ellipsis inside the band); the plot
    // area starts under them by the reach of the tallest drawn marker and
    // half a whisker, so a mean at the top of the axis never touches a label
    const bandLabelLayout = bands.length > 0 && widenedGeometry
        ? (() => {
            const g = widenedGeometry
            const plotWidth = g.width - g.margin.left - g.margin.right
            const spans = bands.map((band) => bandSpan(band, bandSlots, g.margin.left, plotWidth))
            const reach = Math.max(0, ...series.map((item, index) => (item.metric ? markerTopReach(markerOfSeries(index), g.pointRadius) : 0)))
            const row = bandLabelRow(bandLabels, spans.map((span) => span.width * 0.92), {
                tickFont: g.tickFont,
                minFont: fill ? Math.max(13, g.tickFont * 0.75) : g.tickFont * 0.75,
                marginTop: g.margin.top,
                axisTitleBaseline: g.axisLabelY,
                clearance: reach + Math.max(2, g.ciStroke / 2),
                // a figure in one of two rows of the projector's box keeps the row tight
                compact: compactFill,
                ...(fill ? { fallbackLines: 3 } : {})
            })
            return { ...row, fitted: bands.map((band, index) => ({ band, span: spans[index], text: bandLabels[index], ...row.labels[index] })) }
        })()
        : null
    const bandGeometry = widenedGeometry && bandLabelLayout
        ? { ...widenedGeometry, margin: { ...widenedGeometry.margin, top: Math.max(widenedGeometry.margin.top, bandLabelLayout.plotTop) } }
        : widenedGeometry
    // v0.21.0: a dashed reference line at the top of the axis (a fixed
    // range's limit) keeps clear of the axis title above it: the plot area
    // starts lower by what the line lacks (axisTitleReferenceClearance);
    // a line further down changes nothing. The plot area's floor (below)
    // counts, so an area that would invert is measured at its floor height
    const titleClearance = bandGeometry && references.length > 0 && domainMax > domainMin
        ? axisTitleReferenceClearance({
            marginTop: bandGeometry.margin.top,
            plotHeight: bandGeometry.height - bandGeometry.margin.top - bandGeometry.margin.bottom,
            minPlotHeight: Math.round(bandGeometry.tickFont * 4),
            axisTitleBaseline: bandGeometry.axisLabelY,
            tickFont: bandGeometry.tickFont,
            strokeWidth: referenceStrokeWidth(bandGeometry),
            referenceRatios: references.map((reference) => (reference.value - domainMin) / (domainMax - domainMin))
        })
        : 0
    const grownGeometry = bandGeometry && titleClearance > 0
        ? { ...bandGeometry, margin: { ...bandGeometry.margin, top: bandGeometry.margin.top + titleClearance } }
        : bandGeometry
    // v0.17.10: the plot area never vanishes or inverts. The projector's device
    // columns at 720p can leave less room than the label rows below the axis
    // take, which drew the axis upside down; now the drawing grows to at least
    // four tick heights of plot and the SVG scales to fit its box.
    const minPlotHeight = grownGeometry ? Math.round(grownGeometry.tickFont * 4) : 0
    const geometry = grownGeometry && grownGeometry.height - grownGeometry.margin.top - grownGeometry.margin.bottom < minPlotHeight
        ? { ...grownGeometry, height: grownGeometry.margin.top + grownGeometry.margin.bottom + minPlotHeight }
        : grownGeometry

    const renderFigure = (g: PlotGeometry) => {
        const { width, height, margin } = g
        const plotWidth = width - margin.left - margin.right
        const plotHeight = height - margin.top - margin.bottom

        // Band-centered x positions: with the old edge-to-edge spread, two
        // conditions sat at the extreme plot borders — focus-group feedback was
        // that the conditions were "spaced too far apart" to compare. Groups
        // of series are set apart by half a band.
        const GROUP_GAP = 0.5
        const groupGapsBefore = (index: number) => (groups ? Math.max(0, groupOfSeries[index]) : 0)
        const slotCount = series.length + (groups ? (groups.length - 1) * GROUP_GAP : 0)
        // v0.18.0 (Lane P): an overlay's series at their category slot, each
        // group a little apart from the slot's centre
        const overlaySlotWidth = overlay ? plotWidth / overlay.slots : 0
        const getX = overlay
            ? (index: number) => overlaySlotX(overlay.slotOf[index], overlay.slots, margin.left, plotWidth) + overlayGroupOffset(overlay.groupOf[index], overlay.groupCount, overlaySlotWidth)
            : (index: number) => margin.left + ((plotWidth * (index + (groupGapsBefore(index) * GROUP_GAP) + 0.5)) / slotCount)
        // neighbouring groups' caps never touch (at most 0.45 of the offset step)
        const capHalf = overlay && overlay.groupCount > 1 ? Math.min(g.capHalf, 0.45 * overlayOffsetStep(overlay.groupCount) * overlaySlotWidth) : g.capHalf

        const getY = (raw: number) => {
            if (domainMax === domainMin) {
                return margin.top + (plotHeight / 2)
            }

            // a fixed range clips what lies outside it (an interval under 0
            // degrees), as do the steps of a rating scale (v0.16.4)
            const value = plot.domain === "fixed" || plot.domain === "scale" ? Math.min(domainMax, Math.max(domainMin, raw)) : raw
            const ratio = (value - domainMin) / (domainMax - domainMin)
            return margin.top + plotHeight - (ratio * plotHeight)
        }
        // v0.21.0: unclamped, for the fitted line (the clip path cuts it at
        // the plot area, so its slope stays true on a fixed range)
        const getRawY = (raw: number) => (domainMax === domainMin ? margin.top + (plotHeight / 2) : margin.top + plotHeight - (((raw - domainMin) / (domainMax - domainMin)) * plotHeight))

        // v0.17.0: in a tight row the tick labels would touch: every other one;
        // v0.17.11: in every projector figure (the device columns and the
        // main figure at 720p too), so labels never pile up; a zero on the
        // axis keeps its label (+3 / 0 / -3; 0 / -2). The spacing is
        // measured between the drawn ticks: nice ticks of a count axis do
        // not reach the padded ends of the plot, so the plot height
        // overstates it
        const tickSpan = ticks.length > 1 ? Math.abs(getY(ticks[0]) - getY(ticks[ticks.length - 1])) : 0
        const tickGrid = fill ? axisTickLabelGrid(tickSpan, ticks, g.tickFont) : { step: 1, offset: 0 }

        // an ordered plot connects its series; a grouped one within each group only
        const pathOf = (indices: number[]) => indices
            .map((index, position) => series[index].metric ? `${position === 0 || !indices.slice(0, position).some((entry) => series[entry].metric) ? "M" : "L"} ${getX(index)} ${getY(series[index].metric!.mean)}` : null)
            .filter((segment): segment is string => Boolean(segment))
            .join(" ")
        const linePath = plot.connection !== "ordered" || overlay
            ? ""
            : groups
                ? groups.map((_, groupIndex) => pathOf(series.map((_item, index) => index).filter((index) => groupOfSeries[index] === groupIndex))).filter(Boolean).join(" ")
                : pathOf(series.map((_item, index) => index))
        // v0.18.0 (Lane P): an overlay's line per group, in the group's dash
        const overlayLines = overlay && plot.connection === "ordered"
            ? overlay.members.map((block, groupIndex) => ({ id: plot.groups![groupIndex].id, d: pathOf(block), lineStyle: overlay.styles[groupIndex].lineStyle })).filter((line) => line.d)
            : []

        // The reference labels (v0.16.5) in the column right of the plot
        // area, each centred on its line; a label that would overlap the one
        // above it moves down, and none leaves the figure
        const lineHeight = g.tickFont * 1.15
        let previousBottom = -Infinity
        const referenceLabels = references
            .map((reference, index) => ({ id: reference.id, value: reference.value, lines: referenceTexts[index], y: getY(reference.value) }))
            .sort((a, b) => a.y - b.y)
            .map((label) => {
                const blockHeight = label.lines.length * lineHeight
                const top = Math.min(height - blockHeight, Math.max(label.y - (blockHeight / 2), previousBottom + 2, 0))
                previousBottom = top + blockHeight
                return { ...label, top }
            })
        const referenceX = width - margin.right + (g.tickFont * 0.6)

        // the class means as bars from 0 (v0.16.6)
        const barsFirst = Boolean(plot.bars && individuals)
        const renderBars = () => plot.bars && !overlay && series.map((item, index) => {
            if (!item.metric) return null
            const base = getY(domainMin <= 0 && domainMax >= 0 ? 0 : domainMin)
            const top = getY(item.metric.mean)
            const half = Math.min(70, (plotWidth / slotCount) * 0.28)
            return (
                <rect
                    key={`bar_${item.id}`}
                    x={getX(index) - half}
                    y={Math.min(base, top)}
                    width={half * 2}
                    height={Math.abs(base - top)}
                    fill="hsl(var(--primary))"
                    fillOpacity={0.18}
                    stroke="hsl(var(--primary))"
                    strokeOpacity={0.45}
                    data-plot-bar={item.id}
                />
            )
        })

        // v0.18.0 (Lane P): the bands' rectangles over the plot area and a
        // dashed boundary between two adjacent bands
        const bandRects = bands.map((band) => ({ band, ...bandSpan(band, bandSlots, margin.left, plotWidth) }))
        const bandBoundaries = bandRects.flatMap((item, index) => {
            const next = bandRects[index + 1]
            return next && next.band.fromIndex === item.band.toIndex + 1 ? [{ id: `${item.band.id}_${next.band.id}`, x: next.x }] : []
        })

        return (
            <svg
                viewBox={`0 0 ${width} ${height}`}
                className={fill ? "absolute inset-0 h-full w-full" : "h-auto w-full"}
                role="img"
                aria-label={overlayAria ?? valuesAria ?? undefined}
                data-plot-overlay={overlay ? overlay.groupCount : undefined}
            >
                {/* v0.18.0 (Lane P): the bands under the grid lines and the
                    data, alternating light fills; in forced colours each
                    keeps a CanvasText outline */}
                {bandRects.map((item, index) => (
                    <rect
                        key={`band_${item.band.id}`}
                        x={item.x}
                        y={margin.top}
                        width={item.width}
                        height={plotHeight}
                        fill={index % 2 === 0 ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))"}
                        fillOpacity={index % 2 === 0 ? 0.06 : 0.08}
                        strokeWidth={1}
                        className="forced-colors:stroke-[CanvasText]"
                        data-plot-band={item.band.id}
                    />
                ))}
                {bandBoundaries.map((boundary) => (
                    <line
                        key={`band_boundary_${boundary.id}`}
                        x1={boundary.x}
                        x2={boundary.x}
                        y1={margin.top}
                        y2={height - margin.bottom}
                        stroke="hsl(var(--muted-foreground))"
                        strokeOpacity={0.55}
                        strokeWidth={1}
                        strokeDasharray="4 4"
                        className="forced-colors:stroke-[CanvasText]"
                        data-plot-band-boundary=""
                    />
                ))}
                {bandLabelLayout && bandLabelLayout.fitted.map((item) => {
                    const centre = item.span.x + (item.span.width / 2)
                    return (
                        <text
                            key={`band_label_${item.band.id}`}
                            x={centre}
                            y={bandLabelLayout.baseline}
                            textAnchor="middle"
                            className="fill-muted-foreground font-semibold forced-colors:fill-[CanvasText]"
                            style={{ fontSize: bandLabelLayout.font }}
                            data-plot-band-label={item.band.id}
                            data-plot-band-label-truncated={item.truncated ? "" : undefined}
                        >
                            {/* a label cut with an ellipsis names itself in full on hover */}
                            {item.truncated && <title>{item.text}</title>}
                            {item.lines.map((line, index) => (
                                <tspan key={index} x={centre} dy={index === 0 ? 0 : bandLabelLayout.lineHeight}>{line}</tspan>
                            ))}
                        </text>
                    )
                })}

                {ticks.map((tick, index) => (
                    <g key={`tick_${tick}`}>
                        <line
                            x1={margin.left}
                            x2={width - margin.right}
                            y1={getY(tick)}
                            y2={getY(tick)}
                            stroke="currentColor"
                            strokeOpacity="0.12"
                        />
                        <text
                            x={margin.left - g.tickGap}
                            y={getY(tick) + g.tickBaselineShift}
                            textAnchor="end"
                            className="fill-muted-foreground"
                            style={{ fontSize: g.tickFont }}
                        >
                            {index % tickGrid.step === tickGrid.offset ? tickLabels[index] : null}
                        </text>
                    </g>
                ))}

                <line
                    x1={margin.left}
                    x2={width - margin.right}
                    y1={height - margin.bottom}
                    y2={height - margin.bottom}
                    stroke="currentColor"
                    strokeOpacity="0.25"
                />

                {/* labelled reference lines under the data (v0.16.5) */}
                {referenceLabels.map((reference) => (
                    <line
                        key={`reference_${reference.id}`}
                        x1={margin.left}
                        x2={width - margin.right}
                        y1={reference.y}
                        y2={reference.y}
                        // an explicit colour: the projector's white box inherits a light text colour
                        stroke="hsl(var(--muted-foreground))"
                        strokeOpacity="0.85"
                        strokeWidth={referenceStrokeWidth(g)}
                        strokeDasharray="8 6"
                        data-plot-reference-line={reference.id}
                    />
                ))}

                {/* v0.21.0: the fitted class line under the data, a piece per
                    plot block, clipped to the plot area */}
                {fitted && (
                    <g data-plot-fitted-line={fitted.count} aria-hidden="true">
                        <clipPath id={clipId}>
                            <rect x={margin.left} y={margin.top} width={plotWidth} height={plotHeight} />
                        </clipPath>
                        {fitted.segments.map((segment) => (
                            <line
                                key={`fitted_${segment.fromIndex}`}
                                x1={getX(segment.fromIndex)}
                                x2={getX(segment.toIndex)}
                                y1={getRawY(fitted.line.intercept + (fitted.line.slope * segment.fromX))}
                                y2={getRawY(fitted.line.intercept + (fitted.line.slope * segment.toX))}
                                stroke="hsl(var(--muted-foreground))"
                                strokeOpacity="0.85"
                                strokeWidth={fill ? referenceStrokeWidth(g) : FITTED_SCREEN_STROKE}
                                strokeDasharray={FITTED_DASH}
                                strokeLinecap="round"
                                vectorEffect={fill ? undefined : "non-scaling-stroke"}
                                clipPath={`url(#${clipId})`}
                                className="forced-colors:stroke-[CanvasText]"
                                data-plot-fitted-segment=""
                            />
                        ))}
                    </g>
                )}

                {/* v0.17.0: a figure with bars and individual lines draws the
                    bars first, so the lines stay on top of their fill */}
                {barsFirst && renderBars()}

                {/* every person's values, faint, under the class means: a
                    line per plot group (v0.16.2: the pair of a two-series
                    plot; v0.17.0: any number of series), a dot for a group
                    of one series */}
                {individuals && (
                    <g data-plot-individuals={individuals.length} aria-hidden="true">
                        {individuals.map((row, index) => individualBlocks.map((block, blockIndex) => {
                            const points = block.map((seriesIndex) => row[seriesIndex])
                            if (points.some((value) => typeof value !== "number" || !Number.isFinite(value))) return null
                            const key = `person_${index}_${blockIndex}`
                            const strokeWidth = Math.max(1.5, g.lineStroke * 0.4)
                            // v0.18.0: an overlay group's lines in its dash
                            const dash = overlay ? dashArray(overlay.styles[blockIndex].lineStyle, strokeWidth) : undefined
                            if (block.length === 1) {
                                return <circle key={key} cx={getX(block[0])} cy={getY(points[0] as number)} r={Math.max(2.5, g.lineStroke * 0.7)} fill="hsl(var(--primary))" fillOpacity={0.22} />
                            }
                            if (block.length === 2) {
                                return (
                                    <line
                                        key={key}
                                        x1={getX(block[0])}
                                        x2={getX(block[1])}
                                        y1={getY(points[0] as number)}
                                        y2={getY(points[1] as number)}
                                        stroke="hsl(var(--primary))"
                                        strokeOpacity={0.22}
                                        strokeWidth={strokeWidth}
                                        strokeLinecap="round"
                                        strokeDasharray={dash}
                                    />
                                )
                            }
                            return (
                                <polyline
                                    key={key}
                                    points={block.map((seriesIndex, position) => `${getX(seriesIndex)},${getY(points[position] as number)}`).join(" ")}
                                    fill="none"
                                    stroke="hsl(var(--primary))"
                                    strokeOpacity={0.22}
                                    strokeWidth={strokeWidth}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeDasharray={dash}
                                />
                            )
                        }))}
                    </g>
                )}

                {linePath && (
                    <path
                        d={linePath}
                        fill="none"
                        stroke="hsl(var(--primary))"
                        strokeWidth={g.lineStroke}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                )}
                {overlayLines.map((line) => (
                    <path
                        key={`line_${line.id}`}
                        d={line.d}
                        fill="none"
                        stroke="hsl(var(--primary))"
                        strokeWidth={g.lineStroke}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={dashArray(line.lineStyle, g.lineStroke)}
                        data-plot-line={line.id}
                    />
                ))}

                {/* the class means as bars from 0 (v0.16.6), under the intervals */}
                {!barsFirst && renderBars()}

                {series.map((item, index) => {
                    if (!item.metric) return null

                    const x = getX(index)
                    const y = getY(item.metric.mean)
                    const ciLowY = getY(item.metric.ciLow)
                    const ciHighY = getY(item.metric.ciHigh)

                    // v0.18.0 (Lane P): the series' own marker, in an overlay
                    // its group's, else the filled circle
                    const marker = markerOfSeries(index)

                    // one value has no interval (v0.16.0): the point alone
                    return (
                        <g key={item.id} data-plot-series={item.id}>
                            {hasPresenterInterval(item.metric) && (
                                <>
                                    <line x1={x} x2={x} y1={ciLowY} y2={ciHighY} stroke="hsl(var(--primary))" strokeWidth={g.ciStroke} />
                                    <line x1={x - capHalf} x2={x + capHalf} y1={ciLowY} y2={ciLowY} stroke="hsl(var(--primary))" strokeWidth={g.ciStroke} />
                                    <line x1={x - capHalf} x2={x + capHalf} y1={ciHighY} y2={ciHighY} stroke="hsl(var(--primary))" strokeWidth={g.ciStroke} />
                                </>
                            )}
                            <MeanMarker marker={marker} x={x} y={y} radius={g.pointRadius} stroke={g.ciStroke} />
                        </g>
                    )
                })}

                {/* the reference labels beside the plot area, at their lines */}
                {referenceLabels.map((reference) => (
                    <text
                        key={`reference_label_${reference.id}`}
                        x={referenceX}
                        y={reference.top + (g.tickFont * 0.85)}
                        className="fill-muted-foreground font-medium"
                        style={{ fontSize: g.tickFont }}
                        data-plot-reference={reference.id}
                        data-plot-reference-value={reference.value}
                    >
                        {reference.lines.map((line, index) => (
                            <tspan key={index} x={referenceX} dy={index === 0 ? 0 : lineHeight}>{line}</tspan>
                        ))}
                    </text>
                ))}

                {!overlay && series.map((item, index) => (
                    <text
                        key={`label_${item.id}`}
                        x={getX(index)}
                        y={height - margin.bottom + g.labelOffset}
                        textAnchor="middle"
                        className={cn(
                            "font-semibold",
                            item.metric ? "fill-foreground" : "fill-muted-foreground"
                        )}
                        style={{ fontSize: g.labelFont }}
                    >
                        {seriesLabels[index]}
                    </text>
                ))}

                {/* v0.18.0 (Lane P): an overlay's category labels, once per
                    slot (shrunk only as far as needed to fit the slot) */}
                {overlay && categoryLabels.map((label, slot) => {
                    const longest = Math.max(1, ...categoryLabels.map((entry) => labelChars(entry, 0.6)))
                    const font = Math.min(g.labelFont, Math.max(9, (overlaySlotWidth * 0.94) / (longest * 0.6)))
                    const hasValue = overlay.members.some((block) => Boolean(series[block[slot]]?.metric))
                    return (
                        <text
                            key={`category_${slot}`}
                            x={overlaySlotX(slot, overlay.slots, margin.left, plotWidth)}
                            y={height - margin.bottom + g.labelOffset}
                            textAnchor="middle"
                            className={cn("font-semibold", hasValue ? "fill-foreground" : "fill-muted-foreground")}
                            style={{ fontSize: font }}
                            data-plot-category={slot}
                        >
                            {label}
                        </text>
                    )
                })}

                {seriesCounts && series.map((item, index) => (
                    <text
                        key={`count_${item.id}`}
                        x={getX(index)}
                        y={height - margin.bottom + g.countOffset}
                        textAnchor="middle"
                        className="fill-muted-foreground"
                        style={{ fontSize: g.tickFont }}
                    >
                        {t("seriesCount", { count: seriesCounts[index] })}
                    </text>
                ))}

                {/* v0.16.7: under the "n = 1" of series that hold one
                    person's value beside class means, once per run of
                    neighbouring series */}
                {singleRuns.map(([first, last]) => (
                    <text
                        key={`single_${first}`}
                        x={(getX(first) + getX(last)) / 2}
                        y={height - margin.bottom + g.countOffset + singleRow}
                        textAnchor="middle"
                        className="fill-muted-foreground font-semibold"
                        style={{ fontSize: g.tickFont }}
                        data-plot-series-single=""
                    >
                        {t("singleObservation")}
                    </text>
                ))}

                {/* the measures under their series, a thin line between two groups */}
                {sideGroups && sideGroups.map((group, groupIndex) => {
                    const members = series.map((_item, index) => index).filter((index) => groupOfSeries[index] === groupIndex)
                    if (members.length === 0) return null
                    const centre = members.reduce((sum, index) => sum + getX(index), 0) / members.length
                    const nextFirst = series.findIndex((_item, index) => groupOfSeries[index] === groupIndex + 1)
                    const divider = nextFirst > 0 ? (getX(members[members.length - 1]) + getX(nextFirst)) / 2 : null
                    return (
                        <g key={`group_${group.id}`} data-plot-group={group.id}>
                            <text
                                x={centre}
                                y={height - margin.bottom + (seriesCounts ? g.countOffset : g.labelOffset) + singleRow + (g.labelFont * 1.6)}
                                textAnchor="middle"
                                className="fill-foreground font-semibold"
                                style={{ fontSize: g.labelFont }}
                            >
                                {groupLabels[groupIndex]}
                            </text>
                            {divider !== null && (
                                <line x1={divider} x2={divider} y1={margin.top} y2={height - margin.bottom + g.labelOffset} stroke="currentColor" strokeOpacity="0.18" strokeDasharray="4 4" />
                            )}
                        </g>
                    )
                })}

                <text
                    x={margin.left}
                    y={g.axisLabelY}
                    className="fill-muted-foreground font-medium"
                    style={{ fontSize: g.tickFont }}
                >
                    {getAxisLabel(plot.value, t)}
                </text>

                {/* the title of the categories (v0.16.5), under their labels
                    (and under the group names of a grouped plot) */}
                {xAxisTitle && (
                    <text
                        x={margin.left + (plotWidth / 2)}
                        y={height - margin.bottom + (seriesCounts ? g.countOffset : g.labelOffset) + singleRow + (sideGroups ? g.labelFont * 1.6 : 0) + (g.tickFont * (compactFill ? 1.45 : 1.7))}
                        textAnchor="middle"
                        className="fill-muted-foreground font-medium"
                        style={{ fontSize: g.tickFont }}
                        data-plot-x-title=""
                    >
                        {xAxisTitle}
                    </text>
                )}
            </svg>
        )
    }

    return (
        <div className={`rounded-3xl border border-border/80 bg-card shadow-sm${fill ? fillScale < 1 ? " flex h-full min-h-0 flex-col px-4 py-2" : " flex h-full min-h-0 flex-col p-4" : " p-6"}`} data-plot-single-observation={singleObservation ? "" : undefined}>
            <div className="space-y-1">
                {fill && (legendEntries.length > 0 || fittedCaption) ? (
                    // v0.18.0 (Lane P), projector: the legend follows the title
                    // in the same row while the width allows (it wraps under
                    // it otherwise), so the figure keeps that row's height
                    <div className="flex flex-wrap items-center gap-x-[2.4vmin] gap-y-[0.3vmin]" data-plot-title-row="">
                        <div className={cn("font-semibold tracking-tight text-foreground", fillScale < 1 ? "text-[clamp(1rem,2vmin,1.5rem)]" : "text-[clamp(1.125rem,2.4vmin,1.75rem)]")}>
                            {title ?? (plot.title ? translateMaybe(translate, plot.titleKey, plot.title) : t(singleObservation ? "plotTitleSingleObservation" : showsInterval ? "plotTitle" : "plotTitleNoInterval"))}
                        </div>
                        {legendEntries.length > 0 && <PlotLegend entries={legendEntries} fill fillScale={fillScale} />}
                        {fittedCaption && <FittedLineCaption text={fittedCaption} fill fillScale={fillScale} />}
                    </div>
                ) : (
                    <div className={cn("font-semibold tracking-tight text-foreground", fill ? fillScale < 1 ? "text-[clamp(1rem,2vmin,1.5rem)]" : "text-[clamp(1.125rem,2.4vmin,1.75rem)]" : "text-lg")}>
                        {/* v0.17.7: the plot's own title (plot.title), else the generic one */}
                        {title ?? (plot.title ? translateMaybe(translate, plot.titleKey, plot.title) : t(singleObservation ? "plotTitleSingleObservation" : showsInterval ? "plotTitle" : "plotTitleNoInterval"))}
                    </div>
                )}
                {/* projector: every pixel of height goes to the figure; the
                    description stays available to screen readers */}
                <p className={fill ? "sr-only" : "text-sm leading-relaxed text-muted-foreground"}>{description ?? t(singleObservation ? "plotDescriptionSingleObservation" : "plotDescription")}</p>
                {!fill && fittedCaption && <FittedLineCaption text={fittedCaption} fill={false} fillScale={1} />}
            </div>

            {/* v0.18.0 (Lane P): the legend of an overlay's lines and of the
                special marker, between the title block and the figure, outside
                the measured box (the figure gets what is left) */}
            {!fill && legendEntries.length > 0 && <PlotLegend entries={legendEntries} fill={false} fillScale={1} />}

            {/* no min-width and no inner scroll area: the figure scales to its
                container so it is always fully visible (focus-group 1, part 2).
                fill: the SVG is taken out of flow so its content can never feed
                back into the box that is being measured */}
            <div ref={fillRef} className={fill ? "relative mt-2 min-h-0 flex-1" : legendEntries.length > 0 ? "mt-3" : "mt-5"}>
                {geometry && renderFigure(geometry)}
            </div>
        </div>
    )
}
