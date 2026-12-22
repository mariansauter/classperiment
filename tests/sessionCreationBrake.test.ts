import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"

// SEC-1 / REL-9 / REL-5: the guard on the unauthenticated "create" (and on
// "clone"). One origin (salted hash of the address nginx forwards) may hold
// at most 50 never-started sessions; at the global cap of 500 the oldest
// never-started session nobody uses is evicted instead of refusing; a store
// whose snapshot reaches the soft limit creates nothing, one at the hard
// limit takes no new device.
//
// Isolation as in serverStoreReset.test.ts: a fresh temporary working
// directory before the store loads (require, not a hoisted import), so the
// developer's snapshot is neither read nor overwritten.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-brake-test-"))
process.chdir(tempDir)
delete process.env.DATABASE_URL

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { serverStore } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")
// eslint-disable-next-line @typescript-eslint/no-require-imports
const persistence = require("../src/lib/server/statePersistence") as typeof import("../src/lib/server/statePersistence")

type Controller = { timer: NodeJS.Timeout | null; lastSerializedChars?: number }
const globalWithControllers = globalThis as typeof globalThis & {
    cogclassStatePersistence?: Controller
    cogclassUsageController?: Controller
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
    for (const controller of [globalWithControllers.cogclassStatePersistence, globalWithControllers.cogclassUsageController]) {
        if (controller?.timer) {
            clearTimeout(controller.timer)
            controller.timer = null
        }
    }
})

const MAX_OPEN_PER_ORIGIN = 50
const MAX_SESSIONS = 500

let counter = 0
function nextCode(): string {
    counter++
    return `BRK${String(counter).padStart(4, "0")}`
}

// the route's order: reserve, then create with the same origin
function create(originKey: string | null): { outcome: string; code: string | null } {
    const outcome = serverStore.reserveCreation(originKey)
    if (outcome !== "ok") return { outcome, code: null }
    const code = nextCode()
    serverStore.createSession(code, { taskName: "stroop_short", taskVersion: "1.0", config: { trialsCount: 24, timeoutMs: 2000 }, originKey })
    return { outcome, code }
}

function setMeasuredSnapshot(chars: number) {
    const controller = globalWithControllers.cogclassStatePersistence
    assert.ok(controller)
    controller.lastSerializedChars = chars
}

function summary(sessionCode: string, clientId: string, summaryId: string, sentAtIso: string): SummaryEvent {
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId,
        taskName: "stroop_short",
        taskVersion: "1.0",
        summary: {
            trials: 24, medCongruent: 520, medIncongruent: 580,
            stroopEffect: 60, errCongruent: "2.0", errIncongruent: "4.0",
            suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false
        },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "brake-test", viewportWidth: 1280, viewportHeight: 800 },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso
    }
}

const floodCodes: string[] = []

test("a flood from one origin stops at 50 never-started sessions; a second origin still creates", () => {
    for (let i = 0; i < MAX_OPEN_PER_ORIGIN; i++) {
        const { outcome, code } = create("origin-flood")
        assert.equal(outcome, "ok", `session ${i + 1}`)
        floodCodes.push(code!)
    }
    assert.equal(serverStore.reserveCreation("origin-flood"), "origin_limit")
    assert.equal(serverStore.reserveCreation("origin-flood"), "origin_limit")

    // another lecturer, another network: unaffected
    const second = create("origin-second")
    assert.equal(second.outcome, "ok")
    // a request that did not come through the proxy has no origin: never braked
    assert.equal(create(null).outcome, "ok")
    assert.equal(serverStore.getHealthStats().totalSessions, MAX_OPEN_PER_ORIGIN + 2)
})

test("a started session no longer counts against its origin; purging frees its slot too", () => {
    serverStore.updateSessionState(floodCodes[0], { status: "running", startedAtIso: new Date().toISOString() })
    const afterStart = create("origin-flood")
    assert.equal(afterStart.outcome, "ok")
    floodCodes.push(afterStart.code!)
    assert.equal(serverStore.reserveCreation("origin-flood"), "origin_limit")

    serverStore.purgeSession(floodCodes[1])
    assert.equal(serverStore.reserveCreation("origin-flood"), "ok")
    // the slot was only reserved, not used: still one free
    const afterPurge = create("origin-flood")
    assert.equal(afterPurge.outcome, "ok")
    floodCodes.push(afterPurge.code!)
    assert.equal(serverStore.reserveCreation("origin-flood"), "origin_limit")
})

