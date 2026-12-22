import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, drawAssignment, isAssignmentDesign } from "../src/lib/assignment"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { formatDurationLabel } from "../src/lib/tasks/durationText"
import { buildFdlSchedule, buildFdlSchedules, clearFdlProgress, computeFourDeckLearningSummary, fdlBlockSizes, fdlBlockString, fdlBlockTypeCounts, fdlChoicePrompted, fdlCurveQualifies, fdlDecodeString, fdlDeckOrderFrom, fdlDirectionCounts, fdlIsRepeat, fdlMethodCode, fdlPracticeDraw, fdlProgressKey, fdlRecordsOf, fdlReplay, fdlScoreAfter, fdlTypeAt, fdlPositionOf, FDL_CHOICE_ALPHABET, FDL_LOSS_ALPHABET, FDL_PROGRESS_PREFIX, FDL_TYPE_ALPHABET, isFdlDeckOrder, loadFdlProgress, parseFdlProgress, reconcileSimulatedFourDeckLearningSummary, saveFdlProgress, scoreFdlRun, serializeFdlProgress, simulateFdlRecords, drawFdlSimulationProfile, tidyFdlProgress, type FdlDeckOrder, type FdlEndRecord, type FdlProgress, type FdlProgressStore, type FdlRecord, type FdlSummary } from "../src/lib/tasks/fourDeckLearningLogic"
import { FDL_PRACTICE_DRAWS, FDL_SCHEDULES, fdlMeanPerDraw, fdlNetPerCycle, fdlOnlyTypeEnd } from "../src/lib/tasks/fourDeckLearningMaterials"
import { fourDeckLearningAnnotations, fourDeckLearningPresenter } from "../src/lib/tasks/fourDeckLearningPresenter"
import { buildInstructorPresenterData, getPresenterDefinition, stripPresenterIndividuals, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { applyRuntimeReplacements, getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { FDL_DECK_ORDERS, FDL_DECK_PX, FDL_MATERIAL_VERSION, FDL_SCHEDULE_VERSION, FDL_SMALL_GROUP_LIMIT, FDL_STRUCTURE, FDL_TIMING, FDL_TYPES, FOUR_DECK_LEARNING_TASK_VERSION, taskDefinitions, type FdlType } from "../src/lib/tasks/taskMetadata"
import { seededRandom } from "../src/lib/tasks/taskSequence"

// v0.18.11: Four Decks (four_deck_learning), the own four-deck teaching
// adaptation after the Iowa Gambling Task

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}
const NB = " "
// a breakable space between a number and %, €, s or ms
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u

const ORDER: FdlDeckOrder = "CADB"

// a run of these positions as the runner records it
function runRecords(choices: string, options: { seed?: number; order?: FdlDeckOrder; end?: Partial<FdlEndRecord> } = {}): FdlRecord[] {
    const seed = options.seed ?? 7
    const order = options.order ?? ORDER
    const end: FdlEndRecord = {
        kind: "end",
        taskVersion: FOUR_DECK_LEARNING_TASK_VERSION,
        materialVersion: FDL_MATERIAL_VERSION,
        scheduleVersion: FDL_SCHEDULE_VERSION,
        uiLanguage: "en",
        seed,
        deckOrder: order,
        choices,
        choiceMs: choices.split("").map((_, index) => 600 + index),
        practiceDone: true,
        aborted: false,
        abortPhase: null,
        repeat: false,
        resumeCount: 0,
        pausePrompts: 0,
        feedbackPauses: 0,
        choiceInterruptions: 0,
        durationSec: 420,
        ...options.end
    }
    const practice = [1, 2].map((index) => {
        const draw = fdlPracticeDraw(index)
        return { kind: "decision" as const, isPractice: true, index, position: 0, type: null, gain: draw.gain, loss: draw.loss, scoreAfter: draw.after, choiceMs: 900, method: "key" as const }
    })
    return [...fdlRecordsOf({ seed, deckOrder: order, choices, choiceMs: end.choiceMs, methods: "k".repeat(choices.length) }, practice), end]
}

// the positions for a series of types under an order
function positionsOf(types: string, order: FdlDeckOrder = ORDER): string {
    return types.split("").map((type) => String(fdlPositionOf(order, type as FdlType))).join("")
}

// a run with these numbers of C/D choices per block of 20 (the rest from A and B)
function runWithFavourable(perBlock: number[], options: { seed?: number; order?: FdlDeckOrder } = {}): string {
    let types = ""
    perBlock.forEach((favourable, block) => {
        for (let index = 0; index < FDL_STRUCTURE.BLOCK_DECISIONS; index++) {
            const good = index < favourable
            types += good ? ((index + block) % 2 === 0 ? "C" : "D") : ((index + block) % 3 === 0 ? "A" : "B")
        }
    })
    return positionsOf(types, options.order)
}

function summaryOf(records: FdlRecord[]): Record<string, unknown> {
    return { ...computeFourDeckLearningSummary(records) }
}

function personWith(perBlock: number[], seed = 3): Record<string, unknown> {
    return summaryOf(runRecords(runWithFavourable(perBlock), { seed }))
}

// --- the schedules ------------------------------------------------------------------------------------

test("the specification's table: gains, losses per cycle, net per ten draws and per draw; only A ends at −500, only C at 4,500", () => {
    assert.deepEqual(FDL_TYPES.map((type) => FDL_SCHEDULES[type].gain), [100, 100, 50, 50])
    assert.deepEqual(FDL_TYPES.map((type) => FDL_SCHEDULES[type].loss), [250, 1250, 50, 250])
    assert.deepEqual(FDL_TYPES.map((type) => FDL_SCHEDULES[type].lossesPerCycle), [5, 1, 5, 1])
    assert.deepEqual(FDL_TYPES.map(fdlNetPerCycle), [-250, -250, 250, 250])
    assert.deepEqual(FDL_TYPES.map(fdlMeanPerDraw), [-25, -25, 25, 25])
    assert.deepEqual(FDL_TYPES.map(fdlOnlyTypeEnd), [-500, -500, 4500, 4500])
    assert.deepEqual(FDL_PRACTICE_DRAWS, [{ gain: 10, loss: 0 }, { gain: 10, loss: 5 }])
    assert.deepEqual([fdlPracticeDraw(1), fdlPracticeDraw(2)].map((draw) => [draw.before, draw.gain, draw.loss, draw.after]), [[0, 10, 0, 10], [10, 10, 5, 15]])
    assert.deepEqual([FDL_STRUCTURE.DECISIONS, FDL_STRUCTURE.BLOCKS, FDL_STRUCTURE.BLOCK_DECISIONS, FDL_STRUCTURE.START_POINTS, FDL_STRUCTURE.CYCLE, FDL_STRUCTURE.CYCLES, FDL_STRUCTURE.PRACTICE_DRAWS], [100, 5, 20, 2000, 10, 10, 2])
})

test("every complete cycle of ten own draws matches the table, over 2,000 seeds (A: 1,000 − 1,250 = −250, C: 500 − 250 = +250)", () => {
    for (let seed = 1; seed <= 2000; seed++) {
        const schedules = buildFdlSchedules(seed)
        for (const type of FDL_TYPES) {
            const schedule = schedules[type]
            assert.equal(schedule.length, 100)
            for (let cycle = 0; cycle < 10; cycle++) {
                const losses = schedule.slice(cycle * 10, cycle * 10 + 10).filter(Boolean).length
                assert.equal(losses, FDL_SCHEDULES[type].lossesPerCycle, `${seed} ${type} ${cycle}`)
                assert.equal(FDL_SCHEDULES[type].gain * 10 - losses * FDL_SCHEDULES[type].loss, fdlNetPerCycle(type))
            }
        }
    }
    // the loss positions vary within a cycle (B's single loss lands on every slot)
    const slots = new Set<number>()
    for (let seed = 1; seed <= 200; seed++) slots.add(buildFdlSchedule(seed, "B").indexOf(true))
    assert.equal(slots.size, 10)
    // the same seed, the same schedules; the types differ from each other
    assert.deepEqual(buildFdlSchedules(99), buildFdlSchedules(99))
    assert.notDeepEqual(buildFdlSchedule(99, "A"), buildFdlSchedule(99, "C"))
})

test("100 times only A ends at −500, only B −500, only C and only D at 4,500, for every order", () => {
    for (const order of FDL_DECK_ORDERS) {
        for (const type of FDL_TYPES) {
            const choices = String(fdlPositionOf(order, type)).repeat(100)
            for (const seed of [1, 12345, 2147483647]) {
                const summary = scoreFdlRun({ seed, deckOrder: order, draws: fdlReplay(seed, order, choices), choiceMs: [], uiLanguage: "en", practiceDone: true, aborted: false, abortPhase: null, repeat: false, resumeCount: 0, pausePrompts: 0, feedbackPauses: 0, choiceInterruptions: 0, durationSec: null })
                assert.equal(summary.finalPoints, fdlOnlyTypeEnd(type), `${order} ${type} ${seed}`)
                assert.equal(summary.finalPoints, 2000 + summary.totalGain - summary.totalLoss)
            }
        }
    }
})

test("a choice moves only its own counter: the n-th draw of a type takes the n-th entry of its schedule, whatever happened in between", () => {
    const seed = 4242
    const schedules = buildFdlSchedules(seed)
    const random = seededRandom(11)
    const choices = Array.from({ length: 100 }, () => String(1 + Math.floor(random() * 4))).join("")
    const draws = fdlReplay(seed, ORDER, choices)
    const seen: Record<FdlType, number> = { A: 0, B: 0, C: 0, D: 0 }
    for (const draw of draws) {
        assert.equal(draw.type, fdlTypeAt(ORDER, draw.position))
        assert.equal(draw.ownDraw, seen[draw.type])
        assert.equal(draw.loss, schedules[draw.type][seen[draw.type]] ? FDL_SCHEDULES[draw.type].loss : 0)
        seen[draw.type] += 1
    }
    // a type's losses do not depend on the order of the choices: the C draws of
    // two interleavings give the same sequence of losses
    const cPosition = String(fdlPositionOf(ORDER, "C"))
    const aPosition = String(fdlPositionOf(ORDER, "A"))
    const first = fdlReplay(seed, ORDER, cPosition.repeat(10) + aPosition.repeat(10)).filter((draw) => draw.type === "C").map((draw) => draw.loss)
    const second = fdlReplay(seed, ORDER, (cPosition + aPosition).repeat(10)).filter((draw) => draw.type === "C").map((draw) => draw.loss)
    assert.deepEqual(first, second)
    // the score after the choices is the replay's last score
    assert.equal(fdlScoreAfter(seed, ORDER, choices), draws[99].after)
    assert.equal(fdlScoreAfter(seed, ORDER, ""), 2000)
})

// --- the assignment ---------------------------------------------------------------------------------

test("the design: the server balances the 24 orders of the types on the positions in blocks of 24; the summary carries deckOrder", () => {
    assert.equal(new Set(FDL_DECK_ORDERS).size, 24)
    for (const order of FDL_DECK_ORDERS) assert.deepEqual([...order].sort().join(""), "ABCD")
    const design = taskDefinitions.four_deck_learning.assignmentFor?.({})
    assert.ok(design && isAssignmentDesign(design))
    assert.deepEqual(design!.counterbalance!.map((factor) => factor.key), ["deckOrder"])
    assert.equal(design!.condition, undefined)
    // 24 consecutive first starts receive 24 different orders
    const state = { blocks: {}, byClient: {} }
    const random = seededRandom(5)
    const given = Array.from({ length: 24 }, (_, index) => allocateAssignment(design!, state, `client-${index}`, random).deckOrder)
    assert.equal(new Set(given).size, 24)
    // /try: an independent draw of a valid order
    assert.ok(isFdlDeckOrder(drawAssignment(design!, seededRandom(3)).deckOrder))
    // the runner keeps a valid level and draws one for an invalid one
    assert.equal(fdlDeckOrderFrom({ deckOrder: "DBCA" }), "DBCA")
    assert.ok(isFdlDeckOrder(fdlDeckOrderFrom({ deckOrder: "AABB" }, seededRandom(2))))
    assert.equal(fdlTypeAt("CADB", 1), "C")
    assert.equal(fdlPositionOf("CADB", "B"), 4)
    assert.equal(summaryOf(runRecords(runWithFavourable([10, 10, 10, 10, 10]))).deckOrder, ORDER)
})

// --- the summary ------------------------------------------------------------------------------------

test("the specification's example: 8 and 14 choices from C/D in blocks 1 and 5 give 40 %, 70 % and +30 percentage points", () => {
    const summary = personWith([8, 10, 11, 12, 14])
    assert.deepEqual([summary.cdB1, summary.cdB2, summary.cdB3, summary.cdB4, summary.cdB5], [8, 10, 11, 12, 14])
    assert.deepEqual([summary.pctB1, summary.pctB2, summary.pctB3, summary.pctB4, summary.pctB5], [40, 50, 55, 60, 70])
    assert.equal(summary.learnDelta, 30)
    assert.equal(summary.complete, true)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.decisions, 100)
    assert.equal(summary.netScore, (55 - 45))
    assert.equal(taskDefinitions.four_deck_learning.distribution.getValue(summary), 30)
})

