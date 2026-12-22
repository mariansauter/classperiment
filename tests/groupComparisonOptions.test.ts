import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { buildGroupedClassResultsSnapshot } from "../src/lib/classResults"
import {
    buildGroupComparison,
    buildGroupComparisonForDefinition,
    DESIGN_PREFIX,
    getPresenterDefinition,
    type AssignedDevice,
    type GroupRow,
    type PresenterGroupOutcomeDefinition,
    type PresenterGroupsDefinition,
    type PresenterGroupTableBuiltIn
} from "../src/lib/tasks/instructorPresenter"
import { numberValue, percentValue, scalePointsValue } from "../src/lib/tasks/presenterKit"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { PINNED_TASKS, pinnedSnapshotMismatches, regressionAssignedDevices, regressionClass, regressionSnapshots } from "./presenterRegressionFixtures"
import { ALL_LOCALES, loadMerged } from "./helpers/messages"

// v0.17.0 (Batch 3 foundation, Lane G1): the opt-in options of the group
// comparison of a between-subjects task: a fixed axis with bars per
// outcome, the outcome's own empty, scope and direction texts, a table per
// version counted by the server's assignment, a caption line, figure
// columns on the projector, and the decimals and scope line on the students'
// class card. Framing, anchoring and representativeness use none of them
// and stay exactly as they were (pinned snapshots).

const GROUP_TASKS = ["framing", "anchoring", "representativeness"]

test("framing, anchoring and representativeness keep their snapshots (pinned), the group comparison and the class card included", () => {
    assert.deepEqual(pinnedSnapshotMismatches(GROUP_TASKS), [])
    // and every other pinned task as well
    assert.deepEqual(pinnedSnapshotMismatches(PINNED_TASKS), [])
    for (const task of GROUP_TASKS) {
        const parts = regressionSnapshots(task)
        for (const key of ["groups", "groupsLaptop", "groupsPhone", "groupsOneSided", "groupsSmall", "groupsNone"]) {
            const groups = parts[key] as Record<string, unknown> & { outcomes: Array<Record<string, unknown> & { plot: Record<string, unknown> }> }
            assert.ok(groups, `${task}.${key}`)
            for (const option of ["captionKey", "projectorFigures", "table"]) assert.equal(option in groups, false, `${task}.${key}.${option}`)
            for (const outcome of groups.outcomes) {
                for (const option of ["emptyKey", "scopeKey", "directionKeys"]) assert.equal(option in outcome, false, `${task}.${key}.${String(outcome.id)}.${option}`)
                assert.equal("range" in outcome.plot, false, `${task}.${key} plot range`)
                assert.equal("bars" in outcome.plot, false, `${task}.${key} plot bars`)
                assert.ok(outcome.plot.domain === "percent" || outcome.plot.domain === "tight", `${task}.${key} domain`)
            }
        }
        for (const key of ["classCard", "classCardSmall"]) {
            const card = parts[key] as { groups: { outcomes: Array<Record<string, unknown>> } }
            for (const outcome of card.groups.outcomes) {
                assert.equal("decimals" in outcome, false, `${task}.${key} decimals`)
                assert.equal("scopeKey" in outcome, false, `${task}.${key} scopeKey`)
            }
        }
    }
})

test("the regression classes are the server's: twelve per version, laptops and phones in turn, the last run left out, four devices without a summary", () => {
    for (const task of GROUP_TASKS) {
        const rows = regressionClass(task)
        assert.equal(rows.length, 24, task)
        assert.equal(rows.filter((row) => row.excluded).length, 1, task)
        const groups = regressionSnapshots(task).groups as { groups: Array<{ id: string; counts: { assigned: number; started: number; completed: number } }> }
        for (const group of groups.groups) {
            assert.equal(group.counts.assigned, 14, `${task}.${group.id}`)
            assert.equal(group.counts.started, 13, `${task}.${group.id}`)
            assert.equal(group.counts.completed, 12, `${task}.${group.id}`)
        }
        const devices = regressionAssignedDevices(task)
        assert.equal(devices.length, 28, task)
        assert.deepEqual(devices.slice(24).map((device) => [device.started, device.deviceClass]), [[true, "laptop"], [true, "laptop"], [false, "phone"], [false, "phone"]], task)
    }
})

// --- a between-subjects definition with every option ---------------------------------------

const TABLE_BUILT_INS: PresenterGroupTableBuiltIn[] = ["assigned", "excluded", "started", "startedNotCompleted", "completed"]

