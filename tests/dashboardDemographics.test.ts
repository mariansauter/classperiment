import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after, mock } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { toPublishableDemographics, type DemographicsSummary, type StudentDemographics } from "../src/lib/demographics"
import { MIN_DEMOGRAPHICS_CELL, MIN_DEMOGRAPHICS_RESPONDENTS } from "../src/lib/publishPolicy"

// The voluntary answers reach the instructor dashboard (token read and push)
// only under the publication rule: at least 10 real answers per question, no
// cell below 3. Before, the dashboard showed the raw counts from the first
// student on, so with one or a few students the counts were their answers.
// On top of that the counts move only in steps of 10 answers, and a question
// everyone answered alike is not shown: the instructor sees who has just
// finished, so a change of the counts or a single full cell would still give
// away answers of individual students.
//
// Isolation as in tests/serverStoreReset.test.ts: the store rehydrates from
// <cwd>/.data/session-state.json when it loads, so the test changes into a
// fresh temporary directory first and loads the store with require.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-demographics-test-"))
process.chdir(tempDir)
// no database in this test: usage statistics stay a silent no-op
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
        // best effort: a leftover lives in the OS temp directory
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

function startSession(code: string, collectDemographics = true) {
    serverStore.createSession(code, {
        taskName: "stroop_short",
        taskVersion: "1.0",
        config: { trialsCount: 24, timeoutMs: 2000 },
        collectDemographics
    })
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

let clientCounter = 0

// the push test below shadows submit with a variant that advances a fake clock
function submit(sessionCode: string, demographics?: StudentDemographics) {
    submitSummary(sessionCode, demographics)
}

function submitSummary(sessionCode: string, demographics?: StudentDemographics) {
    clientCounter++
    const clientId = `student-${sessionCode}-${clientCounter}`
    const event: SummaryEvent = {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `summary-${clientId}`,
        taskName: "stroop_short",
        taskVersion: "1.0",
        summary: {
            trials: 24, medCongruent: 520, medIncongruent: 580,
            stroopEffect: 60, errCongruent: "2.0", errIncongruent: "4.0",
            suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false
        },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "dashboard-demographics-test", viewportWidth: 1280, viewportHeight: 800 },
        demographics,
        sentAtIso: new Date().toISOString()
    }
    assert.equal(serverStore.addSummary(event), true)
}

function dashboardDemographics(sessionCode: string): DemographicsSummary | null {
    const aggregates = serverStore.getAggregates(sessionCode)
    assert.ok(aggregates)
    return aggregates.demographics
}

function assertNoSmallCell(demographics: DemographicsSummary) {
    const cells = [...Object.entries(demographics.ageBands), ...Object.entries(demographics.languageMatch)]
    assert.ok(cells.length > 0)
    for (const [bucket, count] of cells) {
        assert.notEqual(bucket, "na")
        assert.ok(count >= MIN_DEMOGRAPHICS_CELL, `${bucket}=${count}`)
    }
}

test("the dashboard uses the publication thresholds", () => {
    assert.equal(MIN_DEMOGRAPHICS_RESPONDENTS, 10)
    assert.equal(MIN_DEMOGRAPHICS_CELL, 3)
})

test("one student's answers are not shown or sent to the dashboard", () => {
    startSession("DEMOA2")
    submit("DEMOA2", { ageBand: "31+", languageMatch: "no" })

    const aggregates = serverStore.getAggregates("DEMOA2")
    assert.ok(aggregates)
    assert.equal(aggregates.participantCount, 1)
    assert.equal(aggregates.demographics, null)
    // nothing of the answer travels in the full payload either
    const payload = JSON.stringify(aggregates)
    assert.equal(payload.includes("ageBands"), false)
    assert.equal(payload.includes("31+"), false)
})

test("nine answers stay hidden, the tenth shows the counts", () => {
    startSession("DEMOB3")
    const bands = ["18-20", "21-25", "26-30", "31+"] as const
    for (let index = 0; index < 9; index++) {
        submit("DEMOB3", { ageBand: bands[index % bands.length], languageMatch: index % 3 === 0 ? "no" : "yes" })
        assert.equal(dashboardDemographics("DEMOB3"), null, `after ${index + 1} answers`)
    }

    submit("DEMOB3", { ageBand: "21-25", languageMatch: "yes" })
    const shown = dashboardDemographics("DEMOB3")
    assert.ok(shown)
    // 18-20: 3, 21-25: 3, 26-30: 2, 31+: 2 -> the two upper bands become 26+
    assert.deepEqual(shown.ageBands, { "18-20": 3, "21-25": 3, "26+": 4 })
    assert.deepEqual(shown.languageMatch, { yes: 7, no: 3 })
    assert.equal(shown.respondedCount, 10)
    assertNoSmallCell(shown)
})

