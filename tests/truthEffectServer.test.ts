import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import type { DeviceClass } from "../src/lib/deviceClass"
import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import type { TeForm } from "../src/lib/tasks/taskMetadata"
import { buildTeRunPlan, computeTruthEffectSummary, isPlannedRepeated, type TeEndRecord, type TeRecord } from "../src/lib/tasks/truthEffectLogic"
import { TE_MATERIAL, type TeStatement } from "../src/lib/tasks/truthEffectMaterials"

// v0.16.4: the truth effect in the store: the material form handed out in
// blocks of two, aborted runs and repeats stay out of the class figures and
// are counted (the methods block counts the repeats kept apart too), the
// reveal closes the collection, the item overview and the methods block
// never reach a dashboard without the key. Isolation as in
// tests/serverStoreReset.test.ts.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-te-test-"))
process.chdir(tempDir)
delete process.env.DATABASE_URL

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { serverStore, toRestrictedAggregates } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")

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

function createRunning(code: string) {
    serverStore.createSession(code, { taskName: "truth_effect", taskVersion: "1.0", config: {} })
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

// a complete run of a form: false new / false repeated / true ratings
function runSummary(form: TeForm, falseNew: number, falseRepeated: number, end: Partial<TeEndRecord> = {}, testCount = 24): Record<string, unknown> {
    const plan = buildTeRunPlan(form, 5)
    const rating = (statement: TeStatement) => (statement.truth ? 4 : isPlannedRepeated(statement, form) ? falseRepeated : falseNew)
    const records: TeRecord[] = [
        ...plan.exposure.map((statement, index): TeRecord => ({ kind: "exposure", isPractice: false, position: index + 1, itemId: statement.id, interest: 2, interestFirstMs: 1500, interestLastMs: 1500, interestChanges: 0, earlyPresses: 0, shownMs: 6002, voided: null, timestampIso: "2026-10-14T10:00:00.000Z" })),
        ...plan.test.slice(0, testCount).map((statement, index): TeRecord => ({ kind: "test", isPractice: false, position: index + 1, itemId: statement.id, rating: rating(statement), rtMs: 3800, mode: "pointer", status: "answered", earlyPresses: 0, interruptReason: null, timestampIso: "2026-10-14T10:00:00.000Z" })),
        { kind: "end", form, orderSeed: plan.seed, materialVersion: TE_MATERIAL.version, uiLanguage: "de", testComplete: testCount === 24, aborted: false, abortPhase: null, pauses: 0, repeat: false, practiced: false, ...end }
    ]
    return computeTruthEffectSummary(records) as unknown as Record<string, unknown>
}

let counter = 0
function event(code: string, clientId: string, summary: Record<string, unknown>, deviceClass: DeviceClass = "laptop", summaryId?: string): SummaryEvent {
    counter++
    return {
        version: "1.0", sessionCode: code, clientId, summaryId: summaryId ?? `te-${clientId}-${counter}`, taskName: "truth_effect", taskVersion: "1.0",
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 46, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "te-test", viewportWidth: 1280, viewportHeight: 800, deviceClass },
        runId: serverStore.getSession(code)?.runId,
        sentAtIso: new Date(Date.now() + counter).toISOString()
    }
}

function joinAndAssign(code: string, clientId: string, deviceClass: DeviceClass): TeForm {
    serverStore.markJoined(code, clientId, null, deviceClass)
    const assigned = serverStore.assignParticipant(code, clientId)
    assert.equal(assigned.ok, true)
    serverStore.markStarted(code, clientId, deviceClass)
    return (assigned.ok ? assigned.assignment?.form ?? "A" : "A") as TeForm
}

test("forms in blocks of two; aborted runs and repeats stay out and are counted; the item overview and methods only with the key", () => {
    createRunning("TE0101")
    const forms: TeForm[] = []
    const values: Array<[number, number]> = [[2, 3], [3, 3], [2, 4], [1, 2], [3, 4], [2, 2], [2, 3], [3, 5], [2, 3], [1, 3], [2, 2], [4, 4]]
    values.forEach(([falseNew, falseRepeated], index) => {
        const device: DeviceClass = index % 2 === 0 ? "laptop" : "phone"
        const form = joinAndAssign("TE0101", `v${index}`, device)
        forms.push(form)
        assert.equal(serverStore.addSummary(event("TE0101", `v${index}`, runSummary(form, falseNew, falseRepeated), device)), true)
    })
    // every block of two holds both forms
    for (let block = 0; block < forms.length / 2; block++) assert.deepEqual([forms[block * 2], forms[block * 2 + 1]].sort(), ["A", "B"])
    // an aborted run, a first run flagged as a repeat (statements seen on /try) and a repeat of v0
    const abortedForm = joinAndAssign("TE0101", "stop", "laptop")
    serverStore.addSummary(event("TE0101", "stop", runSummary(abortedForm, 2, 3, { aborted: true, abortPhase: "test", testComplete: false }, 6)))
    const seenForm = joinAndAssign("TE0101", "seen", "phone")
    serverStore.addSummary(event("TE0101", "seen", runSummary(seenForm, 1, 6, { repeat: true }), "phone"))
    assert.deepEqual(serverStore.ingestSummary(event("TE0101", "v0", runSummary(forms[0], 1, 6, { repeat: true }), "laptop", "te-v0-repeat")), { ok: true })

    const aggregates = serverStore.getAggregates("TE0101")!
    assert.equal(aggregates.participantCount, 14)
    assert.equal(aggregates.excludedCount, 2)
    assert.equal(aggregates.repeatRunCount, 1)
    const presenter = aggregates.presenter!
    assert.equal(presenter.hero.metric?.count, 12)
    assert.deepEqual(presenter.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["repeat", 2], ["aborted", 1], ["tooFew", 0]])
    const row = (id: string) => presenter.methods?.rows.find((item) => item.id === id)
    assert.equal(row("repeats")?.amount, 2)
    assert.equal(row("aborts")?.amount, 1)
    assert.equal(row("completedTests")?.amount, 12)
    assert.equal((row("validA")?.amount as number) + (row("validB")?.amount as number), 12)
    assert.equal(presenter.itemOverview?.count, 12)
    // the device split: six valid differences per device group
    assert.deepEqual(evaluateDeviceSplit(aggregates.devices).evaluableTotal, { laptop: 6, phone: 6 })
    // the design area: twelve plus two assigned devices in blocks of two
    const counts = aggregates.assignmentCounts!
    assert.deepEqual(counts.factors.map((factor) => factor.key), ["form"])
    assert.equal(counts.assigned, 14)
    // a dashboard without the key sees no results at all
    const restricted = toRestrictedAggregates(aggregates)
    assert.equal(restricted.presenter, null)
})

test("the reveal closes the collection; a run after it is counted apart, not evaluated", () => {
    createRunning("TE0102")
    const formA = joinAndAssign("TE0102", "a", "laptop")
    serverStore.addSummary(event("TE0102", "a", runSummary(formA, 2, 3)))
    serverStore.updateSessionState("TE0102", { revealStage: "aggregate" })
    const formB = joinAndAssign("TE0102", "b", "laptop")
    serverStore.addSummary(event("TE0102", "b", runSummary(formB, 1, 5)))
    const aggregates = serverStore.getAggregates("TE0102")!
    assert.equal(aggregates.afterRevealCount, 1)
    assert.equal(aggregates.presenter?.hero.metric?.count, 1)
    assert.equal(aggregates.presenter?.hero.metric?.mean, 1)
})
