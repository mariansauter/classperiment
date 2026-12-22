import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { createTranslator } from "next-intl"

import type { SummaryEvent } from "../src/lib/apiContract"
import { getAssignmentDesign } from "../src/lib/assignment"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { buildInstructorPresenterData, buildPairedContrast, formatPresenterNumber, getPresenterDefinition, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable, TASK_RUNTIME_COPY_DE, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { RISKY_LOTTERIES_TASK_VERSION, RL_MATERIAL_VERSIONS, RL_STRUCTURE, RL_TIMING, rlDiffFromCounts, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { seededRandom } from "../src/lib/tasks/taskSequence"
import {
    RL_SIMULATION,
    RL_SUMMARY_KEYS,
    computeRiskyLotteriesSummary,
    reconcileSimulatedRiskyLotteriesSummary,
    rlAnswerOf,
    rlControlRow,
    rlDirectionCounts,
    rlOrderFromSeed,
    rlOrderProblems,
    rlParseOrder,
    rlSureSideFrom,
    simulateRiskyLotteriesRecords,
    type RlAnswer,
    type RlRecord,
    type RlSummary,
    type RlSureSide
} from "../src/lib/tasks/riskyLotteriesLogic"
import {
    RL_GAIN_ITEMS,
    RL_ITEMS,
    RL_LOSS_ITEMS,
    RL_MATERIALS,
    formatRlEuros,
    rlArrayCells,
    rlCardTexts,
    rlExpectedValue,
    rlItem,
    rlLanguage,
    rlMirrorOf,
    type RlItemId,
    type RlLanguage,
    type RlMaterial,
    type RlPriorAnswer
} from "../src/lib/tasks/riskyLotteriesMaterials"
import { RL_PAIR_ROWS, riskyLotteriesAnnotations, riskyLotteriesPresenter } from "../src/lib/tasks/riskyLotteriesPresenter"
import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"

// v0.22.0 (Batch 7, B2): the material languages come from the material
// registry (de, en today), so a new language is checked here automatically
const MATERIAL_LANGUAGES = materialLanguagesOf("risky_lotteries") as readonly ("de" | "en")[]

const TASK = "risky_lotteries"
const NB = " "
const RUNTIME_SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]
const PRESENTER = "pages.instructorSession.results.presenter"

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}
function leaves(value: unknown): string[] {
    if (typeof value === "string") return [value]
    if (value && typeof value === "object") return Object.values(value as Record<string, unknown>).flatMap(leaves)
    return []
}

// --- building runs -------------------------------------------------------------------

type Code = "R" | "S" | "-" | "."
interface Plan {
    // six characters each in the order g1…g6 / l1…l6 (R lottery, S sure, - skipped, . not reached)
    gains?: string
    losses?: string
    // the controls kg and kl
    kg?: Code
    kl?: Code
    comprehension?: "first" | "second" | "failed" | "skipped"
    prior?: RlPriorAnswer | null
    language?: RlLanguage
    sureSide?: RlSureSide
    repeat?: boolean
    aborted?: boolean
    seed?: number
    // the time per saved decision (ms)
    ms?: number | ((index: number) => number)
    durationSec?: number | null
}

const answerOf = (code: Code): RlAnswer | null => (code === "R" ? "lottery" : code === "S" ? "sure" : code === "-" ? "skipped" : null)

function run(plan: Plan = {}): RlRecord[] {
    const seed = plan.seed ?? 4242
    const order = rlOrderFromSeed(seed)
    const timestampIso = "2026-10-31T10:00:00.000Z"
    const language = plan.language ?? "en"
    const sureSide = plan.sureSide ?? "left"
    const comprehension = plan.comprehension ?? "first"
    const records: RlRecord[] = [
        comprehension === "first" ? { kind: "comprehension", isPractice: true, firstAnswer: "20", secondAnswer: null, attempts: 1, outcome: "passed", ms: 9000, timestampIso }
            : comprehension === "second" ? { kind: "comprehension", isPractice: true, firstAnswer: "50", secondAnswer: "20", attempts: 2, outcome: "passed", ms: 15000, timestampIso }
                : comprehension === "failed" ? { kind: "comprehension", isPractice: true, firstAnswer: "80", secondAnswer: "50", attempts: 2, outcome: "failed", ms: 15000, timestampIso }
                    : { kind: "comprehension", isPractice: true, firstAnswer: "skipped", secondAnswer: null, attempts: 1, outcome: "skipped", ms: 4000, timestampIso }
    ]
    const passed = comprehension === "first" || comprehension === "second"
    const codes: Record<string, Code> = {}
    RL_GAIN_ITEMS.forEach((id, index) => { codes[id] = ((plan.gains ?? "SSRSSS")[index] ?? ".") as Code })
    RL_LOSS_ITEMS.forEach((id, index) => { codes[id] = ((plan.losses ?? "RRSRRR")[index] ?? ".") as Code })
    codes.kg = plan.kg ?? "R"
    codes.kl = plan.kl ?? "S"
    let saved = 0
    if (passed) {
        order.forEach((id, index) => {
            const answer = answerOf(codes[id])
            if (answer === null) return
            const item = rlItem(id)
            const ms = typeof plan.ms === "function" ? plan.ms(index) : plan.ms ?? 4000
            records.push({ kind: "decision", index: index + 1, item: id, domain: item.domain, check: item.check, sureSide, answer, rtMs: ms, timestampIso })
            saved += 1
        })
        const aborted = plan.aborted === true
        if (!aborted && plan.prior !== null) records.push({ kind: "prior", isPractice: true, answer: plan.prior ?? "no", ms: 3000, timestampIso })
    }
    records.push({
        kind: "end", seed, order: order.join(","), language, materialVersion: RL_MATERIAL_VERSIONS[language], sureSide,
        repeat: plan.repeat === true, aborted: plan.aborted === true, abortPhase: plan.aborted === true ? "decisions" : null,
        durationSec: plan.durationSec === undefined ? (passed ? 60 : null) : plan.durationSec, timestampIso
    })
    void saved
    return records
}
const summaryOf = (records: RlRecord[]) => computeRiskyLotteriesSummary(records) as unknown as Record<string, unknown>
const person = (plan: Plan = {}) => summaryOf(run(plan))
const presenterOf = (summaries: Array<Record<string, unknown>>, excluded: Array<Record<string, unknown>> = []) => buildInstructorPresenterData(TASK, summaries, {}, excluded) as InstructorPresenterSnapshot

// --- material -------------------------------------------------------------------------

test("the material: fourteen decisions, the sure amount exactly the lottery's expected value, losses mirroring gains, the controls", () => {
    assert.equal(RL_ITEMS.length, RL_STRUCTURE.DECISIONS)
    assert.deepEqual(RL_ITEMS.map((item) => item.id), ["g1", "g2", "g3", "g4", "g5", "g6", "l1", "l2", "l3", "l4", "l5", "l6", "kg", "kl"])
    for (const item of RL_ITEMS.filter((entry) => !entry.check)) {
        // in whole numbers: amount x cases / 100 = the sure amount
        assert.equal((item.amount * item.cases) % RL_STRUCTURE.CASES, 0, item.id)
        assert.equal((item.amount * item.cases) / RL_STRUCTURE.CASES, item.sure, item.id)
        assert.equal(rlExpectedValue(item), item.sure, item.id)
        assert.equal(item.rest, 0, item.id)
        assert.ok([50, 75, 90].includes(item.cases), item.id)
    }
    assert.deepEqual([rlItem("g5").amount, rlItem("g5").cases, rlItem("g5").sure], [200, 90, 180])
    for (let pair = 1; pair <= 6; pair++) {
        const gain = rlItem(`g${pair}` as RlItemId)
        const loss = rlItem(`l${pair}` as RlItemId)
        assert.deepEqual([gain.amount, gain.cases, gain.sure, gain.domain], [loss.amount, loss.cases, loss.sure, "gain"])
        assert.equal(loss.domain, "loss")
        assert.equal(rlMirrorOf(gain.id), loss.id)
        assert.equal(rlMirrorOf(loss.id), gain.id)
    }
    assert.equal(rlMirrorOf("kg"), null)
    // the controls: 120 or 60 (expected 90) against 60 for sure, as a gain and as a loss
    for (const id of ["kg", "kl"] as const) {
        const item = rlItem(id)
        assert.deepEqual([item.check, item.amount, item.cases, item.rest, item.sure], [true, 120, 50, 60, 60])
        assert.equal(rlExpectedValue(item), 90)
    }
    assert.equal(rlItem("kg").domain, "gain")
    assert.equal(rlItem("kl").domain, "loss")
    // the probabilities: two pairs each at 50, 75 and 90 of 100 cases, amounts from 40 to 800 euros
    assert.deepEqual(RL_GAIN_ITEMS.map((id) => rlItem(id).cases), [50, 50, 75, 75, 90, 90])
    const amounts = RL_ITEMS.filter((item) => !item.check).flatMap((item) => [item.amount, item.sure])
    assert.equal(Math.min(...amounts), 40)
    assert.equal(Math.max(...amounts), 800)
})

