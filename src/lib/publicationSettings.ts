// The settings of a published class (v0.25.0, owner decision 4: "rank
// everything, with a checkbox for standard settings only"). A publication
// stores its session's validated settings; the rankings, their CSV and the
// compare page say whether they are the task's default settings.
//
// Everything is worked out from the task data at read time (configFields,
// validateConfig, defaultConfig), so a setting a task gains later needs no
// list here. Relative imports only: the unit tests import this module.

import { clampConfigToFields, configOptionFor, getTaskDefinition, type TaskConfigField, type TaskDefinition } from "./tasks/taskMetadata"
import { storedSessionConfig } from "./tasks/storedSessionConfig"

type SettingsSource = Pick<TaskDefinition, "configFields" | "validateConfig">

function asRecord(value: unknown): Record<string, unknown> | null {
    return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null
}

// What a publication stores: the session's config after the task's
// validator and the field clamp, the same two steps the create route runs.
// The publish step and the comparisons below first read the stored config
// as its runner does (storedSessionConfig: a session stored before its task
// had practice trials ran without them); the defaults go through this as
// they are.
export function publicationSettingsFor(definition: SettingsSource, config: unknown): Record<string, unknown> {
    return clampConfigToFields(definition, definition.validateConfig({ ...(asRecord(config) ?? {}) }))
}

// One setting of a publication, for display: its field (label and options
// come from it) and the stored value
export interface PublicationSettingValue {
    key: string
    field: TaskConfigField | null
    value: unknown
}

// standard: the stored settings equal the task's default settings over its
// config fields. different: at least one field differs (only those are
// listed). notRecorded: published before settings were stored. unknown:
// settings are stored, but there is no default to compare them with (a row
// of another version of its task, or a task the app no longer has); all
// stored settings are listed.
export type PublicationSettingsStatus =
    | { kind: "standard" }
    | { kind: "different"; fields: PublicationSettingValue[] }
    | { kind: "notRecorded" }
    | { kind: "unknown"; fields: PublicationSettingValue[] }

export function publicationSettingsStatus(taskName: string, taskVersion: string, settings: unknown): PublicationSettingsStatus {
    const stored = asRecord(settings)
    if (!stored) return { kind: "notRecorded" }

    const definition = getTaskDefinition(taskName)
    if (!definition) {
        return {
            kind: "unknown",
            fields: Object.keys(stored).map((key) => ({ key, field: null, value: stored[key] }))
        }
    }

    // the stored settings pass the validator again, so a setting the task
    // gained after the publication reads as its default (practice trials as
    // 0, as the runner read them: storedSessionConfig)
    const validated = publicationSettingsFor(definition, storedSessionConfig(taskName, stored))
    if (taskVersion !== definition.taskVersion) {
        return {
            kind: "unknown",
            fields: definition.configFields.map((field) => ({ key: field.key, field, value: validated[field.key] }))
        }
    }

    const defaults = publicationSettingsFor(definition, definition.defaultConfig)
    const fields = definition.configFields
        .filter((field) => validated[field.key] !== defaults[field.key])
        .map((field) => ({ key: field.key, field, value: validated[field.key] }))
    return fields.length === 0 ? { kind: "standard" } : { kind: "different", fields }
}

// The rankings CSV's standard_settings column and the JSON API: true, false,
// or null when the settings were not recorded or cannot be compared
export function isStandardSettings(status: PublicationSettingsStatus): boolean | null {
    if (status.kind === "standard") return true
    if (status.kind === "different") return false
    return null
}

// The "Only standard settings" checkbox: entries with different, unknown or
// unrecorded settings are hidden. The ranks are then numbered within what is
// left (the caller numbers the rows it shows).
export function onlyStandardSettings<Row extends { taskName: string; taskVersion: string; settings?: unknown }>(rows: Row[]): Row[] {
    return rows.filter((row) => publicationSettingsStatus(row.taskName, row.taskVersion, row.settings).kind === "standard")
}

// The URL switch of the checkbox (?standard=1); a link keeps it
export const STANDARD_SETTINGS_PARAM = "standard"

export function readStandardOnlyParam(value: unknown): boolean {
    return value === "1"
}

// The checkbox filters after the database query (whether settings are
// standard is worked out here, not in SQL), so a listing with it asks for
// the most rows listPublishedSessions gives (200) instead of its usual 100;
// without it the listing keeps its default
export const STANDARD_ONLY_LISTING_LIMIT = 200

export function rankingsListingLimit(standardOnly: boolean): number | undefined {
    return standardOnly ? STANDARD_ONLY_LISTING_LIMIT : undefined
}

// The compare page: the config fields in which two publications of the same
// task differ. null when that cannot be said: a side without recorded
// settings, different tasks, or a task the app no longer has.
export function differingSettings(
    a: { taskName: string; settings?: unknown },
    b: { taskName: string; settings?: unknown }
): string[] | null {
    const settingsA = asRecord(a.settings)
    const settingsB = asRecord(b.settings)
    if (!settingsA || !settingsB || a.taskName !== b.taskName) return null
    const definition = getTaskDefinition(a.taskName)
    if (!definition) return null
    const validatedA = publicationSettingsFor(definition, storedSessionConfig(a.taskName, settingsA))
    const validatedB = publicationSettingsFor(definition, storedSessionConfig(a.taskName, settingsB))
    return definition.configFields.filter((field) => validatedA[field.key] !== validatedB[field.key]).map((field) => field.key)
}

// "Label value" pieces of a list of settings for the pages: a choice
// setting shows its option's name, a number is formatted for the locale;
// labels and option names go through the caller's translator (the message
// keys of the task's fields, with the English text as the fallback)
export function formatPublicationSettings(
    values: PublicationSettingValue[],
    options: {
        translate: (key: string | undefined, fallback: string) => string
        formatNumber: (value: number) => string
    }
): string[] {
    return values.map(({ key, field, value }) => {
        const label = field ? options.translate(field.labelKey, field.label) : key
        const option = field ? configOptionFor(field, value) : undefined
        const shown = option
            ? options.translate(option.labelKey, option.label)
            : typeof value === "number" && Number.isFinite(value)
                ? options.formatNumber(value)
                : typeof value === "string" ? value : JSON.stringify(value) ?? ""
        return `${label}: ${shown}`
    })
}