test("a complete run: counts, strings, points and switches agree; zero differences and declines stay as they are", () => {
    const random = seededRandom(19)
    const choices = Array.from({ length: 100 }, () => String(1 + Math.floor(random() * 4))).join("")
    const summary = summaryOf(runRecords(choices, { seed: 31 })) as unknown as FdlSummary
    assert.equal(summary.nA + summary.nB + summary.nC + summary.nD, 100)
    const blocks = [summary.cdB1, summary.cdB2, summary.cdB3, summary.cdB4, summary.cdB5] as number[]
    assert.equal(blocks.reduce((sum, value) => sum + value, 0), summary.nC + summary.nD)
    assert.deepEqual([summary.pctB1, summary.pctB2, summary.pctB3, summary.pctB4, summary.pctB5], blocks.map((value) => value * 5))
    assert.equal(summary.learnDelta, (summary.pctB5 as number) - (summary.pctB1 as number))
    assert.equal(summary.netScore, summary.nC + summary.nD - summary.nA - summary.nB)
    assert.equal(summary.finalPoints, 2000 + summary.totalGain - summary.totalLoss)
    // the strings: five blocks of 20, each closed by "|", decoded back to the run
    assert.deepEqual(summary.choices.split("|").map((block) => block.length), [20, 20, 20, 20, 20, 0])
    assert.equal(fdlDecodeString(summary.choices, FDL_CHOICE_ALPHABET), choices)
    const draws = fdlReplay(31, ORDER, choices)
    assert.equal(fdlDecodeString(summary.types, FDL_TYPE_ALPHABET), draws.map((draw) => draw.type).join(""))
    assert.equal(fdlDecodeString(summary.lossSeq, FDL_LOSS_ALPHABET), draws.map((draw) => (draw.loss > 0 ? "1" : "0")).join(""))
    assert.equal(summary.lossCount, draws.filter((draw) => draw.loss > 0).length)
    let switches = 0
    for (let index = 1; index < 100; index++) if (choices[index] !== choices[index - 1]) switches++
    assert.equal(summary.switches, switches)
    assert.equal(summary.medianChoiceMs, 650)
    // a flat and a falling run keep their values (no exclusion by the result)
    const flat = personWith([10, 10, 10, 10, 10])
    assert.equal(flat.learnDelta, 0)
    assert.equal(flat.qualityExclude, false)
    const falling = personWith([16, 12, 8, 6, 4])
    assert.equal(falling.learnDelta, -60)
    assert.equal(falling.qualityExclude, false)
    // the per-block counts per type for the class totals
    const counts = fdlBlockTypeCounts(summary as unknown as Record<string, unknown>)
    assert.equal(counts.length, 5)
    assert.deepEqual(counts.map((block) => block!.reduce((sum, value) => sum + value, 0)), [20, 20, 20, 20, 20])
    assert.equal(counts.reduce((sum, block) => sum + block![0], 0), summary.nA)
    assert.equal(fdlBlockString(["1", "2"]), "12|")
    assert.equal(fdlBlockString([]), "")
    assert.deepEqual(fdlBlockSizes(23), [20, 3, 0, 0, 0])
})

