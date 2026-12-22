import assert from "node:assert/strict"
import test from "node:test"

import {
    COMPREHENSION_SKIPPED,
    comprehensionInitialState,
    comprehensionOutcome,
    comprehensionReducer,
    comprehensionShowsCorrection,
    type ComprehensionEvent,
    type ComprehensionState
} from "../src/lib/tasks/comprehensionCheckLogic"

type Chance = "p20" | "p50" | "p80"

function run(events: Array<ComprehensionEvent<Chance>>): ComprehensionState<Chance> {
    return events.reduce((state, event) => comprehensionReducer(state, event), comprehensionInitialState<Chance>("p20"))
}

test("the check starts open, with nothing answered", () => {
    const state = comprehensionInitialState<Chance>("p20")
    assert.deepEqual(state, { phase: "first", correct: "p20", firstAnswer: null, secondAnswer: null, outcome: null })
    assert.equal(comprehensionOutcome(state, 1200), null, "no report while the check is open")
    assert.equal(comprehensionShowsCorrection(state), false)
})

test("a correct first answer passes after one attempt", () => {
    const state = run([{ type: "answer", value: "p20" }])
    assert.equal(state.phase, "done")
    assert.deepEqual(comprehensionOutcome(state, 2345.6), { firstAnswer: "p20", secondAnswer: null, attempts: 1, outcome: "passed", ms: 2346 })
    assert.equal(comprehensionShowsCorrection(state), false, "no correction after a correct answer")
})

test("a wrong first answer asks the same question exactly once more", () => {
    const retry = run([{ type: "answer", value: "p50" }])
    assert.equal(retry.phase, "retry")
    assert.equal(retry.firstAnswer, "p50")
    assert.equal(retry.secondAnswer, null)
    assert.equal(retry.outcome, null)
    assert.equal(comprehensionShowsCorrection(retry), true, "the correction is shown with the retry")
    assert.equal(comprehensionOutcome(retry, 900), null, "the retry is still open")
})

test("the retry passes or fails; there is no third attempt", () => {
    const passed = run([{ type: "answer", value: "p80" }, { type: "answer", value: "p20" }])
    assert.deepEqual(comprehensionOutcome(passed, 5000), { firstAnswer: "p80", secondAnswer: "p20", attempts: 2, outcome: "passed", ms: 5000 })
    assert.equal(comprehensionShowsCorrection(passed), true, "the correction stays on screen after the retry")

    const failed = run([{ type: "answer", value: "p50" }, { type: "answer", value: "p80" }])
    assert.deepEqual(comprehensionOutcome(failed, 4000), { firstAnswer: "p50", secondAnswer: "p80", attempts: 2, outcome: "failed", ms: 4000 })

    const sameWrongTwice = run([{ type: "answer", value: "p50" }, { type: "answer", value: "p50" }])
    assert.equal(sameWrongTwice.outcome, "failed")

    const afterFailure = comprehensionReducer(failed, { type: "answer", value: "p20" })
    assert.equal(afterFailure, failed, "a third answer is ignored")
})

test("a skip ends the check at either attempt", () => {
    const first = run([{ type: "skip" }])
    assert.deepEqual(comprehensionOutcome(first, 800), { firstAnswer: COMPREHENSION_SKIPPED, secondAnswer: null, attempts: 1, outcome: "skipped", ms: 800 })
    assert.equal(comprehensionShowsCorrection(first), false, "a skip shows no correction")

    const second = run([{ type: "answer", value: "p80" }, { type: "skip" }])
    assert.deepEqual(comprehensionOutcome(second, 3000), { firstAnswer: "p80", secondAnswer: "skipped", attempts: 2, outcome: "skipped", ms: 3000 }, "the wrong first answer stays recorded")
})

test("events after the end return the same state", () => {
    for (const done of [run([{ type: "answer", value: "p20" }]), run([{ type: "skip" }]), run([{ type: "answer", value: "p50" }, { type: "answer", value: "p50" }])]) {
        assert.equal(comprehensionReducer(done, { type: "skip" }), done)
        assert.equal(comprehensionReducer(done, { type: "answer", value: "p20" }), done)
    }
})

test("the reducer never changes the state it is given", () => {
    const initial = comprehensionInitialState<Chance>("p20")
    const frozen = Object.freeze({ ...initial })
    const retry = comprehensionReducer(frozen, { type: "answer", value: "p50" })
    assert.deepEqual(frozen, initial)
    const frozenRetry = Object.freeze({ ...retry })
    comprehensionReducer(frozenRetry, { type: "answer", value: "p20" })
    assert.equal(frozenRetry.phase, "retry")
})

test("the reported time is a whole, non-negative number of ms", () => {
    const done = run([{ type: "answer", value: "p20" }])
    assert.equal(comprehensionOutcome(done, 1234.4)?.ms, 1234)
    assert.equal(comprehensionOutcome(done, -5)?.ms, 0)
    assert.equal(comprehensionOutcome(done, Number.NaN)?.ms, 0)
})
