import assert from "node:assert/strict"
import test from "node:test"

import { buildSubgroupSetsClassResultsSnapshot } from "../src/lib/classResults"
import { countEvaluable, countEvaluableTotal, evaluateDeviceSplit, type DeviceGroupLike } from "../src/lib/deviceSplit"
import { MIN_CLASS_RESULTS_PARTICIPANTS } from "../src/lib/publishPolicy"
import {
    buildInstructorPresenterDataForDefinition,
    buildSubgroupSetSnapshot,
    hasPresenterInterval,
    stripPresenterIndividuals,
    type InstructorPresenterSnapshot,
    type PresenterSubgroupSetDefinition,
    type PresenterTaskDefinition
} from "../src/lib/tasks/instructorPresenter"
import { countValue, percentValue, POINTS_UNIT_KEY } from "../src/lib/tasks/presenterKit"
import { tQuantile975 } from "../src/lib/tasks/statUtils"
import { getTaskMetadata } from "../src/lib/tasks/taskMetadata"
import { PINNED_TASKS, pinnedSnapshotMismatches, regressionSnapshots } from "./presenterRegressionFixtures"

// v0.17.0 (Batch 3 foundation, Lane G2): per-item descriptive subgroup sets
// (entry 21, false consensus): every item groups the persons by their own
// answer on that item (A or B), shows both groups' mean estimates with the
// difference A minus B (Welch's interval from two values per group, the
// point below, null while a group is empty, 0 as a valid value), the
// observed A share as the dashed line, and its own sentences. Opt-in:
// every existing task, transitive inference's single subgroups block
// included, stays exactly as it was (pinned snapshots).

// the hero is a completeness count (valid pairs of 2), as entry 21 plans it
const METADATA = { distribution: { ...getTaskMetadata("stroop_short")!.distribution, getValue: (summary: Record<string, unknown>) => (typeof summary.validCount === "number" ? summary.validCount : null) } }

// item j: the person's choice (A/B) and estimate of the A share, a pair only when both are there
const choiceOf = (summary: Record<string, unknown>, j: number) => (summary[`valid${j}`] === true && (summary[`choice${j}`] === "A" || summary[`choice${j}`] === "B") ? summary[`choice${j}`] as string : null)
const estimateOf = (summary: Record<string, unknown>, j: number) => (summary[`valid${j}`] === true && typeof summary[`estimate${j}`] === "number" ? summary[`estimate${j}`] as number : null)

function item(j: number, options: Partial<PresenterSubgroupSetDefinition> = {}): PresenterSubgroupSetDefinition {
    return {
        id: `P${j}`,
        title: `Item ${j}`,
        titleKey: `test.items.P${j}`,
        levelOf: (summary) => choiceOf(summary, j),
        levels: [{ id: "A", label: "Chose A" }, { id: "B", label: "Chose B" }],
        value: percentValue({ decimals: 1 }),
        getValue: (summary) => estimateOf(summary, j),
        difference: { minuend: "A", subtrahend: "B", label: "Δ", value: percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } }) },
        shareReference: { levelId: "A", label: "Observed share A in this course", labelKey: "test.share" },
        emptyKey: "test.noPairs",
        missingLevelKey: "test.missingGroup",
        smallGroupKey: "test.smallGroups",
        bars: true,
        classWaitingKey: "test.morePersons",
        ...options
    }
}

const DEFINITION: PresenterTaskDefinition = { heroValue: countValue({ decimals: 1, max: 2 }), plot: null, cards: [], subgroupSets: [item(1), item(2)] }

// a person's two answers: [choice, estimate] per item, null for a skipped pair
type Pair = ["A" | "B", number] | null
function person(first: Pair, second: Pair): Record<string, unknown> {
    const summary: Record<string, unknown> = { validCount: [first, second].filter(Boolean).length }
    ;[first, second].forEach((pair, index) => {
        const j = index + 1
        summary[`valid${j}`] = pair !== null
        summary[`choice${j}`] = pair ? pair[0] : "skipped"
        summary[`estimate${j}`] = pair ? pair[1] : null
    })
    return summary
}

function presenterOf(summaries: Array<Record<string, unknown>>, definition: PresenterTaskDefinition = DEFINITION, excluded: Array<Record<string, unknown>> = []): InstructorPresenterSnapshot {
    return buildInstructorPresenterDataForDefinition("false_consensus_like", METADATA, definition, summaries, {}, excluded) as InstructorPresenterSnapshot
}

const round = (value: number | null | undefined) => (typeof value === "number" ? Number(value.toFixed(4)) : value)

