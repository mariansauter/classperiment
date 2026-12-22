import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { getTaskDefinition, taskVersionForConfig } from "../src/lib/tasks/taskMetadata"

// The usage record of a session carries the task version, the status, from
// five persons the class values (v0.34.0; ten for a session created before)
// and, for an experimental session with ten received runs, the outcome of
// its judgement (expectedDirection.ts); both are read from the live
// summaries right before a write.
//
// Isolation as in serverStoreReset.test.ts: the store is loaded from a fresh
// temporary directory, without a database.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-direction-test-"))
process.chdir(tempDir)
delete process.env.DATABASE_URL

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { serverStore } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { usageMap } = require("../src/lib/server/usageStats") as typeof import("../src/lib/server/usageStats")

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

const TASK = "semantic_priming"
const definition = getTaskDefinition(TASK)!
const TASK_VERSION = taskVersionForConfig(definition, definition.defaultConfig)!

function createSession(code: string, experimental: boolean) {
    serverStore.createSession(code, { taskName: TASK, taskVersion: TASK_VERSION, config: { ...(definition.defaultConfig as Record<string, unknown>) }, experimental })
}

function summary(sessionCode: string, clientId: string, primingEffect: number): SummaryEvent {
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `summary-${clientId}-${primingEffect}`,
        taskName: TASK,
        taskVersion: TASK_VERSION,
        summary: { primingEffect, relatedRt: 600, unrelatedRt: 600 + primingEffect },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 80, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "direction-store-test", viewportWidth: 1280, viewportHeight: 800 },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date().toISOString()
    } as unknown as SummaryEvent
}

const end = (code: string) => serverStore.updateSessionState(code, { status: "ended", endedAtIso: new Date().toISOString() })

test("the task used here is experimental and has a rule on its headline", () => {
    assert.equal(definition.experimental, true)
    assert.equal(definition.distribution.getValue({ primingEffect: 25 }), 25)
})

test("an experimental session: version and status at creation, the outcome when the row is written", () => {
    createSession("DIRAA2", true)
    const record = usageMap.get("DIRAA2")
    assert.ok(record)
    assert.equal(record.taskVersion, TASK_VERSION)
    assert.equal(record.experimental, true)
    assert.equal(record.direction, null)
    assert.equal(record.classResult, null)

    serverStore.updateSessionState("DIRAA2", { status: "running", startedAtIso: new Date().toISOString() })
    const effects = [35, 20, 48, 12, 30, 41, 26, 18, 33, 22]
    effects.forEach((effect, index) => assert.equal(serverStore.addSummary(summary("DIRAA2", `client-${index}`, effect)), true))
    // nothing is judged while the summaries arrive: only before a write
    assert.equal(record.direction, null)
    end("DIRAA2")
    assert.equal(record.direction, "expected")
    assert.equal(record.finishedCount, 10)
    // ten persons behind the headline: the number is kept with its interval
    // (read afresh: the assert above narrowed the field to null for the compiler)
    const kept = usageMap.get("DIRAA2")?.classResult
    assert.ok(kept)
    assert.equal(kept.parts.length, 1)
    const [headline] = kept.parts
    assert.deepEqual([headline.id, headline.n, headline.value], ["hero", 10, 28.5])
    assert.ok(headline.low !== null && headline.high !== null && headline.low < 28.5 && headline.high > 28.5)
})

test("a class result on the other side reads opposite, a mixed one unclear", () => {
    createSession("DIRBB3", true)
    ;[-35, -20, -48, -12, -30, -41, -26, -18, -33, -22].forEach((effect, index) => serverStore.addSummary(summary("DIRBB3", `client-${index}`, effect)))
    end("DIRBB3")
    assert.equal(usageMap.get("DIRBB3")?.direction, "opposite")

    createSession("DIRCC4", true)
    ;[-80, 60, -40, 70, -30, 10, -55, 45, -20, 25].forEach((effect, index) => serverStore.addSummary(summary("DIRCC4", `client-${index}`, effect)))
    end("DIRCC4")
    assert.equal(usageMap.get("DIRCC4")?.direction, "unclear")
    assert.equal(usageMap.get("DIRBB3")?.classResult?.parts[0].value, -28.5)
})