test("a small cell is merged or left out, never shown as 1", () => {
    startSession("DEMOC4")
    // 20 answers: age 16 / 2 / 0 / 2, language 19 yes / 1 no
    for (let index = 0; index < 16; index++) submit("DEMOC4", { ageBand: "18-20", languageMatch: "yes" })
    submit("DEMOC4", { ageBand: "21-25", languageMatch: "yes" })
    submit("DEMOC4", { ageBand: "21-25", languageMatch: "yes" })
    submit("DEMOC4", { ageBand: "31+", languageMatch: "yes" })
    submit("DEMOC4", { ageBand: "31+", languageMatch: "no" })

    const shown = dashboardDemographics("DEMOC4")
    assert.ok(shown)
    assert.deepEqual(shown.ageBands, { "18-20": 16, "21+": 4 })
    // the one "no" would single out one student: the question is left out
    assert.deepEqual(shown.languageMatch, {})
    assert.equal(shown.respondedCount, 20)
    assertNoSmallCell(shown)
})

test("'prefer not to say' does not count towards the ten answers", () => {
    startSession("DEMOD5")
    for (let index = 0; index < 5; index++) submit("DEMOD5", { ageBand: "na", languageMatch: "na" })
    for (let index = 0; index < 9; index++) {
        submit("DEMOD5", index < 6 ? { ageBand: "18-20", languageMatch: "yes" } : { ageBand: "21-25", languageMatch: "no" })
    }
    // 14 students sent the questions, only 9 answered them
    assert.equal(dashboardDemographics("DEMOD5"), null)

    submit("DEMOD5", { ageBand: "21-25", languageMatch: "no" })
    const shown = dashboardDemographics("DEMOD5")
    assert.ok(shown)
    assert.deepEqual(shown.ageBands, { "18-20": 6, "21-25": 4 })
    assert.deepEqual(shown.languageMatch, { yes: 6, no: 4 })
    assert.equal(shown.respondedCount, 10)
})

test("after ten answers the counts change only with every tenth further answer", () => {
    startSession("DEMOH9")
    for (let index = 0; index < 7; index++) submit("DEMOH9", { ageBand: "18-20", languageMatch: "yes" })
    for (let index = 0; index < 3; index++) submit("DEMOH9", { ageBand: "21-25", languageMatch: "no" })
    const afterTen = dashboardDemographics("DEMOH9")
    assert.deepEqual(afterTen, { respondedCount: 10, ageBands: { "18-20": 7, "21-25": 3 }, languageMatch: { yes: 7, no: 3 } })

    // the review case: an eleventh 21-25 / "no" used to turn the counts into
    // 7 / 4, which named the answers of the student who had just finished
    submit("DEMOH9", { ageBand: "21-25", languageMatch: "no" })
    assert.deepEqual(dashboardDemographics("DEMOH9"), afterTen)
    // "prefer not to say" and further answers up to the 19th change nothing
    submit("DEMOH9", { ageBand: "na", languageMatch: "na" })
    assert.deepEqual(dashboardDemographics("DEMOH9"), afterTen)
    for (let index = 0; index < 8; index++) {
        submit("DEMOH9", { ageBand: "18-20", languageMatch: "yes" })
        assert.deepEqual(dashboardDemographics("DEMOH9"), afterTen, `after ${index + 13} summaries`)
    }

    // the 20th answer: all twenty count, 26-30 alone is folded into 21+
    submit("DEMOH9", { ageBand: "26-30", languageMatch: "yes" })
    const shown = dashboardDemographics("DEMOH9")
    assert.deepEqual(shown, { respondedCount: 20, ageBands: { "18-20": 15, "21+": 5 }, languageMatch: { yes: 16, no: 4 } })
    assert.ok(shown)
    assertNoSmallCell(shown)
})

test("a question that everyone answered the same way is not shown", () => {
    // the review case: 12 of 12 answered 21-25 and "no"
    startSession("DEMOJ1")
    for (let index = 0; index < 12; index++) submit("DEMOJ1", { ageBand: "21-25", languageMatch: "no" })
    assert.equal(dashboardDemographics("DEMOJ1"), null)

    // the other question is still shown when its answers differ
    startSession("DEMOK2")
    for (let index = 0; index < 20; index++) {
        submit("DEMOK2", { ageBand: "18-20", languageMatch: index < 14 ? "yes" : "no" })
    }
    assert.deepEqual(dashboardDemographics("DEMOK2"), { respondedCount: 20, ageBands: {}, languageMatch: { yes: 14, no: 6 } })
})

