import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after, mock } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { INTERNATIONAL_COUNTRY_CODE } from "../src/lib/autoPublishRules"
import type { AutoPublishInput, AutoPublishResult } from "../src/lib/server/publish"
import { getTaskDefinition, taskVersionForConfig } from "../src/lib/tasks/taskMetadata"

// v0.34.0: the option "Publish the class result anonymously" in the store:
// where its state lives, what the end and the expiry of a session do with
// it, and what holds an entry back. The database is replaced by a recorder
// (the store's autoPublisher hook).
//
// Isolation as in serverStoreReset.test.ts: the store is loaded from a fresh
// temporary directory, without a database.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-autopublish-test-"))
process.chdir(tempDir)
delete process.env.DATABASE_URL

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { serverStore, toRestrictedAggregates } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { usageMap } = require("../src/lib/server/usageStats") as typeof import("../src/lib/server/usageStats")

type TimerHolder = { timer: NodeJS.Timeout | null }
const globalWithStore = globalThis as typeof globalThis & {
    cogclassStatePersistence?: TimerHolder
    cogclassUsageController?: TimerHolder
    autoPublisher?: (input: AutoPublishInput) => Promise<AutoPublishResult>
}

process.on("exit", () => {
    try {
        process.chdir(originalCwd)
        fs.rmSync(tempDir, { recursive: true, force: true })
    } catch {
        // best effort: a leftover lives in the OS temp directory
    }
})

after(() => {
    delete globalWithStore.autoPublisher
    for (const controller of [globalWithStore.cogclassStatePersistence, globalWithStore.cogclassUsageController]) {
        if (controller?.timer) {
            clearTimeout(controller.timer)
            controller.timer = null
        }
    }
})

// the recorder in place of the database
const written: AutoPublishInput[] = []
let answer: AutoPublishResult | null = null
globalWithStore.autoPublisher = async (input) => {
    written.push(input)
    return answer ?? { ok: true, id: `entry-${written.length}`, updated: false }
}

const TASK = "stroop_short"
const definition = getTaskDefinition(TASK)!
const TASK_VERSION = taskVersionForConfig(definition, definition.defaultConfig)!
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const HOUR = 60 * 60 * 1000

function createSession(code: string, options: { autoPublish?: boolean; instructorCountry?: string | null; taskVersion?: string } = {}) {
    serverStore.createSession(code, {
        taskName: TASK,
        taskVersion: options.taskVersion ?? TASK_VERSION,
        config: { ...(definition.defaultConfig as Record<string, unknown>) },
        autoPublish: options.autoPublish ?? true,
        usage: { locale: "de", instructorCountry: options.instructorCountry === undefined ? "DE" : options.instructorCountry }
    })
}

function summary(sessionCode: string, clientId: string, options: { excluded?: boolean; device?: string } = {}): SummaryEvent {
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `summary-${clientId}`,
        taskName: TASK,
        taskVersion: serverStore.getSession(sessionCode)?.taskVersion ?? TASK_VERSION,
        summary: {
            trials: 24, medCongruent: 520, medIncongruent: 580,
            stroopEffect: 60, errCongruent: "2.0", errIncongruent: "4.0",
            suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false
        },
        quality: { suspectRate: options.excluded ? 0.9 : 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: options.device ?? "auto-publish-test", viewportWidth: 1280, viewportHeight: 800 },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date().toISOString()
    } as unknown as SummaryEvent
}

function fill(code: string, count: number, options: { excluded?: boolean; prefix?: string } = {}) {
    for (let index = 0; index < count; index++) {
        assert.equal(serverStore.addSummary(summary(code, `${options.prefix ?? "client"}-${index}`, { excluded: options.excluded })), true)
    }
}

const end = (code: string) => {
    serverStore.updateSessionState(code, { status: "ended", endedAtIso: new Date().toISOString() })
    return serverStore.autoPublishAtEnd(code)
}

test("a session created without the option has no automatic entry", async () => {
    createSession("APNO22", { autoPublish: false })
    assert.equal(serverStore.getAutoPublication("APNO22"), null)
    fill("APNO22", 12)
    assert.equal(await end("APNO22"), null)
    assert.equal(written.length, 0)
    assert.equal(serverStore.getAggregates("APNO22")?.autoPublication ?? null, null)
})

