import assert from "node:assert/strict"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { buildGroupedClassResultsSnapshot } from "../src/lib/classResults"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { computeAnchoringSummary, type AnchoringRecord } from "../src/lib/tasks/anchoringLogic"
import { ANCHORING_FACTS, ANCHORING_ITEM_IDS, ANCHORING_ITEM_ORDERS, comparisonSentence, getAnchoringMaterial, itemsInOrder, parseEstimate } from "../src/lib/tasks/anchoringMaterials"
import { buildGroupComparison, buildInstructorPresenterData, buildPairedContrast, type AssignedDevice, type GroupRow } from "../src/lib/tasks/instructorPresenter"
import { estimateTaskDurationMs, getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.14.1: anchoring, four estimation questions compared between the low and the high anchor group

function record(item: "A" | "B" | "C" | "D", position: number, anchorGroup: "low" | "high", estimate: number | null, comparison: "less" | "more" | null = "less"): AnchoringRecord {
    return {
        kind: "item",
        item,
        position,
        anchorGroup,
        anchor: ANCHORING_FACTS[item].anchors[anchorGroup],
        comparison,
        estimate,
        compareMs: 4000,
        estimateMs: 9000,
        language: "en",
        materialVersion: "1",
        timestampIso: "2026-10-13T10:00:00.000Z"
    }
}

test("a typed estimate is a positive whole number of at most nine digits; spaces are allowed, nothing else", () => {
    assert.equal(parseEstimate("384400"), 384400)
    assert.equal(parseEstimate(" 384 400 "), 384400)
    assert.equal(parseEstimate("999999999"), 999999999)
    assert.equal(parseEstimate("1"), 1)
    for (const bad of ["0", "-5", "384.400", "384,400", "1e5", "abc", "", "1000000000", "12 abc", "3.0"]) {
        assert.equal(parseEstimate(bad), null, bad)
    }
})

test("the summary keeps every item's estimate, comparison and anchor, and counts valid and skipped answers", () => {
    const records = [record("B", 1, "high", 250, "less"), record("C", 2, "high", null, null), record("A", 3, "high", 400000, "more"), record("D", 4, "high", 1700, "more")]
    const summary = computeAnchoringSummary(records)
    assert.equal(summary.anchorGroup, "high")
    assert.equal(summary.itemOrder, "BCAD")
    assert.equal(summary.estimateA, 400000)
    assert.equal(summary.estimateB, 250)
    assert.equal(summary.estimateC, null)
    assert.equal(summary.estimateD, 1700)
    assert.equal(summary.comparisonA, "more")
    assert.equal(summary.comparisonC, "skipped")
    assert.equal(summary.anchorA, 600000)
    assert.equal(summary.anchorC, 2000)
    assert.equal(summary.validCount, 3)
    assert.equal(summary.skippedComparisons, 1)
    assert.equal(summary.openedCount, 4)
    assert.equal(summary.totalMs, 4 * 13000)
    assert.equal(summary.language, "en")
    // an aborted run: the items not reached stay null, the order unknown
    const partial = computeAnchoringSummary([record("A", 1, "low", 300000)])
    assert.equal(partial.itemOrder, null)
    assert.equal(partial.estimateB, null)
    assert.equal(partial.comparisonB, null)
    assert.equal(partial.validCount, 1)
    assert.equal(partial.openedCount, 1)
    assert.equal(computeAnchoringSummary([]).anchorGroup, null)
})

test("the material: four orders, anchors in both languages' sentences, references with sources", () => {
    assert.deepEqual([...ANCHORING_ITEM_ORDERS], ["ABDC", "BCAD", "CDBA", "DACB"])
    for (const order of ANCHORING_ITEM_ORDERS) assert.deepEqual([...itemsInOrder(order)].sort(), ["A", "B", "C", "D"])
    const en = getAnchoringMaterial("en")
    const de = getAnchoringMaterial("de")
    assert.equal(comparisonSentence(en.items.A, 200000, "en"), "Is the mean distance between the Earth and the Moon, measured from centre to centre, smaller or larger than 200,000 kilometres?")
    assert.match(comparisonSentence(de.items.A, 600000, "de"), /600\.000 Kilometer\?$/)
    for (const id of ANCHORING_ITEM_IDS) {
        assert.ok(ANCHORING_FACTS[id].anchors.low < ANCHORING_FACTS[id].reference.value && ANCHORING_FACTS[id].reference.value < ANCHORING_FACTS[id].anchors.high, id)
        assert.match(ANCHORING_FACTS[id].reference.url, /^https:\/\//)
        // 1.1: two answers, as in the original; no "about the same"
        assert.equal(en.items[id].answers.length, 2)
        assert.equal(de.items[id].answers.length, 2)
        assert.ok(!en.items[id].answers.some((answer) => /same|equal/i.test(answer)), id)
        assert.ok(!de.items[id].answers.some((answer) => /gleich/i.test(answer)), id)
        assert.ok(en.items[id].comparison.includes("[N]") && de.items[id].comparison.includes("[N]"))
    }
})

test("the task is registered as experimental, neutral for students, with the anchor condition and the four orders", () => {
    const definition = taskDefinitions.anchoring
    assert.ok(definition)
    assert.equal(definition.status, "experimental")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.displayName, "Four estimation questions")
    assert.equal(definition.instructorName, "Anchoring")
    assert.deepEqual(definition.assignmentFor?.({}), {
        condition: { key: "anchorGroup", levels: ["low", "high"] },
        counterbalance: [{ key: "itemOrder", levels: ["ABDC", "BCAD", "CDBA", "DACB"] }]
    })
    const library = taskLibraryInfo.anchoring
    assert.equal(library.categoryId, "judgement_decision")
    for (const text of [definition.displayName, definition.description, library.principle]) {
        assert.doesNotMatch(text, /anchor|high|low|compar/i, text)
    }
    assert.deepEqual(getTaskDurationLabel("anchoring"), { kind: "minutes", minutes: 2.5 })
    assert.equal(estimateTaskDurationMs("anchoring"), 149_000)
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "anchoring")
    assert.equal(wish?.status, "built")
    assert.equal(wish?.taskName, "anchoring")
})

