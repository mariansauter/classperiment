import assert from "node:assert/strict"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { buildGroupedClassResultsSnapshot } from "../src/lib/classResults"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { buildGroupComparison, buildInstructorPresenterData, buildPairedContrast, formatPresenterNumber, groupDirectionKey, type AssignedDevice, type GroupRow } from "../src/lib/tasks/instructorPresenter"
import { computeRepresentativenessSummary, type RepresentativenessRecord } from "../src/lib/tasks/representativenessLogic"
import { BASE_RATES, baseRateText, casesInOrder, getRepresentativenessMaterial, parsePercent, REPRESENTATIVENESS_ITEM_ORDERS } from "../src/lib/tasks/representativenessMaterials"
import { estimateTaskDurationMs, getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"

// v0.22.0 (Batch 7, B2): the material languages come from the material
// registry (de, en today), so a new language is checked here automatically
const MATERIAL_LANGUAGES = materialLanguagesOf("representativeness") as readonly ("de" | "en")[]

// v0.14.2: representativeness, two conjunction cases over everyone and two base-rate cases between the groups

function conjunction(item: "K1" | "K2", position: number, answer: "E" | "K" | "equal" | null, statementOrder: "EK" | "KE" = "EK"): RepresentativenessRecord {
    return { kind: "conjunction", item, position, statementOrder, answer, rtMs: 20000, language: "en", materialVersion: "1", timestampIso: "2026-10-13T10:00:00.000Z" }
}

function baseRate(item: "B1" | "B2", position: number, group: "low" | "high", percent: number | null): RepresentativenessRecord {
    return { kind: "baseRate", item, position, baseRateGroup: group, baseRate: BASE_RATES[group], percent, rtMs: 30000, language: "en", materialVersion: "1", timestampIso: "2026-10-13T10:00:00.000Z" }
}

test("a typed probability is a whole number from 0 to 100", () => {
    assert.equal(parsePercent("0"), 0)
    assert.equal(parsePercent(" 70 "), 70)
    assert.equal(parsePercent("100"), 100)
    for (const bad of ["101", "-1", "7.5", "70%", "abc", "", "1e2"]) assert.equal(parsePercent(bad), null, bad)
})

test("the summary: answers, violations, shares, deviations and counts", () => {
    const records = [conjunction("K2", 1, "K", "KE"), conjunction("K1", 2, "equal"), baseRate("B2", 3, "high", 55), baseRate("B1", 4, "high", null)]
    const summary = computeRepresentativenessSummary(records)
    assert.equal(summary.baseRateGroup, "high")
    assert.equal(summary.itemOrder, "K2K1B2B1")
    assert.equal(summary.k1Order, "EK")
    assert.equal(summary.k2Order, "KE")
    assert.equal(summary.k1Answer, "equal")
    assert.equal(summary.k2Answer, "K")
    assert.equal(summary.k1ViolationPct, 0)
    assert.equal(summary.k2ViolationPct, 100)
    assert.equal(summary.k1EqualPct, 100)
    assert.equal(summary.k2EqualPct, 0)
    assert.equal(summary.b1Percent, null)
    assert.equal(summary.b2Percent, 55)
    assert.equal(summary.b1BaseRate, 70)
    assert.equal(summary.b2DeviationPts, 15)
    assert.equal(summary.b1DeviationPts, null)
    assert.equal(summary.validCount, 3)
    assert.equal(summary.openedCount, 4)
    assert.equal(summary.totalMs, 100000)
    // only the conjunction over the single event is a violation; a skipped case is missing
    const skipped = computeRepresentativenessSummary([conjunction("K1", 1, null), conjunction("K2", 2, "E")])
    assert.equal(skipped.k1Answer, "skipped")
    assert.equal(skipped.k1ViolationPct, null)
    assert.equal(skipped.k2ViolationPct, 0)
    assert.equal(skipped.itemOrder, null)
    assert.equal(skipped.baseRateGroup, null)
    // a probability of 0 is a valid answer
    const zero = computeRepresentativenessSummary([baseRate("B1", 1, "low", 0)])
    assert.equal(zero.b1Percent, 0)
    assert.equal(zero.b1DeviationPts, 30)
    assert.equal(zero.validCount, 1)
})

test("the material: the conjunction part always first, the shares replaced in both languages", () => {
    assert.deepEqual([...REPRESENTATIVENESS_ITEM_ORDERS], ["K1K2B1B2", "K1K2B2B1", "K2K1B1B2", "K2K1B2B1"])
    for (const order of REPRESENTATIVENESS_ITEM_ORDERS) {
        const cases = casesInOrder(order)
        assert.deepEqual(cases.slice(0, 2).sort(), ["K1", "K2"])
        assert.deepEqual(cases.slice(2).sort(), ["B1", "B2"])
    }
    for (const locale of MATERIAL_LANGUAGES) {
        const material = getRepresentativenessMaterial(locale)
        const low = baseRateText(material.baseRate.B1, "low")
        const high = baseRateText(material.baseRate.B1, "high")
        assert.ok(low.includes("30") && low.includes("70") && !low.includes("[Z]") && !low.includes("[O]"))
        assert.ok(high.indexOf("70") < high.indexOf("30"))
        assert.ok(material.conjunction.K1.equal.length > 0 && material.conjunction.K2.nested.length > 0)
    }
})

test("the task is registered as experimental, neutral for students, with the base-rate condition and three balanced orders", () => {
    const definition = taskDefinitions.representativeness
    assert.ok(definition)
    assert.equal(definition.status, "experimental")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.displayName, "Four short judgement questions")
    assert.equal(definition.instructorName, "Representativeness: conjunction and base rates")
    assert.deepEqual(definition.assignmentFor?.({}), {
        condition: { key: "baseRateGroup", levels: ["low", "high"] },
        counterbalance: [
            { key: "itemOrder", levels: ["K1K2B1B2", "K1K2B2B1", "K2K1B1B2", "K2K1B2B1"] },
            { key: "k1Order", levels: ["EK", "KE"] },
            { key: "k2Order", levels: ["EK", "KE"] }
        ]
    })
    const library = taskLibraryInfo.representativeness
    assert.equal(library.categoryId, "judgement_decision")
    for (const text of [definition.displayName, definition.description, library.principle]) {
        assert.doesNotMatch(text, /conjunction|base rate|representativ|heuristic|bias/i, text)
    }
    assert.deepEqual(getTaskDurationLabel("representativeness"), { kind: "minutes", minutes: 3 })
    assert.equal(estimateTaskDurationMs("representativeness"), 174_000)
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "representativeness")
    assert.equal(wish?.status, "built")
    assert.equal(wish?.taskName, "representativeness")
})

