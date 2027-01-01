"use client"

// A profile over fixed bins (v0.16.2; the colour report's deviations in six
// 30-degree bins per load): one line per series over the bins with its
// points, told apart by line style and marker shape (never colour alone),
// and a data table with the same values, their intervals, the people behind
// them and each series' denominator. Dashboard only; the projector keeps
// the main figure.

import { useLocale, useTranslations } from "next-intl"

import { formatMetricNumber, getMetricUnit, translateMaybe } from "@/components/presenter/ConditionsPlot"
import { hasPresenterInterval, type PresenterProfile } from "@/lib/tasks/instructorPresenter"

const SERIES_STYLES = [
    { dash: undefined, marker: "circle" as const },
    { dash: "8 6", marker: "square" as const }
]

export function ProfilePlot({ profile }: { profile: PresenterProfile }) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const locale = useLocale()
    const translate = useTranslations()
    const title = translateMaybe(translate, profile.titleKey, profile.title)
    const description = profile.descriptionKey && translate.has(profile.descriptionKey as never)
        ? translate(profile.descriptionKey as never, { count: profile.count } as never)
        : t("profileDescription", { count: profile.count })
    const binLabels = profile.bins.map((bin) => translateMaybe(translate, bin.labelKey, bin.label))
    const seriesLabels = profile.series.map((series) => translateMaybe(translate, series.labelKey, series.label))
    const unit = getMetricUnit(profile.value, translate)

    const width = 820
    const height = 300
    const margin = { top: 28, right: 24, bottom: 52, left: 64 }
    const plotWidth = width - margin.left - margin.right
    const plotHeight = height - margin.top - margin.bottom
    const getX = (index: number) => margin.left + (plotWidth * (index + 0.5)) / profile.bins.length
    const getY = (value: number) => margin.top + plotHeight - (Math.min(100, Math.max(0, value)) / 100) * plotHeight
    const ticks = [0, 25, 50, 75, 100]

    return (
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm" data-presenter-profile={profile.id}>
            <div className="space-y-1">
                <div className="text-lg font-semibold tracking-tight text-foreground">{title}</div>
                <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
            </div>

            <div className="keep-ltr mt-3 flex flex-wrap gap-4 text-sm text-foreground/80" aria-hidden="true">
                {profile.series.map((series, index) => (
                    <span key={series.id} className="inline-flex items-center gap-2">
                        <svg width="36" height="12" viewBox="0 0 36 12">
                            <line x1="2" x2="34" y1="6" y2="6" stroke="hsl(var(--primary))" strokeWidth="3" strokeDasharray={SERIES_STYLES[index % 2].dash} />
                            {SERIES_STYLES[index % 2].marker === "circle"
                                ? <circle cx="18" cy="6" r="4.5" fill="hsl(var(--primary))" />
                                : <rect x="13.5" y="1.5" width="9" height="9" fill="hsl(var(--background))" stroke="hsl(var(--primary))" strokeWidth="2.5" />}
                        </svg>
                        {seriesLabels[index]}
                    </span>
                ))}
            </div>

            <svg viewBox={`0 0 ${width} ${height}`} className="mt-2 h-auto w-full" aria-hidden="true">
                {ticks.map((tick) => (
                    <g key={`tick_${tick}`}>
                        <line x1={margin.left} x2={width - margin.right} y1={getY(tick)} y2={getY(tick)} stroke="currentColor" strokeOpacity="0.12" />
                        <text x={margin.left - 10} y={getY(tick) + 4} textAnchor="end" className="fill-muted-foreground" style={{ fontSize: 12 }}>{tick}</text>
                    </g>
                ))}
                <text x={margin.left} y={14} className="fill-muted-foreground font-medium" style={{ fontSize: 12 }}>{t("axes.profileShare")}</text>
                {profile.series.map((series, seriesIndex) => {
                    const style = SERIES_STYLES[seriesIndex % 2]
                    const points = series.metrics.map((metric, binIndex) => (metric ? { x: getX(binIndex), y: getY(metric.mean) } : null))
                    const path = points
                        .map((point, index) => (point ? `${index === 0 || !points[index - 1] ? "M" : "L"} ${point.x} ${point.y}` : ""))
                        .filter(Boolean)
                        .join(" ")
                    return (
                        <g key={series.id} data-profile-series={series.id}>
                            {path && <path d={path} fill="none" stroke="hsl(var(--primary))" strokeWidth={3} strokeDasharray={style.dash} strokeLinejoin="round" />}
                            {points.map((point, index) => point && (style.marker === "circle"
                                ? <circle key={index} cx={point.x} cy={point.y} r={6} fill="hsl(var(--primary))" />
                                : <rect key={index} x={point.x - 6} y={point.y - 6} width={12} height={12} fill="hsl(var(--background))" stroke="hsl(var(--primary))" strokeWidth={3} />))}
                        </g>
                    )
                })}
                {binLabels.map((label, index) => (
                    <text key={`bin_${profile.bins[index].id}`} x={getX(index)} y={height - margin.bottom + 26} textAnchor="middle" className="fill-foreground font-semibold" style={{ fontSize: 13 }}>{label}</text>
                ))}
                <text x={margin.left + plotWidth / 2} y={height - 6} textAnchor="middle" className="fill-muted-foreground" style={{ fontSize: 12 }}>{t("axes.profileBins")}</text>
            </svg>

            {/* the same values as a table, with their intervals and denominators */}
            <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-sm" data-profile-table="">
                    <caption className="sr-only">{title}</caption>
                    <thead>
                        <tr className="border-b border-border/80 text-left rtl:text-right text-xs text-muted-foreground">
                            <th scope="col" className="py-1.5 pe-3 font-medium">{t("profileTable.bin")}</th>
                            {profile.series.map((series, index) => (
                                <th key={series.id} scope="col" className="py-1.5 pe-3 font-medium">{seriesLabels[index]}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {profile.bins.map((bin, binIndex) => (
                            <tr key={bin.id} className="border-b border-border/50">
                                <th scope="row" className="py-1.5 pe-3 text-left rtl:text-right font-semibold">{binLabels[binIndex]}</th>
                                {profile.series.map((series) => {
                                    const metric = series.metrics[binIndex]
                                    return (
                                        <td key={series.id} className="py-1.5 pe-3 tabular-nums">
                                            {metric
                                                ? hasPresenterInterval(metric)
                                                    ? t("profileTable.valueWithInterval", { value: formatMetricNumber(metric.mean, profile.value, locale), low: formatMetricNumber(metric.ciLow, profile.value, locale), high: formatMetricNumber(metric.ciHigh, profile.value, locale), unit })
                                                    : t("profileTable.value", { value: formatMetricNumber(metric.mean, profile.value, locale), unit })
                                                : t("noMetric")}
                                        </td>
                                    )
                                })}
                            </tr>
                        ))}
                        <tr className="border-b border-border/50 text-muted-foreground">
                            <th scope="row" className="py-1.5 pe-3 text-left rtl:text-right font-medium">{t("profileTable.people")}</th>
                            {profile.series.map((series) => (
                                <td key={series.id} className="py-1.5 pe-3 tabular-nums">{profile.count}</td>
                            ))}
                        </tr>
                        <tr className="text-muted-foreground">
                            <th scope="row" className="py-1.5 pe-3 text-left rtl:text-right font-medium">{t("profileTable.denominator")}</th>
                            {profile.series.map((series) => (
                                <td key={series.id} className="py-1.5 pe-3 tabular-nums">{series.denominator ?? t("noMetric")}</td>
                            ))}
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    )
}