test("every pinned task keeps its whole snapshot, transitive inference's subgroups parts included (pinned)", () => {
    assert.deepEqual(pinnedSnapshotMismatches(PINNED_TASKS), [])
    const ti = regressionSnapshots("transitive_inference")
    const combined = ti.combined as InstructorPresenterSnapshot
    assert.ok(combined.subgroups)
    assert.equal("subgroupSets" in combined, false)
    assert.equal("subgroupSets" in (ti.published as InstructorPresenterSnapshot), false)
})

test("every item groups by the person's own answer on that item (A on P1 and B on P2)", () => {
    const presenter = presenterOf([person(["A", 70], ["B", 30]), person(["A", 60], ["A", 80]), person(["B", 40], ["B", 20])])
    const [p1, p2] = presenter.subgroupSets!
    assert.deepEqual(presenter.subgroupSets!.map((set) => set.id), ["P1", "P2"])
    assert.deepEqual(p1.levels.map((level) => [level.id, level.persons, level.metric?.count, level.metric?.mean]), [["A", 2, 2, 65], ["B", 1, 1, 40]])
    assert.deepEqual(p2.levels.map((level) => [level.id, level.persons, level.metric?.count, level.metric?.mean]), [["A", 1, 1, 80], ["B", 2, 2, 25]])
    // the figure's dots (single values, dashboard only)
    assert.deepEqual(p1.levels[0].values, [60, 70])
    // the set keeps its own texts and options
    assert.equal(p1.titleKey, "test.items.P1")
    assert.equal(p1.emptyKey, "test.noPairs")
    assert.equal(p1.missingLevelKey, "test.missingGroup")
    assert.equal(p1.smallGroupKey, "test.smallGroups")
    assert.equal(p1.bars, true)
    assert.equal(p1.classWaitingKey, "test.morePersons")
    // no static reference line and no share line of the plain subgroups
    assert.equal("reference" in p1, false)
    assert.equal("share" in p1, false)
    // nothing pooled across items: the hero is the completeness count (valid pairs of 2)
    assert.equal(presenter.hero.metric?.mean, 2)
})

test("the difference A minus B with Welch's 95 % interval when both groups have two values or more", () => {
    const a = [60, 70, 80]
    const b = [30, 50]
    const presenter = presenterOf([...a.map((value) => person(["A", value], null)), ...b.map((value) => person(["B", value], null))])
    const difference = presenter.subgroupSets![0].difference!
    assert.equal(difference.minuend, "A")
    assert.equal(difference.subtrahend, "B")
    assert.equal(difference.estimate, 30)
    // Welch: variances 100/3 and 200/2, Welch-Satterthwaite df
    const va = 100 / 3
    const vb = 200 / 2
    const se = Math.sqrt(va + vb)
    const df = ((va + vb) ** 2) / (((va ** 2) / 2) + ((vb ** 2) / 1))
    const half = tQuantile975(df) * se
    assert.equal(round(difference.ciLow), round(30 - half))
    assert.equal(round(difference.ciHigh), round(Math.min(100, 30 + half)))
    // the interval stops at the difference's bounds (-100 to +100 points)
    assert.ok((difference.ciHigh ?? 0) <= 100 && (difference.ciLow ?? 0) >= -100)
    // the group means keep their t-intervals
    assert.ok(hasPresenterInterval(presenter.subgroupSets![0].levels[0].metric))
})

test("one person in a group: the difference as a point, no interval", () => {
    const presenter = presenterOf([person(["A", 60], null), person(["A", 80], null), person(["B", 50], null)])
    const difference = presenter.subgroupSets![0].difference!
    assert.equal(difference.estimate, 20)
    assert.equal(difference.ciLow, null)
    assert.equal(difference.ciHigh, null)
})

test("equal means: a difference of 0 is a value, not missing", () => {
    const presenter = presenterOf([person(["A", 10], null), person(["A", 30], null), person(["B", 20], null), person(["B", 20], null)])
    const difference = presenter.subgroupSets![0].difference!
    assert.equal(difference.estimate, 0)
    assert.equal(Object.is(difference.estimate, -0), false)
    assert.notEqual(difference.ciLow, null)
    // float noise of equal means (0.1 + 0.2 style) stays a clean 0 as well
    const noisy = presenterOf([person(["A", 0.1], null), person(["A", 0.2], null), person(["B", 0.15], null), person(["B", 0.15], null)])
    assert.equal(noisy.subgroupSets![0].difference!.estimate, 0)
})

