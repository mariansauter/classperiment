import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import type { DeviceClass } from "../src/lib/deviceClass"
import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { buildMePlan, computeMereExposureSummary, type MeEndRecord, type MeRecord, type MeRotation } from "../src/lib/tasks/mereExposureLogic"

// v0.17.3: mere exposure in the store: the rotations handed out in blocks of
// three, a repeat kept apart and counted, disturbed runs counted without a
// value, the reveal closes the collection, the CSV factor and the rehearsal
// following the rotation. Isolation as in tests/serverStoreReset.test.ts.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-me-test-"))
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
    serverStore.createSession(code, { taskName: "mere_exposure", taskVersion: "1.0", config: {} })
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

// a complete run of a rotation: ratings by level, optionally a disturbance or a repeat
function runSummary(rotation: MeRotation, gain: number, end: Partial<MeEndRecord> = {}, skip = false): Record<string, unknown> {
    const plan = buildMePlan(rotation, 9)
    const records: MeRecord[] = [
        ...plan.exposure.map((shapeId, index): MeRecord => ({ kind: "exposure", position: index + 1, shapeId, segment: 1, shownMs: 1000, outcome: "ok" })),
        ...plan.rating.map((shapeId, index): MeRecord => {
            const level = plan.levels[shapeId]
            const rating = Math.min(7, 4 + (level === 8 ? gain : 0))
            const skipped = skip && index === 0
            return { kind: "rating", order: index + 1, shapeId, level, rating: skipped ? null : rating, skipped, rtMs: 2500, mode: "pointer", interruptions: 0, timestampIso: "2026-10-20T10:00:00.000Z" }
        }),
        { kind: "end", rotation, seed: plan.seed, generatorVersion: plan.generatorVersion, materialVersion: "shapes-12 v1", uiLanguage: "de", exposureOrder: plan.exposure, ratingOrder: plan.rating, disturbances: [], ratingInterruptions: 0, repeat: false, devicePixelRatio: 1, ...end }
    ]
    return computeMereExposureSummary(records) as unknown as Record<string, unknown>
}

let counter = 0
function event(code: string, clientId: string, summary: Record<string, unknown>, deviceClass: DeviceClass = "laptop", summaryId?: string): SummaryEvent {
    counter++
    return {
        version: "1.0", sessionCode: code, clientId, summaryId: summaryId ?? `me-${clientId}-${counter}`, taskName: "mere_exposure", taskVersion: "1.0",
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 52, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "me-test", viewportWidth: 1280, viewportHeight: 800, deviceClass },
        runId: serverStore.getSession(code)?.runId,
        sentAtIso: new Date(Date.now() + counter).toISOString()
    }
}

function joinAndAssign(code: string, clientId: string, deviceClass: DeviceClass): MeRotation {
    serverStore.markJoined(code, clientId, null, deviceClass)
    const assigned = serverStore.assignParticipant(code, clientId)
    assert.equal(assigned.ok, true)
    serverStore.markStarted(code, clientId, deviceClass)
    return (assigned.ok ? assigned.assignment?.rotation ?? "R0" : "R0") as MeRotation
}

