import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after, mock } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import type { AutoPublishInput, AutoPublishResult } from "../src/lib/server/publish"
import { encodeWebSocketFrame } from "../src/lib/server/wsFrame"
import { getTaskDefinition, taskVersionForConfig } from "../src/lib/tasks/taskMetadata"

// v0.36.0, the session store's side of the code review of 2026-12:
// 02 a summary that was taken back does not come back,
// 03 the last withdrawal clears the class values of the usage record,
// 04 what the dashboard said at the end stands at expiry,
// 05 two ends of one session write one entry,
// 06 "Do not publish" during the write wins,
// 12 a purged session's dashboards are closed, a dashboard that does not
//    read is dropped, and frames arrive in pieces.
//
// Isolation as in serverStoreReset.test.ts: the store is loaded from a fresh
// temporary directory, without a database.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-review-store-test-"))
process.chdir(tempDir)
delete process.env.DATABASE_URL

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { serverStore } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { usageMap } = require("../src/lib/server/usageStats") as typeof import("../src/lib/server/usageStats")
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { attachDashboardConnection } = require("../src/lib/server/dashboardConnection") as typeof import("../src/lib/server/dashboardConnection")

type TimerHolder = { timer: NodeJS.Timeout | null }
const globalWithStore = globalThis as typeof globalThis & {
    cogclassStatePersistence?: TimerHolder
    cogclassUsageController?: TimerHolder
    autoPublisher?: (input: AutoPublishInput) => Promise<AutoPublishResult>
    autoRetractor?: (manageToken: string) => Promise<boolean>
}

process.on("exit", () => {
    try {
        process.chdir(originalCwd)
        fs.rmSync(tempDir, { recursive: true, force: true })
    } catch {
        // best effort: a leftover lives in the OS temp directory
    }
})

after(() => {
    delete globalWithStore.autoPublisher
    delete globalWithStore.autoRetractor
    for (const controller of [globalWithStore.cogclassStatePersistence, globalWithStore.cogclassUsageController]) {
        if (controller?.timer) {
            clearTimeout(controller.timer)
            controller.timer = null
        }
    }
})

// The database write of an automatic entry, held open until the test answers it
type PendingWrite = { input: AutoPublishInput; answer: (result: AutoPublishResult) => void }
const pendingWrites: PendingWrite[] = []
globalWithStore.autoPublisher = (input) => new Promise<AutoPublishResult>((resolve) => {
    pendingWrites.push({ input, answer: resolve })
})
const takenBack: string[] = []
globalWithStore.autoRetractor = async (manageToken) => {
    takenBack.push(manageToken)
    return true
}

const TASK = "stroop_short"
const definition = getTaskDefinition(TASK)!
const TASK_VERSION = taskVersionForConfig(definition, definition.defaultConfig)!
const HOUR = 60 * 60 * 1000

function createSession(code: string, options: { autoPublish?: boolean; running?: boolean } = {}) {
    serverStore.createSession(code, {
        taskName: TASK,
        taskVersion: TASK_VERSION,
        config: { ...(definition.defaultConfig as Record<string, unknown>) },
        autoPublish: options.autoPublish ?? false,
        usage: { locale: "en", instructorCountry: "DE" }
    })
    if (options.running !== false) serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

let serial = 0
function summary(sessionCode: string, clientId: string, summaryId?: string): SummaryEvent {
    serial += 1
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: summaryId ?? `summary-${clientId}-${serial}`,
        taskName: TASK,
        taskVersion: TASK_VERSION,
        summary: {
            trials: 24, medCongruent: 520, medIncongruent: 580 + (serial % 7),
            stroopEffect: 60 + (serial % 7), errCongruent: "2.0", errIncongruent: "4.0",
            suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false
        },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: `review-store-test-${clientId}`, viewportWidth: 1280 + (serial % 5), viewportHeight: 800 },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date().toISOString()
    } as unknown as SummaryEvent
}

function fill(code: string, count: number, prefix = "client") {
    for (let index = 0; index < count; index++) {
        assert.equal(serverStore.addSummary(summary(code, `${prefix}-${index}`)), true)
    }
}