test("the 10 x 10 fields: the named amount dark, nothing white, the sure card full; the controls shade 120 dark and 60 grey on both cards", () => {
    const count = (cells: string[], tone: string) => cells.filter((cell) => cell === tone).length
    for (const id of ["g1", "l3", "g6"] as const) {
        const item = rlItem(id)
        const lottery = rlArrayCells(item, "lottery")
        assert.equal(lottery.length, 100)
        assert.deepEqual([count(lottery, "dark"), count(lottery, "white"), count(lottery, "grey")], [item.cases, 100 - item.cases, 0], id)
        // reading order: the named amount first
        assert.ok(lottery.slice(0, item.cases).every((cell) => cell === "dark"))
        assert.deepEqual(count(rlArrayCells(item, "sure"), "dark"), 100)
    }
    for (const id of ["kg", "kl"] as const) {
        const lottery = rlArrayCells(rlItem(id), "lottery")
        assert.deepEqual([count(lottery, "dark"), count(lottery, "grey"), count(lottery, "white")], [50, 50, 0], id)
        assert.deepEqual(count(rlArrayCells(rlItem(id), "sure"), "grey"), 100, id)
    }
})

test("the card texts of both languages, verbatim from the specification (no-break spaces before €, English €40)", () => {
    const deMaterial = RL_MATERIALS.de
    const enMaterial = RL_MATERIALS.en
    assert.deepEqual(deMaterial.card(rlItem("g1"), "lottery"), { verb: "Du bekommst", amount: `80${NB}€`, cases: "in 50 von 100 Fällen", rest: "in den anderen 50 Fällen nichts", spoken: `Du bekommst 80${NB}€ in 50 von 100 Fällen und in den anderen 50 Fällen nichts.` })
    assert.deepEqual(deMaterial.card(rlItem("g1"), "sure"), { verb: "Du bekommst", amount: `40${NB}€`, cases: "sicher, in 100 von 100 Fällen", rest: "", spoken: `Du bekommst sicher 40${NB}€.` })
    assert.deepEqual(deMaterial.card(rlItem("l4"), "sure"), { verb: "Du verlierst", amount: `600${NB}€`, cases: "sicher, in 100 von 100 Fällen", rest: "", spoken: `Du verlierst sicher 600${NB}€.` })
    assert.equal(deMaterial.card(rlItem("l5"), "lottery").rest, "in den anderen 10 Fällen nichts")
    assert.deepEqual(deMaterial.card(rlItem("kg"), "lottery"), { verb: "Du bekommst", amount: `120${NB}€`, cases: "in 50 von 100 Fällen", rest: `in den anderen 50 Fällen 60${NB}€`, spoken: `Du bekommst 120${NB}€ in 50 von 100 Fällen und in den anderen 50 Fällen 60${NB}€.` })
    assert.equal(deMaterial.card(rlItem("kl"), "lottery").spoken, `Du verlierst 120${NB}€ in 50 von 100 Fällen und in den anderen 50 Fällen 60${NB}€.`)
    assert.deepEqual(enMaterial.card(rlItem("g1"), "lottery"), { verb: "You receive", amount: "€80", cases: "in 50 of 100 cases", rest: "nothing in the other 50 cases", spoken: "You receive €80 in 50 of 100 cases and nothing in the other 50 cases." })
    assert.deepEqual(enMaterial.card(rlItem("g1"), "sure"), { verb: "You receive", amount: "€40", cases: "for sure, in 100 of 100 cases", rest: "", spoken: "You receive €40 for sure." })
    assert.equal(enMaterial.card(rlItem("l1"), "sure").spoken, "You lose €40 for sure.")
    assert.equal(enMaterial.card(rlItem("l3"), "lottery").rest, "nothing in the other 25 cases")
    assert.deepEqual(enMaterial.card(rlItem("kg"), "lottery"), { verb: "You receive", amount: "€120", cases: "in 50 of 100 cases", rest: "€60 in the other 50 cases", spoken: "You receive €120 in 50 of 100 cases and €60 in the other 50 cases." })
    assert.equal(enMaterial.card(rlItem("kl"), "lottery").spoken, "You lose €120 in 50 of 100 cases and €60 in the other 50 cases.")
    assert.equal(formatRlEuros(-80, "de"), `−80${NB}€`)
    assert.equal(formatRlEuros(-80, "en"), "−€80")
    // the page texts
    assert.equal(deMaterial.progress(1), "Entscheidung 1 von 14")
    assert.equal(enMaterial.progress(14), "Decision 14 of 14")
    assert.equal(deMaterial.question, "Welches Angebot hättest du lieber?")
    assert.equal(enMaterial.question, "Which offer would you rather have?")
    assert.deepEqual(deMaterial.domainLine, { gain: "Bei dieser Entscheidung bekommst du Geld.", loss: "Bei dieser Entscheidung verlierst du Geld." })
    assert.deepEqual(enMaterial.domainLine, { gain: "In this decision you receive money.", loss: "In this decision you lose money." })
    assert.equal(deMaterial.skip, "Diese Entscheidung auslassen")
    assert.equal(deMaterial.save, "Entscheidung speichern")
    assert.equal(deMaterial.note, "Vorgestellte Beträge, einmal gezogen. Es wird nichts ausgezahlt oder abgezogen.")
    assert.equal(enMaterial.note, "Imagined amounts, drawn once. Nothing is paid out or taken away.")
    assert.equal(deMaterial.comprehension.question, `Bei einem Angebot verlierst du in 20 von 100 gleich wahrscheinlichen Fällen 50${NB}€; in den anderen 80 Fällen verlierst du nichts. Wie groß ist die Wahrscheinlichkeit, dass du 50${NB}€ verlierst?`)
    assert.equal(enMaterial.comprehension.question, "In one offer you lose €50 in 20 of 100 equally likely cases; in the other 80 cases you lose nothing. What is the probability that you lose €50?")
    assert.deepEqual(deMaterial.comprehension.options, { "20": `20${NB}%`, "50": `50${NB}%`, "80": `80${NB}%` })
    assert.equal(deMaterial.comprehension.correction, `20 von 100 entspricht 20${NB}%. Der Betrag und die Wahrscheinlichkeit sind unterschiedliche Angaben.`)
    assert.equal(enMaterial.comprehension.correction, "20 out of 100 corresponds to 20%. The amount and the probability are different pieces of information.")
    assert.equal(deMaterial.ended, "Danke. Dieser Durchgang endet hier; es werden keine Entscheidungen ausgewertet.")
    assert.deepEqual(deMaterial.end, { label: "Aufgabe beenden", question: "Aufgabe jetzt beenden? Deine bisherigen Entscheidungen werden gespeichert, gehen aber nicht in die Klassenauswertung ein.", continueLabel: "Weiter entscheiden", confirm: "Beenden" })
    assert.deepEqual(enMaterial.end, { label: "End task", question: "End the task now? Your decisions so far are saved but do not count in the class results.", continueLabel: "Continue deciding", confirm: "End" })
    assert.equal(deMaterial.prior.question, "Wusstest du schon vor dieser Aufgabe, wie Menschen bei Wahlen dieser Art typischerweise entscheiden, etwa aus Lehrveranstaltungen oder Büchern?")
    assert.deepEqual(deMaterial.prior.options, { yes: "Ja", no: "Nein", unsure: "Unsicher", skipped: "Diese Frage auslassen" })
    assert.deepEqual(enMaterial.prior.options, { yes: "Yes", no: "No", unsure: "Unsure", skipped: "Skip this question" })
    assert.equal(deMaterial.saved, "Deine Entscheidungen sind gespeichert.")
    // the result
    assert.equal(deMaterial.result.pairLabel(5), `200${NB}€ in 90 von 100 Fällen oder sicher 180${NB}€`)
    assert.equal(enMaterial.result.pairLabel(5), "€200 in 90 of 100 cases or €180 for sure")
    assert.equal(deMaterial.result.expectedValue, `Bei jedem der sechs Paare oben ist der sichere Betrag genau der Erwartungswert der Lotterie, zum Beispiel 0,5 × 80${NB}€ = 40${NB}€.`)
    assert.equal(deMaterial.result.pattern("sure", "lottery"), "Bei Gewinnen hast du öfter den sicheren Betrag gewählt, bei Verlusten öfter die Lotterie.")
    assert.equal(enMaterial.result.pattern("even", "sure"), "For gains you chose the sure amount and the lottery equally often; for losses, the sure amount more often.")
    assert.equal(deMaterial.result.controls(1, 1, 0), "Kontrollentscheidungen (ein Angebot war in jedem Fall mindestens so gut wie das andere): das bessere Angebot 1-mal, das andere 1-mal, ausgelassen 0-mal.")
    assert.equal(enMaterial.result.controls(2, 0, 0), "Control decisions (one offer was at least as good as the other in every case): the better offer 2 times, the other 0 times, skipped 0 times.")
    assert.equal(enMaterial.result.controls(1, 0, 1), "Control decisions (one offer was at least as good as the other in every case): the better offer 1 time, the other 0 times, skipped 1 time.")
    assert.equal(deMaterial.result.points(50), "+50")
    assert.equal(deMaterial.result.points(-16.7), "−17")
    assert.equal(deMaterial.result.points(0.2), "0")
    // drafted after the review: an end before the first decision points to no decisions "above"
    assert.equal(deMaterial.result.endedBefore, "Du hast die Aufgabe vor der ersten Entscheidung beendet; es wurden keine Entscheidungen aufgezeichnet.")
    assert.equal(enMaterial.result.endedBefore, "You ended the task before the first decision; no decisions were recorded.")
    // the panel
    assert.equal(deMaterial.panel.formula(5), `0,9 × 200${NB}€ = 180${NB}€`)
    assert.equal(enMaterial.panel.formula(3), "0.75 × €200 = €150")
    assert.equal(deMaterial.panel.lotteryText(1), `80${NB}€ in 50 von 100 Fällen`)
    assert.deepEqual(enMaterial.panel.columns, { lottery: "Lottery", sure: "sure", expected: "Lottery’s expected value" })
    assert.deepEqual(enMaterial.panel.axis, { outcome: "Outcome", loss: "Loss", gain: "Gain", value: "Felt value" })
    assert.deepEqual(deMaterial.panel.axis, { outcome: "Ergebnis", loss: "Verlust", gain: "Gewinn", value: "empfundener Wert" })
    assert.equal(rlLanguage("de"), "de")
    assert.equal(rlLanguage("en"), "en")
    assert.equal(rlLanguage("fr"), "en")
})

