import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import type { DeviceClass } from "../src/lib/deviceClass"
import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { buildRecallRecord, computeFontSizeJolSummary, formFromId, normalizeEntry, type FsjEndRecord, type FsjRecord } from "../src/lib/tasks/fontSizeJolLogic"
import { FSJ_MATERIAL } from "../src/lib/tasks/fontSizeJolMaterials"

// v0.16.1: the font-size task in the store: interrupted and repeated runs
// stay out of the class figures and are counted by reason, a repeat never
// replaces a device's earlier run (it is kept apart, counted, kept in the
// snapshot and cleared by a reset), a session whose every run was left out
// shows the task's own text, the design area gets the counts of the 48-form
// blocks, and the 45-s variant labels its summaries with its own version.
// Isolation as in tests/serverStoreReset.test.ts.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-fsj-test-"))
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

function createRunning(code: string, config: Record<string, unknown> = {}, taskVersion = "1.0") {
    serverStore.createSession(code, { taskName: "font_size_jol", taskVersion, config })
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

// a complete run with judgements small/large and the first k words of each size recalled
function runSummary(options: { small: number; large: number; recalledSmall: number; recalledLarge: number; formId?: number; missingLarge?: number; outcome?: Partial<FsjEndRecord> }): Record<string, unknown> {
    const form = formFromId(options.formId ?? 0)
    const largeItems = form.items.filter((item) => item.size === "large")
    const missing = new Set(largeItems.slice(0, options.missingLarge ?? 0).map((item) => item.targetId))
    const recalled = new Set([
        ...form.items.filter((item) => item.size === "small").slice(0, options.recalledSmall).map((item) => item.targetId),
        ...largeItems.slice(0, options.recalledLarge).map((item) => item.targetId)
    ])
    const records: FsjRecord[] = form.items.map((item) => ({
        kind: "study", isPractice: false, position: item.position, targetId: item.targetId, size: item.size,
        jol: missing.has(item.targetId) ? null : item.size === "large" ? options.large : options.small,
        jolRtMs: missing.has(item.targetId) ? null : 1700, jolMode: missing.has(item.targetId) ? null : "pointer", wordMs: 1500, timestampIso: "2026-10-14T10:00:00.000Z"
    }))
    const typed = form.items.filter((item) => recalled.has(item.targetId)).map((item, index) => ({ normalized: normalizeEntry(item.word), atMs: 3000 + index * 900 }))
    const interrupted = options.outcome?.interrupted === true
    return computeFontSizeJolSummary([
        ...(interrupted ? records.slice(0, 9) : records),
        ...(interrupted ? [] : [buildRecallRecord(typed, 60000, 0)]),
        {
            kind: "end", formId: form.formId, sizeSequence: form.sizeSequence, shift: form.shift, materialVersion: FSJ_MATERIAL.version,
            smallPx: 24, largePx: 64, recallSeconds: 60, uiLanguage: "en", dprStart: 1, zoomStart: 1, viewportStart: "1366x768",
            completed: !interrupted, interrupted, interruptPhase: interrupted ? "word" : null, interruptReason: interrupted ? "hidden" : null, repeat: false,
            ...options.outcome
        }
    ]) as unknown as Record<string, unknown>
}

let counter = 0
function event(code: string, clientId: string, summary: Record<string, unknown>, deviceClass: DeviceClass = "laptop", taskVersion = "1.0", summaryId?: string): SummaryEvent {
    counter++
    return {
        version: "1.0", sessionCode: code, clientId, summaryId: summaryId ?? `fsj-${clientId}-${counter}`, taskName: "font_size_jol", taskVersion,
        summary,
        quality: { suspectRate: 0, timeoutRate: (summary.timeoutRate as number) / 100, completedTrials: 25, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "fsj-test", viewportWidth: 1280, viewportHeight: 800, deviceClass },
        runId: serverStore.getSession(code)?.runId,
        sentAtIso: new Date(Date.now() + counter).toISOString()
    }
}

function joinAndAssign(code: string, clientId: string, deviceClass: DeviceClass) {
    serverStore.markJoined(code, clientId, null, deviceClass)
    const assigned = serverStore.assignParticipant(code, clientId)
    assert.equal(assigned.ok, true)
    serverStore.markStarted(code, clientId, deviceClass)
    return assigned.ok ? assigned.assignment : null
}

test("interrupted and repeated runs are counted by reason and stay out; the two measures cover the valid people only", () => {
    createRunning("FSJ101")
    const values: Array<[number, number, number, number]> = [[40, 70, 4, 6], [50, 60, 5, 5], [30, 80, 3, 7], [40, 60, 6, 6], [50, 70, 4, 5], [30, 50, 2, 4]]
    values.forEach(([small, large, recalledSmall, recalledLarge], index) => {
        const assignment = joinAndAssign("FSJ101", `v${index}`, index % 2 === 0 ? "laptop" : "phone")
        assert.ok(assignment && "form" in assignment && Object.keys(assignment).length === 1)
        assert.equal(serverStore.addSummary(event("FSJ101", `v${index}`, runSummary({ small, large, recalledSmall, recalledLarge }), index % 2 === 0 ? "laptop" : "phone")), true)
    })
    joinAndAssign("FSJ101", "few", "laptop")
    serverStore.addSummary(event("FSJ101", "few", runSummary({ small: 40, large: 60, recalledSmall: 3, recalledLarge: 3, missingLarge: 4 })))
    joinAndAssign("FSJ101", "cut", "phone")
    serverStore.addSummary(event("FSJ101", "cut", runSummary({ small: 40, large: 60, recalledSmall: 0, recalledLarge: 0, outcome: { interrupted: true } }), "phone"))
    joinAndAssign("FSJ101", "again", "laptop")
    serverStore.addSummary(event("FSJ101", "again", runSummary({ small: 40, large: 90, recalledSmall: 2, recalledLarge: 8, outcome: { repeat: true } })))
    joinAndAssign("FSJ101", "gone", "phone")

    const aggregates = serverStore.getAggregates("FSJ101")!
    assert.equal(aggregates.participantCount, 9)
    assert.equal(aggregates.excludedCount, 2)
    const presenter = aggregates.presenter!
    assert.equal(presenter.hero.metric?.count, 6)
    assert.equal(presenter.pairedMeasures?.measures[1].metric?.count, 6)
    assert.deepEqual(presenter.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["repeat", 1], ["interrupted", 1], ["tooFewJol", 1]])
    // the supplementary recall: the seven complete runs (the repeat is left out)
    assert.equal(presenter.supplementary?.[0].count, 7)
    // the dashboard-only payload has both measures; the device split counts the valid people
    assert.equal(aggregates.paired?.measures?.length, 2)
    assert.deepEqual(evaluateDeviceSplit(aggregates.devices).evaluableTotal, { laptop: 3, phone: 3 })
    assert.equal(aggregates.devices!.laptop.presenter?.mainResult?.reasons?.find((reason) => reason.id === "repeat")?.count, 1)
    assert.equal(aggregates.devices!.phone.presenter?.mainResult?.reasons?.find((reason) => reason.id === "interrupted")?.count, 1)
    // the design area: ten assigned devices, ten different forms of the open block of 48
    const counts = aggregates.assignmentCounts!
    assert.equal(counts.assigned, 10)
    assert.deepEqual(counts.factors.map((factor) => factor.key), ["form"])
    assert.equal(counts.factors[0].levels.filter((level) => level.count === 1).length, 10)
    assert.deepEqual([counts.factors[0].completeBlocks, counts.factors[0].openBlockUsed], [0, 10])
    // a dashboard without the token sees no counts
    assert.equal(toRestrictedAggregates(aggregates).assignmentCounts, null)
})

