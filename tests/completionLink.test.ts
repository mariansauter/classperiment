import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { buildSummaryAcceptedAck, completionUrlForAcceptedSummary, toPublicServerConfig, toPublicSessionMeta } from "../src/lib/server/sessionView"

// The online-sample completion link reaches a student device only with the
// acknowledgement of an accepted summary. The session code alone (join and
// sync config, dashboard read or push without the instructor token) reveals
// only that a link exists. The test lane is open to anyone with the session
// code, so its acknowledgement carries the link only with the session's
// instructor token.
//
// Isolation as in tests/serverStoreReset.test.ts: the store rehydrates from
// <cwd>/.data/session-state.json when it loads, so the test changes into a
// fresh temporary directory first. Here that directory holds a snapshot
// written by the previous version of the app, to check that a restart keeps
// the link server-side.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-completion-test-"))
process.chdir(tempDir)
// no database in this test: usage statistics stay a silent no-op
delete process.env.DATABASE_URL

const COMPLETION_URL = "https://app.prolific.com/submissions/complete?cc=C1A2B3C4"
const NOW_ISO = new Date().toISOString()

function legacySessionMeta(sessionCode: string, completionUrl?: string) {
    // written before run ids existed: no runId field
    return {
        sessionCode,
        taskName: "stroop_short",
        taskVersion: "1.0",
        config: { trialsCount: 24, timeoutMs: 2000 },
        createdAtIso: NOW_ISO,
        status: "running",
        startedAtIso: NOW_ISO,
        revealStage: "hidden",
        allowJoin: true,
        collectDemographics: false,
        ...(completionUrl ? { completionUrl } : {})
    }
}

fs.mkdirSync(path.join(tempDir, ".data"))
fs.writeFileSync(path.join(tempDir, ".data", "session-state.json"), JSON.stringify({
    version: 1,
    savedAtIso: NOW_ISO,
    sessions: [["LINKAA2", legacySessionMeta("LINKAA2", COMPLETION_URL)], ["PLAINB3", legacySessionMeta("PLAINB3")]],
    summaries: [],
    instructorTokens: [["LINKAA2", "token-link"], ["PLAINB3", "token-plain"]],
    started: [],
    joined: [],
    usage: []
}))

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

function testLaneSummary(sessionCode: string, runId: string | undefined): SummaryEvent {
    return {
        version: "1.0",
        sessionCode,
        clientId: `rehearsal-${sessionCode}`,
        summaryId: `summary-${sessionCode}`,
        taskName: "stroop_short",
        taskVersion: "1.0",
        summary: {
            trials: 24, medCongruent: 520, medIncongruent: 580,
            stroopEffect: 60, errCongruent: "2.0", errIncongruent: "4.0",
            suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false
        },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "completion-link-test", viewportWidth: 1280, viewportHeight: 800 },
        isTest: true,
        runId,
        sentAtIso: new Date().toISOString()
    }
}

test("a snapshot from before the change keeps the completion link server-side", () => {
    const session = serverStore.getSession("LINKAA2")
    assert.ok(session)
    assert.equal(session.completionUrl, COMPLETION_URL)
    // the old snapshot had no run id; the session gets one as before
    assert.ok(session.runId)
    assert.equal(serverStore.getSession("PLAINB3")?.completionUrl, undefined)
})

test("the join and sync config carries only the flag, never the link", () => {
    const session = serverStore.getSession("LINKAA2")
    assert.ok(session)

    const config = toPublicServerConfig(session)
    assert.equal(config.hasCompletionLink, true)
    assert.equal("completionUrl" in config, false)
    assert.equal(JSON.stringify(config).includes(COMPLETION_URL), false)
    // the rest of the config is what the phones already relied on
    assert.equal(config.sessionCode, "LINKAA2")
    assert.equal(config.taskVersion, "1.0")
    assert.equal(config.runId, session.runId)
    assert.equal(config.status, "running")

    const plain = serverStore.getSession("PLAINB3")
    assert.ok(plain)
    assert.equal(toPublicServerConfig(plain).hasCompletionLink, false)
})

