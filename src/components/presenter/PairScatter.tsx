"use client"

// Paired values of the same persons against each other (v0.18.0, Batch 4
// foundation, Lane Q1; entry 39: D in block 1 against D in block 2, base RT
// block 1 against block 2): one anonymous dot per person in a square figure,
// equal axes where the task asks for them (the same ticks on both), both zero
// lines (dashed, stronger than the grid), the dashed diagonal y = x, and the
// counts of same and changed signs. Below the task's minimum of persons an
// anonymous pair table ("preliminary"), and the task's own text while nobody
// has both values. No correlation coefficient anywhere (owner).
// On the dashboard a card (combined view only: device groups carry no
// scatter); on the projector the companion row under the main figure
// (projector-view.tsx), the square sized to the row. Values of single
// persons: never published, never sent to students.

import { useCallback, useEffect, useLayoutEffect, useRef } from "react"
import { useLocale, useTranslations } from "next-intl"

import { formatMetricNumber, getMetricUnit, scaledFillFontSizes, translateMaybe, useFillBox, type FillBox } from "@/components/presenter/ConditionsPlot"
import { axisTickLabelGrid } from "@/lib/projectorLayout"
import { fitScatterText, scatterAxes, scatterColumnGroups, scatterMode, scatterTickDecimals, type ScatterMode } from "@/lib/presenterScatter"
import type { PresenterPlotAxis, PresenterScatter } from "@/lib/tasks/instructorPresenter"
import { cn } from "@/lib/utils"

type Translate = ReturnType<typeof useTranslations>

// a full key with parameters when the catalog has it, else the fallback
function translateWith(translate: Translate, key: string | undefined, params: Record<string, string | number>, fallback: string): string {
    if (!key) return fallback
    try {
        if (typeof translate.has === "function" && !translate.has(key as never)) return fallback
        return translate(key as never, params as never)
    } catch {
        return fallback
    }
}

function useScatterTexts(scatter: PresenterScatter) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const translate = useTranslations()
    const unit = getMetricUnit(scatter.value, translate)
    const xName = translateMaybe(translate, scatter.xLabelKey, scatter.xLabel)
    const yName = translateMaybe(translate, scatter.yLabelKey, scatter.yLabel)
    // the axis titles carry the shared unit
    const withUnit = (name: string) => (unit ? `${name} (${unit})` : name)
    return {
        title: translateMaybe(translate, scatter.titleKey, scatter.title),
        count: t("seriesCount", { count: scatter.count }),
        description: translateWith(translate, scatter.descriptionKey, { count: scatter.count }, t("scatter.description", { count: scatter.count })),
        xTitle: withUnit(xName),
        yTitle: withUnit(yName),
        aria: t("scatter.aria", { x: xName, y: yName, count: scatter.count }),
        caption: translateWith(translate, scatter.belowMinKey, { count: scatter.count, min: scatter.minForPlot }, t("scatter.belowMin", { count: scatter.count, min: scatter.minForPlot })),
        empty: translateMaybe(translate, scatter.emptyKey, t("scatter.empty")),
        signs: scatter.zeroLines ? t("scatter.signCounts", { same: scatter.sameSign, changed: scatter.changedSign, zero: scatter.zero }) : null,
        sampled: scatter.sampled ? t("scatter.sampled", { shown: scatter.points.length, count: scatter.count }) : null,
        diagonal: scatter.diagonal ? t("scatter.diagonalNote") : null
    }
}

type ScatterTexts = ReturnType<typeof useScatterTexts>

interface ScatterGeometry {
    width: number
    height: number
    left: number
    top: number
    plot: number
    tickFont: number
    dotRadius: number
    // thin the tick labels (projector)
    thin: boolean
    // the axis titles inside the drawing (dashboard); the projector's square
    // names its axes in the text column beside it, so the small square keeps
    // its room for the dots
    titles: boolean
}

// the dashboard's drawing: a fixed coordinate system, at most 28rem wide
const DASHBOARD_WIDTH = 448

