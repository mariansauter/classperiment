import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { allocateAssignment, countLevels, createAssignmentState, getAssignmentDesign, isAssignmentDesign } from "../src/lib/assignment"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { countCompletedTrials } from "../src/lib/trialCount"
import {
    ALLAIS_PATTERNS,
    allaisAssignmentFrom,
    allaisCellOf,
    allaisMarksDevice,
    allaisOffersShown,
    allaisPairsInOrder,
    computeAllaisSummary,
    countAllaisClass,
    reconcileSimulatedAllaisSummary,
    simulateAllaisRecords,
    type AllaisAnswer,
    type AllaisAssignment,
    type AllaisRecord
} from "../src/lib/tasks/allaisChoicesLogic"
import {
    ALLAIS_CASE_BLOCKS,
    ALLAIS_COMPREHENSION_CORRECT,
    ALLAIS_COMPREHENSION_VALUES,
    ALLAIS_MATERIALS,
    ALLAIS_OFFERS,
    ALLAIS_STRIP,
    ALLAIS_STRIP_TONES,
    allaisExpectedValue,
    allaisStripCells,
    formatAllaisEuros,
    getAllaisMaterial,
    type AllaisOffer
} from "../src/lib/tasks/allaisChoicesMaterials"
import { allaisAnnotations, allaisChoicesPresenter, allaisEmptyKey } from "../src/lib/tasks/allaisChoicesPresenter"
import { buildInstructorPresenterData, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "../src/lib/tasks/repeatMarker"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { ALLAIS_MATERIAL_VERSIONS, ALLAIS_ORDERS, ALLAIS_PAIR1_SIDES, ALLAIS_PAIR2_SIDES, ALLAIS_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8"))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}

const OFFERS: AllaisOffer[] = ["A", "B", "C", "D"]
const NB = " "

// a run with the given content choices ("A" | "B" | "equal" | "skipped" for
// pair 1, "C" | "D" | ... for pair 2) in the given assignment: the content is
// mapped to the card it stands on, as the runner does
function run(assignment: AllaisAssignment, pair1: string, pair2: string, extra: { comprehension?: "passed" | "failed" | "skipped"; attempts?: 1 | 2; repeat?: boolean; language?: "de" | "en" } = {}): AllaisRecord[] {
    const outcome = extra.comprehension ?? "passed"
    const records: AllaisRecord[] = [{
        kind: "comprehension",
        isPractice: true,
        firstAnswer: outcome === "skipped" ? "skipped" : (extra.attempts === 2 || outcome === "failed") ? "50" : "20",
        secondAnswer: outcome === "failed" ? "80" : extra.attempts === 2 ? "20" : null,
        attempts: outcome === "failed" ? 2 : extra.attempts ?? 1,
        outcome,
        ms: 9000,
        timestampIso: "2026-10-20T10:00:00.000Z"
    }]
    if (outcome === "passed") {
        const choices: Record<1 | 2, string> = { 1: pair1, 2: pair2 }
        allaisPairsInOrder(assignment.order).forEach((pair, index) => {
            const shown = allaisOffersShown(pair, assignment)
            const choice = choices[pair]
            const answer: AllaisAnswer = choice === "equal" || choice === "skipped" ? choice : shown[0] === choice ? "first" : "second"
            records.push({ kind: "decision", pair, position: (index + 1) as 1 | 2, shown, answer, rtMs: 12000 + index, timestampIso: "2026-10-20T10:00:10.000Z" })
        })
    }
    const language = extra.language ?? "en"
    records.push({ kind: "end", ...assignment, language, materialVersion: ALLAIS_MATERIAL_VERSIONS[language], repeat: extra.repeat === true, timestampIso: "2026-10-20T10:00:30.000Z" })
    return records
}

const BASE: AllaisAssignment = { order: "P1P2", pair1Side: "AB", pair2Side: "CD" }
const ALL_ASSIGNMENTS: AllaisAssignment[] = ALLAIS_ORDERS.flatMap((order) => ALLAIS_PAIR1_SIDES.flatMap((pair1Side) => ALLAIS_PAIR2_SIDES.map((pair2Side) => ({ order, pair1Side, pair2Side }))))
const person = (pair1: string, pair2: string, extra: Parameters<typeof run>[3] = {}, assignment: AllaisAssignment = BASE) => computeAllaisSummary(run(assignment, pair1, pair2, extra)) as unknown as Record<string, unknown>

test("the offers: every lottery sums to 100 cases, the expected values, the strip and the 100-case resolution agree with the numbers", () => {
    const cases = (offer: AllaisOffer) => ALLAIS_OFFERS[offer].reduce((sum, outcome) => sum + outcome.cases, 0)
    for (const offer of OFFERS) assert.equal(cases(offer), 100, offer)
    assert.deepEqual(ALLAIS_OFFERS.A.map((outcome) => [outcome.amount, outcome.cases]), [[1_000_000, 100]])
    assert.deepEqual(ALLAIS_OFFERS.B.map((outcome) => [outcome.amount, outcome.cases]), [[1_000_000, 89], [5_000_000, 10], [0, 1]])
    assert.deepEqual(ALLAIS_OFFERS.C.map((outcome) => [outcome.amount, outcome.cases]), [[1_000_000, 11], [0, 89]])
    assert.deepEqual(ALLAIS_OFFERS.D.map((outcome) => [outcome.amount, outcome.cases]), [[5_000_000, 10], [0, 90]])
    assert.deepEqual(OFFERS.map(allaisExpectedValue), [1_000_000, 1_390_000, 110_000, 500_000])
    // the strip: 100 fields, as many per amount as the offer has cases, in the text's order
    assert.equal(ALLAIS_STRIP.COLUMNS * ALLAIS_STRIP.ROWS, 100)
    for (const offer of OFFERS) {
        const cells = allaisStripCells(offer)
        assert.equal(cells.length, 100, offer)
        for (const outcome of ALLAIS_OFFERS[offer]) {
            assert.equal(cells.filter((amount) => amount === outcome.amount).length, outcome.cases, `${offer} ${outcome.amount}`)
            assert.ok(ALLAIS_STRIP_TONES[outcome.amount], `a tone for ${outcome.amount}`)
        }
    }
    // three distinct neutral tones, one per amount
    assert.equal(new Set(Object.values(ALLAIS_STRIP_TONES).map((tone) => tone.fill)).size, 3)
    // the resolution: the case blocks cover 1-100 once and reproduce every offer
    const covered = ALLAIS_CASE_BLOCKS.flatMap((block) => Array.from({ length: block.to - block.from + 1 }, (_, index) => block.from + index))
    assert.deepEqual(covered, Array.from({ length: 100 }, (_, index) => index + 1))
    for (const offer of OFFERS) {
        const byAmount = new Map<number, number>()
        for (const block of ALLAIS_CASE_BLOCKS) byAmount.set(block.payoff[offer], (byAmount.get(block.payoff[offer]) ?? 0) + (block.to - block.from + 1))
        assert.deepEqual([...byAmount.entries()].sort(), ALLAIS_OFFERS[offer].map((outcome) => [outcome.amount, outcome.cases] as [number, number]).sort(), offer)
    }
    // cases 1-89 are the common consequence: equal within each pair, 1 000 000 in pair 1 and 0 in pair 2
    const common = ALLAIS_CASE_BLOCKS[0]
    assert.deepEqual([common.from, common.to, common.payoff.A, common.payoff.B, common.payoff.C, common.payoff.D], [1, 89, 1_000_000, 1_000_000, 0, 0])
    // cases 90-100: A equals C and B equals D
    for (const block of ALLAIS_CASE_BLOCKS.slice(1)) {
        assert.equal(block.payoff.A, block.payoff.C)
        assert.equal(block.payoff.B, block.payoff.D)
    }
})

test("the texts: both languages give every outcome as cases of 100 and as a percentage with the same amounts; German uses du", () => {
    assert.equal(formatAllaisEuros(1_000_000, "de"), `1${NB}000${NB}000${NB}€`)
    assert.equal(formatAllaisEuros(0, "de"), `0${NB}€`)
    assert.equal(formatAllaisEuros(1_390_000, "en"), "€1,390,000")
    for (const material of Object.values(ALLAIS_MATERIALS)) {
        for (const offer of OFFERS) {
            const lines = material.offers[offer]
            assert.equal(lines.length, ALLAIS_OFFERS[offer].length, `${material.language} ${offer}`)
            ALLAIS_OFFERS[offer].forEach((outcome, index) => {
                const line = lines[index]
                assert.ok(line.includes(material.euros(outcome.amount)), `${material.language} ${offer}: ${line}`)
                assert.ok(line.includes(`${outcome.cases}`), line)
                assert.ok(line.includes(material.language === "de" ? `(${outcome.cases}${NB}%)` : `(${outcome.cases}%)`), line)
            })
            // the first outcome names the 100 cases, the others are counted from them
            assert.match(lines[0], material.language === "de" ? /von 100 Fällen/ : /of 100 cases/)
        }
        assert.ok(material.singleDraw.length > 10)
    }
    const deMaterial = getAllaisMaterial("de")
    assert.equal(deMaterial.offers.A[0], `Du erhältst sicher 1${NB}000${NB}000${NB}€: in 100 von 100 Fällen (100${NB}%).`)
    assert.equal(deMaterial.offers.B[2], `In 1 Fall (1${NB}%) erhältst du 0${NB}€.`)
    assert.equal(deMaterial.question, "Welches dieser beiden Angebote möchtest du lieber?")
    assert.equal(deMaterial.singleDraw, "Alle Angaben beziehen sich auf eine einzige Ziehung.")
    assert.equal(deMaterial.equal, "Beide gleich attraktiv")
    assert.equal(deMaterial.skip, "Diese Entscheidung auslassen")
    assert.equal(deMaterial.save, "Entscheidung speichern")
    assert.equal(deMaterial.progress(1), "Entscheidung 1 von 2")
    assert.equal(deMaterial.progress(2), "Entscheidung 2 von 2")
    // the comprehension question: the specification's text, the options in their order, the correction
    assert.equal(deMaterial.comprehension.question, `Ein Angebot zahlt in 20 von 100 gleich wahrscheinlichen Fällen 50${NB}€ und in 80 Fällen 0${NB}€. Wie groß ist die Gewinnchance?`)
    assert.deepEqual(ALLAIS_COMPREHENSION_VALUES, ["20", "50", "80"])
    assert.equal(ALLAIS_COMPREHENSION_CORRECT, "20")
    assert.deepEqual(ALLAIS_COMPREHENSION_VALUES.map((value) => deMaterial.comprehension.options[value]), [`20${NB}%`, `50${NB}%`, `80${NB}%`])
    assert.equal(deMaterial.comprehension.correction, `20 von 100 entspricht 20${NB}%. Der Betrag und die Gewinnchance sind unterschiedliche Angaben.`)
    assert.equal(deMaterial.ended, "Danke. Dieser Durchgang endet hier; es werden keine Entscheidungen ausgewertet.")
    assert.equal(getAllaisMaterial("en").materialVersion, "allais-en-1")
    assert.equal(deMaterial.materialVersion, "allais-de-1")
    // lower-case du everywhere except at the start of a sentence
    const deTexts = [deMaterial.question, ...OFFERS.flatMap((offer) => deMaterial.offers[offer]), deMaterial.result.noScore, deMaterial.resolution.intro]
    for (const text of deTexts) assert.doesNotMatch(text.replace(/^Du /, ""), /\b(Du|Dich|Dir|Dein)\b/, text)
})

test("the instructions: the German introduction is the specification's, the English one carries the same four statements", () => {
    const table = getRuntimeReplacementTable("de", "allais_choices", "instructions")
    const english = Object.keys(table.exact).find((key) => key.startsWith("You compare two imagined prize offers")) as string
    assert.ok(english)
    assert.equal(applyRuntimeReplacements(english, table), "Du vergleichst zweimal zwei vorgestellte Gewinnangebote. Stelle dir vor, genau eines der Angebote würde einmal für dich ausgelost. Es gibt keine Teilnahmegebühr und keine Verluste; tatsächlich wird in dieser Aufgabe kein Geld ausgezahlt. Wähle jeweils das Angebot, das du lieber hättest. Du kannst auch angeben, dass beide gleich attraktiv sind. Die Erklärung und die Kursergebnisse erscheinen nach gemeinsamer Freigabe.")
    // hypothetical gains, a single draw, no payment, indifference allowed
    assert.match(english, /imagined/)
    assert.match(english, /played out once/)
    assert.match(english, /no money is paid out/)
    assert.match(english, /equally attractive/)
    assert.equal(applyRuntimeReplacements("Two choices", table), "Zwei Entscheidungen")
    // the preview speaks like the runner
    assert.equal(applyRuntimeReplacements("Offer", getRuntimeReplacementTable("de", "allais_choices", "runner")), "Angebot")
})

test("the design: the order in blocks of two, both card orders nested within each order; idempotent per device", () => {
    const definition = taskDefinitions.allais_choices
    const design = getAssignmentDesign(definition, {})
    assert.ok(design && isAssignmentDesign(design))
    assert.equal(design.condition, undefined)
    assert.deepEqual(design.counterbalance?.map((factor) => [factor.key, [...factor.levels], factor.within ?? null]), [
        ["order", ["P1P2", "P2P1"], null],
        ["pair1Side", ["AB", "BA"], "order"],
        ["pair2Side", ["CD", "DC"], "order"]
    ])
    const state = createAssignmentState(design)
    let seed = 7
    const random = () => {
        seed = (seed * 16807) % 2147483647
        return (seed - 1) / 2147483646
    }
    const first = allocateAssignment(design, state, "c0", random)
    for (let index = 1; index < 8; index++) allocateAssignment(design, state, `c${index}`, random)
    assert.deepEqual(allocateAssignment(design, state, "c0", random), first)
    const [order, pair1Side, pair2Side] = design.counterbalance!
    assert.deepEqual(countLevels(state, order), { P1P2: 4, P2P1: 4 })
    for (const level of order.levels) {
        assert.deepEqual(countLevels(state, pair1Side, { key: "order", level }), { AB: 2, BA: 2 }, level)
        assert.deepEqual(countLevels(state, pair2Side, { key: "order", level }), { CD: 2, DC: 2 }, level)
    }
    // the runner keeps a valid assignment and draws only what is missing
    assert.deepEqual(allaisAssignmentFrom({ order: "P2P1", pair1Side: "BA", pair2Side: "DC" }), { order: "P2P1", pair1Side: "BA", pair2Side: "DC" })
    const drawn = allaisAssignmentFrom({ order: "nonsense" }, () => 0.99)
    assert.deepEqual(drawn, { order: "P2P1", pair1Side: "BA", pair2Side: "DC" })
    assert.deepEqual(allaisPairsInOrder("P1P2"), [1, 2])
    assert.deepEqual(allaisPairsInOrder("P2P1"), [2, 1])
    assert.deepEqual(allaisOffersShown(1, { pair1Side: "BA", pair2Side: "CD" }), ["B", "A"])
    assert.deepEqual(allaisOffersShown(2, { pair1Side: "BA", pair2Side: "DC" }), ["D", "C"])
})

test("content, never position: all 8 orders and card orders give the same summary for the same choices", () => {
    for (const [pair1, pair2] of [["A", "D"], ["B", "C"], ["A", "C"], ["B", "D"], ["A", "equal"], ["equal", "equal"], ["skipped", "D"]]) {
        const reference = person(pair1, pair2)
        for (const assignment of ALL_ASSIGNMENTS) {
            const summary = person(pair1, pair2, {}, assignment)
            for (const key of ["pair1Choice", "pair2Choice", "complete", "strict", "anyIndifference", "skippedDecisions", "cell", "pattern", "patternACPct", "patternADPct", "patternBCPct", "patternBDPct"]) {
                assert.deepEqual(summary[key], reference[key], `${pair1}${pair2} ${JSON.stringify(assignment)} ${key}`)
            }
            // the summary carries the assignment under the factor keys
            assert.deepEqual([summary.order, summary.pair1Side, summary.pair2Side], [assignment.order, assignment.pair1Side, assignment.pair2Side])
        }
    }
    // the place of the chosen card is recorded apart: A on the second card when B is shown first
    const swapped = person("A", "D", {}, { order: "P2P1", pair1Side: "BA", pair2Side: "CD" })
    assert.equal(swapped.pair1Card, "second")
    assert.equal(swapped.pair2Card, "second")
    assert.equal(person("A", "D").pair1Card, "first")
    // the first decision page is decision 1 of the run (the order's first pair)
    const records = run({ order: "P2P1", pair1Side: "AB", pair2Side: "CD" }, "A", "D")
    const decisions = records.filter((record) => record.kind === "decision")
    assert.deepEqual(decisions.map((record) => (record.kind === "decision" ? [record.pair, record.position] : null)), [[2, 1], [1, 2]])
})

test("the summary: equal is an answer but not strict, a skip is missing, a failed or skipped question gives no main data", () => {
    const ad = person("A", "D")
    assert.deepEqual([ad.complete, ad.strict, ad.pattern, ad.cell, ad.patternADPct, ad.patternBCPct, ad.patternACPct, ad.patternBDPct], [true, true, "AD", "AD", 100, 0, 0, 0])
    const bc = person("B", "C")
    assert.deepEqual([bc.pattern, bc.patternADPct, bc.patternBCPct], ["BC", 0, 100])
    const equal = person("A", "equal")
    assert.deepEqual([equal.complete, equal.strict, equal.anyIndifference, equal.cell, equal.pattern, equal.patternADPct], [true, false, true, "AE", null, null])
    assert.equal(person("equal", "equal").cell, "EE")
    assert.equal(person("equal", "C").cell, "EC")
    const skipped = person("skipped", "D")
    assert.deepEqual([skipped.complete, skipped.strict, skipped.skippedDecisions, skipped.cell, skipped.pair1Choice, skipped.pair2Choice], [false, false, 1, null, "skipped", "D"])
    assert.equal(person("skipped", "skipped").skippedDecisions, 2)
    for (const outcome of ["failed", "skipped"] as const) {
        const summary = person("A", "D", { comprehension: outcome })
        assert.deepEqual([summary.comprehension, summary.pair1Choice, summary.pair2Choice, summary.complete, summary.pattern, summary.skippedDecisions], [outcome, null, null, false, null, 0], outcome)
        assert.equal(taskDefinitions.allais_choices.distribution.getValue(summary), null)
    }
    // the comprehension question is recorded apart from the decisions
    const retry = person("B", "D", { attempts: 2 })
    assert.deepEqual([retry.comprehension, retry.comprehensionAttempts, retry.comprehensionFirst, retry.comprehensionSecond], ["passed", 2, "50", "20"])
    const failed = person("A", "D", { comprehension: "failed" })
    assert.deepEqual([failed.comprehensionAttempts, failed.comprehensionFirst, failed.comprehensionSecond], [2, "50", "80"])
    // the headline: 100 for A and D, 0 for another strict pattern, null otherwise and for a repeat
    const getValue = taskDefinitions.allais_choices.distribution.getValue
    assert.equal(getValue(ad), 100)
    assert.equal(getValue(bc), 0)
    assert.equal(getValue(equal), null)
    const repeat = person("A", "D", { repeat: true })
    assert.deepEqual([repeat.repeat, repeat.qualityExclude], [true, true])
    assert.equal(getValue(repeat), null)
    // a decision record with a card of the other pair is no answer
    const broken = computeAllaisSummary([
        { kind: "comprehension", isPractice: true, firstAnswer: "20", secondAnswer: null, attempts: 1, outcome: "passed", ms: 1, timestampIso: "" },
        { kind: "decision", pair: 1, position: 1, shown: ["C", "D"], answer: "first", rtMs: 1, timestampIso: "" }
    ])
    assert.equal(broken.pair1Choice, null)
    assert.equal(computeAllaisSummary([]).complete, false)
    // the result page counts the two decisions as trials, never the comprehension question
    assert.equal(countCompletedTrials(run(BASE, "A", "D")), 2)
    assert.equal(countCompletedTrials(run(BASE, "A", "D", { comprehension: "failed" })), 0)
    // at most 50 keys, every string at most 400 characters
    const keys = Object.keys(ad)
    assert.ok(keys.length <= 50, `${keys.length} keys`)
    assert.deepEqual([ad.suspectCount, ad.timeoutRate, ad.timeoutWarning, ad.suspectWarning], [0, 0, false, false])
    assert.deepEqual([ad.language, ad.materialVersion], ["en", "allais-en-1"])
})

function classOf(): Array<Record<string, unknown>> {
    return [
        person("A", "D"), person("A", "D"), person("A", "C"), person("B", "D"), person("B", "D"), person("B", "C"),
        person("A", "equal"), person("equal", "D"), person("skipped", "D"), person("A", "skipped"),
        person("A", "D", { comprehension: "failed" }), person("B", "C", { comprehension: "skipped" }, BASE),
        person("A", "D", { language: "de" })
    ]
}

test("the class: the 3 x 3 table counts every complete record once with its share of all complete records", () => {
    const summaries = classOf()
    const presenter = buildInstructorPresenterData("allais_choices", summaries) as InstructorPresenterSnapshot
    const counts = presenter.levelCounts!
    assert.deepEqual(counts.columns.map((column) => column.id), ["C", "D", "equal"])
    assert.deepEqual(counts.rows.map((row) => row.id), ["A", "B", "equal"])
    assert.deepEqual(counts.rows.map((row) => row.totals), [[1, 3, 1], [1, 2, 0], [0, 1, 0]])
    const complete = summaries.filter((summary) => summary.complete === true).length
    assert.equal(complete, 9)
    assert.equal(counts.crossTable?.total, 9)
    assert.deepEqual(counts.crossTable?.cellShares, [[11.1, 33.3, 11.1], [11.1, 22.2, 0], [0, 11.1, 0]])
    // every complete person in exactly one cell
    for (const summary of summaries) {
        const cell = allaisCellOf(summary)
        assert.equal(cell !== null, summary.complete === true)
    }
    // the hero: the share of A and D among the persons with two strict choices (Wilson)
    assert.equal(presenter.hero.metric?.count, 7)
    assert.ok(Math.abs((presenter.hero.metric?.mean as number) - (300 / 7)) < 1e-9)
    assert.ok((presenter.hero.metric?.ciLow as number) > 0 && (presenter.hero.metric?.ciHigh as number) < 100)
    // the four bars over the same persons; A and D and B and C apart, never summed
    assert.deepEqual(presenter.plot?.series.map((item) => item.id), ["AC", "AD", "BC", "BD"])
    assert.deepEqual(presenter.plot?.series.map((item) => item.metric?.count), [7, 7, 7, 7])
    assert.deepEqual(presenter.plot?.series.map((item) => Math.round(item.metric?.mean as number)), [14, 43, 14, 29])
    assert.equal(presenter.plot?.bars, true)
    const shares = presenter.plot!.series.reduce((sum, item) => sum + (item.metric?.mean as number), 0)
    assert.ok(Math.abs(shares - 100) < 1e-9, "the four patterns add up to all strict choosers")
    // no key and no label sums A and D with B and C, and no label names a rate of "irrational" choices
    const source = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/allaisChoicesPresenter.ts"), "utf8")
    assert.doesNotMatch(source, /patternADPct\s*\+|\+\s*patternBCPct/)
    const labels = (messages: Messages) => Object.entries((((messages.pages as Messages).instructorSession as Messages).results as Messages).presenter as Messages).flatMap(([, group]) => (group && typeof group === "object" ? Object.entries(group as Messages) : []))
    for (const messages of [en, de]) {
        for (const [key, value] of labels(messages)) {
            if (key.startsWith("allais")) assert.doesNotMatch(String(value), /irrational|AD \+ BC|A und D \+/i, key)
        }
    }
    // the counts line and the reverse switch beside the headline
    assert.deepEqual(presenter.annotations?.map((line) => line.id), ["allaisCounts", "allaisReverse"])
    assert.deepEqual(presenter.annotations?.[0].params, { complete: 9, strict: 7, indifferent: 2, missing: 2, skip1: 1, skip2: 1 })
    assert.deepEqual(presenter.annotations?.[1].params, { count: 1, total: 7, share: 14 })
    // why runs are not in the main result
    assert.deepEqual(presenter.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["repeat", 0], ["comprehension", 2], ["skipped", 2], ["indifferent", 2]])
    assert.equal(presenter.smallGroup, undefined)
    // the methods block: runs per language and the mixed-language warning
    const rows = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(rows.runsDe, 1)
    assert.equal(rows.runsEn, 12)
    assert.equal(rows.failed, 1)
    assert.equal(rows.skippedQuestion, 1)
    assert.equal(rows.pair1Skipped, 1)
    assert.equal(rows.pair2Skipped, 1)
    assert.deepEqual(presenter.methods?.warnings.map((warning) => warning.id), ["mixedLanguages"])
    const english = buildInstructorPresenterData("allais_choices", summaries.filter((summary) => summary.language === "en")) as InstructorPresenterSnapshot
    assert.deepEqual(english.methods?.warnings, [])
    // the counts helper agrees
    const tally = countAllaisClass(summaries)
    assert.deepEqual(tally.patterns, { AC: 1, AD: 3, BC: 1, BD: 2 })
    assert.deepEqual(ALLAIS_PATTERNS, ["AC", "AD", "BC", "BD"])
})

test("the class: a 0 denominator gives no percent, 0 % is a share, one to four values get the specification's sentence", () => {
    // nobody complete: the specification's empty text, the table without percentages
    const none = buildInstructorPresenterData("allais_choices", [person("skipped", "D"), person("A", "D", { comprehension: "failed" })]) as InstructorPresenterSnapshot
    assert.equal(none.emptyKey, "pages.instructorSession.results.presenter.emptyStates.allais_choices")
    assert.equal(none.levelCounts?.crossTable?.total, 0)
    assert.ok(none.levelCounts?.crossTable?.cellShares.every((row) => row.every((share) => share === null)))
    // complete records, none strict: the second text (with the sentence below five)
    const few = buildInstructorPresenterData("allais_choices", [person("A", "equal"), person("equal", "D")]) as InstructorPresenterSnapshot
    assert.equal(few.emptyKey, "pages.instructorSession.results.presenter.emptyStates.allais_choices_noStrictSmall")
    assert.equal(few.levelCounts?.crossTable?.total, 2)
    assert.equal(few.levelCounts?.crossTable?.cellShares[0][1], 0)
    const many = Array.from({ length: 5 }, () => person("equal", "equal"))
    assert.equal(allaisEmptyKey(many), "pages.instructorSession.results.presenter.emptyStates.allais_choices_noStrict")
    // three strict choosers: the small-group line, 0 % for an unobserved pattern
    const small = buildInstructorPresenterData("allais_choices", [person("A", "D"), person("A", "D"), person("B", "D")]) as InstructorPresenterSnapshot
    assert.equal(small.smallGroup, true)
    assert.equal(small.smallGroupKey, undefined)
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.smallGroupNote"), "Sehr kleine Gruppen – der Unterschied kann stark schwanken.")
    assert.equal(small.plot?.series.find((item) => item.id === "BC")?.metric?.mean, 0)
    // every class at 100 %: the Wilson interval stays below 100 at the lower end
    const all = buildInstructorPresenterData("allais_choices", Array.from({ length: 6 }, () => person("A", "D"))) as InstructorPresenterSnapshot
    assert.equal(all.hero.metric?.mean, 100)
    assert.ok((all.hero.metric?.ciLow as number) < 100)
    // only repeats: the empty text with the counts
    const repeats = buildInstructorPresenterData("allais_choices", [], undefined, [person("A", "D", { repeat: true })]) as InstructorPresenterSnapshot
    assert.equal(repeats.emptyKey, "pages.instructorSession.results.presenter.emptyStates.allais_choices")
    // the verbatim empty texts
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.emptyStates.allais_choices"), "Es liegen noch keine Antworten zu beiden Entscheidungen vor. Die Verteilung der Wahlmuster kann noch nicht berechnet werden.")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.emptyStates.allais_choices_noStrict"), "Es liegen noch keine Antworten mit zwei klaren Wahlen vor. Die Tabelle zeigt alle vollständigen Antwortkombinationen.")
    assert.equal(allaisAnnotations([]).length, 1)
    // every message the presenter names exists in both languages
    const keys = [
        "pages.instructorSession.results.presenter.levelCountsDescriptions.allais_choices",
        "pages.instructorSession.results.presenter.methodsDescriptions.allais_choices",
        "pages.instructorSession.results.presenter.methodsWarnings.allais_choices_mixedLanguages",
        "pages.instructorSession.results.presenter.annotations.allais_choices_counts",
        "pages.instructorSession.results.presenter.annotations.allais_choices_reverse",
        "pages.instructorSession.results.presenter.emptyStates.allais_choices_noStrictSmall",
        "pages.instructorSession.results.presenter.axes.allaisShare",
        "pages.instructorSession.projector.taskPanel.allais_choices",
        "pages.result.classComparison.taskCaptions.allais_choices",
        "pages.result.glossary.allaisPattern.term",
        "pages.result.glossary.allaisShare.text",
        "pages.instructorSession.design.allais_choices.factorNames.pair2Side",
        "pages.instructorSession.design.allais_choices.levels.P2P1.name"
    ]
    for (const key of keys) {
        assert.ok(lookup(en, key).length > 0, key)
        assert.ok(lookup(de, key).length > 0, key)
    }
    assert.equal(allaisChoicesPresenter.heroProportion, true)
})

