import assert from "node:assert/strict"
import test from "node:test"

import { countEvaluable, countEvaluableTotal, DEVICE_MIN_PER_GROUP, DEVICE_SMALL_GROUP_LIMIT, evaluateDeviceSplit, mergeExtents, outcomeExtent, presenterPlotExtent, sharedDeviceExtents, type DeviceGroupLike, type DeviceSplitLike } from "../src/lib/deviceSplit"
import type { GroupComparisonData } from "../src/lib/tasks/instructorPresenter"

// v0.15.0: when the dashboard may split the class by device, with the
// examples of the specification.

function generic(count: number, heroCount = count): DeviceGroupLike {
    return { count, presenter: heroCount > 0 ? { hero: { metric: { count: heroCount } } } : { hero: { metric: null } }, groups: null }
}

// a between-subjects group with the evaluable count of the first outcome per version
function between(count: number, byLevel: Record<string, number>): DeviceGroupLike {
    const levels = Object.keys(byLevel).map((id) => ({ id, label: id }))
    const groups = {
        factorKey: "frame",
        groups: levels.map((level) => ({ ...level, counts: { assigned: 0, started: 0, completed: byLevel[level.id], evaluable: byLevel[level.id], complete: 0, partial: 0, noneValid: 0 } })),
        outcomes: [{
            id: "choice",
            groups: levels.map((level) => ({ id: level.id, label: level.id, metric: null, evaluable: byLevel[level.id], missing: 0 }))
        }],
        smallGroups: false,
        emptyGroup: false
    } as unknown as GroupComparisonData
    return { count, presenter: null, groups }
}

function split(laptop: DeviceGroupLike, phone: DeviceGroupLike, rest?: { tablet?: number; unknown?: number }): DeviceSplitLike {
    return { counts: { laptop: laptop.count, phone: phone.count, tablet: rest?.tablet ?? 0, unknown: rest?.unknown ?? 0 }, laptop, phone }
}

test("the thresholds of the specification", () => {
    assert.equal(DEVICE_MIN_PER_GROUP, 5)
    assert.equal(DEVICE_SMALL_GROUP_LIMIT, 10)
})

test("5 and 5: available with the small-groups line; 8 and 4: not available with both counts", () => {
    const five = evaluateDeviceSplit(split(generic(5), generic(5)))
    assert.equal(five.available, true)
    assert.equal(five.reason, "ok")
    assert.equal(five.smallGroups, true)
    assert.deepEqual(five.evaluable, { laptop: 5, phone: 5 })

    const eightFour = evaluateDeviceSplit(split(generic(8), generic(4)))
    assert.equal(eightFour.available, false)
    assert.equal(eightFour.reason, "too_few")
    assert.equal(eightFour.smallGroups, false)
    assert.deepEqual(eightFour.evaluable, { laptop: 8, phone: 4 })
    assert.equal(eightFour.cells, null)
})

test("12 and 10: available without the small-groups line", () => {
    const result = evaluateDeviceSplit(split(generic(12), generic(10)))
    assert.equal(result.available, true)
    assert.equal(result.smallGroups, false)
})

test("the evaluable count is the count behind the main figure, not the number of summaries", () => {
    // twelve summaries, but the hero mean has values from eight of them only
    const result = evaluateDeviceSplit(split(generic(12, 8), generic(12, 4)))
    assert.equal(result.available, false)
    assert.deepEqual(result.evaluable, { laptop: 8, phone: 4 })
    assert.equal(countEvaluable(generic(3, 0)), 0)
})

test("between subjects: every combination of device and version must reach five (8/7 and 6/4 stays closed)", () => {
    const closed = evaluateDeviceSplit(split(between(15, { gain: 8, loss: 7 }), between(10, { gain: 6, loss: 4 })))
    assert.equal(closed.available, false)
    assert.equal(closed.reason, "too_few")
    // the rule counts the smallest version; the headings and the reason show the device totals
    assert.deepEqual(closed.evaluable, { laptop: 7, phone: 4 })
    assert.deepEqual(closed.evaluableTotal, { laptop: 15, phone: 10 })
    assert.equal(countEvaluableTotal(generic(12, 8)), 8)
    assert.deepEqual(closed.cells?.map((cell) => [cell.device, cell.level.id, cell.count]), [["laptop", "gain", 8], ["laptop", "loss", 7], ["phone", "gain", 6], ["phone", "loss", 4]])

    const open = evaluateDeviceSplit(split(between(16, { gain: 8, loss: 8 }), between(12, { gain: 6, loss: 6 })))
    assert.equal(open.available, true)
    assert.equal(open.smallGroups, true)

    const roomy = evaluateDeviceSplit(split(between(24, { gain: 12, loss: 12 }), between(20, { gain: 10, loss: 10 })))
    assert.equal(roomy.available, true)
    assert.equal(roomy.smallGroups, false)
})

