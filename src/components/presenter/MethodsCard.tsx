"use client"

// The methods block of the dashboard (v0.16.4, presenter option methods):
// class sums and counts (missing ratings, interrupted items, completed
// runs, repeats, aborts), the valid persons and means per material form and
// derived control values, in a disclosure; the warnings that hold for the
// class stand above it, always visible. Dashboard only: never on the
// projector, never published. Generic for the Batch 2 tasks that document
// their material and exclusions (the truth effect first; DRM, AMP).
// v0.21.0: a warning can be a neutral note (tone "note").

import { AlertTriangle, Info } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import { formatMetricValue, translateMaybe } from "@/components/presenter/ConditionsPlot"
import { InfoDisclosure } from "@/components/ui/experience"
import type { PresenterMethods } from "@/lib/tasks/instructorPresenter"

export function MethodsCard({ methods }: { methods: PresenterMethods }) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const translate = useTranslations()
    // the thousands separators of a grouped value in the language of the page (v0.17.11)
    const locale = useLocale()
    return (
        <div className="space-y-3" data-presenter-methods="">
            {/* v0.21.0: a warning of tone "note" is a neutral remark (the
                info icon, no amber), else the warning as before */}
            {methods.warnings.map((warning) => (
                warning.tone === "note" ? (
                    <p key={warning.id} className="flex items-start gap-2 rounded-2xl border border-border/80 bg-muted/30 px-4 py-3 text-sm text-foreground/85" data-presenter-methods-warning={warning.id} data-presenter-methods-tone="note">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span>{translateMaybe(translate, warning.key, "")}</span>
                    </p>
                ) : (
                    <p key={warning.id} className="flex items-start gap-2 rounded-2xl border border-amber-300/80 bg-amber-50/80 px-4 py-3 text-sm font-medium text-amber-950" data-presenter-methods-warning={warning.id}>
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{translateMaybe(translate, warning.key, "")}</span>
                    </p>
                )
            ))}
            <InfoDisclosure title={translateMaybe(translate, methods.titleKey, methods.title)}>
                <div className="space-y-3">
                    {methods.descriptionKey && <p>{translateMaybe(translate, methods.descriptionKey, "")}</p>}
                    <table className="w-full border-collapse text-sm">
                        <tbody>
                            {methods.rows.map((row) => (
                                <tr key={row.id} className="border-b border-border/60 align-top" data-presenter-methods-row={row.id}>
                                    <th scope="row" className="py-1.5 pe-3 text-left rtl:text-right font-medium text-foreground/80">{translateMaybe(translate, row.labelKey, row.label, row.labelValues)}</th>
                                    <td className="py-1.5 text-end font-semibold tabular-nums text-foreground">
                                        {row.amount !== null
                                            ? <>
                                                {formatMetricValue(row.amount, row.value, translate, locale)}
                                                {typeof row.count === "number" && <span className="ms-1 font-normal text-muted-foreground">({t("seriesCount", { count: row.count })})</span>}
                                            </>
                                            : row.count === 0
                                                // v0.18.13: a row whose base holds nobody (no run ended early, no
                                                // touch-only person) is not a result that is still pending
                                                ? <span className="font-normal text-muted-foreground" data-presenter-methods-empty="">— <span>({t("seriesCount", { count: 0 })})</span></span>
                                                : <span className="font-normal text-muted-foreground">{row.missingKey ? translateMaybe(translate, row.missingKey, t("noMetric")) : t("noMetric")}</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </InfoDisclosure>
        </div>
    )
}
