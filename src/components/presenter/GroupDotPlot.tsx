"use client"

// The raw values of one outcome per group as dots (between-subjects
// sessions with a median outcome, v0.14.1): one column per group with the
// values jittered sideways, the group's median as a bar, and an optional
// reference line. Extreme values stay in the picture: the axis switches
// to a log scale when the values span more than two orders of magnitude.

import { useId } from "react"
import { useLocale, useTranslations } from "next-intl"

import { formatMetricNumber, getMetricUnit, translateMaybe } from "@/components/presenter/ConditionsPlot"
import { formatLabelValue } from "@/components/presenter/labelText"
import { placeReferenceLabel, type DotPosition } from "@/lib/projectorLayout"
import { presenterUnitSuffix, type GroupOutcomeData, type PresenterGroupLevel } from "@/lib/tasks/instructorPresenter"

const DEFAULT_WIDTH = 640
const HEIGHT = 300
const MARGIN = { top: 16, right: 24, bottom: 44, left: 84 }
const DOT_RADIUS = 5
const REFERENCE_FONT = 11

// a deterministic jitter from the value's index, so the picture is stable
function jitter(index: number): number {
    const x = Math.sin(index * 12.9898 + 78.233) * 43758.5453
    return (x - Math.floor(x)) * 2 - 1
}

function niceTicks(min: number, max: number, log: boolean): number[] {
    if (log) {
        const ticks: number[] = []
        for (let exponent = Math.floor(Math.log10(min)); exponent <= Math.ceil(Math.log10(max)); exponent++) ticks.push(10 ** exponent)
        return ticks
    }
    const span = max - min || Math.max(1, Math.abs(max))
    const rough = span / 4
    const magnitude = 10 ** Math.floor(Math.log10(rough))
    const step = [1, 2, 2.5, 5, 10].map((mantissa) => mantissa * magnitude).find((candidate) => span / candidate <= 5) ?? magnitude * 10
    const ticks: number[] = []
    for (let tick = Math.ceil(min / step) * step; tick <= max + 1e-9; tick += step) ticks.push(Number(tick.toFixed(10)))
    return ticks
}

