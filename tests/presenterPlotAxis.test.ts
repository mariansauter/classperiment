import assert from "node:assert/strict"
import test from "node:test"

import { buildPresenterPlotAxis, formatPresenterNumber, type PresenterValueSpec } from "../src/lib/tasks/instructorPresenter"

// ConditionsPlot draws a grid line at every tick and writes the formatted
// tick value next to it, so a label is only honest if the formatted number
// IS the tick value. Count plots used to label five evenly spaced values as
// whole numbers ("4" drawn at 3.54).

const COUNT: PresenterValueSpec = { format: "count" }

function assertHonestLabels(ticks: number[], spec: PresenterValueSpec) {
    for (const tick of ticks) {
        // v0.21.0: a negative label has a real minus sign (U+2212)
        assert.equal(Number(formatPresenterNumber(tick, spec).replace("−", "-")), tick, `label of ${tick}`)
    }
}

test("count plot with a CI maximum of 3 errors gets whole-number ticks", () => {
    // the review's example: the old axis read 0, 1, 2, 3, 4 at 0 … 3.54
    const axis = buildPresenterPlotAxis(0, 3, "zero", COUNT)
    assert.deepEqual(axis.ticks, [0, 1, 2, 3])
    assert.equal(axis.domainMin, 0)
    assert.ok(Math.abs(axis.domainMax - 3.54) < 1e-9)
    assertHonestLabels(axis.ticks, COUNT)
})

test("large counts use a nice step and at most six ticks", () => {
    // e.g. a perseverator's 58 errors in one category
    const axis = buildPresenterPlotAxis(4, 58, "zero", COUNT)
    assert.deepEqual(axis.ticks, [0, 20, 40, 60])
    assertHonestLabels(axis.ticks, COUNT)
})

test("a count domain narrower than one step widens to two labelled ticks", () => {
    const axis = buildPresenterPlotAxis(0.1, 0.4, "zero", COUNT)
    assert.deepEqual(axis.ticks, [0, 1])
    assert.equal(axis.domainMin, 0)
    assert.equal(axis.domainMax, 1)

    // tight domain away from zero
    const tight = buildPresenterPlotAxis(3.3, 3.5, "tight", COUNT)
    assert.deepEqual(tight.ticks, [3, 4])
    assert.equal(tight.domainMin, 3)
    assert.equal(tight.domainMax, 4)
})

test("a count plot may opt into decimals; ticks then use that precision", () => {
    const spec: PresenterValueSpec = { format: "count", decimals: 1 }
    const axis = buildPresenterPlotAxis(0.5, 2.3, "zero", spec)
    assert.deepEqual(axis.ticks, [0, 0.5, 1, 1.5, 2, 2.5])
    assert.deepEqual(axis.ticks.map((tick) => formatPresenterNumber(tick, spec)), ["0.0", "0.5", "1.0", "1.5", "2.0", "2.5"])
})

test("count values show whole numbers unless the spec asks for decimals", () => {
    assert.equal(formatPresenterNumber(1.44, COUNT), "1")
    assert.equal(formatPresenterNumber(1.44, { format: "count", decimals: 1 }), "1.4")
    assert.equal(formatPresenterNumber(2.25, { format: "count", decimals: 2, signed: true }), "+2.25")
})

test("count ticks are honest, inside the domain and between two and six for any extent", () => {
    // deterministic sweep over small, fractional and large class means
    for (const decimals of [undefined, 1]) {
        const spec: PresenterValueSpec = decimals === undefined ? COUNT : { format: "count", decimals }
        for (let low = 0; low <= 40; low += 1.7) {
            for (const width of [0, 0.05, 0.3, 1, 2.6, 7.3, 19, 64, 230]) {
                for (const domain of ["zero", "tight"] as const) {
                    const axis = buildPresenterPlotAxis(low, low + width, domain, spec)
                    const label = `${domain} ${low}..${low + width} decimals=${decimals}`
                    assert.ok(axis.ticks.length >= 2 && axis.ticks.length <= 6, `${label}: ${axis.ticks.length} ticks`)
                    for (const tick of axis.ticks) {
                        assert.ok(tick >= axis.domainMin - 1e-9 && tick <= axis.domainMax + 1e-9, `${label}: tick ${tick}`)
                    }
                    assertHonestLabels(axis.ticks, spec)
                    // the data stays inside the (possibly widened) domain
                    assert.ok(axis.domainMin <= low && axis.domainMax >= low + width, label)
                }
            }
        }
    }
})

test("every other plot keeps its five evenly spaced ticks", () => {
    const percent = buildPresenterPlotAxis(40, 90, "percent", { format: "percent" })
    assert.deepEqual(percent.ticks, [100, 75, 50, 25, 0])

    // ms, tight: padding 18 % of the range on both sides, five even ticks
    const ms = buildPresenterPlotAxis(400, 500, "tight", { format: "ms" })
    assert.equal(ms.domainMin, 382)
    assert.equal(ms.domainMax, 518)
    assert.deepEqual(ms.ticks, [518, 484, 450, 416, 382])

    // a non-count spec with decimals is not switched to nice ticks
    const span = buildPresenterPlotAxis(4, 7, "zero", { format: "number", decimals: 1 })
    assert.equal(span.ticks.length, 5)
    assert.equal(span.ticks[0], span.domainMax)
    assert.equal(span.ticks[4], 0)
})
