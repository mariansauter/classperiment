import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import type { DeviceClass } from "../src/lib/deviceClass"
import { MIN_PUBLISH_PARTICIPANTS, publishableParticipantCount } from "../src/lib/publishPolicy"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildDrmTestForm, computeDrmSummary, type DrmAssignment, type DrmEndRecord, type DrmQuestionRecord, type DrmTestItem } from "../src/lib/tasks/drmLogic"
import { getTaskDefinition } from "../src/lib/tasks/taskMetadata"
import { seededRandom } from "../src/lib/tasks/taskSequence"

// v0.16.0: a task whose reveal closes the data collection (TaskDefinition
// closesAtReveal, affective priming). Isolation as in
// tests/serverStoreReset.test.ts: the store is loaded from a temporary
// working directory so no snapshot of the project is read or written.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-after-reveal-test-"))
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

function createRunning(code: string, taskName: string, config: Record<string, unknown> = {}) {
    serverStore.createSession(code, { taskName, taskVersion: "1.0", config })
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

function reveal(code: string) {
    serverStore.updateSessionState(code, { revealStage: "aggregate" })
}

let counter = 0

// a personal difference (I − C) of `effect` ms, or none (the task's own rule)
function afpSummary(effect: number | null): Record<string, unknown> {
    const base = 560
    return {
        primingEffect: effect,
        effectReason: effect === null ? "practiceFailed" : null,
        matchRt: effect === null ? null : base + 8,
        mismatchRt: effect === null ? null : base + 8 + effect,
        ppRt: effect === null ? null : base,
        nnRt: effect === null ? null : base + 16,
        pnRt: effect === null ? null : base + effect,
        npRt: effect === null ? null : base + 16 + effect,
        accuracy: effect === null ? null : 92,
        mainTrials: effect === null ? 0 : 96
    }
}

function afpEvent(sessionCode: string, clientId: string, effect: number | null, options?: { deviceClass?: DeviceClass; clientFlag?: boolean; summaryId?: string }): SummaryEvent {
    counter++
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: options?.summaryId ?? `summary-${clientId}-${counter}`,
        taskName: "affective_priming",
        taskVersion: "1.0",
        summary: afpSummary(effect),
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 96, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "after-reveal-test", viewportWidth: 1280, viewportHeight: 800, deviceClass: options?.deviceClass ?? "laptop" },
        // a client's own word, which the store must never trust
        ...(options?.clientFlag ? { afterReveal: true as const } : {}),
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date(Date.now() + counter).toISOString()
    }
}

function stroopEvent(sessionCode: string, clientId: string, effect: number): SummaryEvent {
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
        meta: { userAgent: "after-reveal-test", viewportWidth: 1280, viewportHeight: 800 },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date(Date.now() + counter).toISOString()
    }
}

function stored(sessionCode: string, clientId: string): SummaryEvent | undefined {
    return serverStore.getSummaries(sessionCode).find((event) => event.clientId === clientId)
}

test("affective priming closes the data collection at the reveal; other tasks do not", () => {
    assert.equal(getTaskDefinition("affective_priming")?.closesAtReveal, true)
    assert.equal(getTaskDefinition("semantic_priming")?.closesAtReveal, undefined)
    assert.equal(getTaskDefinition("stroop_short")?.closesAtReveal, undefined)
})

test("the parser drops a client's afterReveal; the server's arrival decides", () => {
    const parsed = parseSummaryEvent({ ...afpEvent("AFR000", "x1", 20), afterReveal: true })
    assert.equal(parsed.ok, true)
    if (parsed.ok) assert.equal("afterReveal" in parsed.event, false)
})

