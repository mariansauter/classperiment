"use client"

import { useLocale } from "next-intl"

import { hasCjk, wrapCjkLabel } from "@/lib/cjkLabel"
import { formatPresenterNumber } from "@/lib/tasks/instructorPresenter"

// Classic within-subject "spaghetti" plot: one faint line per participant
// from condition A to condition B, with the group means as a bold line on
// top. The picture makes the paired-design argument by itself — nearly every
// individual line tilts the same way even when the two group CIs overlap.
export function PairedLinesPlot({
    labelA,
    labelB,
    pairs,
    means,
    ariaLabel
}: {
    labelA: string
    labelB: string
    pairs: Array<[number, number]>
    // v0.24.0: the class means over every pair (the drawn pairs may be a
    // sample of a large class); without them the means of the drawn pairs
    means?: { a: number; b: number }
    ariaLabel: string
}) {
    const locale = useLocale()
    if (pairs.length === 0) return null

    const width = 360
    const paddingX = 64
    const paddingTop = 16
    // v0.18.13: a long condition label (the dot probe's "Dot at the emotional
    // word (congruent)") wraps onto up to three lines of about 20 characters
    // (128 px fit on each side at 12 px) instead of running out of the SVG
    const linesA = wrapLabel(labelA)
    const linesB = wrapLabel(labelB)
    const labelLines = Math.max(linesA.length, linesB.length)
    const paddingBottom = 34 + (labelLines - 1) * LABEL_LINE_HEIGHT
    const height = 240 + (labelLines - 1) * LABEL_LINE_HEIGHT

    const hasMeans = means !== undefined && Number.isFinite(means.a) && Number.isFinite(means.b)
    const meanA = hasMeans ? means.a : pairs.reduce((sum, [a]) => sum + a, 0) / pairs.length
    const meanB = hasMeans ? means.b : pairs.reduce((sum, [, b]) => sum + b, 0) / pairs.length
    // the means stay inside the axis even when the drawn pairs are a sample
    const values = [...pairs.flat(), meanA, meanB]
    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = max - min || 1
    const yFor = (value: number) =>
        paddingTop + (1 - (value - min) / span) * (height - paddingTop - paddingBottom)

    const xA = paddingX
    const xB = width - paddingX
    // whole numbers from 100, else one decimal, in the page's notation with a
    // real minus sign (v0.21.0)
    const format = (value: number) => formatPresenterNumber(value, { format: "number", decimals: Math.abs(value) >= 100 ? 0 : 1 }, locale)

    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={ariaLabel}
            className="h-auto w-full max-w-md"
        >
            {/* condition axes */}
            <line x1={xA} y1={paddingTop} x2={xA} y2={height - paddingBottom} className="stroke-border" strokeWidth={1} />
            <line x1={xB} y1={paddingTop} x2={xB} y2={height - paddingBottom} className="stroke-border" strokeWidth={1} />

            {/* one line per participant */}
            {pairs.map(([a, b], index) => (
                <line
                    key={index}
                    x1={xA}
                    y1={yFor(a)}
                    x2={xB}
                    y2={yFor(b)}
                    className="stroke-primary"
                    strokeOpacity={0.16}
                    strokeWidth={1.5}
                />
            ))}

            {/* group means on top */}
            <line x1={xA} y1={yFor(meanA)} x2={xB} y2={yFor(meanB)} className="stroke-primary" strokeWidth={3} />
            <circle cx={xA} cy={yFor(meanA)} r={4} className="fill-primary" />
            <circle cx={xB} cy={yFor(meanB)} r={4} className="fill-primary" />
            <text x={xA - 8} y={yFor(meanA) + 4} textAnchor="end" className="fill-foreground text-[11px] font-medium">
                {format(meanA)}
            </text>
            <text x={xB + 8} y={yFor(meanB) + 4} textAnchor="start" className="fill-foreground text-[11px] font-medium">
                {format(meanB)}
            </text>

            {/* condition labels */}
            <text x={xA} y={height - 12 - (labelLines - 1) * LABEL_LINE_HEIGHT} textAnchor="middle" className="fill-muted-foreground text-[12px]">
                {linesA.map((line, index) => <tspan key={index} x={xA} dy={index === 0 ? 0 : LABEL_LINE_HEIGHT}>{line}</tspan>)}
            </text>
            <text x={xB} y={height - 12 - (labelLines - 1) * LABEL_LINE_HEIGHT} textAnchor="middle" className="fill-muted-foreground text-[12px]">
                {linesB.map((line, index) => <tspan key={index} x={xB} dy={index === 0 ? 0 : LABEL_LINE_HEIGHT}>{line}</tspan>)}
            </text>
        </svg>
    )
}

const LABEL_LINE_HEIGHT = 14
const LABEL_LINE_CHARS = 20
// 128 px for 20 characters at 12 px
const LABEL_CHAR_EM = 0.53
const LABEL_MAX_LINES = 3

// the label's words greedily packed into lines of at most LABEL_LINE_CHARS
// (a longer single word stands alone); more than LABEL_MAX_LINES lines are
// joined into the last one
export function wrapLabel(label: string): string[] {
    if (hasCjk(label)) return wrapCjkLabel(label, LABEL_LINE_CHARS, LABEL_CHAR_EM, LABEL_MAX_LINES)
    const words = label.trim().split(/\s+/).filter(Boolean)
    if (words.length === 0) return [""]
    const lines: string[] = []
    let current = ""
    for (const word of words) {
        if (current.length === 0) current = word
        else if (current.length + 1 + word.length <= LABEL_LINE_CHARS) current = `${current} ${word}`
        else { lines.push(current); current = word }
    }
    lines.push(current)
    if (lines.length <= LABEL_MAX_LINES) return lines
    return [...lines.slice(0, LABEL_MAX_LINES - 1), lines.slice(LABEL_MAX_LINES - 1).join(" ")]
}
