import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { ServerConfig } from "../src/lib/apiContract"
import { applySyncedSessionState, getCelebrationKey, getSummaryQueueKey, getSummaryWithdrawKey, isSummaryOfStoredRun } from "../src/lib/client/studentSession"

// Store-level counterpart to tests/studentRun.test.ts: those tests pass stub
// actions, these run the real useExperimentStore. What "Reset Session" relies
// on is that startNewRun drops only the run and keeps the session.

// The persist middleware writes to localStorage on every set. Node has none,
// so a minimal in-memory shim is installed BEFORE the store module loads
// (hence require below instead of an import, which would be hoisted).
const memoryStorage = new Map<string, string>()
Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
        getItem: (key: string) => memoryStorage.get(key) ?? null,
        setItem: (key: string, value: string) => { memoryStorage.set(key, value) },
        removeItem: (key: string) => { memoryStorage.delete(key) }
    }
})

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { EXPERIMENT_STORE_VERSION, migrateExperimentState, useExperimentStore } = require("../src/lib/store") as typeof import("../src/lib/store")

const CREATED_AT = "2026-10-02T08:00:00.000Z"
const STORAGE_KEY = "cognimize-classroom-storage-v1"
const COMPLETION_URL = "https://app.prolific.com/submissions/complete?cc=C1A2B3C4"

function serverConfig(overrides: Partial<ServerConfig> = {}): ServerConfig {
    return {
        version: "1.0",
        sessionCode: "ABC234",
        taskName: "stroop_short",
        taskVersion: "1.0",
        config: { trialsCount: 24 },
        createdAtIso: CREATED_AT,
        runId: "RUN1",
        status: "running",
        revealStage: "aggregate",
        ...overrides
    }
}

// a phone that finished run 1: non-default sharing choice and test lane, so
// "kept" cannot be confused with "reset to the default"; its summary of run 1
// was accepted, and the acknowledgement carried the completion link
function seedFinishedPhone() {
    useExperimentStore.setState({
        sessionCode: "ABC234",
        consentAgreed: true,
        shareSummary: false,
        testLane: true,
        results: [{ rt: 512 }, { rt: 498 }],
        summaryAccepted: true,
        completionUrl: COMPLETION_URL,
        resetNotice: false,
        activeConfig: serverConfig({ hasCompletionLink: true })
    })
}

test("startNewRun drops the run and keeps session code, consent, sharing choice, test lane and client id", () => {
    seedFinishedPhone()
    const clientId = useExperimentStore.getState().clientId
    assert.ok(clientId.length > 0)

    useExperimentStore.getState().startNewRun({
        status: "created",
        revealStage: "hidden",
        feedbackUrl: undefined,
        successorCode: undefined,
        runId: "RUN2"
    })

    const state = useExperimentStore.getState()
    assert.deepEqual(state.results, [])
    // the accepted summary belonged to run 1: no completion link before the new run is sent
    assert.equal(state.summaryAccepted, false)
    assert.equal(state.completionUrl, null)
    assert.equal(state.resetNotice, true)
    assert.equal(state.sessionCode, "ABC234")
    assert.equal(state.consentAgreed, true)
    assert.equal(state.shareSummary, false)
    assert.equal(state.testLane, true)
    assert.equal(state.clientId, clientId)
    // the new run state is merged into the stored config, the rest of it stays
    assert.equal(state.activeConfig?.runId, "RUN2")
    assert.equal(state.activeConfig?.status, "created")
    assert.equal(state.activeConfig?.revealStage, "hidden")
    assert.equal(state.activeConfig?.taskName, "stroop_short")
    assert.equal(state.activeConfig?.createdAtIso, CREATED_AT)
    assert.deepEqual(state.activeConfig?.config, { trialsCount: 24 })
})

test("startNewRun is persisted, so a reload after the reset sees the new run", () => {
    seedFinishedPhone()
    useExperimentStore.getState().startNewRun({ status: "created", revealStage: "hidden", runId: "RUN2" })

    const persisted = JSON.parse(memoryStorage.get(STORAGE_KEY) ?? "{}").state
    assert.deepEqual(persisted.results, [])
    assert.equal(persisted.summaryAccepted, false)
    assert.equal(persisted.completionUrl, null)
    assert.equal(persisted.resetNotice, true)
    assert.equal(persisted.consentAgreed, true)
    assert.equal(persisted.sessionCode, "ABC234")
    assert.equal(persisted.activeConfig.runId, "RUN2")
})

