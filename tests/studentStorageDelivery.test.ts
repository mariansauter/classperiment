import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { ServerConfig } from "../src/lib/apiContract"
import { applySyncedSessionState, clearQueuedSummaryRetry } from "../src/lib/client/studentSession"
import { canUseLocalStorage, safeLocalStorage, safeSessionStorage } from "../src/lib/client/safeStorage"
import {
    SUMMARY_RETRY_MAX_MS,
    SUMMARY_RETRY_QUIET_ATTEMPTS,
    classifySummaryAck,
    isStoredRunDelivered,
    onlineRetryDelayMs,
    summaryRetryDelayMs
} from "../src/lib/client/summaryDelivery"
import { readStoredInstructorToken, rememberInstructorToken } from "../src/lib/client/instructorToken"

// A browser that blocks site data (all cookies blocked in Chrome, Firefox or
// Safari) throws on the mere access of window.localStorage, not only on
// getItem. These tests install such a window for the duration of a test.
function withWindow(fakeWindow: Record<string, unknown>, run: () => void) {
    const scope = globalThis as unknown as { window?: unknown }
    const previous = scope.window
    Object.defineProperty(globalThis, "window", { configurable: true, writable: true, value: fakeWindow })
    try {
        run()
    } finally {
        if (previous === undefined) {
            delete scope.window
        } else {
            scope.window = previous
        }
    }
}

function blockedWindow() {
    const fake: Record<string, unknown> = {}
    Object.defineProperty(fake, "localStorage", { get: () => { throw new Error("SecurityError: access denied") } })
    Object.defineProperty(fake, "sessionStorage", { get: () => { throw new Error("SecurityError: access denied") } })
    return fake
}

function memoryWindow() {
    const map = new Map<string, string>()
    const storage = {
        getItem: (key: string) => map.get(key) ?? null,
        setItem: (key: string, value: string) => { map.set(key, value) },
        removeItem: (key: string) => { map.delete(key) }
    }
    return { fake: { localStorage: storage, sessionStorage: storage }, map }
}

function serverConfig(overrides: Partial<ServerConfig> = {}): ServerConfig {
    return {
        version: "1.0",
        sessionCode: "ABC234",
        taskName: "stroop_short",
        taskVersion: "1.0",
        config: { trialsCount: 24 },
        createdAtIso: "2026-10-02T08:00:00.000Z",
        runId: "RUN1",
        status: "running",
        revealStage: "hidden",
        ...overrides
    }
}

// --- safe storage -----------------------------------------------------------

test("safe storage answers null and false instead of throwing where storage is blocked", () => {
    withWindow(blockedWindow(), () => {
        assert.equal(safeLocalStorage.getItem("k"), null)
        assert.equal(safeLocalStorage.setItem("k", "v"), false)
        assert.doesNotThrow(() => safeLocalStorage.removeItem("k"))
        assert.equal(safeSessionStorage.getItem("k"), null)
        assert.equal(safeSessionStorage.setItem("k", "v"), false)
        assert.equal(canUseLocalStorage(), false)
    })
})

test("safe storage swallows a write that fails on a full storage", () => {
    const full = {
        localStorage: {
            getItem: () => null,
            setItem: () => { throw new Error("QuotaExceededError") },
            removeItem: () => { throw new Error("blocked") }
        }
    }
    withWindow(full, () => {
        assert.equal(safeLocalStorage.setItem("k", "v"), false)
        assert.doesNotThrow(() => safeLocalStorage.removeItem("k"))
        assert.equal(canUseLocalStorage(), false)
    })
})

test("safe storage reads and writes a working storage", () => {
    const { fake, map } = memoryWindow()
    withWindow(fake, () => {
        assert.equal(safeLocalStorage.setItem("k", "v"), true)
        assert.equal(safeLocalStorage.getItem("k"), "v")
        safeLocalStorage.removeItem("k")
        assert.equal(map.has("k"), false)
        assert.equal(canUseLocalStorage(), true)
        // the probe leaves nothing behind
        assert.equal(map.size, 0)
    })
})

