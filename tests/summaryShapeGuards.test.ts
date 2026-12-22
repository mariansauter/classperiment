import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import {
    buildPosnerMainPairs,
    computeLegacyPosnerSummary,
    computePosnerLetterMatchSummary,
    isPosnerLetterMatchSummaryAccepted,
    type PosnerLetterMatchLegacyTrial,
    type PosnerLetterMatchTrial
} from "../src/lib/tasks/posnerLetterMatchLogic"
import { hasSummaryShapeGuard, isSummaryShapeAccepted } from "../src/lib/tasks/summaryShapeGuards"
import { CARD_SORTING_DEFAULT_CONFIG } from "../src/lib/tasks/taskMetadata"

// Ingest shape guards of rebuilt tasks (summaryShapeGuards.ts): a tab that
// still runs the old bundle echoes the session's taskVersion, so only the
// shape of its summary gives it away.

// serverStore rehydrates from and writes to <cwd>/.data: load it from a fresh
// temporary directory (see tests/serverStoreReset.test.ts)
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-shape-test-"))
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

// --- Summaries as the runners produce them ---

// what JSON does to a summary on the way to the server (nulls stay)
function overTheWire<T>(value: T): Record<string, unknown> {
    return JSON.parse(JSON.stringify(value)) as Record<string, unknown>
}

function letterMatchRun(answer: (isSame: boolean, sameCase: boolean) => "same" | "different" | null): PosnerLetterMatchTrial[] {
    return buildPosnerMainPairs(48, () => 0.5).map((pair, trialIndex) => {
        const response = answer(pair.isSame, pair.caseCondition === "same_case")
        return {
            ...pair,
            trialIndex,
            response,
            correct: response !== null && (response === "same") === pair.isSame,
            rtMs: response === null ? 2000 : 550,
            timeout: response === null,
            suspectRT: false,
            timestampIso: "2026-10-03T10:00:00.000Z"
        }
    })
}

const LETTER_MATCH_V2 = overTheWire(computePosnerLetterMatchSummary(letterMatchRun((isSame) => (isSame ? "same" : "different"))))
// a student who judged appearance: no correct Aa answer, accName 0
const LETTER_MATCH_V2_APPEARANCE = overTheWire(computePosnerLetterMatchSummary(letterMatchRun((isSame, sameCase) => (isSame && sameCase ? "same" : "different"))))
// a run without any scored trial: accName null, still the v2 shape
const LETTER_MATCH_V2_EMPTY = overTheWire(computePosnerLetterMatchSummary([]))

function legacyTrial(rule: "physical" | "name", leftLetter: string, rightLetter: string, isSame: boolean): PosnerLetterMatchLegacyTrial {
    return {
        trialIndex: 0,
        rule,
        leftLetter,
        rightLetter,
        isSame,
        response: isSame ? "same" : "different",
        correct: true,
        rtMs: rule === "physical" ? 520 : 610,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-09-30T10:00:00.000Z"
    }
}

// what the cued v1 runner of an old bundle sends
const LETTER_MATCH_V1 = overTheWire(computeLegacyPosnerSummary([
    legacyTrial("physical", "A", "A", true),
    legacyTrial("physical", "A", "B", false),
    legacyTrial("name", "A", "a", true),
    legacyTrial("name", "a", "B", false)
]))

const CARD_SORTING_V2 = { categoriesCompleted: 6, totalErrors: 9, perseverativeErrors: 5, trialsAdministered: 52, timeouts: 0, timeoutRate: 0 }
const CARD_SORTING_V1 = { categoriesCompleted: 0, totalErrors: 0, perseverativeErrors: 0, medianRt: null, setShiftCost: null, timeoutWarning: false, suspectWarning: false }
const STROOP = { trials: 24, medCongruent: 520, medIncongruent: 580, stroopEffect: 60, errCongruent: "2.0", errIncongruent: "4.0" }

test("the letter match summaries really have the shapes the guard tells apart", () => {
    assert.ok("accName" in LETTER_MATCH_V2 && typeof LETTER_MATCH_V2.accName === "number")
    assert.equal(LETTER_MATCH_V2_APPEARANCE.accName, 0)
    assert.equal(LETTER_MATCH_V2_EMPTY.accName, null)
    assert.ok("accName" in LETTER_MATCH_V2_EMPTY)
    assert.ok(!("accName" in LETTER_MATCH_V1))
    assert.equal(typeof LETTER_MATCH_V1.physicalAcc, "number")
    assert.equal(typeof LETTER_MATCH_V1.nameCost, "number")
})

