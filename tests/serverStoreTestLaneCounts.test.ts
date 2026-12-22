import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { computeFramingSummary, contentAt, type FramingRecord } from "../src/lib/tasks/framingLogic"
import { deriveMainResultCounts, mainResultFinished } from "../src/lib/tasks/instructorPresenter"

// v0.17.11: the instructor's test run in the counts. A dry run on the test
// lane (or an isTest seed through the API, whose joined/started pings carry
// no test flag) left the device in the started count while its summary went
// to the test lane: the counts line read "not finished 1". Isolation as in
// tests/serverStoreReset.test.ts: the store is loaded from a temporary
// working directory so no snapshot of the project is read or written.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-test-lane-counts-"))
process.chdir(tempDir)
delete process.env.DATABASE_URL

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { serverStore, toRestrictedAggregates } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { flushStateSnapshotSync } = require("../src/lib/server/statePersistence") as typeof import("../src/lib/server/statePersistence")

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

let counter = 0

function createRunning(code: string, taskName: string, config: Record<string, unknown> = {}) {
    serverStore.createSession(code, { taskName, taskVersion: "1.0", config })
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

function afpEvent(sessionCode: string, clientId: string, effect: number, isTest = false): SummaryEvent {
    counter++
    const base = 560
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `afp-${clientId}-${counter}`,
        taskName: "affective_priming",
        taskVersion: "1.0",
        summary: {
            primingEffect: effect, effectReason: null, matchRt: base + 8, mismatchRt: base + 8 + effect,
            ppRt: base, nnRt: base + 16, pnRt: base + effect, npRt: base + 16 + effect, accuracy: 92, mainTrials: 96
        },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 96, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test-lane-counts", viewportWidth: 1280, viewportHeight: 800, deviceClass: "laptop" },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date(Date.now() + counter).toISOString(),
        ...(isTest ? { isTest: true } : {})
    }
}

function framingEvent(sessionCode: string, clientId: string, frame: "gain" | "loss", isTest = false): SummaryEvent {
    counter++
    const record: FramingRecord = {
        kind: "decision", frame, optionOrder: "SR", choice: "A", content: contentAt("A", "SR"), skipped: false, rtMs: 8000, language: "en", materialVersion: "1", timestampIso: new Date().toISOString()
    }
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `framing-${clientId}-${counter}`,
        taskName: "framing",
        taskVersion: "1.0",
        summary: { ...computeFramingSummary([record]) },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 1, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test-lane-counts", viewportWidth: 1280, viewportHeight: 800 },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date(Date.now() + counter).toISOString(),
        ...(isTest ? { isTest: true } : {})
    }
}

// the dashboard's counts line (session-page.tsx: the session counts handed to
// the results section, then deriveMainResultCounts)
function countsLine(sessionCode: string) {
    const aggregates = serverStore.getAggregates(sessionCode)
    assert.ok(aggregates)
    const participantCount = aggregates.participantCount
    const startedCount = Math.max(aggregates.startedCount ?? 0, participantCount)
    const presenter = aggregates.presenter
    assert.ok(presenter?.mainResult)
    return deriveMainResultCounts({
        started: startedCount + aggregates.repeatRunCount,
        finished: mainResultFinished(presenter, participantCount + aggregates.repeatRunCount, aggregates.afterRevealCount),
        valid: presenter.mainResult.valid,
        afterReveal: aggregates.afterRevealCount
    })
}

