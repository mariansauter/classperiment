import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { isAssignmentDesign } from "../src/lib/assignment"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { END_TASK_INITIAL, endTaskReducer, endTaskStateName, type EndTaskEvent, type EndTaskState } from "../src/lib/tasks/endTaskControlLogic"
import { buildInstructorPresenterData, stripPresenterIndividuals, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import {
    applyOpPress,
    computeOperantFixedSchedulesSummary,
    createOpScheduleState,
    decodeOpRoundTimes,
    emptyOpDiscards,
    encodeOpRoundTimes,
    encodeOpTimeTokens,
    opAssignmentFrom,
    opCauseAfterHidden,
    opDirectionCounts,
    opEndClosesOnScreenChange,
    opEndContinueFocusesStage,
    opEndOutcome,
    opEndVariant,
    opExperienceRates,
    opIsRepeat,
    opParsePipe,
    opParseStatuses,
    opPointIndicesOf,
    opPostPointPauses,
    opQualifies,
    opReadStarted,
    opRoundOnScreen,
    opRoundPlan,
    opRoundTimes,
    opRunStorageKey,
    opSegmentMeans,
    opSegmentsByRound,
    opSegmentsOf,
    opWriteStarted,
    reconcileSimulatedOperantSummary,
    scoreOpPresses,
    simulateOpRecords,
    drawOpSimulationProfile,
    type OpAssignment,
    type OpEndRecord,
    type OpRecord,
    type OpRoundRecord,
    type OpRoundStatus,
    type OpSchedule
} from "../src/lib/tasks/operantFixedSchedulesLogic"
import { OP_SYMBOL_AREA, opSymbolDrawnArea } from "../src/lib/tasks/operantFixedSchedulesMaterials"
import { operantFixedSchedulesAnnotations } from "../src/lib/tasks/operantFixedSchedulesPresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { OP_CIRCLE_SCHEDULES, OP_CODEC, OP_MATERIAL_VERSION, OP_RULES, OP_SCHEDULE_ORDERS, OP_STRUCTURE, OP_THRESHOLDS, OP_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { seededRandom } from "../src/lib/tasks/taskSequence"

// v0.18.6: Operant learning: fixed-ratio and fixed-interval schedules
// ("Points for Actions"): the engine (spec §3 and §9), the codec, the
// summary, the presenter, the reconciler, the registration and the texts

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}
const source = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
const NB = " "
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u
const PRESENTER = "pages.instructorSession.results.presenter"

// --- helpers ---------------------------------------------------------------------------

const FR_FIRST: OpAssignment = { scheduleOrder: "FR-FI-FI-FR", circleSchedule: "FR" }

function presses(rule: OpSchedule | "P", times: number[]) {
    const state = createOpScheduleState(rule)
    return times.map((time) => applyOpPress(state, time))
}

function pointsAt(rule: OpSchedule | "P", times: number[]): number[] {
    return presses(rule, times).flatMap((outcome, index) => (outcome.accepted && outcome.point ? [index + 1] : []))
}

// a round record from its press times (the live decision by the engine)
function roundRecord(round: number, rule: OpSchedule, machine: "circle" | "square", times: number[], status: OpRoundStatus = "c", discards = emptyOpDiscards()): OpRoundRecord {
    const replay = scoreOpPresses(rule, times)
    const start = 3000 + (round - 1) * 85000
    return { kind: "round", round, rule, machine, status, startMs: status === "n" ? null : start, endMs: status === "n" ? null : start + (status === "c" ? 75000 : 20000), presses: replay.accepted, pointPresses: replay.pointIndices, discards }
}

function endRecord(assignment: OpAssignment, overrides: Partial<OpEndRecord> = {}): OpEndRecord {
    return { kind: "end", materialVersion: OP_MATERIAL_VERSION, uiLanguage: "en", scheduleOrder: assignment.scheduleOrder, circleSchedule: assignment.circleSchedule, inputMode: "keyboard", inputChanges: 0, aborted: false, abortPhase: null, repeat: false, reloadRestart: false, durationSec: 340, ...overrides }
}

// evenly spaced presses: count presses from `from` ms on, every `every` ms
function spaced(count: number, every: number, from = 500): number[] {
    return Array.from({ length: count }, (_, index) => from + index * every)
}

// a whole run with the given presses per round (FR-FI-FI-FR, circle = FR)
function run(perRound: number[][], statuses: OpRoundStatus[] = ["c", "c", "c", "c"], end: Partial<OpEndRecord> = {}, assignment: OpAssignment = FR_FIRST): OpRecord[] {
    const plan = opRoundPlan(assignment)
    return [
        { kind: "practice", isPractice: true, presses: 30, points: 30, complete: true, inputMode: "keyboard" },
        ...plan.map((item, index) => roundRecord(item.round, item.rule, item.machine, perRound[index] ?? [], statuses[index])),
        endRecord(assignment, end)
    ]
}

function summaryOf(records: OpRecord[]): Record<string, unknown> {
    return computeOperantFixedSchedulesSummary(records) as unknown as Record<string, unknown>
}

// a person with these presses per FR round and per FI round (evenly spread)
function person(frPresses: number, fiPresses: number, assignment: OpAssignment = FR_FIRST, inputMode: "keyboard" | "pointer" = "keyboard"): Record<string, unknown> {
    const plan = opRoundPlan(assignment)
    const perRound = plan.map((item) => {
        const count = item.rule === "FR" ? frPresses : fiPresses
        return count === 0 ? [] : spaced(count, Math.floor(74000 / count), 300)
    })
    return summaryOf(run(perRound, ["c", "c", "c", "c"], { inputMode }, assignment))
}

// --- the engine (§3, §9) -------------------------------------------------------------------

test("FR 8: presses 1-7 give nothing, the 8th one point, the 16th the second; the same press does not start a new count; a partial count lapses", () => {
    const outcomes = presses("FR", spaced(16, 100))
    assert.deepEqual(outcomes.map((outcome) => outcome.accepted && outcome.point), [false, false, false, false, false, false, false, true, false, false, false, false, false, false, false, true])
    // 7 presses in one FR round, then one press in the next FR round: no point there
    assert.deepEqual(pointsAt("FR", spaced(7, 100)), [])
    assert.deepEqual(pointsAt("FR", [5000]), [])
    // fast presses and points while "+1 point" shows: the count is independent of the display
    assert.deepEqual(pointsAt("FR", spaced(24, 10)), [8, 16, 24])
    assert.equal(OP_RULES.FR_RATIO, 8)
})

test("FI 6 s: presses at 1, 2, 5 and 9 s give one point at 9 s, the next earliest at 15 s; a fresh round with one press at 20 s gives exactly one point", () => {
    const state = createOpScheduleState("FI")
    const results = [1000, 2000, 5000, 9000].map((time) => applyOpPress(state, time))
    assert.deepEqual(results.map((outcome) => outcome.accepted && outcome.point), [false, false, false, true])
    assert.equal(state.nextEligibleMs, 15000)
    assert.equal(state.points, 1)
    // 13.5 s: nothing, and the clock is not reset; 15 s exactly: a point
    assert.deepEqual(applyOpPress(state, 13500), { accepted: true, point: false })
    assert.equal(state.nextEligibleMs, 15000)
    assert.deepEqual(applyOpPress(state, 15000), { accepted: true, point: true })
    assert.equal(state.nextEligibleMs, 21000)
    // no back-pay: one press after a long wait is one point
    assert.deepEqual(pointsAt("FI", [20000]), [1])
    assert.deepEqual(pointsAt("FI", [74000]), [1])
    // no accumulation, no expiry: an available point stays until the next press
    assert.deepEqual(pointsAt("FI", [30000, 30001, 36000, 36001]), [1, 3])
    assert.equal(OP_RULES.FI_MS, 6000)
})

