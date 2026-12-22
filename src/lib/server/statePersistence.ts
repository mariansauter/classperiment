import { constants as bufferConstants } from "node:buffer"
import fs from "node:fs"
import path from "node:path"
import type { SummaryEvent } from "../apiContract"
import type { SessionMeta } from "../serverStore"
import { createAssignmentState, isAssignmentDesign, type SessionAssignmentState } from "../assignment"
import { isAutoPublishHoldRule, isAutoPublishOutcome, type AutoPublicationState, type AutoPublishHold } from "../autoPublishRules"
import { isDeviceClass, type DeviceClass } from "../deviceClass"
import { LONGEST_SESSION_LIFETIME_MS } from "../sessionLifetimes"
import { flushAllUsageBestEffort, type SessionUsageRecord } from "./usageStats"

// Snapshot/rehydrate for the in-memory session store. Production is a single
// Node process under systemd (Restart=always): without this file every live
// lecture session would vanish on a mid-class restart.
//
// Persisted globalThis state (exhaustive): sessionsMap, summariesMap,
// repeatSummariesMap, instructorTokensMap, startedMap, joinedMap,
// assignmentsMap, devicesMap, testLaneClientsMap, usageMap,
// autoPublicationsMap, autoPublishHolds, withdrawnSummariesMap. Deliberately NOT
// persisted: testSummariesMap (the dry runs themselves), aggregateCacheMap (derived cache, recomputes), socketsMap (live
// TCP handles cannot survive a process), serverBootId/serverBootAtIso (a
// rehydrated store must still present as a fresh boot to health monitors),
// cogclassPgPool/Db, the usage dirty-set/timer (initUsageStats re-marks all
// rehydrated records dirty instead), sessionOriginsMap (the salted origin
// keys of the creation brake: the salt lives only as long as the process, so
// a key would mean nothing after a restart, and no address-derived value
// goes to disk).

export interface PersistedStores {
    sessionsMap: Map<string, SessionMeta>
    summariesMap: Map<string, Map<string, SummaryEvent>>
    // repeated runs kept apart from a device's earlier run (v0.16.1)
    repeatSummariesMap: Map<string, Map<string, SummaryEvent>>
    instructorTokensMap: Map<string, string>
    startedMap: Map<string, Set<string>>
    joinedMap: Map<string, Set<string>>
    // the versions assigned per session (v0.14.0): a restart must not hand
    // the class new versions
    assignmentsMap: Map<string, SessionAssignmentState>
    // the device class per participating device (v0.15.0): a restart must
    // not turn the class's laptops into unknown devices
    devicesMap: Map<string, Record<string, DeviceClass>>
    // the ids of the test lane's devices (v0.17.11), never their test
    // summaries: a restart must not count the instructor's dry run as a
    // student who started and has not finished
    testLaneClientsMap: Map<string, Set<string>>
    usageMap: Map<string, SessionUsageRecord>
    // v0.34.0: the manage token of a session's automatic entry and what
    // became of it; a restart must not strand an entry without its token
    autoPublicationsMap: Map<string, AutoPublicationState>
    // v0.34.0: the held-back entries the evening report has yet to count
    // (time and rule only); the same array object for the whole process
    autoPublishHolds: AutoPublishHold[]
    // v0.36.0: the ids of the summaries a device took back in the session's
    // current run; a restart must not let a copy of one come back
    withdrawnSummariesMap: Map<string, Map<string, string[]>>
}

const SNAPSHOT_VERSION = 1
const SNAPSHOT_DEBOUNCE_MS = 2000
// A snapshot older than the longest session lifetime (sessionLifetimes.ts:
// 36 h for a never-started session) holds only expired sessions; start
// clean. Younger ones are restored and each session expires on its own clock.
// The file is written only when something changes, so a session prepared the
// evening before is in a snapshot that may be more than a day old.
const SNAPSHOT_MAX_AGE_MS = LONGEST_SESSION_LIFETIME_MS
const WRITE_ERROR_LOG_INTERVAL_MS = 60 * 1000