test("an isTest seed with joined and started pings is neither joined, started nor not finished", () => {
    createRunning("TLC001", "affective_priming")
    // the regression testers' seed: plain pings, then a test summary
    serverStore.markJoined("TLC001", "seed", null, "laptop")
    serverStore.markStarted("TLC001", "seed", "laptop")
    assert.equal(serverStore.addSummary(afpEvent("TLC001", "seed", 30, true)), true)

    const seeded = serverStore.getAggregates("TLC001")
    assert.ok(seeded)
    assert.equal(seeded.testSummaryCount, 1)
    assert.equal(seeded.participantCount, 0)
    assert.equal(seeded.joinedCount, 0)
    assert.equal(seeded.startedCount, 0)

    // "Simulate class": 25 synthetic students joined, started and finished
    const simulated = serverStore.simulateClass("TLC001", 25)
    assert.deepEqual(simulated, { ok: true, added: 25 })
    const aggregates = serverStore.getAggregates("TLC001")
    assert.ok(aggregates)
    assert.equal(aggregates.participantCount, 25)
    assert.equal(aggregates.joinedCount, 25)
    assert.equal(aggregates.startedCount, 25)
    assert.equal(aggregates.testSummaryCount, 1)
    const line = countsLine("TLC001")
    assert.equal(line.started, 25)
    assert.equal(line.finished, 25)
    assert.equal(line.notFinished, 0)
    // the restricted dashboard reads the same counters
    const restricted = toRestrictedAggregates(aggregates)
    assert.equal(restricted.startedCount, 25)
    assert.equal(restricted.joinedCount, 25)
})

test("a real student who started and has not finished still counts as not finished", () => {
    createRunning("TLC002", "affective_priming")
    serverStore.markJoined("TLC002", "seed", null, "laptop")
    serverStore.markStarted("TLC002", "seed", "laptop")
    serverStore.addSummary(afpEvent("TLC002", "seed", 30, true))
    serverStore.simulateClass("TLC002", 4)
    // a student on the task screen
    serverStore.markJoined("TLC002", "s-running", null, "phone")
    serverStore.markStarted("TLC002", "s-running", "phone")
    // a student still on the instructions page
    serverStore.markJoined("TLC002", "s-joined", null, "phone")

    const aggregates = serverStore.getAggregates("TLC002")
    assert.ok(aggregates)
    assert.equal(aggregates.joinedCount, 6)
    assert.equal(aggregates.startedCount, 5)
    const line = countsLine("TLC002")
    assert.equal(line.started, 5)
    assert.equal(line.finished, 4)
    assert.equal(line.notFinished, 1)
})

test("a device with a test summary and a real summary counts as a student", () => {
    createRunning("TLC003", "affective_priming")
    serverStore.markJoined("TLC003", "both", null, "laptop")
    serverStore.markStarted("TLC003", "both", "laptop")
    serverStore.addSummary(afpEvent("TLC003", "both", 20, true))
    serverStore.addSummary(afpEvent("TLC003", "both", 25))
    serverStore.markJoined("TLC003", "real", null, "laptop")
    serverStore.markStarted("TLC003", "real", "laptop")
    serverStore.addSummary(afpEvent("TLC003", "real", 15))

    const aggregates = serverStore.getAggregates("TLC003")
    assert.ok(aggregates)
    assert.equal(aggregates.testSummaryCount, 1)
    assert.equal(aggregates.participantCount, 2)
    assert.equal(aggregates.joinedCount, 2)
    assert.equal(aggregates.startedCount, 2)
    assert.equal(countsLine("TLC003").notFinished, 0)
})

test("without a test summary the counters are unchanged", () => {
    createRunning("TLC004", "affective_priming")
    serverStore.markJoined("TLC004", "a", null, "laptop")
    serverStore.markStarted("TLC004", "a", "laptop")
    serverStore.markJoined("TLC004", "b", null, "laptop")
    serverStore.addSummary(afpEvent("TLC004", "a", 10))
    const aggregates = serverStore.getAggregates("TLC004")
    assert.equal(aggregates?.joinedCount, 2)
    assert.equal(aggregates?.startedCount, 1)
    assert.equal(aggregates?.testSummaryCount, 0)
})