test("rehearsal: a simulated student decides afresh in the assigned order and card order, scored by the task's summary", () => {
    let seed = 11
    const random = () => {
        seed = (seed * 48271) % 2147483647
        return (seed - 1) / 2147483646
    }
    const tally: Record<string, number> = {}
    for (let index = 0; index < 400; index++) {
        const assignment = ALL_ASSIGNMENTS[index % ALL_ASSIGNMENTS.length]
        const variant = reconcileSimulatedAllaisSummary({ ...assignment, language: "de", pair1Choice: "A" }, { order: "P1P2" }, random)
        assert.deepEqual([variant.order, variant.pair1Side, variant.pair2Side, variant.language], [assignment.order, assignment.pair1Side, assignment.pair2Side, "de"])
        const again = computeAllaisSummary(simulateAllaisRecords(random, assignment, "de"))
        assert.equal(again.materialVersion, "allais-de-1")
        if (variant.strict === true) assert.equal(variant.pattern, `${variant.pair1Choice}${variant.pair2Choice}`)
        tally[String(variant.pattern ?? (variant.comprehension === "passed" ? "other" : "question"))] = (tally[String(variant.pattern ?? (variant.comprehension === "passed" ? "other" : "question"))] ?? 0) + 1
    }
    for (const pattern of ["AC", "AD", "BC", "BD", "other", "question"]) assert.ok((tally[pattern] ?? 0) > 0, `${pattern}: ${JSON.stringify(tally)}`)
    // the platform's simulation follows the session's assignment
    const seedSummary = person("A", "D")
    const event = buildSimulatedSummaryEvent({
        version: "1.0", sessionCode: "ABC123", clientId: "seed", summaryId: "s", taskName: "allais_choices", taskVersion: "1.0",
        summary: seedSummary, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 2, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-20T10:00:00.000Z"
    } as never, { assignment: { order: "P2P1", pair1Side: "BA", pair2Side: "DC" }, rng: random })
    const simulated = event.summary as Record<string, unknown>
    assert.deepEqual([simulated.order, simulated.pair1Side, simulated.pair2Side], ["P2P1", "BA", "DC"])
    assert.ok(simulated.pattern === null || ["AC", "AD", "BC", "BD"].includes(String(simulated.pattern)))
})

