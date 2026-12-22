import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { allocateAssignment, createAssignmentState, getAssignmentDesign, hasCondition } from "../src/lib/assignment"
import { buildGroupedClassResultsSnapshot } from "../src/lib/classResults"
import {
    computeEndowmentSummary,
    endowmentComparablePrice,
    parseEuroAmount,
    reconcileSimulatedEndowmentSummary,
    type EndowmentRecord
} from "../src/lib/tasks/endowmentHypotheticalLogic"
import {
    ENDOWMENT_EXTRA_OPTIONS,
    ENDOWMENT_NOTEBOOK,
    endowmentMaterialVersion,
    formatEndowmentEuros,
    getEndowmentMaterial,
    type EndowmentAwareness,
    type EndowmentResponseType,
    type EndowmentRole
} from "../src/lib/tasks/endowmentHypotheticalMaterials"
import { buildGroupComparison, buildInstructorPresenterData, type AssignedDevice, type GroupRow } from "../src/lib/tasks/instructorPresenter"
import { estimateTaskDurationMs, getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { ENDOWMENT_TASK_VERSION, ENDOWMENT_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.17.10: "An object and its price", the endowment effect with
// hypothetical valuations (entry 30, browser mode only)

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8"))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}

const DESIGN = "pages.instructorSession.design.endowment_hypothetical"

// --- the price field -----------------------------------------------------------------------

test("the price field reads 0 to 1000 euros with at most two decimals and a comma or a point", () => {
    const ok: Array<[string, number]> = [
        ["0", 0], ["0,00", 0], ["12,5", 1250], ["12.50", 1250], ["12,50 €", 1250], ["€ 12.50", 1250], ["12 EUR", 1200], ["7 Euro", 700],
        ["1000", 100_000], ["1000,00", 100_000], ["999.99", 99_999], [" 5 ", 500], ["5,-", 500], ["5.–", 500], ["007", 700], ["0,05", 5],
        ["3 €", 300], [",50", 50], [".5", 50], [",05 €", 5]
    ]
    for (const [raw, cents] of ok) assert.deepEqual(parseEuroAmount(raw), { kind: "ok", cents }, raw)
    for (const raw of ["1000,01", "-1", "-0,50", "-,50", "1500", "1001", "12345678901", "–5"]) assert.deepEqual(parseEuroAmount(raw), { kind: "outOfRange" }, raw)
    for (const raw of ["1.000", "12,345", "abc", "1 000", "12,", ",", ".", ",555", "1,2,3", "€", "5 5", "+5", "1e3", "12.5.0"]) assert.deepEqual(parseEuroAmount(raw), { kind: "format" }, raw)
    for (const raw of ["", "   "]) assert.deepEqual(parseEuroAmount(raw), { kind: "empty" }, JSON.stringify(raw))
})

// --- the summary ------------------------------------------------------------------------------

function run(role: EndowmentRole, options: { check?: [EndowmentRole, EndowmentRole | null]; type?: EndowmentResponseType; cents?: number | null; aware?: EndowmentAwareness; repeat?: boolean; language?: "de" | "en"; invalid?: [number, number] } = {}): EndowmentRecord[] {
    const language = options.language ?? "de"
    const [first, second] = options.check ?? [role, null]
    const passed = second === null ? first === role : second === role
    const records: EndowmentRecord[] = [
        { kind: "role", role, ms: 20000, language, materialVersion: endowmentMaterialVersion(language), repeat: options.repeat === true, timestampIso: "2026-10-20T10:00:00.000Z" },
        { kind: "check", firstAnswer: first, secondAnswer: second, attempts: second === null ? 1 : 2, passed, ms: 6000, timestampIso: "2026-10-20T10:00:20.000Z" }
    ]
    if (!passed) return records
    const type = options.type ?? "amount"
    records.push({ kind: "price", responseType: type, priceCents: type === "amount" ? (options.cents ?? 750) : type === "wouldNotBuy" ? 0 : null, invalidOutOfRange: options.invalid?.[0] ?? 0, invalidFormat: options.invalid?.[1] ?? 0, ms: 15000, timestampIso: "2026-10-20T10:00:40.000Z" })
    records.push({ kind: "aware", answer: options.aware ?? "yes", ms: 3000, timestampIso: "2026-10-20T10:00:45.000Z" })
    return records
}

test("every answer type in both roles: the price in euros only for an amount and for “I would not buy it” (0 €)", () => {
    const amount = computeEndowmentSummary(run("sell", { cents: 1250, invalid: [1, 2] }))
    assert.equal(amount.role, "sell")
    assert.equal(amount.responseType, "amount")
    assert.equal(amount.priceEur, 12.5)
    assert.equal(amount.priceCents, 1250)
    assert.equal(amount.pricedPct, 100)
    assert.equal(amount.comprehensionPassed, true)
    assert.equal(amount.comprehensionAttempts, 1)
    assert.equal(amount.invalidEntries, 3)
    assert.equal(amount.invalidOutOfRange, 1)
    assert.equal(amount.invalidFormat, 2)
    assert.equal(amount.hypotheticalAware, "yes")
    assert.equal(amount.totalMs, 44000)
    assert.equal(amount.language, "de")
    assert.equal(amount.materialVersion, "endowment-notebook-de-1")
    assert.equal(amount.repeat, false)
    assert.equal(amount.qualityExclude, false)
    assert.equal(amount.suspectCount, 0)
    assert.equal(amount.timeoutRate, 0)

    const zero = computeEndowmentSummary(run("buy", { cents: 0 }))
    assert.equal(zero.priceEur, 0, "0 € is a valid price")
    assert.equal(zero.pricedPct, 100)

    const wouldNotBuy = computeEndowmentSummary(run("buy", { type: "wouldNotBuy" }))
    assert.equal(wouldNotBuy.responseType, "wouldNotBuy")
    assert.equal(wouldNotBuy.priceEur, 0)
    assert.equal(endowmentComparablePrice(wouldNotBuy as unknown as Record<string, unknown>), 0)

    for (const [role, type] of [["sell", "above1000"], ["sell", "neverSell"], ["sell", "declined"], ["buy", "above1000"], ["buy", "declined"]] as const) {
        const summary = computeEndowmentSummary(run(role, { type }))
        assert.equal(summary.responseType, type, `${role} ${type}`)
        assert.equal(summary.priceEur, null, `${role} ${type}: never 1000, 0 or an invented price`)
        assert.equal(summary.pricedPct, 0)
        assert.equal(endowmentComparablePrice(summary as unknown as Record<string, unknown>), null)
    }
    // an answer type of the other role never reaches the summary
    assert.equal(computeEndowmentSummary(run("sell", { type: "wouldNotBuy" })).responseType, null)
    assert.equal(computeEndowmentSummary(run("buy", { type: "neverSell" })).responseType, null)
})

test("the role question: a retry passes with two attempts, a second answer that does not match ends without a price", () => {
    const retried = computeEndowmentSummary(run("buy", { check: ["sell", "buy"], cents: 300 }))
    assert.equal(retried.comprehensionPassed, true)
    assert.equal(retried.comprehensionAttempts, 2)
    assert.equal(retried.comprehensionFirstAnswer, "sell")
    assert.equal(retried.comprehensionSecondAnswer, "buy")
    assert.equal(retried.priceEur, 3)

    const failed = computeEndowmentSummary(run("sell", { check: ["buy", "buy"] }))
    assert.equal(failed.comprehensionPassed, false)
    assert.equal(failed.comprehensionAttempts, 2)
    assert.equal(failed.responseType, null)
    assert.equal(failed.priceEur, null)
    assert.equal(failed.hypotheticalAware, null)
    assert.equal(failed.pricedPct, 0)
    // a price record after a failed question would never count
    const forged = [...run("sell", { check: ["buy", "buy"] }), { kind: "price", responseType: "amount", priceCents: 500, invalidOutOfRange: 0, invalidFormat: 0, ms: 1, timestampIso: "" } as EndowmentRecord]
    assert.equal(computeEndowmentSummary(forged).priceEur, null)
})

test("a repeated run keeps its answers, is flagged and left out by the quality rule", () => {
    const summary = computeEndowmentSummary(run("sell", { repeat: true, cents: 900 }))
    assert.equal(summary.repeat, true)
    assert.equal(summary.qualityExclude, true)
    assert.equal(summary.priceEur, 9)
})

test("the summary stays within the ingest limits", () => {
    const summary = computeEndowmentSummary(run("sell", { cents: 1250 }))
    assert.ok(Object.keys(summary).length <= 50, `${Object.keys(summary).length} keys`)
    for (const [key, value] of Object.entries(summary)) {
        assert.ok(value === null || ["number", "string", "boolean"].includes(typeof value), key)
        if (typeof value === "string") assert.ok(value.length <= 400, key)
    }
    for (const key of ["role", "responseType", "priceEur", "comprehensionPassed", "hypotheticalAware", "language", "materialVersion", "repeat"]) assert.ok(key in summary, key)
    assert.equal(ENDOWMENT_TASK_VERSION, "1.0")
})

// --- the class comparison --------------------------------------------------------------------

function summaryOf(role: EndowmentRole, type: EndowmentResponseType | "failed", cents: number | null = null, extra: Partial<Record<string, unknown>> = {}): Record<string, unknown> {
    const records = type === "failed"
        ? run(role, { check: [role === "sell" ? "buy" : "sell", role === "sell" ? "buy" : "sell"] })
        : run(role, { type, cents, language: (extra.language as "de" | "en" | undefined) ?? "de" })
    return { ...computeEndowmentSummary(records), ...extra }
}

// rows by the SERVER's assignment: the summary's own role is ignored
function row(role: EndowmentRole, summary: Record<string, unknown>, excluded = false): GroupRow {
    return { summary: { ...summary, role: role === "sell" ? "buy" : "sell" }, assignment: { role }, excluded }
}

const assigned = (sell: number, buy: number, started = true): AssignedDevice[] => [
    ...Array.from({ length: sell }, () => ({ assignment: { role: "sell" }, started })),
    ...Array.from({ length: buy }, () => ({ assignment: { role: "buy" }, started }))
]

test("the difference is the median WTA minus the median WTP in euros, with 0 € and “would not buy it” in the median and nothing else", () => {
    const rows: GroupRow[] = [
        // selling: 10, 5, 0, 20 → median of four = (5 + 10) / 2 = 7.50
        row("sell", summaryOf("sell", "amount", 1000)),
        row("sell", summaryOf("sell", "amount", 500)),
        row("sell", summaryOf("sell", "amount", 0)),
        row("sell", summaryOf("sell", "amount", 2000)),
        row("sell", summaryOf("sell", "above1000")),
        row("sell", summaryOf("sell", "neverSell")),
        row("sell", summaryOf("sell", "declined")),
        row("sell", summaryOf("sell", "failed")),
        // buying: 3, 0 (would not buy), 4.5 → median of three = 3.00
        row("buy", summaryOf("buy", "amount", 300)),
        row("buy", summaryOf("buy", "wouldNotBuy")),
        row("buy", summaryOf("buy", "amount", 450)),
        row("buy", summaryOf("buy", "above1000")),
        // left out (after the reveal): only in the "excluded" row
        row("buy", summaryOf("buy", "amount", 100_000), true)
    ]
    const groups = buildGroupComparison("endowment_hypothetical", rows, assigned(9, 6))!
    assert.ok(groups)
    const [outcome] = groups.outcomes
    const sell = outcome.groups.find((group) => group.id === "sell")!
    const buy = outcome.groups.find((group) => group.id === "buy")!
    assert.equal(sell.metric?.mean, 7.5)
    assert.equal(sell.evaluable, 4)
    assert.equal(buy.metric?.mean, 3)
    assert.equal(buy.evaluable, 3)
    assert.deepEqual([...(buy.values ?? [])].sort((a, b) => a - b), [0, 3, 4.5])
    assert.equal(outcome.difference.minuend, "sell")
    assert.equal(outcome.difference.subtrahend, "buy")
    assert.equal(outcome.difference.estimate, 4.5)
    assert.equal(outcome.difference.ciLow, null, "medians have no interval")
    assert.equal(outcome.scopeKey, `${DESIGN}.scope`)
    assert.equal(outcome.emptyKey, `${DESIGN}.empty`)
    assert.equal(outcome.missingKey, `${DESIGN}.missing`)
    assert.equal(sell.missing, 4, "above 1000, not for any amount, declined, failed")
    assert.equal(outcome.smallGroups, true, "3 and 4 prices: the small-group line")
    assert.equal(groups.captionKey, `${DESIGN}.caption`)

    // the table: every answer type per role, by the server's assignment
    const table = groups.table!
    const cell = (id: string, level: string) => table.rows.find((item) => item.id === id)!.cells[level]
    assert.deepEqual(table.rows.map((item) => item.id), ["assigned", "startedNotCompleted", "passed", "secondAttempt", "failed", "priced", "wouldNotBuy", "above1000", "neverSell", "declined", "awareYes", "awareNo", "awareNoAnswer", "languageDe", "languageEn", "excluded"])
    // the projector's table: nine rows of the specification's counts; the details stay on the dashboard
    assert.deepEqual(table.rows.filter((item) => item.projector === false).map((item) => item.id), ["passed", "secondAttempt", "awareYes", "awareNo", "awareNoAnswer", "languageDe", "languageEn"])
    assert.deepEqual(table.rows.filter((item) => item.projector !== false).map((item) => item.id), ["assigned", "startedNotCompleted", "failed", "priced", "wouldNotBuy", "above1000", "neverSell", "declined", "excluded"])
    assert.equal(cell("assigned", "sell")?.amount, 9)
    assert.equal(cell("startedNotCompleted", "sell")?.amount, 1)
    assert.equal(cell("passed", "sell")?.amount, 7)
    assert.equal(cell("failed", "sell")?.amount, 1)
    assert.equal(cell("priced", "sell")?.amount, 4)
    assert.equal(cell("priced", "buy")?.amount, 3)
    assert.equal(cell("wouldNotBuy", "buy")?.amount, 1)
    assert.equal(cell("wouldNotBuy", "sell"), null, "– in the selling role")
    assert.equal(cell("neverSell", "sell")?.amount, 1)
    assert.equal(cell("neverSell", "buy"), null, "– in the buying role")
    assert.equal(cell("above1000", "sell")?.amount, 1)
    assert.equal(cell("above1000", "buy")?.amount, 1)
    assert.equal(cell("declined", "sell")?.amount, 1)
    assert.equal(cell("awareYes", "sell")?.amount, 7)
    assert.equal(cell("languageDe", "buy")?.amount, 4)
    assert.equal(cell("excluded", "buy")?.amount, 1)
    assert.equal(cell("excluded", "sell")?.amount, 0)
})

test("odd medians, equal medians give 0 €, a role without a price gives no difference (never 0) and keeps the other role's values", () => {
    const odd = buildGroupComparison("endowment_hypothetical", [
        row("sell", summaryOf("sell", "amount", 800)), row("sell", summaryOf("sell", "amount", 200)), row("sell", summaryOf("sell", "amount", 1500)),
        row("buy", summaryOf("buy", "amount", 400))
    ], assigned(3, 1))!
    assert.equal(odd.outcomes[0].groups[0].metric?.mean, 8)
    assert.equal(odd.outcomes[0].difference.estimate, 4)

    const equal = buildGroupComparison("endowment_hypothetical", [row("sell", summaryOf("sell", "amount", 500)), row("buy", summaryOf("buy", "amount", 500))], assigned(1, 1))!
    assert.equal(equal.outcomes[0].difference.estimate, 0)

    const oneSided = buildGroupComparison("endowment_hypothetical", [
        row("sell", summaryOf("sell", "amount", 600)), row("sell", summaryOf("sell", "neverSell")),
        row("buy", summaryOf("buy", "above1000")), row("buy", summaryOf("buy", "declined"))
    ], assigned(2, 2))!
    const outcome = oneSided.outcomes[0]
    assert.equal(outcome.difference.estimate, null)
    assert.equal(outcome.emptyGroup, true)
    assert.deepEqual(outcome.groups.find((group) => group.id === "sell")?.values, [6])
    assert.equal(outcome.groups.find((group) => group.id === "buy")?.metric, null)

    const none = buildGroupComparison("endowment_hypothetical", [], assigned(0, 0))!
    assert.equal(none.outcomes[0].difference.estimate, null)
})

test("medians in euro cents that are equal give exactly 0 €, never “-0.00 €” (the mean of two middle values is a binary float)", () => {
    // 1.20 and 1.40 average to 1.2999999999999998 in floats; 1.00, 1.30, 1.60 have the median 1.30
    const equal = buildGroupComparison("endowment_hypothetical", [
        row("sell", summaryOf("sell", "amount", 120)), row("sell", summaryOf("sell", "amount", 140)),
        row("buy", summaryOf("buy", "amount", 100)), row("buy", summaryOf("buy", "amount", 130)), row("buy", summaryOf("buy", "amount", 160))
    ], assigned(2, 3))!
    const [outcome] = equal.outcomes
    assert.equal(outcome.groups.find((group) => group.id === "sell")?.metric?.mean, 1.3)
    assert.equal(outcome.groups.find((group) => group.id === "buy")?.metric?.mean, 1.3)
    assert.ok(Object.is(outcome.difference.estimate, 0), String(outcome.difference.estimate))
    for (const [sell, buy] of [[[110, 130], [120]], [[120, 140], [130]], [[1010, 1030], [1020]], [[5, 15], [10]]] as Array<[number[], number[]]>) {
        const groups = buildGroupComparison("endowment_hypothetical", [
            ...sell.map((cents) => row("sell", summaryOf("sell", "amount", cents))),
            ...buy.map((cents) => row("buy", summaryOf("buy", "amount", cents)))
        ], assigned(sell.length, buy.length))!
        assert.ok(Object.is(groups.outcomes[0].difference.estimate, 0), `${sell} / ${buy}: ${groups.outcomes[0].difference.estimate}`)
    }
    // a half cent is rounded with the medians, so the difference matches the two shown medians
    const half = buildGroupComparison("endowment_hypothetical", [
        row("sell", summaryOf("sell", "amount", 125)), row("sell", summaryOf("sell", "amount", 126)), row("buy", summaryOf("buy", "amount", 50))
    ], assigned(2, 1))!
    const sellMedian = half.outcomes[0].groups.find((group) => group.id === "sell")?.metric?.mean ?? NaN
    assert.ok(sellMedian === 1.25 || sellMedian === 1.26, String(sellMedian))
    assert.equal(Math.round((half.outcomes[0].difference.estimate ?? NaN) * 100), Math.round(sellMedian * 100) - 50)
})

test("the students' class card: medians per role from five persons, in euro cents, with the scope line", () => {
    const rows: GroupRow[] = [
        ...[500, 750, 1000, 1200, 800].map((cents) => row("sell", summaryOf("sell", "amount", cents))),
        ...[200, 300, 0, 450].map((cents) => row("buy", summaryOf("buy", "amount", cents)))
    ]
    const snapshot = buildGroupedClassResultsSnapshot(buildGroupComparison("endowment_hypothetical", rows, assigned(5, 4))!, 9)
    const [outcome] = snapshot.groups!.outcomes
    assert.equal(outcome.decimals, 2)
    assert.equal(outcome.scopeKey, `${DESIGN}.scope`)
    assert.equal(outcome.values.sell.value, 8)
    assert.equal(outcome.values.sell.count, 5)
    assert.equal(outcome.values.buy.value, null, "below the floor of five")
    assert.equal(outcome.values.buy.count, 4)
})

test("the methods block counts the runs per language and warns when a session mixes them", () => {
    const germanOnly = buildInstructorPresenterData("endowment_hypothetical", [summaryOf("sell", "amount", 500), summaryOf("buy", "amount", 300)])!
    assert.deepEqual(germanOnly.methods?.warnings, [])
    const mixed = buildInstructorPresenterData("endowment_hypothetical", [summaryOf("sell", "amount", 500), summaryOf("buy", "amount", 300, { language: "en" })], undefined, [summaryOf("buy", "amount", 300, { repeat: true, qualityExclude: true })])!
    assert.deepEqual(mixed.methods?.warnings.map((warning) => warning.id), ["mixedLanguages"])
    const amount = (id: string) => mixed.methods?.rows.find((item) => item.id === id)?.amount
    assert.equal(amount("runsDe"), 1)
    assert.equal(amount("runsEn"), 1)
    assert.equal(amount("repeats"), 1)
})

// --- assignment, definition, duration ----------------------------------------------------------

test("the server assigns the roles in random blocks of two: 20 starts give 10 / 10, 21 give 10 / 11 or 11 / 10", () => {
    const design = getAssignmentDesign(taskDefinitions.endowment_hypothetical, {})
    assert.ok(hasCondition(design))
    assert.deepEqual(design, { condition: { key: "role", levels: ["sell", "buy"] } })
    for (const total of [20, 21]) {
        const state = createAssignmentState(design!)
        const counts: Record<string, number> = { sell: 0, buy: 0 }
        for (let index = 0; index < total; index++) counts[allocateAssignment(design!, state, `client-${index}`).role] += 1
        assert.equal(counts.sell + counts.buy, total)
        assert.ok(Math.abs(counts.sell - counts.buy) <= 1, JSON.stringify(counts))
    }
    // the same device keeps its role
    const state = createAssignmentState(design!)
    const first = allocateAssignment(design!, state, "device")
    assert.deepEqual(allocateAssignment(design!, state, "device"), first)
})

test("the definition: experimental, held until the reveal, closed at the reveal, not ranked, no settings, touch in portrait", () => {
    const definition = taskDefinitions.endowment_hypothetical
    assert.equal(definition.status, "experimental")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.displayName, "An object and its price")
    assert.equal(definition.instructorName, "Endowment effect: hypothetical valuations")
    assert.equal(definition.distribution.getValue({ pricedPct: 100 }), 100)
    assert.equal(definition.distribution.getValue({ pricedPct: 0 }), 0)
    assert.equal(definition.distribution.getValue({}), null)
    assert.equal(taskLibraryInfo.endowment_hypothetical.categoryId, "judgement_decision")
    assert.ok((taskLibraryInfo.endowment_hypothetical.discussionQuestions?.length ?? 0) >= 3)
})

test("the duration model follows the runner: four self-paced pages and the closing line", () => {
    assert.equal(ENDOWMENT_TIMING.DONE_MS, 1200)
    assert.equal(estimateTaskDurationMs("endowment_hypothetical"), 30000 + 10000 + 30000 + 5000 + ENDOWMENT_TIMING.DONE_MS)
    assert.equal(estimateTaskDurationMs("endowment_hypothetical", undefined, "limit"), estimateTaskDurationMs("endowment_hypothetical"))
    assert.deepEqual(getTaskDurationLabel("endowment_hypothetical"), { kind: "minutes", minutes: 1.5 })
})

// --- rehearsal ----------------------------------------------------------------------------------

function seeded(seed: number): () => number {
    let state = seed >>> 0
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0
        return state / 2 ** 32
    }
}

