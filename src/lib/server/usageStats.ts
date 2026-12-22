import { eq } from "drizzle-orm"
import { dbErrorForLog } from "./dbErrorLog"

import { isDirectionOutcome, type DirectionOutcome } from "../experimentalStatus"
import type { StoredClassResult } from "../tasks/expectedDirection"
import { getDb } from "./db"
import { sessionUsage } from "./schema"

import packageJson from "../../../package.json"

// Anonymous per-session usage statistics (v0.7.0, operator/funder report).
// One record per live session, held in memory next to the serverStore maps,
// included in the statePersistence snapshot (so counters survive restarts)
// and upserted to Postgres in the background.
//
// PRIVACY CONTRACT (see also schema.ts): the Postgres row contains NO session
// code, NO client IDs, NO IP addresses and no per-student data — only
// counters, the task name and version, app version, instructor UI locale,
// coarse country codes, from ten persons the central result of the whole
// class as a number and, for an experimental session, one word on whether
// that result lay in the expected direction. The
// in-memory map is keyed by session code purely to find the record again;
// the code never leaves the process. This module never
// sees an IP address at all: routes resolve country codes via geoip.ts and
// pass only the 2-letter result down.
//
// Counters are CUMULATIVE PER SESSION LIFETIME: an instructor "reset" clears
// the live joined/started/summary maps but deliberately zeroes nothing here,
// so a session that is reset and re-run counts every join/finish it ever
// served. startedAt keeps the FIRST start, endedAt the LATEST end.
//
// DB writes are debounced (~60 s per dirty session) fire-and-forget upserts
// with the publish.ts unavailability pattern: without DATABASE_URL (local
// dev) everything silently no-ops, and a DB outage must never affect
// students. Purge/expiry finalizes the row (the aggregate is kept) and drops
// the in-memory record.

export interface SessionUsageRecord {
    // Postgres primary key, generated app-side so upserts hit the same row
    usageId: string
    // minute precision: seconds are dropped before the value ever exists
    createdAtIso: string
    startedAtIso: string | null
    endedAtIso: string | null
    taskName: string
    appVersion: string
    locale: string | null
    instructorCountry: string | null
    // ISO-3166-1-alpha-2 -> unique-join count; unresolvable joins only bump joinedCount
    studentCountries: Record<string, number>
    joinedCount: number
    startedCount: number
    finishedCount: number
    excludedCount: number
    published: boolean
    practiceTrials: number | null
    // the count behind the status "in Erprobung" (experimentalStatus.ts); absent in
    // records rehydrated from a snapshot written before the fields existed
    taskVersion?: string | null
    experimental?: boolean | null
    // experimental sessions only: the outcome of the class result
    // (tasks/expectedDirection.ts), refreshed before every write
    direction?: DirectionOutcome | null
    // every session: the class result as numbers, from five persons (ten
    // for a session created before v0.34.0)
    classResult?: StoredClassResult | null
    // v0.34.0: created under the research clause of the privacy policy
    // (section 3): the class values from five persons, with the settings and
    // the values per condition. Absent in a record from before, which keeps
    // what it was created under. In memory and in the snapshot only.
    classValues?: boolean
    // rehearsal sessions (simulated class): the record stays in memory for the
    // snapshot round-trip but is barred from Postgres — fake students must
    // never inflate the funder statistics. Set once, never cleared.
    isTest?: boolean
}

const FLUSH_DEBOUNCE_MS = 60 * 1000
const DB_ERROR_LOG_INTERVAL_MS = 60 * 1000

// What serverStore answers for a session: the class result as numbers (null
// below ten persons or without a value) and the outcome of its judgement
// (null when the task has no rule or no value to judge yet); undefined when
// there is nothing new to say (no run that counts, as right after a reset:
// the record keeps what the earlier run gave).
export type UsageResultSource = (sessionCode: string) => { direction: DirectionOutcome | null; classResult: StoredClassResult | null } | undefined

type UsageController = {
    resultSource?: UsageResultSource
    dirtyCodes: Set<string>
    timer: NodeJS.Timeout | null
    flushing: boolean
    initialized: boolean
    lastDbErrorLogAtMs: number
    // v0.36.0 (review of 2026-12, finding 09): counts the changes of a
    // session's record, so that a write only clears the mark of the state it
    // wrote; and the write of a usage row that is on its way, so that the
    // writes of one row follow each other
    revisions: Map<string, number>
    writes: Map<string, Promise<boolean>>
}

// Same globalThis pattern as serverStore/db: one map + one flush controller
// per process, surviving Next.js dev HMR.
type GlobalWithUsage = typeof globalThis & {
    cogclassUsageMap?: Map<string, SessionUsageRecord>
    cogclassUsageController?: UsageController
}

const globalWithUsage = globalThis as GlobalWithUsage