test("startNewRun without a stored config leaves the config empty", () => {
    seedFinishedPhone()
    useExperimentStore.setState({ activeConfig: null })

    useExperimentStore.getState().startNewRun({ status: "created", revealStage: "hidden", runId: "RUN2" })

    const state = useExperimentStore.getState()
    assert.equal(state.activeConfig, null)
    assert.deepEqual(state.results, [])
    assert.equal(state.resetNotice, true)
})

test("resetState clears the reset notice and the session, and keeps the client id", () => {
    seedFinishedPhone()
    const clientId = useExperimentStore.getState().clientId
    useExperimentStore.getState().startNewRun({ status: "created", revealStage: "hidden", runId: "RUN2" })
    assert.equal(useExperimentStore.getState().resetNotice, true)

    useExperimentStore.getState().resetState()

    const state = useExperimentStore.getState()
    assert.equal(state.resetNotice, false)
    assert.equal(state.summaryAccepted, false)
    assert.equal(state.completionUrl, null)
    assert.equal(state.testLane, false)
    assert.equal(state.sessionCode, "")
    assert.equal(state.consentAgreed, false)
    assert.deepEqual(state.results, [])
    assert.equal(state.activeConfig, null)
    assert.equal(state.clientId, clientId)
})

test("setResetNotice(false) clears the notice without touching the run", () => {
    seedFinishedPhone()
    useExperimentStore.getState().startNewRun({ status: "running", revealStage: "hidden", runId: "RUN2" })

    useExperimentStore.getState().setResetNotice(false)

    const state = useExperimentStore.getState()
    assert.equal(state.resetNotice, false)
    assert.equal(state.activeConfig?.runId, "RUN2")
    assert.equal(state.consentAgreed, true)
})

// The path a finished phone takes on its next sync (and on the consent page
// when it re-opens the join link): real actions instead of stubs.
test("a synced new run against the real store keeps the session and empties the results", () => {
    seedFinishedPhone()
    const removedKeys: string[] = []
    const { updateConfigState, startNewRun, resetState } = useExperimentStore.getState()

    const outcome = applySyncedSessionState({
        sessionCode: "ABC234",
        localConfig: useExperimentStore.getState().activeConfig,
        serverConfig: serverConfig({ runId: "RUN2", status: "created", revealStage: "hidden" }),
        updateConfigState,
        startNewRun,
        resetState,
        storage: { removeItem: (key) => { removedKeys.push(key) } }
    })

    const state = useExperimentStore.getState()
    assert.equal(outcome, "newRun")
    assert.deepEqual(state.results, [])
    assert.equal(state.summaryAccepted, false)
    assert.equal(state.completionUrl, null)
    assert.equal(state.resetNotice, true)
    assert.equal(state.sessionCode, "ABC234")
    assert.equal(state.consentAgreed, true)
    assert.equal(state.shareSummary, false)
    assert.equal(state.testLane, true)
    assert.equal(state.activeConfig?.runId, "RUN2")
    assert.equal(state.activeConfig?.status, "created")
    assert.deepEqual(removedKeys, [getSummaryQueueKey("ABC234"), getSummaryWithdrawKey("ABC234"), getCelebrationKey("ABC234")])
})

test("a sync in the same run against the real store keeps the results", () => {
    seedFinishedPhone()
    const { updateConfigState, startNewRun, resetState } = useExperimentStore.getState()

    const outcome = applySyncedSessionState({
        sessionCode: "ABC234",
        localConfig: useExperimentStore.getState().activeConfig,
        // the server sends the flag with every sync
        serverConfig: serverConfig({ status: "ended", hasCompletionLink: true }),
        updateConfigState,
        startNewRun,
        resetState,
        storage: { removeItem: () => {} }
    })

    const state = useExperimentStore.getState()
    assert.equal(outcome, "same")
    assert.equal(state.results.length, 2)
    assert.equal(state.summaryAccepted, true)
    assert.equal(state.completionUrl, COMPLETION_URL)
    assert.equal(state.resetNotice, false)
    assert.equal(state.activeConfig?.status, "ended")
    assert.equal(state.activeConfig?.runId, "RUN1")
    assert.equal(state.activeConfig?.hasCompletionLink, true)
})

// --- Completion link: released with the accepted summary only ---------------