test("the boundaries: a press at 6,000 ms is rewarded; 75,000 ms is outside the round; no press gives no point; nothing open is paid", () => {
    assert.deepEqual(pointsAt("FI", [6000]), [1])
    assert.deepEqual(pointsAt("FI", [5999.9]), [])
    const state = createOpScheduleState("FR")
    assert.deepEqual(applyOpPress(state, 75000), { accepted: false, reason: "late" })
    assert.deepEqual(applyOpPress(state, -1), { accepted: false, reason: "early" })
    assert.deepEqual(applyOpPress(state, Number.NaN), { accepted: false, reason: "early" })
    assert.deepEqual(applyOpPress(state, 74999.9), { accepted: true, point: false })
    assert.equal(state.presses, 1)
    for (const rule of ["FR", "FI"] as const) {
        const empty = scoreOpPresses(rule, [])
        assert.equal(empty.points, 0)
    }
    // 7 presses of FR and an FI point that came due after the last press: nothing paid at the end
    assert.equal(scoreOpPresses("FR", spaced(7, 1000)).points, 0)
    assert.equal(scoreOpPresses("FI", [1000]).points, 0)
    // the practice: every press, within 20 s
    assert.deepEqual(pointsAt("P", [100, 200, 300]), [1, 2, 3])
    assert.deepEqual(applyOpPress(createOpScheduleState("P"), 20000), { accepted: false, reason: "late" })
    assert.equal(OP_TIMING.BLOCK_MS, 75000)
    assert.equal(OP_TIMING.PRACTICE_MS, 20000)
})

test("the four allocation forms: each rule twice, 4 x 75 s of active time, a symbol always keeps its rule", () => {
    const forms = OP_SCHEDULE_ORDERS.flatMap((scheduleOrder) => OP_CIRCLE_SCHEDULES.map((circleSchedule) => ({ scheduleOrder, circleSchedule })))
    assert.equal(forms.length, 4)
    for (const form of forms) {
        const plan = opRoundPlan(form)
        assert.deepEqual(plan.map((item) => item.round), [1, 2, 3, 4])
        assert.equal(plan.filter((item) => item.rule === "FR").length, 2)
        assert.equal(plan.filter((item) => item.rule === "FI").length, 2)
        for (const rule of ["FR", "FI"] as const) {
            const machines = new Set(plan.filter((item) => item.rule === rule).map((item) => item.machine))
            assert.equal(machines.size, 1)
            assert.equal([...machines][0], rule === form.circleSchedule ? "circle" : "square")
        }
        assert.equal(plan.length * OP_TIMING.BLOCK_MS, 300000)
    }
    // the server's levels where valid, else drawn
    assert.deepEqual(opAssignmentFrom({ scheduleOrder: "FI-FR-FR-FI", circleSchedule: "FI" }), { scheduleOrder: "FI-FR-FR-FI", circleSchedule: "FI" })
    const drawn = opAssignmentFrom({ scheduleOrder: "FR-FR", circleSchedule: "X" }, seededRandom(3))
    assert.ok((OP_SCHEDULE_ORDERS as readonly string[]).includes(drawn.scheduleOrder))
    assert.ok((OP_CIRCLE_SCHEDULES as readonly string[]).includes(drawn.circleSchedule))
})

test("the design: two independent counterbalance factors in blocks of two, no condition; the summary carries both keys", () => {
    const definition = taskDefinitions.operant_fixed_schedules
    const design = definition.assignmentFor?.({})
    assert.ok(design && isAssignmentDesign(design))
    assert.equal(design!.condition, undefined)
    assert.deepEqual(design!.counterbalance?.map((factor) => [factor.key, [...factor.levels], factor.within]), [["scheduleOrder", ["FR-FI-FI-FR", "FI-FR-FR-FI"], undefined], ["circleSchedule", ["FR", "FI"], undefined]])
    const summary = person(80, 40, { scheduleOrder: "FI-FR-FR-FI", circleSchedule: "FI" })
    assert.equal(summary.scheduleOrder, "FI-FR-FR-FI")
    assert.equal(summary.circleSchedule, "FI")
})

// --- the codec ----------------------------------------------------------------------------

test("the press-time codec: a round trip within 5 ms without drift, long gaps, an empty round, chunks of at most 400 characters split between codes, the cap", () => {
    const random = seededRandom(11)
    let time = 0
    const times: number[] = []
    while (times.length < 600) {
        time += 30 + random() * 400
        times.push(time + random() * 0.9)
    }
    const encoded = encodeOpRoundTimes(times)
    assert.equal(encoded.capped, false)
    assert.equal(encoded.stored, times.length)
    assert.ok(encoded.chunks.every((chunk) => chunk.length <= OP_CODEC.CHUNK_CHARS))
    const decoded = decodeOpRoundTimes(encoded.chunks)
    assert.equal(decoded.length, times.length)
    decoded.forEach((value, index) => assert.ok(Math.abs(value - times[index]) <= 5, `${index}: ${value} vs ${times[index]}`))
    // long gaps: two- and three-character escapes, also the first press
    const gaps = [12000, 12050, 40000, 74999]
    const tokens = encodeOpTimeTokens(gaps)
    assert.ok(tokens[0].startsWith("_"))
    assert.equal(tokens[1].length, 1)
    assert.ok(tokens[2].startsWith("_"))
    assert.deepEqual(decodeOpRoundTimes(encodeOpRoundTimes(gaps).chunks), [12000, 12050, 40000, 75000])
    assert.equal(encodeOpTimeTokens([50000])[0].length, 4)
    assert.ok(encodeOpTimeTokens([50000])[0].startsWith("~"))
    assert.deepEqual(decodeOpRoundTimes(encodeOpRoundTimes([50000]).chunks), [50000])
    // an empty round
    assert.deepEqual(encodeOpRoundTimes([]).chunks, ["", "", ""])
    assert.deepEqual(decodeOpRoundTimes(["", "", ""]), [])
    // the chunks are cut between codes: every chunk decodes on its own
    const mixed = Array.from({ length: 900 }, (_, index) => index * 70 + (index % 7 === 0 ? 700 * index : 0))
    const mixedEncoded = encodeOpRoundTimes(mixed.sort((a, b) => a - b))
    for (const chunk of mixedEncoded.chunks) assert.ok(chunk.length <= 400)
    assert.equal(decodeOpRoundTimes(mixedEncoded.chunks).length, mixedEncoded.stored)
    // the cap: 1,500 presses 40 ms apart (25 per second) do not fit
    const flood = spaced(1500, 40, 0)
    const capped = encodeOpRoundTimes(flood)
    assert.equal(capped.capped, true)
    assert.equal(capped.stored, 1200)
    assert.ok(capped.chunks.every((chunk) => chunk.length === 400))
    // unsorted input is sorted; garbage stops the decoder
    assert.deepEqual(decodeOpRoundTimes(encodeOpRoundTimes([300, 100, 200]).chunks), [100, 200, 300])
    assert.deepEqual(decodeOpRoundTimes(["5_", null, 7]), [50])
    assert.deepEqual(decodeOpRoundTimes(["5#5"]), [50])
})

// --- the summary --------------------------------------------------------------------------

