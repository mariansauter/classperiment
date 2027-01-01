"use client"

// Descriptive subgroups (v0.16.9, presenter option subgroups; transitive
// inference: the learning criterion reached or not). The groups formed
// themselves, they were never assigned: each shows its persons' values as
// anonymised dots, the equally weighted mean as a bar with its 95 %
// t-interval, and a dashed reference line (50 %); there is no difference
// between the groups and no headline that compares them. Under each group
// its own empty or small-group sentence. The panel stands in place of the
// hero box on the dashboard and in each device group; the projector draws
// the same figure after the reveal (v0.16.9 review: in the measured box,
// with the text sizes of the further figure beside it). Single values:
// never published.
//
// v0.17.0 (Lane G2): per-item subgroup sets (PresenterSubgroupSet, entry
// 21): one card per set with the groups' means, the difference of the two
// means with its Welch interval ("Δ = x points"), the share of one group as
// the dashed line, the set's own sentences and optionally the means as bars
// from 0; a grid of these cards takes the hero box's place (dashboard,
// device columns); the projector's 2 x 2 grid uses the same view model
// (useSubgroupSetView). The figure's options bars and dots are off and on
// by default, so the subgroups above draw exactly as before.

import { useId } from "react"
import { useLocale, useTranslations } from "next-intl"

import { formatMetricNumber, formatMetricValue, getMetricUnit, scaledFillFontSizes, translateMaybe, useFillBox, type FillBox } from "@/components/presenter/ConditionsPlot"
import { formatLabelValue } from "@/components/presenter/labelText"
import { AppEyebrow } from "@/components/ui/experience"
import { halveCjkLabel, hasCjk, labelChars, wrapCjkLabel } from "@/lib/cjkLabel"
import { hasPresenterInterval, presenterUnitSuffix, type PresenterSubgroupLevelData, type PresenterSubgroups, type PresenterSubgroupSet } from "@/lib/tasks/instructorPresenter"
import { cn } from "@/lib/utils"

// a deterministic jitter from the value's index, so the picture is stable
function jitter(index: number): number {
    const x = Math.sin(index * 12.9898 + 78.233) * 43758.5453
    return (x - Math.floor(x)) * 2 - 1
}

// em per character of the regular and the semibold UI font
const REFERENCE_CHAR_EM = 0.55
const NAME_CHAR_EM = 0.6

// the reference line's label in lines of at most this many characters;
// more than three lines are joined into the third, so a longer translation
// never loses words (v0.23; no English or German label reaches a fourth line)
function wrapWords(text: string, width: number): string[] {
    if (hasCjk(text)) return wrapCjkLabel(text, width, REFERENCE_CHAR_EM, 3)
    const lines: string[] = []
    for (const word of text.split(/\s+/).filter(Boolean)) {
        const last = lines[lines.length - 1]
        if (last !== undefined && `${last} ${word}`.length <= width) lines[lines.length - 1] = `${last} ${word}`
        else lines.push(word)
    }
    return lines.length <= 3 ? lines : [...lines.slice(0, 2), lines.slice(2).join(" ")]
}

// a group whose values are too few for a device column (the view by device)
function hiddenFor(level: PresenterSubgroupLevelData, minCount: number | undefined): boolean {
    return minCount !== undefined && (level.metric?.count ?? 0) < minCount
}

const clamp = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value))

// a group's name in two lines of about equal length
function twoLines(text: string): string[] {
    if (hasCjk(text)) return halveCjkLabel(text, NAME_CHAR_EM)
    const words = text.split(/\s+/).filter(Boolean)
    let best = [text]
    let bestLength = Infinity
    for (let split = 1; split < words.length; split++) {
        const lines = [words.slice(0, split).join(" "), words.slice(split).join(" ")]
        const longest = Math.max(lines[0].length, lines[1].length)
        if (longest < bestLength) {
            best = lines
            bestLength = longest
        }
    }
    return best
}

// the drawing's coordinate system and text sizes
interface DotGeometry {
    width: number
    height: number
    margin: { top: number; right: number; bottom: number; left: number }
    font: number
    labelFont: number
    // the reference label: characters per line, its text size and line step
    referenceWrap: number
    referenceFont: number
    referenceStep: number
    tickGap: number
    // the group names (one or two lines each): the first baseline under the
    // plot area, the step between lines, the gap to the "n =" line
    names: string[][]
    nameTop: number
    nameStep: number
    countGap: number
    // the axis title above the plot area (the projector, like the figure
    // beside it) or turned at the left (the dashboard)
    axisOnTop: boolean
    dotRadius: number
    spreadMax: number
    meanHalf: number
    meanStroke: number
    ciStroke: number
    capHalf: number
}