test("setSummaryAccepted stores the completion link of the acknowledgement together with the flag", () => {
    seedFinishedPhone()
    useExperimentStore.setState({ summaryAccepted: false, completionUrl: null })

    useExperimentStore.getState().setSummaryAccepted(true, COMPLETION_URL)
    assert.equal(useExperimentStore.getState().summaryAccepted, true)
    assert.equal(useExperimentStore.getState().completionUrl, COMPLETION_URL)
    const persisted = JSON.parse(memoryStorage.get(STORAGE_KEY) ?? "{}").state
    assert.equal(persisted.completionUrl, COMPLETION_URL)

    // a session without a link: accepted, no link
    useExperimentStore.getState().setSummaryAccepted(true)
    assert.equal(useExperimentStore.getState().summaryAccepted, true)
    assert.equal(useExperimentStore.getState().completionUrl, null)
})

test("setSummaryAccepted never keeps a link without an acceptance, nor a link that is not http(s)", () => {
    seedFinishedPhone()

    useExperimentStore.getState().setSummaryAccepted(false, COMPLETION_URL)
    assert.equal(useExperimentStore.getState().summaryAccepted, false)
    assert.equal(useExperimentStore.getState().completionUrl, null)

    useExperimentStore.getState().setSummaryAccepted(true, "javascript:alert(1)")
    assert.equal(useExperimentStore.getState().completionUrl, null)
})

test("leaving the session (Exit, discard, successor join) drops the completion link with the flag", () => {
    seedFinishedPhone()

    // every way out of a session ends in resetState (handleFinish,
    // discardStudentSessionState, applyFreshJoin, another session under the code)
    useExperimentStore.getState().resetState()

    const state = useExperimentStore.getState()
    assert.equal(state.summaryAccepted, false)
    assert.equal(state.completionUrl, null)
    const persisted = JSON.parse(memoryStorage.get(STORAGE_KEY) ?? "{}").state
    assert.equal(persisted.completionUrl, null)
})

test("another session under the same code drops the completion link", () => {
    seedFinishedPhone()
    const { updateConfigState, startNewRun, resetState } = useExperimentStore.getState()

    const outcome = applySyncedSessionState({
        sessionCode: "ABC234",
        localConfig: useExperimentStore.getState().activeConfig,
        serverConfig: serverConfig({ createdAtIso: "2026-10-09T08:00:00.000Z", runId: "RUN9" }),
        updateConfigState,
        startNewRun,
        resetState,
        storage: { removeItem: () => {} }
    })

    assert.equal(outcome, "otherSession")
    assert.equal(useExperimentStore.getState().summaryAccepted, false)
    assert.equal(useExperimentStore.getState().completionUrl, null)
})

// --- A late answer to the summary ------------------------------------------------

// What the result page does with the answer to an accepted summary
// (flushPayload): flag and link are stored only while the store still holds
// the session and run the summary was sent for
function receiveAcceptance(summary: { sessionCode: string; runId?: string }) {
    if (isSummaryOfStoredRun(useExperimentStore.getState(), summary)) {
        useExperimentStore.getState().setSummaryAccepted(true, COMPLETION_URL)
    }
}

// a phone whose summary of run 1 is still on its way (retry or open request)
function seedPhoneAwaitingAnswer() {
    seedFinishedPhone()
    useExperimentStore.setState({ summaryAccepted: false, completionUrl: null })
}

test("an answer that arrives after \"Join next task\" does not give the next session the link", () => {
    seedPhoneAwaitingAnswer()
    const sentSummary = { sessionCode: "ABC234", runId: "RUN1" }

    // handleJoinSuccessor: resetState and the successor's code, then its consent page
    useExperimentStore.getState().resetState()
    useExperimentStore.getState().setSessionCode("NEXT56")
    receiveAcceptance(sentSummary)
    assert.equal(useExperimentStore.getState().summaryAccepted, false)
    assert.equal(useExperimentStore.getState().completionUrl, null)

    // the successor has no link and its own run; the answer may also come now
    useExperimentStore.getState().setActiveConfig(serverConfig({ sessionCode: "NEXT56", runId: "RUN7", createdAtIso: "2026-10-03T09:00:00.000Z" }))
    receiveAcceptance(sentSummary)
    const state = useExperimentStore.getState()
    assert.equal(state.sessionCode, "NEXT56")
    assert.equal(state.summaryAccepted, false)
    assert.equal(state.completionUrl, null)
})

