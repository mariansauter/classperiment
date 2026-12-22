import { getDb } from "./db"
import { dbErrorForLog } from "./dbErrorLog"
import { sessionUsage, type SessionUsageRow } from "./schema"

// Read + aggregate side of the anonymous usage statistics (usageStats.ts is
// the write side). Operator-only, reached through the ADMIN_TOKEN-gated
// /api/admin/usage route. Row volume is one per session, so every aggregate is
// computed in plain JS after a single fetch — no fragile bucket SQL.

export type UsageStats = {
    generatedAtIso: string
    totals: {
        sessions: number
        joined: number
        started: number
        finished: number
        excluded: number
        published: number
    }
    weekly: Array<{ week: string; sessions: number; finished: number }>
    tasks: Array<{ taskName: string; sessions: number; finished: number }>
    // finishedCount buckets, so "how many students per session" is legible
    distribution: Array<{ bucket: string; sessions: number }>
    instructorCountries: Array<{ country: string; sessions: number }>
    studentCountries: Array<{ country: string; joins: number }>
    versions: Array<{ appVersion: string; sessions: number }>
    locales: Array<{ locale: string; sessions: number }>
}

// null when Postgres is not configured (local dev) or does not answer — the
// route then says "database unavailable" (503) rather than erroring.
export async function fetchUsageRows(): Promise<SessionUsageRow[] | null> {
    const db = getDb()
    if (!db) return null
    try {
        return await db.select().from(sessionUsage)
    } catch (err) {
        console.error("[USAGE_READ_DB_ERROR]", dbErrorForLog(err))
        return null
    }
}

// ISO-8601 week key "YYYY-Www" from a Date (UTC, Thursday-of-week rule).
function isoWeekKey(date: Date): string {
    const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
    const day = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - day)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
    return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`
}

function distributionBucket(finished: number): string {
    if (finished <= 0) return "0"
    if (finished <= 4) return "1-4"
    if (finished <= 9) return "5-9"
    if (finished <= 29) return "10-29"
    if (finished <= 99) return "30-99"
    return "100+"
}

const BUCKET_ORDER = ["0", "1-4", "5-9", "10-29", "30-99", "100+"]

function sortedCounts(map: Map<string, number>, key: "country" | "appVersion" | "locale" | "taskName", valueKey: string): any[] {
    return Array.from(map.entries())
        .map(([k, v]) => ({ [key]: k, [valueKey]: v }))
        .sort((a, b) => (b[valueKey] as number) - (a[valueKey] as number))
}

export function computeUsageStats(rows: SessionUsageRow[]): UsageStats {
    const totals = { sessions: rows.length, joined: 0, started: 0, finished: 0, excluded: 0, published: 0 }
    const weekMap = new Map<string, { sessions: number; finished: number }>()
    const taskFinished = new Map<string, number>()
    const taskSessions = new Map<string, number>()
    const bucketMap = new Map<string, number>()
    const instrCountry = new Map<string, number>()
    const studCountry = new Map<string, number>()
    const versionMap = new Map<string, number>()
    const localeMap = new Map<string, number>()

    for (const row of rows) {
        totals.joined += row.joinedCount
        totals.started += row.startedCount
        totals.finished += row.finishedCount
        totals.excluded += row.excludedCount
        if (row.published) totals.published++

        const week = isoWeekKey(new Date(row.createdAt))
        const w = weekMap.get(week) ?? { sessions: 0, finished: 0 }
        w.sessions++
        w.finished += row.finishedCount
        weekMap.set(week, w)

        taskSessions.set(row.taskName, (taskSessions.get(row.taskName) ?? 0) + 1)
        taskFinished.set(row.taskName, (taskFinished.get(row.taskName) ?? 0) + row.finishedCount)

        const bucket = distributionBucket(row.finishedCount)
        bucketMap.set(bucket, (bucketMap.get(bucket) ?? 0) + 1)

        if (row.instructorCountry) instrCountry.set(row.instructorCountry, (instrCountry.get(row.instructorCountry) ?? 0) + 1)

        const countries = (row.studentCountries ?? {}) as Record<string, number>
        for (const [code, n] of Object.entries(countries)) {
            if (typeof n === "number" && Number.isFinite(n)) studCountry.set(code, (studCountry.get(code) ?? 0) + n)
        }

        versionMap.set(row.appVersion, (versionMap.get(row.appVersion) ?? 0) + 1)
        if (row.locale) localeMap.set(row.locale, (localeMap.get(row.locale) ?? 0) + 1)
    }

    return {
        generatedAtIso: new Date().toISOString(),
        totals,
        weekly: Array.from(weekMap.entries())
            .map(([week, v]) => ({ week, sessions: v.sessions, finished: v.finished }))
            .sort((a, b) => a.week.localeCompare(b.week)),
        tasks: Array.from(taskSessions.entries())
            .map(([taskName, sessions]) => ({ taskName, sessions, finished: taskFinished.get(taskName) ?? 0 }))
            .sort((a, b) => b.sessions - a.sessions),
        distribution: BUCKET_ORDER.map((bucket) => ({ bucket, sessions: bucketMap.get(bucket) ?? 0 })),
        instructorCountries: sortedCounts(instrCountry, "country", "sessions"),
        studentCountries: sortedCounts(studCountry, "country", "joins"),
        versions: sortedCounts(versionMap, "appVersion", "sessions"),
        locales: sortedCounts(localeMap, "locale", "sessions")
    }
}

// Flat CSV of the raw rows (one line per session), for the operator's own
// analysis in the funder report. studentCountries is serialized compactly.
export function usageRowsToCsvColumns(): string[] {
    return ["created_at", "started_at", "ended_at", "task_name", "app_version", "locale",
        "instructor_country", "student_countries", "joined_count", "started_count",
        "finished_count", "excluded_count", "published", "practice_trials",
        "task_version", "experimental", "direction", "class_result"]
}

export function usageRowsToCsvRecords(rows: SessionUsageRow[]): Array<Record<string, unknown>> {
    return rows.map((row) => ({
        created_at: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
        started_at: row.startedAt ? new Date(row.startedAt).toISOString() : "",
        ended_at: row.endedAt ? new Date(row.endedAt).toISOString() : "",
        task_name: row.taskName,
        app_version: row.appVersion,
        locale: row.locale ?? "",
        instructor_country: row.instructorCountry ?? "",
        student_countries: JSON.stringify(row.studentCountries ?? {}),
        joined_count: row.joinedCount,
        started_count: row.startedCount,
        finished_count: row.finishedCount,
        excluded_count: row.excludedCount,
        published: row.published ? "true" : "false",
        practice_trials: row.practiceTrials ?? "",
        // the count behind the status "in Erprobung"; empty for earlier rows
        task_version: row.taskVersion ?? "",
        experimental: row.experimental === null ? "" : row.experimental ? "true" : "false",
        direction: row.direction ?? "",
        // the class result as JSON: { parts: [{ id, value, low, high, n }] }
        class_result: row.classResult ? JSON.stringify(row.classResult) : ""
    }))
}