// How large the snapshot may grow (REL-5). The whole store is serialised into
// ONE string, so the hard ceiling is V8's maximum string length: 2^29 - 24 =
// 536,870,888 characters on 64-bit Node 24 (buffer.constants.MAX_STRING_LENGTH).
// Past it JSON.stringify throws and no snapshot can be written at all. The
// per-request caps alone cannot keep the store below that: 500 sessions x
// 1000 devices x 16 KB per summary (plus a kept repeat per device) is about
// 16 GB, and a joined ping may carry an id of up to 2 KB (another ~1 GB per
// set of joined, started and device ids). So the store measures what it
// writes and brakes on the measured size:
// - SOFT (64 MiB = 67,108,864 characters): no new session is created.
// - HARD (128 MiB = 134,217,728 characters, a quarter of the V8 limit): no
//   new device enters a session (new summaries are refused, new joined and
//   started pings are not counted); devices already in a session keep working.
// Memory at HARD, peak during a write: the string (128 Mi characters, 1 byte
// each, 2 if any character is outside Latin-1: up to 256 MB) + the UTF-8
// buffer of the write (128-384 MB) + the live objects (about 3-4 x the JSON,
// ~512 MB) = about 0.8-1.2 GB, inside the heap Node gives itself on the 8 GB
// server (about a quarter of the RAM, ~2 GB). Real use is far below SOFT: a
// lecture of 300 students with summaries of 1-2 KB writes about 0.6 MB, and
// 300 x the 16 KB maximum is 4.8 MB. The measurement lags the store by at
// most one write (~2 s); the gap between HARD and the V8 limit (~400 Mi
// characters) covers what can arrive in that time (nginx: 200 requests/s per
// address x 16 KB x 2 s = 6.4 MB per address). Serialising 64-128 MiB blocks
// the event loop for about a second per write, which is acceptable only
// because no real class comes near it.
export const SNAPSHOT_SOFT_LIMIT_CHARS = 64 * 1024 * 1024
export const SNAPSHOT_HARD_LIMIT_CHARS = 128 * 1024 * 1024

const DATA_DIR = path.join(process.cwd(), ".data")
const SNAPSHOT_FILE = path.join(DATA_DIR, "session-state.json")
// The snapshot holds instructor tokens and per-student summaries: readable by
// the service user only (the modes apply when the directory/file is created;
// an existing directory keeps its mode, so tighten it once on old installs).
const DATA_DIR_MODE = 0o700
const SNAPSHOT_FILE_MODE = 0o600

// Every write attempt gets its own temp file: the debounced async writer and
// the shutdown sync flush must never truncate/rename each other's file, or a
// SIGTERM landing mid-write can publish stale or interleaved state.
function snapshotTmpFile(targetCount: number): string {
    return `${SNAPSHOT_FILE}.${process.pid}.${targetCount}.tmp`
}

type PersistenceController = {
    stores: PersistedStores
    timer: NodeJS.Timeout | null
    writing: boolean
    // monotonic counters so exit-time flushes can skip an already-current
    // snapshot and a crash mid-async-write still gets a final sync pass
    mutationCount: number
    persistedCount: number
    lastWriteErrorLogAtMs: number
    // REL-5: the outcome of the writes, for /api/health and the log. A
    // failure is visible until the next good write.
    lastWriteOkAtMs: number | null
    lastWriteErrorAtMs: number | null
    // an error code or class name only (ENOSPC, EACCES, RangeError): health
    // is public, so no message and no path
    lastWriteError: string | null
    consecutiveWriteFailures: number
    // characters of the last serialised snapshot (also when the write itself
    // failed), the size the store brakes on; the V8 limit when the store no
    // longer fits into one string
    lastSerializedChars: number
}

export type SnapshotHealth = {
    // no failed write since the last good one
    ok: boolean
    lastOkAtIso: string | null
    lastErrorAtIso: string | null
    error: string | null
    consecutiveFailures: number
    chars: number
    // mutations not yet on disk
    pending: number
}

// Next.js may load this module once per route bundle, but globalThis is shared:
// the controller lives there so the process has exactly one rehydrate, one
// debounce timer and one set of exit hooks.
type GlobalWithPersistence = typeof globalThis & {
    cogclassStatePersistence?: PersistenceController
}

const globalWithPersistence = globalThis as GlobalWithPersistence