// v0.17.0 (Lane G2): a cell of a grid of subgroup sets: on the dashboard a
// narrower drawing (the card is half as wide, the text stays readable), on
// the projector a little smaller text and a narrower reference label
const SET_CELL_FILL_SCALE = 0.85
const SET_CELL_REFERENCE_WRAP = 12
const REFERENCE_WRAP = 16

function setCellDashboardGeometry(names: string[]): DotGeometry {
    return {
        width: 460,
        height: 270,
        margin: { top: 14, right: 100, bottom: 46, left: 50 },
        font: 12,
        labelFont: 13,
        referenceWrap: 13,
        referenceFont: 12 * 0.85,
        referenceStep: 12 * 1.25,
        tickGap: 8,
        names: names.map((name) => [name]),
        nameTop: 13 + 6,
        nameStep: 13 * 1.15,
        countGap: 13 + 4,
        axisOnTop: false,
        dotRadius: 4.5,
        spreadMax: 36,
        meanHalf: 38,
        meanStroke: 4,
        ciStroke: 2.5,
        capHalf: 9
    }
}

// the dashboard: a fixed drawing that scales with its card
function dashboardGeometry(names: string[]): DotGeometry {
    return {
        width: 640,
        height: 300,
        margin: { top: 16, right: 128, bottom: 48, left: 56 },
        font: 12,
        labelFont: 13,
        referenceWrap: 18,
        referenceFont: 12 * 0.85,
        referenceStep: 12 * 1.25,
        tickGap: 8,
        names: names.map((name) => [name]),
        nameTop: 13 + 6,
        nameStep: 13 * 1.15,
        countGap: 13 + 4,
        axisOnTop: false,
        dotRadius: 5,
        spreadMax: 52,
        meanHalf: 48,
        meanStroke: 4,
        ciStroke: 2.5,
        capHalf: 10
    }
}

// the projector: the measured box is the coordinate system (scale 1) and
// the text has the sizes of the further figure beside it (fillFontSizes);
// a group's name takes two lines where one does not fit its column
// v0.17.0 (Lane G2): textScale and referenceWrap for a cell of a grid of
// subgroup sets (1 and 16 draw exactly as before)
function projectorGeometry(box: FillBox, names: string[], tickTexts: string[], referenceTexts: string[], columns: number, textScale = 1, referenceWrap = REFERENCE_WRAP): DotGeometry {
    const { tickFont: font, labelFont: wantedLabelFont } = scaledFillFontSizes(box.viewportMin, textScale)
    const width = Math.max(260, box.width)
    const height = Math.max(180, box.height)
    const referenceChars = Math.max(0, ...referenceTexts.map((line) => labelChars(line, REFERENCE_CHAR_EM)))
    const right = referenceChars > 0 ? Math.round((font * 1.2) + (referenceChars * font * 0.55)) : Math.round(font)
    const left = Math.round((font * 0.7) + (Math.max(1, ...tickTexts.map((tick) => tick.length)) * font * 0.62) + (font * 0.4))
    const columnWidth = (width - left - right) / Math.max(1, columns)
    const room = columnWidth * 0.94
    const lines = names.map((name) => (labelChars(name, NAME_CHAR_EM) * 0.6 * wantedLabelFont <= room ? [name] : twoLines(name)))
    const longest = Math.max(1, ...lines.flat().map((line) => labelChars(line, NAME_CHAR_EM)))
    const labelFont = clamp(12, Math.min(wantedLabelFont, room / (longest * 0.6)), 36)
    const rows = Math.max(1, ...lines.map((item) => item.length))
    const nameTop = labelFont * 1.3
    const nameStep = labelFont * 1.15
    const countGap = font * 1.45
    return {
        width,
        height,
        margin: { top: Math.round(font * 2), right, bottom: Math.round(nameTop + ((rows - 1) * nameStep) + countGap + (font * 0.5)), left },
        font,
        labelFont,
        referenceWrap,
        referenceFont: font,
        referenceStep: font * 1.15,
        tickGap: font * 0.7,
        names: lines,
        nameTop,
        nameStep,
        countGap,
        axisOnTop: true,
        dotRadius: clamp(5, font * 0.42, 10),
        spreadMax: font * 4.5,
        meanHalf: Math.min(columnWidth * 0.32, font * 4),
        meanStroke: clamp(4, font * 0.32, 8),
        ciStroke: clamp(3, font * 0.2, 6),
        capHalf: clamp(10, font * 0.7, 20)
    }
}

