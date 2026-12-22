// The parts of the rankings page (/rankings) that are worked out from the
// listing, not from the request (v0.29, the redesign of the page; owner
// decisions of 2026-11-17): which task opens without ?task=, the task
// switcher's tabs and menu, the countries a task's list holds, and the dot
// plot's positions. Plain functions, so the page stays a server component
// and the unit tests can import this module (relative imports only).

// one group of the listing: a task's published classes from one country
// (countPublishedSessionsByTaskAndCountry in src/lib/server/publish.ts)
export interface RankingsEntryCount {
    taskName: string
    country: string
    count: number
}

export interface RankingsTaskStats {
    // all listed classes of the task, also beyond the listing's row limit
    count: number
    // the countries that occur, with their classes, most classes first
    countries: Array<{ code: string; count: number }>
}

// decision 3: at most six tabs; further tasks with entries open from the menu
export const MAX_RANKINGS_TABS = 6

function sortCountries(counts: Map<string, number>): Array<{ code: string; count: number }> {
    return Array.from(counts, ([code, count]) => ({ code, count }))
        .sort((a, b) => b.count - a.count || (a.code < b.code ? -1 : a.code > b.code ? 1 : 0))
}

// The groups summed per task. Only the tasks the page offers count (a task
// the app no longer has, or one the rankings never list, gets no tab).
export function tallyRankingsEntries(rows: readonly RankingsEntryCount[], rankedTaskNames: readonly string[]): Map<string, RankingsTaskStats> {
    const offered = new Set(rankedTaskNames)
    const byTask = new Map<string, Map<string, number>>()
    for (const row of rows) {
        if (!offered.has(row.taskName) || !(row.count > 0)) continue
        const countries = byTask.get(row.taskName) ?? new Map<string, number>()
        countries.set(row.country, (countries.get(row.country) ?? 0) + row.count)
        byTask.set(row.taskName, countries)
    }
    const stats = new Map<string, RankingsTaskStats>()
    byTask.forEach((countries, taskName) => {
        let count = 0
        countries.forEach((value) => { count += value })
        stats.set(taskName, { count, countries: sortCountries(countries) })
    })
    return stats
}

// The same figures from listing rows, for when the grouped count is not
// available but the list is (the summary still says what it shows)
export function rankingsStatsFromRows(rows: ReadonlyArray<{ country: string }>): RankingsTaskStats {
    const countries = new Map<string, number>()
    for (const row of rows) countries.set(row.country, (countries.get(row.country) ?? 0) + 1)
    return { count: rows.length, countries: sortCountries(countries) }
}

// The tasks with entries, most entries first; equal counts keep the
// registry's order, so the order never depends on the database's
function tasksWithEntries(stats: ReadonlyMap<string, RankingsTaskStats>, rankedTaskNames: readonly string[]): Array<{ taskName: string; count: number }> {
    return rankedTaskNames
        .map((taskName, index) => ({ taskName, count: stats.get(taskName)?.count ?? 0, index }))
        .filter((task) => task.count > 0)
        .sort((a, b) => b.count - a.count || a.index - b.index)
        .map(({ taskName, count }) => ({ taskName, count }))
}

// Decision 4: /rankings without ?task= shows the task with the most
// entries (ties: the registry's order); with no entries at all, the fallback
export function defaultRankingsTask(stats: ReadonlyMap<string, RankingsTaskStats>, rankedTaskNames: readonly string[], fallback: string): string {
    return tasksWithEntries(stats, rankedTaskNames)[0]?.taskName ?? fallback
}

export interface RankingsSwitcher {
    tabs: Array<{ taskName: string; count: number }>
    // the menu "Andere Aufgabe wählen": tasks with entries beyond the tabs,
    // then the tasks without entries, each group in alphabetical order
    moreWithEntries: Array<{ taskName: string; count: number }>
    withoutEntries: string[]
    // the current task is not a tab, so the menu button carries its name
    currentInMenu: boolean
}

