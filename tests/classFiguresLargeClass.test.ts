import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { buildClassResultsSnapshot, classCentreValue } from "../src/lib/classResults"
import { buildHistogramBins, computeMedian } from "../src/lib/histogram"
import { publishableParticipantCount } from "../src/lib/publishPolicy"

// DATA-2 (v1.0 audit): a class above 200 through the store. The dashboard's
// median and histogram, the projector rows, the students' class card and
// the published class value are all built from aggregates.distribution.values
// (session-page.tsx, projector-view.tsx, api/session classResults,
// api/instructor/session publish), so every usable value must be in it, in
// the combined view and in the view by device. Isolation as in
// tests/serverStoreAfterReveal.test.ts: the store runs in a temporary working
// directory so no snapshot of the project is read or written.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-large-class-test-"))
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

let counter = 0

function stroopEvent(sessionCode: string, clientId: string, effect: number, deviceClass: "laptop" | "phone"): SummaryEvent {
    counter++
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
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "large-class-test", viewportWidth: 1280, viewportHeight: 800, deviceClass },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date(Date.now() + counter).toISOString()
    }
}

function runClass(code: string, effects: number[]) {
    serverStore.createSession(code, { taskName: "stroop_short", taskVersion: "1.0", config: {} })
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
    effects.forEach((effect, index) => {
        const clientId = `${code}-c${index}`
        const deviceClass = index % 2 === 0 ? "laptop" : "phone"
        serverStore.markStarted(code, clientId, deviceClass)
        assert.equal(serverStore.addSummary(stroopEvent(code, clientId, effect, deviceClass)), true)
    })
}

for (const size of [210, 450]) {
    test(`a class of ${size} through the store: every class figure uses all ${size} values`, () => {
        const code = `BIG${size}`
        // the first 200 arrivals between 20 and 29 ms, the others between 80 and 89 ms
        const effects = Array.from({ length: size }, (_, index) => (index < 200 ? 20 + (index % 10) : 80 + (index % 10)))
        runClass(code, effects)

        const aggregates = serverStore.getAggregates(code)
        assert.ok(aggregates && aggregates.distribution)
        assert.equal(aggregates.participantCount, size)
        const values = aggregates.distribution.values
        assert.equal(values.length, size)
        assert.equal(aggregates.distribution.valueCount, size)

        // the dashboard's median box and histogram (DistributionCard), the projector rows
        assert.equal(computeMedian(values), computeMedian(effects))
        assert.notEqual(computeMedian(values), computeMedian(effects.slice(0, 200)))
        assert.deepEqual(buildHistogramBins(values), buildHistogramBins(effects))

        // the students' class card, built as api/session/route.ts does
        const card = buildClassResultsSnapshot(values, aggregates.participantCount, aggregates.distribution.valueCount)
        assert.equal(card.scoredCount, size)
        assert.equal(card.median, computeMedian(effects))
        assert.equal(card.bins!.reduce((sum, bin) => sum + bin.count, 0), size)

        // the publication: its participant count and its class value
        assert.equal(publishableParticipantCount(aggregates), size)
        assert.equal(classCentreValue(values), computeMedian(effects))

        // the view by device: each device's own histogram holds all its values
        const laptop = aggregates.devices?.laptop
        const phone = aggregates.devices?.phone
        assert.equal(laptop?.distribution?.values.length, Math.ceil(size / 2))
        assert.equal(phone?.distribution?.values.length, Math.floor(size / 2))
    })
}
