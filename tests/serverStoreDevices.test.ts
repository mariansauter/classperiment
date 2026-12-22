import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import type { DeviceClass } from "../src/lib/deviceClass"
import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { buildSimulatedSummaryEvent, simulatedDeviceClass } from "../src/lib/simulateSummary"
import { computeFramingSummary, contentAt, type FramingRecord } from "../src/lib/tasks/framingLogic"

// v0.15.0: the server half of "results combined or by device". Isolation as
// in tests/serverStoreReset.test.ts: the store is loaded from a temporary
// working directory so no snapshot of the project is read or written.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-devices-test-"))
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

function createStroop(code: string) {
    serverStore.createSession(code, { taskName: "stroop_short", taskVersion: "1.0", config: { trialsCount: 24, timeoutMs: 2000 } })
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

let counter = 0
function stroopSummary(sessionCode: string, clientId: string, options?: { deviceClass?: string; effect?: number; excluded?: boolean; isTest?: boolean }): SummaryEvent {
    counter++
    const effect = options?.effect ?? 50 + counter
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `summary-${clientId}-${counter}`,
        taskName: "stroop_short",
        taskVersion: "1.0",
        summary: {
            trials: 24, medCongruent: 520, medIncongruent: 520 + effect,
            stroopEffect: effect, errCongruent: "2.0", errIncongruent: "4.0",
            suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false
        },
        quality: { suspectRate: options?.excluded ? 0.9 : 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "devices-test", viewportWidth: 1280, viewportHeight: 800, ...(options?.deviceClass ? { deviceClass: options.deviceClass as DeviceClass } : {}) },
        isTest: options?.isTest ? true : undefined,
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date(Date.now() + counter).toISOString()
    }
}

function storedDevice(sessionCode: string, clientId: string): DeviceClass | undefined {
    return serverStore.getSummaries(sessionCode).find((event) => event.clientId === clientId)?.deviceClass
}

test("the first ping of a device fixes its class; a later word of the same device never moves it", () => {
    createStroop("DEV001")
    assert.equal(serverStore.markJoined("DEV001", "c1", null, "phone"), true)
    assert.equal(serverStore.markStarted("DEV001", "c1", "laptop"), true)
    assert.equal(serverStore.addSummary(stroopSummary("DEV001", "c1", { deviceClass: "laptop" })), true)
    assert.equal(storedDevice("DEV001", "c1"), "phone")

    // a ping with a class the server does not know leaves no record
    serverStore.markJoined("DEV001", "c5", null, "watch" as DeviceClass)
    serverStore.addSummary(stroopSummary("DEV001", "c5", { deviceClass: "tablet" }))
    assert.equal(storedDevice("DEV001", "c5"), "tablet")
})

test("without a ping record the summary's own class counts, else the participation is unknown", () => {
    serverStore.addSummary(stroopSummary("DEV001", "c2", { deviceClass: "tablet" }))
    assert.equal(storedDevice("DEV001", "c2"), "tablet")
    serverStore.addSummary(stroopSummary("DEV001", "c3"))
    assert.equal(storedDevice("DEV001", "c3"), "unknown")
    // the fallback is no record: the device's later word still counts
    serverStore.markStarted("DEV001", "c3", "phone")
    serverStore.addSummary(stroopSummary("DEV001", "c3", { deviceClass: "phone" }))
    assert.equal(storedDevice("DEV001", "c3"), "phone")
    // a class the parser would drop: the store does not trust it either
    serverStore.addSummary(stroopSummary("DEV001", "c4", { deviceClass: "desktop" }))
    assert.equal(storedDevice("DEV001", "c4"), "unknown")
    // the summary's class becomes the record: a later ping cannot change it
    serverStore.markStarted("DEV001", "c2", "phone")
    serverStore.addSummary(stroopSummary("DEV001", "c2", { deviceClass: "phone" }))
    assert.equal(storedDevice("DEV001", "c2"), "tablet")
})

test("a client id of __proto__ is an ordinary device, not the prototype", () => {
    serverStore.markJoined("DEV001", "__proto__", null, "phone")
    serverStore.addSummary(stroopSummary("DEV001", "__proto__", { deviceClass: "laptop" }))
    assert.equal(storedDevice("DEV001", "__proto__"), "phone")
    assert.equal(({} as Record<string, unknown>).laptop, undefined)
})

test("a reset forgets the devices of the run", () => {
    serverStore.resetSession("DEV001")
    serverStore.updateSessionState("DEV001", { status: "running", startedAtIso: new Date().toISOString() })
    serverStore.markJoined("DEV001", "c1", null, "laptop")
    serverStore.addSummary(stroopSummary("DEV001", "c1", { deviceClass: "laptop" }))
    assert.equal(storedDevice("DEV001", "c1"), "laptop")
})