const endSession = (code: string) => serverStore.updateSessionState(code, { status: "ended", endedAtIso: new Date().toISOString() })
const clientsOf = (code: string) => serverStore.getSummaries(code).map((event) => event.clientId).sort()
const tick = () => new Promise<void>((resolve) => setImmediate(resolve))

// --- finding 02 ------------------------------------------------------------

test("02: a summary that was taken back is refused when it arrives again, and a new one is accepted", () => {
    createSession("RVWAA2")
    const first = summary("RVWAA2", "device-a", "summary-first")
    assert.deepEqual(serverStore.ingestSummary(first), { ok: true })
    assert.equal(serverStore.withdrawSummary("RVWAA2", "device-a", { runId: serverStore.getSession("RVWAA2")?.runId, summaryId: "summary-first" }), true)
    assert.deepEqual(clientsOf("RVWAA2"), [])

    // the copy that was on its way, a second tab, a retry: the same id
    assert.deepEqual(serverStore.ingestSummary(summary("RVWAA2", "device-a", "summary-first")), { ok: false, reason: "withdrawn" })
    assert.deepEqual(clientsOf("RVWAA2"), [])
    assert.equal(usageMap.get("RVWAA2")?.finishedCount, 0)
    // another device with the same id is not this device's withdrawal
    assert.deepEqual(serverStore.ingestSummary(summary("RVWAA2", "device-b", "summary-first")), { ok: true })

    // sharing again: the page sends the result under a new id
    assert.deepEqual(serverStore.ingestSummary(summary("RVWAA2", "device-a", "summary-second")), { ok: true })
    assert.deepEqual(clientsOf("RVWAA2"), ["device-a", "device-b"])
})

test("02: a withdrawal that arrives before its summary still keeps the summary out", () => {
    createSession("RVWBB3")
    // nothing is stored yet: the answer is "nothing stored", the id is remembered
    assert.equal(serverStore.withdrawSummary("RVWBB3", "device-a", { summaryId: "summary-late" }), false)
    assert.deepEqual(serverStore.ingestSummary(summary("RVWBB3", "device-a", "summary-late")), { ok: false, reason: "withdrawn" })
    assert.deepEqual(clientsOf("RVWBB3"), [])
})

test("02: a withdrawal of the run before a reset deletes nothing of the new run", () => {
    createSession("RVWCC4")
    const oldRun = serverStore.getSession("RVWCC4")?.runId
    assert.equal(serverStore.addSummary(summary("RVWCC4", "device-a", "summary-old")), true)
    serverStore.resetSession("RVWCC4")
    serverStore.updateSessionState("RVWCC4", { status: "running", startedAtIso: new Date().toISOString() })
    const newRun = serverStore.getSession("RVWCC4")?.runId
    assert.ok(oldRun && newRun && oldRun !== newRun)
    assert.equal(serverStore.addSummary(summary("RVWCC4", "device-a", "summary-new")), true)

    // the request names the run it was made in
    assert.equal(serverStore.withdrawSummary("RVWCC4", "device-a", { runId: oldRun, summaryId: "summary-old" }), false)
    assert.deepEqual(clientsOf("RVWCC4"), ["device-a"])
    // and it leaves no mark against the new run's summary
    assert.deepEqual(serverStore.ingestSummary(summary("RVWCC4", "device-a", "summary-new")), { ok: true })

    // the same request for the current run works; a page from before v0.36.0 names no run and is taken at its word
    assert.equal(serverStore.withdrawSummary("RVWCC4", "device-a", { runId: newRun }), true)
    assert.equal(serverStore.addSummary(summary("RVWCC4", "device-b", "summary-b")), true)
    assert.equal(serverStore.withdrawSummary("RVWCC4", "device-b"), true)
    assert.deepEqual(clientsOf("RVWCC4"), [])
})

