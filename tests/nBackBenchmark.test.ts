import assert from "node:assert/strict"
import test from "node:test"

import { compareToBenchmark } from "../src/lib/benchmark"
import { sdtLogLinear } from "../src/lib/tasks/taskMath"
import { getTaskHeadline, taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.33.4 (an owner's decision): the band of 1.5 to 3 stays, its source is a
// study that reports d' on a 2-back, and a session with another N shows none.

test("N-back: the band of the 2-back and its source", () => {
    const definition = taskDefinitions.n_back
    const band = { min: 1.5, max: 3, source: "Vogler et al., 2014" }
    assert.deepEqual(definition.distribution.benchmark, band)
    // the standard session, a session that names 2, and garbage (which the task reads as 2)
    for (const config of [{}, { nLevel: 2 }, { nLevel: "abc" }, { nLevel: 0 }, null]) {
        const headline = getTaskHeadline(definition, config)
        assert.deepEqual(headline?.benchmark, band, JSON.stringify(config))
        assert.equal(headline?.isDefault, true)
    }
})

test("N-back: a 1-back or a 3-back shows no band and can still be published", () => {
    const definition = taskDefinitions.n_back
    for (const nLevel of [1, 3, 7, -2]) {
        const headline = getTaskHeadline(definition, { nLevel })
        // 7 is read as 3 and -2 as 1, as validateConfig does
        assert.equal(headline?.benchmark, undefined, String(nLevel))
        assert.equal(headline?.label, definition.distribution.label)
        assert.equal(headline?.isDefault, true)
    }
})

test("N-back: where runs of the standard session fall against the band", () => {
    const band = taskDefinitions.n_back.distribution.benchmark
    assert.ok(band)
    // 34 scored trials with 10 targets, the most common split
    const dPrime = (hits: number, falseAlarms: number) => sdtLogLinear({ hits, signalTrials: 10, falseAlarms, noiseTrials: 24 }).dPrime
    assert.equal(compareToBenchmark(dPrime(10, 0), band), "aboveRange")
    assert.equal(compareToBenchmark(dPrime(9, 1), band), "inRange")
    assert.equal(compareToBenchmark(dPrime(8, 2), band), "inRange")
    assert.equal(compareToBenchmark(dPrime(6, 4), band), "belowRange")
    assert.ok(Math.abs(dPrime(10, 0) - 3.74) < 0.01)
})
