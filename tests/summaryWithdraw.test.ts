import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { getSummaryQueueKey, getSummaryWithdrawKey, clearQueuedSummaryRetry } from "../src/lib/client/studentSession"
import { getTaskDefinition, taskVersionForConfig } from "../src/lib/tasks/taskMetadata"

// A device ends the sharing of its result (audit of the legal texts,
// 2026-11): the server deletes that device's summary of the session, and
// with it its part in every class result, in the CSV and in the usage row.
//
// Isolation as in serverStoreReset.test.ts: the store is loaded from a fresh
// temporary directory, without a database.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-withdraw-test-"))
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

function createRunningSession(code: string) {
    serverStore.createSession(code, { taskName: TASK, taskVersion: TASK_VERSION, config: { ...(definition.defaultConfig as Record<string, unknown>) } })
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

let sentAt = Date.parse("2026-11-25T10:00:00.000Z")

function summary(sessionCode: string, clientId: string, extra: Record<string, unknown> = {}, quality: Partial<SummaryEvent["quality"]> = {}): SummaryEvent {
    sentAt += 1000
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `summary-${clientId}-${sentAt}`,
        taskName: TASK,
        taskVersion: TASK_VERSION,
        summary: { primingEffect: 30, relatedRt: 600, unrelatedRt: 630, ...extra },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 40, focusLostRate: 0, isLowPrecision: false, ...quality },
        meta: { userAgent: "withdraw-test", viewportWidth: 1280, viewportHeight: 800 },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date(sentAt).toISOString()
    } as unknown as SummaryEvent
}

const clientsOf = (code: string) => serverStore.getSummaries(code).map((event) => event.clientId).sort()

test("the device's summary leaves the session, the class result and the usage row", () => {
    createRunningSession("WDRAA2")
    for (const clientId of ["device-a", "device-b", "device-c"]) assert.equal(serverStore.addSummary(summary("WDRAA2", clientId)), true)
    const before = serverStore.getAggregates("WDRAA2")
    assert.equal(before?.participantCount, 3)
    assert.equal(usageMap.get("WDRAA2")?.finishedCount, 3)

    assert.equal(serverStore.withdrawSummary("WDRAA2", "device-b"), true)
    assert.deepEqual(clientsOf("WDRAA2"), ["device-a", "device-c"])
    // the cached class result is computed again without the device
    assert.equal(serverStore.getAggregates("WDRAA2")?.participantCount, 2)
    assert.equal(usageMap.get("WDRAA2")?.finishedCount, 2)

    // a second request, another device's guess and an unknown session change nothing
    assert.equal(serverStore.withdrawSummary("WDRAA2", "device-b"), false)
    assert.equal(serverStore.withdrawSummary("WDRAA2", "device-z"), false)
    assert.equal(serverStore.withdrawSummary("NOSUCH", "device-a"), false)
    assert.equal(serverStore.withdrawSummary("WDRAA2", ""), false)
    assert.deepEqual(clientsOf("WDRAA2"), ["device-a", "device-c"])
    assert.equal(usageMap.get("WDRAA2")?.finishedCount, 2)
})

test("an ended session still lets a device take its summary back, and the device can share again while it runs", () => {
    createRunningSession("WDRBB3")
    assert.equal(serverStore.addSummary(summary("WDRBB3", "device-a")), true)
    assert.equal(serverStore.withdrawSummary("WDRBB3", "device-a"), true)
    // shared again: stored afresh, counted once
    assert.equal(serverStore.addSummary(summary("WDRBB3", "device-a")), true)
    assert.deepEqual(clientsOf("WDRBB3"), ["device-a"])
    assert.equal(usageMap.get("WDRBB3")?.finishedCount, 1)

    serverStore.updateSessionState("WDRBB3", { status: "ended", endedAtIso: new Date().toISOString() })
    assert.equal(serverStore.withdrawSummary("WDRBB3", "device-a"), true)
    assert.deepEqual(clientsOf("WDRBB3"), [])
    assert.equal(usageMap.get("WDRBB3")?.finishedCount, 0)
})

