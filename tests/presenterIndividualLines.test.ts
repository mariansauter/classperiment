import assert from "node:assert/strict"
import test from "node:test"

import { deviceColumnFigure, presenterPlotExtent, sharedDeviceExtents } from "../src/lib/deviceSplit"
import {
    buildIndividualLines,
    buildInstructorPresenterData,
    buildInstructorPresenterDataForDefinition,
    individualsWidenAxis,
    plotGroupIndices,
    stripPresenterIndividuals,
    type InstructorPresenterPlot,
    type InstructorPresenterSnapshot,
    type PresenterItemDefinition,
    type PresenterTaskDefinition
} from "../src/lib/tasks/instructorPresenter"
import { getTaskMetadata } from "../src/lib/tasks/taskMetadata"
import { pinnedSnapshotMismatches } from "./presenterRegressionFixtures"

// v0.17.0 (Batch 3 foundation, P1): individual lines over N series
// (PresenterTaskDefinition.plot.individualLines), for visual masking and
// weather prediction. The two-series individualPairs stay as they were.

const series = (id: string, key: string, extra: Partial<PresenterItemDefinition> = {}): PresenterItemDefinition => ({
    id,
    label: id,
    value: { format: "percent" },
    getValue: (summary) => (typeof summary[key] === "number" && Number.isFinite(summary[key]) ? (summary[key] as number) : null),
    ...extra
})

const FOUR = [series("b1", "b1"), series("b2", "b2"), series("b3", "b3"), series("b4", "b4")]

test("the colour report's and Sperling's snapshots are unchanged (pinned), their lines still pairs", () => {
    assert.deepEqual(pinnedSnapshotMismatches(["color_report", "sperling_partial_report"]), [])
    // the pairs as before: two finite numbers per person
    const people = Array.from({ length: 3 }, (_, index) => ({ accImmediatePct: 70 + index, accDelayedPct: 50 + index, cueAdvantagePp: 20, effectReason: null, validImmediate: 18, validDelayed: 18, validCount: 36, mainTrials: 36, immTopPct: 70, immMiddlePct: 70, immBottomPct: 70, delTopPct: 50, delMiddlePct: 50, delBottomPct: 50 }))
    const sperling = buildInstructorPresenterData("sperling_partial_report", people) as InstructorPresenterSnapshot
    assert.ok(sperling.plot?.individuals)
    for (const row of sperling.plot.individuals) {
        assert.equal(row.length, 2)
        assert.ok(row.every((value) => typeof value === "number" && Number.isFinite(value)))
    }
})

test("plot groups: every series in the order of the plot; without groups one group; a series outside every group alone", () => {
    assert.deepEqual(plotGroupIndices(["a", "b", "c"], undefined), [[0, 1, 2]])
    assert.deepEqual(plotGroupIndices(["a", "b", "c"], []), [[0, 1, 2]])
    assert.deepEqual(plotGroupIndices([], undefined), [])
    assert.deepEqual(plotGroupIndices(["c0", "i1", "i2", "i3"], [{ seriesIds: ["c0"] }, { seriesIds: ["i1", "i2", "i3"] }]), [[0], [1, 2, 3]])
    assert.deepEqual(plotGroupIndices(["a", "b", "c"], [{ seriesIds: ["b", "a"] }]), [[0, 1], [2]])
})

test("lines over four series: a person counts with every series, else not at all; null-free rows", () => {
    const rows = buildIndividualLines(FOUR, undefined, [
        { b1: 40, b2: 50, b3: 60, b4: 70 },
        { b1: 45, b2: null, b3: 60, b4: 70 },
        { b1: 55, b2: 52, b3: Number.NaN, b4: 80 },
        { b1: 50, b2: 55, b3: 65, b4: 75 }
    ])
    assert.deepEqual(rows, [[40, 50, 60, 70], [50, 55, 65, 75]])
})

test("lines by plot group: a complete group keeps its values, an incomplete one is null as a whole, a person without a complete group is left out", () => {
    const masking = [series("control", "c"), series("isi0", "i0"), series("isi50", "i50"), series("isi100", "i100")]
    const groups = [{ id: "control", label: "Control", seriesIds: ["control"] }, { id: "masked", label: "Masked", seriesIds: ["isi0", "isi50", "isi100"] }]
    const rows = buildIndividualLines(masking, groups, [
        { c: 90, i0: 40, i50: 60, i100: 80 },
        { c: 85, i0: 45, i50: null, i100: 70 },
        { c: null, i0: 50, i50: 65, i100: 75 },
        { c: null, i0: 50, i50: null, i100: 75 }
    ])
    assert.deepEqual(rows, [[90, 40, 60, 80], [85, null, null, null], [null, 50, 65, 75]])
    // every drawn group of a row is null-free
    for (const row of rows) {
        for (const block of plotGroupIndices(masking.map((item) => item.id), groups)) {
            const values = block.map((index) => row[index])
            assert.ok(values.every((value) => value === null) || values.every((value) => typeof value === "number"))
        }
    }
})

test("lines: a series over its own people holds only theirs; the rows are capped at 200 persons", () => {
    const own = [series("a", "a"), series("b", "b", { qualifies: (summary) => summary.ok === true })]
    assert.deepEqual(buildIndividualLines(own, undefined, [{ a: 1, b: 2, ok: true }, { a: 3, b: 4, ok: false }]), [[1, 2]])
    const many = Array.from({ length: 250 }, (_, index) => ({ b1: index, b2: index, b3: index, b4: index }))
    const rows = buildIndividualLines(FOUR, undefined, many)
    assert.equal(rows.length, 200)
    assert.deepEqual(rows[199], [199, 199, 199, 199])
})