function definition(overrides: Partial<PresenterGroupsDefinition> = {}): PresenterGroupsDefinition {
    return {
        factorKey: "arm",
        levels: [
            { id: "three", label: "Three examples" },
            { id: "eight", label: "Eight examples" }
        ],
        differenceBetween: ["eight", "three"],
        outcomes: [
            {
                id: "self",
                label: "Self-rating",
                value: scalePointsValue(),
                getValue: (summary) => (typeof summary.self === "number" ? summary.self : null),
                statistic: "mean",
                difference: { label: "Three minus eight", value: scalePointsValue({ signed: true }) },
                plot: { domain: "scale", range: { min: 1, max: 7 }, bars: true },
                emptyKey: "test.empty.self",
                scopeKey: "test.scope.self",
                directionKeys: { positive: "test.self.positive", zero: "test.self.zero", negative: "test.self.negative", always: "test.self.always" }
            },
            {
                id: "ease",
                label: "Ease",
                value: numberValue({ decimals: 2 }),
                getValue: (summary) => (typeof summary.ease === "number" ? summary.ease : null),
                statistic: "mean",
                difference: { label: "Three minus eight", value: numberValue({ decimals: 2, signed: true }) },
                plot: { domain: "fixed", range: { min: 1, max: 7 } }
            }
        ],
        directionKeys: { positive: "test.positive", zero: "test.zero", negative: "test.negative", always: "test.always" },
        table: {
            title: "Process per arm",
            titleKey: "test.table.title",
            descriptionKey: "test.table.description",
            builtIn: TABLE_BUILT_INS,
            rows: [
                { id: "filled", label: "Examples entered", statistic: "mean", getValue: (summary) => (typeof summary.filled === "number" ? summary.filled : null) },
                { id: "quota", label: "Quota reached", statistic: "share", getValue: (summary) => (typeof summary.quota === "boolean" ? summary.quota : null) },
                { id: "timeUp", label: "Time ran out", statistic: "count", getValue: (summary) => summary.reason === "timeUp" },
                { id: "eightOnly", label: "Only the eight arm", statistic: "count", levels: ["eight"], getValue: (summary) => summary.reason === "nothingMore" },
                { id: "anyRun", label: "Runs (with the left-out ones)", statistic: "count", includeExcluded: true, value: numberValue({ decimals: 0 }), getValue: () => true }
            ]
        },
        captionKey: "test.caption",
        projectorFigures: true,
        ...overrides
    }
}

// rows by the SERVER's assignment: the summary's own arm field is never read
function row(arm: string | null, summary: Record<string, unknown>, excluded = false): GroupRow {
    return { summary: { arm: arm === "three" ? "eight" : "three", ...summary }, assignment: arm === null ? null : { arm }, excluded }
}

const ROWS: GroupRow[] = [
    row("three", { self: 5, ease: 6, filled: 3, quota: true, reason: "allFilled" }),
    row("three", { self: 6, ease: 5, filled: 2, quota: false, reason: "timeUp" }),
    row("three", { self: 4, ease: null, filled: 3, quota: true, reason: "allFilled" }),
    row("eight", { self: 3, ease: 2, filled: 5, quota: false, reason: "nothingMore" }),
    row("eight", { self: 4, ease: 3, filled: 8, quota: true, reason: "allFilled" }),
    row("eight", { self: null, ease: 4, filled: 1, quota: null, reason: "timeUp" }),
    // left out (after the reveal): counts only for the built-in "excluded" and the includeExcluded row
    row("eight", { self: 7, ease: 7, filled: 8, quota: true, reason: "allFilled" }, true),
    // no assignment: no version, in no row
    row(null, { self: 1, ease: 1, filled: 0, quota: false, reason: "timeUp" })
]

const ASSIGNED: AssignedDevice[] = [
    ...["three", "three", "three", "three"].map((arm, index) => ({ assignment: { arm }, started: index < 4 })),
    ...["eight", "eight", "eight", "eight", "eight"].map((arm, index) => ({ assignment: { arm }, started: index < 4 }))
]