test("the option's state lives beside the session: only the lecturer's payload carries the token", () => {
    createSession("APTK23")
    const state = serverStore.getAutoPublication("APTK23")
    assert.ok(state)
    assert.equal(state.enabled, true)
    assert.equal(state.outcome, undefined)
    assert.match(state.manageToken, UUID_PATTERN)

    // what every device of the class receives
    assert.equal(JSON.stringify(serverStore.getSession("APTK23")).includes(state.manageToken), false)
    const aggregates = serverStore.getAggregates("APTK23")
    assert.ok(aggregates)
    assert.equal(aggregates.autoPublication?.manageToken, state.manageToken)
    const restricted = JSON.stringify(toRestrictedAggregates(aggregates))
    assert.equal(restricted.includes(state.manageToken), false)
    assert.equal(restricted.includes("autoPublication"), false)

    // a copy: the caller cannot switch the option
    state.enabled = false
    assert.equal(serverStore.getAutoPublication("APTK23")?.enabled, true)
})

test("fewer than ten evaluable results: no entry, and the dashboard is told", async () => {
    createSession("APFW24")
    fill("APFW24", 9)
    assert.equal(await end("APFW24"), "too_few")
    assert.equal(written.length, 0)
    assert.equal(serverStore.getAutoPublication("APFW24")?.outcome, "too_few")
    assert.equal(usageMap.get("APFW24")?.published, false)
})

test("ten evaluable results at the end: the entry is written without institution, label or demographics", async () => {
    createSession("APOK25")
    for (let index = 0; index < 8; index++) serverStore.markJoined("APOK25", `client-${index}`, "DE")
    serverStore.markJoined("APOK25", "client-8", "AT")
    fill("APOK25", 10)
    const before = written.length
    assert.equal(await end("APOK25"), "published")
    assert.equal(written.length, before + 1)

    const input = written[written.length - 1]
    const state = serverStore.getAutoPublication("APOK25")
    assert.ok(state)
    assert.equal(input.manageToken, state.manageToken)
    assert.deepEqual([input.taskName, input.taskVersion, input.country, input.participantCount], [TASK, TASK_VERSION, "DE", 10])
    // v0.36.0: the live aggregate (a median of every summary field) is not handed over any more
    assert.deepEqual(Object.keys(input).sort(), ["config", "country", "distributionValues", "headlineLabel", "manageToken", "participantCount", "presenter", "taskName", "taskVersion"])
    assert.equal(input.distributionValues.length, 10)

    assert.equal(state.outcome, "published")
    assert.equal(state.publicationId, `entry-${written.length}`)
    assert.equal(usageMap.get("APOK25")?.published, true)
    assert.deepEqual(serverStore.getAutoPublishHolds(), [])
})

test("a class that joined mostly from elsewhere, or a lecturer without a country: International", async () => {
    createSession("APIN26")
    for (let index = 0; index < 4; index++) serverStore.markJoined("APIN26", `client-${index}`, "DE")
    for (let index = 4; index < 10; index++) serverStore.markJoined("APIN26", `client-${index}`, "GB")
    fill("APIN26", 10)
    assert.equal(await end("APIN26"), "published")
    assert.equal(written[written.length - 1].country, INTERNATIONAL_COUNTRY_CODE)

    createSession("APIN27", { instructorCountry: null })
    for (let index = 0; index < 10; index++) serverStore.markJoined("APIN27", `client-${index}`, "DE")
    fill("APIN27", 10)
    assert.equal(await end("APIN27"), "published")
    assert.equal(written[written.length - 1].country, INTERNATIONAL_COUNTRY_CODE)
})

test("rule 1: many excluded runs hold the entry back, and the evening report gets one line's worth", async () => {
    createSession("APEX28")
    fill("APEX28", 13)
    fill("APEX28", 4, { excluded: true, prefix: "careless" })
    const before = written.length
    const holdsBefore = serverStore.getAutoPublishHolds().length
    assert.equal(await end("APEX28"), "held")
    assert.equal(written.length, before)
    assert.equal(serverStore.getAutoPublication("APEX28")?.outcome, "held")
    const holds = serverStore.getAutoPublishHolds()
    assert.equal(holds.length, holdsBefore + 1)
    assert.equal(holds[holds.length - 1].rule, "exclusions")
    // nothing of the session in the note
    assert.deepEqual(Object.keys(holds[holds.length - 1]).sort(), ["atIso", "rule"])
    // ending again does not count it twice
    assert.equal(await serverStore.autoPublishAtEnd("APEX28"), "held")
    assert.equal(serverStore.getAutoPublishHolds().length, holdsBefore + 1)
    // the lecturer can still publish by hand: the option's token stays
    assert.equal(serverStore.getAutoPublication("APEX28")?.enabled, true)
})

