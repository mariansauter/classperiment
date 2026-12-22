// v0.20.0 (Batch 6 Lane G, pieces A and B): the one rule for the task's
// result hint ("What does this result mean?") under the result of a run,
// on the result page and on /try. A task that opts in names a function of
// its summary (TaskNode.resultHintFor): false leaves the hint out for that
// run, a skipped run where the specification says so. Without the
// function, or while there is no summary, the hint shows as before. The
// result page keeps its hold until the reveal on top of this rule; /try
// holds nothing. Import-free, so the unit tests load it in node.

export interface ResultHintRule<SummaryType> {
    resultHintFor?: (summary: SummaryType) => boolean
}

export function showsResultHint<SummaryType>(task: ResultHintRule<SummaryType> | null | undefined, summary: SummaryType | null | undefined): boolean {
    return !(summary && task?.resultHintFor?.(summary) === false)
}

// v0.29.0: the hint's text for the run's settings. A task whose settings
// make a variant with a result hint of its own (TaskDefinition
// variantResultHintFor, the library's variantResultHint: Posner cueing's
// central arrow) shows that one; every other run the task's resultHint
export interface ResultHintTexts {
    resultHint?: string
    variantResultHint?: string
    variantResultHintFor?: (config: Record<string, unknown>) => boolean
}

export function resultHintText(entry: ResultHintTexts | null | undefined, config: unknown): string {
    if (!entry) return ""
    const settings = (config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>
    if (entry.variantResultHint && entry.variantResultHintFor?.(settings) === true) return entry.variantResultHint
    return entry.resultHint ?? ""
}

// v0.33.0: the same for the instructor's teaching note under the dashboard's
// graph. The settings that give the variant its result hint give it its
// teaching note (the colour report with four colours)
export interface TeachingNoteTexts {
    teachingNote?: string
    variantTeachingNote?: string
    variantResultHintFor?: (config: Record<string, unknown>) => boolean
}

export function teachingNoteText(entry: TeachingNoteTexts | null | undefined, config: unknown): string {
    if (!entry) return ""
    const settings = (config !== null && typeof config === "object" ? config : {}) as Record<string, unknown>
    if (entry.variantTeachingNote && entry.variantResultHintFor?.(settings) === true) return entry.variantTeachingNote
    return entry.teachingNote ?? ""
}