export function rankingsSwitcher(
    stats: ReadonlyMap<string, RankingsTaskStats>,
    rankedTaskNames: readonly string[],
    currentTask: string,
    nameOf: (taskName: string) => string,
    locale: string,
    maxTabs: number = MAX_RANKINGS_TABS
): RankingsSwitcher {
    const collator = new Intl.Collator(locale)
    const byName = (a: string, b: string) => collator.compare(nameOf(a), nameOf(b))
    const withEntries = tasksWithEntries(stats, rankedTaskNames)
    const tabs = withEntries.slice(0, maxTabs)
    const moreWithEntries = withEntries.slice(maxTabs).sort((a, b) => byName(a.taskName, b.taskName))
    const listed = new Set(withEntries.map((task) => task.taskName))
    const withoutEntries = rankedTaskNames.filter((taskName) => !listed.has(taskName)).sort(byName)
    return {
        tabs,
        moreWithEntries,
        withoutEntries,
        currentInMenu: !tabs.some((task) => task.taskName === currentTask)
    }
}

// --- the dot plot ------------------------------------------------------------

// Decision 5: from two classes, or for one class when the task has a lab
// range; never for a value that is a step of the delay scale
export function showRankingsPlot(input: { dotCount: number; hasBenchmark: boolean; delayStage: boolean }): boolean {
    if (input.delayStage) return false
    return input.dotCount >= 2 || (input.dotCount === 1 && input.hasBenchmark)
}

export interface RankingsPlotTick {
    value: number
    // position on the axis, percent of the plot's width
    left: number
}

export interface RankingsPlotDot {
    rank: number
    left: number
    selected: boolean
    // stacking level on a wide and on a narrow plot (dots closer than one
    // dot's width stack upwards)
    level: number
    levelNarrow: number
}

export interface RankingsPlot {
    ticks: RankingsPlotTick[]
    // fewer ticks on a phone, so the labels do not touch
    ticksNarrow: RankingsPlotTick[]
    band: { left: number; width: number } | null
    dots: RankingsPlotDot[]
    // above 24 classes: small dots without numbers
    small: boolean
    // the plot's height in px on a wide and on a narrow screen
    height: number
    heightNarrow: number
    // the bottom of a dot at a stacking level, in px
    dotBottom: (level: number) => number
}

// numbered dots up to this many classes (handoff, section 10)
export const MAX_NUMBERED_DOTS = 24

const PLOT_HEIGHT = 104
const AXIS_BOTTOM = 30
const DOT_SIZE = 26
const DOT_STEP = 22
const SMALL_DOT_SIZE = 10
const SMALL_DOT_STEP = 12
// one dot's width in percent of the plot: about 1 000 px wide on a laptop,
// about 230 px on a 320 px phone
const STACK_GAP = { wide: 3, narrow: 12 }
const SMALL_STACK_GAP = { wide: 1.2, narrow: 4.5 }

