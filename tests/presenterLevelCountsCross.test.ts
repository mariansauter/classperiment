import assert from "node:assert/strict"
import test from "node:test"

import {
    buildInstructorPresenterData,
    buildInstructorPresenterDataForDefinition,
    buildLevelCountsCrossTable,
    stripPresenterIndividuals,
    type InstructorPresenterSnapshot,
    type PresenterTaskDefinition
} from "../src/lib/tasks/instructorPresenter"
import { getTaskMetadata } from "../src/lib/tasks/taskMetadata"
import { pinnedSnapshotMismatches, regressionClass } from "./presenterRegressionFixtures"

// v0.17.0 (Batch 3 foundation, P3): a levelCounts table as a cross table of
// two answers (the Allais choices: the pattern at choice 1 by the pattern at
// choice 2), every cell with its share of the grand total.

const METADATA = { distribution: { ...getTaskMetadata("stroop_short")!.distribution, getValue: (summary: Record<string, unknown>) => (typeof summary.hero === "number" ? summary.hero : null) } }

const ANSWERS = ["A", "B", "skip"] as const
const ROWS = ["C", "D", "skip"] as const

// a person's count per cell: 1 in the cell of their two answers
function crossDefinition(crossTable: boolean): PresenterTaskDefinition {
    return {
        heroValue: { format: "percent" },
        plot: null,
        cards: [],
        levelCounts: {
            title: "Answer combinations",
            descriptionKey: "pages.instructorSession.results.presenter.levelCountsDescriptions.allais",
            columns: ANSWERS.map((id) => ({ id, label: id })),
            rows: ROWS.map((row) => ({
                id: row,
                label: row,
                getValues: (summary: Record<string, unknown>) => ANSWERS.map((answer) => (summary.first === answer && summary.second === row ? 1 : 0))
            })),
            ...(crossTable ? { crossTable: { rowTitle: "Choice 2", rowTitleKey: "pages.instructorSession.results.presenter.labels.choice2", columnTitle: "Choice 1", columnTitleKey: "pages.instructorSession.results.presenter.labels.choice1", cellShareOfTotal: true as const } } : {})
        }
    }
}

const answer = (first: string, second: string) => ({ hero: first === "A" && second === "D" ? 100 : 0, first, second })
const CLASS = [answer("A", "D"), answer("A", "D"), answer("B", "C"), answer("A", "C"), answer("skip", "skip"), answer("B", "D"), answer("A", "D"), answer("B", "C")]

test("Gabor, Sperling and the other pinned tasks keep their tables (pinned); none has a cross table", () => {
    assert.deepEqual(pinnedSnapshotMismatches(["gabor_contrast", "sperling_partial_report"]), [])
    for (const task of ["gabor_contrast", "sperling_partial_report"]) {
        const presenter = buildInstructorPresenterData(task, regressionClass(task).map((row) => row.summary)) as InstructorPresenterSnapshot
        assert.ok(presenter.levelCounts, task)
        assert.equal(presenter.levelCounts.crossTable, undefined, task)
    }
})

test("the cross table: the grand total and every cell's share of it, one decimal; the counts as before", () => {
    const presenter = buildInstructorPresenterDataForDefinition("allais_like", METADATA, crossDefinition(true), CLASS) as InstructorPresenterSnapshot
    const counts = presenter.levelCounts
    assert.ok(counts?.crossTable)
    assert.deepEqual(counts.rows.map((row) => row.totals), [[1, 2, 0], [3, 1, 0], [0, 0, 1]])
    assert.equal(counts.crossTable.total, 8)
    assert.deepEqual(counts.crossTable.cellShares, [[12.5, 25, 0], [37.5, 12.5, 0], [0, 0, 12.5]])
    assert.equal(counts.crossTable.rowTitle, "Choice 2")
    assert.equal(counts.crossTable.rowTitleKey, "pages.instructorSession.results.presenter.labels.choice2")
    assert.equal(counts.crossTable.columnTitle, "Choice 1")
    assert.equal(counts.crossTable.columnTitleKey, "pages.instructorSession.results.presenter.labels.choice1")
    // the shares add up to 100 up to rounding, and a 0 % cell is a real share (not null)
    const sum = counts.crossTable.cellShares.flat().reduce<number>((total, value) => total + (value ?? 0), 0)
    assert.ok(Math.abs(sum - 100) < 0.5)
    assert.equal(counts.crossTable.cellShares[0][2], 0)
    // the same table without the opt-in: no cross table, the counts identical
    const plain = buildInstructorPresenterDataForDefinition("allais_like", METADATA, crossDefinition(false), CLASS) as InstructorPresenterSnapshot
    assert.equal(plain.levelCounts?.crossTable, undefined)
    assert.deepEqual(plain.levelCounts?.rows, counts.rows)
    // the table is class level: a publication keeps it
    assert.deepEqual(stripPresenterIndividuals(presenter).levelCounts?.crossTable, counts.crossTable)
})

test("the cross table without any count: total 0, every share null", () => {
    const table = buildLevelCountsCrossTable({ rowTitle: "R", columnTitle: "C", cellShareOfTotal: true }, [{ totals: [0, 0] }, { totals: [0, 0] }])
    assert.equal(table.total, 0)
    assert.deepEqual(table.cellShares, [[null, null], [null, null]])
    assert.equal("rowTitleKey" in table, false)
    // one decimal, rounded half away like toFixed
    const thirds = buildLevelCountsCrossTable({ rowTitle: "R", columnTitle: "C", cellShareOfTotal: true }, [{ totals: [1, 1, 1] }])
    assert.deepEqual(thirds.cellShares, [[33.3, 33.3, 33.3]])
})

test("each device group gets its own cross table over its own runs", () => {
    const laptops = buildInstructorPresenterDataForDefinition("allais_like", METADATA, crossDefinition(true), CLASS.slice(0, 4)) as InstructorPresenterSnapshot
    assert.equal(laptops.levelCounts?.crossTable?.total, 4)
    assert.deepEqual(laptops.levelCounts?.crossTable?.cellShares, [[25, 25, 0], [50, 0, 0], [0, 0, 0]])
})