test("a summary after the reveal is stored and flagged, left out of every class result and counted apart", () => {
    createRunning("AFR001", "affective_priming")
    // before the reveal: three valid runs; one carries a forged flag the store drops
    serverStore.markStarted("AFR001", "c1", "laptop")
    serverStore.addSummary(afpEvent("AFR001", "c1", 10, { clientFlag: true, summaryId: "c1-first" }))
    serverStore.markStarted("AFR001", "c2", "phone")
    serverStore.addSummary(afpEvent("AFR001", "c2", 20, { deviceClass: "phone" }))
    serverStore.markStarted("AFR001", "c3", "laptop")
    serverStore.addSummary(afpEvent("AFR001", "c3", 30))
    assert.equal(stored("AFR001", "c1")?.afterReveal, undefined)
    assert.equal(serverStore.getSession("AFR001")?.revealedAtIso, undefined)

    reveal("AFR001")
    const revealedAtIso = serverStore.getSession("AFR001")?.revealedAtIso
    assert.ok(revealedAtIso && Number.isFinite(Date.parse(revealedAtIso)))

    // after the reveal: a large difference that would move the mean
    serverStore.markStarted("AFR001", "c4", "phone")
    assert.equal(serverStore.addSummary(afpEvent("AFR001", "c4", 300, { deviceClass: "phone" })), true)
    assert.equal(stored("AFR001", "c4")?.afterReveal, true)
    // a retry of a summary sent before the reveal keeps its place
    assert.equal(serverStore.addSummary(afpEvent("AFR001", "c1", 10, { summaryId: "c1-first" })), true)
    assert.equal(stored("AFR001", "c1")?.afterReveal, undefined)

    const aggregates = serverStore.getAggregates("AFR001")
    assert.ok(aggregates)
    assert.equal(aggregates.participantCount, 4)
    assert.equal(aggregates.excludedCount, 0)
    assert.equal(aggregates.afterRevealCount, 1)
    // hero, plot, cards and the main-result counts: the three before the reveal
    assert.equal(aggregates.presenter?.hero.metric?.count, 3)
    assert.equal(aggregates.presenter?.hero.metric?.mean, 20)
    assert.deepEqual(aggregates.presenter?.mainResult, { finished: 3, valid: 3, notInMain: 0 })
    assert.equal(aggregates.distribution?.valueCount, 3)
    assert.ok(!aggregates.distribution?.values.includes(300))
    assert.equal(aggregates.paired?.pairs.length, 3)
    // the view by device too; the diagnostics still see every row
    assert.equal(aggregates.devices?.counts.phone, 1)
    assert.equal(aggregates.devices?.allCounts.phone, 2)
    assert.equal(aggregates.devices?.phone.presenter?.hero.metric?.count, 1)
    // the publication would speak for the three only
    assert.equal(publishableParticipantCount(aggregates), 3)
    // the restricted dashboard keeps the counter
    assert.equal(toRestrictedAggregates(aggregates).afterRevealCount, 1)
    // the cached read is the same
    assert.equal(serverStore.getAggregates("AFR001")?.afterRevealCount, 1)
    // the CSV source keeps every row
    assert.equal(serverStore.getSummaries("AFR001").length, 4)

    // hiding again does not reopen the collection
    serverStore.updateSessionState("AFR001", { revealStage: "hidden" })
    assert.equal(serverStore.getSession("AFR001")?.revealedAtIso, revealedAtIso)
    serverStore.addSummary(afpEvent("AFR001", "c5", 15))
    assert.equal(stored("AFR001", "c5")?.afterReveal, true)
    assert.equal(serverStore.getAggregates("AFR001")?.afterRevealCount, 2)
    // a second reveal keeps the first time
    reveal("AFR001")
    assert.equal(serverStore.getSession("AFR001")?.revealedAtIso, revealedAtIso)
})

test("the snapshot keeps the flag and the reveal time", () => {
    flushStateSnapshotSync()
    // statePersistence keeps its file under the working directory of the load
    const snapshot = JSON.parse(fs.readFileSync(path.join(process.cwd(), ".data", "session-state.json"), "utf8")) as {
        sessions: Array<[string, { revealedAtIso?: string }]>
        summaries: Array<[string, Array<[string, SummaryEvent]>]>
    }
    const session = snapshot.sessions.find(([code]) => code === "AFR001")?.[1]
    assert.equal(session?.revealedAtIso, serverStore.getSession("AFR001")?.revealedAtIso)
    const events = new Map(snapshot.summaries.find(([code]) => code === "AFR001")?.[1] ?? [])
    assert.equal(events.get("c4")?.afterReveal, true)
    assert.equal(events.get("c2")?.afterReveal, undefined)
})

test("a reset opens the collection again", () => {
    serverStore.resetSession("AFR001")
    assert.equal(serverStore.getSession("AFR001")?.revealedAtIso, undefined)
    serverStore.updateSessionState("AFR001", { status: "running", startedAtIso: new Date().toISOString() })
    serverStore.addSummary(afpEvent("AFR001", "c1", 25))
    assert.equal(stored("AFR001", "c1")?.afterReveal, undefined)
    assert.equal(serverStore.getAggregates("AFR001")?.afterRevealCount, 0)
    assert.equal(serverStore.getAggregates("AFR001")?.presenter?.hero.metric?.count, 1)
})

