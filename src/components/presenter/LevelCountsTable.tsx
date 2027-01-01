"use client"

// Class totals per category of a figure (v0.16.5, PresenterLevelCounts):
// the Gabor patches' valid answers, omissions and technical failures per
// contrast level, the omissions as a share of the trials, with the people
// behind the figure. A real table (row and
// column headers) for screen readers. Dashboard and device groups: under
// the figure, one column per category; projector: beside the figure, one
// row per category, so the figure keeps its height.
// v0.17.0 (crossTable): a cross table of two answers; every cell reads
// "n (x %)" with x the cell's share of the grand total, and the corner names
// both axes (on the projector, where the table is transposed, the other way
// round).

import type { ReactNode } from "react"
import { useLocale, useTranslations } from "next-intl"

import { formatMetricValue, translateMaybe } from "@/components/presenter/ConditionsPlot"
import type { PresenterLevelCounts, PresenterValueSpec } from "@/lib/tasks/instructorPresenter"
import { cn } from "@/lib/utils"

// the share of a cross-table cell, one decimal
const CELL_SHARE: PresenterValueSpec = { format: "percent", decimals: 1 }

// the corner of a cross table: the title of the axis across (the column
// headers) and of the axis down (the row headers)
function CrossCorner({ across, down, className }: { across: string; down: string; className: string }): ReactNode {
    return (
        <th scope="col" className={className} data-level-counts-corner="">
            {/* a no-break space: the arrow never stands alone on a line */}
            <span className="block">{across}{"\u00a0"}<span aria-hidden="true" className="rtl:inline-block rtl:-scale-x-100">→</span></span>
            <span className="block">{down}{"\u00a0"}<span aria-hidden="true">↓</span></span>
        </th>
    )
}