function serializeSnapshot(stores: PersistedStores): string {
    return JSON.stringify({
        version: SNAPSHOT_VERSION,
        savedAtIso: new Date().toISOString(),
        sessions: Array.from(stores.sessionsMap.entries()),
        summaries: Array.from(stores.summariesMap.entries()).map(([code, clientMap]) => [code, Array.from(clientMap.entries())]),
        // absent in snapshots from before v0.16.1, which still revive
        repeats: Array.from(stores.repeatSummariesMap.entries()).map(([code, clientMap]) => [code, Array.from(clientMap.entries())]),
        instructorTokens: Array.from(stores.instructorTokensMap.entries()),
        started: Array.from(stores.startedMap.entries()).map(([code, clients]) => [code, Array.from(clients)]),
        joined: Array.from(stores.joinedMap.entries()).map(([code, clients]) => [code, Array.from(clients)]),
        // plain JSON records; absent in snapshots from before v0.14.0, which still revive
        assignments: Array.from(stores.assignmentsMap.entries()),
        // plain JSON records; absent in snapshots from before v0.15.0, which still revive
        devices: Array.from(stores.devicesMap.entries()),
        // client ids only; absent in snapshots from before v0.17.11, which still revive
        testLane: Array.from(stores.testLaneClientsMap.entries()).map(([code, clients]) => [code, Array.from(clients)]),
        // plain JSON records; absent in pre-v0.7 snapshots, which still revive
        usage: Array.from(stores.usageMap.entries()),
        // absent in snapshots from before v0.34.0, which still revive
        autoPublications: Array.from(stores.autoPublicationsMap.entries()),
        autoPublishHolds: stores.autoPublishHolds,
        // summary ids only; absent in snapshots from before v0.36.0, which still revive
        withdrawn: Array.from(stores.withdrawnSummariesMap.entries()).map(([code, clientMap]) => [code, Array.from(clientMap.entries())])
    })
}

