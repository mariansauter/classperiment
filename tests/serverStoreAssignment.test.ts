import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { computeFramingSummary, contentAt, type FramingRecord } from "../src/lib/tasks/framingLogic"

// v0.14.0: the server half of the random assignment. Isolation as in
// tests/serverStoreReset.test.ts: the store is loaded from a temporary
// working directory so no snapshot of the project is read or written.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-assign-test-"))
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

function createFraming(code: string) {
    serverStore.createSession(code, { taskName: "framing", taskVersion: "1.0", config: {} })
}

function start(code: string) {
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

function framingSummary(sessionCode: string, clientId: string, frame: "gain" | "loss", content: "safe" | "risky" | null, runId?: string, optionOrder: "SR" | "RS" = "SR"): SummaryEvent {
    const choice: "A" | "B" | null = content === null ? null : contentAt("A", optionOrder) === content ? "A" : "B"
    const record: FramingRecord = {
        kind: "decision", frame, optionOrder, choice, content, skipped: content === null, rtMs: 8000, language: "en", materialVersion: "1", timestampIso: new Date().toISOString()
    }
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `summary-${clientId}`,
        taskName: "framing",
        taskVersion: "1.0",
        summary: { ...computeFramingSummary([record]) },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 1, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "assignment-test", viewportWidth: 390, viewportHeight: 844 },
        runId,
        sentAtIso: new Date().toISOString()
    }
}

test("a task without a design gets no assignment; before the start nothing is assigned", () => {
    serverStore.createSession("NODSGN", { taskName: "stroop_short", taskVersion: "1.0", config: { trialsCount: 24 } })
    assert.deepEqual(serverStore.assignParticipant("NODSGN", "c1"), { ok: true, assignment: null, runId: serverStore.getSession("NODSGN")?.runId })

    createFraming("WAIT01")
    assert.deepEqual(serverStore.assignParticipant("WAIT01", "c1"), { ok: false, code: "session_not_running" })
    assert.deepEqual(serverStore.assignParticipant("NOPE01", "c1"), { ok: false, code: "session_not_found" })
})

test("20 first starts give 10 and 10, 21 give 10 and 11; a device keeps its versions", () => {
    createFraming("BAL001")
    start("BAL001")
    const frames: string[] = []
    for (let index = 0; index < 21; index++) {
        const result = serverStore.assignParticipant("BAL001", `device-${index}`)
        assert.ok(result.ok && result.assignment)
        assert.ok(["gain", "loss"].includes(result.assignment.frame))
        assert.ok(["SR", "RS"].includes(result.assignment.optionOrder))
        frames.push(result.assignment.frame)
    }
    const count = (level: string, upTo: number) => frames.slice(0, upTo).filter((frame) => frame === level).length
    assert.equal(count("gain", 20), 10)
    assert.equal(count("loss", 20), 10)
    assert.deepEqual([count("gain", 21), count("loss", 21)].sort(), [10, 11])
    // every moment within one
    for (let upTo = 1; upTo <= 21; upTo++) assert.ok(Math.abs(count("gain", upTo) - count("loss", upTo)) <= 1)
    // the same device asks again: the same versions, the counts unchanged
    const again = serverStore.assignParticipant("BAL001", "device-3")
    assert.ok(again.ok)
    assert.deepEqual(again.assignment, serverStore.getAssignment("BAL001", "device-3"))
    const groups = serverStore.getAggregates("BAL001")?.groups
    assert.equal(groups?.groups.reduce((sum, group) => sum + group.counts.assigned, 0), 21)
    // the dashboard read without the token learns nothing about the groups
    const { toRestrictedAggregates } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")
    assert.equal(toRestrictedAggregates(serverStore.getAggregates("BAL001")!).groups, null)
})

test("a phone of the previous run is refused until it syncs; a reset assigns afresh; the test lane draws without a record", () => {
    createFraming("RUN001")
    start("RUN001")
    const runId = serverStore.getSession("RUN001")?.runId
    assert.ok(runId)
    assert.equal(serverStore.assignParticipant("RUN001", "p1", runId).ok, true)
    assert.deepEqual(serverStore.assignParticipant("RUN001", "p2", "OLDRUN0000000000"), { ok: false, code: "run_mismatch" })
    const first = serverStore.getAssignment("RUN001", "p1")
    assert.ok(first)
    serverStore.resetSession("RUN001")
    assert.equal(serverStore.getAssignment("RUN001", "p1"), null)
    assert.deepEqual(serverStore.assignParticipant("RUN001", "p1"), { ok: false, code: "session_not_running" })
    // the test lane
    const drawn = serverStore.drawTestAssignment("RUN001")
    assert.ok(drawn && ["gain", "loss"].includes(drawn.frame))
    assert.equal(serverStore.getAssignment("RUN001", "anything"), null)
})

