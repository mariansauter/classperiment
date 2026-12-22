import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, countAssignmentBlocks, createAssignmentState, getAssignmentDesign, isAssignmentDesign } from "../src/lib/assignment"
import { buildSubgroupSetsClassResultsSnapshot } from "../src/lib/classResults"
import { countEvaluable, countEvaluableTotal, evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import {
    clearFcProgress,
    computeFalseConsensusSummary,
    fcPairChoice,
    fcPairEstimate,
    fcProgressKey,
    loadFcProgress,
    parseFcProgress,
    reconcileSimulatedFalseConsensusSummary,
    saveFcProgress,
    serializeFcProgress,
    type FalseConsensusEndRecord,
    type FalseConsensusItemRecord,
    type FalseConsensusRecord,
    type FcProgress
} from "../src/lib/tasks/falseConsensusLogic"
import {
    FC_ITEM_ORDERS,
    FC_MATERIAL_VERSIONS,
    estimateQuestion,
    getFalseConsensusMaterial,
    itemsInOrder,
    optionsInSide,
    parsePercent,
    type FcItemId,
    type FcItemOrder,
    type FcOption,
    type FcSide
} from "../src/lib/tasks/falseConsensusMaterials"
import { buildInstructorPresenterData, stripPresenterIndividuals, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { FALSE_CONSENSUS_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.17.1: false consensus ("Choosing and estimating"), four preference
// questions, each an own choice A or B and an estimate of the share of A;
// the class compares, per question, the estimates of the two choice groups

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}

function item(itemId: FcItemId, position: number, choice: FcOption | null, estimate: number | null, side: FcSide = "AB"): FalseConsensusItemRecord {
    return { kind: "item", item: itemId, position, side, choice, estimate, choiceMs: 4000, estimateMs: choice ? 6000 : null, hiddenEvents: 0, language: "de", materialVersion: FC_MATERIAL_VERSIONS.de, timestampIso: "2026-10-20T10:00:00.000Z" }
}

function end(repeat = false, resumeCount = 0, itemOrder: FcItemOrder = "P1P2P3P4"): FalseConsensusEndRecord {
    return { kind: "end", itemOrder, sides: { P1: "AB", P2: "BA", P3: "AB", P4: "BA" }, repeat, resumeCount, language: "de", materialVersion: FC_MATERIAL_VERSIONS.de, timestampIso: "2026-10-20T10:01:00.000Z" }
}

// a summary from four pairs: [choice, estimate] per item, null for a skipped choice, [choice, null] for a skipped estimate
type Pair = [FcOption, number | null] | null
function person(pairs: [Pair, Pair, Pair, Pair], extra: Record<string, unknown> = {}): Record<string, unknown> {
    const records: FalseConsensusRecord[] = pairs.map((pair, index) => item(`P${index + 1}` as FcItemId, index + 1, pair ? pair[0] : null, pair ? pair[1] : null))
    return { ...computeFalseConsensusSummary([...records, end()]), ...extra }
}
const only = (pair: Pair, at: 0 | 1 | 2 | 3 = 0): [Pair, Pair, Pair, Pair] => [0, 1, 2, 3].map((index) => (index === at ? pair : null)) as [Pair, Pair, Pair, Pair]

function presenterOf(summaries: Array<Record<string, unknown>>, excluded: Array<Record<string, unknown>> = []): InstructorPresenterSnapshot {
    return buildInstructorPresenterData("false_consensus", summaries, {}, excluded) as InstructorPresenterSnapshot
}

// --- material and input ---------------------------------------------------------------------

test("a typed estimate is a whole number from 0 to 100; spaces and a trailing percent sign are allowed", () => {
    assert.equal(parsePercent("0"), 0)
    assert.equal(parsePercent("100"), 100)
    assert.equal(parsePercent(" 42 "), 42)
    assert.equal(parsePercent("42 %"), 42)
    assert.equal(parsePercent("42%"), 42)
    for (const bad of ["", " ", "-1", "101", "50.5", "50,5", "5e1", "abc", "%", "+5", "4 2", "1000"]) assert.equal(parsePercent(bad), null, bad)
})

test("the estimate question always names option A with its full text, in both languages", () => {
    const german = getFalseConsensusMaterial("de")
    const english = getFalseConsensusMaterial("en")
    assert.equal(estimateQuestion(german, "P2"), "Wie viel Prozent der Personen, die diese Aufgabe heute in deinem Kurs bearbeiten, werden Option A – Ein Buch lesen – wählen? Zähle dich mit.")
    assert.equal(estimateQuestion(english, "P1"), "What percentage of the people doing this task in your course today will choose option A – A holiday by the sea? Include yourself.")
    // the specification's four questions with the lower-case du
    assert.equal(german.items.P1.question, "Wenn du zwischen zwei gleich gut erreichbaren Urlaubszielen wählen könntest: Was würdest du eher wählen?")
    assert.deepEqual([german.items.P3.A, german.items.P3.B], ["Am Vormittag", "Am Abend"])
    assert.deepEqual([german.items.P4.A, german.items.P4.B], ["Etwas allein unternehmen", "Etwas mit anderen unternehmen"])
    // a side swap changes only the place on the screen
    assert.deepEqual(optionsInSide("AB"), ["A", "B"])
    assert.deepEqual(optionsInSide("BA"), ["B", "A"])
    // the four cyclic orders
    assert.deepEqual(FC_ITEM_ORDERS.map(itemsInOrder), [["P1", "P2", "P3", "P4"], ["P2", "P3", "P4", "P1"], ["P3", "P4", "P1", "P2"], ["P4", "P1", "P2", "P3"]])
    assert.deepEqual(FC_MATERIAL_VERSIONS, { de: "false-consensus-de-1", en: "false-consensus-en-1" })
})

// --- the person's summary -------------------------------------------------------------------

test("the summary: a skip on either page leaves the pair missing, later items stay null, 0 and 100 are kept", () => {
    const records: FalseConsensusRecord[] = [item("P2", 1, "A", 0, "BA"), item("P3", 2, "B", null), item("P4", 3, null, null, "BA"), item("P1", 4, "B", 100), end(false, 0, "P2P3P4P1")]
    const summary = computeFalseConsensusSummary(records)
    assert.equal(summary.itemOrder, "P2P3P4P1")
    assert.deepEqual([summary.choiceP1, summary.choiceP2, summary.choiceP3, summary.choiceP4], ["B", "A", "B", "skipped"])
    assert.deepEqual([summary.estimateP1, summary.estimateP2, summary.estimateP3, summary.estimateP4], [100, 0, null, null])
    assert.deepEqual([summary.validP1, summary.validP2, summary.validP3, summary.validP4], [true, true, false, false])
    assert.deepEqual([summary.positionP1, summary.positionP2, summary.positionP3, summary.positionP4], [4, 1, 2, 3])
    // the sides come from the run (the assignment), every item has one
    assert.deepEqual([summary.sideP1, summary.sideP2, summary.sideP3, summary.sideP4], ["AB", "BA", "AB", "BA"])
    assert.equal(summary.validCount, 2)
    assert.equal(summary.openedCount, 4)
    assert.equal(summary.missingCount, 2)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.language, "de")
    assert.equal(summary.materialVersion, "false-consensus-de-1")
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    // nothing reached after the first question: null, never 0
    const short = computeFalseConsensusSummary([item("P1", 1, "A", 55)])
    assert.equal(short.choiceP2, null)
    assert.equal(short.estimateP2, null)
    assert.equal(short.validP2, false)
    assert.equal(short.positionP2, null)
    assert.equal(short.openedCount, 1)
    assert.equal(short.itemOrder, null)
    // at most 50 keys, no string longer than 400 characters
    assert.ok(Object.keys(summary).length <= 50, `${Object.keys(summary).length} keys`)
    assert.ok(Object.values(summary).every((value) => typeof value !== "string" || value.length <= 400))
    // no score across the questions
    for (const key of Object.keys(summary)) assert.doesNotMatch(key, /score|bias|error|rational/i, key)
})

test("a repeated run is flagged and left out by the task's own rule; a resumed run is kept", () => {
    const repeated = computeFalseConsensusSummary([item("P1", 1, "A", 60), end(true)])
    assert.equal(repeated.repeat, true)
    assert.equal(repeated.qualityExclude, true)
    const resumed = computeFalseConsensusSummary([item("P1", 1, "A", 60), end(false, 2)])
    assert.equal(resumed.resumed, true)
    assert.equal(resumed.resumeCount, 2)
    assert.equal(resumed.qualityExclude, false)
    // a choice record without its choice keeps no estimate
    const odd = computeFalseConsensusSummary([{ ...item("P1", 1, null, null), estimate: 40 }])
    assert.equal(odd.estimateP1, null)
    assert.equal(odd.validP1, false)
})

test("the class readers: a level and a value only for a complete pair", () => {
    const summary = person([["A", 70], ["B", null], null, ["B", 0]])
    assert.equal(fcPairChoice(summary, "P1"), "A")
    assert.equal(fcPairEstimate(summary, "P1"), 70)
    assert.equal(fcPairChoice(summary, "P2"), null)
    assert.equal(fcPairEstimate(summary, "P2"), null)
    assert.equal(fcPairChoice(summary, "P3"), null)
    assert.equal(fcPairChoice(summary, "P4"), "B")
    assert.equal(fcPairEstimate(summary, "P4"), 0)
})

// --- the class result -------------------------------------------------------------------------

test("four separate item cards; every item groups by the person's own choice on that item", () => {
    const presenter = presenterOf([
        person([["A", 70], ["B", 30], ["A", 40], ["B", 50]]),
        person([["A", 60], ["A", 80], ["B", 20], ["B", 40]]),
        person([["B", 40], ["B", 20], ["B", 30], ["A", 60]])
    ])
    assert.deepEqual(presenter.subgroupSets!.map((set) => set.id), ["P1", "P2", "P3", "P4"])
    const [p1, p2] = presenter.subgroupSets!
    assert.deepEqual(p1.levels.map((level) => [level.id, level.metric?.count, level.metric?.mean]), [["A", 2, 65], ["B", 1, 40]])
    assert.deepEqual(p2.levels.map((level) => [level.id, level.metric?.count, level.metric?.mean]), [["A", 1, 80], ["B", 2, 25]])
    assert.equal(p1.difference!.estimate, 25)
    assert.equal(p2.difference!.estimate, 55)
    // one person in a group: the point, no interval
    assert.equal(p1.difference!.ciLow, null)
    // the observed share of A among the complete pairs
    assert.equal(p1.shareReference!.count, 2)
    assert.equal(p1.shareReference!.of, 3)
    // the card's texts: the full question, both options, the specification's sentences
    assert.equal(p1.titleKey, "pages.instructorSession.design.false_consensus.items.P1.question")
    assert.equal(p1.descriptionKey, "pages.instructorSession.design.false_consensus.items.P1.options")
    assert.equal(lookup(de, p1.missingLevelKey!), "Für diese Frage fehlt noch eine der beiden Wahlgruppen. Ihr Schätzunterschied kann deshalb nicht berechnet werden.")
    assert.equal(lookup(de, p1.emptyKey!), "Für diese Frage liegen keine vollständigen Wahl- und Schätzpaare vor.")
    assert.equal(lookup(de, p1.smallGroupKey!), "Sehr kleine Gruppen – der Unterschied kann stark schwanken.")
    assert.equal(lookup(de, p1.classWaitingKey!), "Für den Vergleich der Wahlgruppen werden weitere Personen benötigt.")
    assert.equal(lookup(de, p1.titleKey!), getFalseConsensusMaterial("de").items.P1.question)
    assert.equal(lookup(en, p1.titleKey!), getFalseConsensusMaterial("en").items.P1.question)
    assert.equal(lookup(de, p1.descriptionKey!), "A: Urlaub am Meer · B: Urlaub in den Bergen")
    assert.equal(lookup(de, "pages.instructorSession.design.false_consensus.points"), "Punkte")
    assert.equal(p1.bars, true)
    // nothing pooled across the items: no plot, no cards, the hero only counts valid pairs
    assert.equal(presenter.plot, null)
    assert.deepEqual(presenter.cards, [])
    assert.equal(presenter.hero.metric?.mean, 4)
})

test("Welch's interval with two persons or more in both groups; equal means give a valid 0", () => {
    const presenter = presenterOf([person(only(["A", 60])), person(only(["A", 80])), person(only(["B", 50])), person(only(["B", 30]))])
    const p1 = presenter.subgroupSets![0]
    assert.equal(p1.difference!.estimate, 30)
    assert.notEqual(p1.difference!.ciLow, null)
    assert.ok((p1.difference!.ciHigh as number) <= 100 && (p1.difference!.ciLow as number) >= -100)
    const zero = presenterOf([person(only(["A", 40])), person(only(["A", 60])), person(only(["B", 50])), person(only(["B", 50]))]).subgroupSets![0]
    assert.equal(zero.difference!.estimate, 0)
    assert.notEqual(zero.difference!.ciLow, null)
})

test("a missing group: no difference and no zero contrast; the share can be 100 % or 0 %; no pair: the no-pairs text", () => {
    const presenter = presenterOf([person([["A", 60], ["B", 20], null, null]), person([["A", 70], ["B", 30], null, null])])
    const [p1, p2, p3] = presenter.subgroupSets!
    assert.equal(p1.levels[1].metric, null)
    assert.equal(p1.difference!.estimate, null)
    assert.equal(p1.shareReference!.metric?.mean, 100)
    assert.equal(p2.shareReference!.metric?.mean, 0)
    assert.equal(p2.difference!.estimate, null)
    // no complete pair on P3: every group empty, no share
    assert.ok(p3.levels.every((level) => level.metric === null))
    assert.equal(p3.shareReference!.of, 0)
    assert.equal(p3.difference!.estimate, null)
})

test("the denominators are complete pairs only; a skipped estimate is in neither group nor the share", () => {
    const presenter = presenterOf([person(only(["A", 60])), person(only(["B", 30])), person(only(["A", null])), person(only(null))])
    const p1 = presenter.subgroupSets![0]
    assert.deepEqual(p1.levels.map((level) => level.persons), [1, 1])
    assert.equal(p1.shareReference!.of, 2)
    assert.equal(p1.shareReference!.metric?.mean, 50)
    // started, valid and missing pairs per item
    assert.deepEqual(p1.counts!.map((count) => [count.id, count.count]), [["started", 4], ["valid", 2], ["missing", 2]])
    // everybody skipped the second item: started 4, no valid pair, 4 missing
    const p2 = presenter.subgroupSets![1]
    assert.deepEqual(p2.counts!.map((count) => count.count), [4, 0, 4])
    // a question never reached is not started
    const reached = presenterOf([{ ...computeFalseConsensusSummary([item("P1", 1, "A", 50)]) }]).subgroupSets![1]
    assert.deepEqual(reached.counts!.map((count) => count.count), [0, 0, 0])
})

test("the small-group flag at one to four persons in a group", () => {
    const people = [...[50, 51, 52, 53].map((value) => person(only(["A", value]))), ...[20, 21, 22, 23, 24].map((value) => person(only(["B", value])))]
    const p1 = presenterOf(people).subgroupSets![0]
    assert.deepEqual(p1.levels.map((level) => level.smallGroup), [true, false])
})

test("repeated runs stay out of every card and are counted in the methods block; mixed languages warn", () => {
    const counted = [person(only(["A", 60])), person(only(["B", 40]), { language: "en", materialVersion: FC_MATERIAL_VERSIONS.en })]
    const repeat = person(only(["B", 10]), { repeat: true, qualityExclude: true })
    const presenter = presenterOf(counted, [repeat])
    assert.deepEqual(presenter.subgroupSets![0].levels.map((level) => level.persons), [1, 1])
    const row = (id: string) => presenter.methods!.rows.find((item) => item.id === id)!.amount
    assert.equal(row("runs"), 2)
    assert.equal(row("repeats"), 1)
    assert.equal(row("german"), 1)
    assert.equal(row("english"), 1)
    assert.deepEqual(presenter.methods!.warnings.map((warning) => warning.id), ["mixedLanguages"])
    assert.ok(lookup(en, presenter.methods!.warnings[0].key).length > 40)
    const single = presenterOf([person(only(["A", 60]))])
    assert.deepEqual(single.methods!.warnings, [])
})

test("the published snapshot keeps the class values and drops every person's estimate", () => {
    const presenter = presenterOf([person(only(["A", 60])), person(only(["A", 70])), person(only(["B", 30]))])
    const published = stripPresenterIndividuals(presenter)
    assert.ok(published.subgroupSets!.every((set) => set.levels.every((level) => level.values.length === 0)))
    assert.deepEqual(published.subgroupSets![0].difference, presenter.subgroupSets![0].difference)
})

test("the students' class card: one outcome per question, generic choice groups, the floor of 5", () => {
    const people = [...Array.from({ length: 5 }, (_, k) => person(only(["A", 60 + k]))), ...Array.from({ length: 4 }, (_, k) => person(only(["B", 30 + k])))]
    const card = buildSubgroupSetsClassResultsSnapshot(presenterOf(people).subgroupSets!, people.length)
    assert.deepEqual(card.groups!.levels.map((level) => level.labelKey), ["pages.instructorSession.results.presenter.labels.falseConsensusChoseA", "pages.instructorSession.results.presenter.labels.falseConsensusChoseB"])
    assert.equal(card.groups!.outcomes.length, 4)
    const p1 = card.groups!.outcomes[0]
    assert.equal(p1.values.A.value, 62)
    // four B-choosers: their mean and the difference wait, the share (9 pairs) is shown
    assert.equal(p1.values.B.value, null)
    assert.equal(p1.difference!.value, null)
    assert.equal(Math.round(p1.reference!.value as number), 56)
    assert.equal(p1.waitingKey, "pages.instructorSession.design.false_consensus.classWaiting")
    assert.equal(JSON.stringify(card).includes('"values":['), false)
})

test("the texts after the review: the class card's own closing line, the methods and language lines, the per-item count, the arming", () => {
    for (const messages of [en, de]) {
        // the self-formed groups and what Δ is; never the generic "no effect" beside the explanation
        const caption = lookup(messages, "pages.result.classComparison.groupsTaskCaptions.false_consensus")
        assert.match(caption, /Δ = /)
        assert.doesNotMatch(caption, /no effect|kein Effekt/)
        assert.doesNotMatch(lookup(messages, "pages.instructorSession.results.presenter.methodsWarnings.false_consensus_mixedLanguages"), /specification|Spezifikation/)
    }
    // the reveal closes the data collection: the methods block counts the runs received before it
    assert.match(lookup(en, "pages.instructorSession.results.presenter.methodsDescriptions.false_consensus"), /^Counted over every run received before the reveal;/)
    assert.match(lookup(de, "pages.instructorSession.results.presenter.methodsDescriptions.false_consensus"), /^Gezählt über alle vor der Freigabe eingegangenen Durchgänge;/)
    // every finished run reached all four questions: the count says so, not "started"
    assert.equal(lookup(en, "pages.instructorSession.results.presenter.labels.falseConsensusStarted"), "Reached (finished runs)")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.labels.falseConsensusStarted"), "Erreicht (abgeschlossene Durchgänge)")
    // a press within ARM_MS of a page's appearance does nothing: the second click of a double click never skips the next question
    assert.ok(FALSE_CONSENSUS_TIMING.ARM_MS >= 300 && FALSE_CONSENSUS_TIMING.ARM_MS <= 600)
})

test("the view by device: every item needs five complete pairs in both choice groups per device class", () => {
    const people = (count: number, choice: FcOption) => Array.from({ length: count }, (_, k) => person([[choice, 40 + k], [choice === "A" ? "B" : "A", 50 + k], [choice, 30 + k], [choice === "A" ? "B" : "A", 20 + k]]))
    const laptop = presenterOf([...people(5, "A"), ...people(5, "B")])
    const phone = presenterOf([...people(6, "A"), ...people(4, "B")])
    assert.equal(countEvaluable({ count: 10, presenter: laptop, groups: null }), 5)
    assert.equal(countEvaluable({ count: 10, presenter: phone, groups: null }), 4)
    assert.equal(countEvaluableTotal({ count: 10, presenter: phone, groups: null }), 10)
    const split = evaluateDeviceSplit({ counts: { laptop: 10, phone: 10, tablet: 0, unknown: 0 }, laptop: { count: 10, presenter: laptop, groups: null }, phone: { count: 10, presenter: phone, groups: null } })
    assert.equal(split.available, false)
    assert.equal(lookup(de, taskDefinitions.false_consensus.deviceSplitUnavailableKey!), "Für die getrennte Ansicht braucht jede Frage in jeder Gerätegruppe mindestens 5 vollständige Paare in beiden Wahlgruppen.")
})

// --- assignment, progress, simulation ------------------------------------------------------------

test("the server balances the four orders in blocks of four and each item's side in blocks of two", () => {
    const definition = taskDefinitions.false_consensus
    const design = getAssignmentDesign(definition, {})!
    assert.ok(isAssignmentDesign(design))
    assert.equal(design.condition, undefined)
    assert.deepEqual(design.counterbalance!.map((factor) => factor.key), ["itemOrder", "sideP1", "sideP2", "sideP3", "sideP4"])
    const state = createAssignmentState(design)
    let seed = 7
    const random = () => {
        seed = (seed * 16807) % 2147483647
        return seed / 2147483647
    }
    const assignments = Array.from({ length: 8 }, (_, k) => allocateAssignment(design, state, `client-${k}`, random))
    for (const order of FC_ITEM_ORDERS) assert.equal(assignments.filter((assignment) => assignment.itemOrder === order).length, 2, order)
    for (const key of ["sideP1", "sideP2", "sideP3", "sideP4"]) assert.equal(assignments.filter((assignment) => assignment[key] === "AB").length, 4, key)
    // the same device keeps its assignment
    assert.deepEqual(allocateAssignment(design, state, "client-3", random), assignments[3])
    const counts = countAssignmentBlocks(design, state)
    assert.equal(counts.assigned, 8)
})

test("the progress kept in the tab: a round trip, and corrupted or inconsistent input starts afresh", () => {
    const progress: FcProgress = {
        v: 1,
        itemOrder: "P3P4P1P2",
        sides: { P1: "AB", P2: "BA", P3: "BA", P4: "AB" },
        language: "en",
        records: [{ ...item("P3", 1, "A", 35, "BA"), language: "en", materialVersion: FC_MATERIAL_VERSIONS.en }],
        pending: { item: "P4", position: 2, side: "AB", choice: "B", choiceMs: 3000, hiddenEvents: 1 },
        repeat: false,
        resumeCount: 1
    }
    assert.deepEqual(parseFcProgress(serializeFcProgress(progress)), progress)
    for (const bad of ["", "{", "null", "[]", JSON.stringify({ ...progress, v: 2 }), JSON.stringify({ ...progress, itemOrder: "P1P3P2P4" }), JSON.stringify({ ...progress, records: [{ ...progress.records[0], item: "P1" }] }), JSON.stringify({ ...progress, pending: { ...progress.pending, item: "P1" } }), JSON.stringify({ ...progress, records: [{ ...progress.records[0], estimate: 101 }] }), JSON.stringify({ ...progress, sides: { P1: "AB" } })]) {
        assert.equal(parseFcProgress(bad), null, bad)
    }
    // the store: sessionStorage, else memory; cleared at the end
    const backing = new Map<string, string>()
    const storage = { getItem: (key: string) => backing.get(key) ?? null, setItem: (key: string, value: string) => void backing.set(key, value), removeItem: (key: string) => void backing.delete(key) } as unknown as Storage
    const key = fcProgressKey({ kind: "session", sessionCode: "ABC123", runId: "r1" }, "/en/task")
    assert.equal(key, "classperiment.falseConsensus.progress:ABC123:r1")
    saveFcProgress(key, progress, storage)
    assert.deepEqual(loadFcProgress(key, storage), progress)
    clearFcProgress(key, storage)
    assert.equal(loadFcProgress(key, storage), null)
    // blocked storage: the page's memory keeps the run
    const blocked = { getItem: () => { throw new Error("blocked") }, setItem: () => { throw new Error("blocked") }, removeItem: () => { throw new Error("blocked") } } as unknown as Storage
    saveFcProgress(key, progress, blocked)
    assert.deepEqual(loadFcProgress(key, blocked), progress)
    clearFcProgress(key, blocked)
    assert.equal(loadFcProgress(key, blocked), null)
    // a rehearsal lane and /try have their own keys
    assert.equal(fcProgressKey({ kind: "session", sessionCode: "ABC123", runId: "r1", testLane: true }, "/x"), "classperiment.falseConsensus.progress:ABC123:r1:test")
    assert.equal(fcProgressKey({ kind: "try" }, "/de/try/false_consensus"), "classperiment.falseConsensus.progress:try:/de/try/false_consensus")
})

test("Simulate class: plausible pairs in the assigned order and sides, mostly positive differences", () => {
    let seed = 11
    const random = () => {
        seed = (seed * 48271) % 2147483647
        return seed / 2147483647
    }
    const seedSummary = person([["A", 60], ["B", 40], ["A", 30], ["B", 50]])
    const summaries: Array<Record<string, unknown>> = []
    for (let k = 0; k < 400; k += 1) {
        const event = buildSimulatedSummaryEvent(
            { version: "1.0", sessionCode: "SIM001", clientId: "seed", summaryId: "seed", taskName: "false_consensus", taskVersion: "1.0", summary: seedSummary, sentAtIso: "2026-10-20T10:00:00.000Z" } as unknown as SummaryEvent,
            { rng: random, assignment: { itemOrder: FC_ITEM_ORDERS[k % 4], sideP1: k % 2 ? "AB" : "BA", sideP2: "AB", sideP3: "BA", sideP4: "AB" } }
        )
        summaries.push(event.summary)
    }
    for (const summary of summaries) {
        assert.ok(["P1P2P3P4", "P2P3P4P1", "P3P4P1P2", "P4P1P2P3"].includes(summary.itemOrder as string))
        for (const itemId of ["P1", "P2", "P3", "P4"]) {
            const estimate = summary[`estimate${itemId}`]
            assert.ok(estimate === null || (Number.isInteger(estimate) && (estimate as number) >= 0 && (estimate as number) <= 100))
            assert.equal(summary[`valid${itemId}`], fcPairChoice(summary, itemId as FcItemId) !== null)
        }
        assert.equal(summary.qualityExclude, false)
    }
    assert.equal(summaries[1].sideP1, "AB")
    assert.equal(summaries[2].sideP1, "BA")
    assert.equal(summaries[1].positionP2, 1)
    const presenter = presenterOf(summaries)
    for (const set of presenter.subgroupSets!) assert.ok((set.difference!.estimate as number) > 0, set.id)
    // the reconciler alone follows the variant's order
    const alone = reconcileSimulatedFalseConsensusSummary({ itemOrder: "P4P1P2P3" }, seedSummary, random)
    assert.deepEqual([alone.positionP4, alone.positionP1], [1, 2])
})

// --- task definition and texts ----------------------------------------------------------------

test("the task definition: experimental, held, closes at the reveal, never ranked; names, duration and library", () => {
    const definition = taskDefinitions.false_consensus
    assert.equal(definition.status, "experimental")
    assert.equal(definition.experimental, true)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.displayName, "Choosing and estimating")
    assert.equal(definition.instructorName, "False consensus: assumed similarity")
    assert.equal(definition.distribution.getValue({ validCount: 3 }), 3)
    assert.equal(definition.distribution.getValue({ validCount: 0 }), 0)
    assert.equal(definition.distribution.getValue({}), null)
    assert.equal("requiredSummaryKeys" in definition, false)
    assert.deepEqual(getTaskDurationRange("false_consensus"), { min: 2, max: 4 })
    assert.equal(getTaskDurationLabel("false_consensus")?.kind, "range")
    const library = taskLibraryInfo.false_consensus
    assert.equal(library.categoryId, "judgement_decision")
    assert.ok((library.discussionQuestions?.length ?? 0) >= 3)
    // the specification's teaching sentence and instructor text, verbatim in German
    assert.equal(lookup(de, "tasks.library.false_consensus.resultHint"), "Menschen halten die eigene Wahl häufig für verbreiteter als Menschen, die anders wählen. Diesen Unterschied zwischen den Wahlgruppen bezeichnet man als False-Consensus-Effekt. Hier vergleichen wir deshalb, wie A- und B-Wählende denselben Anteil von A einschätzen. Die Referenzlinie zeigt den Anteil unter den vollständigen Antworten unseres Kurses. Wissen über andere, eigene Erfahrungen und die Zusammensetzung der Gruppe können die Schätzungen ebenfalls beeinflussen. Aus einer einzelnen Antwort lässt sich keine stabile Eigenschaft oder allgemeine Unvernunft ableiten.")
    assert.match(lookup(de, "tasks.library.false_consensus.teachingNote"), /^Plane 2–4 Minuten ein und lasse zunächst ohne Diskussion antworten\. Vergleiche später für jede Frage die Schätzungen von A- und B-Wählenden\. Kleine Wahlgruppen können stark schwanken\. Die tatsächliche Kursverteilung ist eine zusätzliche Orientierung\./)
    assert.equal(lookup(de, "pages.result.resultCard.heldFinished"), "Du bist fertig. Warte bitte auf die gemeinsame Auswertung.")
    assert.equal(lookup(de, "tasks.meta.false_consensus.displayName"), "Entscheiden und einschätzen")
    // the wishlist
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "assumed_similarity")
    assert.equal(wish?.status, "built")
    assert.equal(wish?.builtIn, "v0.17.1")
    assert.equal(wish?.taskName, "false_consensus")
})