test("the aggregates carry the same results per device class; quality-excluded rows and the restricted view carry none", () => {
    createStroop("DEV002")
    for (let index = 0; index < 6; index++) {
        serverStore.markJoined("DEV002", `l${index}`, null, "laptop")
        serverStore.addSummary(stroopSummary("DEV002", `l${index}`, { effect: 40 + index }))
    }
    for (let index = 0; index < 5; index++) {
        serverStore.markJoined("DEV002", `p${index}`, null, "phone")
        serverStore.addSummary(stroopSummary("DEV002", `p${index}`, { effect: 80 + index }))
    }
    serverStore.addSummary(stroopSummary("DEV002", "t1", { deviceClass: "tablet", effect: 60 }))
    // a phone whose trials were mostly suspect: stored, exported, but in no class result
    serverStore.markJoined("DEV002", "p9", null, "phone")
    serverStore.addSummary(stroopSummary("DEV002", "p9", { effect: 300, excluded: true }))

    const aggregates = serverStore.getAggregates("DEV002")
    assert.ok(aggregates?.devices)
    assert.deepEqual(aggregates.devices.counts, { laptop: 6, phone: 5, tablet: 1, unknown: 0 })
    // the diagnostics see the excluded phone too
    assert.deepEqual(aggregates.devices.allCounts, { laptop: 6, phone: 6, tablet: 1, unknown: 0 })
    assert.equal(aggregates.devices.laptop.count, 6)
    assert.equal(aggregates.devices.phone.count, 5)
    assert.equal(aggregates.devices.laptop.presenter?.hero.metric?.count, 6)
    assert.equal(aggregates.devices.phone.presenter?.hero.metric?.count, 5)
    // the device means are the means of that device's rows, the combined mean is over everyone
    assert.equal(Math.round(aggregates.devices.laptop.presenter!.hero.metric!.mean), 43)
    assert.equal(Math.round(aggregates.devices.phone.presenter!.hero.metric!.mean), 82)
    assert.equal(aggregates.presenter?.hero.metric?.count, 12)
    assert.equal(aggregates.devices.laptop.groups, null)

    const evaluation = evaluateDeviceSplit(aggregates.devices)
    assert.equal(evaluation.available, true)
    assert.equal(evaluation.smallGroups, true)
    assert.equal(evaluation.restCount, 1)

    // the cached read returns the same split
    const again = serverStore.getAggregates("DEV002")
    assert.deepEqual(again?.devices?.counts, aggregates.devices.counts)
    assert.equal(toRestrictedAggregates(aggregates).devices, null)
})

function framingSummary(sessionCode: string, clientId: string, frame: "gain" | "loss", content: "safe" | "risky" | null, optionOrder: "SR" | "RS" = "SR"): SummaryEvent {
    const choice: "A" | "B" | null = content === null ? null : contentAt("A", optionOrder) === content ? "A" : "B"
    const record: FramingRecord = {
        kind: "decision", frame, optionOrder, choice, content, skipped: content === null, rtMs: 8000, language: "en", materialVersion: "1", timestampIso: new Date().toISOString()
    }
    counter++
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `summary-${clientId}`,
        taskName: "framing",
        taskVersion: "1.0",
        summary: { ...computeFramingSummary([record]) },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 1, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "devices-test", viewportWidth: 390, viewportHeight: 844 },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date(Date.now() + counter).toISOString()
    }
}

