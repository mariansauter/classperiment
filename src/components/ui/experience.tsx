"use client"

import * as React from "react"
import type { LucideIcon } from "lucide-react"
import { ChevronDown } from "lucide-react"
import { useTranslations } from "next-intl"

import { cn } from "@/lib/utils"

export function AppEyebrow({
    icon: Icon,
    label,
    className
}: {
    icon?: LucideIcon
    label: string
    className?: string
}) {
    return (
        <div className={cn(
            // deliberately non-interactive styling: focus-group testers read the
            // former blue pill as a clickable button/link
            "inline-flex items-center gap-2 rounded-full border border-border/80 bg-muted/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground",
            className
        )}>
            {Icon && <Icon className="h-3.5 w-3.5" />}
            <span>{label}</span>
        </div>
    )
}

export function FlowStep({
    step,
    total,
    label,
    icon: Icon,
    className
}: {
    step: number
    total: number
    label: string
    icon?: LucideIcon
    className?: string
}) {
    return (
        <div className={cn("inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3 py-1.5 text-sm font-medium text-foreground", className)}>
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {step}
            </div>
            <span>{label}</span>
            <span className="text-muted-foreground">/ {total}</span>
            {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
        </div>
    )
}

export function AppMetricCard({
    label,
    value,
    detail,
    icon: Icon,
    toneClassName,
    className
}: {
    label: string
    value: string
    detail: string
    icon?: LucideIcon
    toneClassName?: string
    className?: string
}) {
    return (
        <div className={cn("rounded-2xl border border-border/80 bg-card p-4 shadow-sm", className)}>
            <div className="flex items-center justify-between gap-3">
                <div className="text-[11px] font-semibold tracking-[0.18em] text-muted-foreground">{label}</div>
                {Icon && (
                    <div className={cn("flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950 text-white", toneClassName)}>
                        <Icon className="h-4 w-4" />
                    </div>
                )}
            </div>
            <div className="mt-2 text-2xl font-black tracking-tight text-foreground">{value}</div>
            <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
        </div>
    )
}

export interface MetaRowItem {
    label: string
    value: React.ReactNode
    valueClassName?: string
}

export function MetaRow({
    items,
    className,
    itemClassName
}: {
    items: MetaRowItem[]
    className?: string
    itemClassName?: string
}) {
    return (
        <div className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-4", className)}>
            {items.map((item, index) => (
                <div
                    key={`${item.label}_${index}`}
                    className={cn("rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-sm", itemClassName)}
                >
                    <div className="text-xs font-medium text-muted-foreground">{item.label}</div>
                    <div className={cn("mt-1 text-sm font-semibold text-foreground", item.valueClassName)}>
                        {item.value}
                    </div>
                </div>
            ))}
        </div>
    )
}

export function InfoDisclosure({
    title,
    defaultOpen = false,
    className,
    children
}: {
    title?: string
    defaultOpen?: boolean
    className?: string
    children: React.ReactNode
}) {
    const t = useTranslations("common")

    return (
        // named group: nested disclosures must not rotate each other's chevrons
        <details className={cn("group/disclosure rounded-2xl border border-border/80 bg-card shadow-sm", className)} open={defaultOpen}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-foreground marker:hidden [&::-webkit-details-marker]:hidden">
                <span>{title ?? t("moreInfo")}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open/disclosure:rotate-180" />
            </summary>
            <div className="border-t border-border/70 px-4 py-4 text-sm leading-relaxed text-foreground/80">
                {children}
            </div>
        </details>
    )
}

// Podium contract: at lg+ the mounting screen's workspace is pinned to the
// first viewport (header + main padding + slack subtracted), so every control
// is reachable without scrolling and inner regions scroll internally. The
// document itself stays scrollable — the full footer lives below the fold.
// flex-none is load-bearing: flex-basis:0% from flex-1 would otherwise
// override the height in an auto-height flex chain and content-size the page.
// v0.28.0: the screen hands its own top to the rule (--workspace-top, measured
// after mounting; 104 px, the header and main's padding, until then), so the
// workspace still ends 17 px above the window's foot when a notice band stands
// above it (the unverified-translation band, "also available in your
// language"). A floor of 36rem: a low window keeps a usable workspace and
// scrolls the page instead of squeezing the panes. v0.31.4: 36rem, 30rem
// before. At 30rem the task list of the Create page kept 72 px for its rows
// in a window of 1024 x 600 (36 px after a search, less than one row); at
// 36rem with the legend inside the list it keeps about 270 px. The floor
// takes effect below a window height of about 690 px.
export const VIEWPORT_PINNED_WORKSPACE = "lg:h-[max(calc(100dvh_-_var(--workspace-top,104px)_-_17px),36rem)] lg:flex-none lg:min-h-0"