function pairs(value: unknown): Array<[unknown, unknown]> {
    if (!Array.isArray(value)) return []
    return value.filter((entry): entry is [unknown, unknown] => Array.isArray(entry) && entry.length === 2)
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

// An assignment state of the snapshot with its records checked: every client
// holds factor levels as strings, every open block is a list of strings.
function reviveAssignmentState(value: unknown): SessionAssignmentState | null {
    if (!isRecord(value)) return null
    const state = createAssignmentState(isAssignmentDesign(value.design) ? value.design : undefined)
    if (isRecord(value.byClient)) {
        for (const [clientId, record] of Object.entries(value.byClient)) {
            if (!isRecord(record)) continue
            state.byClient[clientId] = Object.fromEntries(Object.entries(record).filter((entry): entry is [string, string] => typeof entry[1] === "string"))
        }
    }
    if (isRecord(value.blocks)) {
        for (const [scope, block] of Object.entries(value.blocks)) {
            if (Array.isArray(block)) state.blocks[scope] = block.filter((level): level is string => typeof level === "string")
        }
    }
    return state
}

// JSON.stringify kills Map/Set; rebuild them explicitly INTO the existing
// globalThis Map objects so the serverStore module-level references stay valid.
function reviveSnapshot(raw: string, stores: PersistedStores): "restored" | "stale" | "invalid" {
    const parsed: any = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object" || parsed.version !== SNAPSHOT_VERSION) return "invalid"

    const savedAtMs = new Date(parsed.savedAtIso ?? "").getTime()
    if (!Number.isFinite(savedAtMs) || Date.now() - savedAtMs > SNAPSHOT_MAX_AGE_MS) return "stale"

    for (const [code, meta] of pairs(parsed.sessions)) {
        if (typeof code === "string" && meta && typeof meta === "object" && !Array.isArray(meta)) {
            stores.sessionsMap.set(code, meta as SessionMeta)
        }
    }
    for (const [code, clientEntries] of pairs(parsed.summaries)) {
        if (typeof code !== "string") continue
        const clientMap = new Map<string, SummaryEvent>()
        for (const [clientId, event] of pairs(clientEntries)) {
            if (typeof clientId === "string" && event && typeof event === "object") {
                clientMap.set(clientId, event as SummaryEvent)
            }
        }
        stores.summariesMap.set(code, clientMap)
    }
    for (const [code, clientEntries] of pairs(parsed.repeats)) {
        if (typeof code !== "string") continue
        const clientMap = new Map<string, SummaryEvent>()
        for (const [clientId, event] of pairs(clientEntries)) {
            if (typeof clientId === "string" && event && typeof event === "object") {
                clientMap.set(clientId, event as SummaryEvent)
            }
        }
        if (clientMap.size > 0) stores.repeatSummariesMap.set(code, clientMap)
    }
    for (const [code, token] of pairs(parsed.instructorTokens)) {
        if (typeof code === "string" && typeof token === "string") {
            stores.instructorTokensMap.set(code, token)
        }
    }
    for (const [code, clients] of pairs(parsed.started)) {
        if (typeof code === "string" && Array.isArray(clients)) {
            stores.startedMap.set(code, new Set(clients.filter((clientId): clientId is string => typeof clientId === "string")))
        }
    }
    for (const [code, clients] of pairs(parsed.joined)) {
        if (typeof code === "string" && Array.isArray(clients)) {
            stores.joinedMap.set(code, new Set(clients.filter((clientId): clientId is string => typeof clientId === "string")))
        }
    }
    for (const [code, state] of pairs(parsed.assignments)) {
        const revived = reviveAssignmentState(state)
        if (typeof code === "string" && revived) {
            stores.assignmentsMap.set(code, revived)
        }
    }
    // known device classes only, in a null-prototype record as the store keeps them
    for (const [code, record] of pairs(parsed.devices)) {
        if (typeof code !== "string" || !isRecord(record)) continue
        const devices = Object.create(null) as Record<string, DeviceClass>
        for (const [clientId, deviceClass] of Object.entries(record)) {
            if (isDeviceClass(deviceClass)) devices[clientId] = deviceClass
        }
        stores.devicesMap.set(code, devices)
    }
    for (const [code, clients] of pairs(parsed.testLane)) {
        if (typeof code !== "string" || !Array.isArray(clients)) continue
        const testLane = new Set(clients.filter((clientId): clientId is string => typeof clientId === "string"))
        if (testLane.size > 0) stores.testLaneClientsMap.set(code, testLane)
    }
    for (const [code, record] of pairs(parsed.usage)) {
        // usageId is the DB primary key: a record without it cannot be
        // upserted and is dropped rather than guessed at
        if (typeof code === "string" && record && typeof record === "object" && !Array.isArray(record)
            && typeof (record as SessionUsageRecord).usageId === "string") {
            stores.usageMap.set(code, record as SessionUsageRecord)
        }
    }
    for (const [code, state] of pairs(parsed.autoPublications)) {
        if (typeof code !== "string" || !isRecord(state) || typeof state.manageToken !== "string" || state.manageToken.length === 0) continue
        stores.autoPublicationsMap.set(code, {
            manageToken: state.manageToken,
            enabled: state.enabled !== false,
            ...(isAutoPublishOutcome(state.outcome) ? { outcome: state.outcome } : {}),
            ...(typeof state.publicationId === "string" && state.publicationId ? { publicationId: state.publicationId } : {})
        })
    }
    if (Array.isArray(parsed.autoPublishHolds)) {
        for (const hold of parsed.autoPublishHolds) {
            if (isRecord(hold) && typeof hold.atIso === "string" && isAutoPublishHoldRule(hold.rule)) {
                stores.autoPublishHolds.push({ atIso: hold.atIso, rule: hold.rule })
            }
        }
    }

    for (const [code, clientEntries] of pairs(parsed.withdrawn)) {
        if (typeof code !== "string") continue
        const clientMap = new Map<string, string[]>()
        for (const [clientId, ids] of pairs(clientEntries)) {
            if (typeof clientId !== "string" || !Array.isArray(ids)) continue
            const summaryIds = ids.filter((id): id is string => typeof id === "string" && id.length > 0 && id.length <= 100).slice(-8)
            if (summaryIds.length > 0) clientMap.set(clientId, summaryIds)
        }
        if (clientMap.size > 0) stores.withdrawnSummariesMap.set(code, clientMap)
    }

    // addSummary assumes every session has its inner summaries Map
    for (const code of Array.from(stores.sessionsMap.keys())) {
        if (!stores.summariesMap.has(code)) {
            stores.summariesMap.set(code, new Map())
        }
    }

    return "restored"
}

function rehydrateFromDisk(stores: PersistedStores) {
    try {
        // clean up temp files orphaned by a previous shutdown mid-write
        for (const entry of fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR) : []) {
            if (entry.startsWith("session-state.json.") && entry.endsWith(".tmp")) {
                try {
                    fs.unlinkSync(path.join(DATA_DIR, entry))
                } catch {}
            }
        }
        if (!fs.existsSync(SNAPSHOT_FILE)) return
        const raw = fs.readFileSync(SNAPSHOT_FILE, "utf8")
        const outcome = reviveSnapshot(raw, stores)
        if (outcome === "restored") {
            const controller = globalWithPersistence.cogclassStatePersistence
            if (controller) controller.lastSerializedChars = raw.length
            console.log(`[STATE_REHYDRATED] ${stores.sessionsMap.size} session(s) restored from snapshot`)
        } else {
            console.warn(`[STATE_SNAPSHOT_IGNORED] snapshot ${outcome} — starting with an empty session store`)
        }
    } catch (error) {
        // A corrupt/unreadable snapshot must never take the server down at boot
        console.warn("[STATE_SNAPSHOT_IGNORED] unreadable snapshot — starting with an empty session store", error)
    }
}