function cohort(low: Array<[number | null, number | null]>, high: Array<[number | null, number | null]>, conjunctions: Array<["E" | "K" | "equal" | null, "E" | "K" | "equal" | null]>): { rows: GroupRow[]; assigned: AssignedDevice[] } {
    const rows: GroupRow[] = []
    const assigned: AssignedDevice[] = []
    let index = 0
    const push = (group: "low" | "high", percents: [number | null, number | null]) => {
        const order = REPRESENTATIVENESS_ITEM_ORDERS[index % 4]
        const cases = casesInOrder(order)
        const answers = conjunctions[index % conjunctions.length]
        const records = cases.map((caseId, position) => caseId === "K1"
            ? conjunction("K1", position + 1, answers[0])
            : caseId === "K2"
                ? conjunction("K2", position + 1, answers[1])
                : baseRate(caseId, position + 1, group, percents[caseId === "B1" ? 0 : 1]))
        const assignment = { baseRateGroup: group, itemOrder: order, k1Order: "EK", k2Order: "KE" }
        rows.push({ summary: { ...computeRepresentativenessSummary(records) }, assignment, excluded: false })
        assigned.push({ assignment, started: true })
        index += 1
    }
    for (const percents of low) push("low", percents)
    for (const percents of high) push("high", percents)
    return { rows, assigned }
}