test("02: a reset forgets the ids, a repeat and a test run are remembered with the run, and the list stays short", () => {
    createSession("RVWDD5")
    assert.equal(serverStore.addSummary(summary("RVWDD5", "device-a", "summary-run")), true)
    assert.equal(serverStore.addSummary({ ...summary("RVWDD5", "device-a", "summary-repeat"), summary: { ...summary("RVWDD5", "device-a").summary, repeat: true } } as SummaryEvent), true)
    assert.equal(serverStore.getRepeatSummaries("RVWDD5").length, 1)
    assert.equal(serverStore.withdrawSummary("RVWDD5", "device-a"), true)
    for (const id of ["summary-run", "summary-repeat"]) {
        assert.deepEqual(serverStore.ingestSummary(summary("RVWDD5", "device-a", id)), { ok: false, reason: "withdrawn" }, id)
    }

    // many requests of one device keep the last eight ids
    for (let index = 0; index < 12; index++) serverStore.withdrawSummary("RVWDD5", "device-c", { summaryId: `summary-c-${index}` })
    assert.deepEqual(serverStore.ingestSummary(summary("RVWDD5", "device-c", "summary-c-11")), { ok: false, reason: "withdrawn" })
    assert.deepEqual(serverStore.ingestSummary(summary("RVWDD5", "device-c", "summary-c-0")), { ok: true })
    // an id that is no id leaves no mark
    assert.equal(serverStore.withdrawSummary("RVWDD5", "device-d", { summaryId: "x".repeat(101) }), false)
    assert.equal(serverStore.withdrawSummary("RVWDD5", "device-d", { summaryId: 7 }), false)

    serverStore.resetSession("RVWDD5")
    serverStore.updateSessionState("RVWDD5", { status: "running", startedAtIso: new Date().toISOString() })
    // the old run's summaries are refused by their run id now, not by the list
    assert.deepEqual(serverStore.ingestSummary(summary("RVWDD5", "device-a", "summary-run")), { ok: true })
})

test("02: the ids survive a restart in the snapshot and go with the session", () => {
    createSession("RVWEE6")
    assert.equal(serverStore.addSummary(summary("RVWEE6", "device-a", "summary-kept")), true)
    assert.equal(serverStore.withdrawSummary("RVWEE6", "device-a"), true)

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { flushStateSnapshotSync } = require("../src/lib/server/statePersistence") as typeof import("../src/lib/server/statePersistence")
    flushStateSnapshotSync()
    const snapshot = JSON.parse(fs.readFileSync(path.join(process.cwd(), ".data", "session-state.json"), "utf8")) as { withdrawn: Array<[string, Array<[string, string[]]>]> }
    const kept = new Map(snapshot.withdrawn)
    assert.deepEqual(kept.get("RVWEE6"), [["device-a", ["summary-kept"]]])

    serverStore.purgeSession("RVWEE6")
    flushStateSnapshotSync()
    const after = JSON.parse(fs.readFileSync(path.join(process.cwd(), ".data", "session-state.json"), "utf8")) as { withdrawn: Array<[string, unknown]> }
    assert.equal(new Map(after.withdrawn).has("RVWEE6"), false)

    // reviving: a snapshot from before v0.36.0 has no such key, and a broken one is skipped
    const persistence = fs.readFileSync(path.join(originalCwd, "src/lib/server/statePersistence.ts"), "utf8")
    assert.match(persistence, /for \(const \[code, clientEntries\] of pairs\(parsed\.withdrawn\)\)/)
    assert.match(persistence, /\.slice\(-8\)/)
})

// --- finding 03 ------------------------------------------------------------

test("03: when the last run that counts is taken back, the usage record loses its class values", () => {
    createSession("RVWFF7")
    fill("RVWFF7", 6)
    endSession("RVWFF7")
    const record = usageMap.get("RVWFF7")
    assert.ok(record)
    assert.ok(record.classResult, "six persons give class values")
    assert.equal(record.finishedCount, 6)

    for (let index = 0; index < 5; index++) assert.equal(serverStore.withdrawSummary("RVWFF7", `client-${index}`), true)
    // one run is left: the values go with the next write (below five persons), not here
    assert.equal(record.finishedCount, 1)
    assert.equal(serverStore.withdrawSummary("RVWFF7", "client-5"), true)
    assert.equal(record.finishedCount, 0)
    assert.equal(usageMap.get("RVWFF7")?.classResult, null)
    assert.equal(usageMap.get("RVWFF7")?.direction, null)
})

