import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { buildInstructorPresenterData } from "../src/lib/tasks/instructorPresenter"
import {
    buildRpcSchedule,
    computeRepeatedPairChoicesSummary,
    parseRpcDirections,
    parseRpcPairCounts,
    reconcileSimulatedRepeatedPairChoicesSummary,
    RPC_PAIRS,
    RPC_TRIADS,
    rpcChosenLottery,
    rpcCycles,
    rpcCycleStatement,
    rpcDirection,
    rpcPairLotteries,
    rpcPairShare,
    rpcTriadResult,
    simulateRpcRecords,
    type RpcPairId,
    type RpcRecord,
    type RpcResponse,
    type RpcSummary,
    type RpcTrialRecord
} from "../src/lib/tasks/repeatedPairChoicesLogic"
import { formatRpcAmount, getRpcMaterial, RPC_LOTTERIES, rpcLottery, rpcMaterialVersion, type RpcLotteryId } from "../src/lib/tasks/repeatedPairChoicesMaterials"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { RPC_MATERIAL_VERSIONS, RPC_STRUCTURE, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { seededRandom } from "../src/lib/tasks/taskSequence"

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8"))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
}

const definition = taskDefinitions.repeated_pair_choices
const headline = (summary: Record<string, unknown>) => definition.distribution.getValue(summary)

// a complete run: chooser(pair, left, right) gives the response; the
// schedule of the seed decides the sides; the chosen lottery by the
// runner's own mapping (rpcChosenLottery)
function runRecords(chooser: (pair: RpcPairId, left: RpcLotteryId, right: RpcLotteryId, repetition: number) => RpcResponse, options: { seed?: number; language?: "de" | "en"; repeat?: boolean; firstAnswer?: "20" | "50" } = {}): RpcRecord[] {
    const seed = options.seed ?? 12345
    const seen = new Map<RpcPairId, number>()
    const trials: RpcTrialRecord[] = buildRpcSchedule(seed).map((item) => {
        const repetition = (seen.get(item.pair) ?? 0) + 1
        seen.set(item.pair, repetition)
        const response = chooser(item.pair, item.left, item.right, repetition)
        const chosen = rpcChosenLottery(item, response)
        return { kind: "trial", index: item.index, section: item.section, position: item.position, pair: item.pair, left: item.left, right: item.right, response, chosen, rtMs: 3000 + item.index }
    })
    const language = options.language ?? "en"
    return [
        options.firstAnswer === "50"
            ? { kind: "comprehension", isPractice: true, firstAnswer: "50", secondAnswer: "20", attempts: 2, outcome: "passed", ms: 9000 }
            : { kind: "comprehension", isPractice: true, firstAnswer: "20", secondAnswer: null, attempts: 1, outcome: "passed", ms: 5000 },
        ...trials,
        { kind: "end", seed, language, materialVersion: rpcMaterialVersion(language), repeat: options.repeat === true, durationSec: 240, pauseSec: 12 }
    ]
}

// choose a lottery by content: the response that picks it on this page
const pick = (lottery: RpcLotteryId, left: RpcLotteryId): RpcResponse => (lottery === left ? "left" : "right")

// Tversky's pattern: the higher amount (lower number) for neighbours, the higher chance otherwise
const semiorder = (pair: RpcPairId, left: RpcLotteryId) => {
    const [lower, higher] = rpcPairLotteries(pair)
    return pick(higher - lower === 1 ? lower : higher, left)
}
// always the higher chance: transitive
const byChance = (pair: RpcPairId, left: RpcLotteryId) => pick(rpcPairLotteries(pair)[1], left)

test("the five lotteries: the specification's amounts and cases of 24, the complementary cases, both languages", () => {
    assert.deepEqual(RPC_LOTTERIES.map((lottery) => [lottery.id, lottery.amountCents, lottery.wins]), [[1, 500, 7], [2, 475, 8], [3, 450, 9], [4, 425, 10], [5, 400, 11]])
    assert.equal(RPC_STRUCTURE.CASES, 24)
    const german = getRpcMaterial("de").card(rpcLottery(1))
    // the amounts keep their € sign on the same line (a no-break space)
    assert.deepEqual([german.amount, german.win, german.zero], ["5,00 €", "in 7 von 24 Fällen", "0 € in 17 von 24 Fällen"])
    const english = getRpcMaterial("en").card(rpcLottery(5))
    assert.deepEqual([english.amount, english.win, english.zero], ["€4.00", "in 11 of 24 cases", "€0 in 13 of 24 cases"])
    assert.equal(formatRpcAmount(475, "de"), "4,75 €")
    assert.equal(formatRpcAmount(0, "en"), "€0")
    // every lottery: the winning and the zero cases add up to 24
    for (const lottery of RPC_LOTTERIES) {
        const text = getRpcMaterial("de").card(lottery)
        const numbers = [...`${text.win} ${text.zero}`.matchAll(/(\d+) von 24/g)].map((match) => Number(match[1]))
        assert.equal(numbers[0] + numbers[1], 24)
    }
    assert.equal(rpcMaterialVersion("de-DE"), RPC_MATERIAL_VERSIONS.de)
    assert.equal(rpcMaterialVersion("en"), RPC_MATERIAL_VERSIONS.en)
})

