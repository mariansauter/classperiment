import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after, mock } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"

// v0.25 (decision 22): the server sends at most one dashboard update per
// second and session. The first change after a quiet second goes out at once,
// changes inside the second are folded into one trailing push at its end
// with the state of then, so the last state always arrives. Students never
// wait on these pushes: their pings and summaries are answered at once and
// the HTTP reads are not throttled. Tested with a fake clock.
//
// Isolation as in serverStoreReset.test.ts: a fresh temporary working
// directory before the store loads.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-push-test-"))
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

let clientCounter = 0
function summary(sessionCode: string): SummaryEvent {
    clientCounter++
    const clientId = `student-${clientCounter}`
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `summary-${clientId}`,
        taskName: "stroop_short",
        taskVersion: "1.0",
        summary: {
            trials: 24, medCongruent: 520, medIncongruent: 580,
            stroopEffect: 60, errCongruent: "2.0", errIncongruent: "4.0",
            suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false
        },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "push-throttle-test", viewportWidth: 1280, viewportHeight: 800 },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date().toISOString()
    }
}

// the frames a fake dashboard socket received, as text
function dashboard(sessionCode: string, clientId: string) {
    const frames: string[] = []
    assert.equal(serverStore.addSocket(sessionCode, clientId, {
        close: () => {},
        write: (frame: Buffer | string | Uint8Array) => { frames.push(Buffer.from(frame as Uint8Array).toString("utf8")) }
    }, true), true)
    return frames
}

function startSession(code: string) {
    serverStore.createSession(code, { taskName: "stroop_short", taskVersion: "1.0", config: { trialsCount: 24, timeoutMs: 2000 } })
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

test("a wave of summaries: one push at once, one trailing push with the last state, nothing more", (t) => {
    mock.timers.enable({ apis: ["Date", "setTimeout"], now: Date.parse("2026-11-16T10:00:00.000Z") })
    t.after(() => mock.timers.reset())
    startSession("PUSH01")
    const frames = dashboard("PUSH01", "dash-1")

    // the first change after a quiet second goes out at once
    assert.deepEqual(serverStore.ingestSummary(summary("PUSH01")), { ok: true })
    assert.equal(frames.length, 1)
    assert.ok(frames[0].includes("\"participantCount\":1"))

    // four more within the same second: the students get their answer at once,
    // the dashboard gets nothing yet
    for (let index = 0; index < 4; index++) {
        mock.timers.tick(200)
        assert.deepEqual(serverStore.ingestSummary(summary("PUSH01")), { ok: true })
        assert.equal(serverStore.markJoined("PUSH01", `joiner-${index}`), true)
    }
    assert.equal(frames.length, 1)
    // an HTTP read (the dashboard's poll, the student's views) is current
    assert.equal(serverStore.getAggregates("PUSH01")?.participantCount, 5)

    // the end of the second: exactly one trailing push with the last state
    mock.timers.tick(200)
    assert.equal(frames.length, 2)
    assert.ok(frames[1].includes("\"participantCount\":5"))
    assert.ok(frames[1].includes("\"joinedCount\":4"))

    // a quiet stretch sends nothing
    mock.timers.tick(5000)
    assert.equal(frames.length, 2)

    // after a quiet second the next change goes out at once again
    serverStore.ingestSummary(summary("PUSH01"))
    assert.equal(frames.length, 3)
    assert.ok(frames[2].includes("\"participantCount\":6"))
})

test("never more than one push per second under a steady stream", (t) => {
    mock.timers.enable({ apis: ["Date", "setTimeout"], now: Date.parse("2026-11-16T11:00:00.000Z") })
    t.after(() => mock.timers.reset())
    startSession("PUSH02")
    const frames = dashboard("PUSH02", "dash-2")

    // 300 summaries over 10 seconds, one every 33 ms
    for (let index = 0; index < 300; index++) {
        serverStore.ingestSummary(summary("PUSH02"))
        mock.timers.tick(33)
    }
    mock.timers.tick(1000)
    // one at the start plus one per elapsed second, never more
    assert.ok(frames.length <= 11, `${frames.length} pushes in about 10 seconds`)
    assert.ok(frames.length >= 10, `${frames.length} pushes: the dashboard kept moving`)
    assert.ok(frames[frames.length - 1].includes("\"participantCount\":300"), "the last push carries the last state")
})

test("the lecturer's own actions and a new subscription are not held back after a quiet second", (t) => {
    mock.timers.enable({ apis: ["Date", "setTimeout"], now: Date.parse("2026-11-16T12:00:00.000Z") })
    t.after(() => mock.timers.reset())
    startSession("PUSH03")
    const frames = dashboard("PUSH03", "dash-3")

    mock.timers.tick(2000)
    serverStore.updateSessionState("PUSH03", { revealStage: "aggregate" })
    assert.equal(frames.length, 1)
    assert.ok(frames[0].includes("\"revealStage\":\"aggregate\""))

    // a second dashboard subscribes within the second: it gets the state at
    // the end of the second, together with the first one
    const second = dashboard("PUSH03", "dash-4")
    serverStore.broadcastMetaUpdate("PUSH03")
    assert.equal(second.length, 0)
    mock.timers.tick(1000)
    assert.equal(second.length, 1)
    assert.equal(frames.length, 2)
})

test("ending the session pushes the terminal state at once and cancels a pending push", (t) => {
    mock.timers.enable({ apis: ["Date", "setTimeout"], now: Date.parse("2026-11-16T13:00:00.000Z") })
    t.after(() => mock.timers.reset())
    startSession("PUSH04")
    const frames = dashboard("PUSH04", "dash-5")

    serverStore.ingestSummary(summary("PUSH04"))
    serverStore.ingestSummary(summary("PUSH04"))
    assert.equal(frames.length, 1, "the second summary waits for the end of the second")

    serverStore.purgeSession("PUSH04")
    assert.equal(frames.length, 2)
    assert.ok(frames[1].includes("\"payload\":null"))
    mock.timers.tick(5000)
    assert.equal(frames.length, 2, "nothing after the terminal state")
})

test("without a dashboard socket nothing is scheduled", (t) => {
    mock.timers.enable({ apis: ["Date", "setTimeout"], now: Date.parse("2026-11-16T14:00:00.000Z") })
    t.after(() => mock.timers.reset())
    startSession("PUSH05")
    serverStore.ingestSummary(summary("PUSH05"))
    serverStore.ingestSummary(summary("PUSH05"))
    // a dashboard that connects now gets its first state at once
    const frames = dashboard("PUSH05", "dash-6")
    serverStore.broadcastMetaUpdate("PUSH05")
    assert.equal(frames.length, 1)
    assert.ok(frames[0].includes("\"participantCount\":2"))
})