test("between subjects: the comparison per device counts that device's assigned devices and summaries only", () => {
    serverStore.createSession("DEV003", { taskName: "framing", taskVersion: "1.0", config: {} })
    serverStore.updateSessionState("DEV003", { status: "running", startedAtIso: new Date().toISOString() })
    const devices: Array<[string, DeviceClass]> = [["a1", "laptop"], ["a2", "laptop"], ["a3", "phone"], ["a4", "phone"], ["a5", "tablet"], ["a6", "laptop"]]
    for (const [clientId, deviceClass] of devices) {
        serverStore.markJoined("DEV003", clientId, null, deviceClass)
        const result = serverStore.assignParticipant("DEV003", clientId)
        assert.equal(result.ok, true)
        if (!result.ok || !result.assignment) continue
        serverStore.markStarted("DEV003", clientId, deviceClass)
        // the last laptop never finishes
        if (clientId === "a6") continue
        serverStore.addSummary(framingSummary("DEV003", clientId, result.assignment.frame as "gain" | "loss", "risky", result.assignment.optionOrder as "SR" | "RS"))
    }

    const aggregates = serverStore.getAggregates("DEV003")
    assert.ok(aggregates?.devices)
    const sumCounts = (key: "assigned" | "started" | "completed") => (groups: typeof aggregates.groups) => groups!.groups.reduce((sum, group) => sum + group.counts[key], 0)
    assert.equal(sumCounts("assigned")(aggregates.groups), 6)
    assert.equal(sumCounts("completed")(aggregates.groups), 5)
    assert.equal(sumCounts("assigned")(aggregates.devices.laptop.groups), 3)
    assert.equal(sumCounts("started")(aggregates.devices.laptop.groups), 3)
    assert.equal(sumCounts("completed")(aggregates.devices.laptop.groups), 2)
    assert.equal(sumCounts("assigned")(aggregates.devices.phone.groups), 2)
    assert.equal(sumCounts("completed")(aggregates.devices.phone.groups), 2)
    assert.deepEqual(aggregates.devices.counts, { laptop: 2, phone: 2, tablet: 1, unknown: 0 })

    // too few per device and version: the split stays closed and names the cells
    const evaluation = evaluateDeviceSplit(aggregates.devices)
    assert.equal(evaluation.available, false)
    assert.equal(evaluation.reason, "too_few")
    assert.equal(evaluation.cells?.length, 4)
    assert.ok(evaluation.cells!.every((cell) => cell.count < 5))
})