test("a complete run: the rates per rule (presses of two rounds / 150 s x 60), FR − FI, the points, the segments, the stored times", () => {
    // FR rounds 1 and 4: 120 and 80 presses; FI rounds 2 and 3: 40 and 20
    const records = run([spaced(120, 600), spaced(40, 1800), spaced(20, 3600), spaced(80, 900)])
    const summary = computeOperantFixedSchedulesSummary(records)
    assert.equal(summary.complete, true)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.blockStatus, "c|c|c|c")
    assert.equal(summary.pressesByBlock, "120|40|20|80")
    assert.equal(summary.rateFR, 80)
    assert.equal(summary.rateFI, 24)
    assert.equal(summary.rateDiff, 56)
    // FR: 15 + 10 points; FI: one per 6 s at most
    assert.equal(opParsePipe(summary.pointsByBlock)[0], 15)
    assert.equal(opParsePipe(summary.pointsByBlock)[3], 10)
    assert.equal(summary.pointsPerMinFR, 10)
    assert.equal(summary.pointsPerPressFR, 0.125)
    const fiPoints = (opParsePipe(summary.pointsByBlock)[1] ?? 0) + (opParsePipe(summary.pointsByBlock)[2] ?? 0)
    assert.equal(summary.pointsPerMinFI, Number((fiPoints * 0.4).toFixed(1)))
    assert.equal(summary.pointsPerPressFI, Number((fiPoints / 60).toFixed(3)))
    // the segments: every 15 s of round 1 holds 25 presses at 600 ms (the last segment 20)
    assert.deepEqual(opSegmentsByRound(summary as unknown as Record<string, unknown>)[0], [25, 25, 25, 25, 20])
    assert.equal(summary.segments.split("|").length, 4)
    assert.equal(summary.blockTimes.split("|")[0], "3000-78000")
    // FI point numbers; FR rounds empty
    const fiPts = summary.fiPts.split("|")
    assert.equal(fiPts[0], "")
    assert.equal(fiPts[3], "")
    assert.equal(fiPts[1].split(",").length, opParsePipe(summary.pointsByBlock)[1])
    assert.equal(summary.materialVersion, "operant-own-v1")
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    // the experiences: the rate of each round
    assert.deepEqual(opExperienceRates(summary as unknown as Record<string, unknown>), { FR: [96, 64], FI: [32, 16] })
    const rounds = opSegmentsByRound(summary as unknown as Record<string, unknown>)
    assert.deepEqual(opSegmentMeans(summary as unknown as Record<string, unknown>).FR, rounds[0]!.map((count, index) => Number(((count + rounds[3]![index]) / 2).toFixed(1))))
    assert.deepEqual(opSegmentMeans(summary as unknown as Record<string, unknown>).FI, rounds[1]!.map((count, index) => Number(((count + rounds[2]![index]) / 2).toFixed(1))))
})

test("the curves, segments and points come from the same logged presses: decoding the stored times reproduces them", () => {
    const random = seededRandom(21)
    const profile = drawOpSimulationProfile(random)
    const records = simulateOpRecords(random, { ...profile, rateFR: 4, rateFI: 2 }, { assignment: { scheduleOrder: "FI-FR-FR-FI", circleSchedule: "FR" } })
    const summary = computeOperantFixedSchedulesSummary(records)
    const asRecord = summary as unknown as Record<string, unknown>
    const plan = opRoundPlan({ scheduleOrder: "FI-FR-FR-FI", circleSchedule: "FR" })
    const rounds = records.filter((record): record is OpRoundRecord => record.kind === "round")
    plan.forEach((item, index) => {
        const times = opRoundTimes(asRecord, item.round)
        const stored = rounds[index].presses
        assert.equal(times.length, opParsePipe(summary.pressesByBlock)[index])
        // the points from the stored times: FR every 8th, FI the stored numbers, as the live engine decided
        const points = opPointIndicesOf(asRecord, item.round, item.rule, times.length)
        assert.deepEqual(points, rounds[index].pointPresses)
        assert.equal(points.length, opParsePipe(summary.pointsByBlock)[index])
        // the segments from the decoded times, away from the 10-ms rounding at the segment edges
        const nearEdge = stored.some((time) => [15000, 30000, 45000, 60000].some((edge) => Math.abs(time - edge) <= 5))
        if (!nearEdge) assert.deepEqual(opSegmentsOf(times), opSegmentsByRound(asRecord)[index])
    })
})

test("zero presses in a complete round are a valid result: rate 0 kept, points per press undefined", () => {
    const summary = computeOperantFixedSchedulesSummary(run([spaced(60, 1200), [], [], spaced(60, 1200)]))
    assert.equal(summary.complete, true)
    assert.equal(summary.rateFI, 0)
    assert.equal(summary.rateFR, 48)
    assert.equal(summary.rateDiff, 48)
    assert.equal(summary.pointsPerPressFI, null)
    assert.equal(summary.pointsPerMinFI, 0)
    assert.equal(summary.pressesByBlock, "60|0|0|60")
    assert.equal(summary.qualityExclude, false)
    assert.equal(opQualifies(summary as unknown as Record<string, unknown>), true)
})

test("an interrupted round, an end in a round and a repeat: no comparison, out of the class, the other rounds kept", () => {
    const interrupted = computeOperantFixedSchedulesSummary(run([spaced(60, 1200), spaced(10, 1000), spaced(30, 2000), spaced(60, 1200)], ["c", "b", "c", "c"]))
    assert.equal(interrupted.complete, false)
    assert.equal(interrupted.studyInterrupted, true)
    assert.equal(interrupted.qualityExclude, true)
    assert.equal(interrupted.rateDiff, null)
    assert.equal(interrupted.rateFI, null)
    assert.equal(interrupted.rateFR, 48)
    assert.equal(interrupted.blockStatus, "c|b|c|c")
    assert.equal(interrupted.pressesByBlock, "60|10|30|60")
    // an end chosen inside round 2: its real shortened duration, rounds 3 and 4 not run
    const ended = computeOperantFixedSchedulesSummary(run([spaced(60, 1200), spaced(10, 1000)], ["c", "a", "n", "n"], { aborted: true, abortPhase: "round" }))
    assert.equal(ended.aborted, true)
    assert.equal(ended.abortPhase, "round")
    assert.equal(ended.complete, false)
    assert.equal(ended.studyInterrupted, false)
    assert.equal(ended.blockStatus, "c|a|n|n")
    assert.equal(ended.pressesByBlock, "60|10||")
    assert.equal(ended.blockTimes.split("|")[1], "88000-108000")
    assert.equal(ended.tB3a, null)
    assert.equal(ended.qualityExclude, true)
    // the records of a run ended before the main part: every round not run
    const early = computeOperantFixedSchedulesSummary([endRecord(FR_FIRST, { aborted: true, abortPhase: "choose", durationSec: null })])
    assert.equal(early.blockStatus, "n|n|n|n")
    assert.equal(early.practicePresses, null)
    // a repeat: complete but left out
    const repeat = computeOperantFixedSchedulesSummary(run([spaced(60, 1200), spaced(30, 2000), spaced(30, 2000), spaced(60, 1200)], undefined, { repeat: true, reloadRestart: true }))
    assert.equal(repeat.complete, true)
    assert.equal(repeat.qualityExclude, true)
    assert.equal(repeat.reloadRestart, true)
    assert.equal(opQualifies(repeat as unknown as Record<string, unknown>), false)
})

