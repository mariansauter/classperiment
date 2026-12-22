import { and, count, desc, eq, gte, isNull, lt, sql } from "drizzle-orm"

import packageJson from "../../../package.json"
import { taskDefinitions } from "../tasks/taskMetadata"
import { EXPERIMENTAL_THRESHOLDS } from "../experimentalStatus"
import { countAutoPublishHolds, type AutoPublishHold, type AutoPublishHoldRule } from "../autoPublishRules"
import { getDb, pingDb } from "./db"
import { dbErrorForLog } from "./dbErrorLog"
import { coilLinks, cronRuns, feedback, publishedSessions, sessionUsage } from "./schema"
import { sendTelegramMessage, telegramConfigured, type TelegramResult } from "./telegram"
import { countExperimentalTasks, oppositeExperimentalSessions, experimentalTasksReached, type ExperimentalOppositeSession, type ExperimentalTaskCount, type ExperimentalUsageRow } from "./experimentalCount"
import { fetchUmamiVisitors, type UmamiVisitors } from "./umamiDb"

// The nightly Telegram digest: a handful of counts about the day, sent once
// per civil day (Europe/Berlin) into the operator's chat by the authenticated
// cron route /api/cron/daily-digest. Counts and task names only, never a
// session code, a feedback text, an address or anything an instructor typed
// (Telegram is a third party). The ranking entries published since the
// previous digest (v0.25, SEC-2, decision 9) are listed with their task,
// their number of participants and their row id, so the operator sees that
// there is something new to look at on the rankings page and can retract a
// made-up entry the same evening through the admin moderation route (DELETE
// /api/rankings); never a manage token or a secret. Since the audit of the
// legal texts (2026-11, the owner's decision) the list no longer carries
// the institution, the label, the country or the headline value: what an
// instructor typed stays on the server.
// The message is sent on a quiet day too: it doubles as the daily proof that
// the channel and the timer work.
// Since the count behind the status "in Erprobung" (experimentalStatus.ts): the
// tasks that reached the threshold of successful sessions, with how often
// the class result went the expected way, and the sessions since the last
// digest whose result went the opposite way. Task names and counts only.

export const DIGEST_JOB = "daily-digest"
export const DIGEST_TIME_ZONE = "Europe/Berlin"
export const DIGEST_APP_NAME = "Classperiment"

// --- civil time in the digest zone ---------------------------------------

export type CivilDate = { year: number; month: number; day: number; weekday: number }

const WEEKDAY_INDEX: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }

function zoneParts(instant: Date, timeZone: string) {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone,
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        weekday: "short",
        hourCycle: "h23"
    }).formatToParts(instant)
    const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ""
    return {
        year: Number(get("year")),
        month: Number(get("month")),
        day: Number(get("day")),
        hour: Number(get("hour")) % 24,
        minute: Number(get("minute")),
        weekday: WEEKDAY_INDEX[get("weekday")] ?? 0
    }
}

export function civilDate(instant: Date, timeZone = DIGEST_TIME_ZONE): CivilDate {
    const { year, month, day, weekday } = zoneParts(instant, timeZone)
    return { year, month, day, weekday }
}

const pad = (value: number) => String(value).padStart(2, "0")

export function civilDateKey(instant: Date, timeZone = DIGEST_TIME_ZONE): string {
    const { year, month, day } = civilDate(instant, timeZone)
    return `${year}-${pad(month)}-${pad(day)}`
}

// The UTC instant of local midnight on a civil date in the zone. Two passes
// of offset correction cover the days on which the offset changes (DST).
export function localMidnightUtc(year: number, month: number, day: number, timeZone = DIGEST_TIME_ZONE): Date {
    const wall = Date.UTC(year, month - 1, day)
    let guess = wall
    for (let pass = 0; pass < 2; pass++) {
        const at = zoneParts(new Date(guess), timeZone)
        const wallAtGuess = Date.UTC(at.year, at.month - 1, at.day, at.hour, at.minute)
        const offset = wallAtGuess - guess
        guess = wall - offset
    }
    return new Date(guess)
}

function shiftCivil(date: CivilDate, days: number): { year: number; month: number; day: number } {
    const shifted = new Date(Date.UTC(date.year, date.month - 1, date.day + days))
    return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate() }
}

export type DigestWindow = {
    dateKey: string
    todayStart: Date
    tomorrowStart: Date
    // Monday 00:00 of the current ISO week
    weekStart: Date
}

