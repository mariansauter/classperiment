import assert from "node:assert/strict"
import test from "node:test"

import {
    applyStudentSessionResolution,
    getStudentResumeHref,
    getSummaryQueueKey,
    getSummaryWithdrawKey,
    holdsOwnResult,
    resolveStudentSession
} from "../src/lib/client/studentSession"

test("the own result is held until the reveal, the end, or the session is gone", () => {
    const held = { holdResultUntilReveal: true, revealStage: "hidden", status: "running", isSessionGone: false }

    assert.equal(holdsOwnResult(held), true)
    assert.equal(holdsOwnResult({ ...held, status: "created" }), true)
    assert.equal(holdsOwnResult({ ...held, revealStage: "aggregate" }), false)
    assert.equal(holdsOwnResult({ ...held, status: "ended" }), false)
    // purged or expired before this browser saw the reveal or the end
    assert.equal(holdsOwnResult({ ...held, isSessionGone: true }), false)
    // tasks without the option, and configs without a reveal stage, never hold
    assert.equal(holdsOwnResult({ ...held, holdResultUntilReveal: undefined }), false)
    assert.equal(holdsOwnResult({ ...held, holdResultUntilReveal: false }), false)
    assert.equal(holdsOwnResult({ ...held, revealStage: undefined }), false)
})

test("completed saved sessions are cleared before a plain landing visit continues", () => {
    const resolution = resolveStudentSession({
        sessionCode: "abc123",
        consentAgreed: true,
        resultsLength: 8
    })

    assert.equal(resolution.isCompleted, true)
    assert.equal(resolution.shouldDiscardSavedState, true)
    assert.equal(resolution.shouldShowResumeBanner, false)
    assert.equal(resolution.resumeHref, null)
})

test("completed sessions stay available on the live result screen when completed-discard is disabled", () => {
    const resolution = resolveStudentSession({
        sessionCode: "abc123",
        consentAgreed: true,
        resultsLength: 8,
        discardCompletedSession: false
    })

    assert.equal(resolution.isCompleted, true)
    assert.equal(resolution.shouldDiscardSavedState, false)
    assert.equal(resolution.nextSessionCode, "ABC123")
})

test("unfinished saved sessions stay resumable on the plain landing page", () => {
    const resolution = resolveStudentSession({
        sessionCode: "abc123",
        consentAgreed: false,
        resultsLength: 0
    })

    assert.equal(resolution.shouldDiscardSavedState, false)
    assert.equal(resolution.shouldShowResumeBanner, true)
    assert.equal(resolution.resumeHref, "/consent?code=ABC123")
    assert.equal(
        getStudentResumeHref({
            sessionCode: "abc123",
            consentAgreed: true,
            resultsLength: 0
        }),
        "/instructions?code=ABC123"
    )
})

test("a different incoming code supersedes unfinished saved progress", () => {
    const resolution = resolveStudentSession({
        sessionCode: "abc123",
        consentAgreed: true,
        resultsLength: 0,
        incomingCode: "new456"
    })

    assert.equal(resolution.sameRequestedCode, false)
    assert.equal(resolution.shouldDiscardSavedState, true)
    assert.equal(resolution.shouldAdoptRequestedCode, true)
    assert.equal(resolution.shouldShowResumeBanner, false)
    assert.equal(resolution.nextSessionCode, "NEW456")
})

test("the same incoming code preserves unfinished saved progress", () => {
    const resolution = resolveStudentSession({
        sessionCode: "abc123",
        consentAgreed: true,
        resultsLength: 0,
        incomingCode: "ABC123"
    })

    assert.equal(resolution.sameRequestedCode, true)
    assert.equal(resolution.shouldDiscardSavedState, false)
    assert.equal(resolution.shouldAdoptRequestedCode, false)
    assert.equal(resolution.nextSessionCode, "ABC123")
})

test("completed sessions with the same incoming code restart cleanly and clear queued summaries", () => {
    const resolution = resolveStudentSession({
        sessionCode: "abc123",
        consentAgreed: true,
        resultsLength: 3,
        incomingCode: "abc123"
    })

    const removedKeys: string[] = []
    const setCodes: string[] = []
    let resetCalls = 0

    const didApply = applyStudentSessionResolution(resolution, {
        resetState: () => {
            resetCalls += 1
        },
        setSessionCode: (code) => {
            setCodes.push(code)
        },
        storage: {
            removeItem: (key) => {
                removedKeys.push(key)
            }
        }
    })

    assert.equal(didApply, true)
    assert.equal(resetCalls, 1)
    assert.deepEqual(removedKeys, [getSummaryQueueKey("ABC123"), getSummaryWithdrawKey("ABC123")])
    assert.deepEqual(setCodes, ["ABC123"])
})
