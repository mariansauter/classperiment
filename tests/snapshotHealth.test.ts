import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after, mock } from "node:test"

// REL-5: a failed snapshot write is no longer silent. /api/health reads
// getSnapshotHealth(): ok false with the error code and the time of the last
// good write until the next write succeeds, and every failure streak logs a
// line naming the last good write. REL-M1: the health counts of sessions
// created but not started and of sessions on a task version the app no
// longer accepts.
//
// The write is made to fail by putting a FILE where the snapshot directory
// (.data) belongs, in a fresh temporary working directory set before the
// store loads (as in serverStoreReset.test.ts).
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-snapshot-test-"))
process.chdir(tempDir)
delete process.env.DATABASE_URL
const dataPath = path.join(tempDir, ".data")
fs.writeFileSync(dataPath, "not a directory")

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { serverStore } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { flushStateSnapshotSync, getSnapshotHealth } = require("../src/lib/server/statePersistence") as typeof import("../src/lib/server/statePersistence")
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { currentTaskVersion } = require("../src/lib/taskVersionCompat") as typeof import("../src/lib/taskVersionCompat")

type TimerHolder = { timer: NodeJS.Timeout | null }
const globalWithControllers = globalThis as typeof globalThis & {
    cogclassStatePersistence?: TimerHolder
    cogclassUsageController?: TimerHolder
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

function createSession(code: string, taskVersion = "1.0") {
    serverStore.createSession(code, { taskName: "stroop_short", taskVersion, config: { trialsCount: 24, timeoutMs: 2000 } })
}

function warnLines(warn: { mock: { calls: Array<{ arguments: unknown[] }> } }): string[] {
    return warn.mock.calls.map((call) => String(call.arguments[0]))
}

test("before any write the snapshot counts as healthy and nothing is pending", () => {
    const health = getSnapshotHealth()
    assert.equal(health.ok, true)
    assert.equal(health.lastOkAtIso, null)
    assert.equal(health.consecutiveFailures, 0)
})

test("a failed write shows in the health state and in the log, with no good write yet", () => {
    const warn = mock.method(console, "warn", () => {})
    try {
        createSession("SNAP01")
        flushStateSnapshotSync()
        const health = getSnapshotHealth()
        assert.equal(health.ok, false)
        assert.ok(health.error === "EEXIST" || health.error === "ENOTDIR", `error code, got ${health.error}`)
        assert.equal(health.consecutiveFailures, 1)
        assert.equal(health.lastOkAtIso, null)
        assert.ok(health.lastErrorAtIso)
        assert.ok(health.pending > 0, "the mutation is not on disk")
        // the store itself was measured although the write failed
        assert.ok(health.chars > 0)
        const lines = warnLines(warn)
        assert.equal(lines.length, 1)
        assert.match(lines[0], /^\[STATE_SNAPSHOT_WRITE_FAILED\] (EEXIST|ENOTDIR) \(failure 1 in a row, last good write: none since boot\)$/)
        // no message and no path leaves through the health fields
        assert.equal(JSON.stringify(health).includes(tempDir), false)
    } finally {
        warn.mock.restore()
    }
})

test("the next good write clears the failure and records its time", () => {
    const log = mock.method(console, "log", () => {})
    try {
        fs.rmSync(dataPath)
        createSession("SNAP02")
        const before = Date.now()
        flushStateSnapshotSync()
        const health = getSnapshotHealth()
        assert.equal(health.ok, true)
        assert.equal(health.consecutiveFailures, 0)
        assert.equal(health.pending, 0)
        assert.ok(health.lastOkAtIso && new Date(health.lastOkAtIso).getTime() >= before)
        // the last failure stays readable for the operator
        assert.ok(health.lastErrorAtIso)
        assert.ok(fs.existsSync(path.join(dataPath, "session-state.json")))
        assert.ok(log.mock.calls.some((call) => String(call.arguments[0]).startsWith("[STATE_SNAPSHOT_WRITE_RECOVERED]")))
    } finally {
        log.mock.restore()
    }
})

test("the debounced writer reports a failure too, naming the last good write", async () => {
    const lastOkAtIso = getSnapshotHealth().lastOkAtIso
    assert.ok(lastOkAtIso)
    fs.rmSync(dataPath, { recursive: true, force: true })
    fs.writeFileSync(dataPath, "not a directory")
    const warn = mock.method(console, "warn", () => {})
    try {
        createSession("SNAP03")
        // the write is debounced by about 2 s
        await new Promise((resolve) => setTimeout(resolve, 2600))
        const health = getSnapshotHealth()
        assert.equal(health.ok, false)
        assert.ok(health.consecutiveFailures >= 1)
        assert.equal(health.lastOkAtIso, lastOkAtIso)
        const lines = warnLines(warn)
        assert.ok(lines.some((line) => line.includes(`last good write: ${lastOkAtIso}`)), lines.join("\n"))
    } finally {
        warn.mock.restore()
        // leave a writable directory for the exit flush
        fs.rmSync(dataPath, { force: true })
    }
})

test("health counts: sessions created but not started, and sessions on a version the app no longer accepts", () => {
    const current = currentTaskVersion("stroop_short")
    assert.ok(current)
    const baseline = serverStore.getHealthStats()
    createSession("HLTH01", current)
    createSession("HLTH02", "0.0-retired")
    createSession("HLTH03", "0.0-retired")
    serverStore.updateSessionState("HLTH03", { status: "running", startedAtIso: new Date().toISOString() })
    createSession("HLTH04", "0.0-retired")
    serverStore.updateSessionState("HLTH04", { status: "ended", endedAtIso: new Date().toISOString() })

    const stats = serverStore.getHealthStats()
    // created: HLTH01 and HLTH02 (HLTH03 runs, HLTH04 ended)
    assert.equal(stats.createdSessions - baseline.createdSessions, 2)
    // outdated: HLTH02 (created) and HLTH03 (running); an ended one no longer matters
    assert.equal(stats.outdatedSessions - baseline.outdatedSessions, 2)
    // the existing fields keep their meaning: HLTH03 runs but nobody joined
    assert.equal(stats.activeSessions, baseline.activeSessions)
    assert.equal(stats.totalSessions - baseline.totalSessions, 4)
})