export function digestWindow(now: Date, timeZone = DIGEST_TIME_ZONE): DigestWindow {
    const today = civilDate(now, timeZone)
    const tomorrow = shiftCivil(today, 1)
    const monday = shiftCivil(today, -(today.weekday - 1))
    return {
        dateKey: `${today.year}-${pad(today.month)}-${pad(today.day)}`,
        todayStart: localMidnightUtc(today.year, today.month, today.day, timeZone),
        tomorrowStart: localMidnightUtc(tomorrow.year, tomorrow.month, tomorrow.day, timeZone),
        weekStart: localMidnightUtc(monday.year, monday.month, monday.day, timeZone)
    }
}

// --- counts -----------------------------------------------------------------

// a ranking entry as the digest names it: its task, its number of
// participants and the row id that the admin moderation route takes
export type DigestPublication = {
    id: string
    taskName: string
    participantCount: number
    // v0.34.0: written by the server ("Anonymous class"), not by a lecturer
    auto?: boolean
}

// at most this many entries are listed, the rest as "and N more"
export const DIGEST_PUBLICATION_LIMIT = 15

// the length the message keeps below: entries that would take it past this
// go into "and N more", so Telegram's limit of 4096 characters
// (TELEGRAM_MESSAGE_LIMIT, where the sender cuts) never cuts the message
export const DIGEST_TEXT_BUDGET = 3600

export type DigestCounts = {
    sessions: { today: number; week: number; total: number }
    students: { joinedToday: number; finishedToday: number; finishedTotal: number }
    tasksToday: Array<{ taskName: string; sessions: number }>
    publications: { today: number; total: number; coilWaiting: number }
    // published since the previous sent digest and not retracted, oldest
    // first: the first DIGEST_PUBLICATION_LIMIT of them, and how many in all
    newPublications: { entries: DigestPublication[]; total: number }
    feedback: { newToday: number; open: number }
    // null = Umami not configured; "unavailable" = the query failed
    visitors: UmamiVisitors | null | "unavailable"
    health: { version: string; db: "ok" | "unconfigured" | "error" }
    // v0.26 (REL-7): the app process behind the digest; absent = no line
    server?: DigestServer
    // the count behind the status "in Erprobung"; absent = no lines (nothing
    // to report, or the usage rows could not be read)
    experimental?: DigestExperimental
    // v0.34.0: from when the new publications are listed (the previous sent
    // digest, else midnight); the held-back automatic entries use the same start
    newSinceIso?: string
    // v0.34.0: automatic entries a rule held back since then, per rule
    // (autoPublishRules.ts); absent or all zero = no line
    autoHeld?: Record<AutoPublishHoldRule, number>
}

// reached: the experimental task versions with successful sessions on
// enough different days (experimentalStatus.ts); opposite: the successful sessions
// since the previous digest whose class result went the opposite way
export type DigestExperimental = { reached: ExperimentalTaskCount[]; opposite: ExperimentalOppositeSession[] }

// at most this many tasks at the threshold are listed, the rest as "and N more"
export const DIGEST_EXPERIMENTAL_LIMIT = 12

// A session that started shortly before the previous digest can reach its
// ten finished students after it: the opposite sessions are read from one
// hour before the previous digest, so such a session is named (a session
// already complete by then is named twice rather than never).
const EXPERIMENTAL_OPPOSITE_OVERLAP_MS = 60 * 60 * 1000

// The count never stops the digest: before the migration has run, or with a
// failing query, the lines are left out and the reason is logged.
async function collectExperimental(db: NonNullable<ReturnType<typeof getDb>>, since: Date): Promise<DigestExperimental | undefined> {
    try {
        const usageRows = await db
            .select({
                taskName: sessionUsage.taskName,
                taskVersion: sessionUsage.taskVersion,
                experimental: sessionUsage.experimental,
                direction: sessionUsage.direction,
                startedCount: sessionUsage.startedCount,
                finishedCount: sessionUsage.finishedCount,
                startedAt: sessionUsage.startedAt,
                createdAt: sessionUsage.createdAt
            })
            .from(sessionUsage)
            .where(gte(sessionUsage.finishedCount, EXPERIMENTAL_THRESHOLDS.minFinished))
        const rows: ExperimentalUsageRow[] = usageRows.map(({ startedAt, createdAt, ...row }) => ({ ...row, at: startedAt ?? createdAt }))
        const reached = experimentalTasksReached(countExperimentalTasks(rows, (at) => civilDateKey(at)))
        const opposite = oppositeExperimentalSessions(rows, new Date(since.getTime() - EXPERIMENTAL_OPPOSITE_OVERLAP_MS))
        return reached.length > 0 || opposite.length > 0 ? { reached, opposite } : undefined
    } catch (error) {
        console.error(`digest: experimental count failed ${dbErrorForLog(error)}`)
        return undefined
    }
}

