import { toHalfWidth } from "../locale/halfWidth"
import { endsInCjk, joinSentences } from "../locale/sentences"
import type { LocalizedTaskCatalogEntry } from "./catalog"
import type { TaskLibraryCategoryId } from "./taskLibrary"
import { searchKeywordText } from "./taskSearchKeywords"

// The task library of the create page: the search, the two filters above the
// list (one category or all of them, and the switch "tested tasks only"),
// their counts, the list's keyboard stop, which category groups are open, the
// start view's tasks and what counts as a changed setting. Pure functions, so
// the page and the tests share one logic.
//
// v0.28.0 (the Create page redesign, owner decisions of 2026-11-16): the
// category rail with its kind switch (all, core, experimental) is gone. The
// core tasks are the start view instead of a filter, and the one remaining
// kind filter hides the tasks that are still in testing.

export interface LibraryFilter {
    // true: the tasks still in testing (experimental) are left out
    onlyTested: boolean
    // null: every category
    category: TaskLibraryCategoryId | null
}

export const DEFAULT_LIBRARY_FILTER: LibraryFilter = { onlyTested: false, category: null }

export type LibraryTask = Pick<
    LocalizedTaskCatalogEntry,
    "taskName" | "instructorName" | "displayName" | "principle" | "studentAction" | "projectorOutput" | "isCoreTask" | "experimental"
>

export interface LibraryGroup {
    categoryId: TaskLibraryCategoryId
    label: string
    tasks: LibraryTask[]
}

type TaskOf<G extends LibraryGroup> = G["tasks"][number]

export type SearchedLibraryGroup<G extends LibraryGroup> = G & { visibleTasks: Array<TaskOf<G>> }

export interface LibraryCounts {
    // each category after the search and the switch: the numbers beside the
    // category select's options, so an option never promises rows it has not
    categories: Partial<Record<TaskLibraryCategoryId, number>>
    // every category together after the search and the switch ("All categories")
    allCategories: number
    // the rows in the list
    shown: number
    // the whole library; no search and no filter changes it ("34 of 88 tasks")
    total: number
}

// v0.29: letters outside a–z are kept. Accents and umlauts are dropped
// ("Wörter" and "worter" both give "worter", "mémoire" and "memoire" both
// "memoire"), "ß" becomes "ss", and only what is neither a letter nor a
// digit splits the words. Before, every such letter turned into a space, so
// a typed "ä" filtered nothing and "Wörter" matched no German task name.
// The Polish l with a stroke and the Turkish i without a dot have no accent to
// drop and are replaced; full-width Latin letters become the plain ones.
const COMBINING_MARKS = new RegExp("\\p{M}+", "gu")
const NOT_LETTER_OR_DIGIT = new RegExp("[^\\p{L}\\p{N}]+", "gu")

export function normalizeSearchValue(value: string) {
    return toHalfWidth(value).normalize("NFD").replace(COMBINING_MARKS, "").toLowerCase().replace(/ß/g, "ss").replace(/\u0142/g, "l").replace(/\u0131/g, "i").replace(NOT_LETTER_OR_DIGIT, " ").trim()
}

// the search covers both names, the library texts and the category, and
// (v0.32.0) the task's search keywords: the field, the effect, authors and
// synonyms that stand in none of those texts (taskSearchKeywords.ts)
export function matchesTaskQuery(task: LibraryTask, categoryLabel: string, normalizedQuery: string) {
    if (!normalizedQuery) return true

    const haystack = [
        task.instructorName,
        task.displayName,
        task.principle,
        task.studentAction,
        task.projectorOutput,
        categoryLabel,
        searchKeywordText(task.taskName)
    ].join(" ")

    return normalizeSearchValue(haystack).includes(normalizedQuery)
}

export function searchLibraryGroups<G extends LibraryGroup>(groups: G[], query: string): Array<SearchedLibraryGroup<G>> {
    const normalizedQuery = normalizeSearchValue(query)
    return groups.map((group) => ({
        ...group,
        visibleTasks: (group.tasks as Array<TaskOf<G>>).filter((task) => matchesTaskQuery(task, group.label, normalizedQuery))
    }))
}

// the switch "tested tasks only": on, a task still in testing is left out
export function matchesTested(task: Pick<LibraryTask, "experimental">, onlyTested: boolean) {
    return !onlyTested || !task.experimental
}

// true while the search, the category or the switch narrows the list
export function isLibraryFiltered(query: string, filter: LibraryFilter) {
    return normalizeSearchValue(query) !== "" || filter.category !== null || filter.onlyTested
}