test("a missing group: its mean and the difference stay empty, the other group and the share (100 %) stay", () => {
    const presenter = presenterOf([person(["A", 60], ["B", 30]), person(["A", 70], ["B", 40])])
    const [p1, p2] = presenter.subgroupSets!
    assert.equal(p1.levels[1].metric, null)
    assert.equal(p1.levels[1].persons, 0)
    assert.equal(p1.levels[0].metric?.mean, 65)
    assert.equal(p1.difference!.estimate, null)
    assert.equal(p1.difference!.ciLow, null)
    // the observed share of A among the persons with a pair: 100 % (Wilson, open below)
    assert.equal(p1.shareReference!.metric?.mean, 100)
    assert.equal(p1.shareReference!.count, 2)
    assert.equal(p1.shareReference!.of, 2)
    assert.ok((p1.shareReference!.metric?.ciLow ?? 100) < 100)
    assert.equal(p1.shareReference!.metric?.ciHigh, 100)
    // and 0 % on the second item, open above
    assert.equal(p2.shareReference!.metric?.mean, 0)
    assert.equal(p2.shareReference!.count, 0)
    assert.equal(p2.shareReference!.metric?.ciLow, 0)
    assert.ok((p2.shareReference!.metric?.ciHigh ?? 0) > 0)
})

test("no complete pair on an item: the set stays (with its own text), the other item keeps its values", () => {
    const presenter = presenterOf([person(null, ["A", 50]), person(null, ["B", 20])])
    const [p1, p2] = presenter.subgroupSets!
    assert.ok(p1.levels.every((level) => level.metric === null && level.persons === 0))
    assert.equal(p1.emptyKey, "test.noPairs")
    assert.equal(p1.shareReference!.of, 0)
    assert.equal(p1.shareReference!.metric, null)
    assert.equal(p1.difference!.estimate, null)
    assert.equal(p2.difference!.estimate, 30)
})

test("a skipped pair or a missing estimate is in neither group nor the share's denominator", () => {
    const halfPair = { validCount: 0, valid1: false, choice1: "A", estimate1: null, valid2: false, choice2: "skipped", estimate2: null }
    const presenter = presenterOf([person(["A", 60], null), person(["B", 30], null), halfPair])
    const p1 = presenter.subgroupSets![0]
    assert.deepEqual(p1.levels.map((level) => level.persons), [1, 1])
    assert.equal(p1.shareReference!.of, 2)
    assert.equal(p1.shareReference!.metric?.mean, 50)
})

test("the small-group flag per group (one to four values; the set's limit), the counts beside the figure", () => {
    const four = [person(["A", 60], null), person(["A", 61], null), person(["A", 62], null), person(["A", 63], null), person(["B", 10], null), person(["B", 11], null), person(["B", 12], null), person(["B", 13], null), person(["B", 14], null)]
    const p1 = presenterOf(four).subgroupSets![0]
    assert.deepEqual(p1.levels.map((level) => level.smallGroup), [true, false])
    const limited = presenterOf(four, { ...DEFINITION, subgroupSets: [item(1, { smallGroupLimit: 4, counts: [{ id: "skipped", label: "Skipped", compute: (runs) => runs.counted.filter((summary) => summary.valid1 !== true).length }] })] }).subgroupSets![0]
    assert.deepEqual(limited.levels.map((level) => level.smallGroup), [false, false])
    assert.deepEqual(limited.counts, [{ id: "skipped", label: "Skipped", count: 0 }])
})

test("options left out stay out of the snapshot", () => {
    const plain = presenterOf([person(["A", 60], null)], { ...DEFINITION, subgroupSets: [{ id: "P1", title: "Item 1", levelOf: (summary) => choiceOf(summary, 1), levels: [{ id: "A", label: "A" }, { id: "B", label: "B" }], value: percentValue(), getValue: (summary) => estimateOf(summary, 1) }] }).subgroupSets![0]
    for (const key of ["difference", "shareReference", "emptyKey", "missingLevelKey", "bars", "classWaitingKey", "smallGroupKey", "counts", "captionKey", "descriptionKey"]) {
        assert.equal(key in plain, false, key)
    }
})

test("the sets are shown although nobody has a headline value; without sets the presenter stays empty", () => {
    const noHero = [{ valid1: true, choice1: "A", estimate1: 55 }]
    const presenter = presenterOf(noHero)
    assert.ok(presenter)
    assert.equal(presenter.hero.metric, null)
    assert.equal(presenter.subgroupSets![0].levels[0].metric?.mean, 55)
    assert.equal(buildInstructorPresenterDataForDefinition("x", METADATA, { ...DEFINITION, subgroupSets: [] }, noHero, {}), null)
    // a task's own empty text still wins
    const withEmpty = presenterOf(noHero, { ...DEFINITION, emptyKey: "test.empty" })
    assert.equal(withEmpty.emptyKey, "test.empty")
})