// What the cron route knows about the running process (serverStore's boot
// identity, process.uptime(), the snapshot writer's state, REL-5)
export type DigestProcess = { bootId: string; startedAtIso: string; uptimeSeconds: number; snapshotOk: boolean }

// The server line: restarted = the previous sent digest recorded another boot
// id; null = nothing to compare with (the first digest with this check, or the
// ledger could not be read). The boot id itself never goes to Telegram.
export type DigestServer = { uptimeSeconds: number; startedAtIso: string; restarted: boolean | null; snapshotOk: boolean }

// the sent row's detail: "boot <bootId>", read back by the next digest
const BOOT_DETAIL_PREFIX = "boot "

export function bootDetail(bootId: string): string {
    return `${BOOT_DETAIL_PREFIX}${bootId}`
}

export function bootIdFromDetail(detail: string | null | undefined): string | null {
    if (!detail || !detail.startsWith(BOOT_DETAIL_PREFIX)) return null
    return detail.slice(BOOT_DETAIL_PREFIX.length).trim() || null
}

const asNumber = (value: unknown) => Number(value ?? 0)

// When the previous digest that was sent began: its ledger row is written
// after the send (started_at defaults to the insert time), so the run took
// duration_ms before that. Counting from the run's start lists an entry
// published while that digest was composed twice rather than never. null
// before the first sent digest.
async function previousDigestStart(db: NonNullable<ReturnType<typeof getDb>>): Promise<Date | null> {
    const [row] = await db
        .select({ startedAt: cronRuns.startedAt, durationMs: cronRuns.durationMs })
        .from(cronRuns)
        .where(and(eq(cronRuns.job, DIGEST_JOB), eq(cronRuns.outcome, "sent")))
        .orderBy(desc(cronRuns.startedAt))
        .limit(1)
    if (!row) return null
    return new Date(row.startedAt.getTime() - Math.max(0, row.durationMs ?? 0))
}