// --- STU-1: the sync still updates the status where storage is blocked -------

test("a sync updates the session status on a phone whose browser blocks storage", () => {
    withWindow(blockedWindow(), () => {
        const updates: Array<Partial<ServerConfig>> = []
        const outcome = applySyncedSessionState({
            sessionCode: "ABC234",
            localConfig: { runId: "RUN1", createdAtIso: "2026-10-02T08:00:00.000Z" },
            serverConfig: serverConfig({ status: "running" }),
            updateConfigState: (next) => updates.push(next),
            startNewRun: () => assert.fail("no new run"),
            resetState: () => assert.fail("no reset")
        })
        assert.equal(outcome, "same")
        assert.equal(updates.length, 1)
        assert.equal(updates[0].status, "running")
    })
})

test("a reset and a new session are applied where storage is blocked", () => {
    withWindow(blockedWindow(), () => {
        let newRuns = 0
        let resets = 0
        assert.equal(applySyncedSessionState({
            sessionCode: "ABC234",
            localConfig: { runId: "RUN0", createdAtIso: "2026-10-02T08:00:00.000Z" },
            serverConfig: serverConfig(),
            updateConfigState: () => undefined,
            startNewRun: () => { newRuns += 1 },
            resetState: () => { resets += 1 }
        }), "newRun")
        assert.equal(applySyncedSessionState({
            sessionCode: "ABC234",
            localConfig: { runId: "RUN1", createdAtIso: "2026-10-01T08:00:00.000Z" },
            serverConfig: serverConfig(),
            updateConfigState: () => undefined,
            startNewRun: () => undefined,
            resetState: () => { resets += 1 }
        }), "otherSession")
        assert.equal(newRuns, 1)
        assert.equal(resets, 1)
        assert.doesNotThrow(() => clearQueuedSummaryRetry("ABC234"))
    })
})

// --- REL-3 / STU-4: an accepted result is not sent again ----------------------

test("a stored acceptance of this run means the result was delivered", () => {
    assert.equal(isStoredRunDelivered({ summaryAccepted: true, acceptedSummaryId: "S1", resultSummaryId: "S1" }), true)
    assert.equal(isStoredRunDelivered({ summaryAccepted: false, acceptedSummaryId: null, resultSummaryId: "S1" }), false)
    // another run of the device in the same session (a repeat) is not delivered yet
    assert.equal(isStoredRunDelivered({ summaryAccepted: true, acceptedSummaryId: "S1", resultSummaryId: "S2" }), false)
    // an acceptance stored before the id was kept with it belongs to the stored
    // run: summaryAccepted lives and dies with the run's results
    assert.equal(isStoredRunDelivered({ summaryAccepted: true, acceptedSummaryId: null, resultSummaryId: "S1" }), true)
    assert.equal(isStoredRunDelivered({ summaryAccepted: true, acceptedSummaryId: undefined, resultSummaryId: null }), true)
})

test("a refusal of a delivered result reads as a closed session, an undelivered one stays terminal", () => {
    const refused = { ok: false, code: "submission_rejected_by_session_state" }
    assert.equal(classifySummaryAck(refused, { deliveredEarlier: true }), "closedDelivered")
    assert.equal(classifySummaryAck(refused, { deliveredEarlier: false }), "terminal")
    assert.equal(classifySummaryAck({ ok: true, code: "summary_aggregated" }, { deliveredEarlier: false }), "accepted")
    assert.equal(classifySummaryAck({ ok: false, code: "summary_rejected_outdated_app" }, { deliveredEarlier: true }), "outdated")
    for (const code of ["payload_too_large", "summary_invalid_shape", "session_full"]) {
        assert.equal(classifySummaryAck({ ok: false, code }, { deliveredEarlier: true }), "terminal", code)
    }
    for (const code of ["internal_server_error", "invalid_json", undefined]) {
        assert.equal(classifySummaryAck({ ok: false, code }, { deliveredEarlier: false }), "transient", String(code))
    }
})

// --- REL-2: retries go on with jitter, capped at 30 s --------------------------