function scheduleSnapshotWrite(controller: PersistenceController) {
    if (controller.timer) return
    controller.timer = setTimeout(() => {
        controller.timer = null
        void writeSnapshotAsync(controller)
    }, SNAPSHOT_DEBOUNCE_MS)
    // never keep the event loop alive just for a pending snapshot
    controller.timer.unref?.()
}

// The store as one string, its size recorded for the brakes above. A store
// past V8's string limit throws a RangeError here: it then counts as full.
function serializeMeasured(controller: PersistenceController): string {
    try {
        const raw = serializeSnapshot(controller.stores)
        controller.lastSerializedChars = raw.length
        return raw
    } catch (error) {
        if (error instanceof RangeError) controller.lastSerializedChars = bufferConstants.MAX_STRING_LENGTH
        throw error
    }
}

function recordWriteOk(controller: PersistenceController) {
    if (controller.consecutiveWriteFailures > 0) {
        console.log(`[STATE_SNAPSHOT_WRITE_RECOVERED] after ${controller.consecutiveWriteFailures} failed write(s)`)
    }
    controller.lastWriteOkAtMs = Date.now()
    controller.consecutiveWriteFailures = 0
}

// Every failure is kept for /api/health; the log line names the time of the
// last good write, at most once a minute (the first failure always logs)
function recordWriteFailure(controller: PersistenceController, error: unknown) {
    const nowMs = Date.now()
    const code = typeof (error as NodeJS.ErrnoException)?.code === "string"
        ? (error as NodeJS.ErrnoException).code!
        : error instanceof Error ? error.name : "unknown"
    controller.lastWriteErrorAtMs = nowMs
    controller.lastWriteError = code.slice(0, 40)
    controller.consecutiveWriteFailures++
    if (controller.consecutiveWriteFailures === 1 || nowMs - controller.lastWriteErrorLogAtMs > WRITE_ERROR_LOG_INTERVAL_MS) {
        controller.lastWriteErrorLogAtMs = nowMs
        const lastOk = controller.lastWriteOkAtMs === null ? "none since boot" : new Date(controller.lastWriteOkAtMs).toISOString()
        console.warn(`[STATE_SNAPSHOT_WRITE_FAILED] ${code} (failure ${controller.consecutiveWriteFailures} in a row, last good write: ${lastOk})`, error)
    }
}

// Fire-and-forget: request handlers only bump a counter, the actual write is
// debounced and async so snapshotting never blocks a request.
async function writeSnapshotAsync(controller: PersistenceController) {
    if (controller.writing) return
    controller.writing = true
    const targetCount = controller.mutationCount
    const tmpFile = snapshotTmpFile(targetCount)
    try {
        const raw = serializeMeasured(controller)
        await fs.promises.mkdir(DATA_DIR, { recursive: true, mode: DATA_DIR_MODE })
        // atomic replace: temp file + rename, readers never see a half-write
        await fs.promises.writeFile(tmpFile, raw, { encoding: "utf8", mode: SNAPSHOT_FILE_MODE })
        if (controller.persistedCount >= targetCount) {
            // a shutdown flush already persisted newer state while this write
            // was in flight — renaming now would clobber it with older data
            await fs.promises.unlink(tmpFile).catch(() => {})
        } else {
            await fs.promises.rename(tmpFile, SNAPSHOT_FILE)
            controller.persistedCount = Math.max(controller.persistedCount, targetCount)
        }
        recordWriteOk(controller)
    } catch (error) {
        recordWriteFailure(controller, error)
        // a half-written temp file of this attempt must not linger
        await fs.promises.unlink(tmpFile).catch(() => {})
    } finally {
        controller.writing = false
    }
    if (controller.mutationCount > controller.persistedCount) {
        scheduleSnapshotWrite(controller)
    }
}