test("the rehearsal follows the assigned role, gives every answer type and a positive median difference", () => {
    const random = seeded(30)
    const seed = computeEndowmentSummary(run("sell", { cents: 500 })) as unknown as Record<string, unknown>
    const rows: GroupRow[] = []
    const types = { sell: new Set<string>(), buy: new Set<string>() }
    let failed = 0
    for (let index = 0; index < 400; index++) {
        const role: EndowmentRole = index % 2 === 0 ? "sell" : "buy"
        const summary = reconcileSimulatedEndowmentSummary({ ...seed, role }, seed, random)
        assert.equal(summary.role, role)
        assert.equal(summary.repeat, false)
        assert.equal(summary.language, "de")
        if (summary.comprehensionPassed === false) {
            failed += 1
            assert.equal(summary.priceEur, null)
        } else {
            types[role].add(String(summary.responseType))
            const price = summary.priceEur
            if (summary.responseType === "amount") assert.ok(typeof price === "number" && price >= 0 && price <= 1000)
            if (summary.responseType === "wouldNotBuy") assert.equal(price, 0)
            if (summary.responseType === "above1000" || summary.responseType === "neverSell" || summary.responseType === "declined") assert.equal(price, null)
        }
        rows.push({ summary, assignment: { role }, excluded: false })
    }
    assert.ok(failed > 0)
    assert.deepEqual([...types.sell].sort(), ["above1000", "amount", "declined", "neverSell"])
    assert.deepEqual([...types.buy].sort(), ["above1000", "amount", "declined", "wouldNotBuy"])
    const groups = buildGroupComparison("endowment_hypothetical", rows, assigned(200, 200))!
    assert.ok((groups.outcomes[0].difference.estimate ?? 0) > 0)
})