test("each question needs its own ten answers", () => {
    startSession("DEMOE6")
    for (let index = 0; index < 10; index++) {
        submit("DEMOE6", index < 6 ? { ageBand: "18-20", languageMatch: "yes" } : { ageBand: "21-25" })
    }
    const shown = dashboardDemographics("DEMOE6")
    assert.ok(shown)
    assert.deepEqual(shown.ageBands, { "18-20": 6, "21-25": 4 })
    // six answers to the language question: not shown
    assert.deepEqual(shown.languageMatch, {})
})

test("pushes carry no counts below the threshold, and only token holders get them above it", (t) => {
    startSession("DEMOF7")
    const frames: Record<"restricted" | "authorized", string[]> = { restricted: [], authorized: [] }
    const socket = (kind: "restricted" | "authorized") => ({
        close: () => {},
        write: (frame: Buffer | string | Uint8Array) => { frames[kind].push(Buffer.from(frame as Uint8Array).toString("utf8")) }
    })
    assert.equal(serverStore.addSocket("DEMOF7", "dash-restricted", socket("restricted"), false), true)
    assert.equal(serverStore.addSocket("DEMOF7", "dash-authorized", socket("authorized"), true), true)

    // v0.25: pushes are throttled to one per second and session; with a
    // second between the summaries every accepted summary pushes one frame
    // to each socket (a fake clock, so the test does not wait)
    mock.timers.enable({ apis: ["Date", "setTimeout"], now: Date.now() })
    t.after(() => mock.timers.reset())
    const submit = (sessionCode: string, demographics?: StudentDemographics) => {
        submitSummary(sessionCode, demographics)
        mock.timers.tick(1000)
    }
    for (let index = 0; index < 9; index++) {
        submit("DEMOF7", index < 6 ? { ageBand: "26-30", languageMatch: "yes" } : { ageBand: "31+", languageMatch: "no" })
    }
    assert.equal(frames.authorized.length, 9)
    assert.equal(frames.restricted.length, 9)
    for (const frame of [...frames.authorized, ...frames.restricted]) {
        assert.equal(frame.includes("\"demographics\":null"), true)
        assert.equal(frame.includes("ageBands"), false)
    }

    submit("DEMOF7", { ageBand: "31+", languageMatch: "no" })
    const tenthCounts = "\"demographics\":{\"respondedCount\":10,\"ageBands\":{\"26-30\":6,\"31+\":4},\"languageMatch\":{\"yes\":6,\"no\":4}}"
    assert.equal(frames.authorized[9].includes(tenthCounts), true)

    // the 11th to 19th summaries push the counts of the first ten unchanged,
    // whatever their answers
    for (let index = 0; index < 9; index++) {
        submit("DEMOF7", index % 2 === 0 ? { ageBand: "18-20", languageMatch: "no" } : { ageBand: "26-30", languageMatch: "yes" })
    }
    assert.equal(frames.authorized.length, 19)
    for (const frame of frames.authorized.slice(10)) {
        assert.equal(frame.includes(tenthCounts), true)
    }
    serverStore.removeSocket("DEMOF7", "dash-restricted")
    serverStore.removeSocket("DEMOF7", "dash-authorized")

    for (const frame of frames.restricted) {
        assert.equal(frame.includes("\"demographics\":null"), true)
        assert.equal(frame.includes("ageBands"), false)
    }

    // and the read without the token never carries them
    const aggregates = serverStore.getAggregates("DEMOF7")
    assert.ok(aggregates?.demographics)
    assert.equal(toRestrictedAggregates(aggregates).demographics, null)
})

test("publishing filters the dashboard counts again without changing them", () => {
    for (const code of ["DEMOB3", "DEMOC4", "DEMOD5", "DEMOE6", "DEMOF7", "DEMOH9", "DEMOK2"]) {
        const shown = dashboardDemographics(code)
        assert.ok(shown, code)
        assert.deepEqual(toPublishableDemographics(shown, MIN_DEMOGRAPHICS_RESPONDENTS, MIN_DEMOGRAPHICS_CELL), shown, code)
    }
})

test("a session without the questions never shows counts", () => {
    startSession("DEMOG8", false)
    for (let index = 0; index < 12; index++) submit("DEMOG8", { ageBand: "18-20", languageMatch: "yes" })
    assert.equal(dashboardDemographics("DEMOG8"), null)
})
