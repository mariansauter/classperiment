import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { isSummaryRunAccepted } from "../src/lib/server/summaryEvent"

// Server half of "Reset Session": resetSession gives the session a new run id
// and clears the run, and the summary check refuses the old id.
//
// Isolation: loading serverStore rehydrates from and (at exit) writes to
// <cwd>/.data/session-state.json — statePersistence.ts derives that path from
// process.cwd() when the module loads. So the test changes into a fresh
// temporary directory BEFORE the store is loaded (hence require below instead
// of an import, which would be hoisted above the chdir), and the developer's
// real snapshot is neither read nor overwritten. The test runner starts every
// test file in its own process, so the chdir affects nothing else.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-store-test-"))
process.chdir(tempDir)
// no database in this test: usage statistics stay a silent no-op
delete process.env.DATABASE_URL

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { serverStore } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")

type TimerHolder = { timer: NodeJS.Timeout | null }
const globalWithControllers = globalThis as typeof globalThis & {
    cogclassStatePersistence?: TimerHolder
    cogclassUsageController?: TimerHolder
}

// Registered after the store's own exit hook, so it runs after the final
// snapshot flush (which lands in the temporary directory) and removes it.
process.on("exit", () => {
    try {
        process.chdir(originalCwd)
        fs.rmSync(tempDir, { recursive: true, force: true })
    } catch {
        // best effort: a leftover lives in the OS temp directory
    }
})

// the debounced snapshot / usage timers are unref'd already; clearing them
// keeps a late write from racing the cleanup above
after(() => {
    for (const controller of [globalWithControllers.cogclassStatePersistence, globalWithControllers.cogclassUsageController]) {
        if (controller?.timer) {
            clearTimeout(controller.timer)
            controller.timer = null
        }
    }
})

const RUN_ID_PATTERN = /^[2-9A-HJKMNP-Z]{16}$/

function createSession(code: string) {
    serverStore.createSession(code, {
        taskName: "stroop_short",
        taskVersion: "1.0",
        config: { trialsCount: 24, timeoutMs: 2000 }
    })
}

function summary(sessionCode: string, clientId: string, runId: string | undefined): SummaryEvent {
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
        meta: { userAgent: "server-store-test", viewportWidth: 1280, viewportHeight: 800 },
        runId,
        sentAtIso: new Date().toISOString()
    }
}

test("the store persists into the temporary directory, not into the project", () => {
    assert.equal(fs.realpathSync(process.cwd()), fs.realpathSync(tempDir))
    assert.notEqual(fs.realpathSync(process.cwd()), fs.realpathSync(originalCwd))
    // nothing was rehydrated: the store starts empty
    assert.equal(serverStore.getHealthStats().totalSessions, 0)
})

test("createSession sets a run id", () => {
    createSession("RUNAA2")

    const session = serverStore.getSession("RUNAA2")
    assert.ok(session)
    assert.match(session.runId ?? "", RUN_ID_PATTERN)
    assert.equal(session.status, "created")
    assert.equal(session.allowJoin, true)
})

test("resetSession starts a new run and keeps lock, test mark, successor and creation time", () => {
    createSession("RSTBB3")
    const before = serverStore.getSession("RSTBB3")
    assert.ok(before)
    const firstRunId = before.runId
    const createdAtIso = before.createdAtIso
    assert.match(firstRunId ?? "", RUN_ID_PATTERN)

    serverStore.updateSessionState("RSTBB3", {
        status: "running",
        startedAtIso: new Date().toISOString(),
        revealStage: "aggregate",
        allowJoin: false,
        isTest: true,
        successorCode: "NEXT23"
    })
    assert.equal(serverStore.markJoined("RSTBB3", "client-1"), true)
    assert.equal(serverStore.markJoined("RSTBB3", "client-2"), true)
    assert.equal(serverStore.markStarted("RSTBB3", "client-1"), true)
    assert.equal(serverStore.addSummary(summary("RSTBB3", "client-1", firstRunId)), true)

    const filled = serverStore.getAggregates("RSTBB3")
    assert.equal(filled?.joinedCount, 2)
    assert.equal(filled?.startedCount, 1)
    assert.equal(filled?.participantCount, 1)
    assert.equal(serverStore.getSummaries("RSTBB3").length, 1)

    serverStore.resetSession("RSTBB3")

    const session = serverStore.getSession("RSTBB3")
    assert.ok(session)
    // new run
    assert.match(session.runId ?? "", RUN_ID_PATTERN)
    assert.notEqual(session.runId, firstRunId)
    assert.equal(session.status, "created")
    assert.equal(session.revealStage, "hidden")
    assert.equal(session.startedAtIso, undefined)
    assert.equal(session.endedAtIso, undefined)
    // kept
    assert.equal(session.allowJoin, false)
    assert.equal(session.isTest, true)
    assert.equal(session.successorCode, "NEXT23")
    assert.equal(session.createdAtIso, createdAtIso)
    // summaries and the joined/started sets are gone
    const emptied = serverStore.getAggregates("RSTBB3")
    assert.equal(emptied?.joinedCount, 0)
    assert.equal(emptied?.startedCount, 0)
    assert.equal(emptied?.participantCount, 0)
    assert.equal(serverStore.getSummaries("RSTBB3").length, 0)

    // the check the summary route applies: the old run's result is refused,
    // a result of the new run passes
    const staleEvent = summary("RSTBB3", "client-1", firstRunId)
    const freshEvent = summary("RSTBB3", "client-1", session.runId)
    assert.equal(isSummaryRunAccepted(staleEvent.runId, session.runId), false)
    assert.equal(isSummaryRunAccepted(freshEvent.runId, session.runId), true)
})

test("every reset gives another run id", () => {
    createSession("RSTCC4")
    const seen = new Set<string>()
    seen.add(serverStore.getSession("RSTCC4")?.runId ?? "")
    for (let i = 0; i < 3; i++) {
        serverStore.resetSession("RSTCC4")
        seen.add(serverStore.getSession("RSTCC4")?.runId ?? "")
    }
    assert.equal(seen.size, 4)
    assert.equal(seen.has(""), false)
})

test("a session without run id (older snapshot) gets one on first access", () => {
    createSession("OLDDD5")
    const session = serverStore.getSession("OLDDD5")
    assert.ok(session)
    delete session.runId

    const again = serverStore.getSession("OLDDD5")
    assert.match(again?.runId ?? "", RUN_ID_PATTERN)
})