// The figure: one column per group with the dots, the mean bar and its
// interval, the reference line across. fill: the projector's box (the
// drawing is the measured box, the text as large as in the figure beside it).
// v0.17.0 (Lane G2): bars draws every mean as a bar from 0 under the mean
// line (subgroup sets that ask for it); dots false leaves out the persons'
// values (the projector's grid of sets shows class values only); setCell:
// the figure of one cell of a grid of sets (setCellDashboardGeometry, the
// projector's text scale and reference wrap)
export function SubgroupDotPlot({ subgroups, fill = false, minCount, bars = false, dots = true, setCell = false }: { subgroups: PresenterSubgroups; fill?: boolean; minCount?: number; bars?: boolean; dots?: boolean; setCell?: boolean }) {
    const translate = useTranslations()
    const locale = useLocale()
    const t = useTranslations("pages.instructorSession.results.presenter")
    const clipId = useId()
    const { ref: fillRef, box } = useFillBox(fill)
    const value = subgroups.value
    const unit = getMetricUnit(value, translate)
    const percent = value.format === "percent"
    const reference = subgroups.reference
    const levels = subgroups.levels
    const shown = levels.map((level) => !hiddenFor(level, minCount))
    const allValues = levels.flatMap((level, index) => (shown[index] ? [...level.values, ...(level.metric ? [level.metric.ciLow, level.metric.ciHigh] : [])] : []))
    const candidates = [...allValues, ...(reference ? [reference.value] : [])]
    const lo = percent ? 0 : Math.min(...candidates, 0)
    const hi = percent ? 100 : Math.max(...candidates, 1)
    const pad = percent ? 2 : (hi - lo || 1) * 0.08
    const domainLo = lo - pad
    const domainHi = hi + pad
    const ticks = percent ? [0, 25, 50, 75, 100] : [lo, (lo + hi) / 2, hi]
    const label = (amount: number) => formatMetricNumber(amount, value, locale)
    // the percent ticks and the reference are whole numbers: no decimals there
    const wholeLabel = (amount: number) => formatMetricNumber(amount, percent ? { ...value, decimals: 0 } : value, locale)
    const referenceLabel = reference ? translateMaybe(translate, reference.labelKey, reference.label) : ""
    const referenceValue = reference ? `${wholeLabel(reference.value)}${presenterUnitSuffix(unit)}` : ""
    const levelName = (level: PresenterSubgroupLevelData) => translateMaybe(translate, level.labelKey, level.label)
    const names = levels.map(levelName)
    const axisTitle = value.axisLabelKey ? translateMaybe(translate, `pages.instructorSession.results.presenter.${value.axisLabelKey}`, unit) : unit
    // fill draws nothing until the box is measured (right after mount)
    const projectorWrap = setCell ? SET_CELL_REFERENCE_WRAP : REFERENCE_WRAP
    const geometry = !fill
        ? setCell ? setCellDashboardGeometry(names) : dashboardGeometry(names)
        : box
            ? projectorGeometry(box, names, ticks.map(wholeLabel), reference ? [referenceValue, ...wrapWords(referenceLabel, projectorWrap)] : [], levels.length, setCell ? SET_CELL_FILL_SCALE : 1, projectorWrap)
            : null
    const ariaLabel = formatLabelValue(translate, translateMaybe(translate, subgroups.titleKey, subgroups.title), levels.map((level, index) => `${names[index]} ${shown[index] && level.metric ? `${label(level.metric.mean)}${presenterUnitSuffix(unit)}` : "–"} (n = ${level.metric?.count ?? 0})`).join(", "))

    const renderFigure = (g: DotGeometry) => {
        const { width, height, margin, font } = g
        const plotHeight = height - margin.top - margin.bottom
        const plotWidth = width - margin.left - margin.right
        const y = (amount: number) => margin.top + plotHeight - ((amount - domainLo) / (domainHi - domainLo)) * plotHeight
        const columnWidth = plotWidth / Math.max(1, levels.length)
        const referenceX = width - margin.right + (fill ? font * 0.6 : 6)
        // the bars start at 0 (or the nearest end of the axis)
        const barBase = Math.min(Math.max(0, domainLo), domainHi)
        return (
            <svg
                viewBox={`0 0 ${width} ${height}`}
                className={fill ? "absolute inset-0 h-full w-full" : "h-auto w-full"}
                role="img"
                aria-label={ariaLabel}
            >
                <defs>
                    <clipPath id={clipId}>
                        <rect x={margin.left} y={margin.top - 8} width={plotWidth} height={plotHeight + 16} />
                    </clipPath>
                </defs>
                {ticks.map((tick) => (
                    <g key={tick}>
                        <line x1={margin.left} x2={width - margin.right} y1={y(tick)} y2={y(tick)} stroke="currentColor" strokeOpacity={0.12} />
                        <text x={margin.left - g.tickGap} y={y(tick)} textAnchor="end" dominantBaseline="middle" fontSize={font} fill="currentColor" fillOpacity={0.7}>{wholeLabel(tick)}</text>
                    </g>
                ))}
                {g.axisOnTop ? (
                    <text x={margin.left} y={font * 1.1} fontSize={font} fontWeight={500} fill="currentColor" fillOpacity={0.7} data-subgroup-axis="">{axisTitle}</text>
                ) : (
                    <text x={14} y={margin.top + plotHeight / 2} transform={`rotate(-90 14 ${margin.top + plotHeight / 2})`} textAnchor="middle" fontSize={font} fill="currentColor" fillOpacity={0.7} data-subgroup-axis="">
                        {axisTitle}
                    </text>
                )}
                {reference && (
                    <g data-subgroup-reference={reference.value}>
                        <line x1={margin.left} x2={width - margin.right} y1={y(reference.value)} y2={y(reference.value)} stroke="currentColor" strokeOpacity={0.6} strokeDasharray="6 4" />
                        <text x={referenceX} y={y(reference.value)} dominantBaseline="middle" fontSize={font} fill="currentColor" fillOpacity={0.75}>
                            {referenceValue}
                        </text>
                        {wrapWords(referenceLabel, g.referenceWrap).map((line, index) => (
                            <text key={index} x={referenceX} y={y(reference.value) + g.referenceStep * (index + 1)} dominantBaseline="middle" fontSize={g.referenceFont} fill="currentColor" fillOpacity={0.6}>{line}</text>
                        ))}
                    </g>
                )}
                <g clipPath={`url(#${clipId})`}>
                    {levels.map((level, levelIndex) => {
                        if (!shown[levelIndex]) return null
                        const centre = margin.left + columnWidth * (levelIndex + 0.5)
                        const spread = Math.min(g.spreadMax, columnWidth * 0.3)
                        const metric = level.metric
                        return (
                            <g key={level.id} data-subgroup-column={level.id}>
                                {bars && metric && (
                                    <rect x={centre - g.meanHalf} y={Math.min(y(metric.mean), y(barBase))} width={g.meanHalf * 2} height={Math.abs(y(barBase) - y(metric.mean))} fill="hsl(var(--primary))" fillOpacity={0.22} data-subgroup-bar={metric.mean} />
                                )}
                                {dots && level.values.map((amount, index) => (
                                    <circle key={index} cx={centre + jitter(index + levelIndex * 101) * spread} cy={y(amount)} r={g.dotRadius} fill="hsl(var(--primary))" fillOpacity={0.4} />
                                ))}
                                {metric && hasPresenterInterval(metric) && (
                                    <g stroke="currentColor" strokeOpacity={0.85} strokeWidth={g.ciStroke} strokeLinecap="round" data-subgroup-interval="">
                                        <line x1={centre} x2={centre} y1={y(metric.ciLow)} y2={y(metric.ciHigh)} />
                                        <line x1={centre - g.capHalf} x2={centre + g.capHalf} y1={y(metric.ciLow)} y2={y(metric.ciLow)} />
                                        <line x1={centre - g.capHalf} x2={centre + g.capHalf} y1={y(metric.ciHigh)} y2={y(metric.ciHigh)} />
                                    </g>
                                )}
                                {metric && (
                                    <line x1={centre - g.meanHalf} x2={centre + g.meanHalf} y1={y(metric.mean)} y2={y(metric.mean)} stroke="hsl(var(--primary))" strokeWidth={g.meanStroke} strokeLinecap="round" data-subgroup-mean={metric.mean} />
                                )}
                            </g>
                        )
                    })}
                </g>
                {levels.map((level, levelIndex) => {
                    const centre = margin.left + columnWidth * (levelIndex + 0.5)
                    const metric = level.metric
                    const lines = g.names[levelIndex] ?? [names[levelIndex]]
                    const first = height - margin.bottom + g.nameTop
                    return (
                        <g key={level.id} data-subgroup-name={level.id}>
                            {lines.map((line, index) => (
                                <text key={index} x={centre} y={first + index * g.nameStep} textAnchor="middle" fontSize={g.labelFont} fontWeight={600} fill="currentColor">{line}</text>
                            ))}
                            {/* the projector shows the means in large numbers above the figure: n only */}
                            <text x={centre} y={first + (lines.length - 1) * g.nameStep + g.countGap} textAnchor="middle" fontSize={font} fill="currentColor" fillOpacity={0.65} data-subgroup-count={level.id}>
                                n = {metric?.count ?? 0}{!fill && shown[levelIndex] && metric ? ` · ${t("subgroups.meanShort")} ${label(metric.mean)}${presenterUnitSuffix(unit)}` : ""}
                            </text>
                        </g>
                    )
                })}
            </svg>
        )
    }

    if (!fill) {
        return (
            <figure className="space-y-1" data-subgroup-plot="">
                {geometry && renderFigure(geometry)}
            </figure>
        )
    }
    return (
        <figure className="flex h-full min-h-0 flex-1 flex-col" data-subgroup-plot="">
            {/* the SVG is taken out of flow, so it never feeds back into the measured box */}
            <div ref={fillRef} className="relative min-h-0 flex-1">
                {geometry && renderFigure(geometry)}
            </div>
        </figure>
    )
}