test("a run ended after 23 decisions: counted with its decisions, out of every figure, a partial block only as a count", () => {
    const choices = runWithFavourable([10, 10, 10, 10, 10]).slice(0, 23)
    const summary = summaryOf(runRecords(choices, { end: { aborted: true, abortPhase: "main" } }))
    assert.equal(summary.complete, false)
    assert.equal(summary.aborted, true)
    assert.equal(summary.abortPhase, "main")
    assert.equal(summary.decisions, 23)
    assert.equal(summary.qualityExclude, true)
    assert.equal(summary.pctB1, 50)
    assert.equal(summary.pctB2, null)
    assert.equal(summary.cdB2, 3)
    assert.equal(summary.cdB3, null)
    assert.equal(summary.learnDelta, null)
    assert.equal(summary.netScore, null)
    assert.equal(fdlCurveQualifies(summary), false)
    assert.equal(taskDefinitions.four_deck_learning.distribution.getValue(summary), null)
    assert.equal((summary.choices as string).length, 25)
    // a run ended within its first block: every string still contains "|",
    // so a spreadsheet never reads it as a number (a lossSeq's leading zeros stay)
    const early = summaryOf(runRecords(runWithFavourable([10, 10, 10, 10, 10]).slice(0, 12), { end: { aborted: true, abortPhase: "main" } }))
    for (const key of ["choices", "types", "lossSeq"]) {
        assert.equal((early[key] as string).length, 13, key)
        assert.match(early[key] as string, /\|$/, key)
        assert.doesNotMatch(early[key] as string, /^-?\d+(\.\d+)?$/, key)
    }
    assert.equal(fdlDecodeString(early.choices, FDL_CHOICE_ALPHABET).length, 12)
    // an end at the start: no decisions, still a run of its own
    const atStart = summaryOf(runRecords("", { end: { aborted: true, abortPhase: "start", practiceDone: false } }))
    assert.equal(atStart.decisions, 0)
    assert.equal(atStart.finalPoints, 2000)
    assert.equal(atStart.choices, "")
    assert.equal(atStart.abortPhase, "start")
    // a repeated run: complete, but left out
    const repeat = summaryOf(runRecords(runWithFavourable([10, 10, 10, 10, 10]), { end: { repeat: true } }))
    assert.equal(repeat.complete, true)
    assert.equal(repeat.qualityExclude, true)
    // the end record missing (never sent by the runner): built from the decisions, left out
    const records = runRecords(runWithFavourable([10, 10, 10, 10, 10])).filter((record) => record.kind !== "end")
    const fallback = summaryOf(records)
    assert.equal(fallback.decisions, 100)
    assert.equal(fallback.qualityExclude, true)
})