test("\"End now\": an end inside a round is an abort, an end once the last round is over finishes the run and keeps four complete rounds complete", () => {
    const main = (round: number, state: "countdown" | "active" | "closing") => ({ stage: "main" as const, round, state })
    const practice = (state: "countdown" | "active" | "closing") => ({ stage: "practice" as const, round: 0, state })
    // inside a main round's active time: the round is ended early ("a")
    assert.deepEqual(opEndOutcome({ live: main(2, "active"), screen: "ACTIVE", roundsDone: 1 }), { liveRecord: "ended", aborted: true, abortPhase: "round" })
    assert.deepEqual(opEndOutcome({ live: main(4, "active"), screen: "ACTIVE", roundsDone: 3 }), { liveRecord: "ended", aborted: true, abortPhase: "round" })
    // the closing grace of rounds 1-3: the round is complete, the run ends between the rounds
    assert.deepEqual(opEndOutcome({ live: main(3, "closing"), screen: "CLOSING", roundsDone: 2 }), { liveRecord: "complete", aborted: true, abortPhase: "pause" })
    // the last round is over: no abort, in its closing grace or on the screen after it (also after an interrupted round 4)
    assert.deepEqual(opEndOutcome({ live: main(4, "closing"), screen: "CLOSING", roundsDone: 3 }), { liveRecord: "complete", aborted: false, abortPhase: null })
    assert.deepEqual(opEndOutcome({ live: null, screen: "ROUND_END", roundsDone: 4 }), { liveRecord: null, aborted: false, abortPhase: null })
    assert.deepEqual(opEndOutcome({ live: null, screen: "INTERRUPTED", roundsDone: 4 }), { liveRecord: null, aborted: false, abortPhase: null })
    // between the rounds, in a countdown and before the main rounds
    assert.deepEqual(opEndOutcome({ live: null, screen: "ROUND_END", roundsDone: 2 }), { liveRecord: null, aborted: true, abortPhase: "pause" })
    assert.deepEqual(opEndOutcome({ live: main(3, "countdown"), screen: "COUNTDOWN", roundsDone: 2 }), { liveRecord: null, aborted: true, abortPhase: "countdown" })
    assert.deepEqual(opEndOutcome({ live: null, screen: "CHOOSE", roundsDone: 0 }), { liveRecord: null, aborted: true, abortPhase: "choose" })
    assert.deepEqual(opEndOutcome({ live: null, screen: "MAIN_INTRO", roundsDone: 0 }), { liveRecord: null, aborted: true, abortPhase: "mainIntro" })
    // anywhere in the practice stage: "practice" (before the main rounds)
    assert.deepEqual(opEndOutcome({ live: null, screen: "PRACTICE_INTRO", roundsDone: 0 }), { liveRecord: null, aborted: true, abortPhase: "practice" })
    assert.deepEqual(opEndOutcome({ live: practice("countdown"), screen: "COUNTDOWN", roundsDone: 0 }), { liveRecord: null, aborted: true, abortPhase: "practice" })
    assert.deepEqual(opEndOutcome({ live: practice("active"), screen: "ACTIVE", roundsDone: 0 }), { liveRecord: "ended", aborted: true, abortPhase: "practice" })
    // four complete rounds and an end confirmed after round 4: the run stays complete and in the comparison
    const four = [spaced(60, 1200), spaced(30, 2000), spaced(30, 2000), spaced(60, 1200)]
    const afterLast = opEndOutcome({ live: null, screen: "ROUND_END", roundsDone: 4 })
    const finished = summaryOf(run(four, ["c", "c", "c", "c"], { aborted: afterLast.aborted, abortPhase: afterLast.abortPhase }))
    assert.equal(finished.complete, true)
    assert.equal(finished.aborted, false)
    assert.equal(finished.qualityExclude, false)
    assert.equal(finished.rateDiff, 24)
    assert.equal(opQualifies(finished), true)
})