test("the counted runs only: quality-excluded runs are in no set", () => {
    const presenter = presenterOf([person(["A", 60], null)], DEFINITION, [person(["B", 10], null)])
    assert.deepEqual(presenter.subgroupSets![0].levels.map((level) => level.persons), [1, 0])
})

test("the published snapshot keeps the class values and drops every person's value", () => {
    const presenter = presenterOf([person(["A", 60], ["B", 30]), person(["A", 70], ["A", 40]), person(["B", 20], ["B", 50])])
    const published = stripPresenterIndividuals(presenter)
    assert.ok(published.subgroupSets!.every((set) => set.levels.every((level) => level.values.length === 0)))
    assert.deepEqual(published.subgroupSets!.map((set) => set.levels.map((level) => level.metric?.mean)), presenter.subgroupSets!.map((set) => set.levels.map((level) => level.metric?.mean)))
    assert.deepEqual(published.subgroupSets![0].difference, presenter.subgroupSets![0].difference)
    assert.deepEqual(published.subgroupSets![0].shareReference, presenter.subgroupSets![0].shareReference)
    // the original keeps its dots
    assert.deepEqual(presenter.subgroupSets![0].levels[0].values, [60, 70])
})

test("buildSubgroupSetSnapshot: the share reference rests on the persons with a level, the difference on all values", () => {
    const summaries = Array.from({ length: 250 }, (_, k) => person([k % 2 === 0 ? "A" : "B", k % 101], null))
    const set = buildSubgroupSetSnapshot(item(1), { counted: summaries, excluded: [] })
    // above the cap of 200 dots per group the figure gets a sample, the means and the difference all values
    assert.equal(set.levels[0].metric?.count, 125)
    assert.ok(set.levels[0].values.length <= 200)
    assert.equal(set.shareReference!.of, 250)
    assert.equal(set.shareReference!.count, 125)
    const meanOf = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
    const expected = meanOf(summaries.filter((_, k) => k % 2 === 0).map((_, k) => (2 * k) % 101)) - meanOf(summaries.filter((_, k) => k % 2 === 1).map((_, k) => (2 * k + 1) % 101))
    assert.equal(round(set.difference!.estimate), round(expected))
})

// --- the view by device -------------------------------------------------------------------------

function deviceGroup(counts: number[][]): DeviceGroupLike {
    return {
        count: 40,
        presenter: { hero: { metric: { count: 40 } }, subgroupSets: counts.map((levels) => ({ levels: levels.map((count) => ({ metric: count > 0 ? { count } : null })) })) },
        groups: null
    }
}

test("the view by device for subgroup sets: every group of every item at five in both device classes", () => {
    // the hero (40 complete runs) would open the split far too early
    const laptop = deviceGroup([[6, 5], [7, 4], [5, 6], [8, 5]])
    const phone = deviceGroup([[9, 6], [5, 5], [6, 7], [5, 9]])
    assert.equal(countEvaluable(laptop), 4)
    assert.equal(countEvaluable(phone), 5)
    // the count beside the device name: the complete pairs of the first item
    assert.equal(countEvaluableTotal(laptop), 11)
    assert.equal(countEvaluableTotal(phone), 15)
    const closed = evaluateDeviceSplit({ counts: { laptop: 40, phone: 40, tablet: 0, unknown: 0 }, laptop, phone })
    assert.equal(closed.available, false)
    assert.equal(closed.reason, "too_few")
    assert.equal(closed.cells, null)
    const open = evaluateDeviceSplit({ counts: { laptop: 40, phone: 40, tablet: 0, unknown: 0 }, laptop: deviceGroup([[6, 5], [7, 5], [5, 6], [8, 5]]), phone })
    assert.equal(open.available, true)
    assert.equal(open.smallGroups, true)
    // an empty group counts as 0
    assert.equal(countEvaluable(deviceGroup([[12, 0], [10, 10]])), 0)
    // a presenter without sets keeps the hero's count
    assert.equal(countEvaluable({ count: 9, presenter: { hero: { metric: { count: 7 } }, subgroupSets: [] }, groups: null }), 7)
})