test("v0.34.0: six persons give class values with the settings and the conditions, but no outcome word", () => {
    createSession("DIRHH9", true)
    assert.equal(usageMap.get("DIRHH9")?.classValues, true)
    ;[35, 20, 48, 12, 30, 41].forEach((effect, index) => serverStore.addSummary(summary("DIRHH9", `client-${index}`, effect)))
    end("DIRHH9")
    const record = usageMap.get("DIRHH9")
    assert.ok(record)
    // the word needs ten received runs
    assert.equal(record.direction, null)
    const kept = record.classResult
    assert.ok(kept)
    assert.deepEqual(kept.parts.map((part) => [part.id, part.n]), [["hero", 6]])
    assert.ok(Array.isArray(kept.conditions))
    for (const condition of kept.conditions) {
        assert.ok(condition.n >= 5 && Number.isFinite(condition.mean), condition.id)
        assert.match(condition.id, /^(plot|group):/)
        assert.deepEqual(Object.keys(condition).sort(), ["high", "id", "low", "mean", "n", "sd"])
    }
    assert.ok(kept.settings !== undefined)
    // nothing of a person or of the session in the stored value
    const text = JSON.stringify(kept)
    assert.ok(!text.includes("DIRHH9") && !text.includes("client-"))

    // four persons: nothing
    createSession("DIRJJ2", false)
    ;[35, 20, 48, 12].forEach((effect, index) => serverStore.addSummary(summary("DIRJJ2", `client-${index}`, effect)))
    end("DIRJJ2")
    assert.equal(usageMap.get("DIRJJ2")?.classResult, null)
})

test("a session created before v0.34.0 keeps what it was created under: ten for the number, the word for every run", () => {
    createSession("DIRKK3", true)
    const record = usageMap.get("DIRKK3")
    assert.ok(record)
    // as a record restored from a snapshot of the earlier version: without the mark
    delete record.classValues
    ;[35, 20, 48, 12, 30, 41].forEach((effect, index) => serverStore.addSummary(summary("DIRKK3", `client-${index}`, effect)))
    end("DIRKK3")
    assert.equal(usageMap.get("DIRKK3")?.direction, "expected")
    assert.equal(usageMap.get("DIRKK3")?.classResult, null)
    ;[26, 18, 33, 22].forEach((effect, index) => serverStore.addSummary(summary("DIRKK3", `late-${index}`, effect)))
    serverStore.purgeSession("DIRKK3")
    const kept = record.classResult as { parts: unknown[]; conditions?: unknown } | null
    assert.ok(kept)
    assert.equal(kept.parts.length, 1)
    assert.equal(kept.conditions, undefined)
})

test("a session that is not experimental records the version and the number, but no outcome", () => {
    createSession("DIRDD5", false)
    ;[35, 20, 48, 12, 30, 41, 26, 18, 33, 22].forEach((effect, index) => serverStore.addSummary(summary("DIRDD5", `client-${index}`, effect)))
    end("DIRDD5")
    const record = usageMap.get("DIRDD5")
    assert.ok(record)
    assert.equal(record.taskVersion, TASK_VERSION)
    assert.equal(record.experimental, false)
    assert.equal(record.direction, null)
    assert.deepEqual(record.classResult?.parts.map((part) => [part.id, part.n, part.value]), [["hero", 10, 28.5]])
})

test("a reset keeps the outcome of the run before it until the new run has a result", () => {
    createSession("DIREE6", true)
    ;[35, 20, 48, 12, 30, 41, 26, 18, 33, 22].forEach((effect, index) => serverStore.addSummary(summary("DIREE6", `client-${index}`, effect)))
    end("DIREE6")
    const record = usageMap.get("DIREE6")
    assert.ok(record)
    assert.equal(record.direction, "expected")
    serverStore.resetSession("DIREE6")
    end("DIREE6")
    assert.equal(record.direction, "expected")
    serverStore.resetSession("DIREE6")
    ;[-35, -20, -48, -12, -30, -41, -26, -18, -33, -22].forEach((effect, index) => serverStore.addSummary(summary("DIREE6", `again-${index}`, effect)))
    end("DIREE6")
    assert.equal(record.direction, "opposite")
})

test("a rehearsal never records an outcome, and the purge takes the last look", () => {
    createSession("DIRFF7", true)
    ;[35, 20, 48, 12, 30, 41, 26, 18, 33, 22].forEach((effect, index) => serverStore.addSummary(summary("DIRFF7", `client-${index}`, effect)))
    const record = usageMap.get("DIRFF7")
    assert.ok(record)
    // no write since the summaries arrived: the purge judges before it drops them
    assert.equal(record.direction, null)
    serverStore.purgeSession("DIRFF7")
    assert.equal(record.direction, "expected")
    assert.equal(usageMap.has("DIRFF7"), false)

    createSession("DIRGG8", true)
    ;[35, 20, 48, 12, 30, 41].forEach((effect, index) => serverStore.addSummary(summary("DIRGG8", `client-${index}`, effect)))
    assert.deepEqual(serverStore.simulateClass("DIRGG8", 20).ok, true)
    end("DIRGG8")
    assert.equal(usageMap.get("DIRGG8")?.isTest, true)
    assert.equal(usageMap.get("DIRGG8")?.direction, null)
    assert.equal(usageMap.get("DIRGG8")?.classResult, null)
})
