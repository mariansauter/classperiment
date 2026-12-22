import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { countsInClassResult, isAfterRevealRow } from "../src/lib/classResultRows"
import { buildSessionCsv } from "../src/lib/server/sessionCsv"
import { buildDrmTestForm, computeDrmSummary, type DrmAssignment, type DrmEndRecord, type DrmQuestionRecord, type DrmTestItem } from "../src/lib/tasks/drmLogic"
import { seededRandom } from "../src/lib/tasks/taskSequence"

// v0.25.0 (owner decision 1): the class CSV's in_class_result column says
// whether a row counts in the class result as the dashboard computes it. It
// reads the same rules as serverStore.getAggregates (classResultRows.ts:
// quality exclusion, the after-reveal rule, repeat rows kept apart), so the
// number of "true" rows must equal the dashboard's count of the rows its
// class figures are computed from. Isolation as in
// tests/serverStoreAfterReveal.test.ts: the store runs in a temporary
// working directory, so no snapshot of the project is read or written.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-csv-class-result-test-"))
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

function createRunning(code: string, taskName: string) {
    serverStore.createSession(code, { taskName, taskVersion: "1.0", config: {} })
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

const DRM_SA: DrmAssignment = { themePair: "SA", studyOrder: "12", seenSide: "left" }

function drmSummary(options: { seenLures?: string[]; interrupted?: boolean; repeat?: boolean }): Record<string, unknown> {
    const timestampIso = "2026-10-14T10:00:00.000Z"
    const end: DrmEndRecord = {
        kind: "end", materialVersion: "drm-de-own-v1", themePair: DRM_SA.themePair, studyOrder: DRM_SA.studyOrder, seenSide: DRM_SA.seenSide,
        responseWindowMs: 6000, uiLanguage: "de", completed: !options.interrupted, studyInterrupted: options.interrupted === true,
        interruptReason: options.interrupted ? "blur" : null, interruptPhase: options.interrupted ? "list1" : null,
        wordsShown: options.interrupted ? 5 : 24, studyWordMs: [], onsetDriftMs: null, pauses: 0, repeat: options.repeat === true
    }
    if (options.interrupted) return computeDrmSummary([end]) as unknown as Record<string, unknown>
    const seen = new Set(options.seenLures ?? [])
    const questions = buildDrmTestForm(DRM_SA, seededRandom(5)).map((item: DrmTestItem, index): DrmQuestionRecord => ({
        kind: "question", isPractice: false, order: index + 1, itemId: item.itemId, category: item.category, outcome: "answer",
        response: item.position === 0 ? (seen.has(item.itemId) ? "seen" : "notSeen") : item.category === "old" ? "seen" : "notSeen",
        rtMs: 900, inputMethod: "key", invalidReason: null, timestampIso
    }))
    return computeDrmSummary([...questions, end]) as unknown as Record<string, unknown>
}

function event(sessionCode: string, clientId: string, taskName: string, summary: Record<string, unknown>, suspectRate = 0): SummaryEvent {
    counter++
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `csv-${clientId}-${counter}`,
        taskName,
        taskVersion: "1.0",
        summary,
        quality: { suspectRate, timeoutRate: 0, completedTrials: 28, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "csv-class-result-test", viewportWidth: 1280, viewportHeight: 800, deviceClass: "laptop" },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date(Date.now() + counter).toISOString()
    }
}

function stroopSummary(effect: number): Record<string, unknown> {
    return {
        medCongruent: 520, medIncongruent: 520 + effect, errCongruent: "2.0", errIncongruent: "4.0", stroopEffect: effect,
        suspectCount: 0, suspectWarning: false, timeoutRate: 0, timeoutWarning: false, directionCorrect: null, magnitudeDelta: null
    }
}

// the dashboard's count of the rows its class figures are computed from
// (publishPolicy.ts publishableParticipantCount before its headline-value cap)
function dashboardCountedRows(code: string): number {
    const aggregates = serverStore.getAggregates(code)
    assert.ok(aggregates)
    return aggregates.participantCount - (aggregates.excludedCount ?? 0) - ((aggregates.afterRevealCount ?? 0) - (aggregates.afterRevealRepeatCount ?? 0))
}

function inClassResultColumn(code: string): string[] {
    const session = serverStore.getSession(code)
    assert.ok(session)
    const csv = buildSessionCsv(session, serverStore.getSummaries(code), serverStore.getRepeatSummaries(code), "comma")
    const [header, ...rows] = csv.trimEnd().split("\r\n").map((line) => line.split(","))
    const index = header.indexOf("in_class_result")
    assert.ok(index > 0)
    return rows.map((row) => row[index])
}

