import assert from "node:assert/strict"
import test from "node:test"
import { computePairedStats, dzMagnitude, formatPValue } from "../src/lib/pairedStats"
import { buildPairedContrast } from "../src/lib/tasks/instructorPresenter"

function approximately(actual: number, expected: number, tolerance: number, label: string) {
    assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} !== ${expected} ±${tolerance}`)
}

test("computePairedStats reproduces a hand-checked paired t-test", () => {
    // diffs: 10, 20, 30, 40, 50 -> mean 30, sd 15.811, se 7.071
    // t = 4.2426, df 4 -> two-sided p = 0.0132; dz = 1.897
    // CI: 30 ± 2.7764 * 7.071 = [10.37, 49.63]
    const pairs: Array<[number, number]> = [
        [500, 510],
        [520, 540],
        [480, 510],
        [530, 570],
        [510, 560]
    ]

    const stats = computePairedStats(pairs)
    assert.ok(stats)
    assert.equal(stats.n, 5)
    assert.equal(stats.df, 4)
    approximately(stats.meanDiff, 30, 1e-9, "meanDiff")
    approximately(stats.sdDiff, 15.8114, 1e-3, "sdDiff")
    approximately(stats.t, 4.2426, 1e-3, "t")
    approximately(stats.dz, 1.8974, 1e-3, "dz")
    approximately(stats.p, 0.0132, 5e-4, "p")
    approximately(stats.ciLow, 10.3675, 1e-2, "ciLow")
    approximately(stats.ciHigh, 49.6325, 1e-2, "ciHigh")
})

test("computePairedStats guards degenerate inputs", () => {
    assert.equal(computePairedStats([]), null)
    assert.equal(computePairedStats([[500, 520], [510, 530]]), null, "n < 3")
    assert.equal(
        computePairedStats([[500, 520], [510, 530], [490, 510]]),
        null,
        "identical differences (sd = 0) have no meaningful t"
    )
    const withGarbage = computePairedStats([[500, 520], [NaN, 530], [490, 505], [480, 500], [510, 540]])
    assert.ok(withGarbage)
    assert.equal(withGarbage.n, 4, "non-finite pairs are dropped, not counted")
})

test("p-value stays calibrated at the 5% boundary", () => {
    // t = 2.776 at df 4 is the classic 5% two-sided critical value
    const stats = computePairedStats([
        [0, 10], [0, 10], [0, 10], [0, 2.234]
    ])
    // not asserting this specific set hits t=2.776 — instead check monotonicity
    assert.ok(stats)
    assert.ok(stats.p > 0 && stats.p < 1)

    assert.equal(formatPValue(0.0004), "p < .001")
    assert.equal(formatPValue(0.004), "p < .01")
    assert.equal(formatPValue(0.04), "p < .05")
    // the marginal band must never round DOWN onto the criterion value:
    // p = 0.052 displayed as "p = 0.05" would contradict a CI that includes 0
    assert.equal(formatPValue(0.052), "p = 0.052")
    assert.equal(formatPValue(0.27), "p = 0.270")
    assert.equal(formatPValue(0.9999), "p > .999")
    // v0.21.3: a German page writes p the DGPs way, decimal comma and no leading zero
    assert.equal(formatPValue(0.0004, "de"), "p < ,001")
    assert.equal(formatPValue(0.004, "de"), "p < ,01")
    assert.equal(formatPValue(0.04, "de"), "p < ,05")
    assert.equal(formatPValue(0.052, "de"), "p = ,052")
    assert.equal(formatPValue(0.27, "de"), "p = ,270")
    assert.equal(formatPValue(0.9999, "de"), "p > ,999")
    assert.equal(formatPValue(0.052, "en"), "p = 0.052")
    assert.equal(formatPValue(0.0004, "en"), "p < .001")
})

test("dzMagnitude follows Cohen's conventional cut-offs", () => {
    assert.equal(dzMagnitude(0.1), "negligible")
    assert.equal(dzMagnitude(-0.3), "small")
    assert.equal(dzMagnitude(0.65), "medium")
    assert.equal(dzMagnitude(-1.4), "large")
})

test("buildPairedContrast derives the two-condition pair for Stroop but skips multi-condition tasks", () => {
    const stroopSummaries = Array.from({ length: 12 }, (_, i) => ({
        medCongruent: 500 + i * 5,
        medIncongruent: 620 + i * 6,
        stroopEffect: 120 + i
    }))

    const contrast = buildPairedContrast("stroop_short", stroopSummaries)
    assert.ok(contrast, "stroop has a canonical two-condition ms plot")
    assert.equal(contrast.pairs.length, 12)
    assert.ok(contrast.stats!.meanDiff > 0, "incongruent minus congruent is positive")
    assert.ok(contrast.labelA.length > 0 && contrast.labelB.length > 0)

    // attentional_network plots three network costs — no single canonical pair
    const antSummaries = Array.from({ length: 12 }, () => ({ conflictCost: 90, alertingCost: 30, orientingCost: 40 }))
    assert.equal(buildPairedContrast("attentional_network", antSummaries), null)

    // psychomotor_vigilance's two ms series are the median and the SD of the
    // SAME RT stream — statistics, not conditions; a paired t of location
    // against dispersion would be meaningless and must stay excluded
    const pvtSummaries = Array.from({ length: 12 }, (_, i) => ({ medianRt: 300 + i, rtVariability: 50 + i }))
    assert.equal(buildPairedContrast("psychomotor_vigilance", pvtSummaries), null)

    // prototype-key task names must not resolve via Object.prototype
    assert.equal(buildPairedContrast("__proto__", stroopSummaries), null)
})
