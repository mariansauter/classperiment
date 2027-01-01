"use client"

// "Two paired measures" (v0.16.1): a task that shows two within-person
// differences with equal weight (the font-size task: expected recall and
// actual recall, each large minus small print) gets them side by side in
// place of the single hero number, on the dashboard, the projector and in
// the compact device columns; the dashboard adds every person's two
// differences as dots (no names, never published). Also the line of the
// task's reasons for finished runs outside the main result.
// v0.16.4 (the truth effect): the first measure can lead (emphasis
// "first": the headline large, the second smaller under it), every measure
// can show its own n (measures over their own people), and the dot plot
// can use a finer step (scale points).
// v0.18.0 (Lane Q3): with followLayout "stack" every follow measure stands
// in one column beside the lead on the projector (pairedMeasuresLayout);
// where the stack would be taller than the lead (or a number would not fit
// its cell) it stands under the lead instead (pairedStackArrangement); the
// device columns decide together and share one header height
// (PairedStackGroup, pairedStackGroupArrangement).

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { useLocale, useTranslations } from "next-intl"

import { formatMetricNumber, formatMetricValue, getMetricUnit, translateMaybe } from "@/components/presenter/ConditionsPlot"
import { formatPresenterNumber, hasPresenterInterval, presenterUnitSuffix, type InstructorPresenterSnapshot, type PresenterNotInMainReason, type PresenterPairedMeasure, type PresenterValueSpec } from "@/lib/tasks/instructorPresenter"
import { dotPlotLabelChars, dotPlotLabelLines, pairedMeasuresLayout, pairedStackGroupArrangement, type PairedStackArrangement, type PairedStackMeasurement } from "@/lib/pairedMeasuresLayout"
import { cn } from "@/lib/utils"

type PairedMeasuresData = NonNullable<InstructorPresenterSnapshot["pairedMeasures"]>
type HeaderVariant = "dashboard" | "compact" | "projector" | "projectorColumn"

// one measure: its name, the class mean and the interval (and its n);
// "follow": the second measure under a leading one, smaller
function MeasureBlock({ measure, variant, showCount, follow = false }: { measure: PresenterPairedMeasure; variant: HeaderVariant; showCount: boolean; follow?: boolean }) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const locale = useLocale()
    const translate = useTranslations()
    const projector = variant === "projector" || variant === "projectorColumn"
    const unit = getMetricUnit(measure.value, translate)
    return (
        <div className={cn("min-w-0", projector ? "text-center" : "")} data-paired-measure={measure.id}>
            <div className={cn(
                "font-semibold leading-snug",
                variant === "projector" ? "text-[clamp(1rem,2.4vmin,1.9rem)] text-indigo-100/85" : variant === "projectorColumn" ? "text-[clamp(0.85rem,1.8vmin,1.35rem)] text-indigo-100/85" : "text-sm text-foreground/80"
            )}>
                {translateMaybe(translate, measure.labelKey, measure.label)}
            </div>
            <div className={cn(
                "whitespace-nowrap font-black leading-none tracking-tight",
                follow
                    ? variant === "projector" ? "mt-[0.8vmin] text-[clamp(1.6rem,5vmin,4.5rem)] text-white/90" : variant === "projectorColumn" ? "mt-[0.5vmin] text-[clamp(1.2rem,3.4vmin,3rem)] text-white/90" : "mt-1.5 text-2xl text-primary sm:text-3xl"
                    : variant === "projector" ? "mt-[1vmin] text-[clamp(2.25rem,8vmin,7.5rem)] text-white" : variant === "projectorColumn" ? "mt-[0.6vmin] text-[clamp(1.6rem,5vmin,4.25rem)] text-white" : variant === "compact" ? "mt-2 text-3xl text-primary" : "mt-2 text-4xl text-primary sm:text-5xl"
            )}>
                {/* the unit in smaller type beside the number (v0.16.4: a long
                    unit such as "Skalenpunkte" never wraps the number) */}
                {measure.metric
                    ? unit && unit !== "°"
                        ? <>{formatMetricNumber(measure.metric.mean, measure.value, locale)}<span className="ms-[0.25em] text-[0.5em] font-bold">{unit}</span></>
                        : formatMetricValue(measure.metric.mean, measure.value, translate, locale)
                    : t("noMetric")}
            </div>
            {measure.metric && (
                <div className={cn(
                    variant === "projector" ? "mt-[1vmin] text-[clamp(0.85rem,1.8vmin,1.3rem)] text-indigo-100/70" : variant === "projectorColumn" ? "mt-[0.5vmin] text-[clamp(0.75rem,1.5vmin,1.1rem)] text-indigo-100/70" : "mt-2 text-sm font-medium text-foreground/75"
                )}>
                    {hasPresenterInterval(measure.metric)
                        ? t("heroConfidence", {
                            low: formatMetricNumber(measure.metric.ciLow, measure.value, locale),
                            high: formatMetricNumber(measure.metric.ciHigh, measure.value, locale),
                            unitSuffix: presenterUnitSuffix(unit)
                        })
                        : t("heroNoInterval", { count: measure.metric.count })}
                    {/* own people (v0.16.4): every measure names its n */}
                    {showCount && hasPresenterInterval(measure.metric) && <span className="whitespace-nowrap" data-paired-measure-count={measure.metric.count}> · {t("seriesCount", { count: measure.metric.count })}</span>}
                </div>
            )}
        </div>
    )
}