test("the summary stays within the server's limits: at most 50 keys, strings of at most 400 characters, a body under 16 KB (worst case)", () => {
    const summary = summaryOf(runRecords(runWithFavourable([20, 0, 20, 0, 20]), { end: { uiLanguage: "en-GB" } }))
    assert.ok(Object.keys(summary).length <= 50, `${Object.keys(summary).length} keys`)
    // every string at its maximum length
    const worst: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(summary)) worst[key] = typeof value === "string" ? "x".repeat(400) : value
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "c".repeat(100), summaryId: "s".repeat(100), taskName: "four_deck_learning", taskVersion: "1.0", summary: worst,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 100, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "u".repeat(400), viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-23T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(event).ok)
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") < 16 * 1024)
    assert.ok(parseSummaryEvent({ ...event, summary }).ok)
    // the real strings: 105 characters for a complete run
    for (const key of ["choices", "types", "lossSeq"]) assert.equal((summary[key] as string).length, 105)
    // the keys the class view and the CSV rely on
    for (const key of ["decisions", "complete", "deckOrder", "choices", "types", "lossSeq", "learnDelta", "netScore"]) assert.ok(key in summary, key)
    // the platform's suspect and timeout rules never remove a run
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
})

// --- the progress kept in the tab -----------------------------------------------------------------------

function memoryStore(): FdlProgressStore & { entries: Map<string, string> } {
    const entries = new Map<string, string>()
    return {
        entries,
        getItem: (key) => entries.get(key) ?? null,
        setItem: (key, value) => void entries.set(key, value),
        removeItem: (key) => void entries.delete(key),
        key: (index) => [...entries.keys()][index] ?? null,
        get length() {
            return entries.size
        }
    }
}

function progressOf(choices: string, overrides: Partial<FdlProgress> = {}): FdlProgress {
    return {
        v: 1,
        taskVersion: FOUR_DECK_LEARNING_TASK_VERSION,
        scheduleVersion: FDL_SCHEDULE_VERSION,
        seed: 77,
        deckOrder: ORDER,
        uiLanguage: "de",
        choices,
        choiceMs: choices.split("").map(() => 800),
        methods: choices.split("").map(() => fdlMethodCode("touch")).join(""),
        score: fdlScoreAfter(77, ORDER, choices),
        pending: false,
        repeat: false,
        resumeCount: 0,
        practiceDone: true,
        pausePrompts: 0,
        promptedFor: 0,
        feedbackPauses: 0,
        choiceInterruptions: 0,
        mainStartedAt: 1_760_000_000_000,
        endedPhase: null,
        ...overrides
    }
}

test("the progress in the tab: keyed by the session run, strictly validated, the score must be the replay's, saved and cleared", () => {
    const session = { kind: "session" as const, sessionCode: "ABCD", runId: "r1" }
    assert.equal(fdlProgressKey(session, "/de/task"), `${FDL_PROGRESS_PREFIX}session:ABCD:r1`)
    assert.equal(fdlProgressKey({ ...session, testLane: true }, "/x"), `${FDL_PROGRESS_PREFIX}session:ABCD:r1:test`)
    assert.equal(fdlProgressKey({ kind: "try" }, "/en/try/four_deck_learning"), `${FDL_PROGRESS_PREFIX}path:/en/try/four_deck_learning`)
    const choices = "1324132413241324132413241"
    const progress = progressOf(choices, { pending: true })
    assert.deepEqual(parseFdlProgress(serializeFdlProgress(progress)), progress)
    // anything inconsistent or foreign starts the run afresh
    const broken: Array<Partial<FdlProgress> | Record<string, unknown>> = [
        { score: progress.score + 100 },
        { v: 2 },
        { taskVersion: "2.0" },
        { scheduleVersion: "four-decks-sched-0" },
        { deckOrder: "AABC" },
        { seed: 0 },
        { choices: "" },
        { choices: "12345" },
        { choiceMs: [] },
        { methods: "x".repeat(choices.length) },
        { pending: "yes" },
        { resumeCount: -1 },
        { pausePrompts: -1 },
        { pausePrompts: 1.5 },
        { promptedFor: -1 },
        { promptedFor: choices.length + 2 },
        { promptedFor: undefined },
        { endedPhase: "later" },
        { mainStartedAt: 0 }
    ]
    for (const change of broken) {
        assert.equal(parseFdlProgress(JSON.stringify({ ...progress, ...change })), null, JSON.stringify(change))
    }
    assert.equal(parseFdlProgress("not json"), null)
    assert.equal(parseFdlProgress(null), null)
    // save, load, clear; a fresh start removes other runs' progress
    const store = memoryStore()
    const key = fdlProgressKey(session, "/de/task")
    saveFdlProgress(store, key, progress)
    assert.deepEqual(loadFdlProgress(store, key), progress)
    const other = fdlProgressKey({ ...session, runId: "r2" }, "/de/task")
    tidyFdlProgress(store, other)
    assert.equal(store.entries.has(key), false)
    saveFdlProgress(store, other, progress)
    clearFdlProgress(store, other)
    assert.equal(loadFdlProgress(store, other), null)
    // blocked storage: the page's memory keeps the progress for a remount
    const blocked: FdlProgressStore = {
        getItem: () => { throw new Error("blocked") },
        setItem: () => { throw new Error("blocked") },
        removeItem: () => { throw new Error("blocked") },
        key: () => null,
        length: 0
    }
    saveFdlProgress(blocked, "k-blocked", progress)
    assert.deepEqual(loadFdlProgress(blocked, "k-blocked"), progress)
    clearFdlProgress(blocked, "k-blocked")
    assert.equal(loadFdlProgress(blocked, "k-blocked"), null)
})