function tickLabelsOf(axis: PresenterPlotAxis, scatter: PresenterScatter, locale: string): string[] {
    const decimals = scatterTickDecimals(axis.ticks)
    const spec = decimals === null ? scatter.value : { ...scatter.value, decimals }
    return axis.ticks.map((tick) => formatMetricNumber(tick, spec, locale))
}

// the longest tick label of either axis, in characters (the left margin)
function longestTickChars(scatter: PresenterScatter, locale: string): number {
    const axes = scatterAxes(scatter.points, { equalAxes: scatter.equalAxes, zeroLines: scatter.zeroLines, value: scatter.value })
    return Math.max(1, ...[...tickLabelsOf(axes.x, scatter, locale), ...tickLabelsOf(axes.y, scatter, locale)].map((label) => label.length))
}

function dashboardGeometry(longestTick: number): ScatterGeometry {
    const tickFont = 12
    const left = Math.max(44, Math.round((tickFont * 0.7) + (longestTick * tickFont * 0.62) + 4))
    const right = 16
    const plot = DASHBOARD_WIDTH - left - right
    return { width: DASHBOARD_WIDTH, height: 28 + plot + 46, left, top: 28, plot, tickFont, dotRadius: 5, thin: false, titles: true }
}

// the projector's square: the room-sized ticks of a figure in one of the
// two rows, the plot area as large as the box allows (side: the smaller of
// its height and the width left beside the text); the axis titles stand in
// the text column
function fillGeometry(box: { width: number; height: number; viewportMin: number }, longestTick: number, fillScale: number): ScatterGeometry {
    const { tickFont } = scaledFillFontSizes(box.viewportMin, fillScale)
    const left = Math.round((tickFont * 0.7) + (longestTick * tickFont * 0.62) + (tickFont * 0.4))
    const right = Math.round(tickFont * 1.2)
    const top = Math.round(tickFont * 0.8)
    const bottom = Math.round(tickFont * 1.7)
    const plot = Math.max(40, Math.min(box.width - left - right, box.height - top - bottom))
    return { width: left + plot + right, height: top + plot + bottom, left, top, plot, tickFont, dotRadius: Math.min(8, Math.max(4, tickFont * 0.34)), thin: true, titles: false }
}