// the sentence under a group: its own empty text, no value yet, a small group
function LevelNotes({ level, smallGroupKey, className }: { level: PresenterSubgroupLevelData; smallGroupKey?: string; className?: string }) {
    const translate = useTranslations()
    const t = useTranslations("pages.instructorSession.results.presenter")
    return (
        <>
            {level.persons === 0 && (
                <p className={cn("text-sm leading-relaxed text-foreground/80", className)} data-subgroup-empty={level.id}>
                    {level.emptyKey ? translateMaybe(translate, level.emptyKey, t("subgroups.emptyLevel")) : t("subgroups.emptyLevel")}
                </p>
            )}
            {level.persons > 0 && !level.metric && (
                <p className={cn("text-sm leading-relaxed text-foreground/80", className)} data-subgroup-no-values={level.id}>{t("subgroups.noValues")}</p>
            )}
            {level.smallGroup && (
                <p className={cn("text-sm font-medium text-amber-900", className)} data-subgroup-small={level.id}>{translateMaybe(translate, smallGroupKey, t("smallGroupNote"))}</p>
            )}
        </>
    )
}

// "Reached the learning criterion (of the completed runs): 12 of 16 (75 %, 95 % CI 51–90 %)"
// v0.17.0 (Lane G2): the same line for a subgroup set's share reference
function useShareLineFormatter(): (share: PresenterSubgroups["share"] | null | undefined) => string | null {
    const translate = useTranslations()
    const t = useTranslations("pages.instructorSession.results.presenter")
    const locale = useLocale()
    return (share) => {
        if (!share || share.of === 0 || !share.metric) return null
        const label = translateMaybe(translate, share.labelKey, share.label)
        const percent = formatMetricNumber(share.metric.mean, { format: "percent", decimals: 0 }, locale)
        if (!hasPresenterInterval(share.metric)) return t("subgroups.shareNoInterval", { label, count: share.count, of: share.of, percent })
        return t("subgroups.share", {
            label,
            count: share.count,
            of: share.of,
            percent,
            low: formatMetricNumber(share.metric.ciLow, { format: "percent", decimals: 0 }, locale),
            high: formatMetricNumber(share.metric.ciHigh, { format: "percent", decimals: 0 }, locale)
        })
    }
}