// v0.18.0 (Lane Q3): a follow measure in the stack beside the lead
// (followLayout "stack", projector only): its name, then the number with
// its interval line beside it (on the baseline; under it where the row is
// too narrow), a little smaller than the device columns' follow sizes and
// smaller again in a device column, so two stacked measures stay within
// the lead block's height also when the interval line wraps. The name, the
// unit and the interval line keep at least 12 px on the projector and in a
// device column (the existing follow block's floor; fixer: the main
// projector's unit and interval line were 10.8 and 11.2 px at 1280 x 720);
// where the stack then does not fit beside the lead, it stands under it
// (PairedMeasuresHeader)
function StackedFollowMeasure({ measure, column, showCount }: { measure: PresenterPairedMeasure; column: boolean; showCount: boolean }) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const locale = useLocale()
    const translate = useTranslations()
    const unit = getMetricUnit(measure.value, translate)
    return (
        <div className="min-w-0 text-center" data-paired-measure={measure.id} data-paired-follow="">
            <div className={cn("font-semibold leading-tight text-indigo-100/85", column ? "text-[clamp(0.75rem,1.3vmin,1rem)]" : "text-[clamp(0.8rem,1.6vmin,1.25rem)]")}>
                {translateMaybe(translate, measure.labelKey, measure.label)}
            </div>
            <div className={cn("flex flex-wrap items-baseline justify-center gap-x-[1.2vmin]", column ? "mt-[0.3vmin]" : "mt-[0.4vmin]")}>
                <span className={cn("whitespace-nowrap font-black leading-none tracking-tight text-white/90", column ? "text-[clamp(0.95rem,2.4vmin,2rem)]" : "text-[clamp(1.1rem,3vmin,2.75rem)]")}>
                    {measure.metric
                        ? unit && unit !== "°"
                            ? <>{formatMetricNumber(measure.metric.mean, measure.value, locale)}<span className="ms-[0.25em] text-[length:max(0.5em,0.75rem)] font-bold">{unit}</span></>
                            : formatMetricValue(measure.metric.mean, measure.value, translate, locale)
                        : t("noMetric")}
                </span>
                {measure.metric && (
                    <span className={cn("leading-tight text-indigo-100/70", column ? "text-[clamp(0.75rem,1.15vmin,0.9rem)]" : "text-[clamp(0.75rem,1.35vmin,1.05rem)]")}>
                        {hasPresenterInterval(measure.metric)
                            ? t("heroConfidence", {
                                low: formatMetricNumber(measure.metric.ciLow, measure.value, locale),
                                high: formatMetricNumber(measure.metric.ciHigh, measure.value, locale),
                                unitSuffix: presenterUnitSuffix(unit)
                            })
                            : t("heroNoInterval", { count: measure.metric.count })}
                        {showCount && hasPresenterInterval(measure.metric) && <span className="whitespace-nowrap" data-paired-measure-count={measure.metric.count}> · {t("seriesCount", { count: measure.metric.count })}</span>}
                    </span>
                )}
            </div>
        </div>
    )
}

