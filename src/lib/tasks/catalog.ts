import { getTaskMetadata, taskDefinitions, type TaskDefinition, type TaskMetadata, getTaskHeadline, type TaskEffectBenchmark } from "./taskMetadata"
import { getTaskLibraryCategory, getTaskLibraryInfo, TASK_LIBRARY_CATEGORIES, type TaskLibraryCategoryId, type TaskLibraryInfo } from "./taskLibrary"
import { intlTag } from "../locale"

// v0.21.0: the room a session needs by its settings, next to landscapeRequiredFor below
export { windowMinimaFor } from "../taskRoom"

export interface TaskCatalogEntry extends TaskMetadata, TaskLibraryInfo {
    taskName: string
}
export type CatalogTranslator = (key: string) => string

export interface LocalizedTaskCatalogEntry extends Omit<TaskCatalogEntry, "displayName" | "instructorName" | "description" | "mobileTouchHint" | "configFields" | "responseButtons" | "distribution" | "studentAction" | "principle" | "projectorOutput" | "lectureHallFit" | "resultHint" | "variantResultHint" | "teachingNote" | "variantTeachingNote" | "discussionQuestions"> {
    displayName: string
    // the scientific name for instructors; the student name where they agree
    instructorName: string
    description: string
    mobileTouchHint: string
    configFields: Array<TaskMetadata["configFields"][number]>
    responseButtons?: Array<NonNullable<TaskMetadata["responseButtons"]>[number]>
    distribution: TaskMetadata["distribution"]
    studentAction: string
    principle: string
    projectorOutput: string
    lectureHallFit: string
    resultHint: string
    // v0.29.0: the hint of a settings variant (resultHint.ts resultHintText); empty for most tasks
    variantResultHint: string
    // instructors only, under the dashboard's graph; empty for most tasks
    teachingNote: string
    // v0.33.0: the note of a settings variant (resultHint.ts teachingNoteText); empty for most tasks
    variantTeachingNote: string
    discussionQuestions: string[]
    categoryLabel: string
    categoryDescription: string
    teachingLevelLabel: string
}

export interface TaskCatalogGroup {
    categoryId: TaskLibraryCategoryId
    label: string
    description: string
    tasks: LocalizedTaskCatalogEntry[]
}

function mergeTaskWithMetadata(taskName: string): TaskCatalogEntry {
    const metadata = getTaskMetadata(taskName)
    const libraryInfo = getTaskLibraryInfo(taskName)

    if (!metadata || !libraryInfo) {
        throw new Error(`Missing task metadata for '${taskName}'.`)
    }

    return {
        taskName,
        ...metadata,
        ...libraryInfo
    }
}

function translateWithFallback(t: CatalogTranslator, key: string | undefined, fallback: string) {
    if (!key) return fallback

    try {
        const translated = t(key)
        return translated || fallback
    } catch {
        return fallback
    }
}

export function listTaskCatalogEntries(): TaskCatalogEntry[] {
    return Object.keys(taskDefinitions).map((taskName) => mergeTaskWithMetadata(taskName))
}

function localizeTaskCatalogEntry(entry: TaskCatalogEntry, t: CatalogTranslator): LocalizedTaskCatalogEntry {
    const category = getTaskLibraryCategory(entry.categoryId)

    return {
        ...entry,
        displayName: translateWithFallback(t, entry.displayNameKey, entry.displayName),
        instructorName: entry.instructorName
            ? translateWithFallback(t, entry.instructorNameKey, entry.instructorName)
            : translateWithFallback(t, entry.displayNameKey, entry.displayName),
        description: translateWithFallback(t, entry.descriptionKey, entry.description),
        configFields: entry.configFields.map((field) => ({
            ...field,
            label: translateWithFallback(t, field.labelKey, field.label),
            description: field.description ? translateWithFallback(t, field.descriptionKey, field.description) : field.description,
            // a choice setting's option names (v0.21.0)
            ...(field.options ? { options: field.options.map((option) => ({ ...option, label: translateWithFallback(t, option.labelKey, option.label) })) } : {})
        })),
        responseButtons: entry.responseButtons?.map((button) => ({
            ...button,
            label: translateWithFallback(t, button.labelKey, button.label)
        })),
        mobileTouchHint: translateWithFallback(t, entry.mobileTouchHintKey, entry.mobileTouchHint),
        distribution: {
            ...entry.distribution,
            label: translateWithFallback(t, entry.distribution.labelKey, entry.distribution.label)
        },
        studentAction: translateWithFallback(t, entry.studentActionKey, entry.studentAction),
        principle: translateWithFallback(t, entry.principleKey, entry.principle),
        projectorOutput: translateWithFallback(t, entry.projectorOutputKey, entry.projectorOutput),
        lectureHallFit: translateWithFallback(t, entry.lectureHallFitKey, entry.lectureHallFit),
        resultHint: translateWithFallback(t, entry.resultHintKey, entry.resultHint ?? ""),
        variantResultHint: entry.variantResultHint ? translateWithFallback(t, entry.variantResultHintKey, entry.variantResultHint) : "",
        teachingNote: entry.teachingNote ? translateWithFallback(t, entry.teachingNoteKey, entry.teachingNote) : "",
        variantTeachingNote: entry.variantTeachingNote ? translateWithFallback(t, entry.variantTeachingNoteKey, entry.variantTeachingNote) : "",
        // v0.16.6: the note on the material before the start (the AMP's pictures)
        ...(entry.contentNote ? { contentNote: translateWithFallback(t, entry.contentNoteKey, entry.contentNote) } : {}),
        discussionQuestions: entry.discussionQuestions
            ? translateWithFallback(t, entry.discussionQuestionsKey, entry.discussionQuestions.join("\n")).split("\n").map((line) => line.trim()).filter(Boolean)
            : [],
        categoryLabel: category ? translateWithFallback(t, category.labelKey, category.label) : entry.categoryId,
        categoryDescription: category ? translateWithFallback(t, category.descriptionKey, category.description) : "",
        teachingLevelLabel: translateWithFallback(t, `common.teachingLevels.${entry.teachingLevel}`, entry.teachingLevel)
    }
}