export function LevelCountsTable({ counts, variant = "dashboard" }: { counts: PresenterLevelCounts; variant?: "dashboard" | "compact" | "projector" }) {
    const translate = useTranslations()
    const locale = useLocale()
    const title = translateMaybe(translate, counts.titleKey, counts.title)
    const shares = counts.shares ?? []
    // a share in the value's unit, or the dash where no trial was counted
    const shareText = (value: number | null, spec: NonNullable<PresenterLevelCounts["shares"]>[number]["value"]) => (value === null ? "—" : formatMetricValue(value, spec, translate, locale))
    // v0.17.0: the cross table's cells as "n (x %)"; without a total the count alone
    const cross = counts.crossTable ?? null
    const rowTitle = cross ? translateMaybe(translate, cross.rowTitleKey, cross.rowTitle) : ""
    const columnTitle = cross ? translateMaybe(translate, cross.columnTitleKey, cross.columnTitle) : ""
    const cellText = (rowIndex: number, columnIndex: number, total: number) => {
        const share = cross?.cellShares[rowIndex]?.[columnIndex] ?? null
        return share === null ? String(total) : `${total} (${formatMetricValue(share, CELL_SHARE, translate, locale)})`
    }
    let description: string | null = null
    if (counts.descriptionKey) {
        try {
            if (typeof translate.has !== "function" || translate.has(counts.descriptionKey as never)) {
                description = translate(counts.descriptionKey as never, { evaluable: counts.evaluable, participations: counts.participations, ...(cross ? { total: cross.total } : {}) } as never)
            }
        } catch {
            description = null
        }
    }

    if (variant === "projector") {
        return (
            <div className="flex min-h-0 w-full flex-col justify-center text-slate-900" data-presenter-level-counts="">
                <div className="text-[calc(clamp(0.8rem,1.7vmin,1.25rem)*var(--projector-fit,1))] font-semibold leading-tight text-slate-700">{title}</div>
                <table className="mt-[0.8vmin] w-full border-collapse text-[calc(clamp(0.7rem,1.55vmin,1.1rem)*var(--projector-fit,1))] tabular-nums">
                    <caption className="sr-only">{title}</caption>
                    <thead>
                        <tr className="border-b border-slate-200 align-bottom text-slate-500">
                            {/* transposed: the rows' answers run across, the columns' down */}
                            {cross
                                ? <CrossCorner across={rowTitle} down={columnTitle} className="py-[0.4vmin] pe-2 text-left rtl:text-right text-[0.85em] font-medium leading-tight" />
                                : <td className="py-[0.4vmin] pe-2" />}
                            {counts.rows.map((row) => (
                                <th key={row.id} scope="col" className="px-1 py-[0.4vmin] text-end text-[0.85em] font-medium leading-tight">{translateMaybe(translate, row.labelKey, row.label)}</th>
                            ))}
                            {shares.map((share) => (
                                <th key={share.id} scope="col" className="px-1 py-[0.4vmin] text-end text-[0.85em] font-medium leading-tight">{translateMaybe(translate, share.labelKey, share.label)}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {counts.columns.map((column, index) => (
                            <tr key={column.id} className="border-b border-slate-100" data-level-counts-column={column.id}>
                                <th scope="row" className="whitespace-nowrap py-[0.35vmin] pe-2 text-left rtl:text-right font-semibold text-slate-700">{translateMaybe(translate, column.labelKey, column.label)}</th>
                                {counts.rows.map((row, rowIndex) => (
                                    <td key={row.id} className={cn("px-1 py-[0.35vmin] text-end", cross && "whitespace-nowrap")}>{cross ? cellText(rowIndex, index, row.totals[index] ?? 0) : row.totals[index] ?? 0}</td>
                                ))}
                                {shares.map((share) => (
                                    <td key={share.id} className="whitespace-nowrap px-1 py-[0.35vmin] text-end">{shareText(share.values[index] ?? null, share.value)}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
                {description && <p className="mt-[0.8vmin] text-[calc(clamp(0.65rem,1.3vmin,0.95rem)*var(--projector-fit,1)*var(--projector-fit-note,1))] leading-snug text-slate-500">{description}</p>}
            </div>
        )
    }

    return (
        <div className={cn("rounded-3xl border border-border/80 bg-card shadow-sm", variant === "compact" ? "p-4" : "p-6")} data-presenter-level-counts="">
            <div className="space-y-1">
                <div className="text-base font-semibold tracking-tight text-foreground">{title}</div>
                {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
            </div>
            <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-sm tabular-nums">
                    <caption className="sr-only">{title}</caption>
                    <thead>
                        <tr className="border-b border-border/80 text-left rtl:text-right text-xs text-muted-foreground">
                            {cross
                                ? <CrossCorner across={columnTitle} down={rowTitle} className="py-1 pe-3 text-left rtl:text-right align-bottom font-medium" />
                                : <td className="py-1 pe-3" />}
                            {counts.columns.map((column) => (
                                <th key={column.id} scope="col" className="whitespace-nowrap px-2 py-1 text-end font-medium">{translateMaybe(translate, column.labelKey, column.label)}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {counts.rows.map((row, rowIndex) => (
                            <tr key={row.id} className="border-b border-border/50" data-level-counts-row={row.id}>
                                <th scope="row" className="py-1 pe-3 text-left rtl:text-right font-medium text-foreground/80">{translateMaybe(translate, row.labelKey, row.label)}</th>
                                {row.totals.map((total, index) => (
                                    <td key={counts.columns[index]?.id ?? index} className={cn("px-2 py-1 text-end", cross && "whitespace-nowrap")}>{cross ? cellText(rowIndex, index, total) : total}</td>
                                ))}
                            </tr>
                        ))}
                        {shares.map((share) => (
                            <tr key={share.id} className="border-b border-border/50" data-level-counts-share={share.id}>
                                <th scope="row" className="py-1 pe-3 text-left rtl:text-right font-medium text-foreground/80">{translateMaybe(translate, share.labelKey, share.label)}</th>
                                {counts.columns.map((column, index) => (
                                    <td key={column.id} className="whitespace-nowrap px-2 py-1 text-end">{shareText(share.values[index] ?? null, share.value)}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
