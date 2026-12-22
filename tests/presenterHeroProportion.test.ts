import assert from "node:assert/strict"
import test from "node:test"

import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import {
    buildInstructorPresenterDataForDefinition,
    hasPresenterInterval,
    type InstructorPresenterSnapshot,
    type PresenterTaskDefinition
} from "../src/lib/tasks/instructorPresenter"
import { getTaskMetadata } from "../src/lib/tasks/taskMetadata"
import { PINNED_TASKS, pinnedSnapshotMismatches } from "./presenterRegressionFixtures"

// v0.17.0 (Batch 3 foundation, P4): a hero that is a share of persons (0 or
// 100 each: the classic Allais pattern, a cycle in the repeated pairs) gets
// the Wilson interval, which neither leaves 0-100 % nor collapses at 0 or
// 100 %, instead of the t-interval.

const METADATA = { distribution: { ...getTaskMetadata("stroop_short")!.distribution, getValue: (summary: Record<string, unknown>) => (typeof summary.pattern === "number" ? summary.pattern : null) } }

function definition(heroProportion: boolean): PresenterTaskDefinition {
    return {
        heroValue: { format: "percent", decimals: 1 },
        plot: null,
        cards: [{ id: "n", label: "n", value: { format: "count" }, getValue: () => 1 }],
        ...(heroProportion ? { heroProportion: true as const } : {})
    }
}

const people = (...patterns: number[]) => patterns.map((pattern) => ({ pattern }))
const hero = (proportion: boolean, ...patterns: number[]) => (buildInstructorPresenterDataForDefinition("allais_like", METADATA, definition(proportion), people(...patterns)) as InstructorPresenterSnapshot).hero.metric!
const round = (value: number) => Number(value.toFixed(2))

test("every pinned task keeps its hero and its whole snapshot (pinned)", () => {
    assert.deepEqual(pinnedSnapshotMismatches(PINNED_TASKS), [])
})

test("the proportion hero: the share with its Wilson interval", () => {
    const metric = hero(true, 100, 100, 0, 0, 0)
    assert.equal(metric.mean, 40)
    assert.equal(metric.count, 5)
    assert.deepEqual([round(metric.ciLow), round(metric.ciHigh)], [11.76, 76.93])
    // the t-interval of the same values without the opt-in, cut at 0-100 %
    const plain = hero(false, 100, 100, 0, 0, 0)
    assert.equal(plain.mean, 40)
    assert.deepEqual([round(plain.ciLow), round(plain.ciHigh)], [0, 100])
})

test("at 0 and 100 % the interval stays open on the inner side; one value has none", () => {
    const none = hero(true, 0, 0, 0, 0, 0)
    assert.deepEqual([none.mean, round(none.ciLow), round(none.ciHigh)], [0, 0, 43.45])
    const all = hero(true, 100, 100, 100, 100, 100)
    assert.deepEqual([all.mean, round(all.ciLow), round(all.ciHigh)], [100, 56.55, 100])
    // the t-interval collapses there
    const collapsed = hero(false, 0, 0, 0, 0, 0)
    assert.deepEqual([collapsed.ciLow, collapsed.ciHigh], [0, 0])
    const one = hero(true, 100)
    assert.equal(hasPresenterInterval(one), false)
    assert.deepEqual([one.mean, one.ciLow, one.ciHigh, one.count], [100, 100, 100, 1])
})

test("the device groups follow: each group's share with its own Wilson interval, and the device split counts the hero values", () => {
    const laptop = buildInstructorPresenterDataForDefinition("allais_like", METADATA, definition(true), people(100, 0, 0, 100, 0, 0)) as InstructorPresenterSnapshot
    const phone = buildInstructorPresenterDataForDefinition("allais_like", METADATA, definition(true), people(100, 100, 100, 100, 0)) as InstructorPresenterSnapshot
    assert.deepEqual([round(laptop.hero.metric!.mean), round(laptop.hero.metric!.ciLow), round(laptop.hero.metric!.ciHigh)], [33.33, 9.68, 70])
    assert.deepEqual([round(phone.hero.metric!.mean), round(phone.hero.metric!.ciLow), round(phone.hero.metric!.ciHigh)], [80, 37.55, 96.38])
    const split = evaluateDeviceSplit({ counts: { laptop: 6, phone: 5, tablet: 0, unknown: 0 }, laptop: { count: 6, presenter: laptop, groups: null }, phone: { count: 5, presenter: phone, groups: null } })
    assert.equal(split.available, true)
    assert.deepEqual(split.evaluable, { laptop: 6, phone: 5 })
})
