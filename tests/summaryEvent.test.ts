import assert from "node:assert/strict"
import test from "node:test"
import { isSummaryRunAccepted, parseSummaryEvent } from "../src/lib/server/summaryEvent"

function validPayload(overrides: Record<string, unknown> = {}): Record<string, unknown> {
    return {
        version: "1.0",
        sessionCode: "ABC234",
        clientId: "3f6c1c1e-8a0b-4f57-9d3a-2a4d1f0c9b11",
        summaryId: "0b1d7c52-6f0e-4c0f-8b1e-9e3a5d2f7a10",
        taskName: "stroop_short",
        taskVersion: "1.0",
        sentAtIso: "2026-09-30T10:00:00.000Z",
        summary: { stroopEffect: 84, errCongruent: "2.0", timeoutWarning: false, medNeutral: null },
        quality: { suspectRate: 0.04, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "Mozilla/5.0", viewportWidth: 1280, viewportHeight: 800 },
        ...overrides
    }
}

function expectRejected(payload: unknown, message: string) {
    const result = parseSummaryEvent(payload)
    assert.equal(result.ok, false)
    if (!result.ok) assert.equal(result.message, message)
}

test("a regular task summary is accepted and rebuilt from known fields only", () => {
    const result = parseSummaryEvent(validPayload({ injected: { deep: true }, meta: { userAgent: "UA", viewportWidth: 390, viewportHeight: 844, extra: "x" } }))
    assert.equal(result.ok, true)
    if (!result.ok) return

    assert.deepEqual(Object.keys(result.event).sort(), ["clientId", "demographics", "isTest", "meta", "quality", "runId", "sentAtIso", "sessionCode", "summary", "summaryId", "taskName", "taskVersion", "version"])
    assert.deepEqual(result.event.meta, { userAgent: "UA", viewportWidth: 390, viewportHeight: 844 })
    assert.deepEqual(result.event.summary, { stroopEffect: 84, errCongruent: "2.0", timeoutWarning: false, medNeutral: null })
    assert.equal(result.event.isTest, undefined)
})

test("identifiers must be bounded strings — an object can never reach the store", () => {
    // the shape the audit probe used: string conversion of this object throws
    expectRejected(validPayload({ clientId: JSON.parse('{"toString":null,"valueOf":null}') }), "Invalid clientId")
    expectRejected(validPayload({ clientId: ["a"] }), "Invalid clientId")
    expectRejected(validPayload({ clientId: 12345 }), "Invalid clientId")
    expectRejected(validPayload({ clientId: "x".repeat(101) }), "Invalid clientId")
    expectRejected(validPayload({ sessionCode: { code: "ABC234" } }), "Invalid sessionCode")
    expectRejected(validPayload({ taskName: ["stroop_short"] }), "Invalid taskName")
    expectRejected(validPayload({ taskVersion: undefined }), "Invalid taskVersion")
    expectRejected(validPayload({ summaryId: "y".repeat(101) }), "Invalid summaryId")
    expectRejected(validPayload({ summaryId: {} }), "Missing summaryId")
    expectRejected(validPayload({ clientId: "" }), "Missing clientId")
})

test("sentAtIso must be a parseable timestamp", () => {
    expectRejected(validPayload({ sentAtIso: "yesterday" }), "Invalid sentAtIso")
    expectRejected(validPayload({ sentAtIso: 1790000000000 }), "Missing sentAtIso")
})

test("summary stays flat: nested values, oversized strings and odd keys are refused", () => {
    const nested = parseSummaryEvent(validPayload({ summary: { stroopEffect: { value: 84 } } }))
    assert.deepEqual(nested, { ok: false, message: "Summary values must be primitive", code: "summary_invalid_shape" })
    expectRejected(validPayload({ summary: [1, 2, 3] }), "Summary must be an object")
    expectRejected(validPayload({ summary: { note: "z".repeat(401) } }), "Summary string value too long")
    expectRejected(validPayload({ summary: JSON.parse('{"__proto__": 1, "stroopEffect": 84}') }), "Summary key not allowed")
    const manyKeys: Record<string, number> = {}
    // the cap is 64 keys (owner decision 28)
    for (let index = 0; index < 65; index++) manyKeys[`k${index}`] = index
    expectRejected(validPayload({ summary: manyKeys }), "Summary has too many keys")
    delete manyKeys.k64
    assert.equal(parseSummaryEvent(validPayload({ summary: manyKeys })).ok, true, "64 keys pass")
})

test("quality accepts numbers and null (0/0 in the browser), nothing else", () => {
    const result = parseSummaryEvent(validPayload({ quality: { suspectRate: null, timeoutRate: 0.1, completedTrials: 0, isLowPrecision: true, extra: [1] } }))
    assert.equal(result.ok, true)
    if (result.ok) {
        assert.deepEqual(result.event.quality, { suspectRate: null, timeoutRate: 0.1, completedTrials: 0, focusLostRate: null, isLowPrecision: true })
    }
    expectRejected(validPayload({ quality: { suspectRate: "0.2" } }), "Invalid quality object")
    expectRejected(validPayload({ quality: { timeoutRate: { value: 1 } } }), "Invalid quality object")
    expectRejected(validPayload({ quality: { isLowPrecision: "yes" } }), "Invalid quality object")
    expectRejected(validPayload({ quality: [0, 0, 24] }), "Invalid quality object")
})