test("03: a reset still keeps the values of the run before it, and a rehearsal's withdrawal changes nothing", () => {
    createSession("RVWGG8")
    fill("RVWGG8", 6)
    endSession("RVWGG8")
    const record = usageMap.get("RVWGG8")
    assert.ok(record?.classResult)
    serverStore.resetSession("RVWGG8")
    serverStore.updateSessionState("RVWGG8", { status: "running", startedAtIso: new Date().toISOString() })
    // a test run arrives and is taken back: no stored run of the class was removed
    assert.equal(serverStore.addSummary({ ...summary("RVWGG8", "device-t"), isTest: true } as SummaryEvent), true)
    assert.equal(serverStore.withdrawSummary("RVWGG8", "device-t"), true)
    assert.ok(usageMap.get("RVWGG8")?.classResult, "the earlier run's values stay")
})

// --- finding 04 ------------------------------------------------------------

test("04: a class the dashboard called too small is not published at expiry, however many results arrive after the end", async (t) => {
    mock.timers.enable({ apis: ["Date"], now: Date.now() })
    t.after(() => mock.timers.reset())

    createSession("RVWHH9", { autoPublish: true })
    fill("RVWHH9", 9)
    endSession("RVWHH9")
    const before = pendingWrites.length
    assert.equal(await serverStore.autoPublishAtEnd("RVWHH9"), "too_few")
    assert.equal(pendingWrites.length, before)

    // the tenth and eleventh result arrive in the ten minutes after the end
    mock.timers.tick(60 * 1000)
    fill("RVWHH9", 2, "late")
    assert.equal(serverStore.getAggregates("RVWHH9")?.participantCount, 11)

    mock.timers.tick(12 * HOUR + 1)
    serverStore.sweepExpiredSessions()
    assert.equal(serverStore.getSession("RVWHH9") ?? null, null)
    assert.equal(pendingWrites.length, before, "no entry is written behind the lecturer's back")
})

test("04: a database failure at the end is an answer too, and a session nobody ended is still published at expiry", async (t) => {
    mock.timers.enable({ apis: ["Date"], now: Date.now() })
    t.after(() => mock.timers.reset())

    createSession("RVWJJ2", { autoPublish: true })
    fill("RVWJJ2", 10)
    endSession("RVWJJ2")
    const ending = serverStore.autoPublishAtEnd("RVWJJ2")
    const failed = pendingWrites.pop()
    assert.ok(failed)
    failed.answer({ ok: false, code: "db_error" })
    assert.equal(await ending, "unavailable")

    createSession("RVWKK3", { autoPublish: true })
    fill("RVWKK3", 10)
    const neverEndedToken = serverStore.getAutoPublication("RVWKK3")?.manageToken
    const failedToken = failed.input.manageToken

    const before = pendingWrites.length
    mock.timers.tick(24 * HOUR + 1)
    serverStore.sweepExpiredSessions()
    assert.equal(serverStore.getSession("RVWJJ2") ?? null, null)
    assert.equal(serverStore.getSession("RVWKK3") ?? null, null)
    const atExpiry = pendingWrites.slice(before).map((write) => write.input.manageToken)
    assert.deepEqual(atExpiry, [neverEndedToken])
    assert.equal(atExpiry.includes(failedToken), false)
    for (const write of pendingWrites.splice(before)) write.answer({ ok: true, id: "entry-expiry", updated: false })
    await tick()
})