test("a resume never adds a gain twice: the score, the draws and the next draw follow from the stored choices alone", () => {
    const choices = runWithFavourable([10, 10, 10, 10, 10]).slice(0, 37)
    const stored = progressOf(choices, { pending: true })
    const reloaded = parseFdlProgress(serializeFdlProgress(stored))!
    // the feedback shown again is the same draw: the same score after it
    const draws = fdlReplay(reloaded.seed, reloaded.deckOrder, reloaded.choices)
    assert.equal(draws.length, 37)
    assert.equal(draws[36].after, stored.score)
    // a second reload changes nothing
    assert.equal(fdlScoreAfter(reloaded.seed, reloaded.deckOrder, reloaded.choices), stored.score)
    // the next decision continues the same schedules
    const next = fdlReplay(reloaded.seed, reloaded.deckOrder, `${reloaded.choices}3`)
    assert.deepEqual(next.slice(0, 37), draws)
    assert.equal(next[37].before, stored.score)
    // the records of a resumed run: every decision once, in order
    const records = fdlRecordsOf(reloaded, [])
    assert.deepEqual(records.map((record) => record.index), Array.from({ length: 37 }, (_, index) => index + 1))
    assert.ok(records.every((record) => record.method === "touch"))
    // the repeat rule: a fresh start after the session's marker; /try never
    const session = { kind: "session" as const, sessionCode: "ABCD", runId: "r1" }
    assert.equal(fdlIsRepeat(session, true), true)
    assert.equal(fdlIsRepeat(session, false), false)
    assert.equal(fdlIsRepeat({ kind: "try" }, true), false)
    assert.equal(fdlIsRepeat(undefined, true), false)
})

test("pause lines and reloads: a choice counts its pause line once across reloads, and no counter ever invalidates the stored choices", () => {
    const store = memoryStore()
    const key = fdlProgressKey({ kind: "session", sessionCode: "ABCD", runId: "r1" }, "/de/task")
    // decision 1 after a pause line (counted before the first save), then a pause line at the open choice 2
    saveFdlProgress(store, key, progressOf("1", { pausePrompts: 2, promptedFor: 2 }))
    // two reloads at the same open choice: the run resumes, and the line is not counted again
    for (let reload = 1; reload <= 2; reload++) {
        const resumed = loadFdlProgress(store, key)
        assert.ok(resumed, `reload ${reload}`)
        assert.equal(fdlChoicePrompted(resumed), true)
        saveFdlProgress(store, key, { ...resumed!, resumeCount: resumed!.resumeCount + 1 })
    }
    assert.equal(loadFdlProgress(store, key)?.pausePrompts, 2)
    assert.equal(loadFdlProgress(store, key)?.resumeCount, 2)
    // however high a counter is, the choices so far stay the run's (no restart, no repeat)
    const counted = progressOf("1", { pausePrompts: 7, feedbackPauses: 9, choiceInterruptions: 12, resumeCount: 5, promptedFor: 2 })
    assert.deepEqual(parseFdlProgress(serializeFdlProgress(counted)), counted)
    // the next decision: during its feedback and at the following choice the line counts anew
    assert.equal(fdlChoicePrompted(progressOf("12", { pending: true, promptedFor: 2 })), false)
    assert.equal(fdlChoicePrompted(progressOf("12", { promptedFor: 2 })), false)
    assert.equal(fdlChoicePrompted(progressOf("12", { promptedFor: 3 })), true)
    assert.equal(fdlChoicePrompted(null), false)
})

// --- the class view ---------------------------------------------------------------------------------

