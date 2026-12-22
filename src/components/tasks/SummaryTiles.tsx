import type { ReactNode } from "react"

import { NO_VALUE } from "@/lib/tasks/summaryFormat"
import { cn } from "@/lib/utils"

// Result tiles shared by every task's SummaryView (result page, /try
// summary, instructor fallback). Replaces the per-task
// `<CardContent className="grid grid-cols-2 lg:grid-cols-4 ...">` markup: those
// columns followed the viewport, but the result card is a 680px column, so
// tiles were 123px wide and 24 of 33 tasks overflowed (QA round 3, item C).
//
// SummaryGrid sizes its columns from its own width (always at least two,
// four in the desktop result column) and has no padding of its own: render
// it as the SummaryView's root, without CardContent around it. Each tile is
// a size container, so the value scales with the tile and never wraps
// (styles: .summary-grid / .summary-tile in globals.css).
//
//   import { SummaryGrid, SummaryTile } from "@/components/tasks/SummaryTiles"
//
//   <SummaryGrid>
//       <SummaryTile label="Stroop effect" value={formatMetric(summary.stroopEffect, "", { signed: true })} unit="ms" emphasis />
//       <SummaryTile
//           label="Congruent RT"
//           value={formatMetric(summary.medCongruent)}
//           unit="ms"
//           sub={<><span>Errors:</span> {summary.errCongruent}%</>}
//       />
//   </SummaryGrid>
//
// Props of SummaryTile:
// - label: plain string, rendered as its own text node, so the German
//   runtime copy (runtimeCopy*.ts, "summary" section) matches it exactly.
//   tests/smoke.ts checks string-literal label/unit/sub/value/title props,
//   and every SummaryView string, against that summary section alone.
// - value: usually formatMetric(x) WITHOUT a unit. null, undefined, "", NaN
//   or NO_VALUE show the dash, and the unit is then hidden. Two small lines
//   instead of one number go in a `block whitespace-normal text-sm` span
//   (one `block` span per line); the tile lets those lines wrap and breaks or
//   hyphenates words that are wider than the tile (German "Falschalarmquote:").
//   Several small values side by side (the attentional blink lags) go in a
//   `summary-tile-columns` span: its gap shrinks with the tile.
// - unit: optional ("ms", "%", "ms/min"), rendered smaller after the value;
//   it wraps under the value only if both do not fit on one line.
// - sub: optional sub-line (string or JSX). Translatable words in JSX go in
//   their own element, punctuation that belongs to the label included
//   (<span>Errors:</span> 4%), never "Errors: " with a trailing space. The
//   colon is part of the text because French writes a space before it
//   ("Erreurs : 4 %"); a colon in code after the span would glue it to
//   the word.
// - emphasis: the headline tile (primary colour, larger value).
// - wide: spans two columns (safe: the grid always has two or more).
// - preserveCase: shows the label as written instead of in capitals (for
//   labels whose case carries meaning, e.g. symbols or letter stimuli).
// - title: optional hover hint for the whole tile (a plain string; the
//   runtime copy localizes title attributes like text, so it needs a German
//   entry too).
// - className: extra classes for the tile.
//
// Content that is not a tile (a plot, a note) goes next to the grid, not
// into it: <div className="space-y-4"><SummaryGrid>...</SummaryGrid><p>...</p></div>.

export interface SummaryGridProps {
    children: ReactNode
    className?: string
}

export interface SummaryTileProps {
    label: string
    value: ReactNode
    unit?: string
    sub?: ReactNode
    emphasis?: boolean
    wide?: boolean
    preserveCase?: boolean
    title?: string
    className?: string
}

export function SummaryGrid({ children, className }: SummaryGridProps) {
    return <div className={cn("summary-grid", className)}>{children}</div>
}

function isMissingValue(value: ReactNode): boolean {
    if (value === null || value === undefined || value === false || value === NO_VALUE) return true
    if (typeof value === "string") return value.trim() === "" || value === "NaN"
    if (typeof value === "number") return !Number.isFinite(value)
    return false
}

export function SummaryTile({
    label,
    value,
    unit,
    sub,
    emphasis = false,
    wide = false,
    preserveCase = false,
    title,
    className
}: SummaryTileProps) {
    const missing = isMissingValue(value)
    const showUnit = Boolean(unit) && !missing

    return (
        <div
            title={title}
            className={cn(
                "summary-tile rounded-lg border px-3 py-4 text-center",
                emphasis ? "summary-tile-emphasis border-primary/30 bg-primary/5" : "bg-muted/50",
                wide && "col-span-2",
                className
            )}
        >
            <div
                className={cn(
                    "mb-1 break-words text-xs font-bold text-muted-foreground hyphens-auto",
                    !preserveCase && "uppercase"
                )}
            >
                {label}
            </div>
            <div
                className={cn(
                    "summary-tile-value flex flex-wrap items-baseline justify-center gap-x-[0.15em] tabular-nums",
                    emphasis ? "font-black text-primary" : "font-bold text-foreground"
                )}
            >
                <span className="whitespace-nowrap">{missing ? NO_VALUE : value}</span>
                {showUnit && <span className="summary-tile-unit whitespace-nowrap">{unit}</span>}
            </div>
            {sub !== undefined && sub !== null && sub !== false && sub !== "" && (
                <div className="mt-1 break-words text-xs text-muted-foreground hyphens-auto">{sub}</div>
            )}
        </div>
    )
}
