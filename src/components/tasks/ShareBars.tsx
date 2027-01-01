import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

// Horizontal bars of shares on one uniform 0-100 % scale with the counts
// behind each share ("8 of 12"), for a task's own result view (v0.16.7,
// DRM's four categories; reusable). The component renders no words of its
// own: every label, the value text and the counts line come from the task
// file as JSX, so the runtime copy of the task's summary section translates
// them. A row without a share (no answer in its category) shows an empty
// track and the task's text for it. The bars are drawn for the eye
// (aria-hidden); the label, value and counts are text.

export interface ShareBarRow {
    id: string
    label: ReactNode
    // 0 to 100, or null without a share
    percent: number | null
    // the share as text in the page's number format ("67 %")
    valueText: ReactNode
    // the counts behind it ("8 of 12")
    detail?: ReactNode
    // an indented row under a heading row (the two sub-labels of a heading)
    indent?: boolean
}

export interface ShareBarHeading {
    id: string
    heading: ReactNode
}

export function ShareBars({ items, scaleLabels, className }: {
    items: Array<ShareBarRow | ShareBarHeading>
    // the ticks under the bars at 0, 50 and 100 % in the page's format
    scaleLabels: readonly [string, string, string]
    className?: string
}) {
    return (
        <div className={cn("keep-ltr space-y-3", className)} data-share-bars="">
            {items.map((item) => {
                if ("heading" in item) {
                    return <div key={item.id} className="pt-1 text-sm font-semibold text-foreground" data-share-heading={item.id}>{item.heading}</div>
                }
                const percent = item.percent === null || !Number.isFinite(item.percent) ? null : Math.min(100, Math.max(0, item.percent))
                return (
                    <div key={item.id} className={cn("space-y-1", item.indent && "pl-4")} data-share-bar={item.id} data-share-percent={percent ?? ""}>
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm">
                            <span className={cn("min-w-0 text-foreground", item.indent ? "font-medium" : "font-semibold")}>{item.label}</span>
                            <span className="whitespace-nowrap tabular-nums text-foreground/85">
                                <span className="font-semibold text-foreground">{item.valueText}</span>
                                {item.detail && <span className="ml-2 text-muted-foreground">{item.detail}</span>}
                            </span>
                        </div>
                        <div className="relative h-3 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                            {percent !== null && <div className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${percent}%` }} />}
                            <div className="absolute inset-y-0 left-1/2 w-px bg-foreground/15" />
                        </div>
                    </div>
                )
            })}
            <div className="relative h-4 text-[11px] tabular-nums text-muted-foreground" aria-hidden="true">
                <span className="absolute left-0">{scaleLabels[0]}</span>
                <span className="absolute left-1/2 -translate-x-1/2">{scaleLabels[1]}</span>
                <span className="absolute right-0">{scaleLabels[2]}</span>
            </div>
        </div>
    )
}