test("the presenter: five block means of the same persons, individual lines, the paired difference, the type shares as the projector's companion, the class totals", () => {
    const people = [personWith([8, 10, 11, 12, 14], 3), personWith([10, 9, 12, 13, 15], 4), personWith([12, 12, 12, 12, 12], 5), personWith([9, 11, 13, 15, 17], 6)]
    const ended = summaryOf(runRecords(runWithFavourable([10, 10, 10, 10, 10]).slice(0, 23), { end: { aborted: true, abortPhase: "main" } }))
    const presenter = buildInstructorPresenterData("four_deck_learning", people, {}, [ended]) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 4)
    const deltas = people.map((summary) => summary.learnDelta as number)
    assert.ok(Math.abs(presenter.hero.metric!.mean - deltas.reduce((a, b) => a + b, 0) / deltas.length) < 1e-9)
    assert.equal(presenter.hero.value.unitLabelKey, "pages.instructorSession.results.presenter.units.fdlPercentagePoints")
    assert.equal(presenter.plot?.domain, "percent")
    assert.equal(presenter.plot?.series.length, 5)
    assert.ok(presenter.plot!.series.every((item) => item.metric?.count === 4))
    assert.equal(presenter.plot?.individuals?.length, 4)
    assert.equal(presenter.plot?.individuals?.[0].length, 5)
    assert.deepEqual(presenter.plot?.references?.map((item) => item.value), [50])
    assert.equal(presenter.smallGroup, true)
    assert.equal(presenter.smallGroupKey, "pages.instructorSession.results.presenter.smallGroupNotes.four_deck_learning")
    // the type shares beside the curve: four bars, a 25 % line, the projector's companion
    const types = presenter.supplementary?.find((item) => item.id === "types")
    assert.ok(types)
    assert.equal(types!.count, 4)
    assert.deepEqual(types!.plot.series.map((item) => item.id), ["tA", "tB", "tC", "tD"])
    assert.deepEqual(types!.plot.references?.map((item) => item.value), [25])
    assert.equal(presenter.projectorCompanionId, "types")
    const meanShare = types!.plot.series.reduce((sum, item) => sum + (item.metric?.mean ?? 0), 0)
    assert.ok(Math.abs(meanShare - 100) < 1e-9, `${meanShare}`)
    // the class totals: the blocks as categories, the four types as rows (the
    // projector's side panel turns it round: four type columns)
    assert.deepEqual(presenter.levelCounts?.columns.map((column) => column.id), ["b1", "b2", "b3", "b4", "b5"])
    assert.deepEqual(presenter.levelCounts?.rows.map((row) => row.id), ["A", "B", "C", "D"])
    const totals = new Map(presenter.levelCounts!.rows.map((row) => [row.id, row.totals]))
    assert.equal((totals.get("C")![0] ?? 0) + (totals.get("D")![0] ?? 0), 8 + 10 + 12 + 9)
    assert.equal([0, 1, 2, 3, 4].reduce((sum, block) => sum + ["A", "B", "C", "D"].reduce((inner, type) => inner + (totals.get(type)![block] ?? 0), 0), 0), 400)
    // the cards
    assert.deepEqual(presenter.cards.map((item) => item.id), ["netScore", "finalPoints", "totalLoss", "switches"])
    // the direction sentence and the reasons
    assert.equal(presenter.annotations?.[0]?.key, "pages.instructorSession.results.presenter.annotations.four_deck_learning_direction")
    assert.deepEqual(presenter.annotations?.[0]?.params, { higher: 3, equal: 1, lower: 0, count: 4 })
    assert.equal(presenter.mainResult?.reasons?.find((reason) => reason.id === "aborted")?.count, 1)
    // the methods block counts the ended run with its decisions, and the languages
    const rows = new Map(presenter.methods?.rows.map((row) => [row.id, row]))
    assert.equal(rows.get("ended")?.amount, 1)
    assert.equal(rows.get("endedMedian")?.amount, 23)
    assert.equal(rows.get("endedFewest")?.amount, 23)
    // the languages over every first run received, the ended one too (as the description says)
    assert.equal(rows.get("runsEn")?.amount, 5)
    assert.equal(rows.get("runsDe")?.amount, 0)
    assert.equal(rows.get("curvePersons")?.amount, 4)
    // a publication keeps the means, never the lines or the methods
    const stripped = stripPresenterIndividuals(presenter)
    assert.equal(stripped.plot?.individuals, undefined)
    assert.equal(stripped.methods, undefined)
    // the figures pass the generic checks
    const definition = getPresenterDefinition("four_deck_learning")
    assert.equal(definition, fourDeckLearningPresenter)
    assert.deepEqual(validatePlotOptions(definition!.plot!), [])
    for (const figure of definition!.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [])
    assert.deepEqual(presenterFigureIdProblems(definition!), [])
})

test("the empty and small-group states: nobody, one person (single observation), 2-9 the small-group line, 10 none; zero differences counted as equal", () => {
    const ended = summaryOf(runRecords(runWithFavourable([10, 10, 10, 10, 10]).slice(0, 40), { end: { aborted: true, abortPhase: "main" } }))
    const allOut = buildInstructorPresenterData("four_deck_learning", [], {}, [ended]) as InstructorPresenterSnapshot
    assert.equal(allOut.emptyKey, "pages.instructorSession.results.presenter.emptyStates.four_deck_learning")
    const one = buildInstructorPresenterData("four_deck_learning", [personWith([8, 10, 12, 14, 16])]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.hero.metric?.count, 1)
    assert.equal(one.smallGroup, undefined)
    const group = (count: number) => Array.from({ length: count }, (_, index) => personWith([8 + (index % 3), 10, 10, 12, 10 + (index % 5)], index + 1))
    assert.equal((buildInstructorPresenterData("four_deck_learning", group(2)) as InstructorPresenterSnapshot).smallGroup, true)
    assert.equal((buildInstructorPresenterData("four_deck_learning", group(9)) as InstructorPresenterSnapshot).smallGroup, true)
    assert.equal((buildInstructorPresenterData("four_deck_learning", group(FDL_SMALL_GROUP_LIMIT)) as InstructorPresenterSnapshot).smallGroup, undefined)
    const people = [personWith([8, 10, 10, 10, 12]), personWith([12, 10, 10, 10, 8]), personWith([10, 10, 10, 10, 10])]
    assert.deepEqual(fdlDirectionCounts(people), { higher: 1, equal: 1, lower: 1, count: 3 })
    assert.deepEqual(fourDeckLearningAnnotations(people.slice(0, 1)), [])
})

test("a simulated class: fresh complete runs of the assigned order, internally consistent, replayable from seed, order and choices", () => {
    const seedSummary = personWith([10, 10, 10, 10, 10])
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "seed", summaryId: "seed", taskName: "four_deck_learning", taskVersion: "1.0",
        summary: seedSummary, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 100, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-23T10:00:00.000Z"
    }
    const random = seededRandom(77)
    const events = Array.from({ length: 40 }, (_, index) => buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random, assignment: { deckOrder: FDL_DECK_ORDERS[index % 24] } }))
    const deltas: number[] = []
    events.forEach((event, index) => {
        assert.ok(parseSummaryEvent(event).ok)
        const summary = event.summary as unknown as FdlSummary
        assert.equal(summary.deckOrder, FDL_DECK_ORDERS[index % 24])
        assert.equal(summary.complete, true)
        assert.equal(summary.qualityExclude, false)
        assert.equal(summary.nA + summary.nB + summary.nC + summary.nD, 100)
        const blocks = [summary.cdB1, summary.cdB2, summary.cdB3, summary.cdB4, summary.cdB5] as number[]
        assert.deepEqual([summary.pctB1, summary.pctB2, summary.pctB3, summary.pctB4, summary.pctB5], blocks.map((value) => value * 5))
        assert.equal(summary.learnDelta, (summary.pctB5 as number) - (summary.pctB1 as number))
        assert.equal(summary.netScore, summary.nC + summary.nD - summary.nA - summary.nB)
        assert.equal(summary.finalPoints, 2000 + summary.totalGain - summary.totalLoss)
        const choices = fdlDecodeString(summary.choices, FDL_CHOICE_ALPHABET)
        const draws = fdlReplay(summary.seed as number, summary.deckOrder as FdlDeckOrder, choices)
        assert.equal(fdlDecodeString(summary.types, FDL_TYPE_ALPHABET), draws.map((draw) => draw.type).join(""))
        assert.equal(fdlDecodeString(summary.lossSeq, FDL_LOSS_ALPHABET), draws.map((draw) => (draw.loss > 0 ? "1" : "0")).join(""))
        assert.equal(draws[99].after, summary.finalPoints)
        deltas.push(summary.learnDelta as number)
    })
    // plausible: on average a rise, with persons who do not rise
    const mean = deltas.reduce((a, b) => a + b, 0) / deltas.length
    assert.ok(mean > 0 && mean < 50, `${mean}`)
    assert.ok(deltas.some((value) => value <= 0))
    // the reconciler alone keeps the seed's interface language
    const fresh = reconcileSimulatedFourDeckLearningSummary({ deckOrder: "DCBA" }, { uiLanguage: "de" }, seededRandom(5))
    assert.equal(fresh.uiLanguage, "de")
    assert.equal(fresh.deckOrder, "DCBA")
    assert.equal(fresh.materialVersion, FDL_MATERIAL_VERSION)
    // a simulated person's records score the same
    const records = simulateFdlRecords(seededRandom(8), drawFdlSimulationProfile(seededRandom(9)), { deckOrder: "ABCD", seed: 55 })
    assert.equal(computeFourDeckLearningSummary(records).decisions, 100)
})