test("a dashboard read without the instructor token gets the flag; with the token the link", () => {
    const aggregates = serverStore.getAggregates("LINKAA2")
    assert.ok(aggregates)

    const restricted = toRestrictedAggregates(aggregates)
    assert.equal(restricted.meta.hasCompletionLink, true)
    assert.equal("completionUrl" in restricted.meta, false)
    assert.equal(JSON.stringify(restricted).includes(COMPLETION_URL), false)
    assert.equal(restricted.meta.sessionCode, "LINKAA2")

    // token holders (instructor route, authorized socket) keep the full meta
    assert.equal(aggregates.meta.completionUrl, COMPLETION_URL)
    // and the restricted view does not change the stored session
    assert.equal(serverStore.getSession("LINKAA2")?.completionUrl, COMPLETION_URL)
})

test("dashboard pushes carry the link only to the socket with the instructor token", () => {
    const frames: Record<string, string[]> = { restricted: [], authorized: [] }
    const socket = (kind: "restricted" | "authorized") => ({
        close: () => {},
        write: (frame: Buffer | string | Uint8Array) => { frames[kind].push(Buffer.from(frame as Uint8Array).toString("utf8")) }
    })
    assert.equal(serverStore.addSocket("LINKAA2", "dash-restricted", socket("restricted"), false), true)
    assert.equal(serverStore.addSocket("LINKAA2", "dash-authorized", socket("authorized"), true), true)

    serverStore.broadcastMetaUpdate("LINKAA2")
    serverStore.removeSocket("LINKAA2", "dash-restricted")
    serverStore.removeSocket("LINKAA2", "dash-authorized")

    assert.equal(frames.restricted.length, 1)
    assert.equal(frames.authorized.length, 1)
    assert.equal(frames.restricted[0].includes(COMPLETION_URL), false)
    assert.equal(frames.restricted[0].includes("\"hasCompletionLink\":true"), true)
    assert.equal(frames.authorized[0].includes(COMPLETION_URL), true)
})

// What the summary route answers to an accepted summary: the release rule
// with the request's x-instructor-token header and the real token check
function acceptedAck(event: SummaryEvent, instructorTokenHeader: string | null) {
    const session = serverStore.getSession(event.sessionCode)
    assert.ok(session)
    return buildSummaryAcceptedAck(completionUrlForAcceptedSummary(
        session.completionUrl,
        event,
        instructorTokenHeader,
        (sessionCode, token) => serverStore.verifyInstructorToken(sessionCode, token)
    ))
}

function studentSummary(sessionCode: string, runId: string | undefined, clientId: string): SummaryEvent {
    return { ...testLaneSummary(sessionCode, runId), clientId, summaryId: `summary-${clientId}`, isTest: undefined }
}

test("an accepted summary's acknowledgement carries the link", () => {
    const session = serverStore.getSession("LINKAA2")
    assert.ok(session)

    const summary = studentSummary("LINKAA2", session.runId, "student-a")
    assert.equal(serverStore.addSummary(summary), true)
    const ack = acceptedAck(summary, null)
    assert.equal(ack.ok, true)
    assert.equal(ack.code, "summary_aggregated")
    assert.equal(ack.completionUrl, COMPLETION_URL)
})

test("a normal summary does not depend on the instructor token", () => {
    const session = serverStore.getSession("LINKAA2")
    assert.ok(session)

    const summary = studentSummary("LINKAA2", session.runId, "student-b")
    assert.equal(serverStore.addSummary(summary), true)
    // whatever a device sends in the header, the normal lane answers the same
    for (const header of [null, "", "wrong-token", "token-plain", "token-link"]) {
        assert.equal(acceptedAck(summary, header).completionUrl, COMPLETION_URL, String(header))
    }
})