// the material keeps an amount with its € and % sign (no-break spaces); the
// specification's wording is compared with ordinary spaces
const plain = (text: string) => text.replace(/ /g, " ")

test("the specification's German texts, verbatim with the lower-case du", () => {
    const german = getRpcMaterial("de")
    const material = {
        ...german,
        intro: plain(german.intro),
        comprehension: { ...german.comprehension, question: plain(german.comprehension.question), correction: plain(german.comprehension.correction), options: german.comprehension.options.map((option) => ({ ...option, label: plain(option.label) })) }
    }
    assert.equal(material.intro, "Du vergleichst mehrfach zwei vorgestellte Angebote. Jedes Angebot kann einmal einen Geldbetrag oder sonst 0 € liefern. Es wird kein Geld ausgezahlt. Entscheide bei jedem Vergleich erneut, was du lieber hättest, oder wähle beide gleich attraktiv. Angebote können wieder erscheinen. Die Auswertung folgt nach gemeinsamer Freigabe.")
    assert.equal(material.comprehension.question, "Ein Angebot zahlt in 20 von 100 gleich wahrscheinlichen Fällen 50 € und in 80 Fällen 0 €. Wie groß ist die Gewinnchance?")
    assert.deepEqual(material.comprehension.options.map((option) => option.label), ["20 %", "50 %", "80 %"])
    assert.equal(material.comprehension.correct, "20")
    assert.equal(material.comprehension.correction, "20 von 100 entspricht 20 %. Der Betrag und die Gewinnchance sind unterschiedliche Angaben.")
    assert.equal(material.teachingSentence, "Wiederholte Entscheidungen können gerichtete Kreise ergeben. Zufällige Schwankungen, Gleichgültigkeit und veränderte Abwägungen können ebenfalls solche Muster erzeugen. Diese kurze Aufgabe zeigt beschreibende Wahlmuster; sie beweist keine stabile Intransitivität einer Person.")
    assert.equal(material.question, "Welches dieser beiden Angebote möchtest du lieber?")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.emptyStates.repeated_pair_choices"), "Es liegen noch keine vollständigen wiederholten Paarwahlen vor. Unbestimmte Richtungen werden nicht als transitive oder intransitive Präferenzen gewertet.")
    assert.match(lookup(de, "tasks.library.repeated_pair_choices.teachingNote") as string, /^Wiederholte Entscheidungen können gerichtete Kreise ergeben\./)
    // the English introduction keeps the four statements: imagined offers, one draw, no payout, indifference
    const intro = getRpcMaterial("en").intro
    for (const part of ["imagined offers", "once", "No money is paid out", "both equally attractive"]) assert.ok(intro.includes(part), part)
})

test("the schedule: 40 decisions, every pair four times, once per section, twice on each side, never across a section boundary (1000 seeds)", () => {
    for (let seed = 1; seed <= 1000; seed++) {
        const schedule = buildRpcSchedule(seed * 7919)
        assert.equal(schedule.length, 40)
        assert.deepEqual(schedule.map((item) => item.index), Array.from({ length: 40 }, (_, index) => index + 1))
        for (let section = 1; section <= 4; section++) {
            const items = schedule.filter((item) => item.section === section)
            assert.equal(items.length, 10)
            assert.deepEqual([...items.map((item) => item.pair)].sort(), [...RPC_PAIRS].sort())
            assert.deepEqual(items.map((item) => item.position), Array.from({ length: 10 }, (_, index) => index + 1))
        }
        for (const pair of RPC_PAIRS) {
            const items = schedule.filter((item) => item.pair === pair)
            assert.equal(items.length, 4)
            const [lower, higher] = rpcPairLotteries(pair)
            assert.equal(items.filter((item) => item.left === lower && item.right === higher).length, 2, `${seed} ${pair}`)
            assert.equal(items.filter((item) => item.left === higher && item.right === lower).length, 2, `${seed} ${pair}`)
        }
        for (const boundary of [10, 20, 30]) {
            assert.notEqual(schedule[boundary - 1].pair, schedule[boundary].pair, `${seed} boundary ${boundary}`)
        }
    }
    // the seed rebuilds the same order
    assert.deepEqual(buildRpcSchedule(424242), buildRpcSchedule(424242))
    assert.notDeepEqual(buildRpcSchedule(424242), buildRpcSchedule(424243))
})

