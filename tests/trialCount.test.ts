import assert from "node:assert/strict"
import test from "node:test"
import { countCompletedTrials } from "../src/lib/trialCount"

test("a Letter Search run of 48 trials counts 48, not the 49 records with its end record", () => {
    const trials = Array.from({ length: 48 }, (_, index) => ({ kind: "trial", trialIndex: index, focusLostCount: 0 }))
    const records = [...trials, { kind: "end", richQuadrant: "TL", settings: { testBlocks: 0 }, focusLostCount: 0 }]
    assert.equal(records.length, 49)
    assert.equal(countCompletedTrials(records), 48)
})

test("records without a kind (the other tasks) all count, except practice trials", () => {
    const records = [{ rt: 400, correct: true }, { rt: 520, correct: false, isPractice: true }, { rt: 610, correct: true }]
    // practice is not scored: the "Trials" figure and the quality rates
    // count the main trials only; untagged and isPractice: false count
    assert.equal(countCompletedTrials(records), 2)
    assert.equal(countCompletedTrials([{ rt: 400 }, { rt: 410, isPractice: false }]), 2)
    assert.equal(countCompletedTrials([]), 0)
})

test("a Letter Search run with practice counts its scored trials only", () => {
    const practice = Array.from({ length: 8 }, (_, index) => ({ kind: "trial", trialIndex: index, isPractice: true }))
    const scored = Array.from({ length: 144 }, (_, index) => ({ kind: "trial", trialIndex: 8 + index, isPractice: false }))
    const records = [...practice, ...scored, { kind: "end", richQuadrant: "BR" }]
    assert.equal(countCompletedTrials(records), 144)
})

test("a font-size run counts its 24 judged words: not the practice, the recall records or the end record", () => {
    const practice = [1, 2].map((position) => ({ kind: "study", isPractice: true, position }))
    const words = Array.from({ length: 24 }, (_, index) => ({ kind: "study", isPractice: false, position: index + 1 }))
    const records = [...practice, { kind: "recall", isPractice: true }, ...words, { kind: "recall", isPractice: false }, { kind: "end", completed: true }]
    assert.equal(countCompletedTrials(records), 24)
    // Remembering Words keeps its count: one record per list, the practice left out
    assert.equal(countCompletedTrials([{ kind: "practice", isPractice: true }, { kind: "list", listIndex: 1 }, { kind: "list", listIndex: 2 }]), 2)
})

test("only a kind of exactly \"end\" or \"recall\" is skipped, and odd entries never throw", () => {
    assert.equal(countCompletedTrials([{ kind: "End" }, { kind: "trial" }, { kind: null }, null, 7, "end"]), 6)
    assert.equal(countCompletedTrials([{ kind: "end" }]), 0)
})