test("in_class_result: the true rows are the rows the dashboard counts (excluded, after the reveal, repeats before and after it)", () => {
    createRunning("CSVR01", "drm_false_recognition")
    // before the reveal: two valid runs, one interrupted (the task excludes it), one with mostly suspect trials, a repeat of d2
    assert.equal(serverStore.addSummary(event("CSVR01", "d1", "drm_false_recognition", drmSummary({ seenLures: ["S00", "A00"] }))), true)
    assert.equal(serverStore.addSummary(event("CSVR01", "d2", "drm_false_recognition", drmSummary({ seenLures: ["S00", "F00"] }))), true)
    assert.equal(serverStore.addSummary(event("CSVR01", "d3", "drm_false_recognition", drmSummary({ interrupted: true }))), true)
    assert.equal(serverStore.addSummary(event("CSVR01", "d6", "drm_false_recognition", drmSummary({ seenLures: ["S00"] }), 0.75)), true)
    assert.equal(serverStore.addSummary(event("CSVR01", "d2", "drm_false_recognition", drmSummary({ seenLures: ["S00"], repeat: true }))), true)
    serverStore.updateSessionState("CSVR01", { revealStage: "aggregate" })
    // after the reveal: an interrupted run, a repeat of d1 and a valid run
    assert.equal(serverStore.addSummary(event("CSVR01", "d4", "drm_false_recognition", drmSummary({ interrupted: true }))), true)
    assert.equal(serverStore.addSummary(event("CSVR01", "d1", "drm_false_recognition", drmSummary({ seenLures: ["A00"], repeat: true }))), true)
    assert.equal(serverStore.addSummary(event("CSVR01", "d5", "drm_false_recognition", drmSummary({ seenLures: ["S00", "A00"] }))), true)

    const aggregates = serverStore.getAggregates("CSVR01")
    assert.ok(aggregates)
    // the fixture really holds every kind of row
    assert.equal(aggregates.participantCount, 6)
    assert.equal(aggregates.excludedCount, 2)
    assert.equal(aggregates.afterRevealCount, 3)
    assert.equal(aggregates.afterRevealRepeatCount, 1)
    assert.equal(aggregates.repeatRunCount, 2)

    const column = inClassResultColumn("CSVR01")
    assert.equal(column.length, 8, "six device rows and two repeat rows")
    assert.equal(column.filter((value) => value === "true").length, dashboardCountedRows("CSVR01"))
    assert.equal(dashboardCountedRows("CSVR01"), 2)
    assert.ok(column.every((value) => value === "true" || value === "false"))
    // the hero of the class result speaks for the same two runs
    assert.equal(aggregates.presenter?.hero.metric?.count, 2)
})

test("in_class_result: a task that does not close at the reveal counts late rows; quality exclusion still applies", () => {
    createRunning("CSVR02", "stroop_short")
    assert.equal(serverStore.addSummary(event("CSVR02", "s1", "stroop_short", stroopSummary(80))), true)
    assert.equal(serverStore.addSummary(event("CSVR02", "s2", "stroop_short", stroopSummary(60), 0.6)), true)
    serverStore.updateSessionState("CSVR02", { revealStage: "aggregate" })
    assert.equal(serverStore.addSummary(event("CSVR02", "s3", "stroop_short", stroopSummary(40))), true)
    assert.equal(serverStore.addSummary(event("CSVR02", "s4", "stroop_short", { ...stroopSummary(50), qualityExclude: true })), true)
    const column = inClassResultColumn("CSVR02")
    assert.deepEqual(column, ["true", "false", "true", "false"])
    assert.equal(column.filter((value) => value === "true").length, dashboardCountedRows("CSVR02"))
})

test("in_class_result: the rule module is the store's (after-reveal only for a task that closes at the reveal; repeats never count)", () => {
    const late = { ...event("CSVR03", "x", "drm_false_recognition", drmSummary({ seenLures: [] })), afterReveal: true as const }
    assert.equal(isAfterRevealRow("drm_false_recognition", late), true)
    assert.equal(isAfterRevealRow("stroop_short", { ...late, taskName: "stroop_short" }), false)
    assert.equal(countsInClassResult("drm_false_recognition", late), false)
    const { afterReveal: _ignored, ...onTime } = late
    void _ignored
    assert.equal(countsInClassResult("drm_false_recognition", onTime), true)
    assert.equal(countsInClassResult("drm_false_recognition", onTime, true), false)
    const store = fs.readFileSync(path.join(originalCwd, "src/lib/serverStore.ts"), "utf8")
    assert.match(store, /from "\.\/classResultRows"/)
    assert.match(store, /const scoredSummaries = onTime\.filter\(\(summaryEvent\) => countsInClassResult\(meta\.taskName, summaryEvent\)\)/)
})
