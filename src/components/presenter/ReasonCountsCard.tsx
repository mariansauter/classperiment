"use client"

// The reason card of the dashboard (v0.16.3, presenter option
// reasonCounts): how many devices started, how many runs were received and
// complete, how many have a valid value, and per reason how many runs it
// applies to. A run can have several reasons, so the reasons do not add up
// to the runs without a value; every run counts once in each line. Shared
// by the Batch 2 tasks that document their exclusions one by one.

import { useTranslations } from "next-intl"

import { translateMaybe } from "@/components/presenter/ConditionsPlot"
import type { PresenterReasonCounts } from "@/lib/tasks/instructorPresenter"

export function ReasonCountsCard({ data, started }: { data: PresenterReasonCounts; started?: number }) {
    const t = useTranslations("pages.instructorSession.results.presenter.reasonCard")
    const translate = useTranslations()
    const withoutValid = Math.max(0, data.received - data.valid)
    const rows: Array<{ id: string; label: string; count: number }> = [
        ...(typeof started === "number" ? [{ id: "started", label: t("started"), count: Math.max(started, data.received) }] : []),
        { id: "received", label: t("received"), count: data.received },
        // a task can name the complete row in its own words (the IAT: all 190 trials)
        { id: "complete", label: translateMaybe(translate, data.completeLabelKey, data.completeLabel ?? t("complete")), count: data.complete },
        { id: "valid", label: t("valid"), count: data.valid },
        { id: "withoutValid", label: t("withoutValid"), count: withoutValid }
    ]

    return (
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm" data-reason-counts="">
            <div className="space-y-1">
                <div className="text-lg font-semibold tracking-tight text-foreground">{t("title")}</div>
                <p className="text-sm leading-relaxed text-muted-foreground">{t("description")}</p>
            </div>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
                <table className="w-full border-collapse text-sm">
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.id} className="border-b border-border/60" data-reason-count-row={row.id}>
                                <th scope="row" className="py-1.5 pe-3 text-left rtl:text-right font-medium text-foreground/80">{row.label}</th>
                                <td className="py-1.5 text-end font-semibold tabular-nums">{row.count}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <table className="w-full border-collapse text-sm">
                    <caption className="pb-1 text-left rtl:text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("reasonsTitle")}</caption>
                    <tbody>
                        {data.reasons.map((reason) => (
                            <tr key={reason.id} className="border-b border-border/60" data-reason-count={reason.id}>
                                <th scope="row" className="py-1.5 pe-3 text-left rtl:text-right font-medium text-foreground/80">{translateMaybe(translate, reason.labelKey, reason.label)}</th>
                                <td className="py-1.5 text-end font-semibold tabular-nums">{reason.count}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