test("a direction needs at least 3 of 4 strict answers for the same lottery; equal and skipped answers are not strict", () => {
    assert.equal(rpcDirection("12", { lower: 3, higher: 1, equal: 0, skip: 0 }), 1)
    assert.equal(rpcDirection("12", { lower: 4, higher: 0, equal: 0, skip: 0 }), 1)
    assert.equal(rpcDirection("15", { lower: 0, higher: 3, equal: 1, skip: 0 }), 5)
    assert.equal(rpcDirection("12", { lower: 2, higher: 2, equal: 0, skip: 0 }), null)
    assert.equal(rpcDirection("12", { lower: 2, higher: 0, equal: 2, skip: 0 }), null)
    assert.equal(rpcDirection("12", { lower: 2, higher: 1, equal: 0, skip: 1 }), null)
})

test("triads: a directed cycle only with three determined directions; an undecidable triad is no 0", () => {
    const directions = new Map<RpcPairId, RpcLotteryId | null>(RPC_PAIRS.map((pair) => {
        const [lower, higher] = rpcPairLotteries(pair)
        return [pair, higher - lower === 1 ? lower : higher]
    }))
    // Tversky's pattern: 1 > 2 > 3 > 1, 2 > 3 > 4 > 2 and 3 > 4 > 5 > 3
    assert.deepEqual(RPC_TRIADS.map((triad) => rpcTriadResult(triad, directions)).join(""), "ctttttcttc")
    directions.set("23", null)
    assert.equal(rpcTriadResult("123", directions), "u")
    assert.equal(rpcTriadResult("234", directions), "u")
    assert.equal(rpcTriadResult("235", directions), "u")
    assert.equal(rpcTriadResult("345", directions), "c")
})

test("the summary of Tversky's pattern: ten directions, ten checked triads, three cycles, the headline 100", () => {
    const summary = computeRepeatedPairChoicesSummary(runRecords(semiorder))
    assert.equal(summary.complete, true)
    assert.equal(summary.trialsAnswered, 40)
    assert.equal(summary.strictCount, 40)
    assert.equal(summary.pairDirections, "1234345455")
    assert.equal(summary.directionsDetermined, 10)
    assert.equal(summary.triadResults, "ctttttcttc")
    assert.equal(summary.checkedTriads, 10)
    assert.equal(summary.cycleCount, 3)
    assert.equal(summary.hasCycle, true)
    assert.equal(summary.cyclePct, 100)
    assert.equal(summary.resultReason, "valid")
    assert.equal(summary.higherAmountCount, 16)
    assert.deepEqual(rpcCycles(summary.pairDirections, summary.triadResults), [[1, 2, 3], [2, 3, 4], [3, 4, 5]])
    assert.equal(headline(summary as unknown as Record<string, unknown>), 100)
    // the strings: 40 decisions in four sections
    assert.equal((summary.trialOrder as string).split("|").length, 4)
    assert.equal((summary.trialResponses as string).replace(/\|/g, "").length, 40)
    assert.equal((summary.trialMs as string).split(/[|,]/).length, 40)
    assert.deepEqual(parseRpcPairCounts(summary.pairCounts)?.map((count) => [count.lower, count.higher]), RPC_PAIRS.map((pair) => (Number(pair[1]) - Number(pair[0]) === 1 ? [4, 0] : [0, 4])))
    // hygiene: at most 50 keys, strings at most 400 characters
    assert.ok(Object.keys(summary).length <= 50, `${Object.keys(summary).length} keys`)
    for (const [key, value] of Object.entries(summary)) {
        if (typeof value === "string") assert.ok(value.length <= 400, key)
    }
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
})

