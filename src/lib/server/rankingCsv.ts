// Rows of the public rankings CSV (/api/rankings/csv). Kept apart from the
// route so that the columns can be tested without a database.

import { isStandardSettings, publicationSettingsStatus } from "../publicationSettings"
import { toCsv, type CsvFlavour } from "./csv"

export interface RankingCsvSourceRow {
    taskName: string
    taskVersion: string
    country: string
    institution: string
    sessionLabel: string | null
    participantCount: number
    headlineMetric: number | null
    headlineLabel: string | null
    publishedAt: Date
    // v0.25.0: the stored validated settings; null or missing for rows
    // published before they were stored
    settings?: unknown
}

// taskVersion follows the task: a row's values belong to that version of the
// task, and a task the app no longer has keeps listing rows of its last
// version, so the file says which version each row ran
// v0.25.0 (owner decision 4): settings (the stored settings as JSON) and
// standard_settings (true, false, empty when not recorded) at the end
// v0.34.0: the columns are unchanged. An entry the platform published by
// itself ("Anonymous class") has an empty institution, its country can be ZZ
// ("International"), and its publishedAt is the first of its month.
export const RANKING_CSV_COLUMNS = ["rank", "task", "taskVersion", "country", "institution", "sessionLabel", "participants", "headlineMetric", "headlineLabel", "publishedAt", "settings", "standard_settings"]

function settingsCell(settings: unknown): string {
    return settings !== null && typeof settings === "object" && !Array.isArray(settings) ? JSON.stringify(settings) : ""
}

export function toRankingCsvRows(rows: RankingCsvSourceRow[]): Array<Record<string, unknown>> {
    return rows.map((row, index) => ({
        rank: index + 1,
        task: row.taskName,
        taskVersion: row.taskVersion,
        country: row.country,
        institution: row.institution,
        sessionLabel: row.sessionLabel ?? "",
        participants: row.participantCount,
        headlineMetric: row.headlineMetric,
        headlineLabel: row.headlineLabel ?? "",
        publishedAt: row.publishedAt.toISOString(),
        settings: settingsCell(row.settings),
        // empty also for stored settings without a default to compare with
        // (a task the app no longer has)
        standard_settings: isStandardSettings(publicationSettingsStatus(row.taskName, row.taskVersion, row.settings))
    }))
}

// The whole file. taskVersion is a label, not a decimal: the German file
// (semicolons, decimal commas) writes "2.0" as it is, not "2,0", so that it
// matches the JSON API and the version a reader filters on. `germanLocale`
// is the deprecated spelling of flavour "semicolon" (before v0.22.0).
export function toRankingCsv(rows: RankingCsvSourceRow[], options: { flavour: CsvFlavour } | { germanLocale: boolean }): string {
    const flavour: CsvFlavour = "flavour" in options ? options.flavour : options.germanLocale ? "semicolon" : "comma"
    return toCsv(RANKING_CSV_COLUMNS, toRankingCsvRows(rows), { flavour, textColumns: ["taskVersion", "settings"] })
}