test("rule 2: one kind of device, run after run, holds the entry back; a class on equal devices does not", async (t) => {
    mock.timers.enable({ apis: ["Date"], now: Date.now() })
    t.after(() => mock.timers.reset())

    // a class: everybody starts, then the results arrive
    createSession("APCL29")
    for (let index = 0; index < 12; index++) serverStore.markStarted("APCL29", `client-${index}`)
    mock.timers.tick(3 * 60 * 1000)
    for (let index = 0; index < 12; index++) {
        mock.timers.tick(2000)
        serverStore.addSummary(summary("APCL29", `client-${index}`, { device: "hall-computer" }))
    }
    assert.equal(await end("APCL29"), "published")

    // seven of a class, then one device five times in a row
    createSession("APSE30")
    for (let index = 0; index < 7; index++) serverStore.markStarted("APSE30", `client-${index}`)
    mock.timers.tick(3 * 60 * 1000)
    for (let index = 0; index < 7; index++) serverStore.addSummary(summary("APSE30", `client-${index}`, { device: "hall-computer" }))
    for (let index = 0; index < 5; index++) {
        mock.timers.tick(15 * 1000)
        serverStore.markStarted("APSE30", `again-${index}`)
        mock.timers.tick(90 * 1000)
        serverStore.addSummary(summary("APSE30", `again-${index}`, { device: "one-phone" }))
    }
    const before = written.length
    assert.equal(await end("APSE30"), "held")
    assert.equal(written.length, before)
    const holds = serverStore.getAutoPublishHolds()
    assert.equal(holds[holds.length - 1].rule, "serial")
})

test("\"Do not publish\" is one way and ends the option", async () => {
    createSession("APOF31")
    fill("APOF31", 12)
    serverStore.closeAutoPublication("APOF31")
    const state = serverStore.getAutoPublication("APOF31")
    assert.equal(state?.enabled, false)
    assert.equal(state?.outcome, undefined)
    const before = written.length
    assert.equal(await end("APOF31"), null)
    assert.equal(written.length, before)
    assert.equal(serverStore.prepareAutoPublish("APOF31"), null)
})

test("a session the rankings never list gets no entry", async () => {
    createSession("APNL32", { taskVersion: "0.1" })
    fill("APNL32", 12)
    const before = written.length
    assert.equal(await end("APNL32"), "not_listed")
    assert.equal(written.length, before)
})

test("the database's answer: an entry the lecturer took back stays back, and a failure at the end is not tried again behind the lecturer's back", async (t) => {
    mock.timers.enable({ apis: ["Date"], now: Date.now() })
    t.after(() => {
        mock.timers.reset()
        answer = null
    })

    createSession("APRT33")
    fill("APRT33", 10)
    answer = { ok: false, code: "retracted" }
    assert.equal(await end("APRT33"), null)
    assert.equal(serverStore.getAutoPublication("APRT33")?.enabled, false)

    createSession("APDB34")
    fill("APDB34", 10)
    answer = { ok: false, code: "db_error" }
    assert.equal(await end("APDB34"), "unavailable")
    assert.equal(serverStore.getAutoPublication("APDB34")?.enabled, true)
    const failedToken = serverStore.getAutoPublication("APDB34")?.manageToken
    const takenBackToken = serverStore.getAutoPublication("APRT33")?.manageToken

    // twelve hours after the end the session expires. v0.36.0 (owner
    // decision of 2026-12-12): the dashboard said "not published
    // automatically", and that stands; the lecturer can publish by hand
    answer = null
    const before = written.length
    mock.timers.tick(12 * HOUR + 1)
    serverStore.sweepExpiredSessions()
    assert.equal(serverStore.getSession("APDB34") ?? null, null)
    const atExpiry = written.slice(before)
    assert.equal(atExpiry.some((input) => input.manageToken === failedToken), false)
    // the session the lecturer's entry was taken back for is not written again
    assert.equal(serverStore.getSession("APRT33") ?? null, null)
    assert.equal(atExpiry.some((input) => input.manageToken === takenBackToken), false)
})

