import assert from "node:assert/strict"
import test from "node:test"
import { buildClassResultsSnapshot, classCentreValue, getClassResultsCounts } from "../src/lib/classResults"
import { buildHistogramBins, buildRoundedHistogramBins, computeMedian, findHistogramBinIndex, formatHistogramBinLabel } from "../src/lib/histogram"
import { MIN_CLASS_RESULTS_PARTICIPANTS } from "../src/lib/publishPolicy"
import { aggregateTaskSummaries } from "../src/lib/tasks/serverSummary"
import { getTaskDefinition } from "../src/lib/tasks/taskMetadata"

test("buildHistogramBins spans min..max and counts every value exactly once", () => {
    const values = [100, 120, 140, 160, 180, 200, 220, 240, 260, 300]
    const bins = buildHistogramBins(values)

    assert.equal(bins.length, 10)
    assert.equal(bins[0].start, 100)
    assert.equal(bins[bins.length - 1].end, 300)
    assert.equal(bins.reduce((sum, bin) => sum + bin.count, 0), values.length)
})

test("buildHistogramBins handles empty and constant inputs", () => {
    assert.deepEqual(buildHistogramBins([]), [])
    assert.deepEqual(buildHistogramBins([42, 42, 42]), [{ start: 42, end: 42, count: 3 }])
})

test("computeMedian handles odd, even, and empty inputs", () => {
    assert.equal(computeMedian([]), null)
    assert.equal(computeMedian([3, 1, 2]), 2)
    assert.equal(computeMedian([1, 2, 3, 4]), 2.5)
})

test("findHistogramBinIndex places values and clamps outliers to edge bins", () => {
    const bins = buildHistogramBins([0, 10, 20, 30, 40, 50, 60, 70, 80, 100])

    assert.equal(findHistogramBinIndex(bins, -50), 0)
    assert.equal(findHistogramBinIndex(bins, 0), 0)
    assert.equal(findHistogramBinIndex(bins, 100), bins.length - 1)
    assert.equal(findHistogramBinIndex(bins, 9999), bins.length - 1)
    assert.equal(findHistogramBinIndex(bins, Number.NaN), null)
    assert.equal(findHistogramBinIndex([], 10), null)

    const index = findHistogramBinIndex(bins, 55)
    assert.notEqual(index, null)
    assert.ok(bins[index!].start <= 55 && 55 < bins[index!].end)
})

test("findHistogramBinIndex matches buildHistogramBins on interior edges (upper bin wins)", () => {
    // width 10, edges at 0, 10, 20, ... — a student scoring exactly 50 is
    // counted by the server in [50, 60), so the marker must land there too
    const values = [0, 10, 20, 30, 40, 50, 60, 70, 80, 100]
    const bins = buildHistogramBins(values)

    for (const value of values) {
        const index = findHistogramBinIndex(bins, value)!
        const serverBin = bins.findIndex((bin, binIndex) =>
            binIndex === bins.length - 1 ? value >= bin.start : value >= bin.start && value < bin.end)
        assert.equal(index, serverBin, `value ${value} marker bin ${index} != server bin ${serverBin}`)
        assert.ok(bins[index].count > 0, `value ${value} landed in an empty bin`)
    }
})

test("formatHistogramBinLabel collapses single-value bins", () => {
    assert.equal(formatHistogramBinLabel({ start: 42, end: 42, count: 3 }), "42.0")
    assert.equal(formatHistogramBinLabel({ start: 100, end: 120, count: 1 }), "100 – 120")
    // negative bounds stay readable, and no label is longer than the column of the cards (13 characters)
    assert.equal(formatHistogramBinLabel({ start: -14, end: -10.1, count: 1 }), "-14.0 – -10.1")
    assert.equal(formatHistogramBinLabel({ start: -2.3, end: 1.6, count: 1 }), "-2.30 – 1.60")
    assert.equal(formatHistogramBinLabel({ start: -120, end: -100, count: 1 }), "-120 – -100")
})

test("buildClassResultsSnapshot withholds bins and median below the participant floor", () => {
    const few = Array.from({ length: MIN_CLASS_RESULTS_PARTICIPANTS - 1 }, (_, index) => 100 + index)
    const snapshot = buildClassResultsSnapshot(few, few.length)

    assert.equal(snapshot.scoredCount, few.length)
    assert.equal(snapshot.participantCount, few.length)
    assert.equal(snapshot.median, null)
    assert.equal(snapshot.bins, null)
})

