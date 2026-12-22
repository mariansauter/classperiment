import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { computeSperlingSummary, drawSimulatedSperlingProfile, simulateSperlingRecords } from "../src/lib/tasks/sperlingLogic"
import { getTaskDefinition, summaryTaskVersion, taskVersionForConfig } from "../src/lib/tasks/taskMetadata"
import { seededRandom } from "../src/lib/tasks/taskSequence"

// v0.21.0: a Sperling session created before the settings variant existed
// (v0.20.9 / v0.20.10 with a 3 x 3 field or a longer answer time) is stored
// with version 1.0 and keeps it across the deploy (serverStore snapshot).
// The current page computes "1.0-set" for its settings; labelled that way
// the server would refuse every summary of the session as coming from an
// outdated page, and a reload would compute the same label again. The page
// labels its summary with summaryTaskVersion(definition, config, the
// session's version), which keeps the stored 1.0. The real ingest, with
// the summary of a simulated run. Isolation as in
// tests/fontSizeJolServer.test.ts.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-spr-variant-test-"))
process.chdir(tempDir)
delete process.env.DATABASE_URL

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { serverStore } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")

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
        // best effort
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

const definition = getTaskDefinition("sperling_partial_report")!
const summary = computeSperlingSummary(simulateSperlingRecords(seededRandom(5), drawSimulatedSperlingProfile(seededRandom(6)))) as unknown as Record<string, unknown>

function createRunning(code: string, config: Record<string, unknown>, taskVersion: string) {
    serverStore.createSession(code, { taskName: "sperling_partial_report", taskVersion, config })
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

let counter = 0
// the label a page puts on its summary, from the session's config as the
// phone has it (ServerConfig: config and taskVersion)
function event(code: string, taskVersion: string): SummaryEvent {
    counter++
    serverStore.markJoined(code, `c${counter}`, null, "laptop")
    serverStore.markStarted(code, `c${counter}`, "laptop")
    return {
        version: "1.0", sessionCode: code, clientId: `c${counter}`, summaryId: `spr-${counter}`, taskName: "sperling_partial_report", taskVersion,
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 36, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "spr-variant-test", viewportWidth: 1280, viewportHeight: 800, deviceClass: "laptop" },
        runId: serverStore.getSession(code)?.runId,
        sentAtIso: new Date(Date.now() + counter).toISOString()
    }
}

test("a 3 x 3 session stored as 1.0 before the release takes the summaries labelled by summaryTaskVersion", () => {
    const config = { fieldMs: 50, answerSeconds: 12, rowLength: 3 }
    createRunning("SPRV01", config, "1.0")
    const session = serverStore.getSession("SPRV01")!
    assert.equal(session.taskVersion, "1.0")
    // the settings alone give the variant, which this session refuses as an outdated page, again and again
    assert.equal(taskVersionForConfig(definition, session.config), "1.0-set")
    assert.deepEqual(serverStore.ingestSummary(event("SPRV01", taskVersionForConfig(definition, session.config)!)), { ok: false, reason: "outdatedApp" })
    // the label the page must send: the session's own version
    const label = summaryTaskVersion(definition, session.config, session.taskVersion)
    assert.equal(label, "1.0")
    assert.equal(serverStore.ingestSummary(event("SPRV01", label!)).ok, true)
})

test("a variant session created now (1.0-set) and a standard session take their own labels; a stale standard label stays refused", () => {
    const variantConfig = { fieldMs: 50, answerSeconds: 8, rowLength: 3 }
    createRunning("SPRV02", variantConfig, taskVersionForConfig(definition, variantConfig)!)
    const variant = serverStore.getSession("SPRV02")!
    assert.equal(variant.taskVersion, "1.0-set")
    assert.equal(serverStore.ingestSummary(event("SPRV02", summaryTaskVersion(definition, variant.config, variant.taskVersion)!)).ok, true)
    assert.deepEqual(serverStore.ingestSummary(event("SPRV02", "1.0")), { ok: false, reason: "outdatedApp" })

    const standardConfig = { fieldMs: 50, answerSeconds: 8, rowLength: 4 }
    createRunning("SPRV03", standardConfig, taskVersionForConfig(definition, standardConfig)!)
    const standard = serverStore.getSession("SPRV03")!
    assert.equal(standard.taskVersion, "1.0")
    assert.equal(serverStore.ingestSummary(event("SPRV03", summaryTaskVersion(definition, standard.config, standard.taskVersion)!)).ok, true)
})