test("an answer that arrives after Exit is dropped", () => {
    seedPhoneAwaitingAnswer()

    useExperimentStore.getState().resetState()
    receiveAcceptance({ sessionCode: "ABC234", runId: "RUN1" })

    assert.equal(useExperimentStore.getState().summaryAccepted, false)
    assert.equal(useExperimentStore.getState().completionUrl, null)
})

test("an answer for the stored session and run is kept, one for the run before a reset is not", () => {
    seedPhoneAwaitingAnswer()

    receiveAcceptance({ sessionCode: "ABC234", runId: "RUN1" })
    assert.equal(useExperimentStore.getState().summaryAccepted, true)
    assert.equal(useExperimentStore.getState().completionUrl, COMPLETION_URL)

    useExperimentStore.getState().startNewRun({ runId: "RUN2", status: "created" })
    receiveAcceptance({ sessionCode: "ABC234", runId: "RUN1" })
    assert.equal(useExperimentStore.getState().summaryAccepted, false)
    assert.equal(useExperimentStore.getState().completionUrl, null)
})

test("a summary without run id counts for its own session only, whatever the spelling of the code", () => {
    seedPhoneAwaitingAnswer()
    const state = useExperimentStore.getState()

    assert.equal(isSummaryOfStoredRun(state, { sessionCode: "abc234" }), true)
    assert.equal(isSummaryOfStoredRun(state, { sessionCode: "NEXT56" }), false)
    assert.equal(isSummaryOfStoredRun({ sessionCode: "ABC234", activeConfig: null }, { sessionCode: "ABC234", runId: "RUN1" }), false)
})

// --- Stored state from before version 1 ----------------------------------------

function legacyState(overrides: Record<string, unknown> = {}) {
    return {
        sessionCode: "ABC234",
        consentAgreed: true,
        shareSummary: true,
        results: [{ rt: 512 }],
        summaryAccepted: true,
        resetNotice: false,
        activeConfig: { ...serverConfig(), completionUrl: COMPLETION_URL },
        ...overrides
    }
}

test("migration moves the link of an accepted summary out of the stored config", () => {
    const migrated = migrateExperimentState(legacyState(), 0) as Record<string, any>

    assert.equal(migrated.completionUrl, COMPLETION_URL)
    assert.equal(migrated.activeConfig.hasCompletionLink, true)
    assert.equal("completionUrl" in migrated.activeConfig, false)
    // everything else stays as it was
    assert.equal(migrated.summaryAccepted, true)
    assert.equal(migrated.sessionCode, "ABC234")
    assert.equal(migrated.activeConfig.runId, "RUN1")
    assert.deepEqual(migrated.results, [{ rt: 512 }])
})

test("migration drops the link of a phone whose summary was not accepted", () => {
    const migrated = migrateExperimentState(legacyState({ summaryAccepted: false }), 0) as Record<string, any>

    assert.equal(migrated.completionUrl, null)
    assert.equal(migrated.activeConfig.hasCompletionLink, true)
    assert.equal("completionUrl" in migrated.activeConfig, false)
})

test("migration leaves sessions without a link, empty states and current states alone", () => {
    const withoutLink = migrateExperimentState(legacyState({ activeConfig: serverConfig() }), 0) as Record<string, any>
    assert.equal(withoutLink.completionUrl, null)
    assert.equal("hasCompletionLink" in withoutLink.activeConfig, false)

    const noSession = migrateExperimentState({ sessionCode: "", activeConfig: null, summaryAccepted: false }, 0) as Record<string, any>
    assert.equal(noSession.activeConfig, null)
    assert.equal(noSession.completionUrl, undefined)

    const current = { activeConfig: { ...serverConfig(), completionUrl: COMPLETION_URL }, summaryAccepted: true }
    assert.equal(migrateExperimentState(current, EXPERIMENT_STORE_VERSION), current)
    assert.equal(migrateExperimentState(null, 0), null)
})

test("a stored version-0 state is migrated when the store rehydrates", async () => {
    memoryStorage.set(STORAGE_KEY, JSON.stringify({ state: legacyState(), version: 0 }))

    await useExperimentStore.persist.rehydrate()

    const state = useExperimentStore.getState()
    assert.equal(state.completionUrl, COMPLETION_URL)
    assert.equal(state.summaryAccepted, true)
    assert.equal(state.activeConfig?.hasCompletionLink, true)
    assert.equal("completionUrl" in (state.activeConfig ?? {}), false)
    // written back in the current version
    assert.equal(JSON.parse(memoryStorage.get(STORAGE_KEY) ?? "{}").version, EXPERIMENT_STORE_VERSION)
})

