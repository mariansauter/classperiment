// The trial file of a session (v0.32.0; the dashboard's second download for
// a task with an entry in tasks/trialFiles.ts; POST /api/instructor/session
// action exportTrialCsv): one row per person and main trial, read back from
// the summaries the session holds. Kept apart from the route so that the
// file can be tested without the store, like sessionCsv.ts.
//
// The rows are in the order of the class CSV: the runs by their time of
// submission under the same running label (P001, ...), a repeated run of a
// device right after that device's run with repeat true. The columns:
//   task, task_version, app_version, participant,
//   simulated (rehearsal sessions only), repeat, in_class_result,
//   the task's trial columns (trialFiles.ts).

import type { SummaryEvent } from "../apiContract"
import { countsInClassResult } from "../classResultRows"
import { TRIAL_FILE_LEADING_COLUMNS, TRIAL_FILE_SIMULATED_COLUMN, trialFileOf, type TrialFileColumn } from "../tasks/trialFiles"
import { toCsv, type CsvFlavour } from "./csv"
import { SESSION_CSV_APP_VERSION, type SessionCsvSession } from "./sessionCsv"

export interface TrialCsvOptions {
    // tests pin the version; the route leaves it to the package's
    appVersion?: string
}

// the file's columns for a task, in order; null for a task without a trial file
export function trialFileColumns(taskName: string, isTestSession: boolean): TrialFileColumn[] | null {
    const definition = trialFileOf(taskName)
    if (!definition) return null
    const leading = TRIAL_FILE_LEADING_COLUMNS.flatMap((column) => (column.key === "participant" && isTestSession ? [column, TRIAL_FILE_SIMULATED_COLUMN] : [column]))
    return [...leading, ...definition.columns]
}

// null: the task has no trial file. An empty string never comes back: a file
// without a row is { rows: 0 } for the route's "nothing to export"
export function buildTrialCsv(
    session: SessionCsvSession,
    summaries: readonly SummaryEvent[],
    repeats: readonly SummaryEvent[],
    flavour: CsvFlavour,
    options: TrialCsvOptions = {}
): { csv: string; rows: number } | null {
    const definition = trialFileOf(session.taskName)
    const isTestSession = session.isTest === true
    const columns = trialFileColumns(session.taskName, isTestSession)
    if (!definition || !columns) return null
    const appVersion = options.appVersion ?? SESSION_CSV_APP_VERSION
    const sorted = [...summaries].sort((a, b) => (a.sentAtIso ?? "").localeCompare(b.sentAtIso ?? ""))
    const repeatsByClient = new Map(repeats.map((event) => [event.clientId, event]))

    const rowsOf = (event: SummaryEvent, participant: string, isRepeatRow: boolean): Array<Record<string, unknown>> => {
        const summary = event.summary && typeof event.summary === "object" ? (event.summary as Record<string, unknown>) : {}
        const lead: Record<string, unknown> = {
            task: session.taskName,
            task_version: event.taskVersion ?? "",
            app_version: appVersion,
            participant,
            repeat: isRepeatRow ? "true" : "false",
            in_class_result: countsInClassResult(session.taskName, event, isRepeatRow) ? "true" : "false"
        }
        if (isTestSession) lead.simulated = event.meta?.userAgent === "cogclass-simulated-student" ? "true" : "false"
        return definition.rows(summary).map((row) => ({ ...lead, ...row }))
    }
    const rows = sorted.flatMap((event, index) => {
        const participant = `P${String(index + 1).padStart(3, "0")}`
        const repeat = repeatsByClient.get(event.clientId)
        return repeat ? [...rowsOf(event, participant, false), ...rowsOf(repeat, participant, true)] : rowsOf(event, participant, false)
    })
    const textColumns = columns.filter((column) => column.kind !== "number").map((column) => column.key)
    return { csv: toCsv(columns.map((column) => column.key), rows, { flavour, textColumns }), rows: rows.length }
}

// classperiment_[TESTDATA_]<task>_<code>_<YYYY-MM-DD>_trials.csv
export function trialCsvFilename(session: Pick<SessionCsvSession, "taskName" | "isTest">, sessionCode: string, date: string): string {
    return `classperiment_${session.isTest === true ? "TESTDATA_" : ""}${session.taskName}_${sessionCode}_${date}_trials.csv`
}