function cohort(low: Array<[number | null, number | null, number | null, number | null]>, high: Array<[number | null, number | null, number | null, number | null]>): { rows: GroupRow[]; assigned: AssignedDevice[] } {
    const rows: GroupRow[] = []
    const assigned: AssignedDevice[] = []
    let index = 0
    const push = (group: "low" | "high", estimates: [number | null, number | null, number | null, number | null]) => {
        const order = ANCHORING_ITEM_ORDERS[index % 4]
        const items = itemsInOrder(order)
        const records = items.map((item, position) => record(item, position + 1, group, estimates[ANCHORING_ITEM_IDS.indexOf(item)]))
        const assignment = { anchorGroup: group, itemOrder: order }
        rows.push({ summary: { ...computeAnchoringSummary(records) }, assignment, excluded: false })
        assigned.push({ assignment, started: true })
        index += 1
    }
    for (const estimates of low) push("low", estimates)
    for (const estimates of high) push("high", estimates)
    return { rows, assigned }
}

test("group comparison: medians per item, the difference high minus low in the item's unit, missing counts, references and anchors", () => {
    const { rows, assigned } = cohort(
        [[300000, 150, 900, 1000], [250000, 200, 1000, 1200], [350000, null, 1100, 900], [200000, 180, 800, 1100], [400000, 220, 950, 1300]],
        [[500000, 300, 1500, 2000], [550000, 350, 1800, 2200], [450000, 280, 1600, null], [600000, 400, 1700, 2100], [480000, 320, 1400, 1900]]
    )
    const groups = buildGroupComparison("anchoring", rows, assigned)
    assert.ok(groups)
    assert.equal(groups.factorKey, "anchorGroup")
    assert.deepEqual(groups.outcomes.map((outcome) => outcome.id), ["itemA", "itemB", "itemC", "itemD"])
    const moon = groups.outcomes[0]
    assert.equal(moon.statistic, "median")
    assert.equal(moon.groups.find((group) => group.id === "low")?.metric?.mean, 300000)
    assert.equal(moon.groups.find((group) => group.id === "high")?.metric?.mean, 500000)
    assert.equal(moon.difference.estimate, 200000)
    assert.equal(moon.difference.ciLow, null)
    assert.equal(moon.difference.minuend, "high")
    assert.equal(moon.reference?.value, 384400)
    assert.deepEqual(moon.shown?.byGroup, { low: 200000, high: 600000 })
    assert.deepEqual(moon.groups.find((group) => group.id === "low")?.values, [300000, 250000, 350000, 200000, 400000])
    // Venus: one low estimate missing, the median of the four remaining
    const venus = groups.outcomes[1]
    assert.equal(venus.groups.find((group) => group.id === "low")?.evaluable, 4)
    assert.equal(venus.groups.find((group) => group.id === "low")?.missing, 1)
    assert.equal(venus.groups.find((group) => group.id === "low")?.metric?.mean, 190)
    assert.equal(venus.difference.estimate, 320 - 190)
    assert.equal(venus.smallGroups, true)
    // the Eiffel Tower: a missing high estimate
    const eiffel = groups.outcomes[3]
    assert.equal(eiffel.groups.find((group) => group.id === "high")?.missing, 1)
    // the counts per group: all valid, partly, none
    const low = groups.groups.find((group) => group.id === "low")!
    assert.deepEqual(low.counts, { assigned: 5, started: 5, completed: 5, evaluable: 5, complete: 4, partial: 1, noneValid: 0 })
    // the cells: the four orders within each group
    assert.equal(moon.cells?.length, 8)
    assert.equal(moon.cells?.reduce((sum, cell) => sum + cell.evaluable, 0), 10)
    assert.ok(groups.directionKeys?.always.endsWith("anchoring.direction.always"))
    // an empty group on one item leaves that item's difference empty, the others stand
    const sparse = buildGroupComparison("anchoring", cohort([[300000, 150, 900, 1000]], [[null, 300, 1500, 2000]]).rows, cohort([[300000, 150, 900, 1000]], [[null, 300, 1500, 2000]]).assigned)!
    assert.equal(sparse.outcomes[0].difference.estimate, null)
    assert.equal(sparse.outcomes[0].emptyGroup, true)
    assert.equal(sparse.outcomes[1].difference.estimate, 150)
    assert.equal(sparse.emptyGroup, true)
    // a difference of zero is a valid result
    const same = cohort([[384400, 243, 1280, 1665]], [[384400, 243, 1280, 1665]])
    assert.equal(buildGroupComparison("anchoring", same.rows, same.assigned)?.outcomes[2].difference.estimate, 0)
})