// --- material and messages ----------------------------------------------------------------------

test("the material: the specification's German texts in lower-case du, the same structure in English, no example amounts", () => {
    const german = getEndowmentMaterial("de")
    const english = getEndowmentMaterial("en")
    assert.equal(german.title, "Ein Gegenstand und sein Preis")
    assert.equal(english.title, "An object and its price")
    assert.equal(german.intro.join(" "), "Du beurteilst einen Gegenstand in einer vorgestellten Situation. Es findet kein Kauf, Verkauf oder Geschenk statt und es wird kein Geld bezahlt. Bitte beantworte die Fragen aus deiner eigenen Sicht. Die Erklärung und die Kursergebnisse erscheinen nach gemeinsamer Freigabe.")
    assert.equal(german.object, "Ein neues, unbenutztes Notizbuch im Format A5. Es hat einen festen dunkelgrauen Einband, 160 leere Seiten und keine Marke oder zusätzliche Ausstattung. Du kannst es zum Schreiben oder Zeichnen verwenden.")
    assert.equal(`${german.roles.sell.situation} ${german.roles.sell.question}`, "Stelle dir vor, dieses Notizbuch gehört dir bereits. Du hast es geschenkt bekommen und darfst es behalten. Nun bietet dir jemand an, es dir abzukaufen. Welcher ist der niedrigste Preis, bei dem du bereit wärst, das Notizbuch abzugeben?")
    assert.equal(`${german.roles.buy.situation} ${german.roles.buy.question}`, "Stelle dir vor, dieses Notizbuch gehört einer anderen Person. Du besitzt es nicht und kannst es dieser Person abkaufen. Welcher ist der höchste Preis, den du aus deinem eigenen verfügbaren Geld dafür zahlen würdest?")
    // v0.17.11: a no-break space keeps the euro sign with its amount on a phone
    assert.equal(german.pricePrompt, "Gib einen Betrag in Euro ein. 0\u00a0€ ist zulässig. Du kannst stattdessen angeben, dass du keinen Betrag nennen möchtest.")
    assert.equal(german.outOfRange, "Bitte gib 0 bis 1000\u00a0€ ein oder wähle die passende zusätzliche Antwort.")
    assert.equal(german.check.question, "Geht es bei deiner Antwort um den kleinsten Verkaufspreis oder den höchsten Kaufpreis?")
    assert.equal(german.awareness.question, "War dir klar, dass die Situation nur vorgestellt ist?")
    assert.equal(german.extraOptions.above1000, "Mein Betrag liegt über 1000\u00a0€")
    assert.equal(german.extraOptions.declined, "Ich möchte keinen Betrag angeben")
    assert.equal(german.extraOptions.neverSell, "Ich würde es für keinen Geldbetrag abgeben")
    assert.equal(german.extraOptions.wouldNotBuy, "Ich würde es nicht kaufen")
    assert.deepEqual(ENDOWMENT_EXTRA_OPTIONS.sell, ["above1000", "neverSell", "declined"])
    assert.deepEqual(ENDOWMENT_EXTRA_OPTIONS.buy, ["above1000", "wouldNotBuy", "declined"])
    // the personal sentence with the specification's frame
    assert.equal(german.summary.personal("sell", formatEndowmentEuros(1250, "de")).join(""), "Du hast aus der vorgestellten Verkaufsrolle geantwortet: 12,50\u00a0€. Daraus lässt sich weder dein persönlicher Besitztumseffekt noch ein Maß für deine Verlustaversion bestimmen.")
    assert.equal(formatEndowmentEuros(1250, "en"), "12.50\u00a0€")
    assert.equal(formatEndowmentEuros(100_000, "de"), "1000,00\u00a0€")
    // the platform's lower-case du: a capitalised pronoun only at the start of a sentence
    for (const text of [...german.intro, german.object, german.pricePrompt, german.roles.sell.situation, german.roles.buy.situation, german.roles.sell.question, german.roles.buy.question, german.check.question, german.check.correction, german.awareness.question]) {
        assert.doesNotMatch(text, /[a-zäöüß,]\s+(Du|Dir|Dich|Dein\w*)\b/, text)
    }
    for (const material of [german, english]) {
        // no example amounts in the feedback
        for (const text of [material.check.correction, material.formatError, material.check.failedEnd]) assert.doesNotMatch(text, /\d/, text)
        assert.deepEqual(Object.keys(material.extraOptions).sort(), Object.keys(german.extraOptions).sort())
    }
    assert.deepEqual([ENDOWMENT_NOTEBOOK.width, ENDOWMENT_NOTEBOOK.height, ENDOWMENT_NOTEBOOK.spineWidth, ENDOWMENT_NOTEBOOK.edgeWidth], [120, 170, 8, 4])
})