test("a session whose every run was left out shows the task's own text, not the waiting screen", () => {
    createRunning("FSJ102")
    joinAndAssign("FSJ102", "cut1", "laptop")
    serverStore.addSummary(event("FSJ102", "cut1", runSummary({ small: 40, large: 60, recalledSmall: 0, recalledLarge: 0, outcome: { interrupted: true } })))
    const aggregates = serverStore.getAggregates("FSJ102")!
    assert.equal(aggregates.aggregate, null)
    assert.equal(aggregates.presenter?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.font_size_jol_allExcluded")
    assert.equal(aggregates.presenter?.mainResult?.reasons?.find((reason) => reason.id === "interrupted")?.count, 1)
})

test("the reveal closes the collection; a run after it is counted apart", () => {
    createRunning("FSJ103")
    joinAndAssign("FSJ103", "a", "laptop")
    serverStore.addSummary(event("FSJ103", "a", runSummary({ small: 40, large: 70, recalledSmall: 4, recalledLarge: 5 })))
    serverStore.updateSessionState("FSJ103", { revealStage: "aggregate" })
    joinAndAssign("FSJ103", "b", "laptop")
    serverStore.addSummary(event("FSJ103", "b", runSummary({ small: 40, large: 90, recalledSmall: 4, recalledLarge: 5 })))
    const aggregates = serverStore.getAggregates("FSJ103")!
    assert.equal(aggregates.afterRevealCount, 1)
    assert.equal(aggregates.presenter?.hero.metric?.count, 1)
})

test("a 45-s session runs its own version; a summary of the standard version is refused there", () => {
    createRunning("FSJ104", { recallSeconds: 45 }, "1.0-45s")
    joinAndAssign("FSJ104", "s", "laptop")
    const summary = runSummary({ small: 40, large: 60, recalledSmall: 4, recalledLarge: 4 })
    assert.equal(serverStore.ingestSummary(event("FSJ104", "s", summary, "laptop", "1.0-45s")).ok, true)
    assert.deepEqual(serverStore.ingestSummary(event("FSJ104", "s2", summary, "laptop", "1.0")), { ok: false, reason: "outdatedApp" })
    // the platform's timeout rule never removes a run with missing judgements
    const missing = runSummary({ small: 40, large: 60, recalledSmall: 4, recalledLarge: 4, missingLarge: 8 })
    assert.equal(missing.timeoutRate, 0)
    assert.equal(missing.qualityExclude, false)
})

test("48 devices of a session get the 48 forms; the 49th starts a new block; a reload keeps the form", () => {
    createRunning("FSJ105")
    const forms: string[] = []
    for (let index = 0; index < 48; index++) {
        const assignment = joinAndAssign("FSJ105", `f${index}`, index % 2 === 0 ? "laptop" : "phone")
        forms.push(assignment!.form)
    }
    assert.equal(new Set(forms).size, 48)
    assert.deepEqual([...forms].map(Number).sort((a, b) => a - b), Array.from({ length: 48 }, (_, index) => index))
    const reload = serverStore.assignParticipant("FSJ105", "f0")
    assert.deepEqual(reload.ok && reload.assignment, { form: forms[0] })
    let counts = serverStore.getAggregates("FSJ105")!.assignmentCounts!
    assert.deepEqual([counts.assigned, counts.factors[0].completeBlocks, counts.factors[0].openBlockUsed], [48, 1, 0])
    joinAndAssign("FSJ105", "f48", "laptop")
    counts = serverStore.getAggregates("FSJ105")!.assignmentCounts!
    assert.deepEqual([counts.assigned, counts.factors[0].completeBlocks, counts.factors[0].openBlockUsed], [49, 1, 1])
})

test("a repeat never replaces the device's earlier valid run: it is kept apart, counted and never in the class figures", () => {
    createRunning("FSJ106")
    const values: Array<[number, number, number, number]> = [[40, 70, 4, 6], [50, 60, 5, 5], [30, 80, 3, 7]]
    values.forEach(([small, large, recalledSmall, recalledLarge], index) => {
        joinAndAssign("FSJ106", `v${index}`, "laptop")
        assert.equal(serverStore.addSummary(event("FSJ106", `v${index}`, runSummary({ small, large, recalledSmall, recalledLarge }))), true)
    })
    const before = serverStore.getAggregates("FSJ106")!
    assert.equal(before.presenter?.hero.metric?.count, 3)
    assert.equal(before.repeatRunCount, 0)
    const heroMean = before.presenter!.hero.metric!.mean

    // v0 goes back and runs the task again: a complete run flagged as a repeat
    const repeat = event("FSJ106", "v0", runSummary({ small: 10, large: 100, recalledSmall: 0, recalledLarge: 12, outcome: { repeat: true } }), "laptop", "1.0", "fsj-v0-repeat-1")
    assert.deepEqual(serverStore.ingestSummary(repeat), { ok: true })
    // the client retries the same summary: a duplicate, accepted
    assert.deepEqual(serverStore.ingestSummary({ ...repeat }), { ok: true })

    const after = serverStore.getAggregates("FSJ106")!
    // the earlier valid run stays in the class figures, unchanged
    assert.equal(after.participantCount, 3)
    assert.equal(after.excludedCount, 0)
    assert.equal(after.presenter?.hero.metric?.count, 3)
    assert.equal(after.presenter?.hero.metric?.mean, heroMean)
    assert.equal(serverStore.getSummaries("FSJ106").find((stored) => stored.clientId === "v0")?.summary.repeat, false)
    // the repeat is counted under its reason and as a run
    assert.equal(after.repeatRunCount, 1)
    assert.deepEqual(after.presenter?.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["repeat", 1], ["interrupted", 0], ["tooFewJol", 0]])
    assert.equal(after.devices!.laptop.presenter?.mainResult?.reasons?.find((reason) => reason.id === "repeat")?.count, 1)
    // kept apart for the CSV, one per device
    assert.deepEqual(serverStore.getRepeatSummaries("FSJ106").map((stored) => [stored.clientId, stored.summary.repeat]), [["v0", true]])
    // a later repeat of the same device replaces the earlier repeat (latest wins); an older one is stale
    const later = event("FSJ106", "v0", runSummary({ small: 20, large: 90, recalledSmall: 1, recalledLarge: 11, outcome: { repeat: true } }), "laptop", "1.0", "fsj-v0-repeat-2")
    assert.deepEqual(serverStore.ingestSummary(later), { ok: true })
    assert.deepEqual(serverStore.ingestSummary({ ...repeat, summaryId: "fsj-v0-repeat-0", sentAtIso: new Date(0).toISOString() }), { ok: false, reason: "rejected" })
    assert.deepEqual(serverStore.getRepeatSummaries("FSJ106").map((stored) => stored.summaryId), ["fsj-v0-repeat-2"])
    assert.equal(serverStore.getAggregates("FSJ106")!.repeatRunCount, 1)
    // the restricted view carries no results
    assert.equal(toRestrictedAggregates(after).presenter, null)
})