test("a client id of __proto__ is an ordinary key, not the prototype", () => {
    createFraming("PROTO1")
    start("PROTO1")
    const result = serverStore.assignParticipant("PROTO1", "__proto__")
    assert.ok(result.ok && result.assignment)
    assert.ok(["gain", "loss"].includes(result.assignment.frame))
    const other = serverStore.assignParticipant("PROTO1", "constructor")
    assert.ok(other.ok && other.assignment)
    assert.equal(serverStore.getAggregates("PROTO1")?.groups?.groups.reduce((sum, group) => sum + group.counts.assigned, 0), 2)
    assert.equal(serverStore.getAssignment("PROTO1", "__proto__"), result.assignment)
    // a plain object was not polluted
    assert.equal(({} as Record<string, unknown>).frame, undefined)
})

test("a summary is stamped with the server's assignment, never the device's word; groups count started, completed and evaluable", () => {
    createFraming("STAMP1")
    start("STAMP1")
    const runId = serverStore.getSession("STAMP1")?.runId
    const assigned = serverStore.assignParticipant("STAMP1", "s1", runId)
    assert.ok(assigned.ok && assigned.assignment)
    const frame = assigned.assignment.frame as "gain" | "loss"
    const other = frame === "gain" ? "loss" : "gain"
    // the device claims the other wording: the server's record wins
    const event = framingSummary("STAMP1", "s1", other, "risky", runId)
    event.assignment = { frame: other, optionOrder: "RS" }
    serverStore.markStarted("STAMP1", "s1")
    assert.equal(serverStore.addSummary(event), true)
    const stored = serverStore.getSummaries("STAMP1")[0]
    assert.deepEqual(stored.assignment, assigned.assignment)
    const groups = serverStore.getAggregates("STAMP1")?.groups
    assert.ok(groups)
    const own = groups.groups.find((group) => group.id === frame)!
    assert.deepEqual(own.counts, { assigned: 1, started: 1, completed: 1, evaluable: 1, complete: 1, partial: 0, noneValid: 0 })
    assert.equal(groups.outcomes[0].groups.find((group) => group.id === frame)?.metric?.mean, 100)
    // a device the server never assigned sends a summary: stored, but in no group
    assert.equal(serverStore.addSummary(framingSummary("STAMP1", "stranger", "gain", "safe", runId)), true)
    assert.equal(serverStore.getSummaries("STAMP1").find((item) => item.clientId === "stranger")?.assignment, undefined)
    assert.equal(serverStore.getAggregates("STAMP1")?.groups?.groups.reduce((sum, group) => sum + group.counts.completed, 0), 1)
    // a skipped decision is completed but not evaluable
    const skipper = serverStore.assignParticipant("STAMP1", "s2", runId)
    assert.ok(skipper.ok && skipper.assignment)
    assert.equal(serverStore.addSummary(framingSummary("STAMP1", "s2", skipper.assignment.frame as "gain", null, runId)), true)
    const after2 = serverStore.getAggregates("STAMP1")?.groups?.groups.find((group) => group.id === skipper.assignment!.frame)!
    assert.equal(after2.counts.completed >= 1, true)
    assert.equal(after2.counts.evaluable, after2.counts.completed - 1)
})

test("a simulated class is assigned in balanced blocks and its wordings follow the assignment", () => {
    createFraming("SIM001")
    start("SIM001")
    const runId = serverStore.getSession("SIM001")?.runId
    const seedAssignment = serverStore.assignParticipant("SIM001", "seed", runId)
    assert.ok(seedAssignment.ok && seedAssignment.assignment)
    // the seed records what the server assigned, as the runner does
    assert.equal(serverStore.addSummary(framingSummary("SIM001", "seed", seedAssignment.assignment.frame as "gain", "risky", runId, seedAssignment.assignment.optionOrder as "SR")), true)
    const result = serverStore.simulateClass("SIM001", 25)
    assert.deepEqual(result, { ok: true, added: 25 })
    const groups = serverStore.getAggregates("SIM001")?.groups
    assert.ok(groups)
    const assigned = groups.groups.map((group) => group.counts.assigned)
    assert.equal(assigned.reduce((sum, count) => sum + count, 0), 26)
    assert.ok(Math.abs(assigned[0] - assigned[1]) <= 1)
    for (const event of serverStore.getSummaries("SIM001")) {
        assert.ok(event.assignment)
        assert.equal(event.summary.frame, event.assignment.frame)
        assert.equal(event.summary.optionOrder, event.assignment.optionOrder)
    }
    assert.equal(serverStore.getSession("SIM001")?.isTest, true)
})
