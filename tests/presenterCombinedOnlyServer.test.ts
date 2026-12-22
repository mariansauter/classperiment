import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import type { DeviceClass } from "../src/lib/deviceClass"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import type { InstructorPresenterSnapshot, PresenterScatterDefinition } from "../src/lib/tasks/instructorPresenter"
import { mereExposurePresenter } from "../src/lib/tasks/mereExposurePresenter"
import { seededRandom } from "../src/lib/tasks/taskSequence"

// v0.18.0 (Batch 4 foundation, Lane Q1/Q2, review fix): the store's own
// path. A task's panel data, its scatters and a projector companion that
// names a scatter stay in the combined view: serverStore.buildDeviceGroup
// passes every device group's presenter through withoutCombinedOnlyParts.
// No registered task has panelData or scatters yet, so this test lends them
// to one (mere_exposure) for the run of this file only (each test file runs
// in its own process) and drives the store with laptops and phones.
// Isolation as in tests/serverStoreReset.test.ts: the store is loaded from a
// temporary working directory, so no snapshot of the project is read or
// written.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-combined-only-test-"))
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

const numberOr = (value: unknown, fallback: number) => (typeof value === "number" && Number.isFinite(value) ? value : fallback)

const PAIRS: PresenterScatterDefinition = {
    id: "pairs",
    title: "Pairs",
    x: { label: "First", getValue: (summary) => numberOr(summary.delta, 1) },
    y: { label: "Second", getValue: (summary) => numberOr(summary.delta2, -1) },
    value: { format: "number", decimals: 2, signed: true },
    equalAxes: true,
    zeroLines: true
}

function seedEvent(): SummaryEvent {
    return {
        version: "1.0", sessionCode: "SEED", clientId: "seed", summaryId: "seed", taskName: "mere_exposure", taskVersion: "1.0",
        summary: { uiLanguage: "en" },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 0, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "combined-only-test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: new Date().toISOString()
    }
}

test("the device groups of the store carry no panel data, no scatters and no scatter companion; the combined view does", () => {
    const lent = { panelData: mereExposurePresenter.panelData, scatters: mereExposurePresenter.scatters, projectorCompanion: mereExposurePresenter.projectorCompanion }
    assert.deepEqual(lent, { panelData: undefined, scatters: undefined, projectorCompanion: undefined })
    try {
        mereExposurePresenter.panelData = (runs) => ({ counted: runs.counted.length, excluded: runs.excluded.length })
        mereExposurePresenter.scatters = [PAIRS]
        mereExposurePresenter.projectorCompanion = "pairs"

        const code = "QCOMB1"
        serverStore.createSession(code, { taskName: "mere_exposure", taskVersion: "1.0", config: {} })
        serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
        const seed = seedEvent()
        for (let index = 0; index < 12; index++) {
            const deviceClass: DeviceClass = index % 2 === 0 ? "laptop" : "phone"
            const clientId = `q${index}`
            const event = buildSimulatedSummaryEvent(seed, { clientId, summaryId: `qs${index}`, sentAtIso: new Date(Date.now() + index).toISOString(), rng: seededRandom(4200 + index), deviceClass })
            event.sessionCode = code
            event.runId = serverStore.getSession(code)?.runId
            serverStore.markJoined(code, clientId, null, deviceClass)
            assert.equal(serverStore.addSummary(event), true, clientId)
        }

        const aggregates = serverStore.getAggregates(code)
        assert.ok(aggregates?.presenter)
        // the combined view: the panel's data (counted and left-out runs of all
        // twelve), the scatter over every counted run (both values are always
        // there), the companion
        const panelData = aggregates.presenter.panelData as { counted: number; excluded: number } | undefined
        assert.ok(panelData)
        assert.equal(panelData.counted + panelData.excluded, 12)
        assert.ok(panelData.counted >= 6, `counted ${panelData.counted}`)
        assert.equal(aggregates.presenter.scatters?.length, 1)
        assert.equal(aggregates.presenter.scatters?.[0].count, panelData.counted)
        assert.equal(aggregates.presenter.projectorCompanionId, "pairs")

        // every device group: its own results, none of the combined-only parts
        assert.ok(aggregates.devices)
        assert.ok(aggregates.devices.laptop.count > 0 && aggregates.devices.phone.count > 0)
        for (const device of ["laptop", "phone"] as const) {
            const presenter = aggregates.devices[device].presenter as InstructorPresenterSnapshot | null
            assert.ok(presenter, device)
            assert.ok(presenter.hero, device)
            assert.equal("panelData" in presenter, false, device)
            assert.equal("scatters" in presenter, false, device)
            assert.equal("projectorCompanionId" in presenter, false, device)
            assert.ok(!JSON.stringify(presenter).includes("\"points\""), device)
        }
        // the restricted view carries no presenter at all (unchanged)
        assert.equal(toRestrictedAggregates(aggregates).presenter, null)
    } finally {
        mereExposurePresenter.panelData = lent.panelData
        mereExposurePresenter.scatters = lent.scatters
        mereExposurePresenter.projectorCompanion = lent.projectorCompanion
        delete mereExposurePresenter.panelData
        delete mereExposurePresenter.scatters
        delete mereExposurePresenter.projectorCompanion
    }
})