test("the generic presenter, the paired panel and the student view of the class result", () => {
    const { rows, assigned } = cohort(
        [[300000, 150, 900, 1000], [250000, 200, 1000, 1200], [350000, null, 1100, 900], [200000, 180, 800, 1100], [400000, 220, 950, 1300]],
        [[500000, 300, 1500, 2000], [550000, 350, 1800, 2200], [450000, 280, 1600, null], [600000, 400, 1700, 2100], [480000, 320, 1400, 1900]]
    )
    const summaries = rows.map((row) => row.summary)
    const presenter = buildInstructorPresenterData("anchoring", summaries)
    assert.ok(presenter)
    assert.equal(presenter.plot, null)
    assert.equal(presenter.hero.metric?.count, 10)
    assert.equal(presenter.cards.find((item) => item.id === "skippedComparisons")?.metric?.count, 10)
    assert.equal(buildPairedContrast("anchoring", summaries), null)
    const snapshot = buildGroupedClassResultsSnapshot(buildGroupComparison("anchoring", rows, assigned)!, 10)
    assert.equal(snapshot.groups?.outcomes.length, 4)
    assert.equal(snapshot.groups?.outcomes[0].statistic, "median")
    assert.equal(snapshot.groups?.outcomes[0].format, "number")
    assert.equal(snapshot.groups?.outcomes[0].unit, "km")
    assert.deepEqual(snapshot.groups?.outcomes[0].values, { low: { value: 300000, count: 5 }, high: { value: 500000, count: 5 } })
    // Venus: the low group is under the floor
    assert.equal(snapshot.groups?.outcomes[1].values.low.value, null)
    assert.equal(snapshot.groups?.outcomes[1].values.low.count, 4)
})

test("rehearsal: synthetic students estimate afresh in their assigned anchor group, pulled towards the anchors", () => {
    let state = 3
    const rng = () => {
        state = (state * 1664525 + 1013904223) % 4294967296
        return state / 4294967296
    }
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABC123",
        taskName: "anchoring",
        taskVersion: "1.0",
        clientId: "seed",
        summaryId: "seed-summary",
        summary: { ...computeAnchoringSummary(itemsInOrder("ABDC").map((item, position) => record(item, position + 1, "low", ANCHORING_FACTS[item].reference.value))) },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 4, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "seed", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-13T10:00:00.000Z"
    }
    const medians: Record<string, number[]> = { low: [], high: [] }
    for (let index = 0; index < 200; index++) {
        const anchor = index % 2 === 0 ? "low" : "high"
        const summary = buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, rng, assignment: { anchorGroup: anchor, itemOrder: ANCHORING_ITEM_ORDERS[index % 4] } }).summary as Record<string, unknown>
        assert.equal(summary.anchorGroup, anchor)
        assert.equal(summary.anchorA, ANCHORING_FACTS.A.anchors[anchor])
        for (const item of ANCHORING_ITEM_IDS) {
            const estimate = summary[`estimate${item}`]
            assert.ok(estimate === null || (Number.isInteger(estimate) && (estimate as number) >= 1 && (estimate as number) <= 999999999), `${item}: ${estimate}`)
        }
        if (typeof summary.estimateA === "number") medians[anchor].push(summary.estimateA)
    }
    const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]
    assert.ok(median(medians.high) > median(medians.low))
})
