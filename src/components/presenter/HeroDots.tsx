"use client"

// The hero values as dots (v0.16.3, presenter option heroDots): every valid
// personal value of the headline as an anonymised dot in one column, the
// class mean as a bar and a dashed reference line (the IAT: the personal D
// scores with the zero line). Drawn with the group dot plot of the
// between-subjects sessions, one column wide, so both read the same; on the
// dashboard (as a card) and on the projector (next to the main figure).
// Values of single persons: never published, never sent to students.
// v0.17.0 (orientation "horizontal"): a wide, short strip instead of the
// column (line bisection: the deviations from the true middle), with an axis
// title, end labels, a bold reference line and the class mean with its
// interval; a full-width card on the dashboard, a full-width row above the
// main figure on the projector.

import { useLocale, useTranslations } from "next-intl"

import { formatMetricNumber, scaledFillFontSizes, translateMaybe, useFillBox, type FillBox } from "@/components/presenter/ConditionsPlot"
import { GroupDotPlot } from "@/components/presenter/GroupDotPlot"
import { axisEndText } from "@/lib/locale/bidi"
import { buildHeroDotsStripAxis, hasPresenterInterval, type GroupOutcomeData, type PresenterHeroDots, type PresenterMetric, type PresenterValueSpec } from "@/lib/tasks/instructorPresenter"

const COLUMN_ID = "heroDots"

// the dots as an outcome of one group, the shape GroupDotPlot draws
export function heroDotsOutcome(dots: PresenterHeroDots, value: PresenterValueSpec, metric: PresenterMetric | null): GroupOutcomeData {
    return {
        id: COLUMN_ID,
        label: dots.label,
        labelKey: dots.labelKey,
        value,
        statistic: "mean",
        groups: [{ id: COLUMN_ID, metric, evaluable: metric?.count ?? dots.values.length, missing: 0, values: dots.values }],
        difference: { label: "", value, minuend: COLUMN_ID, subtrahend: COLUMN_ID, estimate: null, ciLow: null, ciHigh: null },
        reference: { value: dots.reference, label: dots.referenceLabel, labelKey: dots.referenceLabelKey },
        smallGroups: false,
        emptyGroup: false,
        cells: null,
        plot: { connection: "discrete", domain: "tight", value, series: [] }
    }
}

// width: the drawing's own width (narrow on the projector, where the
// column is narrow and the text must stay readable from the back row)
export function HeroDotsPlot({ dots, value, metric, fill = false, width }: { dots: PresenterHeroDots; value: PresenterValueSpec; metric: PresenterMetric | null; fill?: boolean; width?: number }) {
    if (dots.values.length === 0) return null
    return (
        <GroupDotPlot
            outcome={heroDotsOutcome(dots, value, metric)}
            levels={[{ id: COLUMN_ID, label: dots.label, labelKey: dots.labelKey }]}
            fill={fill}
            width={width}
        />
    )
}

// the dashboard's card around the dots; the count is the hero's (every
// valid value), and a sample above the cap says so; v0.17.0: the
// horizontal strip uses the card's full width
export function HeroDotsCard({ dots, value, metric }: { dots: PresenterHeroDots; value: PresenterValueSpec; metric: PresenterMetric | null }) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    if (dots.values.length === 0) return null
    const horizontal = dots.orientation === "horizontal"
    return (
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm" data-hero-dots={horizontal ? "horizontal" : ""}>
            <div className="space-y-1">
                <div className="text-lg font-semibold tracking-tight text-foreground">{t("heroDotsTitle")}</div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                    {t(horizontal ? "heroDotsStripDescription" : "heroDotsDescription", { count: metric?.count ?? dots.values.length })}
                    {dots.sampled && <span data-hero-dots-sampled=""> {t("heroDotsSampled", { shown: dots.values.length })}</span>}
                </p>
            </div>
            {horizontal ? (
                <div className="mt-4">
                    <HeroDotsStrip dots={dots} value={value} metric={metric} />
                </div>
            ) : (
                <div className="mx-auto mt-4 max-w-xl">
                    <HeroDotsPlot dots={dots} value={value} metric={metric} />
                </div>
            )}
        </div>
    )
}

// --- the horizontal strip (v0.17.0) -------------------------------------------

interface StripGeometry {
    width: number
    height: number
    margin: { top: number; right: number; bottom: number; left: number }
    tickFont: number
    labelFont: number
    dot: number
    referenceStroke: number
    meanStroke: number
    capHalf: number
}