test("between subjects: the test lane's assigned device is no group member", () => {
    createRunning("TLC005", "framing")
    // an API seed that asked for a real assignment before its test summary
    serverStore.markJoined("TLC005", "seed", null, "laptop")
    serverStore.markStarted("TLC005", "seed", "laptop")
    const seedAssignment = serverStore.assignParticipant("TLC005", "seed")
    assert.equal(seedAssignment.ok, true)
    const seedFrame = seedAssignment.ok ? seedAssignment.assignment?.frame : undefined
    assert.ok(seedFrame === "gain" || seedFrame === "loss")
    serverStore.addSummary(framingEvent("TLC005", "seed", seedFrame, true))

    const seeded = serverStore.getAggregates("TLC005")
    assert.ok(seeded?.groups)
    assert.equal(seeded.groups.groups.reduce((sum, group) => sum + group.counts.assigned, 0), 0)
    assert.equal(seeded.groups.groups.reduce((sum, group) => sum + group.counts.started, 0), 0)

    // two real students: one finished, one still running
    for (const clientId of ["g1", "g2"]) {
        serverStore.markJoined("TLC005", clientId, null, "phone")
        serverStore.markStarted("TLC005", clientId, "phone")
    }
    const g1 = serverStore.assignParticipant("TLC005", "g1")
    serverStore.assignParticipant("TLC005", "g2")
    const g1Frame = g1.ok ? g1.assignment?.frame : undefined
    assert.ok(g1Frame === "gain" || g1Frame === "loss")
    serverStore.addSummary(framingEvent("TLC005", "g1", g1Frame))

    const aggregates = serverStore.getAggregates("TLC005")
    assert.ok(aggregates?.groups)
    const totals = aggregates.groups.groups.reduce((sum, group) => ({
        assigned: sum.assigned + group.counts.assigned,
        started: sum.started + group.counts.started,
        completed: sum.completed + group.counts.completed
    }), { assigned: 0, started: 0, completed: 0 })
    assert.deepEqual(totals, { assigned: 2, started: 2, completed: 1 })
    assert.equal(aggregates.startedCount, 2)
    assert.equal(aggregates.joinedCount, 2)
})

// --- The test lane after a restart and beyond the lane's ring (v0.17.11) ------
// The test summaries are memory-only, the joined/started pings are in the
// snapshot. The lane's device ids are kept in the snapshot as well, so a
// restart (a deploy, a crash) does not bring "not finished 1" back.

function groupTotals(groups: { groups: Array<{ counts: { assigned: number, started: number, completed: number } }> } | null | undefined) {
    return (groups?.groups ?? []).reduce((sum, group) => ({
        assigned: sum.assigned + group.counts.assigned,
        started: sum.started + group.counts.started,
        completed: sum.completed + group.counts.completed
    }), { assigned: 0, started: 0, completed: 0 })
}

test("a device trimmed from the test lane's ring stays out of the counts", () => {
    createRunning("TLC006", "affective_priming")
    // six test devices with plain pings: the ring keeps the five newest summaries
    for (let index = 0; index < 6; index++) {
        serverStore.markJoined("TLC006", `t${index}`, null, "laptop")
        serverStore.markStarted("TLC006", `t${index}`, "laptop")
        assert.equal(serverStore.addSummary(afpEvent("TLC006", `t${index}`, 20 + index, true)), true)
    }
    let aggregates = serverStore.getAggregates("TLC006")
    assert.equal(aggregates?.testSummaryCount, 5)
    assert.equal(aggregates?.joinedCount, 0)
    assert.equal(aggregates?.startedCount, 0)
    // a real student still counts
    serverStore.markJoined("TLC006", "real", null, "phone")
    serverStore.markStarted("TLC006", "real", "phone")
    aggregates = serverStore.getAggregates("TLC006")
    assert.equal(aggregates?.joinedCount, 1)
    assert.equal(aggregates?.startedCount, 1)
})