test("an outcome's fixed axis: the domain and range it asks for, bars, whole ticks on a scale of whole steps; the values keep their decimals", () => {
    const groups = buildGroupComparisonForDefinition(definition(), ROWS, ASSIGNED)
    const [self, ease] = groups.outcomes
    assert.equal(self.plot.domain, "scale")
    assert.deepEqual(self.plot.range, { min: 1, max: 7 })
    assert.equal(self.plot.bars, true)
    // the axis of a 1-7 scale reads 1 ... 7, the means keep two decimals
    assert.equal(self.plot.value.decimals, 0)
    assert.equal(self.plot.series[0].value.decimals, 2)
    assert.equal(self.value.decimals, 2)
    // a fixed range: five even ticks (1, 2.5, 4, ...), the outcome's own decimals
    assert.equal(ease.plot.domain, "fixed")
    assert.deepEqual(ease.plot.range, { min: 1, max: 7 })
    assert.equal(ease.plot.bars, undefined)
    assert.equal(ease.plot.value.decimals, 2)
    // without the option: the axis follows the data, as before
    const plain = buildGroupComparisonForDefinition(definition({ outcomes: [{ ...definition().outcomes[1], plot: undefined }] }), ROWS, ASSIGNED)
    assert.equal(plain.outcomes[0].plot.domain, "tight")
    assert.equal("range" in plain.outcomes[0].plot, false)
    assert.equal("bars" in plain.outcomes[0].plot, false)
    // a scale of more than ten steps keeps the outcome's decimals on its axis
    const wide = buildGroupComparisonForDefinition(definition({ outcomes: [{ ...definition().outcomes[0], plot: { domain: "scale", range: { min: 0, max: 100 } } }] }), ROWS, ASSIGNED)
    assert.equal(wide.outcomes[0].plot.value.decimals, 2)
})

test("the means and Welch's interval per outcome, each with its own denominator; the outcome's texts travel with it", () => {
    const groups = buildGroupComparisonForDefinition(definition(), ROWS, ASSIGNED)
    const [self, ease] = groups.outcomes
    // self: three 5, 6, 4 (mean 5), eight 3, 4 (mean 3.5); difference three minus eight
    assert.deepEqual(self.groups.map((group) => [group.id, group.evaluable, group.metric?.mean]), [["three", 3, 5], ["eight", 2, 3.5]])
    assert.equal(self.difference.estimate, 1.5)
    assert.ok(self.difference.ciLow !== null && self.difference.ciHigh !== null && self.difference.ciLow < 1.5 && self.difference.ciHigh > 1.5)
    // ease: three 6, 5 (one skipped), eight 2, 3, 4
    assert.deepEqual(ease.groups.map((group) => [group.id, group.evaluable]), [["three", 2], ["eight", 3]])
    assert.equal(self.emptyKey, "test.empty.self")
    assert.equal(self.scopeKey, "test.scope.self")
    assert.deepEqual(self.directionKeys, { positive: "test.self.positive", zero: "test.self.zero", negative: "test.self.negative", always: "test.self.always" })
    // the second outcome has none of its own: the definition's direction sentences apply
    assert.equal("emptyKey" in ease, false)
    assert.equal("scopeKey" in ease, false)
    assert.equal("directionKeys" in ease, false)
    assert.equal(groups.directionKeys?.positive, "test.positive")
    assert.equal(groups.captionKey, "test.caption")
    assert.equal(groups.projectorFigures, true)
    // the small groups (one to four answers) as before
    assert.equal(self.smallGroups, true)
})

test("a version without an evaluable answer: no difference, the outcome's empty text, the present version's values kept", () => {
    const median: PresenterGroupsDefinition = definition({
        outcomes: [{
            id: "price",
            label: "Stated price",
            value: numberValue({ decimals: 2, grouping: true, unitLabel: "€" }),
            getValue: (summary) => (typeof summary.price === "number" ? summary.price : null),
            statistic: "median",
            difference: { label: "Selling minus buying", value: numberValue({ decimals: 2, grouping: true, unitLabel: "€", signed: true }) },
            emptyKey: "test.empty.price",
            scopeKey: "test.scope.price"
        }],
        projectorFigures: undefined
    })
    const rows = [row("three", { price: 7.5 }), row("three", { price: 0 }), row("three", { price: 12.25 }), row("eight", { price: null })]
    const groups = buildGroupComparisonForDefinition(median, rows, ASSIGNED)
    const outcome = groups.outcomes[0]
    assert.equal(outcome.difference.estimate, null)
    assert.equal(outcome.emptyGroup, true)
    assert.equal(outcome.emptyKey, "test.empty.price")
    assert.equal(outcome.scopeKey, "test.scope.price")
    // the median of 0, 7.5 and 12.25; 0 is a valid price
    assert.equal(outcome.groups[0].metric?.mean, 7.5)
    assert.deepEqual(outcome.groups[0].values, [7.5, 0, 12.25])
    assert.deepEqual(outcome.groups[1].values, [])
    assert.equal("projectorFigures" in groups, false)
    // equal medians: a real difference of 0
    const equal = buildGroupComparisonForDefinition(median, [row("three", { price: 5 }), row("eight", { price: 5 })], ASSIGNED)
    assert.equal(equal.outcomes[0].difference.estimate, 0)
})