// the simulated values draw from Math.random; a fixed generator keeps the
// skipped decisions of the framing students (4 %) the same on every run
function withSeededMathRandom<T>(seed: number, run: () => T): T {
    const original = Math.random
    let state = seed >>> 0
    // mulberry32
    Math.random = () => {
        state = (state + 0x6d2b79f5) >>> 0
        let t = state
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    try {
        return run()
    } finally {
        Math.random = original
    }
}

const simulatedOf = (sessionCode: string) => serverStore.getSummaries(sessionCode).filter((event) => event.meta.userAgent === "cogclass-simulated-student")

test("a simulated class brings the device mix of a lecture hall, and a further click continues it", () => {
    createStroop("DEV004")
    serverStore.addSummary(stroopSummary("DEV004", "instructor", { deviceClass: "laptop", isTest: true }))
    assert.deepEqual(serverStore.simulateClass("DEV004", 25), { ok: true, added: 25 })
    const aggregates = serverStore.getAggregates("DEV004")
    assert.ok(aggregates?.devices)
    // about 70 % phones, 25 % laptops, 5 % tablets (v0.21.0): 25 in a row
    // hold 6 or 7 laptops and 1 or 2 tablets
    const { allCounts } = aggregates.devices
    assert.equal(allCounts.laptop + allCounts.phone + allCounts.tablet, 25)
    assert.equal(allCounts.unknown, 0)
    assert.ok(allCounts.laptop >= 6 && allCounts.laptop <= 7, JSON.stringify(allCounts))
    assert.ok(allCounts.tablet >= 1 && allCounts.tablet <= 2, JSON.stringify(allCounts))
    // every simulated student carries the class its summary reports
    assert.ok(simulatedOf("DEV004").every((event) => event.deviceClass === event.meta.deviceClass))
    // the dashboard's device split card: both groups shown, the tablets
    // in the combined view only
    const evaluation = evaluateDeviceSplit(aggregates.devices)
    assert.equal(evaluation.available, true, JSON.stringify(evaluation))
    assert.equal(evaluation.restCount, allCounts.tablet)
    // a second click continues the cycle: 40 in a row hold exactly 10
    // laptops, 28 phones and 2 tablets
    assert.deepEqual(serverStore.simulateClass("DEV004", 15), { ok: true, added: 15 })
    assert.deepEqual(serverStore.getAggregates("DEV004")?.devices?.allCounts, { laptop: 10, phone: 28, tablet: 2, unknown: 0 })
})

test("a between-subjects rehearsal: two clicks of 25 open the view by device in every version", () => {
    serverStore.createSession("DEV005", { taskName: "framing", taskVersion: "1.0", config: {} })
    serverStore.updateSessionState("DEV005", { status: "running", startedAtIso: new Date().toISOString() })
    serverStore.addSummary({ ...framingSummary("DEV005", "seed", "gain", "risky"), isTest: true })
    withSeededMathRandom(2026, () => {
        assert.deepEqual(serverStore.simulateClass("DEV005", 25), { ok: true, added: 25 })
        assert.deepEqual(serverStore.simulateClass("DEV005", 25), { ok: true, added: 25 })
    })
    const framingAggregates = serverStore.getAggregates("DEV005")
    assert.ok(framingAggregates?.devices)
    // each version: 25 students in a row of its own cycle (not the same
    // 12 or 13 again), so 6 or 7 laptops per version
    const assignedLaptops = framingAggregates.devices.laptop.groups!.groups.map((group) => group.counts.assigned)
    assert.equal(assignedLaptops.length, 2)
    assert.ok(assignedLaptops.every((count) => count >= 6 && count <= 7), JSON.stringify(assignedLaptops))
    const evaluation = evaluateDeviceSplit(framingAggregates.devices)
    assert.equal(evaluation.available, true, JSON.stringify(evaluation))
    assert.equal(evaluation.cells?.length, 4)
    assert.ok(evaluation.cells!.every((cell) => cell.count >= 5), JSON.stringify(evaluation.cells))
})

// v0.21.0: the device split card's input from the lecture-hall mix of
// "Simulate class" (simulatedDeviceClass), fed through the store as real
// participations arrive (joined ping with the device class, assignment,
// summary). The simulated values use a fixed generator here.
function mulberry32(seed: number): () => number {
    let state = seed >>> 0
    return () => {
        state = (state + 0x6d2b79f5) >>> 0
        let t = state
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

test("the device split card's input: the lecture-hall mix opens the view by device at 25 students per stream", () => {
    // within subjects: one stream, 25 in a row hold 6 or 7 laptops
    createStroop("DEV006")
    const stroopSeed = stroopSummary("DEV006", "instructor", { deviceClass: "laptop", isTest: true })
    serverStore.addSummary(stroopSeed)
    const rng = mulberry32(6)
    for (let index = 0; index < 25; index++) {
        const deviceClass = simulatedDeviceClass("DEV006", index)
        serverStore.markJoined("DEV006", `w${index}`, null, deviceClass)
        assert.equal(serverStore.addSummary(buildSimulatedSummaryEvent(stroopSeed, { clientId: `w${index}`, summaryId: `ws${index}`, rng, deviceClass })), true)
    }
    const aggregates = serverStore.getAggregates("DEV006")
    assert.ok(aggregates?.devices)
    const evaluation = evaluateDeviceSplit(aggregates.devices)
    assert.equal(evaluation.available, true, JSON.stringify(evaluation))
    assert.equal(evaluation.restCount, aggregates.devices.allCounts.tablet)
    assert.ok(aggregates.devices.allCounts.laptop >= 6 && aggregates.devices.allCounts.laptop <= 7, JSON.stringify(aggregates.devices.allCounts))

    // between subjects: one stream per version. 12 or 13 students in a row
    // hold at most 4 laptops, so the view stays closed; 25 per version (a
    // stream that continues over two clicks) hold 6 or 7 and open it
    serverStore.createSession("DEV007", { taskName: "framing", taskVersion: "1.0", config: {} })
    serverStore.updateSessionState("DEV007", { status: "running", startedAtIso: new Date().toISOString() })
    const framingSeed = { ...framingSummary("DEV007", "seed", "gain", "risky"), isTest: true }
    serverStore.addSummary(framingSeed)
    const streamIndex: Record<string, number> = { gain: 0, loss: 0 }
    const framingRng = mulberry32(2026)
    let clients = 0
    const arrive = (count: number) => {
        for (let index = 0; index < count; index++) {
            const clientId = `b${clients++}`
            const result = serverStore.assignParticipant("DEV007", clientId)
            assert.ok(result.ok && result.assignment)
            const level = result.assignment.frame
            const deviceClass = simulatedDeviceClass(`DEV007:${level}`, streamIndex[level]++)
            serverStore.markJoined("DEV007", clientId, null, deviceClass)
            serverStore.markStarted("DEV007", clientId, deviceClass)
            assert.equal(serverStore.addSummary(buildSimulatedSummaryEvent(framingSeed, { clientId, summaryId: `bs${clientId}`, rng: framingRng, assignment: result.assignment, deviceClass })), true)
        }
    }
    arrive(25)
    const afterOne = evaluateDeviceSplit(serverStore.getAggregates("DEV007")!.devices!)
    assert.equal(afterOne.available, false)
    assert.equal(afterOne.reason, "too_few")
    arrive(25)
    const framingAggregates = serverStore.getAggregates("DEV007")
    assert.ok(framingAggregates?.devices)
    const assignedLaptops = framingAggregates.devices.laptop.groups!.groups.map((group) => group.counts.assigned)
    assert.ok(assignedLaptops.length === 2 && assignedLaptops.every((count) => count >= 6 && count <= 7), JSON.stringify(assignedLaptops))
    const afterTwo = evaluateDeviceSplit(framingAggregates.devices)
    assert.equal(afterTwo.available, true, JSON.stringify(afterTwo))
    assert.ok(afterTwo.cells!.every((cell) => cell.count >= 5), JSON.stringify(afterTwo.cells))
})