test("a test-lane summary gets the link only with the session's instructor token", () => {
    const session = serverStore.getSession("LINKAA2")
    assert.ok(session)

    // the test run is stored in the test lane in every case
    const summary = testLaneSummary("LINKAA2", session.runId)
    assert.equal(serverStore.addSummary(summary), true)

    // the rehearsal run on the instructor's own device sends the key
    assert.equal(acceptedAck(summary, "token-link").completionUrl, COMPLETION_URL)

    // a test run on another device: no key, a wrong one, or the key of another session
    for (const header of [null, "", "wrong-token", "token-plain", "TOKEN-LINK"]) {
        const ack = acceptedAck(summary, header)
        assert.equal(ack.ok, true, String(header))
        assert.equal(ack.code, "summary_aggregated", String(header))
        assert.equal("completionUrl" in ack, false, String(header))
        assert.equal(JSON.stringify(ack).includes(COMPLETION_URL), false, String(header))
    }
})

test("the release rule checks the token against the summary's own session", () => {
    const verified: Array<[string, unknown]> = []
    const verify = (sessionCode: string, token: unknown) => {
        verified.push([sessionCode, token])
        return token === "token-link" && sessionCode === "LINKAA2"
    }

    assert.equal(completionUrlForAcceptedSummary(COMPLETION_URL, { sessionCode: "LINKAA2", isTest: true }, "token-link", verify), COMPLETION_URL)
    assert.equal(completionUrlForAcceptedSummary(COMPLETION_URL, { sessionCode: "PLAINB3", isTest: true }, "token-link", verify), undefined)
    assert.deepEqual(verified, [["LINKAA2", "token-link"], ["PLAINB3", "token-link"]])

    // the normal lane and a session without a link never look at the token
    verified.length = 0
    assert.equal(completionUrlForAcceptedSummary(COMPLETION_URL, { sessionCode: "LINKAA2" }, null, verify), COMPLETION_URL)
    assert.equal(completionUrlForAcceptedSummary(undefined, { sessionCode: "LINKAA2", isTest: true }, "token-link", verify), undefined)
    assert.deepEqual(verified, [])
})

test("a session without a link acknowledges without one", () => {
    const plain = serverStore.getSession("PLAINB3")
    assert.ok(plain)
    const summary = testLaneSummary("PLAINB3", plain.runId)
    assert.equal(serverStore.addSummary(summary), true)
    assert.equal("completionUrl" in acceptedAck(summary, "token-plain"), false)

    const ack = buildSummaryAcceptedAck(plain.completionUrl, "2026-10-03T10:00:00.000Z")
    assert.deepEqual(ack, {
        version: "1.0",
        ok: true,
        receivedAtIso: "2026-10-03T10:00:00.000Z",
        code: "summary_aggregated",
        message: "Summary aggregated successfully"
    })
    assert.equal("completionUrl" in ack, false)
})

test("toPublicSessionMeta removes only the link", () => {
    const session = serverStore.getSession("LINKAA2")
    assert.ok(session)

    const { completionUrl, ...rest } = session
    assert.equal(completionUrl, COMPLETION_URL)
    assert.deepEqual(toPublicSessionMeta(session), { ...rest, hasCompletionLink: true })
})

test("a new session created with a link behaves the same", () => {
    serverStore.createSession("NEWCC4", {
        taskName: "stroop_short",
        taskVersion: "1.0",
        config: { trialsCount: 24, timeoutMs: 2000 },
        completionUrl: COMPLETION_URL
    })
    const session = serverStore.getSession("NEWCC4")
    assert.ok(session)
    assert.equal(session.completionUrl, COMPLETION_URL)
    assert.equal(toPublicServerConfig(session).hasCompletionLink, true)
    assert.equal(JSON.stringify(toPublicServerConfig(session)).includes(COMPLETION_URL), false)
})
