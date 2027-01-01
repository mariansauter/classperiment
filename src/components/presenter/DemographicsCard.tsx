// Voluntary demographic bucket counts (age bands + language match) as compact
// count bars. Shared by the instructor dashboard and the public compare page;
// works in both server and client trees (no client-only APIs).

import { useTranslations } from "next-intl"

import { AGE_BANDS, LANGUAGE_MATCH_OPTIONS, type DemographicsSummary } from "@/lib/demographics"
import { cn } from "@/lib/utils"

function BucketGroup({
    title,
    order,
    counts,
    labelFor
}: {
    title: string
    order: readonly string[]
    counts: Record<string, number>
    labelFor: (bucket: string) => string
}) {
    const present = order.filter((bucket) => (counts[bucket] ?? 0) > 0)
    if (present.length === 0) return null

    const peak = Math.max(...present.map((bucket) => counts[bucket]), 1)

    return (
        <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</div>
            <div className="space-y-1.5">
                {present.map((bucket) => (
                    <div key={bucket} className="keep-ltr grid grid-cols-[72px_minmax(0,1fr)_28px] items-center gap-2 text-sm">
                        <span className="text-xs font-medium text-foreground/80">{labelFor(bucket)}</span>
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-primary/70" style={{ width: `${Math.max((counts[bucket] / peak) * 100, 6)}%` }} />
                        </div>
                        <span className="text-end text-xs font-semibold text-foreground">{counts[bucket]}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

export function DemographicsCard({
    demographics,
    respondedNote,
    className
}: {
    demographics: DemographicsSummary
    // pre-translated line above the counts ("Answers of {count} ...") from
    // the calling page
    respondedNote: string
    className?: string
}) {
    const t = useTranslations("common.demographics")

    // Published counts can carry folded bands ("26+", "18-25", see
    // toPublishableDemographics) next to the fixed ones: order every key by
    // its lower bound and print the numeric label as it is.
    const ageOrder = Object.keys(demographics.ageBands)
        .filter((bucket) => bucket !== "na")
        .sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
    if ((demographics.ageBands.na ?? 0) > 0) ageOrder.push("na")
    const knownAgeBands: readonly string[] = AGE_BANDS

    return (
        <div className={cn("space-y-4 rounded-2xl border border-border/80 bg-card p-5", className)}>
            <div className="text-xs text-muted-foreground">{respondedNote}</div>
            <div className="grid gap-5 sm:grid-cols-2">
                <BucketGroup
                    title={t("ageTitle")}
                    order={ageOrder}
                    counts={demographics.ageBands}
                    labelFor={(bucket) => knownAgeBands.includes(bucket) ? t(`age.${bucket}` as never) : bucket.replace("-", "–")}
                />
                <BucketGroup
                    title={t("languageTitle")}
                    order={LANGUAGE_MATCH_OPTIONS}
                    counts={demographics.languageMatch}
                    labelFor={(bucket) => t(`language.${bucket}` as never)}
                />
            </div>
        </div>
    )
}
