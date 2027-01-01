"use client"

// The two-column breakdown per item (v0.16.7, presenter option
// itemBreakdown; DRM: every theme word when its theme was studied and when
// not): per cell the class share with its 95 % Wilson interval and the
// number of answers behind it, the difference per row, the row-balanced
// control value (or why it is missing) and the notice when the cells rest
// on unequal numbers. A real table for screen readers. Dashboard and device
// groups: a card; projector: beside the figure. Class values only, never
// published.

import { AlertTriangle } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import { formatMetricNumber, formatMetricValue, translateMaybe } from "@/components/presenter/ConditionsPlot"
import { formatLabelColon } from "@/components/presenter/labelText"
import { hasPresenterInterval, type PresenterItemBreakdown, type PresenterMetric } from "@/lib/tasks/instructorPresenter"
import { cn } from "@/lib/utils"

export function ItemBreakdownTable({ breakdown, variant = "dashboard" }: { breakdown: PresenterItemBreakdown; variant?: "dashboard" | "compact" | "projector" }) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const translate = useTranslations()
    const locale = useLocale()
    const title = translateMaybe(translate, breakdown.titleKey, breakdown.title)
    const projector = variant === "projector"
    let description: string | null = null
    if (breakdown.descriptionKey && !projector) {
        try {
            if (typeof translate.has !== "function" || translate.has(breakdown.descriptionKey as never)) {
                description = translate(breakdown.descriptionKey as never, { count: breakdown.count } as never)
            }
        } catch {
            description = null
        }
    }
    const difference = (cells: Array<PresenterMetric | null>) => {
        const [first, second] = cells
        return first && second ? formatMetricNumber(first.mean - second.mean, breakdown.balanced.value, locale) : "—"
    }
    const cellText = (cell: PresenterMetric | null) => {
        // an empty cell: nobody had this combination
        if (!cell) return <span className={projector ? "text-slate-400" : "text-muted-foreground"}>—{" "}<span className={projector ? undefined : "text-xs"}>({t("seriesCount", { count: 0 })})</span></span>
        return (
            <>
                <span className="font-semibold">{formatMetricValue(cell.mean, breakdown.value, translate, locale)}</span>
                {" "}
                <span className={projector ? "text-slate-500" : "text-xs text-muted-foreground"}>({t("seriesCount", { count: cell.count })})</span>
                {!projector && hasPresenterInterval(cell) && (
                    <span className="block text-xs text-muted-foreground" data-item-breakdown-interval="">
                        {formatMetricNumber(cell.ciLow, breakdown.value, locale)}–{formatMetricValue(cell.ciHigh, breakdown.value, translate, locale)}
                    </span>
                )}
            </>
        )
    }
    const balanced = breakdown.balanced
    const balancedLine = (
        <p className={projector ? "mt-[0.8vmin] text-[calc(clamp(0.7rem,1.5vmin,1.05rem)*var(--projector-fit,1)*var(--projector-fit-note,1))] leading-snug text-slate-700" : "text-sm leading-relaxed text-foreground/85"} data-item-breakdown-balanced={balanced.amount === null ? "missing" : "value"}>
            <span>{formatLabelColon(translate, translateMaybe(translate, balanced.labelKey, balanced.label))} </span>
            {balanced.amount !== null
                ? <span className="font-semibold tabular-nums">{formatMetricValue(balanced.amount, balanced.value, translate, locale)}</span>
                : <span className={projector ? "text-slate-500" : "text-muted-foreground"}>{translateMaybe(translate, balanced.missingKey, t("noMetric"))}</span>}
        </p>
    )
    const notice = breakdown.imbalanced && breakdown.imbalanceKey
        ? (
            <p
                className={projector
                    ? "mt-[0.6vmin] text-[calc(clamp(0.7rem,1.5vmin,1.05rem)*var(--projector-fit,1)*var(--projector-fit-note,1))] font-semibold leading-snug text-amber-800"
                    : "flex items-start gap-2 rounded-2xl border border-amber-300/80 bg-amber-50/80 px-3 py-2 text-sm font-medium text-amber-950"}
                data-item-breakdown-imbalance=""
            >
                {!projector && <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
                <span>{translateMaybe(translate, breakdown.imbalanceKey, "")}</span>
            </p>
        )
        : null

    const table = (
        <table className={cn("w-full border-collapse tabular-nums", projector ? "mt-[0.8vmin] text-[calc(clamp(0.7rem,1.55vmin,1.1rem)*var(--projector-fit,1))]" : "text-sm")}>
            <caption className="sr-only">{title}</caption>
            <thead>
                <tr className={cn("border-b text-left rtl:text-right align-bottom", projector ? "border-slate-200 text-slate-500" : "border-border/80 text-xs text-muted-foreground")}>
                    <th scope="col" className={cn("pe-3 font-medium", projector ? "py-[0.4vmin]" : "py-1")}>{translateMaybe(translate, breakdown.rowHeaderKey, breakdown.rowHeader)}</th>
                    {breakdown.columns.map((column) => (
                        <th key={column.id} scope="col" className={cn("pe-3 text-end font-medium", projector ? "py-[0.4vmin] text-[0.85em] leading-tight" : "py-1")}>{translateMaybe(translate, column.labelKey, column.label)}</th>
                    ))}
                    {breakdown.difference && (
                        <th scope="col" className={cn("text-end font-medium", projector ? "py-[0.4vmin] text-[0.85em] leading-tight" : "py-1")}>{translateMaybe(translate, breakdown.difference.labelKey, breakdown.difference.label)}</th>
                    )}
                </tr>
            </thead>
            <tbody>
                {breakdown.rows.map((row) => (
                    <tr key={row.id} className={cn("border-b align-top", projector ? "border-slate-100" : "border-border/50")} data-item-breakdown-row={row.id}>
                        <th scope="row" className={cn("pe-3 text-left rtl:text-right font-semibold", projector ? "py-[0.35vmin] text-slate-700" : "py-1.5 text-foreground/85")}><span lang={row.lang}>{row.label}</span></th>
                        {row.cells.map((cell, index) => (
                            <td key={breakdown.columns[index]?.id ?? index} className={cn("whitespace-nowrap pe-3 text-end", projector ? "py-[0.35vmin]" : "py-1.5")} data-item-breakdown-cell={`${row.id}-${breakdown.columns[index]?.id ?? index}`} data-item-breakdown-n={cell?.count ?? 0}>
                                {cellText(cell)}
                            </td>
                        ))}
                        {breakdown.difference && (
                            <td className={cn("whitespace-nowrap text-end font-semibold", projector ? "py-[0.35vmin]" : "py-1.5")}>{difference(row.cells)}</td>
                        )}
                    </tr>
                ))}
            </tbody>
        </table>
    )

    if (projector) {
        return (
            <div className="flex min-h-0 w-full flex-col justify-center text-slate-900" data-presenter-item-breakdown={breakdown.count}>
                <div className="text-[calc(clamp(0.8rem,1.7vmin,1.25rem)*var(--projector-fit,1))] font-semibold leading-tight text-slate-700">{title}</div>
                {table}
                {balancedLine}
                {notice}
            </div>
        )
    }

    return (
        <div className={cn("space-y-3 rounded-3xl border border-border/80 bg-card shadow-sm", variant === "compact" ? "p-4" : "p-6")} data-presenter-item-breakdown={breakdown.count}>
            <div className="space-y-1">
                <div className="text-base font-semibold tracking-tight text-foreground">{title}</div>
                {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
            </div>
            {notice}
            <div className="overflow-x-auto">{table}</div>
            {balancedLine}
        </div>
    )
}