// v0.24.0 (LEC-1): a reveal in the waiting room (before Start) never closes
// the collection, so it can no longer empty the class result
test("a reveal before Start sets no reveal time; the runs after Start count", () => {
    serverStore.createSession("AFR020", { taskName: "affective_priming", taskVersion: "1.0", config: {} })
    reveal("AFR020")
    assert.equal(serverStore.getSession("AFR020")?.revealStage, "aggregate")
    assert.equal(serverStore.getSession("AFR020")?.revealedAtIso, undefined)
    serverStore.updateSessionState("AFR020", { revealStage: "hidden" })
    serverStore.updateSessionState("AFR020", { status: "running", startedAtIso: new Date().toISOString() })
    serverStore.addSummary(afpEvent("AFR020", "w1", 20))
    assert.equal(stored("AFR020", "w1")?.afterReveal, undefined)
    assert.equal(serverStore.getAggregates("AFR020")?.afterRevealCount, 0)
    assert.equal(serverStore.getAggregates("AFR020")?.presenter?.hero.metric?.count, 1)
    // the first reveal after Start still closes the collection
    reveal("AFR020")
    assert.ok(serverStore.getSession("AFR020")?.revealedAtIso)
    serverStore.addSummary(afpEvent("AFR020", "w2", 30))
    assert.equal(stored("AFR020", "w2")?.afterReveal, true)
})

test("Start clears a reveal time stamped in the waiting room (a session from before v0.24.0)", () => {
    serverStore.createSession("AFR021", { taskName: "affective_priming", taskVersion: "1.0", config: {} })
    const session = serverStore.getSession("AFR021")
    assert.ok(session)
    // the state an earlier version left behind (restored from the snapshot)
    session.revealedAtIso = new Date().toISOString()
    serverStore.updateSessionState("AFR021", { status: "running", startedAtIso: new Date().toISOString() })
    assert.equal(serverStore.getSession("AFR021")?.revealedAtIso, undefined)
    serverStore.addSummary(afpEvent("AFR021", "v1", 20))
    assert.equal(stored("AFR021", "v1")?.afterReveal, undefined)
    // a second Start of a running session keeps a reveal made while running
    reveal("AFR021")
    const revealedAtIso = serverStore.getSession("AFR021")?.revealedAtIso
    assert.ok(revealedAtIso)
    serverStore.updateSessionState("AFR021", { status: "running", startedAtIso: new Date().toISOString() })
    assert.equal(serverStore.getSession("AFR021")?.revealedAtIso, revealedAtIso)
})

test("a task without the flag is unaffected: a summary after the reveal counts as before", () => {
    createRunning("AFR002", "stroop_short", { trialsCount: 24, timeoutMs: 2000 })
    serverStore.addSummary(stroopEvent("AFR002", "s1", 40))
    reveal("AFR002")
    // the reveal time is kept for every session, the stamp only for closing tasks
    assert.ok(serverStore.getSession("AFR002")?.revealedAtIso)
    serverStore.addSummary(stroopEvent("AFR002", "s2", 60))
    assert.equal(stored("AFR002", "s2")?.afterReveal, undefined)
    const aggregates = serverStore.getAggregates("AFR002")
    assert.equal(aggregates?.afterRevealCount, 0)
    assert.equal(aggregates?.presenter?.hero.metric?.count, 2)
    assert.equal(aggregates?.presenter?.mainResult, undefined)
})

