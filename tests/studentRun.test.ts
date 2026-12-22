import assert from "node:assert/strict"
import test from "node:test"

import type { ServerConfig } from "../src/lib/apiContract"
import {
    applySyncedSessionState,
    claimSessionPing,
    compareStudentRun,
    getCelebrationKey,
    getSummaryQueueKey,
    getSummaryWithdrawKey,
    releaseSessionPing,
    resolveStudentSession,
    shouldCheckRunBeforeDiscard
} from "../src/lib/client/studentSession"

// "Reset Session" gives the session a new run id. The phone compares what it
// stored at join time with what each sync reports.

const CREATED_AT = "2026-10-02T08:00:00.000Z"

function serverConfig(overrides: Partial<ServerConfig> = {}): ServerConfig {
    return {
        version: "1.0",
        sessionCode: "ABC234",
        taskName: "stroop_short",
        taskVersion: "1.0",
        config: {},
        createdAtIso: CREATED_AT,
        runId: "RUN2",
        status: "created",
        revealStage: "hidden",
        ...overrides
    }
}

function applyWith(localConfig: { runId?: string; createdAtIso?: string } | null, server: ServerConfig) {
    const calls = {
        updates: [] as Partial<ServerConfig>[],
        newRuns: [] as Partial<ServerConfig>[],
        resets: 0,
        removedKeys: [] as string[]
    }
    const outcome = applySyncedSessionState({
        sessionCode: "abc234",
        localConfig,
        serverConfig: server,
        updateConfigState: (updates) => { calls.updates.push(updates) },
        startNewRun: (updates) => { calls.newRuns.push(updates) },
        resetState: () => { calls.resets += 1 },
        storage: { removeItem: (key) => { calls.removedKeys.push(key) } }
    })
    return { outcome, calls }
}

test("same run id and same session: nothing changed", () => {
    assert.equal(compareStudentRun({ runId: "RUN1", createdAtIso: CREATED_AT }, { runId: "RUN1", createdAtIso: CREATED_AT }), "same")
})

test("a server without run ids never triggers a reset", () => {
    assert.equal(compareStudentRun({ runId: "RUN1", createdAtIso: CREATED_AT }, { createdAtIso: CREATED_AT }), "same")
    assert.equal(compareStudentRun({ createdAtIso: CREATED_AT }, { createdAtIso: CREATED_AT }), "same")
})

test("a phone that joined before run ids existed adopts the server's id", () => {
    assert.equal(compareStudentRun({ createdAtIso: CREATED_AT }, { runId: "RUN1", createdAtIso: CREATED_AT }), "adopt")
})

test("a different run id in the same session is a new run", () => {
    assert.equal(compareStudentRun({ runId: "RUN1", createdAtIso: CREATED_AT }, { runId: "RUN2", createdAtIso: CREATED_AT }), "newRun")
})

test("a different creation time means the code now belongs to another session", () => {
    const later = "2026-10-09T08:00:00.000Z"
    assert.equal(compareStudentRun({ runId: "RUN1", createdAtIso: CREATED_AT }, { runId: "RUN2", createdAtIso: later }), "otherSession")
    // the creation time decides even when the run ids happen to match or are missing
    assert.equal(compareStudentRun({ runId: "RUN1", createdAtIso: CREATED_AT }, { runId: "RUN1", createdAtIso: later }), "otherSession")
    assert.equal(compareStudentRun({ createdAtIso: CREATED_AT }, { runId: "RUN1", createdAtIso: later }), "otherSession")
})

test("sync in the same run only forwards the live session state", () => {
    const { outcome, calls } = applyWith(
        { runId: "RUN2", createdAtIso: CREATED_AT },
        serverConfig({ status: "running", revealStage: "aggregate", feedbackUrl: "https://example.org/f", hasCompletionLink: true, successorCode: "NEXT23" })
    )

    assert.equal(outcome, "same")
    // the completion link itself is not in the config: only the flag travels
    assert.deepEqual(calls.updates, [{ status: "running", revealStage: "aggregate", feedbackUrl: "https://example.org/f", hasCompletionLink: true, successorCode: "NEXT23" }])
    assert.deepEqual(calls.newRuns, [])
    assert.equal(calls.resets, 0)
    assert.deepEqual(calls.removedKeys, [])
})

test("adopting a run id stores it and clears nothing", () => {
    const { outcome, calls } = applyWith({ createdAtIso: CREATED_AT }, serverConfig({ status: "running" }))

    assert.equal(outcome, "adopt")
    assert.equal(calls.updates.length, 1)
    assert.equal(calls.updates[0].runId, "RUN2")
    assert.equal(calls.updates[0].status, "running")
    assert.deepEqual(calls.newRuns, [])
    assert.equal(calls.resets, 0)
    assert.deepEqual(calls.removedKeys, [])
})

test("a new run clears only the run and keeps the session", () => {
    const { outcome, calls } = applyWith({ runId: "RUN1", createdAtIso: CREATED_AT }, serverConfig())

    assert.equal(outcome, "newRun")
    // results are dropped inside startNewRun, together with the new run state
    assert.deepEqual(calls.newRuns, [{ status: "created", revealStage: "hidden", feedbackUrl: undefined, hasCompletionLink: undefined, successorCode: undefined, runId: "RUN2" }])
    assert.deepEqual(calls.removedKeys, [getSummaryQueueKey("ABC234"), getSummaryWithdrawKey("ABC234"), getCelebrationKey("ABC234")])
    // session code, consent, sharing choice and test lane are NOT reset
    assert.equal(calls.resets, 0)
    assert.deepEqual(calls.updates, [])
})