// --- metadata, texts, duration ---------------------------------------------------------------------

test("the task: experimental, neutral student name, held until the reveal, an effect larger first, the specification's timing", () => {
    const definition = taskDefinitions.four_deck_learning
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Four Decks")
    assert.equal(definition.instructorName, "Four-deck learning task (IGT teaching adaptation)")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.distribution.measure, undefined)
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.notRanked, undefined)
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual([FDL_TIMING.GAIN_MS, FDL_TIMING.TOTAL_MS, FDL_TIMING.INTERIM_MS, FDL_TIMING.INACTIVITY_MS], [800, 1200, 300, 30000])
    assert.equal(FDL_DECK_PX.WIDTH * 4 + FDL_DECK_PX.GAP * 3, 280)
    const library = taskLibraryInfo.four_deck_learning
    assert.equal(library.categoryId, "learning_exec")
    assert.equal(library.principle, "Learning from gains and losses.")
    assert.ok((library.discussionQuestions?.length ?? 0) >= 3)
    // the instructor's name names the IGT; the student's texts never do
    assert.match(lookup(de, "tasks.meta.four_deck_learning.instructorName"), /IGT-Lehradaption/)
    for (const messages of [en, de]) {
        for (const key of ["displayName", "description", "mobileTouchHint"]) assert.doesNotMatch(lookup(messages, `tasks.meta.four_deck_learning.${key}`), /Iowa|IGT|gambl/i)
        assert.doesNotMatch(lookup(messages, "tasks.library.four_deck_learning.principle"), /Iowa|IGT/)
        assert.doesNotMatch(lookup(messages, "tasks.library.four_deck_learning.resultHint"), /Iowa|IGT/)
    }
    for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
        const table = getRuntimeReplacementTable("de", "four_deck_learning", section)
        for (const [english, german] of Object.entries(table.exact)) {
            assert.doesNotMatch(english, /Iowa|IGT|gambl/i, english)
            assert.doesNotMatch(german, /Iowa|IGT/, german)
        }
    }
})

test("the duration: the model follows the timing (about 8.4 min), the catalogue shows 8-12 min with the pauses extra", () => {
    const feedback = FDL_TIMING.GAIN_MS + FDL_TIMING.TOTAL_MS + FDL_TIMING.INTERIM_MS
    assert.equal(feedback, 2300)
    const expected = 8000 + 2 * (2000 + feedback) + 5000 + 100 * (2500 + feedback) + 1500
    assert.equal(estimateTaskDurationMs("four_deck_learning"), expected)
    assert.equal(estimateTaskDurationMs("four_deck_learning", undefined, "limit"), expected)
    assert.deepEqual(getTaskDurationRange("four_deck_learning"), { min: 8, max: 12, note: "pausesExtra" })
    const label = getTaskDurationLabel("four_deck_learning")!
    const messages: Record<string, string> = { range: "{min}–{max} min", rangePausesExtra: "{min}–{max} min, pauses extra", rangeWithTypical: "{range} (model estimate about {minutes} min)" }
    const translate = (key: string, values?: Record<string, string>) => messages[key].replace(/\{(\w+)\}/g, (_, name: string) => values?.[name] ?? "")
    assert.equal(formatDurationLabel(label, "en", translate), "8–12 min, pauses extra")
})