// Called by every serverStore mutation; coalesces bursts (300 students
// submitting at once) into one write ~2s later.
export function scheduleStateSnapshot() {
    const controller = globalWithPersistence.cogclassStatePersistence
    if (!controller) return
    controller.mutationCount++
    scheduleSnapshotWrite(controller)
}

// Synchronous flush for process shutdown; only sync fs calls are allowed in
// 'exit' handlers. No-op when the snapshot is already current.
export function flushStateSnapshotSync() {
    const controller = globalWithPersistence.cogclassStatePersistence
    if (!controller || controller.mutationCount === controller.persistedCount) return
    // Best-effort async usage-stats flush alongside the snapshot flush: on
    // SIGTERM it usually completes before exit; if not, the snapshot below
    // carries the records and initUsageStats() re-flushes them after reboot.
    try { flushAllUsageBestEffort() } catch {}
    const tmpFile = snapshotTmpFile(controller.mutationCount)
    try {
        const raw = serializeMeasured(controller)
        fs.mkdirSync(DATA_DIR, { recursive: true, mode: DATA_DIR_MODE })
        fs.writeFileSync(tmpFile, raw, { encoding: "utf8", mode: SNAPSHOT_FILE_MODE })
        fs.renameSync(tmpFile, SNAPSHOT_FILE)
        controller.persistedCount = controller.mutationCount
        recordWriteOk(controller)
    } catch (error) {
        // a shutdown flush logs every failure: it is the last chance
        controller.lastWriteErrorLogAtMs = 0
        recordWriteFailure(controller, error)
        try { fs.unlinkSync(tmpFile) } catch {}
    }
}

// For /api/health (REL-5): whether the restart safety net works right now
export function getSnapshotHealth(): SnapshotHealth {
    const controller = globalWithPersistence.cogclassStatePersistence
    if (!controller) {
        return { ok: true, lastOkAtIso: null, lastErrorAtIso: null, error: null, consecutiveFailures: 0, chars: 0, pending: 0 }
    }
    return {
        ok: controller.consecutiveWriteFailures === 0,
        lastOkAtIso: controller.lastWriteOkAtMs === null ? null : new Date(controller.lastWriteOkAtMs).toISOString(),
        lastErrorAtIso: controller.lastWriteErrorAtMs === null ? null : new Date(controller.lastWriteErrorAtMs).toISOString(),
        error: controller.lastWriteError,
        consecutiveFailures: controller.consecutiveWriteFailures,
        chars: controller.lastSerializedChars,
        pending: Math.max(0, controller.mutationCount - controller.persistedCount)
    }
}

// The measured snapshot size against the brakes above (REL-5)
export function isSnapshotOverLimit(limit: "soft" | "hard"): boolean {
    const controller = globalWithPersistence.cogclassStatePersistence
    if (!controller) return false
    return controller.lastSerializedChars >= (limit === "soft" ? SNAPSHOT_SOFT_LIMIT_CHARS : SNAPSHOT_HARD_LIMIT_CHARS)
}

function registerExitFlush() {
    const flushAndMaybeExit = (signal: "SIGTERM" | "SIGINT") => {
        flushStateSnapshotSync()
        // Next.js installs its own signal handlers that exit the process; only
        // exit ourselves when nobody else will, so systemd stop never hangs.
        if (process.listenerCount(signal) === 1) {
            process.exit(signal === "SIGINT" ? 130 : 143)
        }
    }
    process.on("SIGTERM", () => flushAndMaybeExit("SIGTERM"))
    process.on("SIGINT", () => flushAndMaybeExit("SIGINT"))
    process.once("beforeExit", flushStateSnapshotSync)
    // 'exit' also covers process.exit() from Next's own shutdown path
    process.once("exit", flushStateSnapshotSync)
}

// Hooked exactly where the serverStore globalThis singleton is initialized:
// the first store access after boot rehydrates, later module instances no-op.
export function initStatePersistence(stores: PersistedStores) {
    if (globalWithPersistence.cogclassStatePersistence) return
    globalWithPersistence.cogclassStatePersistence = {
        stores,
        timer: null,
        writing: false,
        mutationCount: 0,
        persistedCount: 0,
        lastWriteErrorLogAtMs: 0,
        lastWriteOkAtMs: null,
        lastWriteErrorAtMs: null,
        lastWriteError: null,
        consecutiveWriteFailures: 0,
        lastSerializedChars: 0
    }
    rehydrateFromDisk(stores)
    registerExitFlush()
}