// Whether a session with these settings needs landscape on a touch device
// (v0.21.0): the task's resolver with the session's or the preview's config
// (the wide cancellation field), else landscapeRequired as before. Takes a
// definition or a (localized) catalog entry.
export function landscapeRequiredFor(definition: Pick<TaskDefinition, "landscapeRequired" | "landscapeRequiredFor"> | null | undefined, config?: unknown): boolean {
    if (!definition) return false
    if (definition.landscapeRequiredFor && config !== undefined) {
        return definition.landscapeRequiredFor(config !== null && typeof config === "object" ? config as Record<string, unknown> : {})
    }
    return definition.landscapeRequired
}

// The device as the rotate checks see it: a touch device (coarse pointer)
// and whether the window is wider than high
export interface RotateDevice {
    isTouchDevice: boolean
    isLandscape: boolean
}

// Whether the platform's rotate request applies (v0.21.0): a touch device
// held upright, for a session whose settings need landscape. The task page
// covers the runner with its rotate cover, /try shows its rotate overlay,
// and the instructions page names "Rotate to landscape" as the input.
export function orientationBlocks(definition: Pick<TaskDefinition, "landscapeRequired" | "landscapeRequiredFor"> | null | undefined, config: unknown, device: RotateDevice): boolean {
    return device.isTouchDevice && !device.isLandscape && landscapeRequiredFor(definition, config)
}

// The input line of the instructions page before the start: the keyboard on
// a device without touch; on a touch device the request to turn it while it
// is upright for a session that needs landscape, else the task's input mode
export type InstructionsInputMode = "keyboard" | "rotate" | "sharedPad" | "taskUi"

export function instructionsInputMode(definition: Pick<TaskDefinition, "landscapeRequired" | "landscapeRequiredFor" | "mobileInputMode">, config: unknown, device: RotateDevice): InstructionsInputMode {
    if (!device.isTouchDevice) return "keyboard"
    if (orientationBlocks(definition, config, device)) return "rotate"
    return definition.mobileInputMode === "shared_pad" ? "sharedPad" : "taskUi"
}

// The headline of a session for its settings, localized: the label (the
// catalog entry's own for the default headline) and the benchmark
export function getLocalizedHeadline(entry: LocalizedTaskCatalogEntry | undefined, config: unknown, t: CatalogTranslator): { label: string; benchmark?: TaskEffectBenchmark; isDefault: boolean } | null {
    const headline = getTaskHeadline(entry, config)
    if (!entry || !headline) return null
    return {
        label: headline.isDefault ? entry.distribution.label : translateWithFallback(t, headline.labelKey, headline.label),
        benchmark: headline.benchmark,
        isDefault: headline.isDefault
    }
}

// The side buttons of the shared pad for a student (v0.16.0): a task whose
// buttons follow the assignment (responseButtonsFor, a balanced key
// mapping) gets them for this device's levels; every other task, and a task
// asked without an assignment, keeps the catalog's responseButtons.
export function getLocalizedResponseButtons(
    entry: Pick<LocalizedTaskCatalogEntry, "taskName" | "responseButtons">,
    assignment: Record<string, string> | null | undefined,
    t: CatalogTranslator
): LocalizedTaskCatalogEntry["responseButtons"] {
    const definition = getTaskMetadata(entry.taskName)
    const buttons = assignment && definition?.responseButtonsFor ? definition.responseButtonsFor(assignment) : null
    if (!buttons || buttons.length === 0) return entry.responseButtons
    return buttons.map((button) => ({ ...button, label: translateWithFallback(t, button.labelKey, button.label) }))
}

export function listLocalizedTaskCatalogEntries(t: CatalogTranslator): LocalizedTaskCatalogEntry[] {
    return listTaskCatalogEntries().map((entry) => localizeTaskCatalogEntry(entry, t))
}

// locale: the page language, for the alphabetical order within a group
// (v0.22.0); without it the runtime's default collation, as before v0.22
export function listLocalizedTaskCatalogGroups(t: CatalogTranslator, locale?: string): TaskCatalogGroup[] {
    const entries = listLocalizedTaskCatalogEntries(t)

    return TASK_LIBRARY_CATEGORIES
        .map((category) => ({
            categoryId: category.id,
            label: translateWithFallback(t, category.labelKey, category.label),
            description: translateWithFallback(t, category.descriptionKey, category.description),
            tasks: entries
                .filter((task) => task.categoryId === category.id)
                .sort((left, right) => {
                    if (left.isCoreTask !== right.isCoreTask) {
                        return left.isCoreTask ? -1 : 1
                    }
                    return left.displayName.localeCompare(right.displayName, locale === undefined ? undefined : intlTag(locale))
                })
        }))
        .filter((group) => group.tasks.length > 0)
}

export function getTaskCatalogEntry(taskName: string): TaskCatalogEntry | undefined {
    const metadata = getTaskMetadata(taskName)
    return metadata ? mergeTaskWithMetadata(taskName) : undefined
}

export function getLocalizedTaskCatalogEntry(taskName: string, t: CatalogTranslator): LocalizedTaskCatalogEntry | undefined {
    const task = getTaskCatalogEntry(taskName)
    return task ? localizeTaskCatalogEntry(task, t) : undefined
}