export async function collectDigestCounts(window: DigestWindow): Promise<DigestCounts> {
    const db = getDb()
    if (!db) throw new Error("database not configured")
    const { todayStart, tomorrowStart, weekStart } = window

    const [sessionRow] = await db
        .select({
            today: sql`count(*) filter (where ${sessionUsage.createdAt} >= ${todayStart} and ${sessionUsage.createdAt} < ${tomorrowStart})`.mapWith(asNumber),
            week: sql`count(*) filter (where ${sessionUsage.createdAt} >= ${weekStart} and ${sessionUsage.createdAt} < ${tomorrowStart})`.mapWith(asNumber),
            total: sql`count(*)`.mapWith(asNumber),
            // students count on the day the session ran (started), else the day it was created
            joinedToday: sql`coalesce(sum(${sessionUsage.joinedCount}) filter (where coalesce(${sessionUsage.startedAt}, ${sessionUsage.createdAt}) >= ${todayStart} and coalesce(${sessionUsage.startedAt}, ${sessionUsage.createdAt}) < ${tomorrowStart}), 0)`.mapWith(asNumber),
            finishedToday: sql`coalesce(sum(${sessionUsage.finishedCount}) filter (where coalesce(${sessionUsage.startedAt}, ${sessionUsage.createdAt}) >= ${todayStart} and coalesce(${sessionUsage.startedAt}, ${sessionUsage.createdAt}) < ${tomorrowStart}), 0)`.mapWith(asNumber),
            finishedTotal: sql`coalesce(sum(${sessionUsage.finishedCount}), 0)`.mapWith(asNumber)
        })
        .from(sessionUsage)

    const taskRows = await db
        .select({ taskName: sessionUsage.taskName, sessions: count() })
        .from(sessionUsage)
        .where(and(gte(sessionUsage.createdAt, todayStart), lt(sessionUsage.createdAt, tomorrowStart)))
        .groupBy(sessionUsage.taskName)
        .orderBy(sql`count(*) desc`, sessionUsage.taskName)
        .limit(3)

    const [publicationRow] = await db
        .select({
            // v0.34.0: an automatic entry stores the month as its public
            // time; when it was written is in recordedAt
            today: sql`count(*) filter (where coalesce(${publishedSessions.recordedAt}, ${publishedSessions.publishedAt}) >= ${todayStart} and coalesce(${publishedSessions.recordedAt}, ${publishedSessions.publishedAt}) < ${tomorrowStart} and ${publishedSessions.retractedAt} is null)`.mapWith(asNumber),
            total: sql`count(*) filter (where ${publishedSessions.retractedAt} is null)`.mapWith(asNumber)
        })
        .from(publishedSessions)
    const [coilRow] = await db.select({ waiting: count() }).from(coilLinks).where(isNull(coilLinks.publicationB))

    // the entries published since the previous digest (before the first one:
    // since midnight), still on the rankings
    const since = (await previousDigestStart(db)) ?? todayStart
    const writtenAt = sql`coalesce(${publishedSessions.recordedAt}, ${publishedSessions.publishedAt})`
    const newSince = and(sql`${writtenAt} >= ${since}`, isNull(publishedSessions.retractedAt))
    const newPublicationRows = await db
        .select({
            id: publishedSessions.id,
            taskName: publishedSessions.taskName,
            participantCount: publishedSessions.participantCount,
            auto: publishedSessions.auto
        })
        .from(publishedSessions)
        .where(newSince)
        .orderBy(writtenAt)
        .limit(DIGEST_PUBLICATION_LIMIT)
    const [newPublicationCount] = await db.select({ total: count() }).from(publishedSessions).where(newSince)

    const [feedbackRow] = await db
        .select({
            newToday: sql`count(*) filter (where ${feedback.createdAt} >= ${todayStart} and ${feedback.createdAt} < ${tomorrowStart})`.mapWith(asNumber),
            open: sql`count(*) filter (where ${feedback.doneAt} is null)`.mapWith(asNumber)
        })
        .from(feedback)

    const experimental = await collectExperimental(db, since)

    let visitors: DigestCounts["visitors"]
    try {
        visitors = await fetchUmamiVisitors(todayStart, tomorrowStart)
    } catch (error) {
        console.error(`digest: umami query failed ${error instanceof Error ? error.message.slice(0, 200) : String(error)}`)
        visitors = "unavailable"
    }

    return {
        sessions: { today: sessionRow?.today ?? 0, week: sessionRow?.week ?? 0, total: sessionRow?.total ?? 0 },
        students: {
            joinedToday: sessionRow?.joinedToday ?? 0,
            finishedToday: sessionRow?.finishedToday ?? 0,
            finishedTotal: sessionRow?.finishedTotal ?? 0
        },
        tasksToday: taskRows.map((row) => ({ taskName: row.taskName, sessions: Number(row.sessions) })),
        publications: {
            today: publicationRow?.today ?? 0,
            total: publicationRow?.total ?? 0,
            coilWaiting: Number(coilRow?.waiting ?? 0)
        },
        newPublications: { entries: newPublicationRows, total: Number(newPublicationCount?.total ?? 0) },
        feedback: { newToday: feedbackRow?.newToday ?? 0, open: feedbackRow?.open ?? 0 },
        visitors,
        health: { version: packageJson.version, db: await pingDb() },
        ...(experimental ? { experimental } : {}),
        newSinceIso: since.toISOString()
    }
}

// --- the message --------------------------------------------------------------

export function taskLabel(taskName: string): string {
    const definition = taskDefinitions[taskName]
    return definition?.instructorName ?? definition?.displayName ?? taskName
}

// "42 min", "3 h 12 min", "2 d 5 h"
export function formatUptime(seconds: number): string {
    const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0))
    const days = Math.floor(total / 86400)
    const hours = Math.floor((total % 86400) / 3600)
    const minutes = Math.floor((total % 3600) / 60)
    if (days > 0) return `${days} d ${hours} h`
    if (hours > 0) return `${hours} h ${minutes} min`
    return `${minutes} min`
}

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

