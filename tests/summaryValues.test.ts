import assert from "node:assert/strict"
import test from "node:test"
import { formatMetric, NO_VALUE } from "../src/lib/tasks/summaryFormat"
import { aggregateSummaryObjects } from "../src/lib/tasks/summaryAggregation"
import { differenceOrNull, meanOrNull, median, medianOrNull, roundOrNull } from "../src/lib/tasks/taskMath"

test("an empty condition has no median and no mean", () => {
    assert.equal(medianOrNull([]), null)
    assert.equal(meanOrNull([]), null)
    // the plain helpers keep their old contract for callers that rely on it
    assert.equal(median([]), 0)
})

test("non-empty input gives the same numbers as the plain helpers", () => {
    assert.equal(medianOrNull([480, 500, 520]), 500)
    assert.equal(medianOrNull([480, 500]), 490)
    assert.equal(meanOrNull([400, 500, 600]), 500)
})

test("a difference needs both sides", () => {
    assert.equal(differenceOrNull(520, 480), 40)
    assert.equal(differenceOrNull(null, 480), null)
    assert.equal(differenceOrNull(520, null), null)
    // the bug this guards against: a missing condition read as 0 ms
    assert.notEqual(differenceOrNull(null, 491), -491)
})

test("rounding keeps a missing value missing", () => {
    assert.equal(roundOrNull(null), null)
    assert.equal(roundOrNull(Number.NaN), null)
    assert.equal(roundOrNull(490.5), 491)
    assert.equal(roundOrNull(3.14159, 2), 3.14)
    assert.equal(roundOrNull(0), 0)
})

test("result tiles show a dash for a missing value", () => {
    assert.equal(formatMetric(null, "ms"), NO_VALUE)
    assert.equal(formatMetric(undefined, "ms"), NO_VALUE)
    assert.equal(formatMetric(Number.NaN, "ms"), NO_VALUE)
    assert.equal(formatMetric("", "%"), NO_VALUE)
    assert.equal(formatMetric(187, "ms"), "187ms")
    assert.equal(formatMetric(0, "ms"), "0ms")
    assert.equal(formatMetric("4.2"), "4.2")
})

test("signed formatting marks positive differences only", () => {
    assert.equal(formatMetric(84, "ms", { signed: true }), "+84ms")
    assert.equal(formatMetric(-84, "ms", { signed: true }), "-84ms")
    assert.equal(formatMetric(0, "ms", { signed: true }), "0ms")
    assert.equal(formatMetric("1.5", "", { signed: true }), "+1.5")
    assert.equal(formatMetric(null, "ms", { signed: true }), NO_VALUE)
})

test("a student's missing condition stays out of the class aggregate", () => {
    const aggregate = aggregateSummaryObjects([
        { correspondingRt: 480, nonCorrespondingRt: 520, spatialEffect: 40 },
        { correspondingRt: 500, nonCorrespondingRt: 560, spatialEffect: 60 },
        // every non-corresponding trial wrong: no RT, no effect
        { correspondingRt: 491, nonCorrespondingRt: null, spatialEffect: null }
    ])

    assert.equal(aggregate.correspondingRt, 491)
    assert.equal(aggregate.nonCorrespondingRt, 540)
    assert.equal(aggregate.spatialEffect, 50)
})