// v0.18.0 (Lane Q3, review fix): the stack stands beside the lead while it
// is no taller than the lead block and nothing overflows its cell, else
// under the lead (a narrow device column on a 1280 x 720 projector with
// entry 38's long names). Decided on the "beside" layout after every render
// (cheap while the text and the size stay the same), on resize and once the
// web font has loaded; the attribute is set on the element directly, so the
// switch happens before the frame is painted (as ProjectorFitBox does).
// Fixer: the stacked headers of one group (the projector's device columns,
// PairedStackGroup) decide together and share the tallest one's height, so
// the two columns keep one layout and their figures one size; once under, a
// group stays under while the window keeps its size (no back and forth on a
// live update; pairedStackGroupArrangement). Without a group (the main
// projector) a header is a group of its own.
interface PairedStackGroupState {
    headers: Set<HTMLDivElement>
    // the window and the headers' widths the arrangement was decided for
    viewport: string
    arrangement: PairedStackArrangement | null
    // the viewport and every header's text at the last decision
    signature: string
}

const createStackGroup = (): PairedStackGroupState => ({ headers: new Set(), viewport: "", arrangement: null, signature: "" })

const PairedStackGroupContext = createContext<PairedStackGroupState | null>(null)

// the stacked headers inside decide their arrangement together and share one
// height (the projector's device columns); renders no element of its own
export function PairedStackGroup({ children }: { children: ReactNode }) {
    const [group] = useState(createStackGroup)
    return <PairedStackGroupContext.Provider value={group}>{children}</PairedStackGroupContext.Provider>
}

function measureStack(header: HTMLDivElement): PairedStackMeasurement | null {
    const lead = header.querySelector<HTMLElement>(":scope > [data-paired-measure]")
    const stack = header.querySelector<HTMLElement>(":scope > [data-paired-follow-stack]")
    if (!lead || !stack) return null
    return {
        leadHeight: lead.getBoundingClientRect().height,
        stackHeight: stack.getBoundingClientRect().height,
        overflows: lead.scrollWidth > lead.clientWidth + 1 || stack.scrollWidth > stack.clientWidth + 1
    }
}

// force: a new window size or the loaded web font, decided afresh
function arrangeStackGroup(group: PairedStackGroupState, force: boolean) {
    const headers = [...group.headers].filter((header) => header.isConnected)
    if (headers.length === 0) return
    const viewport = `${window.innerWidth}x${window.innerHeight}|${headers.map((header) => header.parentElement?.clientWidth ?? 0).join(",")}`
    const signature = `${viewport}|${headers.map((header) => header.textContent ?? "").join("|")}`
    if (!force && signature === group.signature) return
    const previous = !force && viewport === group.viewport ? group.arrangement : null
    for (const header of headers) header.style.minHeight = ""
    let arrangement: PairedStackArrangement = "under"
    if (previous !== "under") {
        for (const header of headers) header.dataset.pairedArrangement = "beside"
        const measured = headers.map(measureStack).filter((item): item is PairedStackMeasurement => item !== null)
        arrangement = pairedStackGroupArrangement(measured, previous)
    }
    for (const header of headers) header.dataset.pairedArrangement = arrangement
    if (headers.length > 1) {
        const tallest = Math.max(...headers.map((header) => header.getBoundingClientRect().height))
        for (const header of headers) header.style.minHeight = `${Math.ceil(tallest)}px`
    }
    group.viewport = viewport
    group.arrangement = arrangement
    group.signature = signature
}

function useStackArrangement() {
    const headerRef = useRef<HTMLDivElement>(null)
    const shared = useContext(PairedStackGroupContext)
    const [own] = useState(createStackGroup)
    const group = shared ?? own
    useLayoutEffect(() => {
        const header = headerRef.current
        if (!header) return
        group.headers.add(header)
        return () => {
            group.headers.delete(header)
        }
    }, [group])
    useLayoutEffect(() => arrangeStackGroup(group, false))
    useEffect(() => {
        let active = true
        const onResize = () => arrangeStackGroup(group, true)
        window.addEventListener("resize", onResize)
        void document.fonts?.ready.then(() => {
            if (active) arrangeStackGroup(group, true)
        })
        return () => {
            active = false
            window.removeEventListener("resize", onResize)
        }
    }, [group])
    return headerRef
}