if (!globalWithUsage.cogclassUsageMap) {
    globalWithUsage.cogclassUsageMap = new Map<string, SessionUsageRecord>()
}

// Exposed so serverStore can hand the map to initStatePersistence for the
// snapshot round-trip; do not mutate it outside this module.
export const usageMap: Map<string, SessionUsageRecord> = globalWithUsage.cogclassUsageMap!

function getController(): UsageController {
    if (!globalWithUsage.cogclassUsageController) {
        globalWithUsage.cogclassUsageController = {
            dirtyCodes: new Set<string>(),
            timer: null,
            flushing: false,
            initialized: false,
            lastDbErrorLogAtMs: 0,
            revisions: new Map<string, number>(),
            writes: new Map<string, Promise<boolean>>()
        }
    }
    return globalWithUsage.cogclassUsageController
}

// Called from serverStore right after snapshot rehydration (guarded to run
// once per process): every restored record may be ahead of what Postgres has
// (the shutdown DB flush is best-effort), so mark all of them dirty —
// upserts are idempotent.
export function initUsageStats() {
    const controller = getController()
    if (controller.initialized) return
    controller.initialized = true
    for (const code of Array.from(usageMap.keys())) {
        controller.dirtyCodes.add(code)
    }
    if (controller.dirtyCodes.size > 0) scheduleUsageFlush()
}

// serverStore registers the source once at module load (usageStats cannot
// import serverStore: serverStore imports this module)
export function setUsageResultSource(source: UsageResultSource) {
    getController().resultSource = source
}

// The class result is derived from the live summaries, so it is read again
// right before a write instead of on every summary. The outcome word is kept
// for experimental sessions only. A failure here must never stop the
// counters from being written.
function refreshClassResult(sessionCode: string, record: SessionUsageRecord) {
    if (record.isTest) return
    const source = getController().resultSource
    if (!source) return
    try {
        const result = source(sessionCode)
        if (!result) return
        record.classResult = result.classResult
        if (record.experimental === true && (result.direction === null || isDirectionOutcome(result.direction))) record.direction = result.direction
    } catch (err) {
        console.warn("[USAGE_RESULT_ERROR] class result could not be read", err instanceof Error ? err.message.slice(0, 200) : String(err))
    }
}

function truncateToMinuteIso(date: Date): string {
    const truncated = new Date(date.getTime())
    truncated.setSeconds(0, 0)
    return truncated.toISOString()
}

function markDirty(sessionCode: string) {
    const controller = getController()
    controller.dirtyCodes.add(sessionCode)
    controller.revisions.set(sessionCode, (controller.revisions.get(sessionCode) ?? 0) + 1)
    scheduleUsageFlush()
}

// Whether the record a write was started for is still the session's record
// and has not changed since (finding 09). Until v0.35.1 a successful write
// cleared the session's mark whatever had happened in the meantime: a join,
// a result or a withdrawal that arrived while the database answered stayed
// unwritten until the next change or the purge.
function isUnchangedSince(sessionCode: string, record: SessionUsageRecord, revision: number | undefined): boolean {
    return usageMap.get(sessionCode) === record && getController().revisions.get(sessionCode) === revision
}

function scheduleUsageFlush() {
    const controller = getController()
    if (controller.timer) return
    controller.timer = setTimeout(() => {
        controller.timer = null
        void flushDirtyUsage()
    }, FLUSH_DEBOUNCE_MS)
    // a pending stats write must never keep the process alive
    controller.timer.unref?.()
}

function toDbRow(record: SessionUsageRecord) {
    return {
        id: record.usageId,
        createdAt: new Date(record.createdAtIso),
        startedAt: record.startedAtIso ? new Date(record.startedAtIso) : null,
        endedAt: record.endedAtIso ? new Date(record.endedAtIso) : null,
        taskName: record.taskName,
        appVersion: record.appVersion,
        locale: record.locale,
        instructorCountry: record.instructorCountry,
        studentCountries: record.studentCountries,
        joinedCount: record.joinedCount,
        startedCount: record.startedCount,
        finishedCount: record.finishedCount,
        excludedCount: record.excludedCount,
        published: record.published,
        practiceTrials: record.practiceTrials,
        taskVersion: record.taskVersion ?? null,
        experimental: record.experimental ?? null,
        direction: record.direction ?? null,
        classResult: record.classResult ?? null
    }
}

// One write at a time per usage row (finding 09): the row is built when its
// turn comes (writeRecord reads the record then), so a write that waited
// carries the latest state, and an older state is never committed after a
// newer one.
function upsertRecord(record: SessionUsageRecord): Promise<boolean> {
    return queueRowWrite(record.usageId, () => writeRecord(record))
}