test("publish floor: runs the task's own rule leaves without a value do not count", () => {
    createRunning("AFR003", "affective_priming")
    serverStore.addSummary(afpEvent("AFR003", "v1", 20))
    for (let index = 0; index < 9; index++) serverStore.addSummary(afpEvent("AFR003", `f${index}`, null))
    const aggregates = serverStore.getAggregates("AFR003")
    assert.ok(aggregates)
    assert.equal(aggregates.participantCount, 10)
    assert.equal(aggregates.excludedCount, 0)
    // the publish route refuses below the floor with this count
    assert.equal(publishableParticipantCount(aggregates), 1)
    assert.ok(publishableParticipantCount(aggregates) < MIN_PUBLISH_PARTICIPANTS)

    // the helper on its own: excluded rows, rows after the reveal, the cap of 200
    assert.equal(publishableParticipantCount({ participantCount: 14, excludedCount: 2, distribution: { values: Array(12).fill(1) } }), 12)
    assert.equal(publishableParticipantCount({ participantCount: 14, excludedCount: 2, afterRevealCount: 3, distribution: { values: Array(12).fill(1), valueCount: 12 } }), 9)
    assert.equal(publishableParticipantCount({ participantCount: 250, distribution: { values: Array(200).fill(1), valueCount: 240 } }), 240)
    assert.equal(publishableParticipantCount({ participantCount: 12, distribution: null }), 0)
    assert.equal(publishableParticipantCount({ participantCount: 12, distribution: { values: [1, Number.NaN, 2] } }), 2)
    // v0.16.7: the repeated runs among the late ones were never participants
    assert.equal(publishableParticipantCount({ participantCount: 14, excludedCount: 2, afterRevealCount: 4, afterRevealRepeatCount: 1, distribution: { values: Array(12).fill(1), valueCount: 12 } }), 9)
})

// v0.16.7 (DRM, a task whose reveal closes the collection): a run
// interrupted after the reveal and a repeat after it count only as "after
// the reveal", so the excluded count, the reasons and the methods block
// speak for the runs received before the reveal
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

function drmEvent(sessionCode: string, clientId: string, summary: Record<string, unknown>): SummaryEvent {
    counter++
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `drm-${clientId}-${counter}`,
        taskName: "drm_false_recognition",
        taskVersion: "1.0",
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 28, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "after-reveal-test", viewportWidth: 1280, viewportHeight: 800, deviceClass: "laptop" },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date(Date.now() + counter).toISOString()
    }
}

test("DRM: runs after the reveal (interrupted, repeated) are counted apart, never in the excluded count, the reasons or the methods", () => {
    assert.equal(getTaskDefinition("drm_false_recognition")?.closesAtReveal, true)
    createRunning("DRM701", "drm_false_recognition")
    // before the reveal: two valid runs (+100 and 0), one interrupted, a repeat of d2
    assert.equal(serverStore.addSummary(drmEvent("DRM701", "d1", drmSummary({ seenLures: ["S00", "A00"] }))), true)
    assert.equal(serverStore.addSummary(drmEvent("DRM701", "d2", drmSummary({ seenLures: ["S00", "F00"] }))), true)
    assert.equal(serverStore.addSummary(drmEvent("DRM701", "d3", drmSummary({ interrupted: true }))), true)
    assert.equal(serverStore.addSummary(drmEvent("DRM701", "d2", drmSummary({ seenLures: ["S00"], repeat: true }))), true)
    const before = serverStore.getAggregates("DRM701")
    assert.ok(before)
    assert.equal(before.excludedCount, 1)
    assert.equal(before.afterRevealCount, 0)
    assert.equal(before.repeatRunCount, 1)

    reveal("DRM701")
    // after the reveal: an interrupted run, a repeat of d1 and a valid run
    assert.equal(serverStore.addSummary(drmEvent("DRM701", "d4", drmSummary({ interrupted: true }))), true)
    assert.equal(serverStore.addSummary(drmEvent("DRM701", "d1", drmSummary({ seenLures: ["A00"], repeat: true }))), true)
    assert.equal(serverStore.addSummary(drmEvent("DRM701", "d5", drmSummary({ seenLures: ["S00", "A00"] }))), true)
    assert.equal(stored("DRM701", "d4")?.afterReveal, true)

    const aggregates = serverStore.getAggregates("DRM701")
    assert.ok(aggregates)
    assert.equal(aggregates.participantCount, 5)
    // only d3: the interrupted run after the reveal counts as after the reveal
    assert.equal(aggregates.excludedCount, 1)
    assert.equal(aggregates.afterRevealCount, 3)
    assert.equal(aggregates.afterRevealRepeatCount, 1)
    assert.equal(aggregates.repeatRunCount, 2)
    const presenter = aggregates.presenter
    assert.ok(presenter)
    assert.equal(presenter.hero.metric?.count, 2)
    assert.equal(presenter.hero.metric?.mean, 50)
    assert.deepEqual(presenter.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["repeat", 1], ["interrupted", 1], ["incomplete", 0]])
    const rows = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(rows.interrupted, 1)
    assert.equal(rows.repeats, 1)
    assert.equal(rows.complete, 2)
    // the publication speaks for the two valid runs before the reveal
    assert.equal(publishableParticipantCount(aggregates), 2)
    // the dashboard's main-result line: every run once
    assert.equal(aggregates.participantCount + aggregates.repeatRunCount - aggregates.afterRevealCount - (presenter.mainResult?.valid ?? 0), 2)
    // the CSV source keeps every row
    assert.equal(serverStore.getSummaries("DRM701").length, 5)
    assert.equal(serverStore.getRepeatSummaries("DRM701").length, 2)
})