test("after a restart the test lane's device is neither joined, started nor a group member", () => {
    createRunning("TLC007", "affective_priming")
    serverStore.markJoined("TLC007", "seed", null, "laptop")
    serverStore.markStarted("TLC007", "seed", "laptop")
    serverStore.addSummary(afpEvent("TLC007", "seed", 30, true))
    serverStore.simulateClass("TLC007", 5)
    createRunning("TLC008", "framing")
    serverStore.markJoined("TLC008", "seed", null, "laptop")
    serverStore.markStarted("TLC008", "seed", "laptop")
    const seedAssignment = serverStore.assignParticipant("TLC008", "seed")
    const seedFrame = seedAssignment.ok ? seedAssignment.assignment?.frame : undefined
    assert.ok(seedFrame === "gain" || seedFrame === "loss")
    serverStore.addSummary(framingEvent("TLC008", "seed", seedFrame, true))
    const before = serverStore.getAggregates("TLC007")
    assert.deepEqual({ joined: before?.joinedCount, started: before?.startedCount, participants: before?.participantCount, test: before?.testSummaryCount }, { joined: 5, started: 5, participants: 5, test: 1 })
    assert.deepEqual(groupTotals(serverStore.getAggregates("TLC008")?.groups), { assigned: 0, started: 0, completed: 0 })

    // the snapshot holds the lane's device ids, never its test summaries
    flushStateSnapshotSync()
    const snapshot = JSON.parse(fs.readFileSync(path.join(process.cwd(), ".data", "session-state.json"), "utf8")) as {
        testLane: Array<[string, string[]]>
        summaries: Array<[string, Array<[string, SummaryEvent]>]>
        started: Array<[string, string[]]>
    }
    assert.deepEqual(snapshot.testLane.find(([code]) => code === "TLC007")?.[1], ["seed"])
    assert.deepEqual(snapshot.testLane.find(([code]) => code === "TLC008")?.[1], ["seed"])
    assert.ok(snapshot.started.find(([code]) => code === "TLC007")?.[1].includes("seed"))
    assert.equal(new Map(snapshot.summaries.find(([code]) => code === "TLC007")?.[1] ?? []).has("seed"), false)
    assert.equal(snapshot.summaries.some(([, events]) => events.some(([, event]) => event.isTest === true)), false)

    // a fresh process rehydrates it (the compiled store, in the same working directory)
    const env = { ...process.env }
    delete env.DATABASE_URL
    const store = path.join(__dirname, "..", "src", "lib", "serverStore.js")
    const probe = `const { serverStore } = require(${JSON.stringify(store)});
const a = serverStore.getAggregates("TLC007");
const g = serverStore.getAggregates("TLC008").groups;
const totals = g.groups.reduce((s, x) => ({ assigned: s.assigned + x.counts.assigned, started: s.started + x.counts.started }), { assigned: 0, started: 0 });
process.stdout.write(JSON.stringify({ joined: a.joinedCount, started: a.startedCount, participants: a.participantCount, test: a.testSummaryCount, groups: totals }));
process.exit(0)`
    const child = spawnSync(process.execPath, ["-e", probe], { cwd: process.cwd(), env, encoding: "utf8" })
    assert.equal(child.status, 0, child.stderr)
    // the dry run's confirmation is gone (memory-only), the device stays out
    assert.deepEqual(JSON.parse(child.stdout.trim().split("\n").pop() as string), {
        joined: 5, started: 5, participants: 5, test: 0, groups: { assigned: 0, started: 0 }
    })
})

test("a reset and a purge clear the test lane's devices", () => {
    createRunning("TLC009", "affective_priming")
    serverStore.markStarted("TLC009", "seed", "laptop")
    serverStore.addSummary(afpEvent("TLC009", "seed", 30, true))
    assert.equal(serverStore.getAggregates("TLC009")?.startedCount, 0)
    // a new run: the device that starts now is a student of that run
    serverStore.resetSession("TLC009")
    serverStore.markStarted("TLC009", "seed", "laptop")
    assert.equal(serverStore.getAggregates("TLC009")?.startedCount, 1)

    createRunning("TLC010", "affective_priming")
    serverStore.markStarted("TLC010", "seed", "laptop")
    serverStore.addSummary(afpEvent("TLC010", "seed", 30, true))
    serverStore.purgeSession("TLC010")
    flushStateSnapshotSync()
    const snapshot = JSON.parse(fs.readFileSync(path.join(process.cwd(), ".data", "session-state.json"), "utf8")) as { testLane: Array<[string, string[]]> }
    assert.equal(snapshot.testLane.some(([code]) => code === "TLC009" || code === "TLC010"), false)
})
