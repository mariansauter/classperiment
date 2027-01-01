// What the codebook pages show for a task (v0.25.0, owner decisions 1 and 2),
// built from the task data alone: the summary columns (summaryColumns.ts)
// with their checked descriptions (columnDescriptions.ts), the factors of the
// random assignment, whether the task closes at the reveal, its material
// languages and its settings. The pages only translate and lay this out.
//
// Relative imports only: the unit tests read this module.

import { designFactors, getAssignmentDesign } from "../assignment"
import { pickText, type Localized } from "../locale/content"
import { isBaseLocale } from "../locale/info"
import { sessionSettingValues, SESSION_CSV_SETTING_PREFIX } from "../server/sessionCsv"
import { materialLanguagesOf } from "../tasks/material/resolve"
import { isOfferedMaterialLanguage } from "../tasks/material/sessionLanguage"
import { NO_LINGUISTIC_CONTENT } from "../tasks/material/types"
import { getTaskDefinition, taskDefinitions, type TaskConfigField } from "../tasks/taskMetadata"
import { TRIAL_FILE_LEADING_COLUMNS, trialFileOf, type TrialFileColumn } from "../tasks/trialFiles"
import { columnDescriptionsFor, type ColumnDescription, type ColumnUnit } from "./columnDescriptions"
import { summaryColumnSets, type SummaryColumnKind } from "./summaryColumns"

// a description in the two languages it is written in (English, German)
export type CodebookText = Localized<string>

export interface CodebookSummaryColumn {
    key: string
    kind: SummaryColumnKind
    unit?: ColumnUnit
    // undefined: not yet described
    description?: CodebookText
}

export interface CodebookColumnSet {
    versions: readonly string[]
    columns: readonly CodebookSummaryColumn[]
}

export interface CodebookSetting {
    column: string
    field: TaskConfigField
    // the value a session gets without changing the setting
    defaultValue: unknown
}

export interface TaskCodebook {
    taskName: string
    // the version a new session runs with the default settings
    version: string
    // the summary columns of that version
    summary: CodebookColumnSet
    // the column sets of the task's other versions (digit span's one-sequence protocol)
    otherSets: readonly CodebookColumnSet[]
    described: number
    total: number
    assignment: ReadonlyArray<{ column: string; levels: readonly string[] }>
    closesAtReveal: boolean
    materialLanguages: readonly string[]
    settings: readonly CodebookSetting[]
    // v0.32.0: the columns of the task's trial file (the dashboard's second
    // download, tasks/trialFiles.ts), leading columns first; null for a task
    // without one
    trialFile: readonly TrialFileColumn[] | null
}

// every task the codebook lists, by internal name
export function codebookTaskNames(): string[] {
    return Object.keys(taskDefinitions).sort()
}

// The descriptions of a column set: the task's descriptions when the set
// holds the version they were checked against, else those of one of the
// set's versions among the task's other versions. Descriptions belong to one
// version: never shown for the columns of another.
function descriptionsOfSet(taskName: string, versions: readonly string[]): Readonly<Record<string, ColumnDescription>> {
    const described = columnDescriptionsFor(taskName)
    if (!described) return {}
    if (versions.includes(described.version)) return described.columns
    const others = described.otherVersions
    const version = others ? versions.find((candidate) => Object.prototype.hasOwnProperty.call(others, candidate)) : undefined
    return others && version !== undefined ? others[version].columns : {}
}

function columnSet(taskName: string, versions: readonly string[], columns: ReadonlyArray<readonly [string, SummaryColumnKind]>): CodebookColumnSet {
    const descriptions = descriptionsOfSet(taskName, versions)
    return {
        versions,
        columns: columns.map(([key, kind]) => {
            const description = Object.prototype.hasOwnProperty.call(descriptions, key) ? descriptions[key] : undefined
            return {
                key,
                kind: description?.kind ?? kind,
                ...(description?.unit ? { unit: description.unit } : {}),
                ...(description ? { description: { en: description.en, de: description.de } } : {})
            }
        })
    }
}

export function taskCodebook(taskName: string): TaskCodebook | undefined {
    const definition = getTaskDefinition(taskName)
    const sets = summaryColumnSets(taskName)
    if (!definition || sets.length === 0) return undefined
    const primary = sets.find((set) => set.versions.includes(definition.taskVersion)) ?? sets[0]
    const summary = columnSet(taskName, primary.versions, primary.columns)
    // the counts below stay those of the current version's set
    const otherSets = sets.filter((set) => set !== primary).map((set) => columnSet(taskName, set.versions, set.columns))
    const defaults = sessionSettingValues(definition, {}) ?? {}
    return {
        taskName,
        version: definition.taskVersion,
        summary,
        otherSets,
        described: summary.columns.filter((column) => column.description).length,
        total: summary.columns.length,
        assignment: designFactors(getAssignmentDesign(definition, definition.defaultConfig)).map((factor) => ({ column: `assigned_${factor.key}`, levels: factor.levels })),
        closesAtReveal: definition.closesAtReveal === true,
        // a preview language is not announced (the Create page does not offer it either)
        materialLanguages: materialLanguagesOf(taskName).filter((language) => language === NO_LINGUISTIC_CONTENT || isOfferedMaterialLanguage(language)),
        settings: definition.configFields.map((field) => ({ column: `${SESSION_CSV_SETTING_PREFIX}${field.key}`, field, defaultValue: defaults[field.key] })),
        trialFile: trialFileOf(taskName) ? [...TRIAL_FILE_LEADING_COLUMNS, ...trialFileOf(taskName)!.columns] : null
    }
}

// the description in the page's language: the registry's choice among the
// languages it is written in (German on a German page, English on every other)
export function descriptionText(description: CodebookText, locale: string): string {
    return pickText(description, locale)
}

// whether the page shows the English texts in place of its own language:
// on every page that is not one of the base languages the texts are written in
export function showsEnglishDescriptions(locale: string): boolean {
    return !isBaseLocale(locale) && pickText({ en: "en", de: "de" }, locale) === "en"
}