test("a repeat after an interrupted run keeps both; a repeat after a repeat replaces it as before", () => {
    createRunning("FSJ107")
    joinAndAssign("FSJ107", "cut", "phone")
    serverStore.addSummary(event("FSJ107", "cut", runSummary({ small: 40, large: 60, recalledSmall: 0, recalledLarge: 0, outcome: { interrupted: true } }), "phone"))
    serverStore.addSummary(event("FSJ107", "cut", runSummary({ small: 40, large: 60, recalledSmall: 4, recalledLarge: 5, outcome: { repeat: true } }), "phone"))
    let aggregates = serverStore.getAggregates("FSJ107")!
    assert.equal(aggregates.participantCount, 1)
    assert.equal(aggregates.repeatRunCount, 1)
    assert.deepEqual(aggregates.presenter?.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["repeat", 1], ["interrupted", 1], ["tooFewJol", 0]])
    assert.equal(aggregates.presenter?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.font_size_jol_allExcluded")

    // a device whose first stored run is itself a repeat (the first run never arrived)
    joinAndAssign("FSJ107", "twice", "laptop")
    serverStore.addSummary(event("FSJ107", "twice", runSummary({ small: 40, large: 60, recalledSmall: 2, recalledLarge: 2, outcome: { repeat: true } })))
    serverStore.addSummary(event("FSJ107", "twice", runSummary({ small: 40, large: 60, recalledSmall: 6, recalledLarge: 6, outcome: { repeat: true } })))
    aggregates = serverStore.getAggregates("FSJ107")!
    assert.equal(aggregates.participantCount, 2)
    assert.equal(aggregates.repeatRunCount, 1)
    assert.equal(serverStore.getSummaries("FSJ107").find((stored) => stored.clientId === "twice")?.summary.hitsSmall, 6)
    assert.deepEqual(serverStore.getRepeatSummaries("FSJ107").map((stored) => stored.clientId), ["cut"])
})

