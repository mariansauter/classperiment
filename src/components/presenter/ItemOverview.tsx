"use client"

// The overview per item of the dashboard (v0.16.4, presenter option
// itemOverview; the truth effect: every statement with its class mean when
// repeated and when new, n and the difference). The dashboard shows it
// only after the reveal and never on the projector; it is never published.
// Class means only: no person's ratings.

import { useLocale, useTranslations } from "next-intl"

import { formatMetricNumber, translateMaybe } from "@/components/presenter/ConditionsPlot"
import { InfoDisclosure } from "@/components/ui/experience"
import type { PresenterItemOverview } from "@/lib/tasks/instructorPresenter"

export function ItemOverviewCard({ overview }: { overview: PresenterItemOverview }) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const translate = useTranslations()
    const locale = useLocale()
    const signed = { ...overview.value, signed: true }
    return (
        <InfoDisclosure title={translateMaybe(translate, overview.titleKey, overview.title)}>
            <div className="space-y-3" data-presenter-item-overview={overview.count}>
                {overview.descriptionKey && <p>{translate.has(overview.descriptionKey as never) ? translate(overview.descriptionKey as never, { count: overview.count } as never) : ""}</p>}
                {/* v0.18.13: the rows without any value, left out (hideEmptyRows) */}
                {typeof overview.hiddenRows === "number" && overview.hiddenRows > 0 && <p className="text-sm text-muted-foreground" data-presenter-item-overview-hidden={overview.hiddenRows}>{t("itemOverview.hiddenRows", { count: overview.hiddenRows })}</p>}
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] border-collapse text-sm">
                        <thead>
                            <tr className="border-b border-border/80 text-left rtl:text-right text-xs text-muted-foreground">
                                <th scope="col" className="py-1 pe-2 font-medium">#</th>
                                <th scope="col" className="py-1 pe-3 font-medium">{overview.itemHeader ? translateMaybe(translate, overview.itemHeader.labelKey, overview.itemHeader.label) : t("itemOverview.item")}</th>
                                {overview.columns.map((column) => (
                                    <th key={column.id} scope="col" className="py-1 pe-3 text-end font-medium">{translateMaybe(translate, column.labelKey, column.label)}</th>
                                ))}
                                {overview.difference && <th scope="col" className="py-1 text-end font-medium">{translateMaybe(translate, overview.difference.labelKey, overview.difference.label)}</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {overview.rows.map((row) => {
                                const first = row.cells[0]
                                const last = row.cells[row.cells.length - 1]
                                const difference = first && last && row.cells.length > 1 ? last.mean - first.mean : null
                                return (
                                    <tr key={row.id} className="border-b border-border/50 align-top" data-presenter-item={row.id}>
                                        <td className="py-1.5 pe-2 font-mono text-xs text-muted-foreground">{row.id}</td>
                                        <td className="py-1.5 pe-3">
                                            <span lang={row.lang}>{row.label}</span>
                                            {row.tag && <span className="ms-2 whitespace-nowrap rounded-full border border-border/80 px-1.5 py-0.5 text-[11px] font-semibold text-foreground/80" data-presenter-item-tag="">{translateMaybe(translate, row.tagKey, row.tag)}</span>}
                                        </td>
                                        {row.cells.map((cell, index) => (
                                            <td key={overview.columns[index]?.id ?? index} className="whitespace-nowrap py-1.5 pe-3 text-end tabular-nums">
                                                {cell
                                                    ? <>{formatMetricNumber(cell.mean, overview.value, locale)} <span className="text-xs text-muted-foreground">({t("seriesCount", { count: cell.count })})</span></>
                                                    : <span className="text-muted-foreground">{t("noMetric")}</span>}
                                            </td>
                                        ))}
                                        {overview.difference && (
                                            <td className="whitespace-nowrap py-1.5 text-end font-semibold tabular-nums">{difference !== null ? formatMetricNumber(difference, signed, locale) : "—"}</td>
                                        )}
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </InfoDisclosure>
    )
}