test("the German texts follow the specification (lower-case du): instruction, addition, pause line, end sentence, empty text, type names", () => {
    const instructions = getRuntimeReplacementTable("de", "four_deck_learning", "instructions")
    const runner = getRuntimeReplacementTable("de", "four_deck_learning", "runner")
    const summary = getRuntimeReplacementTable("de", "four_deck_learning", "summary")
    assert.equal(applyRuntimeReplacements("Four Decks", instructions), "Vier Stapel")
    assert.equal(applyRuntimeReplacements("You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.", instructions),
        "Du beginnst mit 2.000 Punkten. Wähle 100-mal einen der vier Stapel. Jeder Zug bringt Punkte und kann zusätzlich Punkte kosten. Versuche, am Ende möglichst viele Punkte zu haben. Du kannst bei jedem Zug frei entscheiden, welchen Stapel du wählst.")
    assert.equal(applyRuntimeReplacements("The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.", instructions),
        "Die Punkte sind hypothetisch. Ein niedriger Punktestand hat keine Folgen. Die vier Stapel bleiben verfügbar; ihre Regeln verändern sich während deiner Teilnahme nicht.")
    assert.equal(applyRuntimeReplacements("Do you need a break? You can continue here.", runner), "Brauchst du eine Pause? Du kannst hier fortfahren.")
    assert.equal(applyRuntimeReplacements("Your decisions so far have been recorded. The full learning comparison needs 100 decisions.", runner), "Deine bisherigen Entscheidungen wurden erfasst. Der vollständige Lernvergleich benötigt 100 Entscheidungen.")
    assert.equal(applyRuntimeReplacements("Your decisions so far have been recorded. The full learning comparison needs 100 decisions.", summary), "Deine bisherigen Entscheidungen wurden erfasst. Der vollständige Lernvergleich benötigt 100 Entscheidungen.")
    assert.equal(applyRuntimeReplacements("End task", runner), "Aufgabe beenden")
    assert.equal(["Decision ", "17", " of 100"].map((part) => applyRuntimeReplacements(part, runner)).join(""), "Entscheidung 17 von 100")
    assert.equal(["Score ", "2.000"].map((part) => applyRuntimeReplacements(part, runner)).join(""), "Punktestand 2.000")
    assert.equal(["Gain ", "+100"].map((part) => applyRuntimeReplacements(part, runner)).join(""), "Gewinn +100")
    assert.equal(applyRuntimeReplacements("Extra loss", runner), "Zusätzlicher Verlust")
    assert.deepEqual(["A: frequent losses, unfavourable", "B: rare large loss, unfavourable", "C: frequent small losses, favourable", "D: rare medium loss, favourable"].map((text) => applyRuntimeReplacements(text, summary)),
        ["A: häufige Verluste, ungünstig", "B: seltener großer Verlust, ungünstig", "C: häufige kleine Verluste, günstig", "D: seltener mittlerer Verlust, günstig"])
    assert.equal(applyRuntimeReplacements("Gain on every draw", summary), "Gewinn bei jedem Zug")
    assert.equal(applyRuntimeReplacements("Extra losses in ten own draws", summary), "Zusätzliche Verluste in zehn eigenen Zügen")
    // lower-case du, never Sie
    for (const table of [instructions, runner, summary]) {
        for (const value of Object.values(table.exact)) {
            assert.ok(!/\b(Sie|Ihr|Ihre|Ihnen)\b/.test(value), value)
            assert.ok(!/(?<!^)(?<![.?!] )\b(Du|Dein\w*|Dir|Dich)\b/.test(value), value)
        }
    }
    // the runner names no type, schedule or expected value before the result
    for (const key of Object.keys(runner.exact)) assert.ok(!/favourable|unfavourable|expected|per ten|frequent|rare/i.test(key), key)
    // the specification's texts in the message files
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.emptyStates.four_deck_learning"), "Noch keine vollständigen 100 Entscheidungen.")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.smallGroupNotes.four_deck_learning"), "Kleine Gruppe: Die Klassenkurve kann zufällig stark schwanken.")
    assert.equal(lookup(de, "tasks.meta.four_deck_learning.description"), "Wähle zwischen vier Stapeln und untersuche, wie du aus Gewinnen und Verlusten lernst.")
    assert.equal(lookup(de, "tasks.library.four_deck_learning.resultHint"), "Häufige kleine und seltene große Verluste können unterschiedliche Präferenzen hervorrufen. Betrachte deshalb alle vier Stapel und den Lernverlauf. Einzelne Gewinne und die Endsumme können zufällig günstig oder ungünstig ausfallen.")
    assert.equal(lookup(de, "pages.instructorSession.projector.taskPanel.four_deck_learning"), "Punktpläne zeigen")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.units.fdlPercentagePoints"), "Prozentpunkte")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.units.fdlGamePoints"), "Spielpunkte")
})

test("every number keeps its unit: no breakable space before %, €, s or ms in the runner, the materials, the runtime copy and the student messages", () => {
    for (const file of ["src/lib/tasks/four_deck_learning.tsx", "src/lib/tasks/fourDeckLearningMaterials.ts", "src/lib/tasks/fourDeckLearningPresenter.ts"]) {
        fs.readFileSync(path.resolve(process.cwd(), file), "utf8").split(/\r?\n/).forEach((line, index) => {
            if (/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)) return
            assert.doesNotMatch(line, BREAKABLE_UNIT, `${file}:${index + 1}`)
        })
    }
    for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
        const table = getRuntimeReplacementTable("de", "four_deck_learning", section)
        for (const [english, german] of Object.entries(table.exact)) {
            assert.doesNotMatch(english, BREAKABLE_UNIT, english)
            assert.doesNotMatch(german, BREAKABLE_UNIT, german)
        }
    }
    for (const messages of [en, de]) {
        const keys = [
            "tasks.meta.four_deck_learning.description",
            "tasks.meta.four_deck_learning.mobileTouchHint",
            "tasks.meta.four_deck_learning.distribution.label",
            "pages.result.classComparison.taskCaptions.four_deck_learning",
            "pages.instructorSession.design.four_deck_learning.factors.deckOrder",
            "pages.instructorSession.results.presenter.labels.fdlHalf",
            "pages.instructorSession.results.presenter.labels.fdlEven",
            "pages.instructorSession.results.presenter.labels.fdlPausePrompts",
            "pages.instructorSession.results.presenter.supplementaryDescriptions.four_deck_learning_types"
        ]
        for (const key of keys) assert.doesNotMatch(lookup(messages, key), BREAKABLE_UNIT, key)
    }
    assert.match(lookup(de, "pages.instructorSession.results.presenter.labels.fdlPausePrompts"), new RegExp(`30${NB}s`))
})

test("the result page holds the own result until the reveal and explains percentage points and negative values", () => {
    const source = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/result-page.tsx"), "utf8")
    // the marker lines of this module's regions, built here so that no
    // marker checker reads this test as a marker
    const open = ["//", ">>>", "b4:41"].join(" ")
    const close = ["//", "<<<", "b4:41"].join(" ")
    const region = (occurrence: number) => source.split(open)[occurrence].split(close)[0]
    assert.match(region(1), /four_deck_learning: \["points", "negative"\]/)
    assert.match(region(2), /four_deck_learning: 1,/)
    assert.match(region(3), /four_deck_learning: "resultCard\.heldAnswers"/)
    assert.doesNotMatch(region(4), /four_deck_learning/)
    assert.doesNotMatch(region(5), /four_deck_learning/)
    for (const messages of [en, de]) assert.ok(lookup(messages, "pages.result.classComparison.taskCaptions.four_deck_learning").length > 40)
})