// v0.17.11: a reload of the result page after the reveal. The page sends the
// run's summary again; an app from before v0.17.11 sent it under a new id,
// which turned the on-time run into a late one and took it out of the class
// result (the regression of entries 28 and 30: the headline n fell from 11
// to 9 after two reloads). The page now keeps the id; the server never lets
// a late arrival replace a device's run received before the reveal.
function classDigest(sessionCode: string) {
    const aggregates = serverStore.getAggregates(sessionCode)
    assert.ok(aggregates)
    return {
        participantCount: aggregates.participantCount,
        excludedCount: aggregates.excludedCount,
        afterRevealCount: aggregates.afterRevealCount,
        afterRevealRepeatCount: aggregates.afterRevealRepeatCount,
        repeatRunCount: aggregates.repeatRunCount,
        heroCount: aggregates.presenter?.hero.metric?.count,
        heroMean: aggregates.presenter?.hero.metric?.mean,
        mainResult: aggregates.presenter?.mainResult,
        distributionCount: aggregates.distribution?.valueCount,
        devices: aggregates.devices?.counts,
        publishable: publishableParticipantCount(aggregates)
    }
}

test("a reload after the reveal with a new id keeps the run sent before it; the class result is unchanged", () => {
    createRunning("AFR101", "affective_priming")
    serverStore.addSummary(afpEvent("AFR101", "r1", 10, { summaryId: "r1-run" }))
    serverStore.addSummary(afpEvent("AFR101", "r2", 20, { summaryId: "r2-run", deviceClass: "phone" }))
    serverStore.addSummary(afpEvent("AFR101", "r3", 30, { summaryId: "r3-run" }))
    reveal("AFR101")
    const before = classDigest("AFR101")
    assert.equal(before.participantCount, 3)
    assert.equal(before.heroCount, 3)
    assert.equal(before.afterRevealCount, 0)

    // two reloads of r1 on an old page: the same run under new ids, accepted
    // (the page stops retrying) but ignored
    assert.equal(serverStore.addSummary(afpEvent("AFR101", "r1", 10, { summaryId: "r1-reload-1" })), true)
    assert.equal(serverStore.addSummary(afpEvent("AFR101", "r1", 10, { summaryId: "r1-reload-2" })), true)
    // a late arrival with other values does not replace the run either
    assert.equal(serverStore.ingestSummary(afpEvent("AFR101", "r2", 250, { summaryId: "r2-other", deviceClass: "phone" })).ok, true)
    assert.equal(stored("AFR101", "r1")?.summaryId, "r1-run")
    assert.equal(stored("AFR101", "r1")?.afterReveal, undefined)
    assert.equal(stored("AFR101", "r2")?.summaryId, "r2-run")
    assert.deepEqual(classDigest("AFR101"), before)
    // the CSV keeps one row per device: the late arrivals were not stored
    assert.equal(serverStore.getSummaries("AFR101").length, 3)
})

test("a reload after the reveal with the stored id is a duplicate", () => {
    createRunning("AFR102", "affective_priming")
    serverStore.addSummary(afpEvent("AFR102", "d1", 15, { summaryId: "d1-run" }))
    serverStore.addSummary(afpEvent("AFR102", "d2", 25, { summaryId: "d2-run" }))
    reveal("AFR102")
    const before = classDigest("AFR102")

    // the fixed page: the same id again, twice
    assert.equal(serverStore.addSummary(afpEvent("AFR102", "d1", 15, { summaryId: "d1-run" })), true)
    assert.equal(serverStore.addSummary(afpEvent("AFR102", "d1", 15, { summaryId: "d1-run" })), true)
    assert.equal(stored("AFR102", "d1")?.afterReveal, undefined)
    assert.deepEqual(classDigest("AFR102"), before)
})