// every text a German page of the task renders from the material
function renderedTexts(material: RlMaterial): string[] {
    return [
        ...rlCardTexts(material),
        material.comprehension.status, material.comprehension.question, ...Object.values(material.comprehension.options), material.comprehension.correction, material.comprehension.confirm, material.comprehension.skip,
        material.ended, material.continueLabel, ...Array.from({ length: 14 }, (_, index) => material.progress(index + 1)), material.question, ...Object.values(material.domainLine),
        material.skip, material.save, material.note, material.end.label, material.end.question, material.end.continueLabel, material.end.confirm,
        material.prior.status, material.prior.question, ...Object.values(material.prior.options), material.prior.save, material.saved,
        material.result.title, material.result.repeat, material.result.gainsTile, material.result.lossesTile, material.result.ofCount(2, 6).join(""), material.result.differenceTile,
        material.result.points(17), material.result.points(-50), material.result.pointsUnit,
        ...(["sure", "even", "lottery"] as const).flatMap((gain) => (["sure", "even", "lottery"] as const).map((loss) => material.result.pattern(gain, loss))),
        material.result.tableCaption, ...Object.values(material.result.tableHeader), ...Array.from({ length: 6 }, (_, index) => material.result.pairLabel(index + 1)), ...Object.values(material.result.cell),
        material.result.expectedValue, material.result.controls(1, 1, 0), material.result.controls(2, 0, 0), material.result.checksOut, material.result.tooFew, material.result.endedEarly, material.result.endedBefore, material.result.notSolved,
        material.panel.title, ...Object.values(material.panel.columns), ...Array.from({ length: 6 }, (_, index) => material.panel.lotteryText(index + 1)), ...Array.from({ length: 6 }, (_, index) => material.panel.formula(index + 1)),
        ...[40, 150, 180, 300, 450, 600].map((amount) => material.euros(amount)), ...[-80, -40, 40, 80].map((amount) => material.euros(amount)),
        ...material.panel.stepOne, material.panel.show, material.panel.hide, ...Object.values(material.panel.axis), material.panel.text
    ].filter((text) => text.length > 0)
}

test("no card text of either pool equals a runtime-copy key, and the German interface leaves every material text as it is", () => {
    const keys = new Set<string>()
    for (const taskName of Object.keys(TASK_RUNTIME_COPY_DE)) {
        for (const section of RUNTIME_SECTIONS) {
            const table = getRuntimeReplacementTable("de", taskName, section)
            for (const key of Object.keys(table.exact)) keys.add(key)
            for (const [key] of table.substringEntries) keys.add(key)
        }
    }
    for (const language of MATERIAL_LANGUAGES) {
        const texts = rlCardTexts(RL_MATERIALS[language])
        assert.ok(texts.length >= 100, `${texts.length}`)
        for (const text of texts) assert.ok(!keys.has(text), `${language}: ${text} is a runtime-copy key`)
    }
    // (b) every page, result and panel text of the German pool stays unchanged on a German page
    for (const section of RUNTIME_SECTIONS) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const text of renderedTexts(RL_MATERIALS.de)) assert.equal(applyRuntimeReplacements(text, table), text, `${section}: ${text}`)
    }
    // the instructions and the preview: English in the code, German by the runtime copy
    const instructions = getRuntimeReplacementTable("de", TASK, "instructions")
    assert.equal(applyRuntimeReplacements("Decisions about money", instructions), "Entscheidungen über Geld")
    assert.equal(applyRuntimeReplacements("How to answer", instructions), "So antwortest du")
    assert.equal(applyRuntimeReplacements("Tap or click an offer, then Save decision. You can also skip a decision.", instructions), "Tippe oder klicke auf ein Angebot und dann auf „Entscheidung speichern“. Eine Entscheidung kannst du auch auslassen.")
    assert.equal(applyRuntimeReplacements("One question, 14 decisions, one final question", instructions), "Eine Frage, 14 Entscheidungen, eine Schlussfrage")
    assert.equal(
        applyRuntimeReplacements("You will make 14 decisions, each between two imagined offers involving money. In some decisions you receive money, in others you lose money; for a loss, imagine the amount would be taken from your own money. One offer always names a sure amount. In the other, the amount depends on chance, drawn once. Read both offers and each time choose the one you would rather have. There is no time limit and no going back. No money is paid out or taken away. First comes a short question about probabilities, and one more short question at the end.", instructions),
        "Du triffst 14 Entscheidungen zwischen jeweils zwei vorgestellten Angeboten mit Geld. Bei manchen Entscheidungen bekommst du Geld, bei anderen verlierst du Geld; stell dir bei einem Verlust vor, der Betrag würde von deinem eigenen Geld abgezogen. Ein Angebot nennt immer einen sicheren Betrag. Beim anderen hängt der Betrag vom Zufall ab, der einmal gezogen wird. Lies beide Angebote und wähle jedes Mal das, das du lieber hättest. Es gibt kein Zeitlimit und kein Zurück. Es wird kein Geld ausgezahlt oder abgezogen. Vorher kommt eine kurze Frage zu Wahrscheinlichkeiten, zum Schluss noch eine kurze Frage."
    )
    assert.equal(applyRuntimeReplacements("Two offers per decision", getRuntimeReplacementTable("de", TASK, "runner")), "Zwei Angebote je Entscheidung")
})

// every shipped string of the task: material, catalogue and library texts, the
// presenter's and the design's messages, the runtime copy and the wish
function shippedTexts(): string[] {
    const messageTexts = (messages: Messages) => [
        ...leaves((messages.tasks as Record<string, Record<string, unknown>>).meta[TASK]),
        ...leaves((messages.tasks as Record<string, Record<string, unknown>>).library[TASK]),
        ...Object.entries((((messages.pages as Messages).instructorSession as Messages).results as Messages).presenter as Record<string, unknown>).flatMap(([, group]) =>
            group && typeof group === "object" ? Object.entries(group as Record<string, unknown>).filter(([key]) => key.startsWith("rl") || key.startsWith("risky_lotteries")).flatMap(([, value]) => leaves(value)) : []),
        ...leaves((((messages.pages as Messages).instructorSession as Messages).design as Messages)[TASK]),
        lookup(messages, `pages.instructorSession.projector.taskPanel.${TASK}`),
        lookup(messages, `pages.result.classComparison.taskCaptions.${TASK}`)
    ]
    const runtime = TASK_RUNTIME_COPY_DE[TASK]
    const runtimeTexts = RUNTIME_SECTIONS.flatMap((section) => Object.entries(runtime[section]?.exact ?? {}).flatMap(([key, value]) => [key, value]))
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    const library = taskLibraryInfo[TASK]
    return [
        ...renderedTexts(RL_MATERIALS.de), ...renderedTexts(RL_MATERIALS.en), ...messageTexts(en), ...messageTexts(de), ...runtimeTexts, wish.description.en, wish.description.de, wish.buildNote?.en ?? "", wish.buildNote?.de ?? "",
        library.studentAction, library.principle, library.projectorOutput, library.lectureHallFit, library.resultHint ?? "", library.teachingNote ?? "", ...(library.discussionQuestions ?? []),
        ...RL_PAIR_ROWS.map((row) => row.label)
    ]
}

