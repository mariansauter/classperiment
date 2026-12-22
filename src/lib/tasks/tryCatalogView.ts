import { formatDurationLabel } from "./durationText"
import { matchesTested, normalizeSearchValue } from "./libraryView"
import type { DurationLabel } from "./taskDuration"

// The public task catalogue /try (v0.29, the catalogue redesign, owner
// decisions of 2026-11-17): a search, one switch "tested experiments only",
// the core tasks as starter tiles and the eight categories as sections that
// open and close. Pure functions, so the page's client part and the tests
// share one logic. The search normalisation and the switch are the Create
// page's (libraryView.ts); /try searches the student name and the one-line
// description, the texts its rows show.

// one row of the list (and one starter tile): every text already in the
// page's language, so the client part needs no catalogue of its own
export interface TryCatalogRow {
    taskName: string
    name: string
    description: string
    // the short span ("6–9 Min.", "<1 Min."); null for a task without a model
    duration: string | null
    // what a screen reader hears: the short span with its label ("Bearbeitungszeit: 6–9 Min.")
    durationSpoken: string | null
    isCoreTask: boolean
    experimental: boolean
    // "Material in English" and the like; null in English and German
    materialBadge: string | null
    // v0.32.0 (owner decision of 2026-12-06): where a task has a scientific
    // name of its own, that name is the row's heading and the name students
    // see stands under it as a ready line ("Students see: Spot the
    // Stripes"). Before, the catalogue showed the neutral name alone, and a
    // lecturer could not tell which paradigm a row was. Absent or null: both
    // names are the same and the row shows `name`. A session still shows
    // students the neutral name only
    scientificName?: string | null
    studentNameLine?: string | null
    // v0.32.0: searched, never shown: the scientific name, the category and
    // the task's search keywords (taskSearchKeywords.ts)
    searchTerms?: string
}

export interface TryCatalogSection {
    categoryId: string
    label: string
    tasks: TryCatalogRow[]
}

export type ShownTrySection = TryCatalogSection & {
    // the section's place in the whole catalogue (the first one is open on a phone)
    index: number
    visibleTasks: TryCatalogRow[]
}

// The duration of a row or tile. Owner decision 2: the list shows the short
// span, the additions (slow end, pauses, introduction) stay on the task's
// own page, for screen readers too. A screen reader hears the short text with
// its label (withLabel: "Bearbeitungszeit: …"), except for a task under a
// minute: its short "<1 Min." reads badly aloud, the long "unter 1 Min." says
// the same without an addition.
export function tryRowDuration(
    label: DurationLabel | null,
    locale: string,
    translate: Parameters<typeof formatDurationLabel>[2],
    withLabel: (value: string) => string
): Pick<TryCatalogRow, "duration" | "durationSpoken"> {
    if (!label) return { duration: null, durationSpoken: null }
    const duration = formatDurationLabel(label, locale, translate, "short")
    const spoken = label.kind === "underMinute" ? formatDurationLabel(label, locale, translate) : duration
    return { duration, durationSpoken: spoken ? withLabel(spoken) : null }
}

export function matchesTryQuery(task: Pick<TryCatalogRow, "name" | "description" | "searchTerms">, normalizedQuery: string) {
    if (!normalizedQuery) return true
    return normalizeSearchValue(`${task.name} ${task.description} ${task.searchTerms ?? ""}`).includes(normalizedQuery)
}

// true while the search or the switch narrows the list
export function isTryCatalogFiltered(query: string, onlyTested: boolean) {
    return onlyTested || normalizeSearchValue(query) !== ""
}

// the sections with the rows the search and the switch leave; a section
// without a row is left out, the order inside a section stays
export function filterTrySections(sections: TryCatalogSection[], query: string, onlyTested: boolean): ShownTrySection[] {
    const normalizedQuery = normalizeSearchValue(query)
    return sections
        .map((section, index) => ({
            ...section,
            index,
            visibleTasks: section.tasks.filter((task) => matchesTested(task, onlyTested) && matchesTryQuery(task, normalizedQuery))
        }))
        .filter((section) => section.visibleTasks.length > 0)
}

// "88 experiments" or "12 of 88 experiments"; no search or switch changes the total
export function countTryCatalog(sections: TryCatalogSection[], shown: ShownTrySection[]) {
    return {
        shown: shown.reduce((sum, section) => sum + section.visibleTasks.length, 0),
        total: sections.reduce((sum, section) => sum + section.tasks.length, 0)
    }
}

// A section is open, closed, or "auto": not toggled while nothing narrows
// the list, CSS then decides by width (open from sm, closed below it), so a
// phone never sees the sections collapse after loading. The first section is
// open at every width. While the list is narrowed every section with a hit
// opens; a toggle made then lasts until the search or the switch changes,
// and clearing them brings back the state the sections had before.
export type TrySectionMode = "open" | "closed" | "auto"

export function trySectionMode(toggled: boolean | undefined, filtered: boolean, filterToggled: boolean | undefined, index: number): TrySectionMode {
    if (filtered) return filterToggled === false ? "closed" : "open"
    if (toggled !== undefined) return toggled ? "open" : "closed"
    return index === 0 ? "open" : "auto"
}

// what aria-expanded says: "auto" is open unless the page is phone-wide
export function isTrySectionExpanded(mode: TrySectionMode, compact: boolean) {
    return mode === "open" || (mode === "auto" && !compact)
}