test("\"End early\" is the platform's EndTaskControl (Lane C2): inline in a round, opened at once everywhere, closed by a new screen, the focus rule of Space mode", () => {
    // the runner's own wiring, pinned line by line by the source scan below: onRequestEnd sends
    // requestEndTask(roundOn, screen, roundOn) with roundOn = opRoundOnScreen(screen), and go() cancels an
    // open confirmation when opEndClosesOnScreenChange(previous, next)
    const runnerRequest = (screen: string): EndTaskEvent => {
        const roundOn = opRoundOnScreen(screen)
        return { type: "request", inTrial: roundOn, phase: screen, inline: roundOn }
    }
    const runnerGo = (state: EndTaskState, previous: string, next: string): EndTaskState =>
        state.open && opEndClosesOnScreenChange(previous, next) ? endTaskReducer(state, { type: "cancel" }) : state
    const screens = ["CHOOSE", "PRACTICE_INTRO", "COUNTDOWN", "ACTIVE", "CLOSING", "MAIN_INTRO", "ROUND_END", "INTERRUPTED"] as const
    const rounds = new Set(["COUNTDOWN", "ACTIVE", "CLOSING"])
    for (const screen of screens) {
        assert.equal(opRoundOnScreen(screen), rounds.has(screen), screen)
        // the inline variant while a round is on (it never scrolls the running stage), the dialog variant on the untimed screens
        assert.equal(opEndVariant(screen), rounds.has(screen) ? "inline" : "dialog", screen)
        // the runner's request opens the confirmation at once on every screen, never "pending"; in a round only
        // because of its inline flag (without it C2 would wait for a trial end that 36 never sends)
        const opened = endTaskReducer(END_TASK_INITIAL, runnerRequest(screen))
        assert.deepEqual(opened, { open: true, pending: false, confirmed: false, phase: screen }, screen)
        assert.equal(endTaskStateName(opened), "open")
        if (rounds.has(screen)) assert.equal(endTaskStateName(endTaskReducer(END_TASK_INITIAL, { type: "request", inTrial: true, phase: screen })), "pending", screen)
        // a second press while it is open changes nothing; Continue closes it; End now is terminal and keeps the phase
        assert.equal(endTaskReducer(opened, runnerRequest(screen)), opened)
        assert.deepEqual(endTaskReducer(opened, { type: "cancel" }), END_TASK_INITIAL)
        const confirmed = endTaskReducer(opened, { type: "confirm" })
        assert.equal(endTaskStateName(confirmed), "confirmed")
        assert.equal(confirmed.phase, screen)
        // the runner's own go() then closes nothing more: the end is confirmed
        assert.equal(runnerGo(confirmed, screen, "COMPLETE"), confirmed)
        // Space mode: "Continue" puts the focus on the stage only in keyboard mode while a round is on
        assert.equal(opEndContinueFocusesStage("keyboard", screen), rounds.has(screen), screen)
        assert.equal(opEndContinueFocusesStage("pointer", screen), false, screen)
        assert.equal(opEndContinueFocusesStage(null, screen), false, screen)
    }
    assert.equal(opRoundOnScreen(null), false)
    assert.equal(opRoundOnScreen("COMPLETE"), false)
    // a new screen closes an open confirmation; only the countdown turning into its round keeps it
    assert.equal(opEndClosesOnScreenChange("COUNTDOWN", "ACTIVE"), false)
    for (const [previous, next] of [["ACTIVE", "CLOSING"], ["CLOSING", "ROUND_END"], ["CLOSING", "MAIN_INTRO"], ["COUNTDOWN", "PRACTICE_INTRO"], ["COUNTDOWN", "MAIN_INTRO"], ["ACTIVE", "INTERRUPTED"], ["ROUND_END", "COUNTDOWN"], ["CHOOSE", "PRACTICE_INTRO"], ["PRACTICE_INTRO", "CHOOSE"], ["MAIN_INTRO", "COUNTDOWN"], ["ROUND_END", "COMPLETE"]] as const) {
        assert.equal(opEndClosesOnScreenChange(previous, next), true, `${previous} -> ${next}`)
    }
    // a confirmation opened in round 2's countdown stays open when the round starts (its question stays the
    // round's, from the request's phase) and closes at the round's end; one opened between the rounds closes
    // when the next countdown begins
    const kept = runnerGo(endTaskReducer(END_TASK_INITIAL, runnerRequest("COUNTDOWN")), "COUNTDOWN", "ACTIVE")
    assert.equal(endTaskStateName(kept), "open")
    assert.equal(opRoundOnScreen(kept.phase), true)
    assert.deepEqual(runnerGo(kept, "ACTIVE", "CLOSING"), END_TASK_INITIAL)
    assert.deepEqual(runnerGo(endTaskReducer(END_TASK_INITIAL, runnerRequest("ROUND_END")), "ROUND_END", "COUNTDOWN"), END_TASK_INITIAL)

    // the runner uses the shared pieces, not a task-local copy, and wires them as above
    const file = source("src/lib/tasks/operant_fixed_schedules.tsx")
    const body = (start: string, end: string) => {
        const from = file.indexOf(start)
        const to = from < 0 ? -1 : file.indexOf(end, from + start.length)
        assert.ok(from >= 0 && to > from, `${start} ... ${end}`)
        return file.slice(from, to)
    }
    assert.match(file, /import \{ EndTaskControl, isEndTaskTarget, useEndTask \} from "\.\/EndTaskControl"/)
    // the control: the inline variant from opEndVariant, hidden once the last round is over, the runner-wide key guard
    const control = body("<EndTaskControl", "// --- summary")
    for (const prop of ["variant={opEndVariant(phase)}", "hidden={runOver}", "keyGuard={keyGuard}", "state={endTask.state}", "onRequest={onRequestEnd}", "onCancel={onCancelEnd}", "onConfirm={onConfirmEnd}"]) assert.ok(control.includes(prop), prop)
    // the request (runnerRequest above) is the runner's only call: the round flag as inTrial and as inline
    const request = body("const onRequestEnd = () => {", "const onCancelEnd = () => {")
    for (const line of ["const screen = phaseRef.current", "const roundOn = opRoundOnScreen(screen)", "requestEndTask(roundOn, screen, roundOn)"]) assert.ok(request.includes(line), line)
    assert.equal((file.match(/requestEndTask\(/g) ?? []).length, 1, "one request call")
    // go() (runnerGo above): it reads the screen it leaves, then closes by opEndClosesOnScreenChange
    const go = body("const go = useCallback(", "// the first screen arms like the later ones")
    const leaves = go.indexOf("const previous = phaseRef.current")
    assert.ok(leaves >= 0 && leaves < go.indexOf("phaseRef.current = next"), "go() reads the screen it leaves first")
    assert.ok(go.includes("if (endTaskStateRef.current.open && opEndClosesOnScreenChange(previous, next)) cancelEndTask()"), "go() closes by opEndClosesOnScreenChange")
    // the countdown turning into its round leaves the focus in an open confirmation
    const startActive = body("const startActive = useCallback(", "const beginCountdown = useCallback(")
    assert.ok(startActive.includes("if (inputModeRef.current === \"keyboard\" && !endTaskStateRef.current.open) stageBoxRef.current?.focus({ preventScroll: true })"), "startActive keeps the focus in an open confirmation")
    // "Continue": the stage takes the focus before the control closes (the inline variant then leaves it there)
    const cancel = body("const onCancelEnd = () => {", "const onConfirmEnd = () => {")
    const focusStage = cancel.indexOf("if (opEndContinueFocusesStage(inputModeRef.current, phaseRef.current)) stageBoxRef.current?.focus({ preventScroll: true })")
    assert.ok(focusStage >= 0 && focusStage < cancel.indexOf("cancelEndTask()"), "Continue focuses the stage before cancel()")
    // "End now": the moment of the confirm (opEndOutcome with the live round and the screen now), never the
    // request's phase; so an end kept from the countdown ends that round ("round"), one after round 4 finishes the run
    const confirm = body("const onConfirmEnd = () => {", "if (phase === \"COMPLETE\") return null")
    for (const line of ["const current = endTaskStateRef.current", "if (!current.open || current.confirmed) return", "confirmEndTask()", "const live = roundRef.current", "const outcome = opEndOutcome({ live, screen: phaseRef.current, roundsDone })", "finish(outcome.aborted, outcome.abortPhase)"]) assert.ok(confirm.includes(line), line)
    assert.doesNotMatch(confirm, /\.phase\b/, "End now never reads the request's phase")
    assert.equal((confirm.match(/\bfinish\(/g) ?? []).length, 1, "one finish")
    // the window's Space keydown and keyup ignore the control's own keys (and only those)
    const keyDown = body("const onKeyDown = (event: KeyboardEvent) => {", "const onKeyUp = (event: KeyboardEvent) => {")
    assert.ok(keyDown.includes("if (!inRound() || !isSpaceKey(event) || isEndTaskTarget(event.target)) return"), "keydown returns on the control's keys")
    const keyUp = body("const onKeyUp = (event: KeyboardEvent) => {", "window.addEventListener(\"keydown\", onKeyDown)")
    assert.ok(keyUp.includes("if (inRound() && isSpaceKey(event) && !isEndTaskTarget(event.target)) event.preventDefault()"), "keyup leaves the control's Space alone")
    assert.equal((file.match(/isEndTaskTarget\(event\.target\)/g) ?? []).length, 2, "the window's Space keydown and keyup ignore the control's own keys")
    for (const standIn of ["OpEndControl", "OpEndState", "OP_END_INITIAL", "isOpEndTarget", "returnFocus", "data-end-task=\"\"", "role=\"alertdialog\""]) assert.ok(!file.includes(standIn), standIn)
})

test("the time from a point to the next press: an open interval is censored, never filled; a median only from 3 complete intervals per rule", () => {
    assert.deepEqual(opPostPointPauses([100, 200, 900], [0, 2]), { complete: [100], censored: 1 })
    // FR: 16 presses -> 2 points, the second at the last press (open); FI below 3 intervals
    const summary = computeOperantFixedSchedulesSummary(run([spaced(16, 1000), [6500, 7000], [7000], spaced(24, 1000)]))
    const [frComplete, frCensored, fiComplete, fiCensored] = opParsePipe(summary.prpCounts, 4)
    assert.equal(frComplete, 3)
    assert.equal(frCensored, 2)
    assert.equal(summary.prpMedianFR, 1000)
    assert.equal(fiComplete, 1)
    assert.equal(fiCensored, 1)
    assert.equal(summary.prpMedianFI, null)
})

test("the discards: key repeats, extra fingers, presses outside the round and of the other input are summed over the main rounds", () => {
    const records = run([spaced(10, 1000), spaced(10, 1000), spaced(10, 1000), spaced(10, 1000)])
    const first = records[1] as OpRoundRecord
    first.discards = { keyRepeat: 5, extraPointer: 1, outside: 2, otherMode: 3 }
    ;(records[4] as OpRoundRecord).discards = { keyRepeat: 1, extraPointer: 0, outside: 1, otherMode: 0 }
    const summary = computeOperantFixedSchedulesSummary(records)
    assert.equal(summary.discards, "6|1|3|3")
    assert.equal(summary.practicePresses, 30)
})

test("a capped round: the status carries *, the counts and the rate use every press, the stored times the first 1,200", () => {
    const flood = spaced(1500, 40, 0)
    const summary = computeOperantFixedSchedulesSummary(run([flood, spaced(20, 3000), spaced(20, 3000), spaced(100, 700)]))
    assert.equal(summary.blockStatus, "c*|c|c|c")
    assert.equal(opParseStatuses(summary.blockStatus)[0].capped, true)
    assert.equal(opParseStatuses(summary.blockStatus)[0].status, "c")
    assert.equal(opParsePipe(summary.pressesByBlock)[0], 1500)
    assert.equal(summary.rateFR, Number(((1500 + 100) * 0.4).toFixed(1)))
    assert.equal(opRoundTimes(summary as unknown as Record<string, unknown>, 1).length, 1200)
    assert.equal(summary.complete, true)
})

test("the summary limits: at most 50 keys, every string at most 400 characters, the request under 16 KB, also at the worst case", () => {
    // the worst case: every round flooded (all three chunks full), long FI point lists
    const flood = spaced(1500, 49, 0)
    const records = run([flood, flood, flood, flood], ["c", "c", "c", "c"], { uiLanguage: "de", inputChanges: 99 })
    const summary = computeOperantFixedSchedulesSummary(records) as unknown as Record<string, unknown>
    const keys = Object.keys(summary)
    assert.ok(keys.length <= 50, `${keys.length} keys`)
    for (const [key, value] of Object.entries(summary)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
        assert.ok(value === null || ["string", "number", "boolean"].includes(typeof value), key)
    }
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABCDEF", clientId: "c".repeat(36), summaryId: "s".repeat(36), taskName: "operant_fixed_schedules", taskVersion: "1.0", summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 4, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "u".repeat(400), viewportWidth: 1280, viewportHeight: 800, deviceClass: "laptop" }, runId: "r".repeat(36), sentAtIso: "2026-10-21T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(event).ok)
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") < 16 * 1024, `${Buffer.byteLength(JSON.stringify(event), "utf8")} bytes`)
    // an ordinary run is far below
    assert.ok(Object.keys(person(100, 50)).length <= 50)
})

// --- the run in the tab, interruptions --------------------------------------------------------

test("the repeat: the session run's marker or a restart after a reload; /try never", () => {
    const session = { kind: "session" as const, sessionCode: "ABC123", runId: "run-1" }
    assert.equal(opIsRepeat(session, true, false), true)
    assert.equal(opIsRepeat(session, false, true), true)
    assert.equal(opIsRepeat(session, false, false), false)
    assert.equal(opIsRepeat({ kind: "try" }, true, true), false)
    assert.equal(opRunStorageKey(session), "classperiment.op-run:session:ABC123:run-1")
    assert.equal(opRunStorageKey({ ...session, testLane: true }), "classperiment.op-run:session:ABC123:run-1:test")
    assert.equal(opRunStorageKey({ kind: "try" }), null)
    const store = new Map<string, string>()
    const tab = { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => void store.set(key, value) }
    const key = opRunStorageKey(session)
    assert.equal(opReadStarted(tab, key), false)
    opWriteStarted(tab, key)
    assert.equal(opReadStarted(tab, key), true)
    // blocked storage: no flag, no error
    const blocked = { getItem: () => { throw new Error("blocked") }, setItem: () => { throw new Error("blocked") } }
    opWriteStarted(blocked, key)
    assert.equal(opReadStarted(blocked, key), false)
})

test("the cause of an interruption: a hidden page within 1 s of a blur is a tab or app switch (h); later it stays b", () => {
    assert.equal(opCauseAfterHidden("b", 30), "h")
    assert.equal(opCauseAfterHidden("b", OP_TIMING.BLUR_TO_HIDDEN_MS), "h")
    assert.equal(opCauseAfterHidden("b", 1500), "b")
    assert.equal(opCauseAfterHidden("v", 10), "v")
    assert.equal(OP_TIMING.STALL_GAP_MS, 1500)
})

// --- the class view ----------------------------------------------------------------------------

test("the presenter: the mean FR − FI of the same persons (unweighted), the two rates with lines, the paired panel, the experiences, the segments as the companion, the cross table", () => {
    const people = [
        person(100, 40, { scheduleOrder: "FR-FI-FI-FR", circleSchedule: "FR" }),
        person(60, 60, { scheduleOrder: "FI-FR-FR-FI", circleSchedule: "FR" }),
        person(30, 50, { scheduleOrder: "FR-FI-FI-FR", circleSchedule: "FI" }, "pointer"),
        person(0, 0, { scheduleOrder: "FI-FR-FR-FI", circleSchedule: "FI" })
    ]
    const interrupted = summaryOf(run([spaced(60, 1200), spaced(10, 1000), spaced(30, 2000), spaced(60, 1200)], ["c", "b", "c", "c"]))
    const presenter = buildInstructorPresenterData("operant_fixed_schedules", people, {}, [interrupted]) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 4)
    const diffs = people.map((summary) => summary.rateDiff as number)
    assert.deepEqual(diffs, [48, 0, -16, 0])
    assert.ok(Math.abs(presenter.hero.metric!.mean - 8) < 1e-9)
    assert.equal(presenter.plot?.series.length, 2)
    assert.ok(Math.abs(presenter.plot!.series[0].metric!.mean - (80 + 48 + 24 + 0) / 4) < 1e-9)
    assert.equal(presenter.plot?.individuals?.length, 4)
    assert.equal(presenter.plot?.titleKey, `${PRESENTER}.labels.opMainTitle`)
    assert.equal(presenter.heroDots?.values.length, 4)
    assert.equal(presenter.smallGroup, true)
    assert.equal(presenter.smallGroupKey, `${PRESENTER}.smallGroupNotes.operant_fixed_schedules`)
    const experience = presenter.supplementary?.find((item) => item.id === "experience")
    assert.equal(experience?.count, 4)
    assert.deepEqual(experience?.plot.groups?.map((group) => group.seriesIds), [["fr1", "fi1"], ["fr2", "fi2"]])
    const segments = presenter.supplementary?.find((item) => item.id === "segments")
    assert.equal(segments?.plot.series.length, 10)
    assert.equal(presenter.projectorCompanionId, "segments")
    // the four allocation forms, one person each
    assert.equal(presenter.levelCounts?.crossTable?.total, 4)
    assert.deepEqual(presenter.levelCounts?.rows.map((row) => row.totals), [[1, 1], [1, 1]])
    // the reasons and the methods
    assert.equal(presenter.mainResult?.reasons?.find((reason) => reason.id === "interrupted")?.count, 1)
    const methods = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(methods.persons, 4)
    assert.equal(methods.keyboard, 3)
    assert.equal(methods.pointer, 1)
    assert.equal(methods.interrupted, 1)
    assert.equal(methods.blur, 1)
    assert.equal(methods.zeroRounds, 4)
    assert.deepEqual(presenter.methods?.warnings.map((warning) => warning.id), ["mixedInputModes"])
    // an end in a main round counts "during a round"; one in the practice stage "between the rounds or before them"
    const endedInRound = summaryOf(run([spaced(60, 1200), spaced(10, 1000)], ["c", "a", "n", "n"], { aborted: true, abortPhase: "round" }))
    const endedInPractice = summaryOf(run([], ["n", "n", "n", "n"], { aborted: true, abortPhase: "practice" }))
    const endedInPause = summaryOf(run([spaced(60, 1200)], ["c", "n", "n", "n"], { aborted: true, abortPhase: "pause" }))
    const withEnds = buildInstructorPresenterData("operant_fixed_schedules", people, {}, [endedInRound, endedInPractice, endedInPause]) as InstructorPresenterSnapshot
    const endRows = Object.fromEntries((withEnds.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(endRows.endedInRound, 1)
    assert.equal(endRows.endedOutside, 2)
    // the direction sentence
    assert.deepEqual(presenter.annotations?.[0]?.params, { fr: 1, equal: 2, fi: 1, count: 4 })
    // a publication keeps the means, never the persons
    const stripped = stripPresenterIndividuals(presenter)
    assert.equal(stripped.plot?.individuals, undefined)
    assert.equal(stripped.heroDots, undefined)
    assert.equal(stripped.methods, undefined)
})

test("the empty and small-group states: nobody complete (the specification's text), one person (single observation), 2-9 the small-group line, 10 none", () => {
    const interrupted = summaryOf(run([spaced(60, 1200), spaced(10, 1000), [], []], ["c", "h", "n", "n"], { aborted: true, abortPhase: "pause" }))
    const empty = buildInstructorPresenterData("operant_fixed_schedules", [], {}, [interrupted]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, `${PRESENTER}.emptyStates.operant_fixed_schedules`)
    assert.equal(lookup(de, `${PRESENTER}.emptyStates.operant_fixed_schedules`), "Für den Planvergleich fehlen vier vollständige Runden.")
    const one = buildInstructorPresenterData("operant_fixed_schedules", [person(80, 40)]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.smallGroup, undefined)
    const group = (count: number) => Array.from({ length: count }, (_, index) => person(60 + index, 40 - index))
    assert.equal((buildInstructorPresenterData("operant_fixed_schedules", group(2)) as InstructorPresenterSnapshot).smallGroup, true)
    assert.equal((buildInstructorPresenterData("operant_fixed_schedules", group(9)) as InstructorPresenterSnapshot).smallGroup, true)
    assert.equal((buildInstructorPresenterData("operant_fixed_schedules", group(10)) as InstructorPresenterSnapshot).smallGroup, undefined)
    assert.equal(OP_THRESHOLDS.SMALL_GROUP_LIMIT, 10)
    assert.equal(lookup(de, `${PRESENTER}.smallGroupNotes.operant_fixed_schedules`), "Kleine Gruppe – die Klassenwerte können stark schwanken.")
})

test("the direction sentence: from two persons of the comparison", () => {
    const people = [person(80, 40), person(40, 80), person(50, 50)]
    assert.deepEqual(opDirectionCounts(people), { fr: 1, equal: 1, fi: 1, count: 3 })
    assert.deepEqual(operantFixedSchedulesAnnotations(people.slice(0, 1)), [])
    assert.equal(operantFixedSchedulesAnnotations(people)[0].key, `${PRESENTER}.annotations.operant_fixed_schedules_direction`)
    for (const messages of [en, de]) {
        const text = lookup(messages, `${PRESENTER}.annotations.operant_fixed_schedules_direction`)
        for (const name of ["fr", "equal", "fi", "count"]) assert.match(text, new RegExp(`\\{${name}[,}]`), name)
    }
    // German: the verb follows the number (ICU plural, "1 von 12 Personen drückte")
    assert.equal(
        lookup(de, `${PRESENTER}.annotations.operant_fixed_schedules_direction`),
        "{fr, plural, one {# von {count} Personen drückte} other {# von {count} Personen drückten}} bei der festen Quote häufiger pro Minute, {equal} gleich oft und {fi} beim festen Intervall häufiger."
    )
})

test("a simulated class: fresh complete runs of the assigned order and circle rule, scored by the task's own summary", () => {
    const seedSummary = person(90, 45)
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD", clientId: "seed", summaryId: "seed", taskName: "operant_fixed_schedules", taskVersion: "1.0",
        summary: { ...seedSummary, uiLanguage: "de" }, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 4, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-21T10:00:00.000Z"
    }
    const random = seededRandom(36)
    const events = Array.from({ length: 50 }, (_, index) => buildSimulatedSummaryEvent(seed, {
        clientId: `c${index}`, summaryId: `s${index}`, rng: random,
        assignment: { scheduleOrder: OP_SCHEDULE_ORDERS[index % 2], circleSchedule: OP_CIRCLE_SCHEDULES[Math.floor(index / 2) % 2] }
    }))
    let complete = 0
    events.forEach((event, index) => {
        assert.ok(parseSummaryEvent(event).ok)
        const summary = event.summary as Record<string, unknown>
        assert.equal(summary.scheduleOrder, OP_SCHEDULE_ORDERS[index % 2])
        assert.equal(summary.circleSchedule, OP_CIRCLE_SCHEDULES[Math.floor(index / 2) % 2])
        assert.equal(summary.uiLanguage, "de")
        assert.ok(Object.keys(summary).length <= 50)
        if (summary.complete === true) {
            complete++
            const pressCounts = opParsePipe(summary.pressesByBlock)
            const plan = opRoundPlan({ scheduleOrder: summary.scheduleOrder as OpAssignment["scheduleOrder"], circleSchedule: summary.circleSchedule as OpSchedule })
            const fr = plan.reduce((total, item, round) => total + (item.rule === "FR" ? pressCounts[round] ?? 0 : 0), 0)
            const fi = plan.reduce((total, item, round) => total + (item.rule === "FI" ? pressCounts[round] ?? 0 : 0), 0)
            assert.equal(summary.rateDiff, Number(((fr - fi) * 0.4).toFixed(1)))
            for (let round = 1; round <= 4; round++) assert.equal(opRoundTimes(summary, round).length, pressCounts[round - 1])
        }
    })
    assert.ok(complete >= 42, `${complete}`)
    const presenter = buildInstructorPresenterData("operant_fixed_schedules", events.map((event) => event.summary as Record<string, unknown>).filter((summary) => summary.qualityExclude !== true)) as InstructorPresenterSnapshot
    assert.ok((presenter.hero.metric?.count ?? 0) >= 42)
    // the reconciler alone
    const fresh = reconcileSimulatedOperantSummary({ scheduleOrder: "FI-FR-FR-FI", circleSchedule: "FI" }, { uiLanguage: "en" }, seededRandom(5))
    assert.equal(fresh.scheduleOrder, "FI-FR-FR-FI")
    assert.equal(fresh.circleSchedule, "FI")
    assert.equal(fresh.materialVersion, "operant-own-v1")
})

// --- the task, the texts, the material -----------------------------------------------------------

test("the task: experimental, the neutral student name, held until the reveal, not ranked, an observed class mean, task_ui, no settings", () => {
    const definition = taskDefinitions.operant_fixed_schedules
    assert.equal(definition.status, "experimental")
    assert.equal(definition.experimental, true)
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.displayName, "Points for Actions")
    assert.equal(definition.instructorName, "Operant learning: fixed-ratio and fixed-interval schedules")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.getValue(person(80, 40)), 32)
    assert.equal(definition.distribution.getValue({ ...person(80, 40), qualityExclude: true }), null)
    assert.equal(lookup(de, "tasks.meta.operant_fixed_schedules.displayName"), "Punkte durch Handlungen")
    assert.equal(lookup(de, "tasks.meta.operant_fixed_schedules.instructorName"), "Operantes Lernen: feste Quote und festes Intervall")
    assert.equal(taskLibraryInfo.operant_fixed_schedules.categoryId, "learning_exec")
    assert.equal(lookup(de, "tasks.library.operant_fixed_schedules.resultHint"), "Bei der festen Quote folgte ein Punkt auf jeden achten Druck. Beim festen Intervall gab es den Punkt für den ersten Druck, sobald mindestens sechs Sekunden vergangen waren. Viele Drucke während der Wartezeit beschleunigten diesen Zeitpunkt nicht. Vergleiche deine Handlungen und die tatsächlich erhaltenen Punkte. Eigene Regeln und der Wert der Spielpunkte können die Reaktionsmuster beeinflussen.")
    assert.match(source("src/lib/tasks/taskIcons.ts"), /operant_fixed_schedules: MousePointerClick,/)
    // the wish is built, with an honest description
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "operant_conditioning")
    assert.equal(wish?.status, "built")
    assert.equal(wish?.builtIn, "v0.18.6")
    assert.equal(wish?.taskName, "operant_fixed_schedules")
    assert.match(wish?.buildNote?.en ?? "", /VR\/VI/)
    // the result page: held with "You are done", the own interrupted line, one decimal, the minus glossary
    const resultPage = source("src/app/_screens/result-page.tsx")
    assert.match(resultPage, /operant_fixed_schedules: "resultCard\.heldFinished"/)
    assert.match(resultPage, /operant_fixed_schedules: "resultCard\.heldOperantFixedSchedulesInterrupted"/)
    assert.match(resultPage, /operant_fixed_schedules: \["negative"\]/)
    assert.match(resultPage, /operant_fixed_schedules: 1,/)
    for (const messages of [en, de]) {
        assert.ok(lookup(messages, "pages.result.resultCard.heldOperantFixedSchedulesInterrupted").length > 20)
        assert.ok(lookup(messages, "pages.result.classComparison.taskCaptions.operant_fixed_schedules").length > 40)
        assert.ok(lookup(messages, "pages.instructorSession.projector.taskPanel.operant_fixed_schedules").length > 3)
        for (const key of ["scheduleOrder", "circleSchedule"]) {
            assert.ok(lookup(messages, `pages.instructorSession.design.operant_fixed_schedules.factors.${key}`).length > 10)
            assert.ok(lookup(messages, `pages.instructorSession.design.operant_fixed_schedules.factorNames.${key}`).length > 3)
        }
        for (const level of ["FR-FI-FI-FR", "FI-FR-FR-FI", "FR", "FI"]) assert.ok(lookup(messages, `pages.instructorSession.design.operant_fixed_schedules.levels.${level}.name`).length > 1)
    }
})