test("04: after a reset the new run is decided afresh, also at expiry", async (t) => {
    mock.timers.enable({ apis: ["Date"], now: Date.now() })
    t.after(() => mock.timers.reset())

    createSession("RVWLL4", { autoPublish: true })
    fill("RVWLL4", 3)
    endSession("RVWLL4")
    assert.equal(await serverStore.autoPublishAtEnd("RVWLL4"), "too_few")
    serverStore.resetSession("RVWLL4")
    serverStore.updateSessionState("RVWLL4", { status: "running", startedAtIso: new Date().toISOString() })
    fill("RVWLL4", 10, "second")
    const token = serverStore.getAutoPublication("RVWLL4")?.manageToken

    const before = pendingWrites.length
    mock.timers.tick(24 * HOUR + 1)
    serverStore.sweepExpiredSessions()
    assert.deepEqual(pendingWrites.slice(before).map((write) => write.input.manageToken), [token])
    for (const write of pendingWrites.splice(before)) write.answer({ ok: true, id: "entry-second-run", updated: false })
    await tick()
})

// --- finding 05 ------------------------------------------------------------

test("05: two ends of one session at the same moment write one entry and report the same outcome", async () => {
    createSession("RVWMM5", { autoPublish: true })
    fill("RVWMM5", 10)
    endSession("RVWMM5")
    const before = pendingWrites.length
    const first = serverStore.autoPublishAtEnd("RVWMM5")
    const second = serverStore.autoPublishAtEnd("RVWMM5")
    await tick()
    assert.equal(pendingWrites.length, before + 1, "the second End waits for the first one's write")
    pendingWrites.pop()!.answer({ ok: true, id: "entry-once", updated: false })
    assert.deepEqual(await Promise.all([first, second]), ["published", "published"])
    assert.equal(serverStore.getAutoPublication("RVWMM5")?.publicationId, "entry-once")

    // a later End (the dashboard's button again) finds the entry standing and writes it again as before
    const third = serverStore.autoPublishAtEnd("RVWMM5")
    await tick()
    assert.equal(pendingWrites.length, before + 1)
    pendingWrites.pop()!.answer({ ok: true, id: "entry-once", updated: true })
    assert.equal(await third, "published")
})

// --- finding 06 ------------------------------------------------------------

test("06: \"Do not publish\" while the entry is on its way: the entry is taken back and the dashboard never reads published", async () => {
    createSession("RVWNN6", { autoPublish: true })
    fill("RVWNN6", 10)
    endSession("RVWNN6")
    const token = serverStore.getAutoPublication("RVWNN6")?.manageToken
    assert.ok(token)
    const ending = serverStore.autoPublishAtEnd("RVWNN6")
    await tick()
    const write = pendingWrites.pop()
    assert.ok(write)

    // the lecturer's word arrives before the database answers
    serverStore.closeAutoPublication("RVWNN6")
    const retractedBefore = takenBack.length
    write.answer({ ok: true, id: "entry-too-late", updated: false })
    assert.equal(await ending, null)

    assert.deepEqual(takenBack.slice(retractedBefore), [token])
    const state = serverStore.getAutoPublication("RVWNN6")
    assert.equal(state?.enabled, false)
    assert.equal(state?.outcome, undefined)
    assert.equal(state?.publicationId, undefined)
    assert.equal(usageMap.get("RVWNN6")?.published, false)
    assert.equal(serverStore.getAggregates("RVWNN6")?.autoPublication?.outcome ?? null, null)
})

test("06: a write that failed needs no taking back, and an undisturbed end is published as before", async () => {
    createSession("RVWPP7", { autoPublish: true })
    fill("RVWPP7", 10)
    endSession("RVWPP7")
    const ending = serverStore.autoPublishAtEnd("RVWPP7")
    await tick()
    serverStore.closeAutoPublication("RVWPP7")
    const retractedBefore = takenBack.length
    pendingWrites.pop()!.answer({ ok: false, code: "db_error" })
    assert.equal(await ending, null)
    assert.equal(takenBack.length, retractedBefore)
    assert.equal(serverStore.getAutoPublication("RVWPP7")?.outcome, undefined)

    createSession("RVWQQ8", { autoPublish: true })
    fill("RVWQQ8", 10)
    endSession("RVWQQ8")
    const undisturbed = serverStore.autoPublishAtEnd("RVWQQ8")
    await tick()
    pendingWrites.pop()!.answer({ ok: true, id: "entry-fine", updated: false })
    assert.equal(await undisturbed, "published")
    assert.equal(takenBack.length, retractedBefore)
    assert.equal(usageMap.get("RVWQQ8")?.published, true)
})