function ScatterSvg({ scatter, texts, geometry, className }: { scatter: PresenterScatter; texts: ScatterTexts; geometry: ScatterGeometry; className?: string }) {
    const axes = scatterAxes(scatter.points, { equalAxes: scatter.equalAxes, zeroLines: scatter.zeroLines, value: scatter.value })
    const { width, height, left, top, plot, tickFont } = geometry
    const spanX = axes.x.domainMax - axes.x.domainMin || 1
    const spanY = axes.y.domainMax - axes.y.domainMin || 1
    const getX = (value: number) => left + (((value - axes.x.domainMin) / spanX) * plot)
    const getY = (value: number) => top + plot - (((value - axes.y.domainMin) / spanY) * plot)
    const locale = useLocale()
    const xLabels = tickLabelsOf(axes.x, scatter, locale)
    const yLabels = tickLabelsOf(axes.y, scatter, locale)
    const longestX = Math.max(1, ...xLabels.map((label) => label.length))
    // labels never pile up: by height on the y axis, by width on the x axis
    // (a zero keeps its label)
    const xGrid = axisTickLabelGrid(plot, axes.x.ticks, longestX * tickFont * 0.62, 1.2)
    const yGrid = geometry.thin ? axisTickLabelGrid(plot, axes.y.ticks, tickFont) : { step: 1, offset: 0 }
    const inside = (value: number, axis: PresenterPlotAxis) => value >= Math.min(axis.domainMin, axis.domainMax) && value <= Math.max(axis.domainMin, axis.domainMax)
    const diagonalFrom = Math.max(axes.x.domainMin, axes.y.domainMin)
    const diagonalTo = Math.min(axes.x.domainMax, axes.y.domainMax)
    return (
        <svg viewBox={`0 0 ${width} ${height}`} width={geometry.thin ? width : undefined} height={geometry.thin ? height : undefined} className={className} role="img" aria-label={texts.aria}>
            {axes.y.ticks.map((tick, index) => (
                <g key={`y_${tick}`}>
                    <line x1={left} x2={left + plot} y1={getY(tick)} y2={getY(tick)} stroke="currentColor" strokeOpacity="0.12" />
                    <text x={left - (tickFont * 0.7)} y={getY(tick) + (tickFont * 0.34)} textAnchor="end" className="fill-muted-foreground" style={{ fontSize: tickFont }}>
                        {index % yGrid.step === yGrid.offset ? yLabels[index] : null}
                    </text>
                </g>
            ))}
            {axes.x.ticks.map((tick, index) => (
                <g key={`x_${tick}`}>
                    <line x1={getX(tick)} x2={getX(tick)} y1={top} y2={top + plot} stroke="currentColor" strokeOpacity="0.12" />
                    <text x={getX(tick)} y={top + plot + (tickFont * 1.3)} textAnchor="middle" className="fill-muted-foreground" style={{ fontSize: tickFont }}>
                        {index % xGrid.step === xGrid.offset ? xLabels[index] : null}
                    </text>
                </g>
            ))}
            {/* the axes */}
            <line x1={left} x2={left + plot} y1={top + plot} y2={top + plot} stroke="currentColor" strokeOpacity="0.25" />
            <line x1={left} x2={left} y1={top} y2={top + plot} stroke="currentColor" strokeOpacity="0.25" />
            {/* both zero lines, dashed and stronger than the grid */}
            {scatter.zeroLines && inside(0, axes.x) && (
                <line x1={getX(0)} x2={getX(0)} y1={top} y2={top + plot} stroke="currentColor" strokeOpacity="0.55" strokeWidth={1.5} strokeDasharray="6 4" data-scatter-zero="x" />
            )}
            {scatter.zeroLines && inside(0, axes.y) && (
                <line x1={left} x2={left + plot} y1={getY(0)} y2={getY(0)} stroke="currentColor" strokeOpacity="0.55" strokeWidth={1.5} strokeDasharray="6 4" data-scatter-zero="y" />
            )}
            {/* the same value in both */}
            {scatter.diagonal && diagonalTo > diagonalFrom && (
                <line
                    x1={getX(diagonalFrom)}
                    y1={getY(diagonalFrom)}
                    x2={getX(diagonalTo)}
                    y2={getY(diagonalTo)}
                    // an explicit colour: the projector's white box inherits a light text colour
                    stroke="hsl(var(--muted-foreground))"
                    strokeOpacity="0.85"
                    strokeWidth={2}
                    strokeDasharray="8 6"
                    data-scatter-diagonal=""
                />
            )}
            <g>
                {scatter.points.map(([x, y], index) => (
                    <circle key={index} cx={getX(x)} cy={getY(y)} r={geometry.dotRadius} fill="hsl(var(--primary))" fillOpacity={0.55} data-scatter-point="" />
                ))}
            </g>
            {/* the y title at the top left (as the conditions plot's axis title), the x title under the axis */}
            {geometry.titles && <text x={left} y={tickFont * 1.1} className="fill-muted-foreground font-medium" style={{ fontSize: tickFont }} data-scatter-y-title="">{texts.yTitle}</text>}
            {geometry.titles && <text x={left + (plot / 2)} y={height - (tickFont * 0.45)} textAnchor="middle" className="fill-muted-foreground font-medium" style={{ fontSize: tickFont }} data-scatter-x-title="">{texts.xTitle}</text>}
        </svg>
    )
}