// run starts when every earlier write of this row has finished, whatever
// their outcome; it never rejects (the writers catch their own errors)
function queueRowWrite(usageId: string, run: () => Promise<boolean>): Promise<boolean> {
    const controller = getController()
    const write = (controller.writes.get(usageId) ?? Promise.resolve(true)).then(run, run)
    controller.writes.set(usageId, write)
    void write.then(() => {
        if (controller.writes.get(usageId) === write) controller.writes.delete(usageId)
    })
    return write
}

async function writeRecord(record: SessionUsageRecord): Promise<boolean> {
    // publish.ts pattern: no DATABASE_URL -> silently unavailable (local dev)
    const db = getDb()
    if (!db) return false

    // single DB choke point: a test-marked record is withdrawn instead of
    // written — including the row an earlier flush may have already inserted
    if (record.isTest) {
        try {
            await db.delete(sessionUsage).where(eq(sessionUsage.id, record.usageId))
            return true
        } catch {
            return false // stays dirty; retried on the next flush
        }
    }

    const row = toDbRow(record)
    try {
        await db.insert(sessionUsage)
            .values(row)
            .onConflictDoUpdate({
                target: sessionUsage.id,
                // identity fields (createdAt/taskName/appVersion/locale/
                // instructorCountry/practiceTrials/taskVersion/experimental)
                // are immutable after create; only the counters, the
                // lifecycle fields and the class result ever change
                set: {
                    startedAt: row.startedAt,
                    endedAt: row.endedAt,
                    studentCountries: row.studentCountries,
                    joinedCount: row.joinedCount,
                    startedCount: row.startedCount,
                    finishedCount: row.finishedCount,
                    excludedCount: row.excludedCount,
                    published: row.published,
                    direction: row.direction,
                    classResult: row.classResult
                }
            })
        return true
    } catch (err) {
        const controller = getController()
        const nowMs = Date.now()
        if (nowMs - controller.lastDbErrorLogAtMs > DB_ERROR_LOG_INTERVAL_MS) {
            controller.lastDbErrorLogAtMs = nowMs
            // err comes from pg/drizzle and this module never handles IPs, so
            // the log cannot contain request data
            console.warn("[USAGE_DB_ERROR] usage upsert failed (will retry)", dbErrorForLog(err))
        }
        return false
    }
}

async function flushDirtyUsage() {
    const controller = getController()
    if (controller.flushing) return
    controller.flushing = true
    try {
        if (!getDb()) return // silent no-op without DATABASE_URL; codes stay dirty and cost nothing
        for (const code of Array.from(controller.dirtyCodes)) {
            const record = usageMap.get(code)
            if (!record) {
                controller.dirtyCodes.delete(code)
                continue
            }
            const revision = controller.revisions.get(code)
            refreshClassResult(code, record)
            if (await upsertRecord(record) && isUnchangedSince(code, record, revision)) {
                controller.dirtyCodes.delete(code)
            }
        }
    } finally {
        controller.flushing = false
    }
    if (controller.dirtyCodes.size > 0 && getDb()) scheduleUsageFlush()
}

// Immediate fire-and-forget flush of one session (end/publish) — callers must
// not await this on a request path.
function flushUsageNow(sessionCode: string) {
    const record = usageMap.get(sessionCode)
    if (!record) return
    const controller = getController()
    const revision = controller.revisions.get(sessionCode)
    refreshClassResult(sessionCode, record)
    void upsertRecord(record).then((ok) => {
        if (ok && isUnchangedSince(sessionCode, record, revision)) controller.dirtyCodes.delete(sessionCode)
    })
}

// Best-effort shutdown flush, fired alongside the synchronous state-snapshot
// flush. It may not complete before the process exits — that is fine, because
// the records are inside the snapshot and initUsageStats() re-marks them
// dirty after the restart.
export function flushAllUsageBestEffort() {
    const controller = getController()
    for (const code of Array.from(usageMap.keys())) controller.dirtyCodes.add(code)
    void flushDirtyUsage()
}

// --- capture hooks (called from serverStore / API routes) ---

export function createUsageRecord(sessionCode: string, fields: {
    taskName: string
    locale: string | null
    instructorCountry: string | null
    practiceTrials: number | null
    taskVersion?: string | null
    experimental?: boolean
    classValues?: boolean
}) {
    usageMap.set(sessionCode, {
        usageId: crypto.randomUUID(),
        createdAtIso: truncateToMinuteIso(new Date()),
        startedAtIso: null,
        endedAtIso: null,
        taskName: fields.taskName,
        appVersion: packageJson.version,
        locale: fields.locale,
        instructorCountry: fields.instructorCountry,
        studentCountries: {},
        joinedCount: 0,
        startedCount: 0,
        finishedCount: 0,
        excludedCount: 0,
        published: false,
        practiceTrials: fields.practiceTrials,
        taskVersion: fields.taskVersion ?? null,
        experimental: fields.experimental === true,
        direction: null,
        classResult: null,
        ...(fields.classValues === true ? { classValues: true } : {})
    })
    // insert the row immediately when the DB is available
    markDirty(sessionCode)
    flushUsageNow(sessionCode)
}