test("the table per version: counted by the server's assignment, built-in flow rows first and the left-out runs last", () => {
    const groups = buildGroupComparisonForDefinition(definition(), ROWS, ASSIGNED)
    const table = groups.table
    assert.ok(table)
    assert.equal(table.title, "Process per arm")
    assert.equal(table.titleKey, "test.table.title")
    assert.equal(table.descriptionKey, "test.table.description")
    assert.equal("projector" in table, false)
    assert.deepEqual(table.rows.map((item) => item.id), ["assigned", "started", "startedNotCompleted", "completed", "filled", "quota", "timeUp", "eightOnly", "anyRun", "excluded"])
    const cells = (id: string) => Object.fromEntries(Object.entries(table.rows.find((item) => item.id === id)!.cells).map(([level, cell]) => [level, cell === null ? null : [cell.amount, cell.n]]))
    // the group counts: assigned 4 / 5, started 4 / 4, finished (received) 3 / 4, started without finishing 1 / 0
    assert.deepEqual(cells("assigned"), { three: [4, 4], eight: [5, 5] })
    assert.deepEqual(cells("started"), { three: [4, 4], eight: [4, 4] })
    assert.deepEqual(cells("completed"), { three: [3, 3], eight: [4, 4] })
    assert.deepEqual(cells("startedNotCompleted"), { three: [1, 1], eight: [0, 0] })
    assert.deepEqual(cells("excluded"), { three: [0, 0], eight: [1, 1] })
    // the task's rows over the counted runs: a mean, a share of the persons with a value, a count
    assert.deepEqual(cells("filled"), { three: [8 / 3, 3], eight: [14 / 3, 3] })
    assert.deepEqual(cells("quota"), { three: [(100 * 2) / 3, 3], eight: [50, 2] })
    assert.deepEqual(cells("timeUp"), { three: [1, 3], eight: [1, 3] })
    // a row for one version only: "–" (null) for the other
    assert.deepEqual(cells("eightOnly"), { three: null, eight: [1, 3] })
    // with the left-out runs
    assert.deepEqual(cells("anyRun"), { three: [3, 3], eight: [4, 4] })
    // the default value specs, and a row's own
    const spec = (id: string) => table.rows.find((item) => item.id === id)!.value
    assert.deepEqual(spec("assigned"), { format: "count" })
    assert.deepEqual(spec("quota"), { format: "percent", decimals: 0 })
    assert.deepEqual(spec("filled"), { format: "number", decimals: 1 })
    assert.deepEqual(spec("anyRun"), numberValue({ decimals: 0 }))
    // the built-in rows carry their generic message keys
    assert.equal(table.rows[0].labelKey, `${DESIGN_PREFIX}.table.builtIn.assigned`)
    assert.equal(table.rows[0].statistic, "count")
})

test("the table: nobody with a value leaves a share or a mean empty (null), a count at 0; started without finishing never below 0; projector: false travels", () => {
    const groups = buildGroupComparisonForDefinition(definition({ table: { ...definition().table!, projector: false } }), [row("three", { filled: null, quota: null, reason: null })], [{ assignment: { arm: "three" }, started: false }])
    const table = groups.table!
    const cell = (id: string, level: string) => table.rows.find((item) => item.id === id)!.cells[level]
    assert.deepEqual(cell("filled", "three"), { amount: null, n: 0 })
    assert.deepEqual(cell("quota", "eight"), { amount: null, n: 0 })
    assert.deepEqual(cell("timeUp", "three"), { amount: 0, n: 1 })
    // a summary from a device that never pinged "started": finished 1, started 0
    assert.deepEqual(cell("startedNotCompleted", "three"), { amount: 0, n: 0 })
    assert.equal(table.projector, false)
    // only the rows the task names, without built-ins
    const bare = buildGroupComparisonForDefinition(definition({ table: { title: "", rows: [definition().table!.rows[2]] } }), ROWS, ASSIGNED)
    assert.deepEqual(bare.table?.rows.map((item) => item.id), ["timeUp"])
})