test("a session nobody ended: the entry is written when it expires, once", async (t) => {
    mock.timers.enable({ apis: ["Date"], now: Date.now() })
    t.after(() => mock.timers.reset())

    createSession("APXP35")
    const token = serverStore.getAutoPublication("APXP35")?.manageToken
    serverStore.updateSessionState("APXP35", { status: "running", startedAtIso: new Date().toISOString() })
    fill("APXP35", 11)

    // ended and published: the expiry leaves it alone
    createSession("APXP36")
    fill("APXP36", 10)
    assert.equal(await end("APXP36"), "published")
    const endedToken = serverStore.getAutoPublication("APXP36")?.manageToken

    const before = written.length
    mock.timers.tick(24 * HOUR + 1)
    assert.ok(serverStore.sweepExpiredSessions() >= 2)
    assert.equal(serverStore.getSession("APXP35") ?? null, null)
    assert.equal(serverStore.getAutoPublication("APXP35"), null)
    const atExpiry = written.slice(before)
    const own = atExpiry.filter((input) => input.manageToken === token)
    assert.equal(own.length, 1)
    assert.equal(own[0].participantCount, 11)
    assert.equal(atExpiry.some((input) => input.manageToken === endedToken), false)
})

test("a reset starts a new run: a too-few answer is forgotten, an entry that stands is kept", async () => {
    createSession("APRS37")
    fill("APRS37", 3)
    assert.equal(await end("APRS37"), "too_few")
    serverStore.resetSession("APRS37")
    assert.equal(serverStore.getAutoPublication("APRS37")?.outcome, undefined)
    assert.equal(serverStore.getAutoPublication("APRS37")?.enabled, true)

    createSession("APRS38")
    fill("APRS38", 10)
    assert.equal(await end("APRS38"), "published")
    const entryId = serverStore.getAutoPublication("APRS38")?.publicationId
    serverStore.resetSession("APRS38")
    assert.equal(serverStore.getAutoPublication("APRS38")?.outcome, "published")
    // the new run has too few results: the entry of the earlier run stays
    fill("APRS38", 2)
    assert.equal(await end("APRS38"), "published")
    assert.equal(serverStore.getAutoPublication("APRS38")?.publicationId, entryId)
})

test("purging a session drops the option's state with it", () => {
    createSession("APPG39")
    assert.ok(serverStore.getAutoPublication("APPG39"))
    serverStore.purgeSession("APPG39")
    assert.equal(serverStore.getAutoPublication("APPG39"), null)
})

test("a restart keeps the option's state and the held entries; the token is in the snapshot once", async () => {
    createSession("APSN41")
    fill("APSN41", 10)
    assert.equal(await end("APSN41"), "published")
    createSession("APSN42")
    createSession("APSN43", { autoPublish: false })
    const published = serverStore.getAutoPublication("APSN41")
    const pending = serverStore.getAutoPublication("APSN42")
    assert.ok(published && pending)
    const holds = serverStore.getAutoPublishHolds()

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { flushStateSnapshotSync } = require("../src/lib/server/statePersistence") as typeof import("../src/lib/server/statePersistence")
    flushStateSnapshotSync()
    const text = fs.readFileSync(path.join(process.cwd(), ".data", "session-state.json"), "utf8")
    const snapshot = JSON.parse(text) as { autoPublications: Array<[string, Record<string, unknown>]>; autoPublishHolds: Array<{ atIso: string; rule: string }> }
    const kept = new Map(snapshot.autoPublications)
    assert.deepEqual(kept.get("APSN41"), JSON.parse(JSON.stringify(published)))
    assert.deepEqual(kept.get("APSN42"), JSON.parse(JSON.stringify(pending)))
    assert.equal(kept.has("APSN43"), false)
    assert.deepEqual(snapshot.autoPublishHolds, holds)
    for (const hold of snapshot.autoPublishHolds) assert.deepEqual(Object.keys(hold).sort(), ["atIso", "rule"])
    // the token lives in the side map only: not in the session's data, which reaches the students
    assert.equal(text.split(published.manageToken).length - 1, 1)
    assert.equal(text.split(pending.manageToken).length - 1, 1)

    // a fresh process rehydrates it (the compiled store, in the same working directory)
    const env = { ...process.env }
    delete env.DATABASE_URL
    const store = path.join(__dirname, "..", "src", "lib", "serverStore.js")
    const probe = `const { serverStore } = require(${JSON.stringify(store)});
process.stdout.write(JSON.stringify({ a: serverStore.getAutoPublication("APSN41"), b: serverStore.getAutoPublication("APSN42"), c: serverStore.getAutoPublication("APSN43"), holds: serverStore.getAutoPublishHolds() }));
process.exit(0)`
    const child = spawnSync(process.execPath, ["-e", probe], { cwd: process.cwd(), env, encoding: "utf8" })
    assert.equal(child.status, 0, child.stderr)
    assert.deepEqual(JSON.parse(child.stdout.trim().split("\n").pop() as string), JSON.parse(JSON.stringify({ a: published, b: pending, c: null, holds })))
})