test("the presenter's own sets drive the device rule", () => {
    const people = (count: number, choice: "A" | "B") => Array.from({ length: count }, (_, k) => person([choice, 40 + k], [choice === "A" ? "B" : "A", 50 + k]))
    const laptop = presenterOf([...people(5, "A"), ...people(5, "B")])
    const phone = presenterOf([...people(6, "A"), ...people(4, "B")])
    const split = evaluateDeviceSplit({ counts: { laptop: 10, phone: 10, tablet: 0, unknown: 0 }, laptop: { count: 10, presenter: laptop, groups: null }, phone: { count: 10, presenter: phone, groups: null } })
    assert.deepEqual(split.evaluable, { laptop: 5, phone: 4 })
    assert.deepEqual(split.evaluableTotal, { laptop: 10, phone: 10 })
    assert.equal(split.available, false)
})

// --- the students' class card -------------------------------------------------------------------

test("the class card: one outcome per item, generic groups, means and share from the floor, the difference beside both means", () => {
    const at = (count: number, choice: "A" | "B", estimate: number) => Array.from({ length: count }, () => person([choice, estimate], [choice, estimate + 5]))
    // item 1: 5 A and 4 B (the B mean waits), item 2 likewise
    const presenter = presenterOf([...at(5, "A", 70), ...at(4, "B", 40)])
    const card = buildSubgroupSetsClassResultsSnapshot(presenter.subgroupSets!, 9)
    assert.equal(card.median, null)
    assert.equal(card.bins, null)
    assert.equal(card.groups!.descriptive, true)
    assert.deepEqual(card.groups!.levels, [{ id: "A", label: "Chose A" }, { id: "B", label: "Chose B" }])
    assert.deepEqual(card.groups!.outcomes.map((outcome) => outcome.id), ["P1", "P2"])
    const p1 = card.groups!.outcomes[0]
    assert.equal(p1.label, "Item 1")
    assert.equal(p1.labelKey, "test.items.P1")
    assert.equal(p1.statistic, "mean")
    assert.equal(p1.format, "percent")
    assert.deepEqual(p1.values, { A: { value: 70, count: 5 }, B: { value: null, count: 4 } })
    // the share rests on 9 persons with a pair: shown
    assert.equal(round(p1.reference!.value), round(500 / 9))
    assert.equal(p1.reference!.count, 9)
    assert.equal(p1.reference!.labelKey, "test.share")
    // the difference waits for the B mean
    assert.equal(p1.difference!.value, null)
    assert.equal(p1.difference!.unitKey, POINTS_UNIT_KEY)
    assert.equal(p1.waitingKey, "test.morePersons")
    assert.equal(card.scoredCount, 9)
    // both groups at the floor: the difference too
    const full = buildSubgroupSetsClassResultsSnapshot(presenterOf([...at(5, "A", 70), ...at(5, "B", 40)]).subgroupSets!, 10)
    assert.equal(full.groups!.outcomes[0].difference!.value, 30)
    assert.deepEqual(full.groups!.outcomes[0].values, { A: { value: 70, count: 5 }, B: { value: 40, count: 5 } })
    // under the floor of persons with a pair: the share waits as well
    const small = buildSubgroupSetsClassResultsSnapshot(presenterOf([...at(2, "A", 70), ...at(2, "B", 40)]).subgroupSets!, 4)
    assert.equal(MIN_CLASS_RESULTS_PARTICIPANTS, 5)
    assert.equal(small.groups!.outcomes[0].reference!.value, null)
    assert.equal(small.groups!.outcomes[0].reference!.count, 4)
    // no single values travel
    assert.equal(JSON.stringify(full).includes('"values":['), false)
})

test("the class card's groups: the union of the sets' groups by id, the first set's labels", () => {
    const sets = presenterOf([person(["A", 60], ["B", 30])], { ...DEFINITION, subgroupSets: [item(1, { levels: [{ id: "A", label: "Chose A", labelKey: "test.chose.A" }, { id: "B", label: "Chose B" }] }), item(2, { levels: [{ id: "B", label: "Other B" }, { id: "C", label: "Chose C" }] })] }).subgroupSets!
    const card = buildSubgroupSetsClassResultsSnapshot(sets, 1)
    assert.deepEqual(card.groups!.levels, [{ id: "A", label: "Chose A", labelKey: "test.chose.A" }, { id: "B", label: "Chose B" }, { id: "C", label: "Chose C" }])
    // a set without a difference or a share carries neither
    const plain = buildSubgroupSetsClassResultsSnapshot(presenterOf([person(["A", 60], null)], { ...DEFINITION, subgroupSets: [item(1, { difference: undefined, shareReference: undefined, classWaitingKey: undefined })] }).subgroupSets!, 1)
    assert.equal("difference" in plain.groups!.outcomes[0], false)
    assert.equal("reference" in plain.groups!.outcomes[0], false)
    assert.equal("waitingKey" in plain.groups!.outcomes[0], false)
})
