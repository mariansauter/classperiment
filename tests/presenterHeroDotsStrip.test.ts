import assert from "node:assert/strict"
import test from "node:test"

import {
    buildHeroDotsStripAxis,
    buildInstructorPresenterData,
    buildInstructorPresenterDataForDefinition,
    stripPresenterIndividuals,
    type InstructorPresenterSnapshot,
    type PresenterTaskDefinition
} from "../src/lib/tasks/instructorPresenter"
import { getTaskMetadata } from "../src/lib/tasks/taskMetadata"
import { pinnedSnapshotMismatches, regressionClass } from "./presenterRegressionFixtures"

// v0.17.0 (Batch 3 foundation, P5): the hero values as a horizontal strip
// (line bisection: every person's deviation from the true middle), with an
// axis title, end labels and a smallest symmetric half-range. The IAT keeps
// its vertical column.

const METADATA = { distribution: { ...getTaskMetadata("stroop_short")!.distribution, getValue: (summary: Record<string, unknown>) => (typeof summary.deviation === "number" ? summary.deviation : null) } }

function definition(heroDots: PresenterTaskDefinition["heroDots"]): PresenterTaskDefinition {
    return {
        heroValue: { format: "number", signed: true, decimals: 1, unitLabel: "% of the line" },
        plot: { connection: "ordered", domain: "tight", value: { format: "number" }, series: [{ id: "a", label: "a", value: { format: "number" }, getValue: (summary) => (typeof summary.deviation === "number" ? summary.deviation : null) }] },
        cards: [],
        heroDots
    }
}

const STRIP: NonNullable<PresenterTaskDefinition["heroDots"]> = {
    reference: 0,
    referenceLabel: "True middle",
    referenceLabelKey: "pages.instructorSession.results.presenter.labels.lbTrueMiddle",
    label: "Deviation",
    orientation: "horizontal",
    axisLabel: "Deviation from the middle (% of the line length)",
    axisLabelKey: "pages.instructorSession.results.presenter.axes.lbDeviation",
    endLabels: { negative: "left of the middle", negativeKey: "pages.instructorSession.results.presenter.labels.lbLeft", positive: "right of the middle", positiveKey: "pages.instructorSession.results.presenter.labels.lbRight" },
    minSpan: 10
}

const CLASS = [-2.5, -1, 0.5, -3.2, 1.8, -0.4].map((deviation) => ({ deviation }))

test("the IAT keeps its vertical column (pinned, no layout fields)", () => {
    assert.deepEqual(pinnedSnapshotMismatches(["iat_flowers_insects"]), [])
    const presenter = buildInstructorPresenterData("iat_flowers_insects", regressionClass("iat_flowers_insects").map((row) => row.summary)) as InstructorPresenterSnapshot
    assert.ok(presenter.heroDots)
    assert.deepEqual(Object.keys(presenter.heroDots).sort(), ["label", "labelKey", "reference", "referenceLabel", "referenceLabelKey", "values"])
})

test("the strip's fields travel in the snapshot; a publication drops the dots", () => {
    const presenter = buildInstructorPresenterDataForDefinition("bisection_like", METADATA, definition(STRIP), CLASS) as InstructorPresenterSnapshot
    const dots = presenter.heroDots
    assert.ok(dots)
    assert.equal(dots.orientation, "horizontal")
    assert.equal(dots.axisLabel, STRIP.axisLabel)
    assert.equal(dots.axisLabelKey, STRIP.axisLabelKey)
    assert.deepEqual(dots.endLabels, STRIP.endLabels)
    assert.equal(dots.minSpan, 10)
    assert.deepEqual(dots.values, [-3.2, -2.5, -1, -0.4, 0.5, 1.8])
    assert.equal(stripPresenterIndividuals(presenter).heroDots, undefined)
    // a half-range that is no positive number is left out; an unknown orientation as well
    const odd = buildInstructorPresenterDataForDefinition("bisection_like", METADATA, definition({ ...STRIP, minSpan: -4, orientation: undefined }), CLASS) as InstructorPresenterSnapshot
    assert.equal(odd.heroDots?.minSpan, undefined)
    assert.equal(odd.heroDots?.orientation, undefined)
})

test("the strip's axis: symmetric around the reference, at least the smallest half-range, wider for values beyond it", () => {
    const narrow = buildHeroDotsStripAxis([-3.2, 1.8], 0, { mean: -0.8, ciLow: -2.3, ciHigh: 0.7 }, 10)
    assert.deepEqual([narrow.domainMin, narrow.domainMax], [-10, 10])
    assert.deepEqual(narrow.ticks, [-10, -5, 0, 5, 10])
    // a value beyond the half-range widens it (with a little room), still symmetric
    const wide = buildHeroDotsStripAxis([-3, 14], 0, null, 10)
    assert.ok(wide.domainMax > 14 && wide.domainMax < 16)
    assert.equal(wide.domainMin, -wide.domainMax)
    assert.ok(wide.ticks.includes(0))
    assert.deepEqual(wide.ticks, [...wide.ticks].map((tick) => 0 - tick).reverse())
    // an interval beyond the values widens it too
    const interval = buildHeroDotsStripAxis([1, 2], 0, { mean: 1.5, ciLow: -12, ciHigh: 15 }, 5)
    assert.ok(interval.domainMax >= 15 && interval.domainMin <= -15)
    // around another reference, without a smallest half-range
    const around = buildHeroDotsStripAxis([40, 62], 50, null)
    assert.ok(Math.abs(((around.domainMin + around.domainMax) / 2) - 50) < 1e-9)
    assert.ok(around.domainMax >= 62 && around.domainMin <= 38)
    assert.ok(around.ticks.includes(50))
    // nothing but the reference: a unit half-range
    const flat = buildHeroDotsStripAxis([0, 0], 0, null)
    assert.deepEqual([flat.domainMin, flat.domainMax], [-1, 1])
    // one to three ticks per side
    for (const axis of [narrow, wide, interval, around, flat]) {
        const perSide = (axis.ticks.length - 1) / 2
        assert.ok(Number.isInteger(perSide) && perSide >= 1 && perSide <= 3, `${axis.ticks.join(",")}`)
    }
})