test("the duration: the model is the specification's timing (372 s, nothing waits for a response), the catalogue shows 6-7 min with the pauses extra", () => {
    assert.deepEqual(getTaskDurationRange("operant_fixed_schedules"), { min: 6, max: 7, note: "pausesExtra" })
    assert.equal(estimateTaskDurationMs("operant_fixed_schedules"), 372000)
    assert.equal(estimateTaskDurationMs("operant_fixed_schedules", undefined, "limit"), 372000)
    // the model's literal copies of the runner's numbers
    const model = source("src/lib/tasks/taskDuration.ts")
    assert.match(model, new RegExp(`const COUNTDOWN_MS = ${OP_TIMING.COUNTDOWN_MS}\\b`))
    assert.match(model, new RegExp(`const PRACTICE_MS = ${OP_TIMING.PRACTICE_MS}\\b`))
    assert.match(model, new RegExp(`const ROUND_MS = ${OP_TIMING.BLOCK_MS}\\b`))
    assert.match(model, new RegExp(`const ROUNDS = ${OP_STRUCTURE.ROUNDS}\\b`))
})

test("the material: three own shapes of the same area in the same grey, operant-own-v1", () => {
    for (const symbol of ["circle", "square", "diamond"] as const) {
        assert.ok(Math.abs(opSymbolDrawnArea(symbol) - OP_SYMBOL_AREA) / OP_SYMBOL_AREA < 0.005, symbol)
    }
    assert.equal(OP_MATERIAL_VERSION, "operant-own-v1")
})