// "Server: up 2 d 5 h (since 6 Nov 14:43), no restart since the last digest, snapshot ok"
function serverLine(server: DigestServer, timeZone: string): string {
    const booted = new Date(server.startedAtIso)
    const since = Number.isFinite(booted.getTime())
        ? (() => {
            const at = zoneParts(booted, timeZone)
            return ` (since ${at.day} ${MONTH_SHORT[at.month - 1] ?? at.month} ${pad(at.hour)}:${pad(at.minute)})`
        })()
        : ""
    const restart = server.restarted === null
        ? "no earlier boot on record to compare"
        : server.restarted ? "restarted since the last digest" : "no restart since the last digest"
    const snapshot = server.snapshotOk ? "snapshot ok" : "snapshot failing (see /api/health)"
    return `Server: up ${formatUptime(server.uptimeSeconds)}${since}, ${restart}, ${snapshot}`
}

// "- <task>: n = <n>, id <id>"
function publicationLine(entry: DigestPublication): string {
    return `- ${taskLabel(entry.taskName)}${entry.auto ? " (automatic)" : ""}: n = ${entry.participantCount}, id ${entry.id}`
}

// v0.34.0: "Auto-publication held back: 1 session (serial submissions)",
// with both rules "2 sessions (1 many excluded runs, 1 serial submissions)".
// Null when nothing was held back: the line appears only on such days.
export function autoHeldLine(held: Record<AutoPublishHoldRule, number> | undefined): string | null {
    const exclusions = held?.exclusions ?? 0
    const serial = held?.serial ?? 0
    const total = exclusions + serial
    if (total <= 0) return null
    const rules = exclusions > 0 && serial > 0
        ? `${exclusions} many excluded runs, ${serial} serial submissions`
        : exclusions > 0 ? "many excluded runs" : "serial submissions"
    return `Auto-publication held back: ${total} ${total === 1 ? "session" : "sessions"} (${rules})`
}

const versionSuffix = (taskVersion: string | null) => (taskVersion ? `, version ${taskVersion}` : "")

// "- <task>, version <v>: <d> days, <n> sessions (<k> before the direction was recorded); direction: <e> expected, <u> unclear, <o> opposite"
function experimentalLine(count: ExperimentalTaskCount): string {
    const earlier = count.earlier > 0 && count.earlier < count.sessions ? ` (${count.earlier} before the direction was recorded)` : ""
    const judged = count.expected + count.unclear + count.opposite
    const direction = !count.hasRule
        ? "no direction defined"
        : judged === 0
            ? "direction not recorded yet"
            : `direction: ${count.expected} expected, ${count.unclear} unclear, ${count.opposite} opposite`
    return `- ${taskLabel(count.taskName)}${versionSuffix(count.taskVersion)}: ${count.days} days, ${count.sessions} sessions${earlier}; ${direction}`
}

// The lines of the count behind the status "in Erprobung": the tasks at the
// threshold (every night until the status is lifted in taskMetadata.ts), then
// the sessions whose class result went the opposite way
export function experimentalLines(status: DigestExperimental): string[] {
    const lines: string[] = []
    if (status.reached.length > 0) {
        lines.push(`In testing, threshold reached (${EXPERIMENTAL_THRESHOLDS.minDays} days with a session of ${EXPERIMENTAL_THRESHOLDS.minFinished}+ finished, ${Math.round(EXPERIMENTAL_THRESHOLDS.minCompletion * 100)} % completed):`)
        for (const count of status.reached.slice(0, DIGEST_EXPERIMENTAL_LIMIT)) lines.push(experimentalLine(count))
        if (status.reached.length > DIGEST_EXPERIMENTAL_LIMIT) lines.push(`... and ${status.reached.length - DIGEST_EXPERIMENTAL_LIMIT} more`)
    }
    if (status.opposite.length > 0) {
        const sessions = status.opposite.slice(0, DIGEST_EXPERIMENTAL_LIMIT).map((session) => `${taskLabel(session.taskName)}${versionSuffix(session.taskVersion)} (${session.finishedCount} finished)`)
        const more = status.opposite.length > DIGEST_EXPERIMENTAL_LIMIT ? `; and ${status.opposite.length - DIGEST_EXPERIMENTAL_LIMIT} more` : ""
        lines.push(`In testing, class result opposite to the expected direction: ${sessions.join("; ")}${more}`)
    }
    return lines
}