test("another session under the same code discards everything", () => {
    const { outcome, calls } = applyWith(
        { runId: "RUN1", createdAtIso: CREATED_AT },
        serverConfig({ createdAtIso: "2026-10-09T08:00:00.000Z" })
    )

    assert.equal(outcome, "otherSession")
    assert.equal(calls.resets, 1)
    assert.deepEqual(calls.removedKeys.sort(), [getCelebrationKey("ABC234"), getSummaryQueueKey("ABC234"), getSummaryWithdrawKey("ABC234")].sort())
    assert.deepEqual(calls.newRuns, [])
    assert.deepEqual(calls.updates, [])
})

test("without a stored config the sync changes nothing", () => {
    const { outcome, calls } = applyWith(null, serverConfig())

    assert.equal(outcome, "same")
    assert.deepEqual(calls.updates, [])
    assert.deepEqual(calls.newRuns, [])
    assert.equal(calls.resets, 0)
})

test("joined and started pings are claimed once per session and run", () => {
    assert.equal(claimSessionPing("joined", "png234", "RUN1"), true)
    assert.equal(claimSessionPing("joined", "PNG234", "RUN1"), false)
    // the other ping and the other run are independent
    assert.equal(claimSessionPing("taskStarted", "PNG234", "RUN1"), true)
    assert.equal(claimSessionPing("joined", "PNG234", "RUN2"), true)
    assert.equal(claimSessionPing("taskStarted", "PNG234", "RUN2"), true)
    assert.equal(claimSessionPing("taskStarted", "PNG234", "RUN2"), false)

    // a failed ping can be sent again
    releaseSessionPing("joined", "PNG234", "RUN2")
    assert.equal(claimSessionPing("joined", "PNG234", "RUN2"), true)
})

// Entry pages (join link / QR code): should this entry ask the server for the
// current run before it discards a finished state? Only a finished phone that
// re-opens the link of the session it still holds qualifies.
function entryNeedsRunCheck(
    saved: { sessionCode: string; consentAgreed: boolean; resultsLength: number; hasActiveConfig: boolean },
    incomingCode: string | null
) {
    const resolution = resolveStudentSession({
        sessionCode: saved.sessionCode,
        consentAgreed: saved.consentAgreed,
        resultsLength: saved.resultsLength,
        incomingCode
    })
    return {
        resolution,
        check: shouldCheckRunBeforeDiscard(resolution, {
            consentAgreed: saved.consentAgreed,
            hasActiveConfig: saved.hasActiveConfig
        })
    }
}

test("a finished phone that re-opens the link of its own session checks the run first", () => {
    const finished = { sessionCode: "ABC234", consentAgreed: true, resultsLength: 24, hasActiveConfig: true }

    const { resolution, check } = entryNeedsRunCheck(finished, "abc234")
    assert.equal(check, true)
    // without the check this entry would discard the state and join afresh
    assert.equal(resolution.shouldDiscardSavedState, true)
})

test("every other entry keeps today's behaviour without a run check", () => {
    const finished = { sessionCode: "ABC234", consentAgreed: true, resultsLength: 24, hasActiveConfig: true }

    // another session's code: discard and join that one
    assert.equal(entryNeedsRunCheck(finished, "XYZ789").check, false)
    // plain landing visit without a code
    assert.equal(entryNeedsRunCheck(finished, null).check, false)
    // unfinished run of the same session: nothing to discard, nothing to check
    assert.equal(entryNeedsRunCheck({ ...finished, resultsLength: 0 }, "ABC234").check, false)
    // no consent or no stored config: there is no run to compare against
    assert.equal(entryNeedsRunCheck({ ...finished, consentAgreed: false }, "ABC234").check, false)
    assert.equal(entryNeedsRunCheck({ ...finished, hasActiveConfig: false }, "ABC234").check, false)
    // no saved session at all
    assert.equal(entryNeedsRunCheck({ sessionCode: "", consentAgreed: false, resultsLength: 0, hasActiveConfig: false }, "ABC234").check, false)
})

// What the consent page does with the answer to that check: a new run keeps
// the state (the phone goes to the waiting room), the same run changes
// nothing, so the entry falls through to the discard.
test("the run check keeps the state on a new run and leaves the discard to the same run", () => {
    const local = { runId: "RUN1", createdAtIso: CREATED_AT }

    const reset = applyWith(local, serverConfig({ runId: "RUN2", status: "created" }))
    assert.equal(reset.outcome, "newRun")
    assert.equal(reset.calls.resets, 0)
    assert.equal(reset.calls.newRuns.length, 1)

    const unchanged = applyWith(local, serverConfig({ runId: "RUN1", status: "ended" }))
    assert.equal(unchanged.outcome, "same")
    assert.equal(unchanged.calls.resets, 0)
    assert.deepEqual(unchanged.calls.newRuns, [])
})