// a step of 1, 2 or 5 times a power of ten, about `target` steps over the span
function niceStep(span: number, target: number): number {
    const rough = span / target
    const magnitude = Math.pow(10, Math.floor(Math.log10(rough)))
    const norm = rough / magnitude
    return (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * magnitude
}

function ticksFor(lo: number, hi: number, target: number, position: (value: number) => number): RankingsPlotTick[] {
    const step = niceStep(hi - lo, target)
    const ticks: RankingsPlotTick[] = []
    for (let k = Math.ceil(lo / step - 1e-9); k * step <= hi + step * 1e-6; k++) {
        // toPrecision drops the binary noise of k * step (0.30000000000000004)
        const value = Number((k * step).toPrecision(12))
        ticks.push({ value: Object.is(value, -0) ? 0 : value, left: position(value) })
    }
    return ticks
}

function stackLevels(positions: number[], gap: number): number[] {
    const placed: Array<{ x: number; level: number }> = []
    return positions.map((x) => {
        let level = 0
        while (placed.some((dot) => dot.level === level && Math.abs(dot.x - x) < gap)) level += 1
        placed.push({ x, level })
        return level
    })
}

// The axis spans the smallest and the largest value and the lab range, with
// 14 % air on both sides; it starts at 0 when no value is below 0. The dots
// are the classes of the list shown, in its order (their numbers are their
// places in the list); `domainValues` are the values of the task's whole
// list, so the axis stays put while filters narrow the list.
export function rankingsPlot(input: {
    dots: ReadonlyArray<{ rank: number; value: number; selected: boolean }>
    domainValues: readonly number[]
    benchmark?: { min: number; max: number } | null
}): RankingsPlot {
    const values = [...input.domainValues, ...input.dots.map((dot) => dot.value)].filter((value) => Number.isFinite(value))
    let lo = values.length > 0 ? Math.min(...values) : 0
    let hi = values.length > 0 ? Math.max(...values) : 1
    if (input.benchmark) {
        lo = Math.min(lo, input.benchmark.min)
        hi = Math.max(hi, input.benchmark.max)
    }
    const rawSpan = hi - lo || Math.max(1, Math.abs(hi) * 0.5)
    const nonNegative = lo >= 0
    lo -= rawSpan * 0.14
    hi += rawSpan * 0.14
    if (nonNegative && lo < 0) lo = 0
    const span = hi - lo
    const position = (value: number) => ((value - lo) / span) * 100

    const small = input.dots.length > MAX_NUMBERED_DOTS
    const gap = small ? SMALL_STACK_GAP : STACK_GAP
    const positions = input.dots.map((dot) => position(dot.value))
    const levels = stackLevels(positions, gap.wide)
    const levelsNarrow = stackLevels(positions, gap.narrow)
    const size = small ? SMALL_DOT_SIZE : DOT_SIZE
    const step = small ? SMALL_DOT_STEP : DOT_STEP
    // a dot sits 6 px above the axis
    const dotBottom = (level: number) => AXIS_BOTTOM + 6 + level * step
    const heightFor = (maxLevel: number) => Math.max(PLOT_HEIGHT, dotBottom(maxLevel) + size + 6)

    return {
        ticks: ticksFor(lo, hi, 5, position),
        ticksNarrow: ticksFor(lo, hi, 3, position),
        band: input.benchmark
            ? { left: position(input.benchmark.min), width: position(input.benchmark.max) - position(input.benchmark.min) }
            : null,
        dots: input.dots.map((dot, index) => ({
            rank: dot.rank,
            left: positions[index],
            selected: dot.selected,
            level: levels[index],
            levelNarrow: levelsNarrow[index]
        })),
        small,
        height: heightFor(Math.max(0, ...levels)),
        heightNarrow: heightFor(Math.max(0, ...levelsNarrow)),
        dotBottom
    }
}

// Decision 6: the caption adds a sentence when a class lies below the lab range
export function anyBelowRange(values: readonly number[], benchmark: { min: number } | null | undefined): boolean {
    return benchmark ? values.some((value) => value < benchmark.min) : false
}

// The lab range of the caption, both ends in one notation: the one of the
// plot's tick labels (the page's decimal mark, no trailing zeros), so the
// caption reads "15–40" and never "40,0–120"
export function rankingsRangeText(benchmark: { min: number; max: number }, format: (value: number) => string): string {
    return `${format(benchmark.min)}–${format(benchmark.max)}`
}

// --- the task menu -----------------------------------------------------------

// The menu "Andere Aufgabe wählen" (a native <details>) closes on Escape,
// focus going back to its summary, and on a click outside it
// (RankingsMenuDismiss). true when it was open.
export function closeRankingsMenu(
    details: { open: boolean; querySelector: (selector: "summary") => { focus: () => void } | null },
    returnFocus: boolean
): boolean {
    if (!details.open) return false
    details.open = false
    if (returnFocus) details.querySelector("summary")?.focus()
    return true
}

// --- the count line ----------------------------------------------------------

// The status line of the filter row names "N of M entries" while a filter is
// set, and also when the listing stopped at its row limit (handoff, section
// 10: the summary counts every class, so the list must say that it shows
// fewer). Only a full listing counts as cut, so a count that is a moment
// newer than the cached list does not show a line by itself.
export function showRankingsCount(input: { filtersActive: boolean; listed: number; limit: number; shown: number; total: number }): boolean {
    if (input.filtersActive) return true
    return input.listed >= input.limit && input.total > input.shown
}
