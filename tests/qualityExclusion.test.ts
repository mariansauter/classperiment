import assert from "node:assert/strict"
import test from "node:test"
import type { SummaryEvent } from "../src/lib/apiContract"
import { isQualityExcluded } from "../src/lib/qualityExclusion"

function makeEvent(summary: unknown, quality: Partial<SummaryEvent["quality"]> = {}): SummaryEvent {
    return {
        version: "1.0",
        sessionCode: "ABC123",
        taskName: "location_probability",
        taskVersion: "1.0",
        clientId: "client",
        summaryId: "summary",
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 152, focusLostRate: 0, isLowPrecision: false, ...quality },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-02T10:00:00.000Z"
    }
}

test("excludes a row whose summary sets qualityExclude", () => {
    assert.equal(isQualityExcluded(makeEvent({ qualityExclude: true })), true)
})

test("keeps a row whose qualityExclude is false, missing or not the boolean true", () => {
    assert.equal(isQualityExcluded(makeEvent({ qualityExclude: false })), false)
    assert.equal(isQualityExcluded(makeEvent({ medianRt: 900 })), false)
    // the other 33 tasks send no such key; a string must not count either
    assert.equal(isQualityExcluded(makeEvent({ qualityExclude: "true" })), false)
    assert.equal(isQualityExcluded(makeEvent(null)), false)
})

test("still excludes rows whose suspect or timeout rate is above one half", () => {
    assert.equal(isQualityExcluded(makeEvent({ qualityExclude: false }, { suspectRate: 0.51 })), true)
    assert.equal(isQualityExcluded(makeEvent({}, { timeoutRate: 0.51 })), true)
    assert.equal(isQualityExcluded(makeEvent({}, { suspectRate: 0.5, timeoutRate: 0.5 })), false)
})