test("letter match 2.0 sessions take v2 summaries only, 1.0 sessions take both", () => {
    for (const v2 of [LETTER_MATCH_V2, LETTER_MATCH_V2_APPEARANCE, LETTER_MATCH_V2_EMPTY]) {
        assert.equal(isPosnerLetterMatchSummaryAccepted("2.0", v2), true)
        assert.equal(isPosnerLetterMatchSummaryAccepted("1.0", v2), true)
    }
    assert.equal(isPosnerLetterMatchSummaryAccepted("2.0", LETTER_MATCH_V1), false)
    assert.equal(isPosnerLetterMatchSummaryAccepted("1.0", LETTER_MATCH_V1), true)
    // later versions keep the v2 rule
    assert.equal(isPosnerLetterMatchSummaryAccepted("2.1", LETTER_MATCH_V1), false)
    for (const odd of [null, undefined, "summary", 42, {}, { accName: "90" }, { accName: undefined }]) {
        assert.equal(isPosnerLetterMatchSummaryAccepted("2.0", odd), false, JSON.stringify(odd))
    }
})

test("the dispatcher sends each rebuilt task to its own guard and accepts every shape elsewhere", () => {
    assert.equal(hasSummaryShapeGuard("card_sorting"), true)
    assert.equal(hasSummaryShapeGuard("posner_letter_match"), true)
    assert.equal(hasSummaryShapeGuard("stroop_short"), false)
    // not an inherited object key
    assert.equal(hasSummaryShapeGuard("constructor"), false)

    for (const version of ["2.0", "2.1"]) {
        assert.equal(isSummaryShapeAccepted("card_sorting", version, CARD_SORTING_V2), true, version)
        assert.equal(isSummaryShapeAccepted("card_sorting", version, CARD_SORTING_V1), false, version)
    }
    assert.equal(isSummaryShapeAccepted("card_sorting", "1.0", CARD_SORTING_V1), true)
    assert.equal(isSummaryShapeAccepted("posner_letter_match", "2.0", LETTER_MATCH_V2), true)
    assert.equal(isSummaryShapeAccepted("posner_letter_match", "2.0", LETTER_MATCH_V1), false)
    assert.equal(isSummaryShapeAccepted("posner_letter_match", "1.0", LETTER_MATCH_V1), true)
    // each guard checks its own marker: the other task's v2 shape does not pass
    assert.equal(isSummaryShapeAccepted("posner_letter_match", "2.0", CARD_SORTING_V2), false)
    assert.equal(isSummaryShapeAccepted("card_sorting", "2.1", LETTER_MATCH_V2), false)

    for (const summary of [STROOP, {}, CARD_SORTING_V1, LETTER_MATCH_V1]) {
        assert.equal(isSummaryShapeAccepted("stroop_short", "1.0", summary), true)
        assert.equal(isSummaryShapeAccepted("constructor", "2.0", summary), true)
    }
})

// --- Through the store ---

function summaryEvent(sessionCode: string, clientId: string, taskName: string, summary: Record<string, unknown>): SummaryEvent {
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `summary-${clientId}`,
        taskName,
        taskVersion: serverStore.getSession(sessionCode)?.taskVersion ?? "",
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 52, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "shape-guard-test", viewportWidth: 1280, viewportHeight: 800 },
        runId: serverStore.getSession(sessionCode)?.runId,
        sentAtIso: new Date().toISOString()
    }
}

test("addSummary drops a v1 letter match summary in a 2.0 session and keeps the v2 ones", () => {
    serverStore.createSession("LMSHP2", {
        taskName: "posner_letter_match",
        taskVersion: "2.0",
        config: { trialsCount: 48, timeoutMs: 2000, practiceTrials: 4 }
    })

    assert.equal(serverStore.addSummary(summaryEvent("LMSHP2", "old-bundle", "posner_letter_match", LETTER_MATCH_V1)), false)
    assert.equal(serverStore.addSummary(summaryEvent("LMSHP2", "student-1", "posner_letter_match", LETTER_MATCH_V2)), true)
    assert.equal(serverStore.addSummary(summaryEvent("LMSHP2", "student-2", "posner_letter_match", LETTER_MATCH_V2_EMPTY)), true)
    assert.deepEqual(serverStore.getSummaries("LMSHP2").map((event) => event.clientId).sort(), ["student-1", "student-2"])
})

