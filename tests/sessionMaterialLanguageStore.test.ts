import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { toPublicServerConfig } from "../src/lib/server/sessionView"

// v0.25 (owner decision 5): the server half of the session's material
// language. createSession stores a valid choice only, the join and sync config
// hands it to the student pages, a snapshot written before v0.25 (sessions
// without the field) keeps loading and keeps each device's own language, and
// the dashboard's aggregates count the runs per recorded material language.
//
// Isolation as in tests/completionLink.test.ts: the store rehydrates from
// <cwd>/.data/session-state.json when it loads, so the test changes into a
// fresh temporary directory holding a snapshot of the previous version first.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-material-language-test-"))
process.chdir(tempDir)
// no database in this test: usage statistics stay a silent no-op
delete process.env.DATABASE_URL

const NOW_ISO = new Date().toISOString()

// a session as v0.24 wrote it: no materialLanguage field
function legacySessionMeta(sessionCode: string, taskName: string) {
    return {
        sessionCode,
        taskName,
        taskVersion: "1.0",
        config: { trialsCount: 24, timeoutMs: 2000 },
        createdAtIso: NOW_ISO,
        status: "running",
        startedAtIso: NOW_ISO,
        revealStage: "hidden",
        allowJoin: true,
        collectDemographics: false,
        runId: "ABCDEFGHJKMNPQRS"
    }
}

fs.mkdirSync(path.join(tempDir, ".data"))
fs.writeFileSync(path.join(tempDir, ".data", "session-state.json"), JSON.stringify({
    version: 1,
    savedAtIso: NOW_ISO,
    sessions: [["OLDST2", legacySessionMeta("OLDST2", "stroop_short")]],
    summaries: [],
    instructorTokens: [["OLDST2", "token-old"]],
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

function createStroopSession(code: string, materialLanguage?: string) {
    serverStore.createSession(code, {
        taskName: "stroop_short",
        taskVersion: "1.0",
        config: { trialsCount: 24, timeoutMs: 2000 },
        ...(materialLanguage !== undefined ? { materialLanguage } : {})
    })
}

function summary(sessionCode: string, clientId: string, runId: string | undefined, locale: { uiLocale: string; materialLanguage: string }): SummaryEvent {
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `summary-${clientId}`,
        taskName: "stroop_short",
        taskVersion: "1.0",
        summary: {
            trials: 24, medCongruent: 520, medIncongruent: 580,
            stroopEffect: 60, errCongruent: "2.0", errIncongruent: "4.0",
            suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false,
            ...locale
        },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "material-language-test", viewportWidth: 1280, viewportHeight: 800 },
        runId,
        sentAtIso: new Date().toISOString()
    }
}

test("a snapshot from before v0.25 keeps loading: its sessions have no material language and keep each device's own", () => {
    const session = serverStore.getSession("OLDST2")
    assert.ok(session)
    assert.equal(session.taskName, "stroop_short")
    assert.ok(!Object.prototype.hasOwnProperty.call(session, "materialLanguage"))
    assert.equal(toPublicServerConfig(session).materialLanguage, undefined)
    // the dashboard: a session of a task with the setting counts its runs (none yet)
    assert.deepEqual(serverStore.getAggregates("OLDST2")?.materialLanguages, [])
})

test("createSession stores a valid material language and nothing else", () => {
    createStroopSession("MLFR23", "fr")
    assert.equal(serverStore.getSession("MLFR23")?.materialLanguage, "fr")
    assert.equal(toPublicServerConfig(serverStore.getSession("MLFR23")!).materialLanguage, "fr")

    // each device's own language, a language the task lacks, a routed tag instead of the language: nothing stored
    for (const [code, value] of [["MLDV34", "device"], ["MLNL45", "nl"], ["MLPT56", "pt-BR"]] as const) {
        createStroopSession(code, value)
        const session = serverStore.getSession(code)
        assert.ok(session)
        assert.ok(!Object.prototype.hasOwnProperty.call(session, "materialLanguage"), value)
    }
    createStroopSession("MLNO67")
    assert.ok(!Object.prototype.hasOwnProperty.call(serverStore.getSession("MLNO67"), "materialLanguage"))

    // a task without language-dependent material never stores one
    serverStore.createSession("MLFL78", { taskName: "flanker", taskVersion: "1.0", config: {}, materialLanguage: "de" })
    assert.ok(!Object.prototype.hasOwnProperty.call(serverStore.getSession("MLFL78"), "materialLanguage"))
    assert.equal(serverStore.getAggregates("MLFL78")?.materialLanguages, null)
})

test("the aggregates count the runs per recorded material language; the restricted view leaves them out", () => {
    createStroopSession("MLMX89")
    const runId = serverStore.getSession("MLMX89")?.runId
    serverStore.updateSessionState("MLMX89", { status: "running", startedAtIso: new Date().toISOString() })
    const runs: Array<[string, string, string]> = [["c1", "de", "de"], ["c2", "de", "de"], ["c3", "en", "en"], ["c4", "fr", "fr"], ["c5", "nl", "en"]]
    for (const [clientId, uiLocale, materialLanguage] of runs) {
        assert.equal(serverStore.markJoined("MLMX89", clientId), true)
        assert.equal(serverStore.addSummary(summary("MLMX89", clientId, runId, { uiLocale, materialLanguage })), true, clientId)
    }
    const aggregates = serverStore.getAggregates("MLMX89")
    assert.ok(aggregates)
    assert.equal(aggregates.participantCount, 5)
    assert.deepEqual(aggregates.materialLanguages, [{ language: "de", runs: 2 }, { language: "en", runs: 2 }, { language: "fr", runs: 1 }])
    // cached read: the same counts
    assert.deepEqual(serverStore.getAggregates("MLMX89")?.materialLanguages, aggregates.materialLanguages)
    assert.equal(toRestrictedAggregates(aggregates).materialLanguages, null)
})