test("the German texts: the specification's sentences verbatim, every number with its unit, no rule on the runner's screen", () => {
    const runner = getRuntimeReplacementTable("de", "operant_fixed_schedules", "runner")
    const instructions = getRuntimeReplacementTable("de", "operant_fixed_schedules", "instructions")
    const summary = getRuntimeReplacementTable("de", "operant_fixed_schedules", "summary")
    assert.equal(applyRuntimeReplacements("You try out two machines. Press the key or the button and try to collect points. The machines follow different rules. Each main round lasts 75 seconds. A machine keeps its rule when it appears again later. The points are game points and are not paid out. Watch how the machine responds to your actions.", instructions),
        "Du probierst zwei Maschinen aus. Drücke die Taste oder Schaltfläche und versuche, Punkte zu sammeln. Die Maschinen folgen unterschiedlichen Regeln. Jede Hauptrunde dauert 75 Sekunden. Eine Maschine behält ihre Regel, wenn sie später wieder erscheint. Die Punkte sind Spielpunkte und werden nicht ausgezahlt. Beobachte, wie die Maschine auf deine Handlungen reagiert.")
    const verbatim: Array<[string, string]> = [
        ["Here every press gives a point. Try out the controls.", "Hier gibt jeder Druck einen Punkt. Probiere die Bedienung aus."],
        ["Now other rules may apply.", "Jetzt können andere Regeln gelten."],
        ["Choose input", "Eingabeart wählen"],
        ["Practise for 20 seconds", "20 Sekunden üben"],
        ["Start the main rounds", "Hauptrunden starten"],
        ["Next round", "Nächste Runde"],
        ["End task", "Aufgabe beenden"],
        ["Keyboard", "Tastatur"],
        ["Mouse/touch", "Maus/Touch"],
        ["Press", "Drücken"],
        ["Circle machine", "Maschine Kreis"],
        ["Square machine", "Maschine Quadrat"],
        ["+1 point", "+1 Punkt"],
        ["Round over", "Runde beendet"],
        ["This round was technically interrupted.", "Diese Runde wurde technisch unterbrochen."],
        ["End early", "Vorzeitig beenden"]
    ]
    for (const [english, german] of verbatim) assert.equal(applyRuntimeReplacements(english, runner), german, english)
    assert.equal(applyRuntimeReplacements("Round ", runner) + "1" + applyRuntimeReplacements(" of 4", runner), "Runde 1 von 4")
    for (const [english, german] of [
        ["Four complete rounds are missing for the comparison of the schedules.", "Für den Planvergleich fehlen vier vollständige Runden."],
        ["This round was technically interrupted.", "Diese Runde wurde technisch unterbrochen."],
        ["No presses were recorded in this complete round.", "In dieser vollständigen Runde wurden keine Drucke erfasst."],
        ["No presses – ratio cannot be computed", "Keine Drucke – Verhältnis nicht berechenbar"],
        ["First / second experience with each schedule", "Erste / zweite Erfahrung mit jedem Plan"],
        [`Fixed interval (FI 6${NB}s)`, `Festes Intervall (FI 6${NB}s)`]
    ] as const) assert.equal(applyRuntimeReplacements(english, summary), german, english)
    // lower-case du in every German runtime text
    for (const table of [runner, instructions, summary]) {
        for (const value of Object.values(table.exact)) {
            assert.doesNotMatch(value, /\b(Sie|Ihre|Ihr|Ihnen)\b/, value)
            assert.doesNotMatch(value, BREAKABLE_UNIT, value)
        }
        for (const key of Object.keys(table.exact)) assert.doesNotMatch(key, BREAKABLE_UNIT, key)
    }
    // the runner's own screens never name a rule or show a countdown of the round
    const file = source("src/lib/tasks/operant_fixed_schedules.tsx")
    const runnerSource = file.slice(file.indexOf("const RunnerComp"), file.indexOf("// --- summary"))
    for (const forbidden of ["FR 8", "FI 6", "Fixed ratio", "Fixed interval", "every eighth", "six seconds"]) assert.ok(!runnerSource.includes(forbidden), forbidden)
    // every number with its unit in the source lines (outside comments)
    for (const name of ["src/lib/tasks/operant_fixed_schedules.tsx", "src/lib/tasks/operantFixedSchedulesMaterials.ts", "src/lib/tasks/operantFixedSchedulesPresenter.ts"]) {
        source(name).split(/\r?\n/).forEach((line, index) => {
            if (/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)) return
            assert.doesNotMatch(line, BREAKABLE_UNIT, `${name}:${index + 1}`)
            assert.doesNotMatch(line, /\}\s[%€]|<span> [%€]|"\s%"/, `${name}:${index + 1}`)
        })
    }
    // the task's student messages and the class views' labels
    for (const messages of [en, de]) {
        const keys: string[] = []
        const walk = (node: unknown, prefix: string) => {
            if (typeof node === "string") keys.push(prefix)
            else if (node && typeof node === "object") for (const [key, value] of Object.entries(node)) walk(value, prefix ? `${prefix}.${key}` : key)
        }
        walk(messages, "")
        const own = keys.filter((key) => key.includes("operant_fixed_schedules") || key.startsWith(`${PRESENTER}.labels.op`) || key.startsWith(`${PRESENTER}.axes.op`) || key === "pages.result.resultCard.heldOperantFixedSchedulesInterrupted")
        assert.ok(own.length > 80, `${own.length}`)
        for (const key of own) assert.doesNotMatch(lookup(messages, key), BREAKABLE_UNIT, key)
    }
    // game points, never the platform's "points" of percentages in the class views
    assert.match(lookup(de, `${PRESENTER}.labels.opPointsPerMinFR`), /^Spielpunkte/)
    assert.match(lookup(en, `${PRESENTER}.labels.opPointsPerMinFR`), /^Game points/)
})