test("rotations in blocks of three; a repeat is kept apart, disturbed runs counted without a value", () => {
    createRunning("ME0101")
    const rotations: MeRotation[] = []
    for (let index = 0; index < 12; index++) {
        const device: DeviceClass = index % 2 === 0 ? "laptop" : "phone"
        const rotation = joinAndAssign("ME0101", `v${index}`, device)
        rotations.push(rotation)
        assert.equal(serverStore.addSummary(event("ME0101", `v${index}`, runSummary(rotation, index % 3), device)), true)
    }
    // every block of three holds each rotation once; after 12 starts 4 / 4 / 4
    for (let block = 0; block < 4; block++) assert.deepEqual(rotations.slice(block * 3, block * 3 + 3).sort(), ["R0", "R1", "R2"])
    // the thirteenth and fourteenth start open a fifth block: two different rotations
    const extra = joinAndAssign("ME0101", "disturbed", "laptop")
    serverStore.addSummary(event("ME0101", "disturbed", runSummary(extra, 2, { disturbances: [{ position: 4, duringShape: true, reason: "hidden" }] })))
    const skipRotation = joinAndAssign("ME0101", "skip", "phone")
    assert.notEqual(skipRotation, extra)
    serverStore.addSummary(event("ME0101", "skip", runSummary(skipRotation, 2, {}, true), "phone"))
    // a repeat of v0 (a reload after the first shape): kept apart, counted
    assert.deepEqual(serverStore.ingestSummary(event("ME0101", "v0", runSummary(rotations[0], 3, { repeat: true }), "laptop", "me-v0-repeat")), { ok: true })

    const aggregates = serverStore.getAggregates("ME0101")!
    assert.equal(aggregates.participantCount, 14)
    assert.equal(aggregates.repeatRunCount, 1)
    const presenter = aggregates.presenter!
    assert.equal(presenter.hero.metric?.count, 12)
    // gains 0, 1, 2 in turn: the class mean difference is 1
    assert.equal(presenter.hero.metric?.mean, 1)
    assert.deepEqual(presenter.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["repeat", 1], ["disturbed", 1], ["missing", 1]])
    const row = (id: string) => presenter.methods?.rows.find((item) => item.id === id)
    assert.equal(row("repeats")?.amount, 1)
    assert.equal((row("validR0")?.amount as number) + (row("validR1")?.amount as number) + (row("validR2")?.amount as number), 12)
    assert.equal(row("disturbedRuns")?.amount, 1)
    assert.equal(presenter.itemOverview?.count, 12)
    // the device split: six valid differences per device group
    assert.deepEqual(evaluateDeviceSplit(aggregates.devices).evaluableTotal, { laptop: 6, phone: 6 })
    // the design area: the rotation factor
    assert.deepEqual(aggregates.assignmentCounts?.factors.map((factor) => factor.key), ["rotation"])
    assert.equal(aggregates.assignmentCounts?.assigned, 14)
    // a dashboard without the key sees no results
    assert.equal(toRestrictedAggregates(aggregates).presenter, null)
})

test("the reveal closes the collection; a run after it is counted apart, not evaluated", () => {
    createRunning("ME0102")
    const first = joinAndAssign("ME0102", "a", "laptop")
    serverStore.addSummary(event("ME0102", "a", runSummary(first, 2)))
    serverStore.updateSessionState("ME0102", { revealStage: "aggregate" })
    const second = joinAndAssign("ME0102", "b", "laptop")
    serverStore.addSummary(event("ME0102", "b", runSummary(second, 0)))
    const aggregates = serverStore.getAggregates("ME0102")!
    assert.equal(aggregates.afterRevealCount, 1)
    assert.equal(aggregates.presenter?.hero.metric?.count, 1)
    assert.equal(aggregates.presenter?.hero.metric?.mean, 2)
    assert.equal(aggregates.presenter?.singleObservation, true)
})

test("the rehearsal: simulated students carry the assigned rotation and consistent values", () => {
    const seed = event("ME0103", "seed", runSummary("R0", 1))
    let random = 7
    const rng = () => {
        random = (random * 16807) % 2147483647
        return random / 2147483647
    }
    for (const rotation of ["R0", "R1", "R2"] as const) {
        for (let index = 0; index < 20; index++) {
            const simulated = buildSimulatedSummaryEvent(seed, { rng, assignment: { rotation } })
            const summary = simulated.summary
            assert.equal(summary.rotation, rotation)
            if (summary.valid === true) {
                assert.ok(Math.abs((summary.m8 as number) - (summary.m0 as number) - (summary.delta as number)) < 1e-9)
            } else {
                assert.equal(summary.delta, null)
            }
        }
    }
})