test("the messages: the specification's scope line, empty text, teaching note and held sentence in German, translated in English", () => {
    assert.equal(lookup(de, `${DESIGN}.scope`), "Vergleich unter Personen mit beziffertem Preis bis 1000\u00a0€")
    assert.equal(lookup(de, `${DESIGN}.empty`), "Für den Preisvergleich fehlt mindestens eine Rolle mit einem bezifferten Preis. Antworten ohne endlichen Preis werden getrennt gezählt und nicht durch Null ersetzt.")
    assert.equal(lookup(de, "pages.result.resultCard.heldFinished"), "Du bist fertig. Warte bitte auf die gemeinsame Auswertung.")
    assert.equal(lookup(de, "pages.instructorSession.design.smallGroups"), "Sehr kleine Gruppen – der Unterschied kann stark schwanken.")
    assert.equal(lookup(de, "tasks.library.endowment_hypothetical.teachingNote"), "Ein Gegenstand wird in Studien häufig unterschiedlich bewertet, je nachdem, ob Menschen ihn kaufen oder aus ihrem Eigentum abgeben sollen. Hier haben wir diese Rollen nur vorgestellt. Ein höherer genannter Verkaufspreis ist deshalb zunächst ein Unterschied hypothetischer Preisurteile. Tatsächlicher Besitz, Perspektive, strategische Preisvorstellungen und die Bereitschaft, überhaupt einen Preis zu nennen, lassen sich damit nicht vollständig auseinanderhalten. Die klassische Forschung umfasst auch echte Eigentumszuteilung und reale Entscheidungen.")
    assert.match(lookup(de, "tasks.library.endowment_hypothetical.lectureHallFit"), /^Plane 3–5 Minuten ein\. Betone, dass keine reale Transaktion stattfindet\./)
    for (const key of ["scope", "empty", "caption", "outcome", "difference", "levels.sell.name", "levels.buy.name", "direction.positive", "direction.zero", "direction.negative", "direction.always", "table.title", "table.description", "explanation", "missing"]) {
        assert.ok(lookup(en, `${DESIGN}.${key}`).length > 0, key)
        assert.notEqual(lookup(en, `${DESIGN}.${key}`), lookup(de, `${DESIGN}.${key}`), key)
    }
    assert.match(lookup(de, `${DESIGN}.caption`), /hypothetisch/i)
    for (const messages of [en, de]) assert.match(lookup(messages, `${DESIGN}.missing`), /\{list\}/)
    assert.match(lookup(en, `${DESIGN}.caption`), /hypothetical/i)
    assert.equal(lookup(de, "pages.instructorSession.projector.taskPanel.endowment_hypothetical"), "Gegenstand zeigen")
    // the result page's own glossary entry (no reaction-time terms) and the repeats counted before the reveal
    for (const messages of [en, de]) {
        assert.equal(lookup(messages, "pages.result.glossary.endowmentMedian.term"), "Median")
        assert.match(lookup(messages, "pages.result.glossary.endowmentMedian.text"), /0\u00a0€/)
    }
    assert.match(lookup(de, "pages.instructorSession.results.presenter.methodsDescriptions.endowment_hypothetical"), /über alle vor der Freigabe eingegangenen\.$/)
    assert.match(lookup(en, "pages.instructorSession.results.presenter.methodsDescriptions.endowment_hypothetical"), /over every run received before the reveal\.$/)
})
