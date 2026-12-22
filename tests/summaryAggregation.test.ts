import assert from "node:assert/strict"
import test from "node:test"
import { aggregateSummaryObjects, median } from "../src/lib/tasks/summaryAggregation"
import { aggregateTaskSummaries } from "../src/lib/tasks/serverSummary"

test("median handles odd and even arrays", () => {
    assert.equal(median([1, 5, 3]), 3)
    assert.equal(median([1, 3, 5, 7]), 4)
})

test("aggregateSummaryObjects preserves numeric medians and numeric-string summaries", () => {
    const aggregate = aggregateSummaryObjects([
        { stroopEffect: 100, errCongruent: "2.0", suspectWarning: false },
        { stroopEffect: 120, errCongruent: "4.0", suspectWarning: true },
        { stroopEffect: 140, errCongruent: "6.0", suspectWarning: true }
    ])

    assert.equal(aggregate.stroopEffect, 120)
    assert.equal(aggregate.errCongruent, "4.0")
    assert.equal(aggregate.suspectWarning, true)
})

test("aggregateTaskSummaries uses task-specific live distribution metrics", () => {
    const visualSearch = aggregateTaskSummaries("visual_search_2afc", [
        { featureSlope: 2, conjunctionSlope: 9, timeoutRate: 0 },
        { featureSlope: 4, conjunctionSlope: 10, timeoutRate: 0 },
        { featureSlope: 3, conjunctionSlope: 11, timeoutRate: 0 }
    ])

    assert.deepEqual(visualSearch.distribution, {
        label: "Gap Effect (ms/item)",
        values: [7, 6, 8],
        valueCount: 3
    })
    assert.equal(visualSearch.aggregate.featureSlope, 3)
    assert.equal(visualSearch.aggregate.conjunctionSlope, 10)
})
