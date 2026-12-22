import assert from "node:assert/strict"
import test from "node:test"

import { getSeriesCountsToShow } from "../src/lib/presenterPlotCounts"
import { buildInstructorPresenterData } from "../src/lib/tasks/instructorPresenter"

const metric = (count: number) => ({ mean: 1, ciLow: 0, ciHigh: 2, count })

test("equal n in every condition draws no count line", () => {
    assert.equal(getSeriesCountsToShow([{ metric: metric(12) }, { metric: metric(12) }, { metric: metric(12) }]), null)
    assert.equal(getSeriesCountsToShow([{ metric: metric(3) }]), null)
    assert.equal(getSeriesCountsToShow([]), null)
})

test("different n per condition shows each one, a condition without data as 0", () => {
    assert.deepEqual(getSeriesCountsToShow([{ metric: metric(5) }, { metric: metric(4) }, { metric: null }]), [5, 4, 0])
    assert.deepEqual(getSeriesCountsToShow([{ metric: null }, { metric: metric(2) }]), [0, 2])
})

test("a snapshot whose metrics carry no count hides the line", () => {
    // published before metrics had a count
    const countless: { mean: number; count?: number } = { mean: 1 }
    assert.equal(getSeriesCountsToShow([{ metric: countless }, { metric: metric(4) }]), null)
})

test("card sorting: errors per category count only the students who completed it", () => {
    // three students: one completed all six categories, one three, one none
    const summary = (categoriesCompleted: number) => {
        const result: Record<string, unknown> = { categoriesCompleted, totalErrors: 10, perseverativeErrors: 4, trialsAdministered: 60 }
        for (let category = 1; category <= 6; category++) {
            result[`errorsCategory${category}`] = category <= categoriesCompleted ? 1 : null
        }
        return result
    }
    const data = buildInstructorPresenterData("card_sorting", [summary(6), summary(3), summary(0)])
    assert.ok(data?.plot, "card sorting has a per-category plot")
    const counts = getSeriesCountsToShow(data.plot.series)
    assert.deepEqual(counts, [2, 2, 2, 1, 1, 1])
})