// domain: bounds of the other figures this one stands next to (the view
// by device, v0.15.0); the axis widens to them so both use the same scale.
// width (v0.16.3): the drawing's own width; a narrow one keeps the text
// large where one column stands in a narrow box (the projector's hero dots).
// wholeTickLabels (v0.17.0, the group comparison's outcomes): ticks on whole
// steps read without the value's decimals ("200", not "200.00")
export function GroupDotPlot({ outcome, levels, fill = false, domain = null, width = DEFAULT_WIDTH, wholeTickLabels = false }: { outcome: GroupOutcomeData; levels: PresenterGroupLevel[]; fill?: boolean; domain?: { min: number; max: number } | null; width?: number; wholeTickLabels?: boolean }) {
    const WIDTH = width
    const translate = useTranslations()
    const locale = useLocale()
    const tDesign = useTranslations("pages.instructorSession.design")
    const clipId = useId()
    const unit = getMetricUnit(outcome.value, translate)
    const columns = levels.map((level) => ({ level, data: outcome.groups.find((group) => group.id === level.id) }))
    const allValues = columns.flatMap((column) => column.data?.values ?? [])
    const reference = outcome.reference?.value
    const referenceByGroup = outcome.reference?.byGroup
    const referenceLabel = translateMaybe(translate, outcome.reference?.labelKey, outcome.reference?.label ?? "")

    if (allValues.length === 0) return null

    // v0.17.0 (Lane G1): an outcome on a fixed axis (PresenterGroupOutcomeDefinition.plot)
    // keeps its range: no log scale, a tick at every step of a small rating scale
    const fixedRange = (outcome.plot.domain === "fixed" || outcome.plot.domain === "scale") && outcome.plot.range && outcome.plot.range.max > outcome.plot.range.min
        ? outcome.plot.range
        : null

    // the scale: a few hundred numbers at most, computed on every render
    const candidates = [...allValues, ...(reference !== undefined ? [reference] : []), ...(referenceByGroup ? Object.values(referenceByGroup) : []), ...(domain ? [domain.min, domain.max] : [])]
    const minValue = Math.min(...candidates)
    const maxValue = Math.max(...candidates)
    const log = !fixedRange && allValues.every((value) => value > 0) && minValue > 0 && maxValue / minValue > 100

    const scale = (value: number) => (log ? Math.log10(value) : value)
    const lo = scale(minValue)
    const hi = scale(maxValue)
    const pad = (hi - lo || Math.abs(hi) || 1) * 0.08
    // a percent outcome keeps the whole 0 to 100 scale
    const percent = outcome.value.format === "percent"
    const rangePad = fixedRange ? (fixedRange.max - fixedRange.min) * 0.04 : 0
    const domainLo = fixedRange ? fixedRange.min - rangePad : percent ? -2 : log ? lo - pad : Math.min(0, lo) - pad
    const domainHi = fixedRange ? fixedRange.max + rangePad : percent ? 102 : hi + pad
    const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom
    const plotWidth = WIDTH - MARGIN.left - MARGIN.right
    const y = (value: number) => MARGIN.top + plotHeight - ((scale(value) - domainLo) / (domainHi - domainLo)) * plotHeight
    const columnWidth = plotWidth / columns.length
    const scaleSteps = fixedRange && outcome.plot.domain === "scale" && Number.isInteger(fixedRange.min) && Number.isInteger(fixedRange.max) && fixedRange.max - fixedRange.min <= 10
        ? Array.from({ length: fixedRange.max - fixedRange.min + 1 }, (_, index) => fixedRange.min + index)
        : null
    const ticks = scaleSteps ?? niceTicks(log ? 10 ** domainLo : domainLo, log ? 10 ** domainHi : domainHi, log).filter((tick) => scale(tick) >= domainLo && scale(tick) <= domainHi)
    const label = (value: number) => formatMetricNumber(value, outcome.value, locale)
    // v0.17.0 (Lane G1): ticks on whole steps read without the value's
    // decimals ("200", not "200.00"); the medians keep them
    const wholeTicks = wholeTickLabels && ticks.every((tick) => Number.isInteger(tick)) && typeof outcome.value.decimals === "number" && outcome.value.decimals > 0
    const tickLabel = (value: number) => (wholeTicks ? formatMetricNumber(value, { ...outcome.value, decimals: 0 }, locale) : label(value))
    // every dot where it is drawn (the jitter is fixed by the value's index)
    const spreadOf = Math.min(40, columnWidth * 0.28)
    const dotX = (columnIndex: number, index: number) => MARGIN.left + columnWidth * (columnIndex + 0.5) + jitter(index) * spreadOf
    const dotPositions: DotPosition[] = columns.flatMap((column, columnIndex) => (column.data?.values ?? []).map((value, index) => ({ x: dotX(columnIndex, index), y: y(value), r: DOT_RADIUS })))
    // v0.17.11: a reference label stands just above its line, unless a dot
    // lies under its text (a value exactly at the reference); then above the
    // line with a gap that clears such a dot (or under the line). In a class
    // crowded around the reference it stays where it was, under the dots
    // (drawn before them, no halo), so no person's dot is hidden. Every label
    // is drawn as before (its parts as separate text nodes; the text here is
    // only measured)
    const referenceText = (value: number) => `${referenceLabel} ${label(value)}${presenterUnitSuffix(unit)}`
    const placeReference = (value: number, right: number) => placeReferenceLabel(referenceText(value), right, y(value), REFERENCE_FONT, dotPositions, DOT_RADIUS)
    const referenceLabels = [
        ...(reference !== undefined ? [{ key: "reference", value: reference, right: WIDTH - MARGIN.right }] : []),
        ...(referenceByGroup ? columns.flatMap((column, columnIndex) => {
            const value = referenceByGroup[column.level.id]
            return value === undefined ? [] : [{ key: `reference-${column.level.id}`, value, right: MARGIN.left + columnWidth * (columnIndex + 0.5) + columnWidth * 0.42 }]
        }) : [])
    ].map((item) => ({ ...item, ...placeReference(item.value, item.right) }))
    const renderReferenceLabel = (key: string) => {
        const item = referenceLabels.find((candidate) => candidate.key === key)
        if (!item) return null
        return (
            <text
                x={item.right}
                y={item.baseline}
                textAnchor="end"
                fontSize={REFERENCE_FONT}
                fill="currentColor"
                fillOpacity={0.7}
                data-dot-plot-reference-label=""
                {...(item.crowded ? { "data-dot-plot-reference-crowded": "" } : {})}
            >
                {referenceLabel} {label(item.value)}{presenterUnitSuffix(unit)}
            </text>
        )
    }

    return (
        <figure className={fill ? "flex h-full flex-col text-slate-900" : "space-y-1"}>
            <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={fill ? "h-full w-full" : "h-auto w-full"} role="img" aria-label={formatLabelValue(translate, translateMaybe(translate, outcome.labelKey, outcome.label), columns.map((column) => `${translateMaybe(translate, column.level.labelKey, column.level.label)} ${column.data?.metric ? label(column.data.metric.mean) : "–"}`).join(", "))}>
                <defs>
                    <clipPath id={clipId}>
                        <rect x={MARGIN.left} y={MARGIN.top - 6} width={plotWidth} height={plotHeight + 12} />
                    </clipPath>
                </defs>
                {ticks.map((tick) => (
                    <g key={tick}>
                        <line x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={y(tick)} y2={y(tick)} stroke="currentColor" strokeOpacity={0.12} />
                        <text x={MARGIN.left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle" fontSize={12} fill="currentColor" fillOpacity={0.7}>{tickLabel(tick)}</text>
                    </g>
                ))}
                {reference !== undefined && (
                    <g>
                        <line x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={y(reference)} y2={y(reference)} stroke="currentColor" strokeOpacity={0.55} strokeDasharray="6 4" />
                        {renderReferenceLabel("reference")}
                    </g>
                )}
                {referenceByGroup && columns.map((column, columnIndex) => {
                    const value = referenceByGroup[column.level.id]
                    if (value === undefined) return null
                    const centre = MARGIN.left + columnWidth * (columnIndex + 0.5)
                    return (
                        <g key={`reference-${column.level.id}`}>
                            <line x1={centre - columnWidth * 0.42} x2={centre + columnWidth * 0.42} y1={y(value)} y2={y(value)} stroke="currentColor" strokeOpacity={0.55} strokeDasharray="6 4" />
                            {renderReferenceLabel(`reference-${column.level.id}`)}
                        </g>
                    )
                })}
                <g clipPath={`url(#${clipId})`}>
                    {columns.map((column, columnIndex) => {
                        const centre = MARGIN.left + columnWidth * (columnIndex + 0.5)
                        const values = column.data?.values ?? []
                        const median = column.data?.metric?.mean
                        return (
                            <g key={column.level.id}>
                                {values.map((value, index) => (
                                    <circle key={index} cx={dotX(columnIndex, index)} cy={y(value)} r={DOT_RADIUS} fill="hsl(var(--primary))" fillOpacity={0.45} />
                                ))}
                                {median !== undefined && (
                                    <line x1={centre - 50} x2={centre + 50} y1={y(median)} y2={y(median)} stroke="hsl(var(--primary))" strokeWidth={4} strokeLinecap="round" />
                                )}
                            </g>
                        )
                    })}
                </g>
                {columns.map((column, columnIndex) => {
                    const centre = MARGIN.left + columnWidth * (columnIndex + 0.5)
                    return (
                        <g key={column.level.id}>
                            <text x={centre} y={HEIGHT - MARGIN.bottom + 20} textAnchor="middle" fontSize={13} fontWeight={600} fill="currentColor">{translateMaybe(translate, column.level.labelKey, column.level.label)}</text>
                            <text x={centre} y={HEIGHT - MARGIN.bottom + 36} textAnchor="middle" fontSize={11} fill="currentColor" fillOpacity={0.65}>
                                n = {column.data?.evaluable ?? 0}{column.data?.metric ? ` · ${tDesign(outcome.statistic === "median" ? "medianShort" : "meanShort")} ${label(column.data.metric.mean)}${presenterUnitSuffix(unit)}` : ""}
                            </text>
                        </g>
                    )
                })}
            </svg>
            {log && <figcaption className="text-xs text-muted-foreground">{tDesign("logScaleNote")}</figcaption>}
        </figure>
    )
}