test("no shipped text carries a verification marker, and every number keeps its unit on the same line", () => {
    const texts = shippedTexts()
    assert.ok(texts.length > 250, `${texts.length}`)
    const marker = /[(;]\s*zu prüfen|zu prüfen\s*\)|to verify/i
    const breakable = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u
    for (const text of texts) {
        assert.doesNotMatch(text, marker, text)
        assert.doesNotMatch(text, breakable, text)
    }
})

test("blindness: the runner's texts (both languages, the final question included) name neither the effect nor the lottery nor the controls", () => {
    for (const [language, material] of Object.entries(RL_MATERIALS)) {
        const runner = [
            ...rlCardTexts(material), material.comprehension.status, material.comprehension.question, ...Object.values(material.comprehension.options), material.comprehension.correction,
            material.comprehension.confirm, material.comprehension.skip, material.ended, material.continueLabel, material.progress(3), material.question, ...Object.values(material.domainLine),
            material.skip, material.save, material.note, material.end.label, material.end.question, material.end.continueLabel, material.end.confirm,
            material.prior.status, material.prior.question, ...Object.values(material.prior.options), material.prior.save, material.saved
        ].join(" ")
        const forbidden = language === "de"
            ? /Reflexion|Risikoaversion|risikoscheu|Erwartungswert|Prospect|Lotterie|Kontrolle/i
            : /reflection|risk aversion|expected value|prospect|lottery|control/i
        assert.doesNotMatch(runner, forbidden, language)
    }
    // the instructions and the preview (English in the code and their German copy)
    const instructions = Object.entries(TASK_RUNTIME_COPY_DE[TASK].instructions?.exact ?? {}).flat().concat(Object.entries(TASK_RUNTIME_COPY_DE[TASK].runner?.exact ?? {}).flat()).join(" ")
    assert.doesNotMatch(instructions, /Reflexion|reflection|Risikoaversion|risk aversion|risikoscheu|Erwartungswert|expected value|Prospect|Lotterie|lottery|Kontrolle|control/i)
    // the neutral student names, the /try description and the principle
    assert.equal(taskDefinitions[TASK].displayName, "Decisions about money")
    assert.equal(lookup(de, `tasks.meta.${TASK}.displayName`), "Entscheidungen über Geld")
    assert.equal(lookup(de, `tasks.meta.${TASK}.description`), "Vierzehn Entscheidungen zwischen zwei vorgestellten Geldangeboten, nach einer Frage zu Wahrscheinlichkeiten")
    assert.equal(lookup(en, `tasks.meta.${TASK}.description`), "Fourteen choices between two imagined money offers, after one question on probabilities")
    assert.equal(lookup(de, `tasks.library.${TASK}.principle`), "Zwischen einem sicheren Betrag und einem Betrag mit Zufall wählen.")
    assert.doesNotMatch(lookup(en, `tasks.library.${TASK}.principle`), /lottery|reflection|risk/i)
})

// --- the order ------------------------------------------------------------------------

test("the order: 2,000 seeds keep every rule, the same seed gives the same order, every decision reaches every allowed position", () => {
    const positions = new Map<RlItemId, Set<number>>()
    for (let seed = 1; seed <= 2000; seed++) {
        const order = rlOrderFromSeed(seed)
        assert.deepEqual(rlOrderProblems(order), [], `seed ${seed}: ${order.join(",")}`)
        assert.deepEqual([...order].sort(), RL_ITEMS.map((item) => item.id).sort())
        order.forEach((id, index) => {
            if (!positions.has(id)) positions.set(id, new Set())
            positions.get(id)!.add(index + 1)
        })
    }
    assert.deepEqual(rlOrderFromSeed(123456), rlOrderFromSeed(123456))
    assert.notDeepEqual(rlOrderFromSeed(1), rlOrderFromSeed(2))
    for (const item of RL_ITEMS) {
        const reached = [...(positions.get(item.id) ?? [])].sort((a, b) => a - b)
        const expected = item.check ? Array.from({ length: 11 }, (_, index) => index + 4) : Array.from({ length: 14 }, (_, index) => index + 1)
        assert.deepEqual(reached, expected, item.id)
    }
    // the checker itself finds every broken rule
    const good = rlOrderFromSeed(77)
    assert.match(rlOrderProblems(["kg", ...good.filter((id) => id !== "kg")]).join(" "), /control kg at 1/)
    assert.match(rlOrderProblems(["g1", "g2", "g3", "g4", "l1", "l2", "kg", "l3", "l4", "kl", "g5", "l5", "g6", "l6"]).join(" "), /more than 3 of one domain in a row/)
    assert.deepEqual(rlParseOrder(good.join(",")), good)
    assert.equal(rlParseOrder("g1,g2"), null)
    assert.equal(rlParseOrder([...good.slice(0, 13), good[0]].join(",")), null)
})

test("the side of the sure card: the server's level, else a draw; the card maps to its offer once", () => {
    assert.equal(rlSureSideFrom({ sureSide: "left" }), "left")
    assert.equal(rlSureSideFrom({ sureSide: "right" }), "right")
    assert.equal(rlSureSideFrom({ sureSide: "middle" }, () => 0.1), "left")
    assert.equal(rlSureSideFrom(undefined, () => 0.9), "right")
    assert.equal(rlAnswerOf("first", "left"), "sure")
    assert.equal(rlAnswerOf("second", "left"), "lottery")
    assert.equal(rlAnswerOf("first", "right"), "lottery")
    assert.equal(rlAnswerOf("second", "right"), "sure")
    assert.equal(rlAnswerOf("skip", "right"), "skipped")
    assert.deepEqual(getAssignmentDesign(taskDefinitions[TASK], {}), { counterbalance: [{ key: "sureSide", levels: ["left", "right"] }] })
})

// --- scoring --------------------------------------------------------------------------

test("the summary: exactly the specification's 47 keys; shares, the difference, tendencies and the mirror pattern of a hand-made run", () => {
    const summary = computeRiskyLotteriesSummary(run({ gains: "SSRSSS", losses: "RRSRRR" }))
    assert.equal(Object.keys(summary).length, 47)
    assert.deepEqual(Object.keys(summary).sort(), [...RL_SUMMARY_KEYS].sort())
    assert.equal(summary.gainChoices, "SSRSSS")
    assert.equal(summary.lossChoices, "RRSRRR")
    assert.deepEqual([summary.gainValid, summary.gainRisky, summary.lossValid, summary.lossRisky], [6, 1, 6, 5])
    assert.equal(summary.gainRiskyPct, 16.7)
    assert.equal(summary.lossRiskyPct, 83.3)
    assert.equal(summary.reflectionDiff, 66.7)
    assert.equal(summary.gainTendency, "sure")
    assert.equal(summary.lossTendency, "lottery")
    assert.equal(summary.fullReflection, 100)
    // per probability: g1 g2 at 50, g3 g4 at 75, g5 g6 at 90
    assert.deepEqual([summary.gain50Pct, summary.gain75Pct, summary.gain90Pct], [0, 50, 0])
    assert.deepEqual([summary.loss50Pct, summary.loss75Pct, summary.loss90Pct], [100, 50, 100])
    assert.deepEqual([summary.checkGain, summary.checkLoss, summary.checksPassed, summary.checksFailed], ["R", "S", 2, 0])
    assert.deepEqual([summary.comprehension, summary.comprehensionAttempts], ["passed", 1])
    assert.deepEqual([summary.complete, summary.skipped, summary.endedEarly, summary.aborted, summary.abortPhase], [true, false, false, false, null])
    assert.deepEqual([summary.evaluable, summary.repeat, summary.qualityExclude], [true, false, false])
    assert.equal(summary.priorKnowledge, "no")
    assert.deepEqual([summary.suspectCount, summary.timeoutRate, summary.timeoutWarning, summary.suspectWarning], [0, 0, false, false])
    assert.equal(summary.language, "en")
    assert.equal(summary.materialVersion, "risky-lotteries-en-1")
    assert.equal(summary.seed, 4242)
    assert.equal(summary.sureSide, "left")
    assert.equal(summary.order, rlOrderFromSeed(4242).join(","))
    assert.equal(summary.decisionMs, Array.from({ length: 14 }, () => "4000").join(","))
    assert.equal(summary.medianDecisionMs, 4000)
    assert.equal(summary.durationSec, 60)
    assert.equal(summary.skippedDecisions, 0)
    assert.equal(summary.fastDecisions, 0)
    // the headline from the counts: equal to the stored difference within 0.05 points
    const headline = taskDefinitions[TASK].distribution.getValue(summary as unknown as Record<string, unknown>)
    assert.ok(headline !== null && Math.abs(headline - (500 / 6 - 100 / 6)) < 1e-9)
    assert.ok(Math.abs((headline as number) - (summary.reflectionDiff as number)) <= 0.05)
})