export function useSubgroupShareLine(subgroups: PresenterSubgroups): string | null {
    return useShareLineFormatter()(subgroups.share)
}

export function useSubgroupCountsLine(subgroups: PresenterSubgroups): string | null {
    const translate = useTranslations()
    if (!subgroups.counts || subgroups.counts.length === 0) return null
    return subgroups.counts.map((item) => formatLabelValue(translate, translateMaybe(translate, item.labelKey, item.label), String(item.count))).join(" · ")
}

// The dashboard's panel (and the compact form of a device group): the
// title, the groups' means side by side, the share and the counts, the figure
export function SubgroupsPanel({ subgroups, compact = false, minCount, experimental = false }: { subgroups: PresenterSubgroups; compact?: boolean; minCount?: number; experimental?: boolean }) {
    const translate = useTranslations()
    const t = useTranslations("pages.instructorSession.results.presenter")
    const locale = useLocale()
    const tDevices = useTranslations("pages.instructorSession.devices")
    const tExperimental = useTranslations("common.experimental")
    const shareLine = useSubgroupShareLine(subgroups)
    const countsLine = useSubgroupCountsLine(subgroups)
    const unit = getMetricUnit(subgroups.value, translate)
    const anyValue = subgroups.levels.some((level) => level.metric)

    return (
        <div className={cn("rounded-[28px] border border-primary/20 bg-primary/[0.06] shadow-sm", compact ? "p-5" : "p-6")} data-presenter-subgroups="">
            <div className="space-y-2">
                {!compact && <AppEyebrow label={t("heroEyebrow")} />}
                <div className="text-lg font-semibold tracking-tight text-foreground">{translateMaybe(translate, subgroups.titleKey, subgroups.title)}</div>
                {subgroups.descriptionKey && !compact && (
                    <p className="max-w-3xl text-sm leading-relaxed text-foreground/70">{translateMaybe(translate, subgroups.descriptionKey, "")}</p>
                )}
                {experimental && !compact && <p className="max-w-3xl text-sm font-medium text-amber-900">{tExperimental("resultNote")}</p>}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {subgroups.levels.map((level) => {
                    const metric = level.metric
                    const tooFew = hiddenFor(level, minCount) && level.persons > 0
                    return (
                        <div key={level.id} className="space-y-1 rounded-2xl border border-border/80 bg-card p-4" data-subgroup-level={level.id}>
                            <div className="text-sm font-semibold text-foreground">{translateMaybe(translate, level.labelKey, level.label)}</div>
                            {/* a group without anybody shows its own sentence (LevelNotes) instead of a number */}
                            {(tooFew || metric) && (
                                <div className={cn(tooFew ? "text-sm font-medium leading-snug text-foreground/80" : "font-black tracking-tight text-primary", !tooFew && (compact ? "text-3xl" : "text-4xl"))} data-subgroup-value={metric && !tooFew ? metric.mean : "none"}>
                                    {tooFew ? tDevices("tooFew", { min: minCount ?? 0 }) : metric ? formatMetricValue(metric.mean, subgroups.value, translate, locale) : null}
                                </div>
                            )}
                            <div className="text-sm text-foreground/75">
                                {tooFew
                                    ? tDevices("tooFewDetail", { count: metric?.count ?? 0 })
                                    : metric
                                    ? hasPresenterInterval(metric)
                                        ? t("subgroups.meanDetail", { count: metric.count, low: formatMetricNumber(metric.ciLow, subgroups.value, locale), high: formatMetricNumber(metric.ciHigh, subgroups.value, locale), unitSuffix: presenterUnitSuffix(unit) })
                                        : t("subgroups.meanSingle")
                                    : null}
                            </div>
                            {level.withoutValue > 0 && <p className="text-xs text-muted-foreground" data-subgroup-without={level.withoutValue}>{t("subgroups.withoutValue", { count: level.withoutValue })}</p>}
                            {/* a group under the device minimum: its explained empty state only */}
                            {!tooFew && <LevelNotes level={level} smallGroupKey={subgroups.smallGroupKey} />}
                        </div>
                    )
                })}
            </div>

            {(shareLine || countsLine) && (
                <div className="mt-4 space-y-1 text-sm text-foreground/80">
                    {shareLine && <p className="font-medium text-foreground" data-subgroup-share="">{shareLine}</p>}
                    {countsLine && <p className="tabular-nums text-muted-foreground" data-subgroup-counts="">{countsLine}</p>}
                </div>
            )}

            {anyValue && (
                <div className="mt-5 rounded-2xl border border-border/80 bg-card p-4">
                    <SubgroupDotPlot subgroups={subgroups} minCount={minCount} />
                    <p className="mt-2 text-xs text-muted-foreground">{t("subgroups.plotNote")}</p>
                </div>
            )}
        </div>
    )
}