// a task definition with individual lines over four blocks (the shape of weather prediction)
function weatherLike(options: Partial<NonNullable<PresenterTaskDefinition["plot"]>> = {}): PresenterTaskDefinition {
    return {
        heroValue: { format: "percent", signed: true },
        plot: { connection: "ordered", domain: "tight", value: { format: "percent" }, series: FOUR, individualLines: true, ...options },
        cards: []
    }
}

const METADATA = { distribution: { ...getTaskMetadata("stroop_short")!.distribution, getValue: (summary: Record<string, unknown>) => (typeof summary.hero === "number" ? summary.hero : null) } }

const person = (b1: number, b2: number, b3: number, b4: number | null) => ({ hero: (b4 ?? b3) - b1, b1, b2, b3, b4 })

test("the snapshot: one row per person with every series, only with the opt-in; stripped from publications", () => {
    const people = [person(50, 55, 60, 70), person(45, 52, 58, 66), person(55, 60, 61, null)]
    const presenter = buildInstructorPresenterDataForDefinition("weather_like", METADATA, weatherLike(), people) as InstructorPresenterSnapshot
    assert.deepEqual(presenter.plot?.individuals, [[50, 55, 60, 70], [45, 52, 58, 66]])
    // without the opt-in: no individual values at all
    const plain = buildInstructorPresenterDataForDefinition("weather_like", METADATA, weatherLike({ individualLines: undefined }), people) as InstructorPresenterSnapshot
    assert.equal(plain.plot?.individuals, undefined)
    // individualPairs on a plot of four series still draws nothing
    const pairs = buildInstructorPresenterDataForDefinition("weather_like", METADATA, weatherLike({ individualLines: undefined, individualPairs: true }), people) as InstructorPresenterSnapshot
    assert.equal(pairs.plot?.individuals, undefined)
    // a publication never carries single persons' values
    const published = stripPresenterIndividuals(presenter)
    assert.equal(published.plot?.individuals, undefined)
    assert.deepEqual(presenter.plot?.individuals?.length, 2)
})

test("the axis: individual values widen only an axis that follows its data, and the shared axis of both device columns with the switch on", () => {
    assert.equal(individualsWidenAxis("tight"), true)
    assert.equal(individualsWidenAxis("zero"), true)
    for (const domain of ["fixed", "scale", "percent"] as const) assert.equal(individualsWidenAxis(domain), false)
    const plot: InstructorPresenterPlot = {
        connection: "ordered",
        domain: "tight",
        value: { format: "percent" },
        series: [
            { id: "b1", label: "b1", value: { format: "percent" }, metric: { mean: 50, ciLow: 45, ciHigh: 55, count: 3 } },
            { id: "b2", label: "b2", value: { format: "percent" }, metric: { mean: 60, ciLow: 55, ciHigh: 65, count: 3 } }
        ],
        individuals: [[20, 90], [40, null]]
    }
    assert.deepEqual(presenterPlotExtent(plot), { min: 45, max: 65 })
    assert.deepEqual(presenterPlotExtent(plot, { individuals: true }), { min: 20, max: 90 })
    // a fixed range or 0-100 %: the individual values never move the axis
    assert.deepEqual(presenterPlotExtent({ ...plot, domain: "percent" }, { individuals: true }), { min: 45, max: 65 })
    const group = (p: InstructorPresenterPlot) => ({ presenter: { plot: p }, groups: null })
    assert.deepEqual(sharedDeviceExtents(group(plot), group({ ...plot, individuals: [[10, 50]] }), { individuals: true }).hero, { min: 10, max: 90 })
    assert.deepEqual(sharedDeviceExtents(group(plot), group({ ...plot, individuals: [[10, 50]] })).hero, { min: 45, max: 65 })
})

test("a device column that hides a group of a further figure keeps the lines of the other series aligned", () => {
    const plot: InstructorPresenterPlot = {
        connection: "ordered",
        domain: "tight",
        value: { format: "percent" },
        series: ["a1", "a2", "b1", "b2"].map((id) => ({ id, label: id, value: { format: "percent" as const }, metric: { mean: 50, ciLow: 40, ciHigh: 60, count: 6 } })),
        groups: [{ id: "a", label: "A", seriesIds: ["a1", "a2"] }, { id: "b", label: "B", seriesIds: ["b1", "b2"] }],
        individuals: [[1, 2, 3, 4], [5, 6, null, null], [null, null, 7, 8]]
    }
    const column = deviceColumnFigure({ count: 9, plot, groupCounts: [{ id: "a", count: 6 }, { id: "b", count: 3 }] }, 5)
    assert.deepEqual(column.plot.series.map((item) => item.id), ["a1", "a2"])
    assert.deepEqual(column.plot.individuals, [[1, 2], [5, 6]])
    // a figure without lines gets none
    const plain = { ...plot }
    delete plain.individuals
    const withoutLines = deviceColumnFigure({ count: 9, plot: plain, groupCounts: [{ id: "a", count: 6 }, { id: "b", count: 3 }] }, 5)
    assert.equal("individuals" in withoutLines.plot, false)
})