test("the 4-of-6 rule, tendencies at exactly half, skipped and unreached decisions, the times", () => {
    // 3 valid gains (three skipped): no share, no difference, no tendency, not evaluable
    const few = computeRiskyLotteriesSummary(run({ gains: "S-R--S", losses: "RRSRRR" }))
    assert.deepEqual([few.gainValid, few.gainRiskyPct, few.reflectionDiff, few.gainTendency, few.fullReflection], [3, null, null, null, null])
    assert.equal(few.lossRiskyPct, 83.3)
    assert.equal(few.evaluable, false)
    assert.equal(few.skippedDecisions, 3)
    assert.equal(few.qualityExclude, false)
    // 4 valid: a share of one decimal
    const four = computeRiskyLotteriesSummary(run({ gains: "SR-R-S", losses: "RRSRRR" }))
    assert.deepEqual([four.gainValid, four.gainRisky, four.gainRiskyPct, four.gainTendency], [4, 2, 50, "even"])
    assert.equal(four.evaluable, true)
    assert.equal(four.fullReflection, 0)
    // per probability with one valid decision: 0 or 100; none: null
    assert.deepEqual([four.gain50Pct, four.gain75Pct, four.gain90Pct], [50, 100, 0])
    const none50 = computeRiskyLotteriesSummary(run({ gains: "--RSSS", losses: "RRSRRR" }))
    assert.equal(none50.gain50Pct, null)
    // fast decisions and the median in the order shown
    const fast = computeRiskyLotteriesSummary(run({ ms: (index) => (index < 3 ? 900 : 5000 + index) }))
    assert.equal(fast.fastDecisions, 3)
    assert.equal(fast.medianDecisionMs, 5007)
    assert.equal(fast.decisionMs?.split(",").slice(0, 4).join(","), "900,900,900,5003")
    // a lottery share of 1 of 6 against 2 of 6 (the rounding boundary of the paired panel)
    const boundary = computeRiskyLotteriesSummary(run({ gains: "RSSSSS", losses: "RRSSSS" }))
    assert.equal(boundary.reflectionDiff, 16.7)
    assert.ok(Math.abs((rlDiffFromCounts(boundary as unknown as Record<string, unknown>) as number) - 100 / 6) < 1e-12)
})

test("the controls: every combination counts in checksPassed / checksFailed, a skip in neither, and each complete run sits in exactly one control row", () => {
    const cases: Array<[Code, Code, number, number, string]> = [
        ["R", "S", 2, 0, "both"],
        ["S", "S", 1, 1, "one"],
        ["R", "R", 1, 1, "one"],
        ["S", "R", 0, 2, "two"],
        ["-", "S", 1, 0, "skipped"],
        ["-", "-", 0, 0, "skipped"],
        ["S", "-", 0, 1, "one"],
        ["-", "R", 0, 1, "one"]
    ]
    for (const [kg, kl, passed, failed, row] of cases) {
        const summary = person({ kg, kl })
        assert.deepEqual([summary.checksPassed, summary.checksFailed], [passed, failed], `${kg}${kl}`)
        assert.equal(rlControlRow(summary), row, `${kg}${kl}`)
        assert.equal(summary.evaluable, failed < 2, `${kg}${kl}`)
        assert.equal(summary.qualityExclude, failed === 2, `${kg}${kl}`)
    }
    // a repeat or an incomplete run is in no control row
    assert.equal(rlControlRow(person({ repeat: true })), null)
    assert.equal(rlControlRow(person({ gains: "SSRS..", losses: "......", kg: ".", kl: ".", aborted: true })), null)
})

test("the question on probabilities, the end of the task, repeats and the final question", () => {
    // solved at the second attempt: decisions with 2 attempts
    const second = person({ comprehension: "second" })
    assert.deepEqual([second.comprehension, second.comprehensionAttempts, second.evaluable], ["passed", 2, true])
    // wrong twice or skipped: no decision, no final question, skipped
    for (const outcome of ["failed", "skipped"] as const) {
        const ended = person({ comprehension: outcome })
        assert.deepEqual([ended.comprehension, ended.skipped, ended.complete, ended.priorKnowledge, ended.evaluable, ended.decisionMs, ended.durationSec], [outcome, true, false, null, false, null, null], outcome)
        assert.equal(ended.gainChoices, "......")
        assert.equal(ended.checkGain, ".")
        assert.equal(ended.reflectionDiff, null)
    }
    // ended after five saved decisions: aborted, ended early, the five in the strings, no final question
    const order = rlOrderFromSeed(4242)
    const firstFive = new Set(order.slice(0, 5))
    const codeFor = (id: RlItemId, code: Code) => (firstFive.has(id) ? code : ".")
    const gains = RL_GAIN_ITEMS.map((id) => codeFor(id, "S")).join("")
    const losses = RL_LOSS_ITEMS.map((id) => codeFor(id, "R")).join("")
    const aborted = person({ gains, losses, kg: codeFor("kg", "R") as Code, kl: codeFor("kl", "S") as Code, aborted: true, prior: null })
    assert.deepEqual([aborted.aborted, aborted.endedEarly, aborted.skipped, aborted.complete, aborted.abortPhase, aborted.evaluable, aborted.priorKnowledge], [true, true, false, false, "decisions", false, null])
    assert.equal((aborted.decisionMs as string).split(",").filter((value) => value !== "").length, 5)
    assert.equal(`${aborted.gainChoices}${aborted.lossChoices}${aborted.checkGain}${aborted.checkLoss}`.replace(/\./g, "").length, 5)
    // ended before the first decision: skipped, not ended early
    const before = person({ gains: "......", losses: "......", kg: ".", kl: ".", aborted: true, prior: null })
    assert.deepEqual([before.aborted, before.endedEarly, before.skipped], [true, false, true])
    // a repeat: out of the class values, counted apart
    const repeat = person({ repeat: true })
    assert.deepEqual([repeat.repeat, repeat.qualityExclude, repeat.evaluable], [true, true, false])
    // the final question changes no value
    for (const answer of ["yes", "no", "unsure", "skipped"] as const) {
        const summary = person({ prior: answer })
        assert.equal(summary.priorKnowledge, answer)
        assert.equal(summary.evaluable, true)
        assert.equal(summary.reflectionDiff, 66.7)
    }
    assert.equal(person({ prior: null }).priorKnowledge, null)
    // the comprehension and the final question are not scored trials
    for (const record of run()) {
        if (record.kind === "comprehension" || record.kind === "prior") assert.equal(record.isPractice, true)
    }
})

test("the worst case keeps the server's limits: at most 50 keys, strings of at most 400 characters, a body of at most 16 KB", () => {
    const worst = summaryOf(run({ gains: "R-R-R-", losses: "-R-R-R", kg: "-", kl: "-", ms: 99_999_999, language: "de", seed: 2147483647, prior: "unsure", durationSec: 99999 }))
    const keys = Object.keys(worst)
    assert.equal(keys.length, 47)
    for (const [key, value] of Object.entries(worst)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
        assert.ok(value === null || ["string", "number", "boolean"].includes(typeof value), key)
    }
    // a decision time is capped at 7 digits
    assert.ok((worst.decisionMs as string).split(",").every((value) => value === "" || value === "9999999"))
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD12", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: RISKY_LOTTERIES_TASK_VERSION, summary: worst,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 14, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-31T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(event).ok)
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") <= 16 * 1024)
    assert.equal(computeRiskyLotteriesSummary([]).language, null)
    assert.equal(Object.keys(computeRiskyLotteriesSummary([])).length, 47)
})

// --- the class view ---------------------------------------------------------------------

// a class: four mirror patterns, a both-sure, a both-lottery, an even, a reverse,
// a person at the rounding boundary, one both-controls-wrong (excluded), a
// comprehension failure, an early end, a repeat (excluded) and a German run
function classOf(): { counted: Array<Record<string, unknown>>; excluded: Array<Record<string, unknown>> } {
    const all = [
        person({ gains: "SSRSSS", losses: "RRSRRR", prior: "yes" }),
        person({ gains: "SSSSSS", losses: "RRRRRR", prior: "no", sureSide: "right" }),
        person({ gains: "SRSSSS", losses: "RRRSRR", prior: "no" }),
        person({ gains: "SSSSRS", losses: "RRRRRS", prior: "unsure", sureSide: "right" }),
        person({ gains: "SSSSSS", losses: "SSSRSS", prior: "no" }),
        person({ gains: "RRRSRR", losses: "RRRRRR", prior: "skipped", sureSide: "right" }),
        person({ gains: "RRRSSS", losses: "RSRSRS", prior: "no", language: "de" }),
        person({ gains: "RRRRSS", losses: "SSRSSS", prior: "no", sureSide: "right" }),
        person({ gains: "RSSSSS", losses: "RRSSSS", prior: "yes", kg: "-" }),
        person({ gains: "SSSSSS", losses: "RRRRRR", kg: "S", kl: "R" }),
        person({ comprehension: "failed" }),
        person({ gains: "SSRS..", losses: "RR....", kg: ".", kl: ".", aborted: true, prior: null }),
        person({ gains: "SSSSSS", losses: "RRRRRR", repeat: true })
    ]
    return { counted: all.filter((summary) => summary.qualityExclude !== true), excluded: all.filter((summary) => summary.qualityExclude === true) }
}

