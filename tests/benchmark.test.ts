import assert from "node:assert/strict"
import test from "node:test"
import { compareToBenchmark } from "../src/lib/benchmark"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { getTaskLibraryInfo } from "../src/lib/tasks/taskLibrary"

test("compareToBenchmark buckets values against a positive effect band", () => {
    const stroopBand = { min: 100, max: 200, source: "Stroop (1935)" }

    assert.equal(compareToBenchmark(150, stroopBand), "inRange")
    assert.equal(compareToBenchmark(100, stroopBand), "inRange")
    assert.equal(compareToBenchmark(200, stroopBand), "inRange")
    assert.equal(compareToBenchmark(60, stroopBand), "belowRange")
    assert.equal(compareToBenchmark(320, stroopBand), "aboveRange")
    // exactly zero is a knife-edge/degenerate value, not a reversed effect
    assert.equal(compareToBenchmark(0, stroopBand), "belowRange")
    assert.equal(compareToBenchmark(-45, stroopBand), "oppositeDirection")
})

test("compareToBenchmark treats capacity bands (no signed direction) without an opposite bucket", () => {
    // combined digit span: the band sits above zero but a low span is
    // "below range", never "opposite" — 0 is the only degenerate case
    const spanBand = { min: 5.5, max: 7, source: "Miller (1956)" }

    assert.equal(compareToBenchmark(4, spanBand), "belowRange")
    assert.equal(compareToBenchmark(6.2, spanBand), "inRange")
    assert.equal(compareToBenchmark(8.5, spanBand), "aboveRange")
})

test("every task declares a valid ranking direction", () => {
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        assert.ok(
            definition.distribution.betterDirection === "higher" || definition.distribution.betterDirection === "lower",
            `${taskName} is missing betterDirection`
        )
    }
})

// Core tasks whose headline metric has no canonical lab scale to cite —
// each exemption must carry a rationale comment in taskMetadata.ts
const BENCHMARK_EXEMPT_CORE_TASKS = new Set([
    // equalLengthBiasPct is a choice rate with chance at 50%, not the classic
    // distortion-magnitude scale; a band needs local calibration first
    "mueller_lyer"
])

test("every Core task carries a sane canonical-effect benchmark", () => {
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        const library = getTaskLibraryInfo(taskName)
        const benchmark = definition.distribution.benchmark

        if (library?.isCoreTask && !BENCHMARK_EXEMPT_CORE_TASKS.has(taskName)) {
            assert.ok(benchmark, `Core task ${taskName} is missing its benchmark`)
        }
        if (benchmark) {
            assert.ok(benchmark.min < benchmark.max, `${taskName}: benchmark min must be < max`)
            assert.ok(benchmark.source.trim().length > 0, `${taskName}: benchmark needs a citation`)
        }
    }
})