// the list: the searched groups narrowed to the category and the switch, empty
// groups left out; the category grouping stays for every filter
export function filterLibraryGroups<G extends LibraryGroup>(searched: Array<SearchedLibraryGroup<G>>, filter: LibraryFilter): Array<SearchedLibraryGroup<G>> {
    return searched
        .filter((group) => filter.category === null || group.categoryId === filter.category)
        .map((group) => ({ ...group, visibleTasks: group.visibleTasks.filter((task) => matchesTested(task, filter.onlyTested)) }))
        .filter((group) => group.visibleTasks.length > 0)
}

// The numbers of the list's head. The select's options count what a choice
// of that category would show (the search and the switch applied, the chosen
// category not), the status line counts the rows against the whole library.
export function countLibrary<G extends LibraryGroup>(searched: Array<SearchedLibraryGroup<G>>, filter: LibraryFilter): LibraryCounts {
    const categories: Partial<Record<TaskLibraryCategoryId, number>> = {}
    let allCategories = 0
    let shown = 0
    let total = 0
    for (const group of searched) {
        const count = group.visibleTasks.filter((task) => matchesTested(task, filter.onlyTested)).length
        categories[group.categoryId] = count
        allCategories += count
        if (filter.category === null || group.categoryId === filter.category) shown += count
        total += group.tasks.length
    }
    return { categories, allCategories, shown, total }
}

// The task list is one tab stop (a roving tabindex): the row that takes the
// Tab is the one last focused, else the selected task, as long as it is still
// in the list; else the first row. null: no rows.
export function resolveRovingTaskName(rowTaskNames: string[], candidates: Array<string | null | undefined>): string | null {
    for (const candidate of candidates) {
        if (candidate && rowTaskNames.includes(candidate)) return candidate
    }
    return rowTaskNames[0] ?? null
}

// Arrow keys, Home and End move between the rows (no wrap at the ends);
// null for any other key, which the list leaves to the browser
export function nextRovingIndex(current: number, key: string, length: number): number | null {
    if (length <= 0 || current < 0) return null
    switch (key) {
        case "ArrowDown":
            return Math.min(length - 1, current + 1)
        case "ArrowUp":
            return Math.max(0, current - 1)
        case "Home":
            return 0
        case "End":
            return length - 1
        default:
            return null
    }
}

// A category group of the list is open or closed. The lecturer's own toggle
// wins; without one, a narrowed list shows every group with a hit, and an
// unfiltered list is open on a desktop and closed on a phone or tablet,
// where the start block stands above the groups.
export function isLibraryGroupOpen(toggled: boolean | undefined, filtered: boolean, compact: boolean): boolean {
    if (toggled !== undefined) return toggled
    return filtered || !compact
}

// The start view ("Good to start with"): the core tasks, in the list's order
export function starterTasks<G extends LibraryGroup>(groups: G[]): Array<TaskOf<G>> {
    return groups.flatMap((group) => (group.tasks as Array<TaskOf<G>>).filter((task) => task.isCoreTask))
}

// The settings whose value is not the task's default: these get the blue box,
// and one of them is enough for "Restore defaults". A key the form does not
// hold yet counts as the default.
export function changedSettingKeys(config: Record<string, number>, defaults: Record<string, number>): string[] {
    return Object.keys(defaults).filter((key) => key in config && config[key] !== defaults[key])
}

// the same signs in full width, also inside a closing quotation mark
const CJK_SENTENCE_END = /[\u3002\uff01\uff1f\uff1a\uff09][\u2019\u201d\u300d\u300f]*$/

function withFullStop(text: string) {
    if (/[.!?…:)]$/.test(text) || CJK_SENTENCE_END.test(text)) return text
    return endsInCjk(text) ? `${text}\u3002` : `${text}.`
}

// The paragraph under the name: the catalog's one-line description and the
// library's principle, one of them when either already says the other
export function previewParagraph(task: Pick<LocalizedTaskCatalogEntry, "description" | "principle">): string {
    const description = task.description.trim()
    const principle = task.principle.trim()
    if (!description) return principle
    if (!principle) return withFullStop(description)

    const normalizedDescription = normalizeSearchValue(description)
    const normalizedPrinciple = normalizeSearchValue(principle)
    if (normalizedPrinciple.includes(normalizedDescription)) return principle
    if (normalizedDescription.includes(normalizedPrinciple)) return withFullStop(description)
    return joinSentences(withFullStop(description), principle)
}