test("buildClassResultsSnapshot returns bins and median at the floor, ignoring non-finite values", () => {
    const values = Array.from({ length: MIN_CLASS_RESULTS_PARTICIPANTS }, (_, index) => 100 + index * 10)
    const snapshot = buildClassResultsSnapshot([...values, Number.NaN, Number.POSITIVE_INFINITY], values.length + 2)

    assert.equal(snapshot.scoredCount, values.length)
    assert.equal(snapshot.participantCount, values.length + 2)
    assert.equal(snapshot.median, computeMedian(values))
    assert.notEqual(snapshot.bins, null)
    assert.equal(snapshot.bins!.reduce((sum, bin) => sum + bin.count, 0), values.length)
})

test("shared counts every summary, scored only those with a value; the floor applies to scored", () => {
    // live session 29KZXS: 5 shared, 2 appearance judges without a Name Cost
    const snapshot = buildClassResultsSnapshot([40, 55, 61], 5)
    assert.equal(snapshot.bins, null, "3 values stay below the floor of 5")
    assert.deepEqual(getClassResultsCounts(snapshot), { shared: 5, scored: 3, hasGap: true })

    const complete = buildClassResultsSnapshot([40, 55, 61, 70, 82], 5)
    assert.notEqual(complete.bins, null)
    assert.deepEqual(getClassResultsCounts(complete), { shared: 5, scored: 5, hasGap: false })
})

test("getClassResultsCounts never reports fewer shared than scored results", () => {
    assert.deepEqual(getClassResultsCounts({ scoredCount: 4, participantCount: 0 }), { shared: 4, scored: 4, hasGap: false })
})

test("a class above 200 reports all usable values, not 200", () => {
    // 210 Stroop summaries, all with a value: no "200 of 210" gap line.
    // v0.24.0: this test pinned "median and bins use the capped sample" (the
    // first 200 arrivals); every value now travels and counts
    const summaries = Array.from({ length: 210 }, (_, index) => ({ stroopEffect: 40 + (index % 50) }))
    const distribution = aggregateTaskSummaries("stroop_short", summaries).distribution
    assert.ok(distribution)
    assert.equal(distribution.values.length, 210, "median and bins use every value")
    assert.equal(distribution.valueCount, 210)

    const snapshot = buildClassResultsSnapshot(distribution.values, 210, distribution.valueCount)
    assert.deepEqual(getClassResultsCounts(snapshot), { shared: 210, scored: 210, hasGap: false })
    assert.notEqual(snapshot.bins, null)
    assert.equal(snapshot.bins!.reduce((sum, bin) => sum + bin.count, 0), 210)

    // without valueCount the values passed are the count
    assert.equal(buildClassResultsSnapshot(distribution.values, 210).scoredCount, 210)
})

// DATA-2 (v1.0 audit): the class numbers of a class above 200 come from every
// usable value. The first 200 arrivals differ clearly from the rest, so a
// figure built from the first 200 alone fails each assertion.
function stroopClass(first: number[], rest: number[]) {
    return [...first, ...rest].map((stroopEffect) => ({ stroopEffect }))
}

function assertWholeClass(summaries: Array<Record<string, unknown>>, taskName = "stroop_short", centre?: "mean") {
    const all = summaries.map((summary) => Object.values(summary)[0] as number)
    const firstTwoHundred = all.slice(0, 200)
    const distribution = aggregateTaskSummaries(taskName, summaries).distribution
    assert.ok(distribution)
    assert.equal(distribution.values.length, all.length)
    assert.equal(distribution.valueCount, all.length)

    // the dashboard's "Median" box and the projector rows (session-page.tsx
    // DistributionCard, projector-view.tsx) bin and centre distribution.values
    assert.equal(computeMedian(distribution.values), computeMedian(all))
    assert.notEqual(computeMedian(distribution.values), computeMedian(firstTwoHundred))
    assert.deepEqual(buildHistogramBins(distribution.values), buildHistogramBins(all))
    assert.notDeepEqual(buildHistogramBins(distribution.values), buildHistogramBins(firstTwoHundred))

    // the students' class card (api/session classResults)
    const snapshot = buildClassResultsSnapshot(distribution.values, all.length, distribution.valueCount, { centre })
    assert.equal(snapshot.scoredCount, all.length)
    assert.equal(snapshot.median, computeMedian(all))
    // (smooth edges, not the class minimum and maximum: buildRoundedHistogramBins)
    assert.deepEqual(snapshot.bins, buildRoundedHistogramBins(all))
    assert.equal(snapshot.bins!.reduce((sum, bin) => sum + bin.count, 0), all.length)

    // the published class value: route.ts passes distribution.values to
    // publishSession, which stores classCentreValue of them (publish.ts)
    const published = classCentreValue(distribution.values, getTaskDefinition(taskName)?.distribution.classCentre)
    const expected = centre === "mean" ? all.reduce((sum, value) => sum + value, 0) / all.length : computeMedian(all)
    assert.ok(published !== null && expected !== null && Math.abs(published - expected) < 1e-9, `${published} ${expected}`)
    if (centre === "mean") assert.ok(snapshot.mean !== null && snapshot.mean !== undefined && Math.abs(snapshot.mean - expected!) < 1e-9)
}