// Plain text, one count per line, the same grammar as Papertrek's digest in
// the same chat: "<Label>: <n> today, <n> in total". Lines that would say 0
// every day (tasks, COIL links, visitors without Umami, new publications)
// are left out. The list of new publications comes last, after the
// feedback, visitors, health and server lines, and stops before the message
// would pass DIGEST_TEXT_BUDGET characters.
export function composeDigest(counts: DigestCounts, now: Date, timeZone = DIGEST_TIME_ZONE): string {
    const header = `${DIGEST_APP_NAME} — ${new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "long", day: "numeric", month: "long" }).format(now)}`
    const { sessions, students, tasksToday, publications, newPublications, feedback: feedbackCounts, visitors, health } = counts
    const lines = [
        header,
        `Sessions: ${sessions.today} today, ${sessions.week} this week, ${sessions.total} in total`,
        `Students: ${students.joinedToday} joined today, ${students.finishedToday} finished (${students.finishedTotal} finished in total)`
    ]
    if (tasksToday.length > 0) {
        lines.push(`Tasks today: ${tasksToday.map((task) => `${taskLabel(task.taskName)} ${task.sessions}`).join(", ")}`)
    }
    lines.push(
        `Publications: ${publications.today} today, ${publications.total} in total` +
            (publications.coilWaiting > 0 ? `; COIL links waiting: ${publications.coilWaiting}` : "")
    )
    lines.push(`Feedback: ${feedbackCounts.newToday} new today, ${feedbackCounts.open} open`)
    if (visitors === "unavailable") {
        lines.push("Visitors: unavailable (Umami query failed)")
    } else if (visitors) {
        const top = visitors.topCountry && visitors.topCountryShare !== null
            ? ` (top ${visitors.topCountry} ${Math.round(visitors.topCountryShare * 100)} %)`
            : ""
        lines.push(`Visitors: ${visitors.visitors} today, ${visitors.pageviews} page views${top}`)
    }
    lines.push(`Health: v${health.version}, db ${health.db}`)
    if (counts.server) lines.push(serverLine(counts.server, timeZone))
    if (counts.experimental) lines.push(...experimentalLines(counts.experimental))
    const heldLine = autoHeldLine(counts.autoHeld)
    if (heldLine) lines.push(heldLine)
    if (newPublications.total > 0) {
        const takeDown = "Read them on /rankings. Take one down: DELETE /api/rankings with its id and the admin token (docs/DEPLOY-SPRINT1.md, Part 14)"
        const moreLine = (more: number) => `... and ${more} more`
        lines.push(`New publications since the last digest: ${newPublications.total}`)
        let length = lines.join("\n").length
        let shown = 0
        for (const entry of newPublications.entries.slice(0, DIGEST_PUBLICATION_LIMIT)) {
            const line = publicationLine(entry)
            // the length with this entry and the lines that follow it
            const left = newPublications.total - (shown + 1)
            const after = (left > 0 ? 1 + moreLine(left).length : 0) + 1 + takeDown.length
            if (length + 1 + line.length + after > DIGEST_TEXT_BUDGET) break
            lines.push(line)
            length += 1 + line.length
            shown += 1
        }
        const more = newPublications.total - shown
        if (more > 0) lines.push(moreLine(more))
        lines.push(takeDown)
    }
    return lines.join("\n")
}

// --- the run --------------------------------------------------------------------

export type DigestOutcome = "sent" | "skipped" | "dry" | "failed" | "not_configured"

export type DigestStore = {
    hasSentToday(dateKey: string): Promise<boolean>
    record(entry: { dateKey: string; outcome: "sent" | "skipped" | "failed"; durationMs: number; detail?: string }): Promise<void>
    // the boot id the previous sent digest recorded (REL-7); null = none
    lastSentBootId?(): Promise<string | null>
}

export type RunDigestOptions = {
    now?: Date
    // compose and return the text, send nothing, record nothing
    dry?: boolean
    // the running process (the cron route passes it): adds the server line,
    // and a sent run keeps the boot id in its ledger row's detail
    server?: DigestProcess
    // v0.34.0: the automatic entries the running process held back (the
    // cron route passes serverStore.getAutoPublishHolds()): time and rule only
    autoHolds?: AutoPublishHold[]
    store?: DigestStore
    collect?: (window: DigestWindow) => Promise<DigestCounts>
    send?: (text: string) => Promise<TelegramResult>
    configured?: () => boolean
}

export type RunDigestResult = {
    ok: boolean
    outcome: DigestOutcome
    dateKey: string
    text?: string
    reason?: string
}