// v0.18.0 (Lane Q3, opt-in followLayout "stack"): the lead in the wider
// cell as before, every other measure stacked in ONE column beside it
// (entry 38: three measures), so no measure wraps under the lead; the
// header may use the full width of the projector's content box, so a
// follow measure's number and interval line stay on one row. In a device
// column (projectorColumn) the two cells are equal, so a long follow name
// keeps to one line where the column allows; where the stack still does not
// fit beside the lead, it stands under it (data-paired-arrangement "under").
// In a group (device columns) a shorter header gets the tallest one's height
// as its min-height; its rows stay at the top (content-start), so the leads
// of both columns start on one line
function StackedHeader({ data, variant, showCount }: { data: PairedMeasuresData; variant: "projector" | "projectorColumn"; showCount: boolean }) {
    const headerRef = useStackArrangement()
    const column = variant === "projectorColumn"
    const [lead, ...rest] = data.measures
    return (
        <div
            ref={headerRef}
            className={cn(
                "grid w-full max-w-[min(1400px,92vw)] content-start items-end gap-[4vmin] data-[paired-arrangement=under]:grid-cols-1",
                column ? "grid-cols-[minmax(0,1fr)_minmax(0,1fr)] data-[paired-arrangement=under]:gap-y-[1vmin]" : "grid-cols-[minmax(0,3fr)_minmax(0,2fr)] data-[paired-arrangement=under]:gap-y-[1.5vmin]"
            )}
            data-paired-measures=""
            data-paired-emphasis="first"
            data-paired-layout="stack"
        >
            <MeasureBlock measure={lead} variant={variant} showCount={showCount} />
            <div className={cn("flex min-w-0 flex-col", column ? "gap-[0.6vmin]" : "gap-[1.2vmin]")} data-paired-follow-stack="">
                {rest.map((measure) => <StackedFollowMeasure key={measure.id} measure={measure} column={column} showCount={showCount} />)}
            </div>
        </div>
    )
}

export function PairedMeasuresHeader({ data, variant }: { data: PairedMeasuresData; variant: HeaderVariant }) {
    const projector = variant === "projector" || variant === "projectorColumn"
    const showCount = data.showCounts === true
    const layout = pairedMeasuresLayout(data, variant)
    if (layout === "leadStack" && (variant === "projector" || variant === "projectorColumn")) return <StackedHeader data={data} variant={variant} showCount={showCount} />
    // the first measure leads, the others follow under it (v0.16.4); on the
    // projector beside it, so the figure keeps its height
    if (layout === "leadFollow" || layout === "column") {
        const [lead, ...rest] = data.measures
        return (
            <div
                className={cn(projector ? "grid w-full max-w-[min(1100px,90vw)] grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-end gap-[4vmin]" : "flex flex-col gap-4")}
                data-paired-measures=""
                data-paired-emphasis="first"
            >
                <MeasureBlock measure={lead} variant={variant} showCount={showCount} />
                {rest.map((measure) => <MeasureBlock key={measure.id} measure={measure} variant={variant} showCount={showCount} follow />)}
            </div>
        )
    }
    return (
        <div className={cn("keep-ltr grid gap-4", projector ? "w-full max-w-[min(1100px,90vw)] grid-cols-2 gap-[4vmin]" : "sm:grid-cols-2")} data-paired-measures="">
            {data.measures.map((measure) => <MeasureBlock key={measure.id} measure={measure} variant={variant} showCount={showCount} />)}
        </div>
    )
}

export function NotInMainReasonsLine({ reasons, className }: { reasons: PresenterNotInMainReason[]; className?: string }) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const translate = useTranslations()
    if (reasons.length === 0) return null
    return (
        <p className={className ?? "text-sm text-muted-foreground tabular-nums"} data-presenter-reasons="">
            {t("reasonsLine", { reasons: reasons.map((reason) => t("reasonsLineItem", { label: translateMaybe(translate, reason.labelKey, reason.label), count: reason.count })).join(" · ") })}
        </p>
    )
}