test("the device groups get the table from the same builder (the server filters the rows and devices by class)", () => {
    const laptopRows = [ROWS[0], ROWS[3]]
    const groups = buildGroupComparisonForDefinition(definition(), laptopRows, [ASSIGNED[0], ASSIGNED[4]])
    const table = groups.table!
    assert.deepEqual(table.rows.find((item) => item.id === "completed")!.cells, { three: { amount: 1, n: 1 }, eight: { amount: 1, n: 1 } })
    assert.deepEqual(table.rows.find((item) => item.id === "filled")!.cells, { three: { amount: 3, n: 1 }, eight: { amount: 5, n: 1 } })
})

test("the class card: the scope line and the decimals of a number value that asks for them (euro cents); shares and whole numbers as before", () => {
    const withPrice: PresenterGroupsDefinition = definition({
        outcomes: [
            {
                id: "price",
                label: "Stated price",
                value: numberValue({ decimals: 2, grouping: true, unitLabel: "€" }),
                getValue: (summary) => (typeof summary.price === "number" ? summary.price : null),
                statistic: "median",
                difference: { label: "Selling minus buying", value: numberValue({ decimals: 2, signed: true }) },
                scopeKey: "test.scope.price"
            },
            { id: "share", label: "Share", value: percentValue({ decimals: 1 }), getValue: (summary) => (typeof summary.share === "number" ? summary.share : null), statistic: "proportion", difference: { label: "Difference", value: percentValue({ signed: true }) } },
            { id: "whole", label: "Whole", value: numberValue({ decimals: 0 }), getValue: (summary) => (typeof summary.whole === "number" ? summary.whole : null), statistic: "median", difference: { label: "Difference", value: numberValue({ signed: true }) } }
        ]
    })
    const rows = Array.from({ length: 10 }, (_, index) => row(index % 2 === 0 ? "three" : "eight", { price: 7.5 + index, share: index % 3 === 0 ? 100 : 0, whole: index }))
    const card = buildGroupedClassResultsSnapshot(buildGroupComparisonForDefinition(withPrice, rows, ASSIGNED), rows.length)
    const [price, share, whole] = card.groups!.outcomes
    assert.equal(price.decimals, 2)
    assert.equal(price.scopeKey, "test.scope.price")
    assert.equal(price.unit, "€")
    assert.equal(price.values.three.value, 11.5)
    assert.equal("decimals" in share, false)
    assert.equal("decimals" in whole, false)
    assert.equal("scopeKey" in whole, false)
})

test("the generic table and built-in row texts exist in both message files", () => {
    for (const locale of ALL_LOCALES) {
        const messages = loadMerged(locale)
        const table = messages.pages.instructorSession.design.table
        for (const key of ["title", "notApplicable", "tooFew"]) assert.equal(typeof table[key], "string", `${locale} design.table.${key}`)
        assert.match(table.tooFew, /\{min\}/)
        for (const id of TABLE_BUILT_INS) assert.equal(typeof table.builtIn[id], "string", `${locale} design.table.builtIn.${id}`)
    }
})

test("an existing task without the options: the builder's output has none of the new keys", () => {
    const assigned: AssignedDevice[] = [{ assignment: { frame: "gain", optionOrder: "SR" }, started: true }]
    const groups = buildGroupComparison("framing", [{ summary: { riskyPct: 100 }, assignment: { frame: "gain", optionOrder: "SR" }, excluded: false }], assigned)!
    assert.equal("table" in groups, false)
    assert.equal("captionKey" in groups, false)
    assert.equal(groups.outcomes[0].plot.domain, "percent")
    assert.equal(groups.outcomes[0].plot.value.decimals, 0)
})

// --- v0.20.0 (Batch 6 Lane G, piece G): the minimum per version (minEvaluable) --------------