// --- finding 12 ------------------------------------------------------------

// a client frame as a browser sends it: masked
function clientFrame(text: string, opcode = 0x1): Buffer {
    const payload = Buffer.from(text, "utf8")
    const mask = Buffer.from([0x12, 0x34, 0x56, 0x78])
    const header = payload.length <= 125
        ? Buffer.from([0x80 | opcode, 0x80 | payload.length])
        : Buffer.from([0x80 | opcode, 0x80 | 126, payload.length >> 8, payload.length & 0xff])
    const masked = Buffer.alloc(payload.length)
    for (let index = 0; index < payload.length; index++) masked[index] = payload[index] ^ mask[index % 4]
    return Buffer.concat([header, mask, masked])
}

// what the upgrade handler hands over: a socket with listeners
function fakeSocket(options: { writableLength?: number } = {}) {
    const listeners = new Map<string, Array<(chunk: Buffer) => void>>()
    const state = { written: [] as Buffer[], ended: [] as Array<Buffer | undefined>, destroyed: 0 }
    const socket = {
        writableLength: options.writableLength ?? 0,
        write: (frame: Buffer | string | Uint8Array) => { state.written.push(Buffer.from(frame as Uint8Array)) },
        end: (frame?: Buffer) => { state.ended.push(frame) },
        destroy: () => { state.destroyed += 1 },
        on: (event: string, listener: (chunk: Buffer) => void) => { listeners.set(event, [...(listeners.get(event) ?? []), listener]) }
    }
    const emit = (event: string, chunk?: Buffer) => { for (const listener of listeners.get(event) ?? []) listener(chunk as Buffer) }
    return { socket, state, emit }
}

const subscribe = (sessionCode: string, clientId: string) => JSON.stringify({ type: "subscribe", sessionCode, clientId, instructorToken: null })

test("12: a subscription that arrives in two pieces is one subscription, and two in one piece are two", () => {
    createSession("RVWRR9")
    createSession("RVWSS2")
    const { socket, state, emit } = fakeSocket()
    attachDashboardConnection(socket)

    const frame = clientFrame(subscribe("RVWRR9", "dash-1"))
    emit("data", frame.subarray(0, 9))
    assert.equal(state.written.length, 0, "half a frame is no message")
    emit("data", frame.subarray(9))
    assert.equal(state.written.length, 1, "the whole frame subscribes and gets the session's state")
    assert.match(state.written[0].toString("utf8"), /"sessionCode":"RVWRR9"/)

    emit("data", Buffer.concat([clientFrame(subscribe("RVWSS2", "dash-1")), clientFrame(subscribe("RVWRR9", "dash-1"))]))
    const pushed = state.written.map((buffer) => buffer.toString("utf8"))
    assert.equal(pushed.filter((text) => text.includes("\"sessionCode\":\"RVWSS2\"")).length, 1)
    assert.equal(state.destroyed, 0)

    // the connection ends: both subscriptions go
    emit("close")
    const before = state.written.length
    serverStore.broadcastMetaUpdate("RVWRR9")
    serverStore.broadcastMetaUpdate("RVWSS2")
    assert.equal(state.written.length, before)
})

test("12: bytes behind the upgrade request are read, a ping is answered, a close is answered and ends the connection", () => {
    createSession("RVWTT3")
    const { socket, state, emit } = fakeSocket()
    attachDashboardConnection(socket, clientFrame(subscribe("RVWTT3", "dash-head")))
    assert.equal(state.written.length, 1)

    emit("data", clientFrame("hi", 0x9))
    assert.deepEqual(Array.from(state.written[1]), [0x8a, 2, 0x68, 0x69])

    emit("data", clientFrame("", 0x8))
    assert.deepEqual(state.ended.map((frame) => Array.from(frame ?? [])), [[0x88, 0x00]])
    // nothing is handled after the close, and the subscription is gone
    emit("data", clientFrame(subscribe("RVWTT3", "dash-head")))
    const before = state.written.length
    serverStore.broadcastMetaUpdate("RVWTT3")
    assert.equal(state.written.length, before)
})