// the dashboard: a fixed coordinate system that scales with the card's width
const STRIP_GEOMETRY: StripGeometry = {
    width: 820,
    height: 200,
    margin: { top: 34, right: 28, bottom: 62, left: 28 },
    tickFont: 12,
    labelFont: 13,
    dot: 5,
    referenceStroke: 3,
    meanStroke: 4,
    capHalf: 9
}

const clampTo = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value))

// the projector: the measured box at pixel scale with room-sized text
// (scaled down where the strip shares the figure box with the main figure)
function stripFillGeometry(box: FillBox, scale: number): StripGeometry {
    const { tickFont, labelFont } = scaledFillFontSizes(box.viewportMin, scale)
    return {
        width: Math.max(box.width, 260),
        height: Math.max(box.height, 120),
        margin: { top: Math.round(labelFont * 1.7), right: Math.round(tickFont * 1.2), bottom: Math.round((tickFont * 1.7) + (labelFont * 1.6)), left: Math.round(tickFont * 1.2) },
        tickFont,
        labelFont,
        dot: clampTo(5, tickFont * 0.38, 11),
        referenceStroke: clampTo(3, tickFont * 0.2, 6),
        meanStroke: clampTo(4, tickFont * 0.26, 8),
        capHalf: clampTo(9, tickFont * 0.6, 18)
    }
}

// a deterministic jitter from the value's index, so the picture is stable
function stripJitter(index: number): number {
    const x = Math.sin(index * 12.9898 + 78.233) * 43758.5453
    return (x - Math.floor(x)) * 2 - 1
}

// the decimals the tick step needs (whole steps: none)
function stepDecimals(ticks: number[]): number {
    const step = ticks.length > 1 ? Math.abs(ticks[1] - ticks[0]) : 1
    for (let decimals = 0; decimals < 4; decimals++) {
        if (Math.abs((step * (10 ** decimals)) - Math.round(step * (10 ** decimals))) < 1e-9) return decimals
    }
    return 4
}