// --- The summaryId of a finished run (v0.17.11) ---------------------------------
// A reload of the result page sends the run's summary again. It must carry the
// id the run was first sent with, so the server sees a duplicate instead of a
// new run that arrived after a closing reveal (which would leave the class
// result). The id is stored with the results; a new run gets a new one.

test("a finished run stores one summaryId with its results, and every send reads the same id", () => {
    seedFinishedPhone()
    useExperimentStore.getState().recordTrials([{ rt: 501 }, { rt: 487 }])

    const first = useExperimentStore.getState().resultSummaryId
    assert.ok(first && first.length > 0)
    // the result page asks for the id on every send (auto-send, retry, send anyway)
    assert.equal(useExperimentStore.getState().ensureResultSummaryId(), first)
    assert.equal(useExperimentStore.getState().ensureResultSummaryId(), first)
    // persisted together with the results
    const persisted = JSON.parse(memoryStorage.get(STORAGE_KEY) ?? "{}").state
    assert.equal(persisted.resultSummaryId, first)
    assert.equal(persisted.results.length, 2)
})

test("the summaryId survives a reload: the rehydrated store sends the same id again", async () => {
    seedFinishedPhone()
    useExperimentStore.getState().recordTrials([{ rt: 520 }])
    const sentBeforeReload = useExperimentStore.getState().ensureResultSummaryId()

    // a reload: the page starts from what the device stored
    const stored = memoryStorage.get(STORAGE_KEY) ?? "{}"
    useExperimentStore.setState({ resultSummaryId: null, results: [] })
    memoryStorage.set(STORAGE_KEY, stored)
    await useExperimentStore.persist.rehydrate()

    assert.equal(useExperimentStore.getState().results.length, 1)
    assert.equal(useExperimentStore.getState().ensureResultSummaryId(), sentBeforeReload)
})

test("a new run gets a new summaryId: another run of the task, an instructor reset, leaving the session", () => {
    seedFinishedPhone()
    useExperimentStore.getState().recordTrials([{ rt: 530 }])
    const firstRun = useExperimentStore.getState().ensureResultSummaryId()

    // a repeat run finishes: new trials, new id
    useExperimentStore.getState().recordTrials([{ rt: 610 }])
    const repeatRun = useExperimentStore.getState().ensureResultSummaryId()
    assert.notEqual(repeatRun, firstRun)

    // an instructor reset drops the run and its id
    useExperimentStore.getState().startNewRun({ runId: "RUN2", status: "created" })
    assert.equal(useExperimentStore.getState().resultSummaryId, null)
    useExperimentStore.getState().recordTrials([{ rt: 540 }])
    const afterReset = useExperimentStore.getState().resultSummaryId
    assert.ok(afterReset)
    assert.notEqual(afterReset, repeatRun)

    // leaving the session drops it too
    useExperimentStore.getState().resetState()
    assert.equal(useExperimentStore.getState().resultSummaryId, null)
    const persisted = JSON.parse(memoryStorage.get(STORAGE_KEY) ?? "{}").state
    assert.equal(persisted.resultSummaryId, null)
})

test("a run stored before v0.17.11 (results without an id) gets one id on the first send and keeps it", async () => {
    // a device that finished on the earlier app: results, no id (the
    // in-memory state is cleared first, since every set writes the storage)
    useExperimentStore.setState({ resultSummaryId: null })
    memoryStorage.set(STORAGE_KEY, JSON.stringify({
        state: { sessionCode: "ABC234", consentAgreed: true, shareSummary: true, results: [{ rt: 512 }], summaryAccepted: true, resetNotice: false, activeConfig: serverConfig() },
        version: EXPERIMENT_STORE_VERSION
    }))
    await useExperimentStore.persist.rehydrate()
    assert.deepEqual(useExperimentStore.getState().results, [{ rt: 512 }])
    assert.equal(useExperimentStore.getState().resultSummaryId, null)

    const created = useExperimentStore.getState().ensureResultSummaryId()
    assert.ok(created.length > 0)
    assert.equal(JSON.parse(memoryStorage.get(STORAGE_KEY) ?? "{}").state.resultSummaryId, created)
    // the next reload reads it back
    const stored = memoryStorage.get(STORAGE_KEY) ?? "{}"
    useExperimentStore.setState({ resultSummaryId: null })
    memoryStorage.set(STORAGE_KEY, stored)
    await useExperimentStore.persist.rehydrate()
    assert.equal(useExperimentStore.getState().ensureResultSummaryId(), created)
})