test("12: a frame that claims more than a subscription ever needs drops the connection without allocating it", () => {
    createSession("RVWUU4")
    for (const header of [
        // 64-bit length: 200 MB
        Buffer.from([0x81, 0xff, 0, 0, 0, 0, 0x0b, 0xeb, 0xc2, 0x00, 1, 2, 3, 4]),
        // 16-bit length: 5000 bytes
        Buffer.from([0x81, 0xfe, 0x13, 0x88, 1, 2, 3, 4]),
        // not masked
        Buffer.from([0x81, 0x02, 0x68, 0x69])
    ]) {
        const { socket, state, emit } = fakeSocket()
        attachDashboardConnection(socket)
        emit("data", clientFrame(subscribe("RVWUU4", "dash-big")))
        const startedAt = process.hrtime.bigint()
        const heapBefore = process.memoryUsage().arrayBuffers
        emit("data", header)
        const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6
        assert.equal(state.destroyed, 1)
        assert.ok(elapsedMs < 100, `handled in ${elapsedMs} ms`)
        assert.ok(process.memoryUsage().arrayBuffers - heapBefore < 1024 * 1024)
        // the dropped connection's subscription is gone, and later bytes are ignored
        const before = state.written.length
        emit("data", clientFrame(subscribe("RVWUU4", "dash-big")))
        serverStore.broadcastMetaUpdate("RVWUU4")
        assert.equal(state.written.length, before)
    }
})

test("12: malformed JSON and a split message are ignored without dropping the connection", () => {
    createSession("RVWVV5")
    const { socket, state, emit } = fakeSocket()
    attachDashboardConnection(socket)
    emit("data", clientFrame("{not json"))
    // a text frame without the FIN bit: a piece of a longer message
    const piece = clientFrame(subscribe("RVWVV5", "dash-split"))
    piece[0] = 0x01
    emit("data", piece)
    assert.equal(state.written.length, 0)
    assert.equal(state.destroyed, 0)
    emit("data", clientFrame(subscribe("RVWVV5", "dash-split")))
    assert.equal(state.written.length, 1)
})

test("12: purging a session ends its dashboards' connections", () => {
    createSession("RVWWW6")
    const { socket, state } = fakeSocket()
    assert.equal(serverStore.addSocket("RVWWW6", "dash-1", socket, true), true)
    // a stand-in that only knows close() (the older test doubles) is closed too
    let closed = 0
    assert.equal(serverStore.addSocket("RVWWW6", "dash-2", { write: () => {}, close: () => { closed += 1 } }, false), true)
    serverStore.purgeSession("RVWWW6")
    assert.equal(state.ended.length, 1, "what was written is still sent, then the connection ends")
    assert.equal(state.destroyed, 0)
    assert.equal(closed, 1)
    // the last frame told the dashboard that the session is gone
    assert.match(state.written[state.written.length - 1].toString("utf8"), /"payload":null/)
})

test("12: a dashboard that no longer reads is dropped instead of filling the process", () => {
    createSession("RVWXX7")
    const stuck = fakeSocket({ writableLength: 5 * 1024 * 1024 })
    const healthy = fakeSocket()
    assert.equal(serverStore.addSocket("RVWXX7", "dash-stuck", stuck.socket, true), true)
    assert.equal(serverStore.addSocket("RVWXX7", "dash-ok", healthy.socket, true), true)
    serverStore.pushAggregateUpdate("RVWXX7", serverStore.getAggregates("RVWXX7") as never)
    assert.equal(stuck.state.destroyed, 1)
    assert.equal(stuck.state.written.length, 0)
    assert.equal(healthy.state.written.length, 1)
    // gone from the session: the next push does not try it again
    serverStore.pushAggregateUpdate("RVWXX7", serverStore.getAggregates("RVWXX7") as never)
    assert.equal(stuck.state.destroyed, 1)
    assert.equal(healthy.state.written.length, 2)
    // the frame a healthy dashboard gets is an ordinary server frame
    assert.equal(healthy.state.written[0][0], encodeWebSocketFrame("x")[0])
})