// The personal values as dots along one horizontal axis, symmetric around
// the reference (the task's smallest half-range, wider when values lie
// beyond it): dots jittered up and down, a bold line at the reference, the
// class mean as a bar with its interval, the end labels at both ends and
// the axis title under the ticks. fill: the projector's measured box;
// fillScale: its text scale (ConditionsPlot.fillScale)
export function HeroDotsStrip({ dots, value, metric, fill = false, fillScale = 1 }: { dots: PresenterHeroDots; value: PresenterValueSpec; metric: PresenterMetric | null; fill?: boolean; fillScale?: number }) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const translate = useTranslations()
    const locale = useLocale()
    const { ref: fillRef, box } = useFillBox(fill)
    if (dots.values.length === 0) return null

    const geometry = fill ? (box ? stripFillGeometry(box, fillScale) : null) : STRIP_GEOMETRY
    const axis = buildHeroDotsStripAxis(dots.values, dots.reference, metric, dots.minSpan)
    const tickSpec: PresenterValueSpec = { ...value, decimals: stepDecimals(axis.ticks), grouping: false }
    const axisTitle = translateMaybe(translate, dots.axisLabelKey, dots.axisLabel ?? translateMaybe(translate, dots.labelKey, dots.label))
    const referenceLabel = translateMaybe(translate, dots.referenceLabelKey, dots.referenceLabel)
    const negative = dots.endLabels ? translateMaybe(translate, dots.endLabels.negativeKey, dots.endLabels.negative) : null
    const positive = dots.endLabels ? translateMaybe(translate, dots.endLabels.positiveKey, dots.endLabels.positive) : null
    const ariaLabel = t("heroDotsStripAria", { axis: axisTitle, count: metric?.count ?? dots.values.length, mean: metric ? formatMetricNumber(metric.mean, value, locale) : "–" })

    const renderStrip = (g: StripGeometry) => {
        const { width, height, margin } = g
        const plotWidth = width - margin.left - margin.right
        const bandTop = margin.top
        const bandBottom = height - margin.bottom
        const bandCentre = (bandTop + bandBottom) / 2
        const spread = Math.max(0, ((bandBottom - bandTop) / 2) - g.dot - 2)
        const x = (raw: number) => {
            const ratio = (Math.min(axis.domainMax, Math.max(axis.domainMin, raw)) - axis.domainMin) / ((axis.domainMax - axis.domainMin) || 1)
            return margin.left + (ratio * plotWidth)
        }
        const interval = metric && hasPresenterInterval(metric)
        return (
            <svg viewBox={`0 0 ${width} ${height}`} className={fill ? "absolute inset-0 h-full w-full" : "h-auto w-full"} role="img" aria-label={ariaLabel} data-hero-dots-strip="">
                {/* faint lines at the ticks, the axis and the tick labels */}
                {axis.ticks.map((tick) => (
                    <g key={`tick_${tick}`}>
                        <line x1={x(tick)} x2={x(tick)} y1={bandTop} y2={bandBottom} stroke="currentColor" strokeOpacity={0.1} />
                        <text x={x(tick)} y={bandBottom + (g.tickFont * 1.35)} textAnchor="middle" className="fill-muted-foreground" style={{ fontSize: g.tickFont }}>
                            {formatMetricNumber(tick, tickSpec, locale)}
                        </text>
                    </g>
                ))}
                <line x1={margin.left} x2={width - margin.right} y1={bandBottom} y2={bandBottom} stroke="currentColor" strokeOpacity={0.3} />

                {/* the reference: a bold line through the band, its label above */}
                <line x1={x(dots.reference)} x2={x(dots.reference)} y1={bandTop - 2} y2={bandBottom} stroke="currentColor" strokeOpacity={0.75} strokeWidth={g.referenceStroke} data-hero-dots-reference={dots.reference} />
                <text x={x(dots.reference)} y={bandTop - (g.labelFont * 0.45)} textAnchor="middle" className="fill-foreground font-semibold" style={{ fontSize: g.labelFont }}>
                    {referenceLabel}
                </text>

                {/* what the two ends of the axis mean */}
                {negative && (
                    <text x={margin.left} y={bandTop - (g.labelFont * 0.45)} textAnchor="start" className="fill-muted-foreground font-medium" style={{ fontSize: g.tickFont }} data-hero-dots-end="negative">
                        {axisEndText(negative, "left", locale)}
                    </text>
                )}
                {positive && (
                    <text x={width - margin.right} y={bandTop - (g.labelFont * 0.45)} textAnchor="end" className="fill-muted-foreground font-medium" style={{ fontSize: g.tickFont }} data-hero-dots-end="positive">
                        {axisEndText(positive, "right", locale)}
                    </text>
                )}

                {/* every person's value, jittered up and down */}
                {dots.values.map((item, index) => (
                    <circle key={index} cx={x(item)} cy={bandCentre + (stripJitter(index) * spread)} r={g.dot} fill="hsl(var(--primary))" fillOpacity={0.4} />
                ))}

                {/* the class mean as a bar, its interval across the band's middle */}
                {metric && (
                    <g data-hero-dots-mean={metric.mean}>
                        {interval && (
                            <>
                                <line x1={x(metric.ciLow)} x2={x(metric.ciHigh)} y1={bandCentre} y2={bandCentre} stroke="hsl(var(--primary))" strokeWidth={g.meanStroke * 0.75} strokeLinecap="round" />
                                <line x1={x(metric.ciLow)} x2={x(metric.ciLow)} y1={bandCentre - g.capHalf} y2={bandCentre + g.capHalf} stroke="hsl(var(--primary))" strokeWidth={g.meanStroke * 0.75} />
                                <line x1={x(metric.ciHigh)} x2={x(metric.ciHigh)} y1={bandCentre - g.capHalf} y2={bandCentre + g.capHalf} stroke="hsl(var(--primary))" strokeWidth={g.meanStroke * 0.75} />
                            </>
                        )}
                        <line x1={x(metric.mean)} x2={x(metric.mean)} y1={bandTop + 4} y2={bandBottom - 4} stroke="hsl(var(--primary))" strokeWidth={g.meanStroke} strokeLinecap="round" />
                    </g>
                )}

                {/* the axis title under the ticks */}
                <text x={margin.left + (plotWidth / 2)} y={height - (g.labelFont * 0.45)} textAnchor="middle" className="fill-muted-foreground font-medium" style={{ fontSize: g.labelFont }} data-hero-dots-axis-title="">
                    {axisTitle}
                </text>
            </svg>
        )
    }

    if (fill) {
        return (
            <div ref={fillRef} className="relative min-h-0 flex-1">
                {geometry && renderStrip(geometry)}
            </div>
        )
    }
    return geometry ? renderStrip(geometry) : null
}