test("the class view: the headline is the mean of the personal differences from the counts, the paired panel equals it exactly, the figure and the lines", () => {
    const { counted, excluded } = classOf()
    const presenter = presenterOf(counted, excluded)
    const values = counted.map((summary) => taskDefinitions[TASK].distribution.getValue(summary)).filter((value): value is number => value !== null)
    assert.equal(values.length, 9)
    const hero = presenter.hero.metric!
    assert.equal(hero.count, 9)
    assert.equal(hero.mean, values.reduce((sum, value) => sum + value, 0) / values.length)
    assert.ok(hero.ciLow >= -100 && hero.ciHigh <= 100)
    assert.equal(presenter.hero.value.signed, true)
    assert.equal(presenter.hero.value.unitLabelKey, `${PRESENTER}.units.points`)
    // the paired panel: losses minus gains of the same persons, exactly the headline
    const paired = buildPairedContrast(TASK, counted)!
    assert.equal(paired.pairs.length, 9)
    assert.equal(paired.stats!.meanDiff, hero.mean)
    assert.equal(paired.labelAKey, `${PRESENTER}.labels.rlGains`)
    assert.equal(paired.labelBKey, `${PRESENTER}.labels.rlLosses`)
    // the main figure: two series of the same persons, with lines per person and the 50 % line
    const plot = presenter.plot!
    assert.deepEqual(plot.series.map((series) => series.id), ["gains", "losses"])
    assert.deepEqual(plot.series.map((series) => series.metric!.count), [9, 9])
    assert.equal(plot.individuals?.length, 9)
    assert.deepEqual(plot.references?.map((reference) => [reference.id, reference.value]), [["half", 50]])
    assert.equal(plot.titleKey, `${PRESENTER}.labels.rlPlotTitle`)
    assert.equal(plot.domain, "percent")
    assert.equal(plot.showCounts, true)
    // the mirror card: the share with the pattern (Wilson) over the persons of the headline
    const mirror = presenter.cards.find((card) => card.id === "mirror")!.metric!
    const mirrors = counted.filter((summary) => taskDefinitions[TASK].distribution.getValue(summary) !== null && summary.fullReflection === 100).length
    assert.equal(mirror.count, 9)
    assert.equal(mirror.mean, (100 * mirrors) / 9)
    // the dots, the direction line under the headline
    assert.equal(presenter.heroDots?.values.length, 9)
    assert.equal(presenter.heroDots?.reference, 0)
    const direction = presenter.annotations?.find((line) => line.id === "rlDirection")
    assert.equal(direction?.key, `${PRESENTER}.annotations.risky_lotteries_direction`)
    const counts = rlDirectionCounts(counted)
    assert.deepEqual(direction?.params, counts)
    assert.equal(counts.pos + counts.zero + counts.neg, 9)
    assert.deepEqual(counts, { pos: 7, zero: 1, neg: 1 })
    assert.deepEqual(riskyLotteriesAnnotations(0, counted), [])
    // the main-result line and its reasons
    assert.equal(presenter.mainResult?.valid, 9)
    const reasons = Object.fromEntries((presenter.mainResult?.reasons ?? []).map((reason) => [reason.id, reason.count]))
    assert.deepEqual(reasons, { repeat: 1, comprehension: 1, aborted: 1, checks: 1, tooFew: 0 })
})

test("the 3 x 3 table of the personal tendencies, the six pairs one by one and the overlay by probability", () => {
    const { counted, excluded } = classOf()
    const presenter = presenterOf(counted, excluded)
    const table = presenter.levelCounts!
    assert.deepEqual(table.rows.map((row) => row.id), ["sure", "even", "lottery"])
    assert.deepEqual(table.columns.map((column) => column.id), ["sure", "even", "lottery"])
    const totals = table.rows.map((row) => row.totals)
    assert.deepEqual(totals, [[2, 0, 4], [0, 1, 0], [1, 0, 1]])
    assert.equal(table.crossTable?.total, 9)
    assert.equal(table.crossTable?.rowTitleKey, `${PRESENTER}.labels.rlForGains`)
    assert.equal(table.crossTable?.columnTitleKey, `${PRESENTER}.labels.rlForLosses`)
    // the pairs: language-neutral rows, losses before gains, Wilson cells over the persons of the headline
    const breakdown = presenter.itemBreakdown!
    assert.deepEqual(breakdown.rows.map((row) => row.label), [`50${NB}% · 80 / 40`, `50${NB}% · 600 / 300`, `75${NB}% · 200 / 150`, `75${NB}% · 800 / 600`, `90${NB}% · 200 / 180`, `90${NB}% · 500 / 450`])
    assert.deepEqual(breakdown.columns.map((column) => column.id), ["losses", "gains"])
    assert.equal(breakdown.count, 9)
    const first = breakdown.rows[0].cells
    assert.equal(first[0]!.count, 9)
    assert.equal(first[1]!.count, 9)
    assert.notEqual(breakdown.balanced.amount, null)
    assert.equal(breakdown.imbalanced, false)
    // the overlay: 50, 75 and 90 % for gains (solid circles) and losses (dashed open squares) in a disclosure
    const figure = presenter.supplementary?.find((item) => item.id === "byProbability")!
    assert.equal(figure.disclosure?.id, "byProbability")
    assert.equal(figure.plot.overlay, true)
    assert.deepEqual(figure.plot.categories?.map((category) => category.labelKey), [`${PRESENTER}.labels.rlP50`, `${PRESENTER}.labels.rlP75`, `${PRESENTER}.labels.rlP90`])
    assert.deepEqual(figure.plot.groups?.map((group) => [group.id, group.lineStyle, group.marker?.shape, group.marker?.fill]), [["gains", "solid", "circle", "filled"], ["losses", "dashed", "square", "open"]])
    assert.equal(figure.count, 9)
    // every plot option holds, the figure ids are unique
    const definition = getPresenterDefinition(TASK)!
    assert.equal(definition, riskyLotteriesPresenter)
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const item of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(item.plot), [], item.id)
    assert.deepEqual(presenterFigureIdProblems(definition), [])
})

test("the methods block: material, side, the question, the four control rows dividing the complete runs, skips, ends, repeats, the final question, the times; the mixed-language warning", () => {
    const { counted, excluded } = classOf()
    const presenter = presenterOf(counted, excluded)
    const rows = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.deepEqual(rows, {
        runsDe: 1, runsEn: 11, sureLeft: 8, sureRight: 4, passedFirst: 11, passedSecond: 0, failed: 1, skippedQuestion: 0,
        checksBoth: 8, checksSkipped: 1, checksOne: 0, checksTwo: 1, skippedDecisions: 1, fastDecisions: 0, aborted: 1, repeats: 1,
        priorYes: 2, priorNo: 5, priorUnsure: 1, priorSkipped: 1, decisionMs: 4000, duration: 60
    })
    // the four control rows divide the complete runs without repeats
    const complete = [...counted, ...excluded].filter((summary) => summary.complete === true && summary.repeat !== true).length
    assert.equal((rows.checksBoth as number) + (rows.checksSkipped as number) + (rows.checksOne as number) + (rows.checksTwo as number), complete)
    assert.deepEqual(presenter.methods?.warnings.map((warning) => warning.id), ["mixedLanguages"])
    assert.equal(presenterOf([person()]).methods?.warnings.length, 0)
    assert.equal(presenter.methods?.rows.find((row) => row.id === "decisionMs")?.value.format, "ms")
    // the methods row groups its digits: "6,616" in English, "6.616" in German
    const decisionMsSpec = presenter.methods?.rows.find((row) => row.id === "decisionMs")?.value
    assert.ok(decisionMsSpec)
    assert.equal(formatPresenterNumber(6616, decisionMsSpec, "en"), "6,616")
    assert.equal(formatPresenterNumber(6616, decisionMsSpec, "de"), "6.616")
})

