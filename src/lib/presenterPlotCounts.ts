// "n = k" under each condition of the presenter plot (ConditionsPlot),
// shown only when the conditions rest on different numbers of students.
// Card sorting is the case in point: errors per category count only the
// students who reached that category, so fewer go into category 6 than into
// category 1. When every condition has the same n (the usual within-subject
// plot) the line adds nothing and stays hidden, so those plots look as
// before. A condition without data counts 0; a published snapshot whose
// metrics carry no count hides the line rather than guessing.
export function getSeriesCountsToShow(
    series: ReadonlyArray<{ metric: { count?: unknown } | null }>
): number[] | null {
    const counts: number[] = []
    for (const item of series) {
        const count = item.metric ? item.metric.count : 0
        if (typeof count !== "number" || !Number.isFinite(count)) return null
        counts.push(count)
    }
    return counts.some((count) => count !== counts[0]) ? counts : null
}