test("the task definition, the library, the duration and the wish", () => {
    const definition = taskDefinitions.allais_choices
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Two choices")
    assert.equal(definition.instructorName, "Allais paradox: two lottery choices")
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal("requiredSummaryKeys" in definition, false)
    assert.equal(lookup(de, "tasks.meta.allais_choices.displayName"), "Zwei Entscheidungen")
    assert.equal(lookup(de, "tasks.meta.allais_choices.instructorName"), "Allais-Paradox: zwei Lotteriewahlen")
    // the library: the specification's teaching note verbatim, the variant named
    const library = taskLibraryInfo.allais_choices
    assert.equal(library.categoryId, "judgement_decision")
    assert.equal(lookup(de, "tasks.library.allais_choices.teachingNote"), "Beim Allais-Vergleich ändern sich in beiden Angeboten dieselben 89 von 100 Fällen. Das Unabhängigkeitsaxiom der Erwartungsnutzentheorie verlangt, dass diese gemeinsame Änderung die Rangfolge der übrigen Angebote nicht umkehrt. Manche Menschen wählen A und D; dies ist das klassische Allais-Muster. Davon zu unterscheiden ist der Geld-Erwartungswert: Wer einen sicheren Gewinn bevorzugt, muss deshalb noch nicht gegen die Erwartungsnutzentheorie verstoßen. Zwei Antworten erlauben keine allgemeine Bewertung der Vernünftigkeit einer Person.")
    assert.match(lookup(de, "tasks.library.allais_choices.lectureHallFit"), /Bitte Wahrscheinlichkeiten und Betrag voneinander unterscheiden lassen, ohne die späteren Vergleichsmuster zu verraten\. Bei Allais wird zweimal gewählt\. Besprich danach zuerst die beobachteten Kombinationen, dann die gemeinsame Konsequenzänderung und zuletzt den Geld-Erwartungswert\. Gleichgültigkeit ist eine zulässige Antwort\./)
    assert.match(library.lectureHallFit, /Repeated pair choices/)
    assert.match(lookup(de, "tasks.library.allais_choices.lectureHallFit"), /Wiederholte Paarwahlen/)
    // the principle shown before the task names neither Allais nor the pattern
    assert.doesNotMatch(library.principle, /Allais|pattern|expected|independence/i)
    assert.doesNotMatch(lookup(de, "tasks.library.allais_choices.principle"), /Allais|Muster|Erwartung|Unabhängigkeit/i)
    assert.doesNotMatch(definition.description, /Allais|pattern|expected/i)
    // the duration: about 2 min modelled, the specification's 2-4 min shown
    assert.equal(estimateTaskDurationMs("allais_choices"), 25000 + 2 * 50000 + ALLAIS_TIMING.DONE_MS)
    assert.equal(estimateTaskDurationMs("allais_choices", undefined, "limit"), estimateTaskDurationMs("allais_choices"))
    assert.deepEqual(getTaskDurationRange("allais_choices"), { min: 2, max: 4 })
    // the wish: built in this version as this task (the variant is its own task)
    const wish = FEATURE_REQUESTS.find((item) => item.id === "expected_value_paradoxes")
    assert.deepEqual([wish?.status, wish?.builtIn, wish?.taskName], ["built", "v0.17.2", "allais_choices"])
    assert.match(wish?.buildNote?.en ?? "", /Repeated pair choices/)
})