test("a quality exclusion that is taken back lowers the excluded count with it", () => {
    createRunningSession("WDRCC4")
    assert.equal(serverStore.addSummary(summary("WDRCC4", "device-a")), true)
    assert.equal(serverStore.addSummary(summary("WDRCC4", "device-b", {}, { suspectRate: 0.9, timeoutRate: 0.9, focusLostRate: 0.9 })), true)
    const record = usageMap.get("WDRCC4")!
    assert.equal(record.excludedCount, 1)
    assert.equal(serverStore.withdrawSummary("WDRCC4", "device-b"), true)
    assert.equal(record.finishedCount, 1)
    assert.equal(record.excludedCount, 0)
    assert.equal(serverStore.withdrawSummary("WDRCC4", "device-a"), true)
    assert.equal(record.finishedCount, 0)
    assert.equal(record.excludedCount, 0)
})

test("a repeat kept apart and a test run of the device go with it", () => {
    createRunningSession("WDRDD5")
    assert.equal(serverStore.addSummary(summary("WDRDD5", "device-a")), true)
    assert.equal(serverStore.addSummary(summary("WDRDD5", "device-a", { repeat: true })), true)
    assert.equal(serverStore.getRepeatSummaries("WDRDD5").length, 1)
    assert.equal(serverStore.addSummary({ ...summary("WDRDD5", "device-t"), isTest: true }), true)
    assert.equal(serverStore.getAggregates("WDRDD5")?.testSummaryCount, 1)

    assert.equal(serverStore.withdrawSummary("WDRDD5", "device-a"), true)
    assert.deepEqual(clientsOf("WDRDD5"), [])
    assert.equal(serverStore.getRepeatSummaries("WDRDD5").length, 0)
    assert.equal(serverStore.withdrawSummary("WDRDD5", "device-t"), true)
    assert.equal(serverStore.getAggregates("WDRDD5")?.testSummaryCount, 0)
})

test("the device's mark of a deletion that waits for the server goes with the session's stored state", () => {
    assert.equal(getSummaryWithdrawKey(" ab12cd "), "summary_withdraw_AB12CD")
    const removed: string[] = []
    clearQueuedSummaryRetry("ab12cd", { removeItem: (key) => { removed.push(key) } })
    assert.deepEqual(removed, [getSummaryQueueKey("AB12CD"), getSummaryWithdrawKey("AB12CD")])
})

test("the route answers with a success whether a summary was stored or not, and the page stops its sends first", () => {
    const route = fs.readFileSync(path.join(originalCwd, "src/app/api/summary/withdraw/route.ts"), "utf8")
    assert.match(route, /readBodyBounded\(req, MAX_BODY_BYTES\)/)
    assert.match(route, /serverStore\.withdrawSummary\(body\.sessionCode\.trim\(\)\.toUpperCase\(\), body\.clientId, \{ runId: body\.runId, summaryId: body\.summaryId \}\)/)
    assert.match(route, /ACK_SUMMARY_WITHDRAWN/)
    assert.match(route, /ACK_NOTHING_STORED/)
    // the store's log line names the session, not the device
    const store = fs.readFileSync(path.join(originalCwd, "src/lib/serverStore.ts"), "utf8")
    assert.match(store, /\[SUMMARY_WITHDRAWN\] Session: \$\{sessionCode\}`/)

    const page = fs.readFileSync(path.join(originalCwd, "src/app/_screens/result-page.tsx"), "utf8")
    const handler = page.slice(page.indexOf("const handleEndSharing"), page.indexOf("// a deletion the server never confirmed"))
    for (const step of ["sharingEndedRef.current = true", "cancelPendingRetry()", "sendAbortRef.current?.abort()", "safeLocalStorage.removeItem(queueKey)", "setShareSummary(false)", "setSummaryAccepted(false)", "void requestSummaryDeletion()"]) {
        assert.ok(handler.includes(step), step)
    }
    assert.ok(handler.indexOf("setShareSummary(false)") < handler.indexOf("void requestSummaryDeletion()"))
    // asked before it happens, and the send carries the signal that stops it
    assert.match(page, /open=\{showEndSharingConfirm\}/)
    assert.match(page, /signal: abortController\.signal/)
    // every language carries the texts
    for (const code of ["de", "en", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) {
        const messages = JSON.parse(fs.readFileSync(path.join(originalCwd, `messages/${code}.json`), "utf8"))
        const submission = messages.pages.result.submission as Record<string, string>
        for (const key of ["endSharingButton", "endSharingConfirmTitle", "endSharingConfirmBody", "endSharingConfirmButton", "endSharingCancelButton", "endSharingWorking", "endSharingDone", "endSharingNothing", "endSharingFailed", "endSharingFailedHint", "endSharingRetryButton"]) {
            assert.ok(typeof submission[key] === "string" && submission[key].length > 0, `${code} ${key}`)
        }
    }
})
