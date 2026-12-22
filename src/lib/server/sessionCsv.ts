// The class CSV of a session (the dashboard's "Download CSV", POST
// /api/instructor/session action exportCsv). Kept apart from the route so
// that the file can be tested without the store (v0.22.0, moved verbatim
// out of the route; tests/sessionCsv.golden.test.ts pins it byte for byte).
// Demographics are deliberately NOT exported: they only ever leave the
// session as aggregate bucket counts.
//
// The columns, in this order (v0.25.0, owner decisions 1 and 2; version 1.0
// promises to keep the format; the codebook page /<locale>/codebook explains
// every column, src/lib/codebook):
//   task, task_version, app_version,
//   participant, submittedAtIso, simulated (test sessions only),
//   assigned_<factor>..., device_class, after_reveal (tasks that close at
//   the reveal), in_class_result, ui_locale, material_language,
//   the task's summary keys, quality_<key>..., setting_<config field>...

import packageJson from "../../../package.json"
import type { SummaryEvent } from "../apiContract"
import { designFactors, getAssignmentDesign } from "../assignment"
import { countsInClassResult } from "../classResultRows"
import { SUMMARY_LOCALE_FIELD_NAMES } from "../tasks/material/summaryFields"
import { storedSessionConfig } from "../tasks/storedSessionConfig"
import { clampConfigToFields, getTaskDefinition, type TaskDefinition } from "../tasks/taskMetadata"
import { toCsv, type CsvFlavour } from "./csv"

export interface SessionCsvSession {
    sessionCode: string
    taskName: string
    config: unknown
    isTest?: boolean
}

// Summary keys that never become summary columns: the language fields of
// v0.22.0 (uiLocale, materialLanguage) and the currency of the money tasks,
// the one list of src/lib/tasks/material/summaryFields.ts (W4). Since
// v0.25.0 (owner decision 1) the two language fields are exported, under the
// fixed columns ui_locale and material_language (below); the currency stays
// out of the file.
export const CSV_EXCLUDED_SUMMARY_KEYS: readonly string[] = SUMMARY_LOCALE_FIELD_NAMES

export const SESSION_CSV_QUALITY_KEYS = ["suspectRate", "timeoutRate", "completedTrials", "focusLostRate", "isLowPrecision"] as const

// The three leading columns (v0.25.0): the task, the task version the row
// was scored under (the version its summary carries; the server accepts a
// summary only in the session's version) and the version of the app. The
// stored summary does not record the app version that computed it, so
// app_version is the version of the server that wrote the file.
export const SESSION_CSV_LEADING_COLUMNS = ["task", "task_version", "app_version"] as const

// after the device class and the after_reveal column (v0.25.0): whether the
// row counts in the class result as the dashboard computes it
// (classResultRows.ts), then the page language and the material language
// the run recorded (empty when it recorded none)
export const SESSION_CSV_ROW_STATE_COLUMNS = ["in_class_result", "ui_locale", "material_language"] as const

// the prefix of the settings columns: one per config field of the task, with
// the session's validated value, the same on every row (v0.25.0)
export const SESSION_CSV_SETTING_PREFIX = "setting_"

// the app version the file names: the one of this server (package.json)
export const SESSION_CSV_APP_VERSION: string = packageJson.version

// Summary keys that carry a version label (v0.25.0 review): the camelCase
// keys ending in "Version" (taskVersion, materialVersion, generatorVersion,
// geometryVersion, listVersion, poolVersion, scheduleVersion). Their values
// are text, so the semicolon file must not turn "1.0" into "1,0". The plain
// key "version" (semantic priming's material version 1 or 2) is a number and
// stays one.
export function isVersionSummaryKey(key: string): boolean {
    return /^[a-z][A-Za-z0-9]*Version$/.test(key)
}

// The settings of a config as the create route stores them (validateConfig,
// then clampConfigToFields). validateConfig is idempotent on stored
// settings, so this gives the stored values, and it fills a field the config
// lacks with the task's default. That is not always what the runner uses: a
// session stored before its task had practice trials runs without them, so
// the class CSV passes a stored session's config through storedSessionConfig
// first (tasks/storedSessionConfig.ts). The codebook calls this with {} for
// the task's defaults. null for an unknown task.
export function sessionSettingValues(definition: Pick<TaskDefinition, "configFields" | "validateConfig"> | undefined, config: unknown): Record<string, unknown> | null {
    if (!definition) return null
    const source = config !== null && typeof config === "object" ? { ...(config as Record<string, unknown>) } : {}
    try {
        return clampConfigToFields(definition, definition.validateConfig(source))
    } catch {
        return source
    }
}

export interface SessionCsvOptions {
    // the version written to app_version; by default this server's
    appVersion?: string
}