function dbDigestStore(): DigestStore {
    return {
        async hasSentToday(dateKey) {
            const db = getDb()
            if (!db) throw new Error("database not configured")
            const rows = await db
                .select({ id: cronRuns.id })
                .from(cronRuns)
                .where(and(eq(cronRuns.job, DIGEST_JOB), eq(cronRuns.runDate, dateKey), eq(cronRuns.outcome, "sent")))
                .limit(1)
            return rows.length > 0
        },
        async record(entry) {
            const db = getDb()
            if (!db) return
            await db.insert(cronRuns).values({
                job: DIGEST_JOB,
                runDate: entry.dateKey,
                durationMs: entry.durationMs,
                outcome: entry.outcome,
                detail: entry.detail ? entry.detail.slice(0, 300) : null
            })
        },
        async lastSentBootId() {
            const db = getDb()
            if (!db) return null
            const [row] = await db
                .select({ detail: cronRuns.detail })
                .from(cronRuns)
                .where(and(eq(cronRuns.job, DIGEST_JOB), eq(cronRuns.outcome, "sent")))
                .orderBy(desc(cronRuns.startedAt))
                .limit(1)
            return bootIdFromDetail(row?.detail)
        }
    }
}

// The server line's facts: the previous sent digest's boot id against this
// process's. A ledger that cannot be read leaves the comparison open and
// never stops the digest.
async function digestServer(info: DigestProcess, store: DigestStore): Promise<DigestServer> {
    let previous: string | null = null
    try {
        previous = store.lastSentBootId ? await store.lastSentBootId() : null
    } catch (error) {
        console.error(`digest: boot id lookup failed ${error instanceof Error ? error.message.slice(0, 200) : String(error)}`)
    }
    return {
        uptimeSeconds: info.uptimeSeconds,
        startedAtIso: info.startedAtIso,
        restarted: previous === null ? null : previous !== info.bootId,
        snapshotOk: info.snapshotOk
    }
}

export async function runDailyDigest(options: RunDigestOptions = {}): Promise<RunDigestResult> {
    const now = options.now ?? new Date()
    const window = digestWindow(now)
    const startedAt = Date.now()
    const store = options.store ?? dbDigestStore()
    const collect = options.collect ?? collectDigestCounts
    const send = options.send ?? ((text: string) => sendTelegramMessage(text))
    const configured = options.configured ?? (() => telegramConfigured())
    const elapsed = () => Date.now() - startedAt
    const { dateKey } = window

    try {
        if (!options.dry && (await store.hasSentToday(dateKey))) {
            await store.record({ dateKey, outcome: "skipped", durationMs: elapsed(), detail: "already_sent_today" })
            return { ok: true, outcome: "skipped", dateKey, reason: "already_sent_today" }
        }
        const collected = await collect(window)
        const withServer = options.server ? { ...collected, server: await digestServer(options.server, store) } : collected
        // v0.34.0: the automatic entries held back since the previous digest
        const heldFrom = new Date(collected.newSinceIso ?? window.todayStart).getTime()
        const counts = options.autoHolds ? { ...withServer, autoHeld: countAutoPublishHolds(options.autoHolds, heldFrom, now.getTime() + 1) } : withServer
        const text = composeDigest(counts, now)
        if (options.dry) return { ok: true, outcome: "dry", dateKey, text }
        if (!configured()) {
            await store.record({ dateKey, outcome: "failed", durationMs: elapsed(), detail: "telegram not configured" })
            return { ok: false, outcome: "not_configured", dateKey, text, reason: "telegram not configured" }
        }
        const result = await send(text)
        if (result.sent) {
            // the partial unique index rejects a second "sent" row for the day: a
            // lost race after a successful send is logged, the message is out
            await store.record({ dateKey, outcome: "sent", durationMs: elapsed(), detail: options.server ? bootDetail(options.server.bootId) : undefined }).catch((error) => {
                console.error(`digest: ledger write failed after send ${error instanceof Error ? error.message.slice(0, 200) : String(error)}`)
            })
            return { ok: true, outcome: "sent", dateKey, text }
        }
        await store.record({ dateKey, outcome: "failed", durationMs: elapsed(), detail: result.reason })
        return { ok: false, outcome: "failed", dateKey, text, reason: result.reason }
    } catch (error) {
        const reason = error instanceof Error ? error.message.slice(0, 300) : String(error)
        await store.record({ dateKey, outcome: "failed", durationMs: elapsed(), detail: reason }).catch(() => undefined)
        return { ok: false, outcome: "failed", dateKey, reason }
    }
}