// --- v0.17.0 (Lane G2): per-item subgroup sets ------------------------------

// What every view of a subgroup set shows (the dashboard's card, a device
// column, the projector's grid cell). minCount: a device column's minimum
// per group (a group under it is not drawn and the difference waits)
export interface SubgroupSetView {
    title: string
    // no group has a value yet: the set's own sentence instead of numbers and figure
    empty: boolean
    emptyText: string
    // a group without a value beside one with: the set's own sentence (where it has one)
    missingText: string | null
    // a group of one to four values (once per set)
    smallText: string | null
    shareLine: string | null
    countsLine: string | null
    // "Δ = +12.5 points" ("Δ = –" while it cannot be computed or shown), and
    // the interval or why there is none
    differenceText: string | null
    differenceDetail: string | null
    // a group under the device minimum
    tooFew: (level: PresenterSubgroupLevelData) => boolean
    // the figure: the set with its share as the dashed reference line
    plotSubgroups: PresenterSubgroups
    anyValue: boolean
}

export function useSubgroupSetView(set: PresenterSubgroupSet, minCount?: number): SubgroupSetView {
    const translate = useTranslations()
    const t = useTranslations("pages.instructorSession.results.presenter")
    const locale = useLocale()
    const formatShare = useShareLineFormatter()
    const countsLine = useSubgroupCountsLine(set)
    const tooFew = (level: PresenterSubgroupLevelData) => hiddenFor(level, minCount) && level.persons > 0
    const empty = !set.levels.some((level) => level.metric)
    const missing = !empty && set.levels.some((level) => !level.metric)
    const anyTooFew = set.levels.some((level) => hiddenFor(level, minCount))
    const difference = set.difference
    let differenceText: string | null = null
    let differenceDetail: string | null = null
    if (difference) {
        const label = translateMaybe(translate, difference.labelKey, difference.label)
        if (difference.estimate === null || anyTooFew) {
            differenceText = t("subgroups.differenceLine", { label, value: "–" })
        } else {
            const unit = getMetricUnit(difference.value, translate)
            differenceText = t("subgroups.differenceLine", { label, value: formatMetricValue(difference.estimate, difference.value, translate, locale) })
            differenceDetail = difference.ciLow !== null && difference.ciHigh !== null
                ? t("subgroups.differenceDetail", { low: formatMetricNumber(difference.ciLow, difference.value, locale), high: formatMetricNumber(difference.ciHigh, difference.value, locale), unitSuffix: presenterUnitSuffix(unit) })
                : t("subgroups.differenceNoInterval")
        }
    }
    const share = set.shareReference
    const reference = share && share.of > 0 && share.metric
        ? { id: "shareReference", value: share.metric.mean, label: share.label, ...(share.labelKey ? { labelKey: share.labelKey } : {}) }
        : undefined
    return {
        title: translateMaybe(translate, set.titleKey, set.title),
        empty,
        emptyText: translateMaybe(translate, set.emptyKey, t("subgroups.setEmpty")),
        missingText: missing && set.missingLevelKey ? translateMaybe(translate, set.missingLevelKey, "") : null,
        smallText: set.levels.some((level) => level.smallGroup && !hiddenFor(level, minCount)) ? translateMaybe(translate, set.smallGroupKey, t("smallGroupNote")) : null,
        shareLine: formatShare(share),
        countsLine,
        differenceText,
        differenceDetail,
        tooFew,
        plotSubgroups: { ...set, ...(reference ? { reference } : {}) },
        anyValue: set.levels.some((level) => level.metric && !hiddenFor(level, minCount))
    }
}