// every person's differences, one dot each, a column per measure on one
// axis with the zero line; small horizontal offsets keep equal values apart.
// step (v0.16.4): the axis rounds its span to this step (10 by default; 1
// for scale points); a row may miss a value (a measure over its own people)
export function DifferenceDotPlot({ measures, values, value, step = 10 }: {
    measures: Array<{ id: string; label: string; labelKey?: string }>
    values: Array<Array<number | null>>
    value: PresenterValueSpec
    step?: number
}) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const translate = useTranslations()
    const locale = useLocale()
    if (values.length === 0 || measures.length === 0) return null
    const all = values.flat().filter((entry): entry is number => typeof entry === "number" && Number.isFinite(entry))
    const extent = Math.max(step, ...all.map((entry) => Math.abs(entry)))
    const span = Math.ceil(extent / step) * step
    // ticks at half the span keep one decimal where they need it
    const tickDecimals = Number.isInteger(span / 2) ? 0 : 1
    const width = 820
    // v0.18.0 (Lane Q3): a measure's name longer than its column (three
    // measures with long names, entry 38) wraps into lines under the
    // column, and the drawing grows by those lines; names that fit stay one
    // line, as before (fixer: never broken directly after a dash, preferably
    // after the colon, every column alike: dotPlotLabelLines)
    const columnChars = dotPlotLabelChars((width - 64 - 24) / measures.length)
    const labelTexts = measures.map((measure) => translateMaybe(translate, measure.labelKey, measure.label))
    const labelLines = dotPlotLabelLines(labelTexts, columnChars)
    const extraLines = Math.max(0, ...labelLines.map((lines) => lines.length - 1))
    const height = 300 + (extraLines * 17)
    const margin = { top: 20, right: 24, bottom: 44 + (extraLines * 17), left: 64 }
    const plotWidth = width - margin.left - margin.right
    const plotHeight = height - margin.top - margin.bottom
    const getY = (entry: number) => margin.top + plotHeight - (((entry + span) / (2 * span)) * plotHeight)
    const columnX = (index: number) => margin.left + (plotWidth * (index + 0.5)) / measures.length
    const ticks = [-span, -span / 2, 0, span / 2, span]
    const unit = getMetricUnit(value, translate)

    return (
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm" data-difference-dots="">
            <div className="space-y-1">
                <div className="text-lg font-semibold tracking-tight text-foreground">{t("differencesTitle")}</div>
                <p className="text-sm leading-relaxed text-muted-foreground">{t("differencesDescription", { count: values.length })}</p>
            </div>
            <svg viewBox={`0 0 ${width} ${height}`} className="mt-4 h-auto w-full" role="img" aria-label={t("differencesTitle")}>
                {ticks.map((tick) => (
                    <g key={`tick_${tick}`}>
                        <line x1={margin.left} x2={width - margin.right} y1={getY(tick)} y2={getY(tick)} stroke="currentColor" strokeOpacity={tick === 0 ? 0.5 : 0.12} strokeDasharray={tick === 0 ? "6 4" : undefined} />
                        <text x={margin.left - 10} y={getY(tick) + 4} textAnchor="end" className="fill-muted-foreground" style={{ fontSize: 12 }}>
                            {formatPresenterNumber(tick, { ...value, decimals: tickDecimals }, locale)}
                        </text>
                    </g>
                ))}
                <text x={margin.left} y={12} className="fill-muted-foreground font-medium" style={{ fontSize: 12 }}>{unit}</text>
                {measures.map((measure, column) => (
                    <g key={measure.id}>
                        {values.map((row, person) => {
                            const entry = row[column]
                            if (typeof entry !== "number" || !Number.isFinite(entry)) return null
                            // a fixed spread by person: the same person sits at the same offset in both columns
                            const offset = (((person * 37) % 23) - 11) * 6
                            return <circle key={person} cx={columnX(column) + offset} cy={getY(entry)} r={5} fill="hsl(var(--primary))" fillOpacity={0.55} />
                        })}
                        <text x={columnX(column)} y={height - 14 - (extraLines * 17)} textAnchor="middle" className="fill-foreground font-semibold" style={{ fontSize: 14 }}>
                            {labelLines[column].length > 1
                                ? labelLines[column].map((line, index) => <tspan key={index} x={columnX(column)} dy={index === 0 ? 0 : 17}>{line}</tspan>)
                                : labelTexts[column]}
                        </text>
                    </g>
                ))}
            </svg>
        </div>
    )
}