// the anonymous pairs while too few persons have both values: the rows
// sorted (no arrival order), the values in the axis titles' unit
function PairTable({ scatter, texts, projector, rows }: { scatter: PresenterScatter; texts: ScatterTexts; projector: boolean; rows: Array<[number, number]> }) {
    const locale = useLocale()
    return (
        <table className={cn("border-collapse tabular-nums", projector ? "text-[calc(clamp(0.7rem,1.55vmin,1.1rem)*var(--projector-fit,1))]" : "text-sm")}>
            <caption className="sr-only">{texts.title}</caption>
            <thead>
                <tr className={cn("border-b align-bottom", projector ? "border-slate-200 text-slate-500" : "border-border/70 text-muted-foreground")}>
                    <th scope="col" className={cn("px-2 text-end font-medium leading-tight", projector ? "py-[0.4vmin] text-[0.85em]" : "py-1.5")}>{texts.xTitle}</th>
                    <th scope="col" className={cn("px-2 text-end font-medium leading-tight", projector ? "py-[0.4vmin] text-[0.85em]" : "py-1.5")}>{texts.yTitle}</th>
                </tr>
            </thead>
            <tbody>
                {rows.map(([x, y], index) => (
                    <tr key={index} className={projector ? "border-b border-slate-100" : "border-b border-border/40"} data-scatter-pair="">
                        <td className={cn("whitespace-nowrap px-2 text-end", projector ? "py-[0.35vmin]" : "py-1")}>{formatMetricNumber(x, scatter.value, locale)}</td>
                        <td className={cn("whitespace-nowrap px-2 text-end", projector ? "py-[0.35vmin]" : "py-1")}>{formatMetricNumber(y, scatter.value, locale)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

function DashboardScatter({ scatter, mode }: { scatter: PresenterScatter; mode: ScatterMode }) {
    const texts = useScatterTexts(scatter)
    const locale = useLocale()
    const longestTick = longestTickChars(scatter, locale)
    return (
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm" data-presenter-scatter={scatter.id} data-scatter-mode={mode}>
            <div className="space-y-1">
                <div className="text-lg font-semibold tracking-tight text-foreground">{texts.title}</div>
                {mode !== "empty" && <p className="text-sm leading-relaxed text-muted-foreground">{texts.description}</p>}
            </div>
            {mode === "empty" ? (
                <p className="mt-2 text-sm leading-relaxed text-foreground/80" data-scatter-empty="">{texts.empty}</p>
            ) : mode === "table" ? (
                <div className="mt-4 space-y-3">
                    <p className="text-sm font-medium leading-relaxed text-foreground/80" data-scatter-below-min="">{texts.caption}</p>
                    <div className="overflow-x-auto">
                        <PairTable scatter={scatter} texts={texts} projector={false} rows={scatter.points} />
                    </div>
                </div>
            ) : (
                <div className="mt-4">
                    <ScatterSvg scatter={scatter} texts={texts} geometry={dashboardGeometry(longestTick)} className="mx-auto block h-auto w-full max-w-[28rem]" />
                </div>
            )}
            {mode !== "empty" && (texts.diagonal || texts.sampled || texts.signs) && (
                <div className="mt-3 space-y-1 text-sm leading-relaxed text-foreground/80">
                    {mode === "plot" && texts.diagonal && <p data-scatter-diagonal-note="">{texts.diagonal}</p>}
                    {mode === "plot" && texts.sampled && <p className="text-muted-foreground" data-scatter-sampled="">{texts.sampled}</p>}
                    {texts.signs && <p className="tabular-nums" data-scatter-signs="">{texts.signs}</p>}
                </div>
            )}
        </div>
    )
}

// the sign counts as lines (the message's parts), so they stand beside the
// square in a narrow column; in a short row on one line, the parts joined
// by " · " again (the text column's data-scatter-signs-layout "inline").
// Fixer: as lines every part starts with a capital ("Sign changed: 0", "A
// zero: 0"; ::first-letter applies to the block lines only, so the sentence
// on one line keeps the message's own spelling)
function SignLines({ text, className }: { text: string; className?: string }) {
    return (
        <div className={className} data-scatter-signs="">
            {text.split(" · ").map((part, index) => (
                <div key={index} className="first-letter:uppercase group-data-[scatter-signs-layout=inline]/scatter-text:inline">
                    {index > 0 && <span className="hidden group-data-[scatter-signs-layout=inline]/scatter-text:inline"> · </span>}
                    {part}
                </div>
            ))}
        </div>
    )
}

// the text column's sizes: room-sized, smaller by the fit (--scatter-text-fit,
// fitScatterText) but never under 12 px
const SCATTER_TEXT = {
    title: "text-[length:max(0.75rem,calc(clamp(1rem,2vmin,1.5rem)*var(--scatter-text-fit,1)))]",
    axes: "text-[length:max(0.75rem,calc(clamp(0.8rem,1.6vmin,1.2rem)*var(--scatter-text-fit,1)))]",
    signs: "text-[length:max(0.75rem,calc(clamp(0.85rem,1.8vmin,1.3rem)*var(--scatter-text-fit,1)))]",
    note: "text-[length:max(0.75rem,calc(clamp(0.8rem,1.6vmin,1.2rem)*var(--scatter-text-fit,1)))]"
}

// review fix (v0.18.0): the text column never runs past the card: fitted to
// the row's height after every render (cheap while the text and the size
// stay the same), on resize and once the web font has loaded; the state is
// set on the element directly (as ProjectorFitBox does), so the fitted
// column is what the first frame shows. Too tall even at the smallest text:
// it starts at the top and the card clips it at its border.
function useScatterTextFit() {
    const columnRef = useRef<HTMLDivElement>(null)
    const signatureRef = useRef("")
    const fit = useCallback((force: boolean) => {
        const column = columnRef.current
        const room = column?.parentElement
        if (!column || !room) return
        const signature = `${window.innerWidth}x${window.innerHeight}|${room.clientWidth}x${room.clientHeight}|${column.textContent ?? ""}`
        if (!force && signature === signatureRef.current) return
        const apply = (inline: boolean, scale: number) => {
            column.dataset.scatterSignsLayout = inline ? "inline" : "lines"
            if (scale === 1) column.style.removeProperty("--scatter-text-fit")
            else column.style.setProperty("--scatter-text-fit", String(scale))
        }
        column.style.alignSelf = ""
        const result = fitScatterText((inline, scale) => {
            apply(inline, scale)
            return column.getBoundingClientRect().height > room.clientHeight + 1
        })
        apply(result.inline, result.scale)
        column.dataset.scatterTextFit = String(result.scale)
        if (result.overflow) {
            column.style.alignSelf = "flex-start"
            column.dataset.scatterTextOverflow = ""
        } else {
            delete column.dataset.scatterTextOverflow
        }
        signatureRef.current = signature
    }, [])
    useLayoutEffect(() => fit(false))
    useEffect(() => {
        let active = true
        const onResize = () => fit(true)
        window.addEventListener("resize", onResize)
        void document.fonts?.ready.then(() => {
            if (active) fit(true)
        })
        return () => {
            active = false
            window.removeEventListener("resize", onResize)
        }
    }, [fit])
    return columnRef
}

// the projector's companion: the square sized to the row with the title,
// its n and the sign counts beside it; the pair table (inside the
// projector's fit box) and the empty text as the other modes
function ProjectorScatter({ scatter, mode, fillScale }: { scatter: PresenterScatter; mode: ScatterMode; fillScale: number }) {
    const texts = useScatterTexts(scatter)
    const { ref: fillRef, box } = useFillBox(mode === "plot")
    const columnRef = useScatterTextFit()
    const locale = useLocale()
    if (mode === "empty") {
        return (
            <div className="flex min-h-0 flex-1 flex-col justify-center text-center text-slate-900" data-presenter-scatter={scatter.id} data-scatter-mode={mode}>
                <div className="text-[clamp(1rem,2.2vmin,1.6rem)] font-semibold">{texts.title}</div>
                <div className="mt-[0.6vmin] text-[clamp(0.9rem,2vmin,1.4rem)] leading-snug text-slate-700">{texts.empty}</div>
            </div>
        )
    }
    if (mode === "table") {
        // the row is short and wide: the text beside the pairs, and the pairs
        // in up to three column groups of about three rows (nine rows at most
        // below the default minimum), so the table keeps a readable size
        const groups = scatterColumnGroups(scatter.points)
        const note = "text-[calc(clamp(0.75rem,1.5vmin,1.1rem)*var(--projector-fit,1)*var(--projector-fit-note,1))] leading-snug text-slate-700"
        return (
            <div className="flex w-full items-center justify-center gap-[3vmin] text-slate-900" data-presenter-scatter={scatter.id} data-scatter-mode={mode}>
                <div className="flex min-w-0 max-w-[45%] flex-col gap-[0.6vmin] text-left rtl:text-right">
                    <div className="text-[calc(clamp(0.9rem,2vmin,1.5rem)*var(--projector-fit,1))] font-semibold leading-tight">{texts.title} · {texts.count}</div>
                    <div className={note} data-scatter-below-min="">{texts.caption}</div>
                    {texts.signs && <div className={cn(note, "tabular-nums")} data-scatter-signs="">{texts.signs}</div>}
                </div>
                <div className="flex shrink-0 items-start gap-x-[3vmin]">
                    {groups.map((group, index) => <PairTable key={index} scatter={scatter} texts={texts} projector rows={group} />)}
                </div>
            </div>
        )
    }
    // the square: as before, beside a text column of at most 45 % of the
    // row and 40 vmin; the text column then takes all the width the square
    // leaves (review fix: in a short, wide row a long title stays on one
    // line instead of growing the column past the card)
    const textWidth = box ? Math.min(box.width * 0.45, box.viewportMin * 0.4) : 0
    const square: FillBox | null = box ? { width: Math.max(0, box.width - textWidth), height: box.height, viewportMin: box.viewportMin } : null
    const longestTick = longestTickChars(scatter, locale)
    const geometry = square ? fillGeometry(square, longestTick, fillScale) : null
    const textMaxWidth = box && geometry ? Math.max(textWidth, box.width - geometry.width - (box.viewportMin * 0.025)) : 0
    return (
        <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-border/80 bg-card px-4 py-2 shadow-sm" data-presenter-scatter={scatter.id} data-scatter-mode={mode}>
            {/* the SVG is out of flow, so its size never feeds back into the measured box */}
            <div ref={fillRef} className="relative min-h-0 flex-1">
                {geometry && (
                    <div className="absolute inset-0 flex items-center justify-center gap-[2.5vmin]">
                        <ScatterSvg scatter={scatter} texts={texts} geometry={geometry} className="shrink-0 text-slate-900" />
                        <div ref={columnRef} className="group/scatter-text flex min-w-0 shrink flex-col gap-[0.8vmin] text-left rtl:text-right" style={{ maxWidth: textMaxWidth }} data-scatter-text="">
                            <div className={cn(SCATTER_TEXT.title, "font-semibold leading-tight tracking-tight text-foreground")} data-scatter-title="">{texts.title} · {texts.count}</div>
                            {/* the axes, named here (the square keeps its room for the dots) */}
                            <div className={cn(SCATTER_TEXT.axes, "leading-snug text-slate-700")} data-scatter-axis-titles="">
                                <div><span className="font-semibold">x</span>: {texts.xTitle}</div>
                                <div><span className="font-semibold">y</span>: {texts.yTitle}</div>
                            </div>
                            {texts.signs && <SignLines text={texts.signs} className={cn(SCATTER_TEXT.signs, "leading-snug tabular-nums text-slate-700")} />}
                            {texts.diagonal && <div className={cn(SCATTER_TEXT.note, "leading-snug text-slate-600")} data-scatter-diagonal-note="">{texts.diagonal}</div>}
                            {texts.sampled && <div className={cn(SCATTER_TEXT.note, "leading-snug text-slate-600")} data-scatter-sampled="">{texts.sampled}</div>}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export function PairScatter({ scatter, variant, fillScale = 1 }: { scatter: PresenterScatter; variant: "dashboard" | "projector"; fillScale?: number }) {
    const mode = scatterMode(scatter)
    return variant === "projector"
        ? <ProjectorScatter scatter={scatter} mode={mode} fillScale={fillScale} />
        : <DashboardScatter scatter={scatter} mode={mode} />
}