test("empty and small groups: nobody evaluable, only excluded runs, one person, two to nine persons", () => {
    const nobody = presenterOf([person({ comprehension: "failed" }), person({ gains: "S--S-S", losses: "RRSRRR" })])
    assert.equal(nobody.emptyKey, `${PRESENTER}.emptyStates.risky_lotteries`)
    assert.ok(nobody.methods)
    assert.deepEqual(Object.fromEntries((nobody.mainResult?.reasons ?? []).map((reason) => [reason.id, reason.count])), { repeat: 0, comprehension: 1, aborted: 0, checks: 0, tooFew: 1 })
    const onlyExcluded = presenterOf([], [person({ repeat: true }), person({ kg: "S", kl: "R" })])
    assert.equal(onlyExcluded.emptyKey, `${PRESENTER}.emptyStates.risky_lotteries_allExcluded`)
    assert.equal(onlyExcluded.methods?.rows.find((row) => row.id === "repeats")?.amount, 1)
    assert.equal(onlyExcluded.methods?.rows.find((row) => row.id === "checksTwo")?.amount, 1)
    const single = presenterOf([person()])
    assert.equal(single.singleObservation, true)
    assert.equal(single.smallGroup, undefined)
    const small = presenterOf([person(), person({ gains: "SSSSSS" })])
    assert.equal(small.smallGroup, true)
    assert.equal(small.smallGroupKey, `${PRESENTER}.smallGroupNotes.risky_lotteries`)
    const ten = presenterOf(Array.from({ length: 10 }, () => person()))
    assert.equal(ten.smallGroup, undefined)
})

test("the paired panel equals the headline also at rounding boundaries (1 of 6 against 2 of 6, 4 of 5 against 2 of 4)", () => {
    const boundary = [
        person({ gains: "RSSSSS", losses: "RRSSSS" }),
        person({ gains: "RRSSS-", losses: "RR-S-S" }),
        person({ gains: "RRRRS-", losses: "RR-SS-" }),
        person({ gains: "SSSSSR", losses: "RSRSRS" })
    ]
    const presenter = presenterOf(boundary)
    const paired = buildPairedContrast(TASK, boundary)!
    assert.equal(paired.stats!.meanDiff, presenter.hero.metric!.mean)
    for (const summary of boundary) {
        const value = taskDefinitions[TASK].distribution.getValue(summary) as number
        assert.ok(Math.abs(value - (summary.reflectionDiff as number)) <= 0.05)
    }
})

test("the presenter's and the design's message keys exist in both languages, in the specification's wording", () => {
    const keys = [
        `${PRESENTER}.axes.rlLotteryShare`, `${PRESENTER}.emptyStates.risky_lotteries`, `${PRESENTER}.emptyStates.risky_lotteries_allExcluded`,
        `${PRESENTER}.smallGroupNotes.risky_lotteries`, `${PRESENTER}.levelCountsDescriptions.risky_lotteries`, `${PRESENTER}.itemBreakdownDescriptions.risky_lotteries`,
        `${PRESENTER}.itemBreakdownMissing.risky_lotteries`, `${PRESENTER}.itemBreakdownImbalance.risky_lotteries`, `${PRESENTER}.supplementaryDescriptions.risky_lotteries_byProbability`,
        `${PRESENTER}.methodsDescriptions.risky_lotteries`, `${PRESENTER}.methodsWarnings.risky_lotteries_mixedLanguages`, `${PRESENTER}.annotations.risky_lotteries_direction`,
        "pages.instructorSession.projector.taskPanel.risky_lotteries", "pages.result.classComparison.taskCaptions.risky_lotteries",
        "pages.instructorSession.design.risky_lotteries.factors.sureSide", "pages.instructorSession.design.risky_lotteries.factorNames.sureSide",
        "pages.instructorSession.design.risky_lotteries.levels.left.name", "pages.instructorSession.design.risky_lotteries.levels.right.name"
    ]
    for (const key of keys) {
        assert.ok(lookup(en, key).length > 0, key)
        assert.ok(lookup(de, key).length > 0, key)
    }
    assert.equal(lookup(de, `${PRESENTER}.smallGroupNotes.risky_lotteries`), "Kleine Gruppe – der Unterschied kann deutlich schwanken.")
    assert.equal(lookup(en, `${PRESENTER}.emptyStates.risky_lotteries`), "As soon as someone has saved at least 4 of 6 decisions for gains and for losses, the difference appears here.")
    assert.equal(lookup(de, "pages.instructorSession.design.risky_lotteries.factorNames.sureSide"), "Seite des sicheren Betrags")
    assert.equal(lookup(de, "pages.instructorSession.design.risky_lotteries.levels.left.name"), "erste (linke) Karte")
    assert.equal(lookup(en, "pages.instructorSession.design.risky_lotteries.levels.right.name"), "second (right) card")
    assert.equal(lookup(de, "pages.instructorSession.projector.taskPanel.risky_lotteries"), "Auflösung")
    assert.equal(lookup(de, `tasks.meta.${TASK}.distribution.label`), "Lotterie gewählt: Verluste minus Gewinne (Punkte)")
    assert.equal(lookup(en, `tasks.meta.${TASK}.distribution.label`), "Lottery chosen: losses minus gains (points)")
    assert.equal(lookup(de, `${PRESENTER}.labels.rlP50`), `50${NB}%`)
    const say = (messages: Messages, locale: string) => createTranslator({ locale, messages: messages as never }) as unknown as (key: string, values: Record<string, number>) => string
    assert.equal(say(de, "de")(`${PRESENTER}.annotations.risky_lotteries_direction`, { pos: 7, zero: 1, neg: 2 }), "Mehr Lotterie bei Verlusten: 7 · gleich: 1 · mehr Lotterie bei Gewinnen: 2")
    assert.equal(say(en, "en")(`${PRESENTER}.annotations.risky_lotteries_direction`, { pos: 3, zero: 0, neg: 1 }), "More lottery for losses: 3 · equal: 0 · more lottery for gains: 1")
})

// --- simulation -----------------------------------------------------------------------

test("the simulation: 20,000 persons hit every rate of the specification's table within 3 points, the mean difference 28.8 ± 3 points", () => {
    const random = seededRandom(20261031)
    const people: RlSummary[] = Array.from({ length: 20000 }, (_, index) => computeRiskyLotteriesSummary(simulateRiskyLotteriesRecords(random, { sureSide: index % 2 === 0 ? "left" : "right", language: "en" })))
    const near = (actual: number, target: number, label: string) => assert.ok(Math.abs(actual - target) <= 0.03, `${label}: ${actual.toFixed(4)} vs ${target}`)
    const share = (list: RlSummary[], matches: (summary: RlSummary) => boolean) => list.filter(matches).length / list.length
    near(share(people, (summary) => summary.comprehension === "passed" && summary.comprehensionAttempts === 1), RL_SIMULATION.comprehension.first, "first")
    near(share(people, (summary) => summary.comprehension === "passed" && summary.comprehensionAttempts === 2), RL_SIMULATION.comprehension.second, "second")
    near(share(people, (summary) => summary.comprehension === "failed"), RL_SIMULATION.comprehension.failed, "failed")
    near(share(people, (summary) => summary.comprehension === "skipped"), RL_SIMULATION.comprehension.skipped, "skipped")
    const passed = people.filter((summary) => summary.comprehension === "passed")
    near(share(passed, (summary) => summary.aborted), RL_SIMULATION.abort, "aborted")
    // the lottery shares per decision (gains .3125, losses .60), over the saved main decisions with an offer
    const decisions = (domain: "gain" | "loss") => passed.flatMap((summary) => (domain === "gain" ? summary.gainChoices : summary.lossChoices).split("").filter((code) => code === "R" || code === "S"))
    near(decisions("gain").filter((code) => code === "R").length / decisions("gain").length, 0.3125, "lottery for gains")
    near(decisions("loss").filter((code) => code === "R").length / decisions("loss").length, 0.6, "lottery for losses")
    // the controls: .06 the other offer each
    const controls = passed.flatMap((summary) => [summary.checkGain === "S" ? 1 : summary.checkGain === "R" ? 0 : null, summary.checkLoss === "R" ? 1 : summary.checkLoss === "S" ? 0 : null]).filter((value): value is number => value !== null)
    near(controls.reduce((sum, value) => sum + value, 0) / controls.length, RL_SIMULATION.controlOther, "control other")
    // skips per decision
    const reached = passed.flatMap((summary) => `${summary.gainChoices}${summary.lossChoices}${summary.checkGain}${summary.checkLoss}`.split("").filter((code) => code !== "."))
    near(reached.filter((code) => code === "-").length / reached.length, RL_SIMULATION.skip, "skips")
    // the final question of everyone who saved all 14 decisions
    const complete = people.filter((summary) => summary.complete)
    for (const [answer, rate] of Object.entries(RL_SIMULATION.prior)) near(share(complete, (summary) => summary.priorKnowledge === answer), rate, `prior ${answer}`)
    assert.ok(people.filter((summary) => !summary.complete).every((summary) => summary.priorKnowledge === null))
    // the mean difference of the evaluable persons
    const differences = people.map((summary) => taskDefinitions[TASK].distribution.getValue(summary as unknown as Record<string, unknown>)).filter((value): value is number => value !== null)
    const mean = differences.reduce((sum, value) => sum + value, 0) / differences.length
    assert.ok(Math.abs(mean - 28.8) <= 3, `mean difference ${mean.toFixed(2)}`)
    // the times stay in their ranges, every summary keeps its limits
    assert.ok(passed.every((summary) => summary.medianDecisionMs === null || (summary.medianDecisionMs >= 2500 && summary.medianDecisionMs <= 15000)))
    assert.ok(people.every((summary) => summary.repeat === false && summary.suspectCount === 0 && Object.keys(summary).length === 47))
    // both sides as assigned
    assert.equal(share(people, (summary) => summary.sureSide === "left"), 0.5)
})