test("the position never changes the content: every seed gives the same pair counts, directions and triads", () => {
    const reference = computeRepeatedPairChoicesSummary(runRecords(semiorder, { seed: 1 }))
    for (const seed of [2, 99, 31337, 2024]) {
        const summary = computeRepeatedPairChoicesSummary(runRecords(semiorder, { seed }))
        assert.equal(summary.pairCounts, reference.pairCounts)
        assert.equal(summary.pairDirections, reference.pairDirections)
        assert.equal(summary.triadResults, reference.triadResults)
        assert.notEqual(summary.trialOrder, reference.trialOrder)
    }
    // a person who always takes the left card: no direction is supported (2 of 4 per lottery)
    const left = computeRepeatedPairChoicesSummary(runRecords(() => "left"))
    assert.equal(left.pairDirections, "uuuuuuuuuu")
    assert.equal(left.checkedTriads, 0)
    assert.equal(left.hasDecidable, false)
    assert.equal(left.cyclePct, null)
    assert.equal(left.resultReason, "noDecidable")
    assert.equal(headline(left as unknown as Record<string, unknown>), null)
})

test("the runner's mapping: a response chooses the lottery on that card, never the position", () => {
    // L3 on the left, L1 on the right
    assert.equal(rpcChosenLottery({ left: 3, right: 1 }, "left"), 3)
    assert.equal(rpcChosenLottery({ left: 3, right: 1 }, "right"), 1)
    assert.equal(rpcChosenLottery({ left: 3, right: 1 }, "equal"), null)
    assert.equal(rpcChosenLottery({ left: 3, right: 1 }, "skip"), null)
    // always the right card: each lottery of a pair is on the right twice
    const right = computeRepeatedPairChoicesSummary(runRecords(() => "right"))
    assert.deepEqual(parseRpcPairCounts(right.pairCounts)?.map((count) => [count.lower, count.higher]), RPC_PAIRS.map(() => [2, 2]))
    // always the higher amount, wherever it stands: every direction to the lower number, no cycle
    const amount = computeRepeatedPairChoicesSummary(runRecords((pair, left) => pick(rpcPairLotteries(pair)[0], left)))
    assert.equal(amount.higherAmountCount, 40)
    assert.equal(amount.pairDirections, "1234123121")
    assert.equal(amount.triadResults, "tttttttttt")
})

test("the personal view's statement: cycles, none in the checked triads, or none at all without a checked triad", () => {
    const tversky = computeRepeatedPairChoicesSummary(runRecords(semiorder))
    assert.equal(rpcCycleStatement(tversky.checkedTriads, tversky.cycleCount), "cycles")
    const transitive = computeRepeatedPairChoicesSummary(runRecords(byChance))
    assert.equal(rpcCycleStatement(transitive.checkedTriads, transitive.cycleCount), "noCycle")
    // always the left card: no checked triad; its cycle count 0 is no "no cycle"
    const left = computeRepeatedPairChoicesSummary(runRecords(() => "left"))
    assert.equal(left.checkedTriads, 0)
    assert.equal(left.cycleCount, 0)
    assert.equal(rpcCycleStatement(left.checkedTriads, left.cycleCount), "notChecked")
    assert.equal(rpcCycleStatement(null, null), "notChecked")
})

test("transitive choices: every triad checked, no cycle, the headline 0", () => {
    const summary = computeRepeatedPairChoicesSummary(runRecords(byChance, { language: "de" }))
    assert.equal(summary.triadResults, "tttttttttt")
    assert.equal(summary.cycleCount, 0)
    assert.equal(summary.cyclePct, 0)
    assert.equal(summary.language, "de")
    assert.equal(summary.materialVersion, "pair-lotteries-de-1")
    assert.equal(headline(summary as unknown as Record<string, unknown>), 0)
})

test("equal and skipped answers stay their own categories; a pair with two equal answers is undetermined", () => {
    const summary = computeRepeatedPairChoicesSummary(runRecords((pair, left, right, repetition) => {
        if (pair === "12" && repetition <= 2) return "equal"
        if (pair === "13" && repetition === 1) return "skip"
        return semiorder(pair, left)
    }))
    assert.equal(summary.equalCount, 2)
    assert.equal(summary.skipCount, 1)
    assert.equal(summary.strictCount, 37)
    const counts = parseRpcPairCounts(summary.pairCounts)!
    assert.deepEqual(counts[RPC_PAIRS.indexOf("12")], { lower: 2, higher: 0, equal: 2, skip: 0 })
    assert.deepEqual(counts[RPC_PAIRS.indexOf("13")], { lower: 0, higher: 3, equal: 0, skip: 1 })
    const directions = parseRpcDirections(summary.pairDirections)!
    assert.equal(directions.get("12"), null)
    assert.equal(directions.get("13"), 3)
    // the triads with pair 12 are not decidable
    assert.equal(summary.triadResults, "uuutttcttc")
    assert.equal(summary.checkedTriads, 7)
    assert.equal(summary.cycleCount, 2)
    assert.equal(rpcPairShare(summary as unknown as Record<string, unknown>, "12", "equal"), 50)
    assert.equal(rpcPairShare(summary as unknown as Record<string, unknown>, "13", "skip"), 25)
})