test("the repeat marker: per session run and task, none on /try; set at the first decision page and at the end after a question not solved, never during the question", () => {
    assert.equal(repeatMarkerKey("allais_choices", { kind: "try" }), null)
    assert.equal(repeatMarkerKey("allais_choices", undefined), null)
    const key = repeatMarkerKey("allais_choices", { kind: "session", sessionCode: "ALS001", runId: "r1" })
    const otherRun = repeatMarkerKey("allais_choices", { kind: "session", sessionCode: "ALS001", runId: "r2" })
    assert.ok(key && otherRun && key !== otherRun)
    assert.notEqual(key, repeatMarkerKey("repeated_pair_choices", { kind: "session", sessionCode: "ALS001", runId: "r1" }))
    assert.equal(hasRepeatMarker(key), false)
    // no storage here (node): the marker lives in memory
    setRepeatMarker(key)
    assert.equal(hasRepeatMarker(key), true)
    assert.equal(hasRepeatMarker(otherRun), false)
    // the runner's rule: a reload during the question leaves the only run naive; the
    // first decision page (the offers seen) and the end after a question not solved mark
    assert.equal(allaisMarksDevice("CHECK", 0), false)
    assert.equal(allaisMarksDevice("DECIDE", 0), true)
    assert.equal(allaisMarksDevice("DECIDE", 1), false)
    assert.equal(allaisMarksDevice("DONE", 1), false)
    assert.equal(allaisMarksDevice("ENDED", 0), true)
    assert.equal(allaisMarksDevice("COMPLETE", 1), false)
    // the runner sets the marker in one place, by this rule
    const source = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/allais_choices.tsx"), "utf8")
    assert.equal((source.match(/setRepeatMarker\(/g) ?? []).length, 1)
    assert.match(source, /if \(allaisMarksDevice\(phase, index\)\) setRepeatMarker\(markerKey\)/)
    // a later run carries the flag and stays out of every class figure
    const later = person("A", "D", { repeat: true })
    assert.deepEqual([later.repeat, later.qualityExclude], [true, true])
})

test("the class counts: indifference beside a skipped decision, the reasons in their order, the methods rows over counted and repeated runs", () => {
    const counted = [
        person("A", "D"),
        person("B", "C", { attempts: 2 }, { order: "P2P1", pair1Side: "BA", pair2Side: "DC" }),
        person("A", "D", { comprehension: "failed" }),
        person("A", "D", { comprehension: "skipped" }),
        person("A", "equal"),
        // equally attractive, then the other decision skipped: indifferent and missing
        person("equal", "skipped"),
        person("skipped", "C")
    ]
    const repeat = person("B", "D", { repeat: true })
    const presenter = buildInstructorPresenterData("allais_choices", counted, undefined, [repeat]) as InstructorPresenterSnapshot
    assert.deepEqual(presenter.annotations?.[0].params, { complete: 3, strict: 2, indifferent: 2, missing: 2, skip1: 1, skip2: 1 })
    const tally = countAllaisClass(counted)
    assert.deepEqual([tally.complete, tally.strict, tally.indifferent, tally.missing, tally.comprehensionNotPassed], [3, 2, 2, 2, 2])
    // the first matching reason counts: a repeat before the question, the question before a skip
    assert.deepEqual(presenter.mainResult?.reasons?.map((reason) => [reason.id, reason.count]), [["repeat", 1], ["comprehension", 2], ["skipped", 2], ["indifferent", 1]])
    assert.equal(presenter.hero.metric?.count, 2)
    assert.equal(presenter.smallGroup, true)
    // the methods rows: the question per attempt, repeats over every run, the decision times over the counted runs only
    const rows = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row]))
    assert.deepEqual(["runsDe", "runsEn", "passedFirst", "passedSecond", "failed", "skippedQuestion", "pair1Skipped", "pair2Skipped", "repeats"].map((id) => rows[id]?.amount), [0, 7, 4, 1, 1, 1, 1, 1, 1])
    assert.deepEqual([rows.pair1Ms?.amount, rows.pair1Ms?.count], [12000, 5])
    assert.deepEqual([rows.pair2Ms?.amount, rows.pair2Ms?.count], [12001, 5])
    // complete records, none strict: the empty text names the table, and the projector shows it there too
    const noStrict = buildInstructorPresenterData("allais_choices", [person("A", "equal"), person("equal", "skipped")]) as InstructorPresenterSnapshot
    assert.equal(noStrict.emptyKey, "pages.instructorSession.results.presenter.emptyStates.allais_choices_noStrictSmall")
    assert.equal(noStrict.levelCounts?.projectorWhenEmpty, true)
    assert.equal(noStrict.levelCounts?.crossTable?.total, 1)
    assert.deepEqual(noStrict.annotations?.[0].params, { complete: 1, strict: 0, indifferent: 2, missing: 1, skip1: 0, skip2: 1 })
    const projector = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/instructor/session/projector-view.tsx"), "utf8")
    assert.match(projector, /levelCounts\?\.projectorWhenEmpty/)
})

test("the resolution ends with the independence axiom, before the expected money values", () => {
    for (const material of Object.values(ALLAIS_MATERIALS)) {
        const axiom = material.language === "de" ? /Unabhängigkeitsaxiom/ : /independence axiom/
        const sentences = material.resolution.sentences
        assert.match(sentences[sentences.length - 1], axiom, material.language)
        assert.equal(sentences.filter((sentence) => axiom.test(sentence)).length, 1)
        assert.ok(material.expected.sentences.every((sentence) => !axiom.test(sentence)), material.language)
        assert.equal(material.expected.sentences.length, 1)
    }
})