export function buildSessionCsv(session: SessionCsvSession, summaries: readonly SummaryEvent[], repeats: readonly SummaryEvent[], flavour: CsvFlavour, options: SessionCsvOptions = {}): string {
    const definition = getTaskDefinition(session.taskName)
    const appVersion = options.appVersion ?? SESSION_CSV_APP_VERSION
    const sorted = [...summaries].sort((a, b) => (a.sentAtIso ?? "").localeCompare(b.sentAtIso ?? ""))
    // repeated runs kept apart from a device's earlier run (v0.16.1):
    // an extra row right after that device's row, under the same
    // pseudonym, with the task's repeat column true
    const repeatsByClient = new Map(repeats.map((event) => [event.clientId, event]))
    const exported = [...sorted, ...repeatsByClient.values()]
    const qualityKeys: readonly string[] = SESSION_CSV_QUALITY_KEYS
    // the versions the server assigned (v0.14.0): one column per
    // factor of the session's design, in its order, then any factor
    // a stored assignment carries beyond it
    const assignmentKeys = designFactors(getAssignmentDesign(definition, session.config)).map((factor) => factor.key)
    for (const event of exported) {
        for (const key of Object.keys(event.assignment ?? {})) {
            if (!assignmentKeys.includes(key)) assignmentKeys.push(key)
        }
    }
    const assignmentColumns = assignmentKeys.map((key) => `assigned_${key}`)
    // the device class of the participation (v0.15.0): laptop,
    // phone, tablet or unknown
    // a task whose reveal closes the data collection (v0.16.0): true
    // for a row that arrived after the reveal (outside the class
    // results), false otherwise
    const afterRevealColumns = definition?.closesAtReveal === true ? ["after_reveal"] : []
    // the session's settings (v0.25.0): one column per config field, as
    // the runner reads the stored config (a missing practiceTrials is 0)
    const settings = sessionSettingValues(definition, storedSessionConfig(session.taskName, session.config)) ?? {}
    const settingKeys = (definition?.configFields ?? []).map((field) => field.key)
    const settingColumns = settingKeys.map((key) => `${SESSION_CSV_SETTING_PREFIX}${key}`)
    const textColumns = [...SESSION_CSV_LEADING_COLUMNS, ...assignmentColumns, "device_class", ...afterRevealColumns, ...SESSION_CSV_ROW_STATE_COLUMNS]
    // summary keys are the client's: one named like a fixed column
    // must not overwrite that column for every row, and the excluded
    // keys (above) never become a column
    const fixedColumns = new Set<string>([...SESSION_CSV_LEADING_COLUMNS, "participant", "submittedAtIso", "simulated", ...assignmentColumns, "device_class", "after_reveal", ...SESSION_CSV_ROW_STATE_COLUMNS, ...qualityKeys.map((key) => `quality_${key}`), ...settingColumns])
    const summaryKeys: string[] = []
    for (const event of exported) {
        for (const key of Object.keys(event.summary ?? {})) {
            if (!summaryKeys.includes(key) && !fixedColumns.has(key) && !CSV_EXCLUDED_SUMMARY_KEYS.includes(key)) summaryKeys.push(key)
        }
    }
    // a summary key that names a version (taskVersion "1.0",
    // materialVersion, generatorVersion, ...) holds a label, not a number:
    // written as it is, without the semicolon file's decimal comma
    for (const key of summaryKeys) {
        if (isVersionSummaryKey(key)) textColumns.push(key)
    }
    // rehearsal sessions: the watermark must travel WITH the file —
    // synthetic rows carry a marker column and the filename shouts
    const isTestSession = session.isTest === true
    const columns = [...SESSION_CSV_LEADING_COLUMNS, "participant", "submittedAtIso", ...(isTestSession ? ["simulated"] : []), ...assignmentColumns, "device_class", ...afterRevealColumns, ...SESSION_CSV_ROW_STATE_COLUMNS, ...summaryKeys, ...qualityKeys.map((key) => `quality_${key}`), ...settingColumns]

    // a language field the run recorded (a string the ingest validated), else empty
    const recordedText = (event: SummaryEvent, key: string): string => {
        const value = event.summary?.[key]
        return typeof value === "string" ? value : ""
    }
    const toRow = (event: SummaryEvent, participant: string, isRepeatRow: boolean) => {
        const row: Record<string, unknown> = {
            task: session.taskName,
            task_version: event.taskVersion ?? "",
            app_version: appVersion,
            participant,
            submittedAtIso: event.sentAtIso
        }
        if (isTestSession) row.simulated = event.meta?.userAgent === "cogclass-simulated-student"
        for (const key of assignmentKeys) row[`assigned_${key}`] = event.assignment?.[key] ?? ""
        row.device_class = event.deviceClass ?? "unknown"
        if (afterRevealColumns.length > 0) row.after_reveal = event.afterReveal === true ? "true" : "false"
        row.in_class_result = countsInClassResult(session.taskName, event, isRepeatRow) ? "true" : "false"
        row.ui_locale = recordedText(event, "uiLocale")
        row.material_language = recordedText(event, "materialLanguage")
        for (const key of summaryKeys) row[key] = event.summary?.[key]
        for (const key of qualityKeys) row[`quality_${key}`] = (event.quality as Record<string, unknown>)?.[key]
        for (const key of settingKeys) row[`${SESSION_CSV_SETTING_PREFIX}${key}`] = settings[key]
        return row
    }
    const rows = sorted.flatMap((event, index) => {
        // sequential pseudonym; the persistent device clientId stays server-side
        const participant = `P${String(index + 1).padStart(3, "0")}`
        const repeat = repeatsByClient.get(event.clientId)
        return repeat ? [toRow(event, participant, false), toRow(repeat, participant, true)] : [toRow(event, participant, false)]
    })

    return toCsv(columns, rows, { flavour, textColumns })
}

// classperiment_[TESTDATA_]<task>_<code>_<YYYY-MM-DD>.csv with the code as
// the request named it (the dashboard names the download itself; this is
// the Content-Disposition name)
export function sessionCsvFilename(session: Pick<SessionCsvSession, "taskName" | "isTest">, sessionCode: string, date: string): string {
    return `classperiment_${session.isTest === true ? "TESTDATA_" : ""}${session.taskName}_${sessionCode}_${date}.csv`
}