test("comprehension not solved: no main data, counted apart; a repeat is kept apart", () => {
    const failed = computeRepeatedPairChoicesSummary([
        { kind: "comprehension", isPractice: true, firstAnswer: "50", secondAnswer: "80", attempts: 2, outcome: "failed", ms: 12000 },
        { kind: "end", seed: 7, language: "en", materialVersion: RPC_MATERIAL_VERSIONS.en, repeat: false, durationSec: null, pauseSec: 0 }
    ])
    assert.equal(failed.comprehension, "failed")
    assert.equal(failed.comprehensionFirst, "50")
    assert.equal(failed.comprehensionSecond, "80")
    assert.equal(failed.trialsAnswered, 0)
    assert.equal(failed.complete, false)
    assert.equal(failed.pairCounts, null)
    assert.equal(failed.cyclePct, null)
    assert.equal(failed.resultReason, "comprehension")
    assert.equal(failed.qualityExclude, false)
    const skipped = computeRepeatedPairChoicesSummary([{ kind: "comprehension", isPractice: true, firstAnswer: "skipped", secondAnswer: null, attempts: 1, outcome: "skipped", ms: 3000 }])
    assert.equal(skipped.comprehension, "skipped")
    assert.equal(skipped.resultReason, "comprehension")
    const retried = computeRepeatedPairChoicesSummary(runRecords(semiorder, { firstAnswer: "50" }))
    assert.equal(retried.comprehensionAttempts, 2)
    assert.equal(retried.complete, true)
    const repeat = computeRepeatedPairChoicesSummary(runRecords(semiorder, { repeat: true }))
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.qualityExclude, true)
    assert.equal(repeat.resultReason, "repeat")
    assert.equal(headline(repeat as unknown as Record<string, unknown>), null)
    // a run cut short has no directions
    const short = computeRepeatedPairChoicesSummary(runRecords(semiorder).filter((record) => record.kind !== "trial" || record.index <= 30))
    assert.equal(short.complete, false)
    assert.equal(short.pairDirections, null)
    assert.equal(short.resultReason, "incomplete")
})

test("the task definition: experimental, held until the reveal, closed by it, never ranked, no settings and no assignment", () => {
    assert.equal(definition.displayName, "Repeated pair choices")
    assert.equal(definition.instructorName, "Intransitivity: repeated pair choices (after Tversky, 1969)")
    assert.equal(definition.status, "experimental")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.assignmentFor, undefined)
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal("requiredSummaryKeys" in definition, false)
    for (const messages of [en, de]) {
        assert.equal(typeof lookup(messages, definition.deviceSplitUnavailableKey as string), "string")
        // the glossary is open while the result is held: one neutral term, no cycle or triad
        assert.equal(typeof lookup(messages, "pages.result.glossary.rpcCases.term"), "string")
        assert.doesNotMatch(JSON.stringify(lookup(messages, "pages.result.glossary.rpcCases")), /cycle|Kreis|triad|Dreiergruppe|direction|Richtung|transitiv/i)
        for (const key of ["rpcDirection", "rpcTriad", "rpcCycle"]) assert.equal(lookup(messages, `pages.result.glossary.${key}`), undefined)
        assert.equal(typeof lookup(messages, "pages.result.classComparison.taskCaptions.repeated_pair_choices"), "string")
    }
    const resultPage = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/result-page.tsx"), "utf8")
    assert.equal(resultPage.match(/repeated_pair_choices: \[([^\]]*)\]/)?.[1], "\"rpcCases\"")
    // the library: the judgement category, the Allais task named, the teaching sentence first
    assert.equal(taskLibraryInfo.repeated_pair_choices.categoryId, "judgement_decision")
    assert.match(taskLibraryInfo.repeated_pair_choices.lectureHallFit, /Allais task “Two choices”/)
    assert.match(lookup(de, "tasks.library.repeated_pair_choices.lectureHallFit") as string, /Allais-Aufgabe „Zwei Entscheidungen“/)
    // a separate task: its own span 5-8 min, never the Allais task's
    assert.deepEqual(getTaskDurationRange("repeated_pair_choices"), { min: 5, max: 8 })
    assert.equal(estimateTaskDurationMs("repeated_pair_choices"), 305500)
})