test("the repeats kept apart survive a restart, and a reset or a purge clears them", () => {
    createRunning("FSJ108")
    joinAndAssign("FSJ108", "a", "laptop")
    serverStore.addSummary(event("FSJ108", "a", runSummary({ small: 40, large: 70, recalledSmall: 4, recalledLarge: 5 })))
    serverStore.addSummary(event("FSJ108", "a", runSummary({ small: 40, large: 70, recalledSmall: 4, recalledLarge: 5, outcome: { repeat: true } })))
    assert.equal(serverStore.getRepeatSummaries("FSJ108").length, 1)

    // the snapshot holds the repeat beside the stored run
    flushStateSnapshotSync()
    const snapshotFile = path.join(process.cwd(), ".data", "session-state.json")
    const snapshot = JSON.parse(fs.readFileSync(snapshotFile, "utf8")) as { repeats: Array<[string, Array<[string, SummaryEvent]>]> }
    const kept = snapshot.repeats.find(([code]) => code === "FSJ108")?.[1] ?? []
    assert.deepEqual(kept.map(([clientId, stored]) => [clientId, stored.summary.repeat]), [["a", true]])
    // a fresh process rehydrates it (the compiled store, in the same working directory)
    const env = { ...process.env }
    delete env.DATABASE_URL
    const store = path.join(__dirname, "..", "src", "lib", "serverStore.js")
    const child = spawnSync(process.execPath, ["-e", `const { serverStore } = require(${JSON.stringify(store)}); const repeats = serverStore.getRepeatSummaries("FSJ108"); const aggregates = serverStore.getAggregates("FSJ108"); process.stdout.write(JSON.stringify({ repeats: repeats.length, repeatRunCount: aggregates.repeatRunCount, participants: aggregates.participantCount })); process.exit(0)`], { cwd: process.cwd(), env, encoding: "utf8" })
    assert.equal(child.status, 0, child.stderr)
    assert.deepEqual(JSON.parse(child.stdout.trim().split("\n").pop() as string), { repeats: 1, repeatRunCount: 1, participants: 1 })

    // a reset clears the repeats with the summaries; a purge as well
    serverStore.resetSession("FSJ108")
    assert.equal(serverStore.getRepeatSummaries("FSJ108").length, 0)
    createRunning("FSJ109")
    joinAndAssign("FSJ109", "b", "laptop")
    serverStore.addSummary(event("FSJ109", "b", runSummary({ small: 40, large: 70, recalledSmall: 4, recalledLarge: 5 })))
    serverStore.addSummary(event("FSJ109", "b", runSummary({ small: 40, large: 70, recalledSmall: 4, recalledLarge: 5, outcome: { repeat: true } })))
    assert.equal(serverStore.getRepeatSummaries("FSJ109").length, 1)
    serverStore.purgeSession("FSJ109")
    assert.equal(serverStore.getRepeatSummaries("FSJ109").length, 0)
})