// one group of a set's card: its mean (or "–"), the interval line and its own sentences
function SetLevelCell({ set, level, view, compact, minCount }: { set: PresenterSubgroupSet; level: PresenterSubgroupLevelData; view: SubgroupSetView; compact: boolean; minCount?: number }) {
    const translate = useTranslations()
    const t = useTranslations("pages.instructorSession.results.presenter")
    const locale = useLocale()
    const tDevices = useTranslations("pages.instructorSession.devices")
    const unit = getMetricUnit(set.value, translate)
    const metric = level.metric
    const tooFew = view.tooFew(level)
    return (
        <div className="space-y-1 rounded-2xl border border-border/80 bg-muted/10 p-3" data-subgroup-set-level={level.id}>
            <div className="text-sm font-semibold leading-snug text-foreground">{translateMaybe(translate, level.labelKey, level.label)}</div>
            <div className={cn(tooFew ? "text-sm font-medium leading-snug text-foreground/80" : "font-black tracking-tight text-primary", !tooFew && (compact ? "text-2xl" : "text-3xl"))} data-subgroup-value={metric && !tooFew ? metric.mean : "none"}>
                {tooFew ? tDevices("tooFew", { min: minCount ?? 0 }) : metric ? formatMetricValue(metric.mean, set.value, translate, locale) : "–"}
            </div>
            <div className="text-xs text-foreground/75">
                {tooFew
                    ? tDevices("tooFewDetail", { count: metric?.count ?? 0 })
                    : metric
                    ? hasPresenterInterval(metric)
                        ? t("subgroups.meanDetail", { count: metric.count, low: formatMetricNumber(metric.ciLow, set.value, locale), high: formatMetricNumber(metric.ciHigh, set.value, locale), unitSuffix: presenterUnitSuffix(unit) })
                        : t("subgroups.meanSingle")
                    : null}
            </div>
            {level.withoutValue > 0 && <p className="text-xs text-muted-foreground" data-subgroup-without={level.withoutValue}>{t("subgroups.withoutValue", { count: level.withoutValue })}</p>}
            {/* the group's own sentence; without the set's sentence for a missing group the generic ones */}
            {!tooFew && level.persons === 0 && level.emptyKey ? (
                <p className="text-xs leading-relaxed text-foreground/80" data-subgroup-empty={level.id}>{translateMaybe(translate, level.emptyKey, t("subgroups.emptyLevel"))}</p>
            ) : !tooFew && !metric && !set.missingLevelKey ? (
                <p className="text-xs leading-relaxed text-foreground/80" data-subgroup-no-values={level.id}>{t(level.persons === 0 ? "subgroups.emptyLevel" : "subgroups.noValues")}</p>
            ) : null}
        </div>
    )
}