test("group comparison: base-rate means per group with the 40-point reference, the deviation, dots and per-group share lines; the conjunction shares over everyone", () => {
    const { rows, assigned } = cohort(
        [[30, 40], [50, 50], [20, 35], [40, 60], [35, null]],
        [[70, 80], [60, 65], [80, 75], [75, 90], [55, 70]],
        [["K", "E"], ["E", "K"], ["equal", "E"], ["K", "K"], [null, "equal"]]
    )
    const groups = buildGroupComparison("representativeness", rows, assigned)
    assert.ok(groups)
    assert.equal(groups.factorKey, "baseRateGroup")
    assert.deepEqual(groups.outcomes.map((outcome) => outcome.id), ["itemB1", "itemB2"])
    const b1 = groups.outcomes[0]
    assert.equal(b1.statistic, "mean")
    assert.equal(b1.groups.find((group) => group.id === "low")?.metric?.mean, 35)
    assert.equal(b1.groups.find((group) => group.id === "high")?.metric?.mean, 68)
    assert.equal(b1.difference.estimate, 33)
    assert.ok(typeof b1.difference.ciLow === "number" && b1.difference.ciLow < 33 && (b1.difference.ciHigh ?? 0) > 33)
    assert.equal(b1.differenceReference?.value, 40)
    assert.deepEqual(b1.reference?.byGroup, { low: 30, high: 70 })
    assert.deepEqual(b1.groups.find((group) => group.id === "low")?.values, [30, 50, 20, 40, 35])
    // the mean absolute deviation from the share given, per group
    assert.equal(b1.groups.find((group) => group.id === "low")?.secondary, 9)
    assert.equal(b1.groups.find((group) => group.id === "high")?.secondary, 8)
    // B2: one low answer missing
    const b2 = groups.outcomes[1]
    assert.equal(b2.groups.find((group) => group.id === "low")?.evaluable, 4)
    assert.equal(b2.groups.find((group) => group.id === "low")?.missing, 1)
    assert.equal(b2.smallGroups, true)
    assert.ok(groups.cardsFirst?.cardsTitleKey?.endsWith("partOne"))
    assert.ok(groups.directionKeys?.always.endsWith("representativeness.direction.always"))
    // the conjunction part counts everyone: K1 violations 4 of 9 valid (one skipped), K1 equal 2 of 9
    const presenter = buildInstructorPresenterData("representativeness", rows.map((row) => row.summary))
    assert.ok(presenter)
    const k1 = presenter.cards.find((item) => item.id === "k1Violation")
    assert.equal(k1?.metric?.count, 8)
    assert.equal(Math.round((k1?.metric?.mean ?? 0) * 100) / 100, Math.round((4 / 8) * 10000) / 100)
    assert.equal(presenter.cards.find((item) => item.id === "k1Equal")?.metric?.mean, 25)
    assert.equal(presenter.cards.find((item) => item.id === "k2Violation")?.metric?.count, 10)
    assert.equal(buildPairedContrast("representativeness", rows.map((row) => row.summary)), null)
    // the student view
    const snapshot = buildGroupedClassResultsSnapshot(groups, 10)
    assert.equal(snapshot.groups?.outcomes.length, 2)
    assert.equal(snapshot.groups?.outcomes[0].format, "percent")
    assert.deepEqual(snapshot.groups?.outcomes[0].values, { low: { value: 35, count: 5 }, high: { value: 68, count: 5 } })
})

test("a difference that reads 0 pts takes the \"equal\" sentence (v0.17.11), a real difference keeps its direction", () => {
    // B1: low 55, 55, 55, 56, 55 (mean 55.2), high 55 each: a difference of -0.2 reads "0 pts"
    const { rows, assigned } = cohort(
        [[55, 40], [55, 50], [55, 35], [56, 60], [55, 45]],
        [[55, 80], [55, 65], [55, 75], [55, 90], [55, 70]],
        [["K", "E"]]
    )
    const groups = buildGroupComparison("representativeness", rows, assigned)!
    const keys = groups.directionKeys!
    const [b1, b2] = groups.outcomes
    assert.ok(Math.abs(b1.difference.estimate! + 0.2) < 1e-9)
    assert.equal(formatPresenterNumber(b1.difference.estimate!, b1.difference.value), "0")
    assert.equal(groupDirectionKey(keys, b1.difference.estimate!, b1.difference.value), keys.zero)
    assert.ok(keys.zero.endsWith("representativeness.direction.zero"))
    // B2: 46 against 76, a difference of 30 points keeps "higher"
    assert.equal(formatPresenterNumber(b2.difference.estimate!, b2.difference.value), "+30")
    assert.equal(groupDirectionKey(keys, b2.difference.estimate!, b2.difference.value), keys.positive)
})

test("rehearsal: synthetic students answer afresh in their assigned share group, probabilities follow the share partly", () => {
    let state = 5
    const rng = () => {
        state = (state * 1664525 + 1013904223) % 4294967296
        return state / 4294967296
    }
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABC123",
        taskName: "representativeness",
        taskVersion: "1.0",
        clientId: "seed",
        summaryId: "seed-summary",
        summary: { ...computeRepresentativenessSummary([conjunction("K1", 1, "E"), conjunction("K2", 2, "E"), baseRate("B1", 3, "low", 30), baseRate("B2", 4, "low", 30)]) },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 4, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "seed", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-13T10:00:00.000Z"
    }
    const means: Record<string, number[]> = { low: [], high: [] }
    let violations = 0
    for (let index = 0; index < 200; index++) {
        const group = index % 2 === 0 ? "low" : "high"
        const summary = buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, rng, assignment: { baseRateGroup: group, itemOrder: REPRESENTATIVENESS_ITEM_ORDERS[index % 4], k1Order: "EK", k2Order: "KE" } }).summary as Record<string, unknown>
        assert.equal(summary.baseRateGroup, group)
        assert.equal(summary.b1BaseRate, BASE_RATES[group])
        assert.equal(summary.k1Order, "EK")
        if (typeof summary.b1Percent === "number") {
            assert.ok(Number.isInteger(summary.b1Percent) && summary.b1Percent >= 0 && summary.b1Percent <= 100)
            means[group].push(summary.b1Percent)
        }
        if (summary.k1ViolationPct === 100) violations += 1
    }
    const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
    assert.ok(mean(means.high) > mean(means.low) + 10)
    assert.ok(violations > 20)
})
