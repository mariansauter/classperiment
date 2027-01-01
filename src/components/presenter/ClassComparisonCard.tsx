"use client"

import { useLocale, useTranslations } from "next-intl"
import { Users } from "lucide-react"

import { type ClassHistogramBin, type ClassResultsSnapshot } from "@/lib/apiContract"
import { getClassResultsCounts } from "@/lib/classResults"
import { findHistogramBinIndex } from "@/lib/histogram"
import { formatPresenterHistogramBin, formatPresenterHistogramValue } from "@/lib/tasks/instructorPresenter"
import { MIN_CLASS_RESULTS_PARTICIPANTS } from "@/lib/publishPolicy"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

// "You vs the class" on the student result page: the server-binned class
// histogram with a locally drawn marker for the student's own value. The own
// value is computed on-device and never leaves it — this card only ever
// receives anonymous bin counts.
export function ClassComparisonCard({
    snapshot,
    ownValue,
    metricLabel,
    formatValue,
    formatBin,
    captionKey = "caption",
    caption
}: {
    snapshot: ClassResultsSnapshot
    ownValue: number | null
    metricLabel: string
    // delay discounting: values are steps of the delay scale, shown as time;
    // the server bins them one per outcome
    formatValue?: (value: number) => string
    formatBin?: (bin: ClassHistogramBin) => string
    // the closing line: speed and accuracy for performance measures, a
    // different one for a preference
    captionKey?: "caption" | "captionPreference"
    // v0.16.3: a task's own closing line (already translated) instead
    caption?: string
}) {
    const t = useTranslations("pages.result.classComparison")
    // "so far" counts everyone who shared; the floor counts usable values
    // only (see getClassResultsCounts), so a gap gets its own line
    const counts = getClassResultsCounts(snapshot)

    if (!snapshot.bins || snapshot.bins.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-primary" aria-hidden="true" />
                        {t("title")}
                    </CardTitle>
                    {/* with a gap, "at least 5 shared — 5 so far" would contradict the
                        missing picture, so the gap sentence replaces it */}
                    <CardDescription>
                        {counts.hasGap
                            ? t("valueCountWaiting", { scored: counts.scored, shared: counts.shared, min: MIN_CLASS_RESULTS_PARTICIPANTS })
                            : t("waiting", { min: MIN_CLASS_RESULTS_PARTICIPANTS, count: counts.shared })}
                    </CardDescription>
                </CardHeader>
            </Card>
        )
    }

    return (
        <RevealedComparison
            bins={snapshot.bins}
            // the class mean where the task's class value is the mean (v0.16.3)
            centre={snapshot.centre === "mean" ? { kind: "mean", value: snapshot.mean ?? null } : { kind: "median", value: snapshot.median }}
            scoredCount={counts.scored}
            sharedCount={counts.shared}
            ownValue={ownValue}
            metricLabel={metricLabel}
            formatValue={formatValue}
            formatBin={formatBin}
            captionKey={captionKey}
            caption={caption}
        />
    )
}

function RevealedComparison({
    bins,
    centre,
    scoredCount,
    sharedCount,
    ownValue,
    metricLabel,
    formatValue: formatValueProp,
    formatBin,
    captionKey,
    caption
}: {
    bins: NonNullable<ClassResultsSnapshot["bins"]>
    centre: { kind: "median" | "mean"; value: number | null }
    scoredCount: number
    sharedCount: number
    ownValue: number | null
    metricLabel: string
    formatValue?: (value: number) => string
    formatBin?: (bin: ClassHistogramBin) => string
    captionKey: "caption" | "captionPreference"
    caption?: string
}) {
    const t = useTranslations("pages.result.classComparison")
    const locale = useLocale()
    // v0.21.0: without a task's own format, the histogram's numbers in the
    // page's notation ("12,5" in German) with a real minus sign
    const formatValue = formatValueProp ?? ((value: number) => formatPresenterHistogramValue(value, locale))

    const peak = Math.max(...bins.map((bin) => bin.count), 1)
    const ownBinIndex = ownValue !== null ? findHistogramBinIndex(bins, ownValue) : null
    const isMean = centre.kind === "mean"
    const centreText = centre.value === null ? t("na") : formatValue(centre.value)

    const summarySentence = ownValue !== null
        ? t(isMean ? "srSummaryWithYouMean" : "srSummaryWithYou", {
            median: centreText,
            value: formatValue(ownValue),
            count: scoredCount
        })
        : t(isMean ? "srSummaryClassOnlyMean" : "srSummaryClassOnly", {
            median: centreText,
            count: scoredCount
        })

    // the reveal transition itself is announced by the result page's
    // persistent live region; this summary is for on-demand reading only
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" aria-hidden="true" />
                    {t("title")}
                </CardTitle>
                <CardDescription>{t(isMean ? "subtitleMean" : "subtitle")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h3 className="text-lg font-semibold tracking-tight text-foreground">{metricLabel}</h3>
                        <p className="text-sm text-muted-foreground">{t("sharedCount", { count: scoredCount })}</p>
                        {scoredCount < sharedCount && (
                            <p className="text-sm text-muted-foreground">
                                {t("valueCount", { scored: scoredCount, shared: sharedCount })}
                            </p>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {ownValue !== null && (
                            <div className="rounded-2xl border border-primary/30 bg-primary/10 px-3 py-2 text-end">
                                <div className="text-xs font-medium text-primary">{t("yourValue")}</div>
                                <div className="text-xl font-semibold text-primary">{formatValue(ownValue)}</div>
                            </div>
                        )}
                        <div className="rounded-2xl border border-border/80 bg-muted/30 px-3 py-2 text-end" data-class-centre={centre.kind}>
                            <div className="text-xs font-medium text-muted-foreground">{t(isMean ? "classMean" : "classMedian")}</div>
                            <div className="text-xl font-semibold text-foreground">
                                {centreText}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-3" aria-hidden="true">
                    {bins.map((bin, index) => {
                        const isOwnBin = index === ownBinIndex
                        return (
                            <div
                                key={`${bin.start}-${bin.end}`}
                                className="keep-ltr grid grid-cols-[112px_minmax(0,1fr)_minmax(36px,auto)] items-center gap-3 text-sm"
                            >
                                <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">{formatBin ? formatBin(bin) : formatPresenterHistogramBin(bin, locale)}</span>
                                <div className={`h-2.5 overflow-hidden rounded-full ${isOwnBin ? "bg-primary/20" : "bg-muted"}`}>
                                    <div
                                        className={`h-full rounded-full ${isOwnBin ? "bg-primary" : "bg-primary/40"}`}
                                        style={{ width: `${Math.max((bin.count / peak) * 100, 4)}%` }}
                                    />
                                </div>
                                <span className="flex items-center justify-end gap-2 text-end font-medium text-foreground">
                                    {bin.count}
                                    {isOwnBin && (
                                        <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                                            {t("youMarker")}
                                        </span>
                                    )}
                                </span>
                            </div>
                        )
                    })}
                </div>
                <p className="sr-only">{summarySentence}</p>

                <p className="text-xs leading-relaxed text-muted-foreground">{caption ?? t(captionKey)}</p>
            </CardContent>
        </Card>
    )
}