// The card of one set (dashboard; compact: a device column): the item, the
// groups' means, the difference, the set's sentences, the share and counts
// lines, the figure (dots on the dashboard, bars where the set asks for them)
export function SubgroupSetCard({ set, compact = false, minCount }: { set: PresenterSubgroupSet; compact?: boolean; minCount?: number }) {
    const translate = useTranslations()
    const t = useTranslations("pages.instructorSession.results.presenter")
    const view = useSubgroupSetView(set, minCount)
    return (
        <section className={cn("rounded-3xl border border-border/80 bg-card shadow-sm", compact ? "p-4" : "p-5")} data-subgroup-set={set.id}>
            <h3 className="text-base font-semibold leading-snug tracking-tight text-foreground">{view.title}</h3>
            {set.descriptionKey && (
                <p className="mt-1 text-sm leading-relaxed text-foreground/70">{translateMaybe(translate, set.descriptionKey, "")}</p>
            )}
            {view.empty ? (
                <p className="mt-4 rounded-2xl border border-dashed border-border/80 bg-muted/15 p-4 text-sm leading-relaxed text-foreground/80" data-subgroup-set-empty={set.id}>{view.emptyText}</p>
            ) : (
                <>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                        {set.levels.map((level) => <SetLevelCell key={level.id} set={set} level={level} view={view} compact={compact} minCount={minCount} />)}
                    </div>
                    {view.differenceText && (
                        <p className="mt-3 text-sm text-foreground/80" data-subgroup-set-difference={set.difference?.estimate ?? "none"}>
                            <span className="text-base font-semibold tabular-nums text-foreground">{view.differenceText}</span>
                            {view.differenceDetail && <span className="ms-2 tabular-nums text-muted-foreground">{view.differenceDetail}</span>}
                        </p>
                    )}
                    {view.missingText && <p className="mt-2 text-sm leading-relaxed text-foreground/80" data-subgroup-set-missing={set.id}>{view.missingText}</p>}
                    {view.smallText && <p className="mt-2 text-sm font-medium text-amber-900" data-subgroup-set-small={set.id}>{view.smallText}</p>}
                </>
            )}
            {(view.shareLine || view.countsLine) && (
                <div className="mt-3 space-y-1 text-sm text-foreground/80">
                    {view.shareLine && <p className="font-medium text-foreground" data-subgroup-set-share={set.id}>{view.shareLine}</p>}
                    {view.countsLine && <p className="tabular-nums text-muted-foreground" data-subgroup-set-counts={set.id}>{view.countsLine}</p>}
                </div>
            )}
            {!view.empty && view.anyValue && (
                <div className="mt-4 rounded-2xl border border-border/80 bg-card p-3">
                    <SubgroupDotPlot subgroups={view.plotSubgroups} minCount={minCount} bars={set.bars === true} setCell={!compact} />
                    <p className="mt-2 text-xs text-muted-foreground">{t(set.bars ? "subgroups.plotNoteBars" : "subgroups.plotNote")}</p>
                </div>
            )}
        </section>
    )
}

// The dashboard's grid of subgroup sets in the hero box's place (and the
// compact form of a device column: one card under the other)
export function SubgroupSetsPanel({ sets, compact = false, minCount, experimental = false }: { sets: PresenterSubgroupSet[]; compact?: boolean; minCount?: number; experimental?: boolean }) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const tExperimental = useTranslations("common.experimental")
    return (
        <div className={cn("rounded-[28px] border border-primary/20 bg-primary/[0.06] shadow-sm", compact ? "p-4" : "p-6")} data-presenter-subgroup-sets="">
            {!compact && (
                <div className="space-y-2">
                    <AppEyebrow label={t("heroEyebrow")} />
                    <p className="max-w-3xl text-sm leading-relaxed text-foreground/70">{t("subgroups.setsDescription")}</p>
                    {experimental && <p className="max-w-3xl text-sm font-medium text-amber-900">{tExperimental("resultNote")}</p>}
                </div>
            )}
            <div className={cn("grid items-start gap-4", !compact && "mt-5 lg:grid-cols-2")}>
                {sets.map((set) => <SubgroupSetCard key={set.id} set={set} compact={compact} minCount={minCount} />)}
            </div>
        </div>
    )
}
