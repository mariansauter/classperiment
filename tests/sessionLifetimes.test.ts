import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after, mock } from "node:test"

import {
    CREATED_MAX_AGE_HOURS,
    ENDED_RETENTION_HOURS,
    LONGEST_SESSION_LIFETIME_MS,
    RUNNING_MAX_AGE_HOURS,
    sessionDeletionAtMs
} from "../src/lib/sessionLifetimes"

// LEC-2 (decision 6): a session created and never started lives 36 hours
// (12 before), a started one 24 hours after its start, an ended one 12 hours
// after the end. The dashboard shows the deadline from the same rule
// (sessionDeletionAtMs), so what it says is what the server does.
//
// Isolation as in serverStoreReset.test.ts: a fresh temporary working
// directory before the store loads, so no developer snapshot is touched.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-lifetimes-test-"))
process.chdir(tempDir)
delete process.env.DATABASE_URL

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { serverStore } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")

type Controller = { timer: NodeJS.Timeout | null }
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

const HOUR = 60 * 60 * 1000
const T0 = Date.parse("2026-11-16T18:00:00.000Z")

test("the lifetimes: 36 h never started, 24 h running, 12 h after the end", () => {
    assert.equal(CREATED_MAX_AGE_HOURS, 36)
    assert.equal(RUNNING_MAX_AGE_HOURS, 24)
    assert.equal(ENDED_RETENTION_HOURS, 12)
    // the restart snapshot is kept as long as the longest of them
    assert.equal(LONGEST_SESSION_LIFETIME_MS, 36 * HOUR)

    const createdAtIso = new Date(T0).toISOString()
    assert.equal(sessionDeletionAtMs({ status: "created", createdAtIso }), T0 + 36 * HOUR)
    assert.equal(sessionDeletionAtMs({ status: "running", createdAtIso, startedAtIso: new Date(T0 + 2 * HOUR).toISOString() }), T0 + 26 * HOUR)
    assert.equal(sessionDeletionAtMs({ status: "ended", createdAtIso, startedAtIso: new Date(T0 + 2 * HOUR).toISOString(), endedAtIso: new Date(T0 + 3 * HOUR).toISOString() }), T0 + 15 * HOUR)
    // no clock applies
    assert.equal(sessionDeletionAtMs({ status: "locked", createdAtIso }), null)
    assert.equal(sessionDeletionAtMs({ status: "running", createdAtIso }), null)
})

function create(code: string) {
    serverStore.createSession(code, { taskName: "stroop_short", taskVersion: "1.0", config: { trialsCount: 24, timeoutMs: 2000 } })
}

test("a session prepared the evening before is still there the next afternoon, and gone after 36 hours", (t) => {
    mock.timers.enable({ apis: ["Date", "setTimeout"], now: T0 })
    t.after(() => mock.timers.reset())

    create("LIFE01")
    // the next morning and afternoon (12 h used to delete it here)
    mock.timers.tick(15 * HOUR)
    assert.ok(serverStore.getSession("LIFE01"), "15 h after creation")
    mock.timers.tick(21 * HOUR - 1)
    assert.ok(serverStore.getSession("LIFE01"), "a millisecond before 36 h")
    mock.timers.tick(2)
    assert.equal(serverStore.getSession("LIFE01"), undefined, "past 36 h")
})

test("a started session keeps its 24 hours from the start; an ended one 12 hours from the end", (t) => {
    mock.timers.enable({ apis: ["Date", "setTimeout"], now: T0 })
    t.after(() => mock.timers.reset())

    create("LIFE02")
    create("LIFE03")
    mock.timers.tick(30 * HOUR)
    serverStore.updateSessionState("LIFE02", { status: "running", startedAtIso: new Date().toISOString() })
    serverStore.updateSessionState("LIFE03", { status: "running", startedAtIso: new Date().toISOString() })
    serverStore.updateSessionState("LIFE03", { status: "ended", endedAtIso: new Date().toISOString() })

    mock.timers.tick(12 * HOUR)
    assert.ok(serverStore.getSession("LIFE02"))
    assert.ok(serverStore.getSession("LIFE03"), "exactly 12 h after the end")
    mock.timers.tick(1)
    assert.equal(serverStore.getSession("LIFE03"), undefined, "ended: past 12 h")
    mock.timers.tick(12 * HOUR - 1)
    assert.ok(serverStore.getSession("LIFE02"), "running: exactly 24 h after the start")
    mock.timers.tick(1)
    assert.equal(serverStore.getSession("LIFE02"), undefined, "running: past 24 h")
})

test("the sweep removes a never-started session after 36 hours too", (t) => {
    mock.timers.enable({ apis: ["Date", "setTimeout"], now: T0 })
    t.after(() => mock.timers.reset())

    create("LIFE04")
    mock.timers.tick(36 * HOUR)
    assert.equal(serverStore.sweepExpiredSessions(), 0)
    mock.timers.tick(1)
    assert.equal(serverStore.sweepExpiredSessions(), 1)
    assert.equal(serverStore.getSession("LIFE04"), undefined)
})
