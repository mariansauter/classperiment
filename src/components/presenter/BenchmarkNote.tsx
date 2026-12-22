"use client"

import { useLocale, useTranslations } from "next-intl"
import { BookOpenCheck } from "lucide-react"

import { compareToBenchmark } from "@/lib/benchmark"
import { formatPresenterHistogramValue } from "@/lib/tasks/instructorPresenter"
import type { TaskEffectBenchmark } from "@/lib/tasks/taskMetadata"

// The canonical-effect note: typical lab range + classic citation + a soft
// "consistent with the classic finding" verdict. Rendered under the student's
// own summary (audience "student", value = their on-device effect) and under
// the class distribution (audience "class", value = the class median).
// Deliberately never pass/fail: browser runs with short blocks are noisy, and
// an opposite-direction result is itself a teachable moment.
export function BenchmarkNote({
    benchmark,
    value,
    metricLabel,
    audience
}: {
    benchmark: TaskEffectBenchmark
    value: number | null
    metricLabel: string
    audience: "student" | "class"
}) {
    const t = useTranslations("common.benchmark")
    const locale = useLocale()

    // v0.21.0: the page's notation ("0,5–1,2" in German) and a real minus sign
    const range = `${formatPresenterHistogramValue(benchmark.min, locale)}–${formatPresenterHistogramValue(benchmark.max, locale)}`
    const comparison = value !== null && Number.isFinite(value) ? compareToBenchmark(value, benchmark) : null

    return (
        <div className="rounded-2xl border border-primary/15 bg-primary/[0.04] px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <BookOpenCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {t("title")}
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-foreground/75">
                {t("rangeLine", { label: metricLabel, range })}
                {" "}
                <span className="text-muted-foreground">({benchmark.source})</span>
            </p>
            {comparison && (
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/85">
                    {t(`${audience}.${comparison}`, { value: formatPresenterHistogramValue(value as number, locale) })}
                </p>
            )}
        </div>
    )
}