test("the rehearsal reconciler: the assigned side, the seed's language, fresh runs scored by the task's own summary; 'Simulate class' builds a consistent class", () => {
    const random = seededRandom(7)
    const variant = reconcileSimulatedRiskyLotteriesSummary({ sureSide: "right", language: "de", reflectionDiff: 12345 }, { language: "de", sureSide: "left" }, random)
    assert.equal(variant.sureSide, "right")
    assert.equal(variant.language, "de")
    assert.equal(variant.materialVersion, "risky-lotteries-de-1")
    assert.notEqual(variant.reflectionDiff, 12345)
    assert.equal(reconcileSimulatedRiskyLotteriesSummary({}, { language: "en" }, random).language, "en")
    const seedSummary = summaryOf(run({ language: "de" }))
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "RL0048", clientId: "seed", summaryId: "seed", taskName: TASK, taskVersion: RISKY_LOTTERIES_TASK_VERSION, summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 14, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-31T10:00:00.000Z"
    }
    const rng = seededRandom(99)
    const events = Array.from({ length: 25 }, (_, index) => buildSimulatedSummaryEvent(seed, { rng, clientId: `sim-${index}`, summaryId: `sim-${index}`, assignment: { sureSide: index % 2 === 0 ? "left" : "right" } }))
    const summaries = events.map((event) => event.summary as Record<string, unknown>)
    for (const [index, summary] of summaries.entries()) {
        assert.equal(summary.language, "de")
        assert.equal(summary.sureSide, index % 2 === 0 ? "left" : "right")
        assert.equal(Object.keys(summary).length, 47)
        if (summary.reflectionDiff !== null) assert.ok(Math.abs((rlDiffFromCounts(summary) as number) - (summary.reflectionDiff as number)) <= 0.05)
    }
    const presenter = presenterOf(summaries.filter((summary) => summary.qualityExclude !== true), summaries.filter((summary) => summary.qualityExclude === true))
    const values = summaries.map((summary) => taskDefinitions[TASK].distribution.getValue(summary)).filter((value): value is number => value !== null)
    assert.equal(presenter.hero.metric!.count, values.length)
    assert.equal(presenter.hero.metric!.mean, values.reduce((sum, value) => sum + value, 0) / values.length)
})

// --- registration -----------------------------------------------------------------------

test("the registration: Experimental, held until the reveal, closed by it, an observed value in the rankings, no settings, phones in portrait", () => {
    const definition = taskDefinitions[TASK]
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.status, "experimental")
    assert.equal(definition.experimental, true)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    // the owner's F2-C: ranked as an observed value without medals
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.steps, undefined)
    assert.equal(definition.distribution.benchmark, undefined)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.configFields, [])
    assert.deepEqual(definition.validateConfig({ anything: 1 }), {})
    assert.equal("requiredSummaryKeys" in definition, false)
    assert.equal(definition.minStage, undefined)
    assert.equal(definition.instructorName, "Risky lotteries: risk aversion and the reflection effect")
    assert.equal(definition.mobileTouchHint, "Tap an offer, then tap Save decision. Portrait is fine.")
    assert.equal(lookup(de, `tasks.meta.${TASK}.mobileTouchHint`), "Tippe auf ein Angebot und dann auf „Entscheidung speichern“. Hochformat ist in Ordnung.")
    assert.equal(lookup(de, `tasks.meta.${TASK}.instructorName`), "Riskante Lotterien: Risikoaversion und Reflexionseffekt")
    // the headline only for an evaluable run the quality rule keeps
    assert.ok(Math.abs((definition.distribution.getValue({ evaluable: true, qualityExclude: false, gainRisky: 1, gainValid: 6, lossRisky: 5, lossValid: 6 }) as number) - 400 / 6) < 1e-9)
    assert.equal(definition.distribution.getValue({ evaluable: false, gainRisky: 1, gainValid: 6, lossRisky: 5, lossValid: 6 }), null)
    assert.equal(definition.distribution.getValue({ evaluable: true, qualityExclude: true, gainRisky: 1, gainValid: 6, lossRisky: 5, lossValid: 6 }), null)
    assert.equal(definition.distribution.getValue({ evaluable: true, gainRisky: 1, gainValid: 0, lossRisky: 5, lossValid: 6 }), null)
    const library = taskLibraryInfo[TASK]
    assert.equal(library.categoryId, "judgement_decision")
    assert.equal(library.teachingLevel, "Introductory")
    assert.equal(library.isCoreTask, false)
    assert.equal(library.discussionQuestions?.length, 3)
    // the duration: 129.8 s, no time limits; the numbers of the model are the task's timing
    assert.equal(estimateTaskDurationMs(TASK), 129800)
    assert.equal(estimateTaskDurationMs(TASK, undefined, "limit"), 129800)
    assert.deepEqual(getTaskDurationRange(TASK), { min: 3, max: 5 })
    const model = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/taskDuration.ts"), "utf8")
    const start = model.indexOf("risky_lotteries: (_config, respond) => {")
    const block = model.slice(start, model.indexOf("return respond(QUESTION_MS)", start))
    assert.ok(start > 0 && block.length > 0)
    assert.match(block, new RegExp(`const DECISIONS = ${RL_STRUCTURE.DECISIONS}\\b`))
    assert.match(block, new RegExp(`const BETWEEN_MS = ${RL_TIMING.BETWEEN_MS}\\b`))
    assert.match(block, new RegExp(`const DONE_MS = ${RL_TIMING.DONE_MS}\\b`))
    // the wish is built, with its release, the task and the specification's description
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    assert.equal(wish.status, "built")
    assert.equal(wish.builtIn, "v0.20.1")
    assert.equal(wish.taskName, TASK)
    assert.equal(wish.title.de, "Riskante Lotterien: Risikoaversion und Reflection Effect")
    assert.match(wish.description.en, /^Choices between a sure amount and a gamble with the same expected value \(in 50, 75 or 90 of 100 cases\), for imagined gains and the same amounts as losses \(after Kahneman & Tversky, 1979\)\./)
    assert.match(wish.buildNote!.de, /Verlustaversion, kleine Wahrscheinlichkeiten und echtes Geld sind nicht enthalten\.$/)
})

test("the literature check is applied: the Ruggeri et al. clause reads as corrected, no numbers of the studies, only confirmed citations", () => {
    const fitEn = taskLibraryInfo[TASK].lectureHallFit
    const fitDe = lookup(de, `tasks.library.${TASK}.lectureHallFit`)
    assert.ok(fitEn.includes("a large replication with imagined amounts in 19 countries largely confirmed the 1979 findings, with some attenuation (Ruggeri et al., 2020)."))
    assert.ok(fitDe.includes("eine große Replikation mit vorgestellten Beträgen in 19 Ländern bestätigte die Befunde von 1979 überwiegend, teils mit kleineren Effekten (Ruggeri et al., 2020)."))
    for (const text of [fitEn, fitDe]) assert.doesNotMatch(text, /schwächer und uneinheitlicher|weaker and less consistent/)
    // the citations of the shipped texts are the whitelist's
    const cited = new Set<string>()
    for (const text of shippedTexts()) {
        for (const match of text.matchAll(/\(([^()]*?\d{4})\)/g)) cited.add(match[1])
    }
    const allowed = /^(Kahneman & Tversky, 1979|Tversky & Kahneman, 1992|Tversky & Kahneman, 1981; (the task|Aufgabe) .*|Laury & Holt, 2008|Ruggeri et al\., 2020|1979|after Kahneman & Tversky, 1979|nach Kahneman & Tversky, 1979)$/
    for (const citation of cited) assert.match(citation, allowed, citation)
    // Harbaugh et al., Hershey & Schoemaker, Schneider & Lopes, Baucells & Villasís, Kühberger et al. (2002) stay out
    const all = shippedTexts().join(" ")
    assert.doesNotMatch(all, /Harbaugh|Hershey|Schoemaker|Schneider & Lopes|Baucells|Kühberger/)
})