test("a class of 210: median, bins, class card and published value use all 210", () => {
    // the first 200: half at 10 ms, half at 100 ms (median 55); the last
    // ten at 100 ms move the class median to 100
    const first = Array.from({ length: 200 }, (_, index) => (index % 2 === 0 ? 10 : 100))
    const summaries = stroopClass(first, Array(10).fill(100))
    assertWholeClass(summaries)
    assert.equal(computeMedian(first), 55)
    assert.equal(aggregateTaskSummaries("stroop_short", summaries).distribution?.values.length, 210)
})

test("a class of 450: median, bins, class card and published value use all 450", () => {
    // the first 200 between 20 and 29 ms, the other 250 between 80 and 89 ms
    const first = Array.from({ length: 200 }, (_, index) => 20 + (index % 10))
    const rest = Array.from({ length: 250 }, (_, index) => 80 + (index % 10))
    assertWholeClass(stroopClass(first, rest))
})

test("a class of 450 with the mean as its class value (IAT): card and published value use all 450", () => {
    const first = Array.from({ length: 200 }, (_, index) => -0.4 + (index % 5) * 0.01)
    const rest = Array.from({ length: 250 }, (_, index) => 0.6 + (index % 5) * 0.01)
    const summaries = [...first, ...rest].map((dScore) => ({ dScore }))
    assertWholeClass(summaries, "iat_flowers_insects", "mean")
})

test("the students' class card never shows the class minimum or maximum as an edge", () => {
    const values = [412.5, 431, 447.25, 468, 503.5, 519, 548.75, 577, 601.5, 688.25]
    const bins = buildRoundedHistogramBins(values)
    // every edge is a multiple of one smooth step, the bins are equal and adjoin
    const step = bins[0].end - bins[0].start
    assert.equal(step, 50)
    bins.forEach((bin, index) => {
        assert.equal(bin.end - bin.start, step)
        assert.equal(bin.start % step, 0)
        if (index > 0) assert.equal(bin.start, bins[index - 1].end)
    })
    assert.equal(bins[0].start, 400)
    assert.equal(bins[bins.length - 1].end, 700)
    assert.ok(!bins.some((bin) => bin.start === Math.min(...values) || bin.end === Math.max(...values)))
    assert.equal(bins.reduce((sum, bin) => sum + bin.count, 0), values.length)
    // each value sits in the bin the marker finds for it
    for (const value of values) {
        const index = findHistogramBinIndex(bins, value)
        assert.ok(index !== null && value >= bins[index].start && value < bins[index].end, String(value))
    }
    // a maximum that is itself a smooth number opens a further bin instead of closing the last one
    const round = buildRoundedHistogramBins([100, 120, 140, 160, 200])
    assert.deepEqual(round[round.length - 1], { start: 200, end: 210, count: 1 })
    assert.equal(round[0].start, 100)
    // everyone alike: one bin of a smooth step around the value, not the value
    assert.deepEqual(buildRoundedHistogramBins([437, 437, 437, 437, 437]), [{ start: 400, end: 450, count: 5 }])
    assert.deepEqual(buildRoundedHistogramBins([0, 0, 0]), [{ start: 0, end: 0.01, count: 3 }])
    // signed values and small decimals
    const signed = buildRoundedHistogramBins([-0.42, -0.1, 0.05, 0.31, 0.64])
    // a span of 1.06 over ten bins needs a step of 0.2
    assert.equal(signed[0].start, -0.6)
    assert.equal(signed[signed.length - 1].end, 0.8)
    assert.equal(signed.reduce((sum, bin) => sum + bin.count, 0), 5)
    assert.deepEqual(buildRoundedHistogramBins([]), [])
    // the card of a class uses them
    assert.deepEqual(buildClassResultsSnapshot(values, values.length).bins, bins)
})