// hand-made summaries for the class view
function summaryOf(chooser: Parameters<typeof runRecords>[0], options: Parameters<typeof runRecords>[1] = {}): Record<string, unknown> {
    return computeRepeatedPairChoicesSummary(runRecords(chooser, options)) as unknown as Record<string, unknown>
}
const failedSummary = () => computeRepeatedPairChoicesSummary([
    { kind: "comprehension", isPractice: true, firstAnswer: "80", secondAnswer: "50", attempts: 2, outcome: "failed", ms: 9000 },
    { kind: "end", seed: 3, language: "en", materialVersion: RPC_MATERIAL_VERSIONS.en, repeat: false, durationSec: null, pauseSec: 0 }
]) as unknown as Record<string, unknown>

test("class view: the empty texts, the table without a decidable triad, the small-group sentence", () => {
    // nobody complete: the specification's text
    const none = buildInstructorPresenterData("repeated_pair_choices", [failedSummary()])
    assert.equal(none?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.repeated_pair_choices")
    // complete runs without a decidable triad: the task's own text, the table stays
    const left = Array.from({ length: 6 }, () => summaryOf(() => "left"))
    const undecided = buildInstructorPresenterData("repeated_pair_choices", left)
    assert.equal(undecided?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.repeated_pair_choices_noDecidable")
    assert.ok(undecided?.levelCounts)
    assert.deepEqual(undecided?.levelCounts?.rows.map((row) => row.totals.reduce((sum, value) => sum + value, 0)), [120, 120, 0, 0])
    const few = buildInstructorPresenterData("repeated_pair_choices", left.slice(0, 3))
    assert.equal(few?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.repeated_pair_choices_noDecidableSmall")
    for (const messages of [en, de]) {
        for (const key of ["repeated_pair_choices", "repeated_pair_choices_noDecidable", "repeated_pair_choices_noDecidableSmall"]) {
            assert.equal(typeof lookup(messages, `pages.instructorSession.results.presenter.emptyStates.${key}`), "string", key)
        }
    }
    assert.match(lookup(de, "pages.instructorSession.results.presenter.emptyStates.repeated_pair_choices_noDecidableSmall") as string, /Sehr kleine Gruppen – der Unterschied kann stark schwanken\.$/)
    // the projector's empty state shows no table and no figure: neither its texts nor the note after the reveal name one
    for (const messages of [en, de]) {
        for (const key of ["emptyStates.repeated_pair_choices_noDecidable", "emptyStates.repeated_pair_choices_noDecidableSmall", "afterRevealNotes.repeated_pair_choices"]) {
            assert.doesNotMatch(lookup(messages, `pages.instructorSession.results.presenter.${key}`) as string, /table|Tabelle|figure|Abbildung/i, key)
        }
    }
    // one to four headline values: the specification's sentence (the platform's line)
    const small = buildInstructorPresenterData("repeated_pair_choices", [summaryOf(semiorder), summaryOf(byChance), ...left])
    assert.equal(small?.smallGroup, true)
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.smallGroupNote"), "Sehr kleine Gruppen – der Unterschied kann stark schwanken.")
})

test("class view: the share with a cycle (Wilson), the counts sentences, the table and the figure from complete runs only", () => {
    const summaries = [
        ...Array.from({ length: 3 }, () => summaryOf(semiorder)),
        ...Array.from({ length: 3 }, () => summaryOf(byChance, { language: "de" })),
        summaryOf(() => "left"),
        failedSummary()
    ]
    const presenter = buildInstructorPresenterData("repeated_pair_choices", summaries)
    assert.ok(presenter)
    const hero = presenter!.hero.metric!
    assert.equal(hero.count, 6)
    assert.equal(hero.mean, 50)
    // Wilson for 3 of 6
    assert.ok(Math.abs(hero.ciLow - 18.76) < 0.1, String(hero.ciLow))
    assert.ok(Math.abs(hero.ciHigh - 81.24) < 0.1, String(hero.ciHigh))
    assert.equal(presenter!.smallGroup, undefined)
    // the counts line: complete 7, decidable 6, with a cycle 3; triads 60 checked together with 9 cycles
    assert.equal(presenter!.annotations?.length, 1)
    const counts = presenter!.annotations?.find((item) => item.id === "counts")
    assert.deepEqual(counts?.params, { complete: 7, decidable: 6, cycle: 3, checked: 60, cycles: 9 })
    for (const messages of [en, de]) {
        const text = lookup(messages, counts!.key) as string
        for (const name of ["complete", "decidable", "cycle", "checked", "cycles"]) assert.ok(text.includes(`{${name}}`), name)
    }
    // the table: four answers per pair and complete person (7 × 4 = 28 per pair)
    const table = presenter!.levelCounts!
    assert.deepEqual(table.columns.map((column) => column.label), ["L1–L2", "L2–L3", "L3–L4", "L4–L5", "L1–L3", "L2–L4", "L3–L5", "L1–L4", "L2–L5", "L1–L5"])
    // the bars carry the short names (ten must stay legible on a projector)
    assert.deepEqual(presenter!.plot!.series.map((item) => item.label), ["1–2", "2–3", "3–4", "4–5", "1–3", "2–4", "3–5", "1–4", "2–5", "1–5"])
    for (let index = 0; index < 10; index++) {
        assert.equal(table.rows.reduce((sum, row) => sum + row.totals[index], 0), 28)
    }
    // neighbours: 3 semiorder persons × 4 for the higher amount + the left chooser's 2
    assert.equal(table.rows.find((row) => row.id === "lower")?.totals[0], 14)
    // four count columns (equal and skipped their own categories), no share rows: it fits beside the figure on a projector
    assert.deepEqual(table.rows.map((row) => row.id), ["lower", "higher", "equal", "skip"])
    assert.equal(table.shares, undefined)
    // no description: title and ten rows fit beside the figure on a 1280 x 720 projector
    assert.equal(table.descriptionKey, undefined)
    // the shares of the other alternatives: two further figures behind one disclosure (dashboard)
    const further = presenter!.supplementary ?? []
    assert.deepEqual(further.map((item) => [item.id, item.count, item.disclosure?.id]), [["higherChance", 7, "otherShares"], ["equal", 7, "otherShares"]])
    assert.ok(Math.abs((further[0].plot.series[0].metric?.mean ?? 0) - 50) < 1e-9)
    assert.equal(further[1].plot.series[0].metric?.mean, 0)
    // the figures' persons (complete runs) differ from the headline's: "n = k" under every bar
    assert.deepEqual(further.map((item) => item.plot.showCounts), [true, true])
    assert.equal(presenter!.projectorCompanionId, undefined)
    // the figure: per pair the class mean of the personal shares for the higher amount
    const plot = presenter!.plot!
    assert.equal(plot.series.length, 10)
    assert.equal(plot.series[0].metric?.count, 7)
    assert.ok(Math.abs((plot.series[0].metric?.mean ?? 0) - 50) < 1e-9)
    assert.deepEqual(plot.groups?.map((group) => group.seriesIds.length), [4, 3, 2, 1])
    assert.equal(plot.showCounts, true)
    // the cards: the checked triads and the observed cycles over the persons
    // with a decidable triad (6; the left chooser has none and enters as no 0)
    const cards = Object.fromEntries(presenter!.cards.map((item) => [item.id, item.metric]))
    assert.equal(cards.directions?.count, 7)
    assert.equal(cards.checkedTriads?.count, 6)
    assert.equal(cards.checkedTriads?.mean, 10)
    assert.equal(cards.cycles?.count, 6)
    assert.equal(cards.cycles?.mean, 1.5)
    // the reasons: one comprehension, one without a decidable triad
    const reasons = Object.fromEntries((presenter!.mainResult?.reasons ?? []).map((reason) => [reason.id, reason.count]))
    assert.deepEqual(reasons, { repeat: 0, comprehension: 1, incomplete: 0, noDecidable: 1 })
    // methods: the languages and their warning
    const rows = Object.fromEntries((presenter!.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(rows.german, 3)
    assert.equal(rows.english, 5)
    assert.equal(rows.failed, 1)
    assert.equal(rows.checked, 60)
    assert.equal(rows.cycles, 9)
    assert.deepEqual(presenter!.methods?.warnings.map((warning) => warning.id), ["languages"])
    assert.equal(presenter!.afterRevealNoteKey, "pages.instructorSession.results.presenter.afterRevealNotes.repeated_pair_choices")
    // every message the snapshot names exists in both catalogs
    const namedKeys: string[] = [
        ...(presenter!.annotations ?? []).map((item) => item.key),
        presenter!.afterRevealNoteKey as string,
        "pages.instructorSession.results.presenter.methodsDescriptions.repeated_pair_choices",
        "pages.instructorSession.results.presenter.methodsWarnings.repeated_pair_choices_languages",
        "pages.instructorSession.results.presenter.axes.rpcHigherAmount",
        "pages.instructorSession.results.presenter.axes.rpcHigherChance",
        "pages.instructorSession.results.presenter.axes.rpcEqual",
        ...further.map((item) => item.descriptionKey as string)
    ]
    for (const messages of [en, de]) {
        for (const name of namedKeys) {
            assert.equal(typeof lookup(messages, name), "string", name)
        }
    }
    // no class-majority cycle and no summed "irrational" rate anywhere
    assert.ok(!JSON.stringify(presenter).includes("majorityCycle"))
})

test("class view: a 0 % share is valid with a positive denominator; repeats stay out of the figures", () => {
    const transitive = Array.from({ length: 5 }, () => summaryOf(byChance))
    const presenter = buildInstructorPresenterData("repeated_pair_choices", transitive, undefined, [summaryOf(semiorder, { repeat: true })])
    assert.equal(presenter?.hero.metric?.mean, 0)
    assert.equal(presenter?.hero.metric?.count, 5)
    const reasons = Object.fromEntries((presenter?.mainResult?.reasons ?? []).map((reason) => [reason.id, reason.count]))
    assert.equal(reasons.repeat, 1)
    const rows = Object.fromEntries((presenter?.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(rows.repeats, 1)
    assert.equal(rows.complete, 5)
    assert.equal(presenter?.methods?.warnings.length, 0)
})

test("the rehearsal reconciler: fresh runs scored by the task's own summary", () => {
    const random = seededRandom(99)
    const seed = computeRepeatedPairChoicesSummary(runRecords(semiorder, { language: "de" })) as unknown as Record<string, unknown>
    let cycles = 0
    let decidable = 0
    let failed = 0
    for (let index = 0; index < 200; index++) {
        const summary = reconcileSimulatedRepeatedPairChoicesSummary({ ...seed }, seed, random) as unknown as RpcSummary
        assert.equal(summary.language, "de")
        if (summary.comprehension !== "passed") {
            failed++
            assert.equal(summary.trialsAnswered, 0)
            continue
        }
        assert.equal(summary.trialsAnswered, 40)
        assert.equal(summary.complete, true)
        // the headline agrees with the triads
        if (summary.hasDecidable) {
            decidable++
            assert.equal(summary.cyclePct, (summary.cycleCount ?? 0) > 0 ? 100 : 0)
            if ((summary.cycleCount ?? 0) > 0) cycles++
        }
        assert.ok(Object.keys(summary).length <= 50)
    }
    assert.ok(failed > 0 && failed < 30, String(failed))
    assert.ok(decidable > 100, String(decidable))
    assert.ok(cycles > 10 && cycles < decidable, `${cycles} of ${decidable}`)
    // through the platform's simulation
    const event = buildSimulatedSummaryEvent({
        version: "1.0", sessionCode: "ABC123", clientId: "seed", summaryId: "seed", taskName: "repeated_pair_choices", taskVersion: "1.0",
        summary: seed, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 40, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: new Date().toISOString()
    } as Parameters<typeof buildSimulatedSummaryEvent>[0], { rng: seededRandom(5) })
    assert.ok(event.summary.pairCounts === null || parseRpcPairCounts(event.summary.pairCounts) !== null)
    // only the registered reconciler gives a fresh run (the jittered seed
    // keeps the seed's order string and jitters its numbers)
    const fresh = event.summary as Record<string, unknown>
    assert.notEqual(fresh.trialOrder, seed.trialOrder)
    if (typeof fresh.triadResults === "string") {
        assert.ok(Number.isInteger(fresh.checkedTriads))
        assert.equal(fresh.checkedTriads, fresh.triadResults.replace(/u/g, "").length)
        assert.equal(fresh.cycleCount, fresh.triadResults.replace(/[^c]/g, "").length)
        assert.equal(fresh.cyclePct, fresh.hasDecidable === true ? ((fresh.cycleCount as number) > 0 ? 100 : 0) : null)
    }
    // simulated records have the runner's shape
    const records = simulateRpcRecords(seededRandom(1), { style: "semiorder", threshold: 1, noise: 0, equalRate: 0, skipRate: 0 })
    const simulated = computeRepeatedPairChoicesSummary(records)
    assert.equal(simulated.triadResults, "ctttttcttc")
})