export function recordUsageJoin(sessionCode: string, country: string | null) {
    const record = usageMap.get(sessionCode)
    if (!record) return
    record.joinedCount++
    if (country) {
        record.studentCountries[country] = (record.studentCountries[country] ?? 0) + 1
    }
    markDirty(sessionCode)
}

export function recordUsageStart(sessionCode: string) {
    const record = usageMap.get(sessionCode)
    if (!record) return
    record.startedCount++
    markDirty(sessionCode)
}

// A summary was accepted. isNewClient distinguishes a first submission from a
// latest-wins replacement; excludedDelta keeps excludedCount equal to "rows
// currently quality-excluded among the finished" without a recount.
export function recordUsageFinished(sessionCode: string, isNewClient: boolean, excludedDelta: number) {
    const record = usageMap.get(sessionCode)
    if (!record) return
    if (isNewClient) record.finishedCount++
    record.excludedCount = Math.max(0, record.excludedCount + excludedDelta)
    markDirty(sessionCode)
}

// a device took its result back (serverStore.withdrawSummary): one finisher
// less, and one excluded row less when its run was a quality exclusion
export function recordUsageWithdrawn(sessionCode: string, wasExcluded: boolean) {
    const record = usageMap.get(sessionCode)
    if (!record) return
    record.finishedCount = Math.max(0, record.finishedCount - 1)
    if (wasExcluded) record.excludedCount = Math.max(0, record.excludedCount - 1)
    markDirty(sessionCode)
}

// The last run that counts was taken back (serverStore.withdrawSummary;
// review of 2026-12, finding 03): the class values and the outcome word of
// the record rested on runs the session no longer holds. Until v0.35.1 they
// stayed, because the result source says nothing for a session without a
// counting run, and a row could read "0 finished" beside a result of five.
export function clearUsageClassResult(sessionCode: string) {
    const record = usageMap.get(sessionCode)
    if (!record) return
    record.classResult = null
    if (record.experimental === true) record.direction = null
    markDirty(sessionCode)
}

export function recordUsageSessionStarted(sessionCode: string, startedAtIso: string) {
    const record = usageMap.get(sessionCode)
    if (!record) return
    // first start wins; a reset + restart keeps the original teaching time
    if (!record.startedAtIso) {
        record.startedAtIso = truncateToMinuteIso(new Date(startedAtIso))
        markDirty(sessionCode)
    }
}

export function recordUsageSessionEnded(sessionCode: string, endedAtIso: string) {
    const record = usageMap.get(sessionCode)
    if (!record) return
    record.endedAtIso = truncateToMinuteIso(new Date(endedAtIso))
    markDirty(sessionCode)
    flushUsageNow(sessionCode)
}

export function markUsagePublished(sessionCode: string) {
    const record = usageMap.get(sessionCode)
    if (!record) return
    record.published = true
    markDirty(sessionCode)
    flushUsageNow(sessionCode)
}

// v0.34.0: the automatic entry of a session that has expired was written
// after its usage record left memory (serverStore.autoPublishAtExpiry): the
// row itself gets the mark. Best effort like every usage write.
//
// v0.36.0: behind the row's own writes. The last write of the purged session
// carries "not published"; if it landed after this mark, the mark was lost.
export async function markUsageRowPublished(usageId: string): Promise<void> {
    const db = getDb()
    if (!db) return
    await queueRowWrite(usageId, async () => {
        try {
            await db.update(sessionUsage).set({ published: true }).where(eq(sessionUsage.id, usageId))
            return true
        } catch (err) {
            console.warn("[USAGE_DB_ERROR] published mark not written", dbErrorForLog(err))
            return false
        }
    })
}

// Rehearsal: bar this session from the usage statistics for good. The flush
// choke point (upsertRecord) turns every later write into a row withdrawal.
export function markUsageTest(sessionCode: string) {
    const record = usageMap.get(sessionCode)
    if (!record) return
    record.isTest = true
    markDirty(sessionCode)
    flushUsageNow(sessionCode)
}

// Purge/expiry: the aggregate row is kept (that is the whole point), only the
// in-memory record is dropped after a final flush attempt. If the DB is
// unavailable at this moment the row's latest counters are lost — accepted
// for a best-effort statistic.
export function finalizeUsage(sessionCode: string) {
    const record = usageMap.get(sessionCode)
    if (!record) return
    // the last look at the class result: purgeSession calls this before it
    // drops the session's summaries
    refreshClassResult(sessionCode, record)
    getController().dirtyCodes.delete(sessionCode)
    getController().revisions.delete(sessionCode)
    usageMap.delete(sessionCode)
    void upsertRecord(record)
}