test("runs that arrive only after the reveal are still counted apart; the latest of them wins as before", () => {
    createRunning("AFR103", "affective_priming")
    serverStore.addSummary(afpEvent("AFR103", "e1", 10, { summaryId: "e1-run" }))
    reveal("AFR103")
    // a device whose first summary arrives after the reveal
    assert.equal(serverStore.addSummary(afpEvent("AFR103", "e2", 40, { summaryId: "e2-first" })), true)
    assert.equal(stored("AFR103", "e2")?.afterReveal, true)
    assert.equal(classDigest("AFR103").afterRevealCount, 1)
    // its reload under a new id replaces only the late row
    assert.equal(serverStore.addSummary(afpEvent("AFR103", "e2", 45, { summaryId: "e2-reload" })), true)
    assert.equal(stored("AFR103", "e2")?.summaryId, "e2-reload")
    const after = classDigest("AFR103")
    assert.equal(after.afterRevealCount, 1)
    assert.equal(after.heroCount, 1)
    assert.equal(after.heroMean, 10)
    assert.equal(after.participantCount, 2)
})

test("before the reveal the latest run of a device still wins", () => {
    createRunning("AFR104", "affective_priming")
    serverStore.addSummary(afpEvent("AFR104", "f1", 10, { summaryId: "f1-a" }))
    assert.equal(serverStore.addSummary(afpEvent("AFR104", "f1", 30, { summaryId: "f1-b" })), true)
    assert.equal(stored("AFR104", "f1")?.summaryId, "f1-b")
    assert.equal(classDigest("AFR104").heroMean, 30)
})

test("a task without the closing reveal keeps latest-wins after the reveal", () => {
    createRunning("AFR105", "stroop_short", { trialsCount: 24, timeoutMs: 2000 })
    serverStore.addSummary(stroopEvent("AFR105", "g1", 40))
    reveal("AFR105")
    const reload = stroopEvent("AFR105", "g1", 70)
    assert.equal(serverStore.addSummary(reload), true)
    assert.equal(stored("AFR105", "g1")?.summaryId, reload.summaryId)
    assert.equal(serverStore.getAggregates("AFR105")?.presenter?.hero.metric?.mean, 70)
})

test("DRM: a repeat received before the reveal is not replaced by one after it; a new repeat after the reveal is still kept apart", () => {
    createRunning("DRM702", "drm_false_recognition")
    assert.equal(serverStore.addSummary(drmEvent("DRM702", "h1", drmSummary({ seenLures: ["S00", "A00"] }))), true)
    assert.equal(serverStore.addSummary(drmEvent("DRM702", "h2", drmSummary({ seenLures: ["S00"] }))), true)
    const onTimeRepeat = drmEvent("DRM702", "h1", drmSummary({ seenLures: ["S00"], repeat: true }))
    assert.equal(serverStore.addSummary(onTimeRepeat), true)
    reveal("DRM702")
    const before = classDigest("DRM702")
    assert.equal(before.repeatRunCount, 1)
    assert.equal(before.afterRevealRepeatCount, 0)

    // the repeat's page reloaded on an old app: the same repeat, a new id
    assert.equal(serverStore.addSummary(drmEvent("DRM702", "h1", drmSummary({ seenLures: ["S00"], repeat: true }))), true)
    assert.equal(serverStore.getRepeatSummaries("DRM702").find((event) => event.clientId === "h1")?.summaryId, onTimeRepeat.summaryId)
    // the run itself reloaded: neither replaced
    assert.equal(serverStore.addSummary(drmEvent("DRM702", "h2", drmSummary({ seenLures: ["S00"] }))), true)
    assert.equal(stored("DRM702", "h2")?.afterReveal, undefined)
    assert.deepEqual(classDigest("DRM702"), before)

    // a device's first repeat after the reveal: kept apart and counted as late, as since v0.16.7
    assert.equal(serverStore.addSummary(drmEvent("DRM702", "h2", drmSummary({ seenLures: ["A00"], repeat: true }))), true)
    const after = classDigest("DRM702")
    assert.equal(after.repeatRunCount, 2)
    assert.equal(after.afterRevealRepeatCount, 1)
    assert.equal(after.afterRevealCount, 1)
    assert.equal(after.heroCount, before.heroCount)
})