test("meta keeps a truncated user agent and numeric viewport only", () => {
    const result = parseSummaryEvent(validPayload({ meta: { userAgent: "u".repeat(900), viewportWidth: null } }))
    assert.equal(result.ok, true)
    if (result.ok) {
        assert.equal(result.event.meta.userAgent.length, 400)
        assert.equal(result.event.meta.viewportWidth, null)
    }
    expectRejected(validPayload({ meta: { userAgent: { toString: null } } }), "Invalid meta object")
    expectRejected(validPayload({ meta: { viewportWidth: "1280" } }), "Invalid meta object")
    expectRejected(validPayload({ meta: "desktop" }), "Missing meta object")
})

test("meta keeps a known device class only; a class outside meta is dropped (v0.15.0)", () => {
    const kept = parseSummaryEvent(validPayload({ meta: { userAgent: "Mozilla/5.0", viewportWidth: 390, viewportHeight: 844, deviceClass: "phone" }, deviceClass: "laptop" }))
    assert.equal(kept.ok, true)
    if (kept.ok) {
        assert.equal(kept.event.meta.deviceClass, "phone")
        assert.equal("deviceClass" in kept.event, false)
    }
    const dropped = parseSummaryEvent(validPayload({ meta: { userAgent: "Mozilla/5.0", viewportWidth: 390, viewportHeight: 844, deviceClass: "desktop" } }))
    assert.equal(dropped.ok, true)
    if (dropped.ok) assert.equal(dropped.event.meta.deviceClass, undefined)
    const absent = parseSummaryEvent(validPayload())
    assert.equal(absent.ok, true)
    if (absent.ok) assert.equal("deviceClass" in absent.event.meta, false)
})

test("demographics are reduced to known buckets and isTest must be literally true", () => {
    const result = parseSummaryEvent(validPayload({ demographics: { ageBand: "21-25", languageMatch: "maybe", shoeSize: 44 }, isTest: "true" }))
    assert.equal(result.ok, true)
    if (result.ok) {
        assert.deepEqual(result.event.demographics, { ageBand: "21-25" })
        assert.equal(result.event.isTest, undefined)
    }
    const testRun = parseSummaryEvent(validPayload({ isTest: true, demographics: "n/a" }))
    assert.equal(testRun.ok && testRun.event.isTest, true)
    assert.equal(testRun.ok && testRun.event.demographics, undefined)
})

test("non-object bodies are refused", () => {
    expectRejected(null, "Invalid JSON")
    expectRejected("summary", "Invalid JSON")
    expectRejected([validPayload()], "Invalid JSON")
})

test("the run id is optional and kept when present", () => {
    const without = parseSummaryEvent(validPayload())
    assert.equal(without.ok, true)
    if (without.ok) assert.equal(without.event.runId, undefined)

    const withRun = parseSummaryEvent(validPayload({ runId: "K7M2P9QX4T6WB3HD" }))
    assert.equal(withRun.ok, true)
    if (withRun.ok) assert.equal(withRun.event.runId, "K7M2P9QX4T6WB3HD")

    // null is what an absent optional field can turn into on the wire
    const nullRun = parseSummaryEvent(validPayload({ runId: null }))
    assert.equal(nullRun.ok, true)
    if (nullRun.ok) assert.equal(nullRun.event.runId, undefined)
})

test("a run id that is not a bounded string is rejected", () => {
    expectRejected(validPayload({ runId: 7 }), "Invalid runId")
    expectRejected(validPayload({ runId: "" }), "Invalid runId")
    expectRejected(validPayload({ runId: { toString: null } }), "Invalid runId")
    expectRejected(validPayload({ runId: ["K7M2P9QX4T6WB3HD"] }), "Invalid runId")
    expectRejected(validPayload({ runId: "x".repeat(101) }), "Invalid runId")
})

test("a summary is accepted for the session's current run only", () => {
    assert.equal(isSummaryRunAccepted("RUN2", "RUN2"), true)
    // produced before the reset: carries the previous run's id
    assert.equal(isSummaryRunAccepted("RUN1", "RUN2"), false)
    // a run id cannot be checked against a session that has none
    assert.equal(isSummaryRunAccepted("RUN1", undefined), false)
})

// TODO(remove-compat-runid): when the compatibility branch in
// isSummaryRunAccepted is removed, expect false for (undefined, "RUN2").
test("a summary without run id is still accepted (bundles cached before the run id)", () => {
    assert.equal(isSummaryRunAccepted(undefined, "RUN2"), true)
    assert.equal(isSummaryRunAccepted(undefined, undefined), true)
})