// one outcome compared between the versions, with its own empty text; the
// difference is three minus eight (differenceBetween ["eight", "three"])
function minimumDefinition(minEvaluable?: number, statistic: PresenterGroupOutcomeDefinition["statistic"] = "proportion"): PresenterGroupsDefinition {
    return definition({
        outcomes: [{
            id: "noticed",
            label: "Noticed",
            value: statistic === "proportion" ? percentValue({ decimals: 0 }) : numberValue({ decimals: 1 }),
            getValue: (summary) => (typeof summary.noticed === "number" ? summary.noticed : null),
            statistic,
            difference: { label: "Three minus eight", value: statistic === "proportion" ? percentValue({ signed: true, decimals: 0 }) : numberValue({ decimals: 1, signed: true }) },
            emptyKey: "test.empty.noticed",
            ...(minEvaluable === undefined ? {} : { minEvaluable })
        }],
        table: undefined,
        captionKey: undefined,
        projectorFigures: undefined
    })
}

// a version's persons with these values (a share: 100 noticed, 0 not)
function versionRows(arm: string, values: number[]): GroupRow[] {
    return values.map((noticed) => row(arm, { noticed }))
}

const shares = (hits: number, n: number) => Array.from({ length: n }, (_, index) => (index < hits ? 100 : 0))

test("minEvaluable: 8 of 9 against 0 of 1 gives no difference with a minimum of 2 (the outcome's empty text, both versions' values kept); without it the difference rests on the one person", () => {
    const rows = [...versionRows("three", shares(8, 9)), ...versionRows("eight", shares(0, 1))]
    // without a minimum (as before): +88.9 [+56.5; +98.0], the interval of the 8 of 9 alone: the
    // one person's version has a point interval (with its Wilson interval it would be [+3.2; +98.0])
    const before = buildGroupComparisonForDefinition(minimumDefinition(), rows, ASSIGNED)
    const today = before.outcomes[0]
    assert.ok(Math.abs(today.difference.estimate! - 800 / 9) < 1e-9)
    assert.deepEqual([today.difference.ciLow!, today.difference.ciHigh!].map((bound) => Number(bound.toFixed(1))), [56.5, 98])
    assert.deepEqual([today.groups[1].metric!.ciLow, today.groups[1].metric!.ciHigh], [0, 0])
    assert.equal(today.emptyGroup, false)
    // a minimum of 2: no difference and no interval, a version counts as empty
    const groups = buildGroupComparisonForDefinition(minimumDefinition(2), rows, ASSIGNED)
    const outcome = groups.outcomes[0]
    assert.deepEqual([outcome.difference.estimate, outcome.difference.ciLow, outcome.difference.ciHigh], [null, null, null])
    assert.equal(outcome.emptyGroup, true)
    assert.equal(groups.emptyGroup, true)
    // the dashboard, the device columns and the projector then show the
    // outcome's own empty text and "–", keep the figure of both versions
    // and give no direction sentence (no difference to read it from)
    assert.equal(outcome.emptyKey, "test.empty.noticed")
    assert.deepEqual(outcome.groups.map((group) => [group.id, group.evaluable, group.missing]), [["three", 9, 0], ["eight", 1, 0]])
    assert.deepEqual(outcome.groups, today.groups)
    assert.deepEqual(outcome.plot, today.plot)
    assert.deepEqual(groups.groups, before.groups)
    assert.equal(outcome.smallGroups, true)
    // the rest of the outcome is as without a minimum, and the option leaves no key of its own
    assert.deepEqual({ ...outcome, difference: null, emptyGroup: null }, { ...today, difference: null, emptyGroup: null })
    assert.equal(JSON.stringify(groups).includes("minEvaluable"), false)
    // two persons are enough: 8 of 9 against 0 of 2, Newcombe's interval from both Wilson intervals
    const two = buildGroupComparisonForDefinition(minimumDefinition(2), [...versionRows("three", shares(8, 9)), ...versionRows("eight", shares(0, 2))], ASSIGNED).outcomes[0]
    assert.ok(Math.abs(two.difference.estimate! - 800 / 9) < 1e-9)
    assert.deepEqual([Math.round(two.difference.ciLow!), Math.round(two.difference.ciHigh!)], [16, 98])
    assert.equal(two.emptyGroup, false)
})