test("retry delays grow, are capped at 30 s and never stop", () => {
    const highest = () => 0
    const lowest = () => 0.999999
    assert.equal(summaryRetryDelayMs(1, highest), 2000)
    assert.equal(summaryRetryDelayMs(2, highest), 4000)
    assert.equal(summaryRetryDelayMs(5, highest), SUMMARY_RETRY_MAX_MS)
    for (const attempt of [6, 10, 50, 500]) {
        const delay = summaryRetryDelayMs(attempt, highest)
        assert.ok(Number.isFinite(delay) && delay <= SUMMARY_RETRY_MAX_MS, `attempt ${attempt}`)
        assert.ok(summaryRetryDelayMs(attempt, lowest) >= SUMMARY_RETRY_MAX_MS * 0.7 - 1, `attempt ${attempt}`)
    }
    assert.equal(SUMMARY_RETRY_MAX_MS, 30000)
    assert.ok(SUMMARY_RETRY_QUIET_ATTEMPTS >= 3)
})

test("phones that failed together do not retry together", () => {
    const delays = [0, 0.25, 0.5, 0.75, 0.99].map((value) => summaryRetryDelayMs(8, () => value))
    assert.equal(new Set(delays).size, delays.length)
    const online = [0, 0.5, 0.99].map((value) => onlineRetryDelayMs(() => value))
    assert.equal(new Set(online).size, online.length)
    assert.ok(online.every((delay) => delay >= 0 && delay <= 3000))
})

// --- LEC-5: the instructor key without storage --------------------------------

test("a key that cannot be stored is kept in memory for this page and reported", () => {
    withWindow(blockedWindow(), () => {
        assert.equal(rememberInstructorToken("abc234", "TOKEN-1"), false)
        assert.equal(readStoredInstructorToken("ABC234"), "TOKEN-1")
    })
    const { fake, map } = memoryWindow()
    withWindow(fake, () => {
        assert.equal(rememberInstructorToken("XYZ789", "TOKEN-2"), true)
        assert.equal(map.get("cogclass_instructor_token_XYZ789"), "TOKEN-2")
        assert.equal(readStoredInstructorToken("xyz789"), "TOKEN-2")
    })
})

// --- the result page wires these rules in --------------------------------------

function read(relativePath: string) {
    return fs.readFileSync(path.resolve(process.cwd(), relativePath), "utf8")
}

test("the result page touches browser storage only through the safe helper", () => {
    const page = read("src/app/_screens/result-page.tsx")
    assert.doesNotMatch(page, /(?<![A-Za-z])localStorage\./)
    assert.doesNotMatch(page, /sessionStorage\./)
    assert.match(page, /safeLocalStorage\.getItem\(queueKey\)/)
})

test("the result page skips the re-send of a delivered result and keeps retrying while open", () => {
    const page = read("src/app/_screens/result-page.tsx")
    const autoSend = page.slice(page.indexOf("// auto-send"), page.indexOf("if (!isMounted || isResolvingSession || !activeConfig"))
    assert.match(autoSend, /isStoredRunDelivered\(/)
    assert.ok(autoSend.indexOf("isStoredRunDelivered(") < autoSend.indexOf("handleSendSummary()"))
    assert.match(page, /addEventListener\("online"/)
    assert.match(page, /addEventListener\("visibilitychange"/)
    assert.match(page, /summaryRetryDelayMs\(/)
    assert.doesNotMatch(page, /RETRY_DELAYS_MS/)
    // the acceptance is stored with the id of the summary it belongs to
    assert.match(page, /setSummaryAccepted\(true, payload\.completionUrl, dataPayload\.summaryId\)/)
})

test("the create page keeps a session whose key this browser cannot store", () => {
    const page = read("src/app/_screens/instructor-page.tsx")
    const create = page.slice(page.indexOf("const handleCreateSession"), page.indexOf("const handleJoinSession"))
    assert.doesNotMatch(create, /localStorage\.setItem/)
    assert.match(create, /rememberInstructorToken\(/)
    assert.match(create, /setUnsavedKey\(/)
})