test("recordTrials without trials stores no id", () => {
    seedFinishedPhone()
    useExperimentStore.getState().recordTrials([])
    assert.equal(useExperimentStore.getState().resultSummaryId, null)
})

// the page side of the stored id: the payload builder of the result page takes
// the run's id from the store. Without this check the page could go back to a
// fresh id per payload (the cause of the bug) with every store test green
test("the result page sends the run's stored summaryId, never a fresh one", () => {
    const source = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/result-page.tsx"), "utf8")
    const start = source.indexOf("const buildSummaryPayload = useCallback(")
    assert.ok(start > 0)
    const end = source.indexOf("const flushPayload = useCallback(", start)
    assert.ok(end > start)
    const builder = source.slice(start, end)
    // the id comes from the store, and the payload carries that id
    assert.match(builder, /const summaryId = ensureResultSummaryId\(\)/)
    assert.match(builder, /\n\s+summaryId,\r?\n/)
    assert.equal(builder.match(/summaryId\s*[:=]/g)?.length, 1)
    // no other id source anywhere on the page
    assert.doesNotMatch(source, /generateUuid|randomUUID/)
    // the hook reads the action from the store
    assert.match(source, /\n\s+ensureResultSummaryId,\r?\n[\s\S]*?\} = useExperimentStore\(\)/)
})

// v0.24.0: the result page does not send a run again that the server
// accepted on an earlier visit (an old tab reopened after the session closed
// showed a delivered result as refused). The acceptance carries its
// summaryId, so a repeat run of the same device is still sent.
test("an accepted run counts as delivered, a repeat run of the same device does not", async () => {
    const { isStoredRunDelivered } = await import("../src/lib/client/summaryDelivery")
    seedFinishedPhone()
    useExperimentStore.setState({ summaryAccepted: false, completionUrl: null, acceptedSummaryId: null })
    useExperimentStore.getState().recordTrials([{ rt: 500 }])
    const firstId = useExperimentStore.getState().ensureResultSummaryId()
    assert.equal(isStoredRunDelivered(useExperimentStore.getState()), false)

    useExperimentStore.getState().setSummaryAccepted(true, COMPLETION_URL, firstId)
    assert.equal(useExperimentStore.getState().acceptedSummaryId, firstId)
    assert.equal(isStoredRunDelivered(useExperimentStore.getState()), true)
    // kept across a reload
    assert.equal(JSON.parse(memoryStorage.get(STORAGE_KEY) ?? "{}").state.acceptedSummaryId, firstId)

    // the student runs the task again in the same session
    useExperimentStore.getState().recordTrials([{ rt: 480 }])
    assert.equal(isStoredRunDelivered(useExperimentStore.getState()), false)
    // the completion link of the accepted run stays
    assert.equal(useExperimentStore.getState().completionUrl, COMPLETION_URL)

    // a reset and leaving the session drop the acceptance with the run
    useExperimentStore.getState().setSummaryAccepted(true, null, useExperimentStore.getState().ensureResultSummaryId())
    useExperimentStore.getState().startNewRun({ status: "created", revealStage: "hidden", runId: "RUN2" })
    assert.equal(useExperimentStore.getState().acceptedSummaryId, null)
    useExperimentStore.getState().setSummaryAccepted(true, null, "S9")
    useExperimentStore.getState().resetState()
    assert.equal(useExperimentStore.getState().acceptedSummaryId, null)
})

test("an acceptance stored before v0.24.0 (no id) covers the stored run, not a repeat run", async () => {
    const { isStoredRunDelivered } = await import("../src/lib/client/summaryDelivery")
    seedFinishedPhone()
    useExperimentStore.setState({ summaryAccepted: true, acceptedSummaryId: null, resultSummaryId: "OLD-RUN" })
    assert.equal(isStoredRunDelivered(useExperimentStore.getState()), true)

    useExperimentStore.getState().recordTrials([{ rt: 470 }])
    assert.equal(useExperimentStore.getState().acceptedSummaryId, "OLD-RUN")
    assert.equal(isStoredRunDelivered(useExperimentStore.getState()), false)
})