test("minEvaluable: below it in any version, either one or both, for shares, means and medians; a version without answers stays empty as before", () => {
    const open = (definitionOf: PresenterGroupsDefinition, three: number[], eight: number[]) => {
        const outcome = buildGroupComparisonForDefinition(definitionOf, [...versionRows("three", three), ...versionRows("eight", eight)], ASSIGNED).outcomes[0]
        return { estimate: outcome.difference.estimate, ciLow: outcome.difference.ciLow, emptyGroup: outcome.emptyGroup }
    }
    // a share: the subtrahend's version, the minuend's version, both
    assert.deepEqual(open(minimumDefinition(3), shares(2, 2), shares(1, 5)), { estimate: null, ciLow: null, emptyGroup: true })
    assert.deepEqual(open(minimumDefinition(3), shares(1, 5), shares(2, 2)), { estimate: null, ciLow: null, emptyGroup: true })
    assert.deepEqual(open(minimumDefinition(3), shares(1, 2), shares(2, 2)), { estimate: null, ciLow: null, emptyGroup: true })
    assert.equal(open(minimumDefinition(3), shares(1, 3), shares(2, 3)).estimate! < 0, true)
    // a mean: Welch's interval only from the minimum on
    assert.deepEqual(open(minimumDefinition(3, "mean"), [4, 5], [1, 2, 3, 4, 5]), { estimate: null, ciLow: null, emptyGroup: true })
    const mean = open(minimumDefinition(3, "mean"), [4, 5, 6], [1, 2, 3, 4, 5])
    assert.equal(mean.estimate, 2)
    assert.ok(mean.ciLow !== null && mean.ciLow < 2)
    assert.equal(mean.emptyGroup, false)
    // a median: the difference of the medians only from the minimum on (no interval in either case)
    assert.deepEqual(open(minimumDefinition(2, "median"), [7], [1, 2, 3]), { estimate: null, ciLow: null, emptyGroup: true })
    assert.deepEqual(open(minimumDefinition(2, "median"), [7, 9], [1, 2, 3]), { estimate: 6, ciLow: null, emptyGroup: false })
    // a version without answers: empty as before, with or without a minimum
    assert.deepEqual(open(minimumDefinition(2), shares(3, 4), []), { estimate: null, ciLow: null, emptyGroup: true })
    assert.deepEqual(open(minimumDefinition(), shares(3, 4), []), { estimate: null, ciLow: null, emptyGroup: true })
})

test("minEvaluable: 1, absent, below 1 or not finite change nothing; a fraction counts as the next whole number", () => {
    const cases: Array<[number[], number[]]> = [[shares(8, 9), shares(0, 1)], [shares(1, 1), shares(0, 1)], [shares(3, 4), []], [[], []], [shares(2, 5), shares(4, 6)]]
    for (const [three, eight] of cases) {
        const rows = [...versionRows("three", three), ...versionRows("eight", eight)]
        const plain = buildGroupComparisonForDefinition(minimumDefinition(), rows, ASSIGNED)
        for (const minimum of [1, 0, -2, 0.5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
            assert.deepEqual(buildGroupComparisonForDefinition(minimumDefinition(minimum), rows, ASSIGNED), plain, `${minimum} with ${three.length} and ${eight.length}`)
        }
    }
    // 1.5 is 2: one person in a version leaves the difference open, two do not
    assert.equal(buildGroupComparisonForDefinition(minimumDefinition(1.5), [...versionRows("three", shares(1, 2)), ...versionRows("eight", shares(0, 1))], ASSIGNED).outcomes[0].difference.estimate, null)
    assert.equal(buildGroupComparisonForDefinition(minimumDefinition(1.5), [...versionRows("three", shares(1, 2)), ...versionRows("eight", shares(0, 2))], ASSIGNED).outcomes[0].difference.estimate, 50)
})

test("minEvaluable: the existing between-subjects tasks set none, so their comparisons stay as they were; a task that sets one gives the outcome its own empty text", () => {
    const withGroups = Object.keys(taskDefinitions).filter((task) => getPresenterDefinition(task)?.groups)
    for (const task of ["framing", "anchoring", "representativeness", "ease_of_retrieval", "endowment_hypothetical"]) {
        assert.ok(withGroups.includes(task), task)
        for (const outcome of getPresenterDefinition(task)!.groups!.outcomes) assert.equal(outcome.minEvaluable, undefined, `${task}.${outcome.id}`)
    }
    // the platform's own texts speak of a version without answers
    for (const task of withGroups) {
        for (const outcome of getPresenterDefinition(task)!.groups!.outcomes) {
            if (typeof outcome.minEvaluable === "number" && outcome.minEvaluable > 1) assert.ok(outcome.emptyKey, `${task}.${outcome.id}: minEvaluable without emptyKey`)
        }
    }
    // the pinned group comparisons (framing, anchoring, representativeness) are unchanged
    assert.deepEqual(pinnedSnapshotMismatches(GROUP_TASKS), [])
})