// labelled 1.0 like the session: what pages from before the rebuild send
test("addSummary keeps both letter match shapes under the 1.0 label in a 1.0 session and any shape for other tasks", () => {
    serverStore.createSession("LMOLD2", {
        taskName: "posner_letter_match",
        taskVersion: "1.0",
        config: { trialsCount: 40, timeoutMs: 2000 }
    })
    assert.equal(serverStore.addSummary(summaryEvent("LMOLD2", "v1-tab", "posner_letter_match", LETTER_MATCH_V1)), true)
    assert.equal(serverStore.addSummary(summaryEvent("LMOLD2", "v2-tab", "posner_letter_match", LETTER_MATCH_V2)), true)

    serverStore.createSession("STRP23", {
        taskName: "stroop_short",
        taskVersion: "1.0",
        config: { trialsCount: 24, timeoutMs: 2000 }
    })
    assert.equal(serverStore.addSummary(summaryEvent("STRP23", "student-1", "stroop_short", STROOP)), true)
})

// --- In the whole ingest (serverStore.ingestSummary) ---
//
// The version label comes first (taskVersionCompat.ts): pages from v0.12.4 on
// label a summary with the version they computed it in, so a page of the
// earlier task version is answered as an outdated app and reloads. The shape
// guard catches the pages of v0.12.3 or earlier, which label a summary with
// the session's version; their trials come from the old task, so a reload
// would compute the old summary again, and the rejection is a plain one.

test("an old-shape summary under the 2.0 label is a plain rejection, not an outdated app", () => {
    serverStore.createSession("LMSHP3", {
        taskName: "posner_letter_match",
        taskVersion: "2.0",
        config: { trialsCount: 48, timeoutMs: 2000, practiceTrials: 4 }
    })
    assert.deepEqual(serverStore.ingestSummary(summaryEvent("LMSHP3", "old-page", "posner_letter_match", LETTER_MATCH_V1)), { ok: false, reason: "rejected" })
    // the rehearsal test lane is guarded as well
    const rehearsal = { ...summaryEvent("LMSHP3", "rehearsal", "posner_letter_match", LETTER_MATCH_V1), isTest: true }
    assert.deepEqual(serverStore.ingestSummary(rehearsal), { ok: false, reason: "rejected" })
    assert.equal(serverStore.getAggregates("LMSHP3")?.testSummaryCount, 0)
    assert.deepEqual(serverStore.ingestSummary(summaryEvent("LMSHP3", "student", "posner_letter_match", LETTER_MATCH_V2)), { ok: true })

    serverStore.createSession("CSSHP3", { taskName: "card_sorting", taskVersion: "2.1", config: { ...CARD_SORTING_DEFAULT_CONFIG } })
    assert.deepEqual(serverStore.ingestSummary(summaryEvent("CSSHP3", "old-page", "card_sorting", CARD_SORTING_V1)), { ok: false, reason: "rejected" })
    assert.deepEqual(serverStore.ingestSummary(summaryEvent("CSSHP3", "student", "card_sorting", CARD_SORTING_V2)), { ok: true })
    assert.deepEqual(serverStore.getSummaries("CSSHP3").map((event) => event.clientId), ["student"])
})

test("a page that labels its old summary 1.0 in a 2.0 session is an outdated app (version check first)", () => {
    serverStore.createSession("LMLBL4", {
        taskName: "posner_letter_match",
        taskVersion: "2.0",
        config: { trialsCount: 48, timeoutMs: 2000, practiceTrials: 4 }
    })
    const ownLabel = { ...summaryEvent("LMLBL4", "page-1.0", "posner_letter_match", LETTER_MATCH_V1), taskVersion: "1.0" }
    assert.deepEqual(serverStore.ingestSummary(ownLabel), { ok: false, reason: "outdatedApp" })

    serverStore.createSession("CSLBL4", { taskName: "card_sorting", taskVersion: "2.1", config: { ...CARD_SORTING_DEFAULT_CONFIG } })
    const cardSortingOwnLabel = { ...summaryEvent("CSLBL4", "page-1.0", "card_sorting", CARD_SORTING_V1), taskVersion: "1.0" }
    assert.deepEqual(serverStore.ingestSummary(cardSortingOwnLabel), { ok: false, reason: "outdatedApp" })
})

test("a 1.0 session refuses the current app's summaries, which are labelled 2.0", () => {
    serverStore.createSession("LMOLD5", {
        taskName: "posner_letter_match",
        taskVersion: "1.0",
        config: { trialsCount: 40, timeoutMs: 1800 }
    })
    const updated = { ...summaryEvent("LMOLD5", "updated-page", "posner_letter_match", LETTER_MATCH_V2), taskVersion: "2.0" }
    assert.deepEqual(serverStore.ingestSummary(updated), { ok: false, reason: "rejected" })
    assert.equal(serverStore.getSummaries("LMOLD5").length, 0)
})