test("at the global cap the oldest never-started session nobody uses is evicted instead of refusing", () => {
    // fill the store to the cap with sessions of many origins, 50 each (the
    // first fill origin is then exactly at its limit, used in the next test)
    let origin = 0
    while (serverStore.getHealthStats().totalSessions < MAX_SESSIONS) {
        const { outcome } = create(`origin-fill-${Math.floor(origin / MAX_OPEN_PER_ORIGIN)}`)
        assert.equal(outcome, "ok")
        origin++
    }
    assert.equal(serverStore.getHealthStats().totalSessions, MAX_SESSIONS)

    // floodCodes[0] runs; [1] is purged. The next oldest are protected one by one:
    const joinedCode = floodCodes[2]
    const startedCode = floodCodes[3]
    const dashboardCode = floodCodes[4]
    const testRunCode = floodCodes[5]
    const firstVictim = floodCodes[6]
    assert.equal(serverStore.markJoined(joinedCode, "student-1"), true)
    assert.equal(serverStore.markStarted(startedCode, "student-2"), true)
    assert.equal(serverStore.addSocket(dashboardCode, "dashboard-1", { write: () => {}, close: () => {} }, true), true)
    assert.deepEqual(serverStore.ingestSummary({ ...summary(testRunCode, "test-device", "test-1", new Date().toISOString()), isTest: true }), { ok: true })

    const created = create("origin-late")
    assert.equal(created.outcome, "ok")
    assert.equal(serverStore.getSession(firstVictim), undefined, "the oldest unused session was evicted")
    for (const kept of [floodCodes[0], joinedCode, startedCode, dashboardCode, testRunCode]) {
        assert.ok(serverStore.getSession(kept), `${kept} is in use and stays`)
    }
    assert.equal(serverStore.getHealthStats().totalSessions, MAX_SESSIONS)

    // the next one, from another origin, evicts the next oldest unused
    // session (v0.25: a second create of "origin-late" would evict its own
    // first session, see sessionEvictionOrder.test.ts)
    assert.equal(create("origin-late-2").outcome, "ok")
    assert.equal(serverStore.getSession(floodCodes[7]), undefined)
})

test("an origin at its limit evicts nothing: the brake comes before the eviction", () => {
    assert.equal(serverStore.getHealthStats().totalSessions, MAX_SESSIONS)
    assert.equal(serverStore.countOpenSessionsOfOrigin("origin-fill-0"), MAX_OPEN_PER_ORIGIN)
    const oldestUnused = floodCodes[8]
    assert.ok(serverStore.getSession(oldestUnused))
    assert.equal(serverStore.reserveCreation("origin-fill-0"), "origin_limit")
    assert.ok(serverStore.getSession(oldestUnused), "a refused origin pushed nobody out")
    assert.equal(serverStore.getHealthStats().totalSessions, MAX_SESSIONS)
})

test("at the cap with every session in use, creation is refused (server full)", () => {
    // every never-started session gets a join: nothing may be evicted
    for (const code of Array.from({ length: counter }, (_, i) => `BRK${String(i + 1).padStart(4, "0")}`)) {
        const session = serverStore.getSession(code)
        if (session?.status === "created") serverStore.markJoined(code, `student-of-${code}`)
    }
    assert.equal(serverStore.reserveCreation("origin-new"), "server_full")
    assert.equal(serverStore.reserveCreation(null), "server_full")
    assert.equal(serverStore.getHealthStats().totalSessions, MAX_SESSIONS)
})

test("snapshot soft limit: no new session; hard limit: no new device, known devices keep working", () => {
    // make room again (purge some joined sessions by hand, as a lecturer would)
    for (let i = 10; i < 20; i++) serverStore.purgeSession(floodCodes[i])
    const code = create("origin-budget").code
    assert.ok(code)
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
    const t0 = Date.now()
    assert.deepEqual(serverStore.ingestSummary(summary(code, "known-device", "s-1", new Date(t0).toISOString())), { ok: true })
    assert.equal(serverStore.markJoined(code, "known-device"), true)

    // synchronous from here: the debounced writer cannot overwrite the measurement
    setMeasuredSnapshot(persistence.SNAPSHOT_SOFT_LIMIT_CHARS)
    assert.equal(persistence.isSnapshotOverLimit("soft"), true)
    assert.equal(persistence.isSnapshotOverLimit("hard"), false)
    assert.equal(serverStore.reserveCreation("origin-other"), "server_full")
    assert.equal(serverStore.reserveCreation(null), "server_full")
    // below the hard limit a running session still takes new devices
    assert.deepEqual(serverStore.ingestSummary(summary(code, "new-device-1", "s-2", new Date(t0 + 1).toISOString())), { ok: true })

    setMeasuredSnapshot(persistence.SNAPSHOT_HARD_LIMIT_CHARS)
    assert.deepEqual(serverStore.ingestSummary(summary(code, "new-device-2", "s-3", new Date(t0 + 2).toISOString())), { ok: false, reason: "rejected" })
    assert.equal(serverStore.markJoined(code, "new-device-3"), true, "the ping is answered")
    // a device already in the session may replace its summary
    assert.deepEqual(serverStore.ingestSummary(summary(code, "known-device", "s-4", new Date(t0 + 3).toISOString())), { ok: true })
    const aggregates = serverStore.getAggregates(code)
    assert.equal(aggregates?.participantCount, 2)
    assert.equal(aggregates?.joinedCount, 1, "the new device was not counted")

    setMeasuredSnapshot(0)
    assert.equal(serverStore.reserveCreation("origin-other"), "ok")
})