test("one axis for both device columns: the pooled bounds of intervals, raw values and references", () => {
    const plot = (low: number, high: number) => ({
        connection: "discrete", domain: "tight", value: { format: "ms" },
        series: [{ id: "a", label: "a", metric: { mean: (low + high) / 2, ciLow: low, ciHigh: high, count: 5 }, value: { format: "ms" } }, { id: "b", label: "b", metric: null, value: { format: "ms" } }]
    }) as unknown as NonNullable<Parameters<typeof presenterPlotExtent>[0]>
    assert.deepEqual(presenterPlotExtent(plot(420, 520)), { min: 420, max: 520 })
    assert.equal(presenterPlotExtent(null), null)
    assert.deepEqual(mergeExtents({ min: 420, max: 520 }, null, { min: 480, max: 700 }), { min: 420, max: 700 })
    assert.equal(mergeExtents(null, undefined), null)

    const outcome = {
        id: "estimateA", plot: plot(100, 200),
        groups: [{ id: "low", values: [50, 90] }, { id: "high", values: [150, 900] }],
        reference: { value: 384, byGroup: { low: 30, high: 70 } }
    } as unknown as NonNullable<Parameters<typeof outcomeExtent>[0]>
    assert.deepEqual(outcomeExtent(outcome), { min: 30, max: 900 })

    const extents = sharedDeviceExtents(
        { presenter: { plot: plot(420, 520) }, groups: null },
        { presenter: { plot: plot(480, 700) }, groups: null }
    )
    assert.deepEqual(extents.hero, { min: 420, max: 700 })
    assert.deepEqual(extents.outcomes, {})
    assert.deepEqual(extents.supplementary, {})
    // v0.18.13: a further figure in another unit (presses per 15 s under a
    // main figure in presses per minute) gets its own pooled extent per id
    const withFigures = sharedDeviceExtents(
        { presenter: { plot: plot(420, 520), supplementary: [{ id: "segments", plot: plot(20, 45) }, { id: "experience", plot: plot(300, 346) }] }, groups: null },
        { presenter: { plot: plot(480, 700), supplementary: [{ id: "segments", plot: plot(25, 40) }, { id: "experience", plot: plot(310, 353) }] }, groups: null }
    )
    assert.deepEqual(withFigures.hero, { min: 420, max: 700 })
    assert.deepEqual(withFigures.supplementary, { segments: { min: 20, max: 45 }, experience: { min: 300, max: 353 } })
    const byOutcome = sharedDeviceExtents(
        { presenter: null, groups: { outcomes: [outcome] } as never },
        { presenter: null, groups: { outcomes: [{ ...outcome, groups: [{ id: "low", values: [10] }], reference: undefined }] } as never }
    )
    assert.deepEqual(byOutcome.outcomes, { estimateA: { min: 10, max: 900 } })
})

test("12 laptops, 8 phones and 3 tablets: the split is available and names the three only in the combined view", () => {
    const result = evaluateDeviceSplit(split(generic(12), generic(8), { tablet: 3 }))
    assert.equal(result.available, true)
    assert.equal(result.restCount, 3)
    assert.equal(result.smallGroups, true)
})

test("results without a device class: not enough device information, nothing is estimated", () => {
    const result = evaluateDeviceSplit(split(generic(0), generic(0), { unknown: 23 }))
    assert.equal(result.available, false)
    assert.equal(result.reason, "no_device_info")
    assert.equal(result.restCount, 23)
    // a class with some device classes and too few of them is "too few", not "no information"
    assert.equal(evaluateDeviceSplit(split(generic(2), generic(0), { unknown: 20 })).reason, "too_few")
    // no results at all
    assert.equal(evaluateDeviceSplit(null).reason, "no_data")
    assert.equal(evaluateDeviceSplit(undefined).available, false)
})
